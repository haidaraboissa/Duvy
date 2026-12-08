package com.duvy.app;

import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.WindowManager;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.InputStream;
import java.util.HashMap;
import java.util.Random;

/**
 * العناصر العائمة فوق الشاشة (تحتاج إذن الظهور فوق التطبيقات):
 * 1) الحيوان الأليف يتجول وينام ويلعب، يُسحب إلى ✕ ليُزال، ويحكي عند وصول إشعار
 * 2) صورة أو عبارة بجانب بطارية شريط الحالة
 * كل الدوال تعمل على الخيط الرئيسي.
 */
public class Floaty {
    private static final int WALK = 0, SLEEP = 1, PLAY = 2, IDLE = 3;

    private final Context ctx;
    private final WindowManager wm;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Random rnd = new Random();
    private final HashMap<String, Bitmap> cache = new HashMap<>();

    // الحيوان
    private ImageView pet;
    private WindowManager.LayoutParams petLp;
    private String kind = "", sprite = "";
    private int petW, petH, size;
    private float px, py, yoff, tx, ty;
    private int mode = IDLE;
    private long modeUntil, modeStart;
    private boolean dragging, face;

    // نوم وأصوات
    private TextView zz;
    private WindowManager.LayoutParams zzLp;
    private long nextSound;

    // فقاعة الكلام
    private TextView bubble;
    private WindowManager.LayoutParams bubbleLp;
    private int bubbleW, bubbleH;

    // زر ✕
    private TextView close;
    private WindowManager.LayoutParams closeLp;
    private int closeSize;

    // البطارية
    private LinearLayout bar;
    private LinearLayout calGem, calPanel;
    private WindowManager.LayoutParams calGemLp, calPanelLp;
    private int calW, calH;
    private float calCx, calCy;

    public Floaty(Context ctx) {
        this.ctx = ctx;
        this.wm = (WindowManager) ctx.getSystemService(Context.WINDOW_SERVICE);
    }

    private SharedPreferences prefs() {
        return ctx.getSharedPreferences(DuvyService.PREFS, Context.MODE_PRIVATE);
    }

    private int dp(float v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, ctx.getResources().getDisplayMetrics()));
    }

    private boolean allowed() {
        return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(ctx);
    }

    private WindowManager.LayoutParams params(int w, int h, boolean touch) {
        int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                : WindowManager.LayoutParams.TYPE_PHONE;
        int flags = WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS
                | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN;
        if (!touch) flags |= WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(w, h, type, flags, PixelFormat.TRANSLUCENT);
        lp.gravity = Gravity.TOP | Gravity.START;
        return lp;
    }

    private int[] screen() {
        DisplayMetrics m = new DisplayMetrics();
        wm.getDefaultDisplay().getRealMetrics(m);
        return new int[]{m.widthPixels, m.heightPixels};
    }

    /** يقرأ الإعدادات ويعرض أو يخفي كل عنصر */
    public void refresh() {
        ui.post(() -> {
            try {
                SharedPreferences p = prefs();
                boolean can = allowed();
                if (can && p.getBoolean("pet_on", false)) showPet(p); else hidePet();
                if (can && p.getBoolean("bat_cal", false)) {
                    hideBattery();
                    showCalib(p);
                } else {
                    hideCalib();
                    if (can && p.getBoolean("bat_on", false)) showBattery(p); else hideBattery();
                }
            } catch (Exception e) {
                // لا نوقف الخدمة بسبب شاشة عائمة
            }
        });
    }

    public void destroy() {
        ui.removeCallbacksAndMessages(null);
        hidePet();
        hideBattery();
        hideCalib();
    }

    // ───────────── الحيوان ─────────────

    private Bitmap sprite(String state) {
        String key = kind + "_" + state;
        Bitmap b = cache.get(key);
        if (b == null) {
            try (InputStream in = ctx.getAssets().open("pets/" + key + ".webp")) {
                b = BitmapFactory.decodeStream(in);
            } catch (Exception e) {
                return null;
            }
            cache.put(key, b);
        }
        return b;
    }

    private void setSprite(String state) {
        if (pet == null || state.equals(sprite)) return;
        Bitmap b = sprite(state);
        if (b == null) return;
        sprite = state;
        pet.setImageBitmap(b);
    }

    private void showPet(SharedPreferences p) {
        String k = p.getString("pet_kind", "cat");
        int s = Math.max(50, Math.min(180, p.getInt("pet_size", 90)));
        if (pet != null && k.equals(kind) && s == size) return;
        hidePet();
        kind = k;
        size = s;
        Bitmap base = sprite("smile");
        if (base == null) return;
        petW = dp(size);
        petH = Math.round(petW * (float) base.getHeight() / base.getWidth());
        pet = new ImageView(ctx);
        pet.setScaleType(ImageView.ScaleType.FIT_CENTER);
        sprite = "";
        setSprite("smile");
        petLp = params(petW, petH, true);
        int[] sc = screen();
        px = rnd.nextInt(Math.max(1, sc[0] - petW));
        py = sc[1] * 0.5f;
        petLp.x = (int) px;
        petLp.y = (int) py;
        pet.setOnTouchListener(touch);
        wm.addView(pet, petLp);
        nextSound = SystemClock.uptimeMillis() + 6000;
        pick();
        ui.removeCallbacks(tick);
        ui.post(tick);
    }

    private void hidePet() {
        ui.removeCallbacks(tick);
        hideZ();
        hideBubble();
        hideClose();
        if (pet != null) {
            try { wm.removeView(pet); } catch (Exception e) { /* ignore */ }
            pet = null;
        }
        kind = "";
        sprite = "";
    }

    private void pick() {
        long now = SystemClock.uptimeMillis();
        modeStart = now;
        float r = rnd.nextFloat();
        int[] sc = screen();
        if (r < 0.5f) {
            mode = WALK;
            tx = rnd.nextInt(Math.max(1, sc[0] - petW));
            ty = dp(60) + rnd.nextInt(Math.max(1, sc[1] - petH - dp(140)));
            setSprite("smile");
            modeUntil = now + 20000;
        } else if (r < 0.72f) {
            mode = SLEEP;
            modeUntil = now + 6000 + rnd.nextInt(6000);
            setSprite("sleepy");
        } else if (r < 0.9f) {
            mode = PLAY;
            modeUntil = now + 3000 + rnd.nextInt(2500);
            setSprite("happy");
        } else {
            mode = IDLE;
            modeUntil = now + 1500 + rnd.nextInt(2000);
            setSprite("smile");
        }
    }

    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            if (pet == null) return;
            try {
                step();
            } catch (Exception e) {
                // نتجاهل خطأ إطار واحد
            }
            ui.postDelayed(this, 33);
        }
    };

    private void step() {
        if (dragging) return;
        long now = SystemClock.uptimeMillis();
        int[] sc = screen();
        yoff = 0;
        pet.setRotation(0f);
        pet.setScaleY(1f);
        if (mode == SLEEP) sleepZ(now, sc); else hideZ();
        if (mode != SLEEP && mode != PLAY && !dragging && bubble == null && now > nextSound) {
            nextSound = now + 10000 + rnd.nextInt(9000);
            say(sound(), 1800, false);
        }
        if (mode == WALK) {
            float dx = tx - px, dy = ty - py;
            float dist = (float) Math.hypot(dx, dy);
            float speed = dp(1.6f);
            if (dist <= speed || now > modeUntil) {
                pick();
            } else {
                px += dx / dist * speed;
                py += dy / dist * speed;
                boolean left = dx < 0;
                if (left != face) { face = left; pet.setScaleX(left ? -1f : 1f); }
                double ph = now / 120.0;
                yoff = (float) (-Math.abs(Math.sin(ph)) * dp(5));
                pet.setRotation((float) (Math.sin(ph) * 8));
                pet.setScaleY(1f + (float) (Math.cos(ph * 2) * 0.03));
            }
        } else if (mode == PLAY) {
            double t = (now - modeStart) / 380.0;
            yoff = (float) (-Math.abs(Math.sin(t * Math.PI)) * dp(28));
            if (now > modeUntil) pick();
        } else if (now > modeUntil) {
            pick();
        }
        px = Math.max(0, Math.min(sc[0] - petW, px));
        py = Math.max(0, Math.min(sc[1] - petH, py));
        petLp.x = (int) px;
        petLp.y = (int) (py + yoff);
        wm.updateViewLayout(pet, petLp);
        placeBubble(sc);
    }

    private final View.OnTouchListener touch = new View.OnTouchListener() {
        float offX, offY, downX, downY;
        boolean moved, longDone;
        final Runnable longPress = () -> {
            if (!moved) {
                longDone = true;
                openApp();
            }
        };

        @Override
        public boolean onTouch(View v, MotionEvent e) {
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    downX = e.getRawX();
                    downY = e.getRawY();
                    offX = px - downX;
                    offY = py - downY;
                    moved = false;
                    longDone = false;
                    ui.postDelayed(longPress, 700);
                    return true;
                case MotionEvent.ACTION_MOVE:
                    if (!moved && Math.hypot(e.getRawX() - downX, e.getRawY() - downY) > ViewConfiguration.get(ctx).getScaledTouchSlop()) {
                        moved = true;
                        dragging = true;
                        ui.removeCallbacks(longPress);
                        showClose();
                        setSprite("happy");
                    }
                    if (moved) {
                        px = e.getRawX() + offX;
                        py = e.getRawY() + offY;
                        petLp.x = (int) px;
                        petLp.y = (int) py;
                        wm.updateViewLayout(pet, petLp);
                        placeBubble(screen());
                        hover(over());
                    }
                    return true;
                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    ui.removeCallbacks(longPress);
                    if (moved) {
                        boolean on = over();
                        dragging = false;
                        hideClose();
                        if (on && e.getActionMasked() == MotionEvent.ACTION_UP) {
                            prefs().edit().putBoolean("pet_on", false).apply();
                            hidePet();
                        } else {
                            int[] sc = screen();
                            px = Math.max(0, Math.min(sc[0] - petW, px));
                            py = Math.max(0, Math.min(sc[1] - petH, py));
                            pick();
                        }
                    } else if (!longDone && e.getActionMasked() == MotionEvent.ACTION_UP) {
                        cheer();
                    }
                    return true;
                default:
                    return true;
            }
        }
    };

    private String sound() {
        switch (kind) {
            case "cat": return "Mew mew";
            case "dog": return "Ho ho";
            case "bear": return "Grrr~";
            case "rabbit": return "Pip pip";
            case "bird": return "♪ ♫";
            default: return "🫧 ○ °";
        }
    }

    private void sleepZ(long now, int[] sc) {
        if (zz == null) {
            zz = new TextView(ctx);
            zz.setTextColor(Color.parseColor("#7e57c2"));
            zz.setTypeface(null, android.graphics.Typeface.BOLD);
            zz.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 20);
            zz.setShadowLayer(4, 0, 0, Color.WHITE);
            zzLp = params(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, false);
            try { wm.addView(zz, zzLp); } catch (Exception e) { zz = null; return; }
        }
        String[] frames = {"z", "z Z", "z Z Z"};
        zz.setText(frames[(int) ((now / 700) % 3)]);
        zzLp.x = Math.min(sc[0] - dp(60), (int) px + petW - dp(20));
        zzLp.y = (int) py - dp(10) - (int) ((now / 40) % 20);
        try { wm.updateViewLayout(zz, zzLp); } catch (Exception e) { /* ignore */ }
    }

    private void hideZ() {
        if (zz != null) {
            try { wm.removeView(zz); } catch (Exception e) { /* ignore */ }
            zz = null;
        }
    }

    private void openApp() {
        try {
            Intent i = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
            if (i != null) {
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(i);
            }
        } catch (Exception e) {
            // ignore
        }
    }

    private void cheer() {
        long now = SystemClock.uptimeMillis();
        mode = PLAY;
        modeStart = now;
        modeUntil = now + 1800;
        setSprite("happy");
        say("💗 " + sound(), 1800);
    }

    // ───────────── ✕ ─────────────

    private void showClose() {
        if (close != null) return;
        int[] sc = screen();
        closeSize = dp(64);
        close = new TextView(ctx);
        close.setText("✕");
        close.setTextColor(Color.WHITE);
        close.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 26);
        close.setGravity(Gravity.CENTER);
        hover(false);
        closeLp = params(closeSize, closeSize, false);
        closeLp.x = (sc[0] - closeSize) / 2;
        closeLp.y = sc[1] - closeSize - dp(90);
        try { wm.addView(close, closeLp); } catch (Exception e) { close = null; }
    }

    private void hideClose() {
        if (close != null) {
            try { wm.removeView(close); } catch (Exception e) { /* ignore */ }
            close = null;
        }
    }

    private boolean over() {
        if (close == null || pet == null) return false;
        float cx = px + petW / 2f, cy = py + petH / 2f;
        float tx2 = closeLp.x + closeSize / 2f, ty2 = closeLp.y + closeSize / 2f;
        return Math.hypot(cx - tx2, cy - ty2) < dp(80);
    }

    private void hover(boolean on) {
        if (close == null) return;
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setColor(on ? Color.parseColor("#E53935") : Color.parseColor("#99000000"));
        g.setStroke(dp(2), Color.WHITE);
        close.setBackground(g);
        close.setScaleX(on ? 1.25f : 1f);
        close.setScaleY(on ? 1.25f : 1f);
    }

    // ───────────── فقاعة الكلام ─────────────

    /** الحيوان يحكي نصاً قصيراً ويقفز */
    public void say(String text) {
        say(text, 6000);
    }

    private void say(String text, long ms) {
        say(text, ms, true);
    }

    private void say(String text, long ms, boolean play) {
        ui.post(() -> {
            if (pet == null) return;
            long now = SystemClock.uptimeMillis();
            if (play && mode != PLAY) {
                mode = PLAY;
                modeStart = now;
                modeUntil = now + Math.min(ms, 3000);
                setSprite("happy");
            }
            if (bubble == null) {
                bubble = new TextView(ctx);
                bubble.setTextColor(Color.parseColor("#4a1020"));
                bubble.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 14);
                bubble.setGravity(Gravity.CENTER);
                bubble.setPadding(dp(12), dp(8), dp(12), dp(8));
                bubble.setMaxWidth(dp(220));
                GradientDrawable g = new GradientDrawable();
                g.setCornerRadius(dp(16));
                g.setColor(Color.WHITE);
                g.setStroke(dp(2), Color.parseColor("#ff8fb1"));
                bubble.setBackground(g);
                bubbleLp = params(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, false);
                try { wm.addView(bubble, bubbleLp); } catch (Exception e) { bubble = null; return; }
            }
            bubble.setText(text);
            bubble.measure(View.MeasureSpec.makeMeasureSpec(dp(220), View.MeasureSpec.AT_MOST),
                    View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
            bubbleW = bubble.getMeasuredWidth();
            bubbleH = bubble.getMeasuredHeight();
            placeBubble(screen());
            ui.removeCallbacks(hideBubbleTask);
            ui.postDelayed(hideBubbleTask, ms);
        });
    }

    private final Runnable hideBubbleTask = this::hideBubble;

    private void hideBubble() {
        if (bubble != null) {
            try { wm.removeView(bubble); } catch (Exception e) { /* ignore */ }
            bubble = null;
        }
    }

    private void placeBubble(int[] sc) {
        if (bubble == null) return;
        int x = (int) (px + petW / 2f - bubbleW / 2f);
        x = Math.max(dp(4), Math.min(sc[0] - bubbleW - dp(4), x));
        int y = (int) (py + yoff) - bubbleH - dp(4);
        if (y < dp(30)) y = (int) (py + yoff) + petH;
        bubbleLp.x = x;
        bubbleLp.y = y;
        try { wm.updateViewLayout(bubble, bubbleLp); } catch (Exception e) { /* ignore */ }
    }

    // ───────────── صورة مكان أيقونة الإشعار في شريط الحالة ─────────────

    private int statusBarHeight() {
        int id = ctx.getResources().getIdentifier("status_bar_height", "dimen", "android");
        return id > 0 ? ctx.getResources().getDimensionPixelSize(id) : dp(24);
    }

    /** الحجم تلقائي حسب ارتفاع شريط الحالة ما لم يختر المستخدم حجماً */
    private int batSize(SharedPreferences p) {
        int s = p.getInt("bat_size", 0);
        return s > 0 ? dp(Math.min(48, s)) : Math.round(statusBarHeight() * 0.68f);
    }

    private LinearLayout batteryView(SharedPreferences p, int px) {
        String img = p.getString("bat_img", "");
        String text = p.getString("bat_text", "");
        if (img.isEmpty() && text.isEmpty()) return null;
        LinearLayout v = new LinearLayout(ctx);
        v.setOrientation(LinearLayout.HORIZONTAL);
        v.setGravity(Gravity.CENTER_VERTICAL);
        if (!img.isEmpty()) {
            try (InputStream in = ctx.getAssets().open("gifts/" + img + ".webp")) {
                Bitmap b = BitmapFactory.decodeStream(in);
                if (b == null) return null;
                ImageView iv = new ImageView(ctx);
                iv.setImageBitmap(b);
                iv.setScaleType(ImageView.ScaleType.FIT_CENTER);
                v.addView(iv, new LinearLayout.LayoutParams(px, px));
            } catch (Exception e) {
                return null;
            }
        } else {
            TextView t = new TextView(ctx);
            t.setText(text);
            t.setSingleLine(true);
            t.setTextColor(Color.WHITE);
            t.setTypeface(null, android.graphics.Typeface.BOLD);
            t.setTextSize(TypedValue.COMPLEX_UNIT_PX, Math.max(dp(9), px * 0.6f));
            t.setShadowLayer(3, 0, 0, Color.BLACK);
            v.addView(t);
        }
        v.measure(View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED),
                View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
        return v;
    }

    private void showBattery(SharedPreferences p) {
        hideBattery();
        bar = batteryView(p, batSize(p));
        if (bar == null) return;
        WindowManager.LayoutParams lp = params(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, false);
        int cx = p.getInt("bat_cx", -1);
        if (cx >= 0) {
            int[] sc = screen();
            lp.x = cx * sc[0] / 1000 - bar.getMeasuredWidth() / 2;
            lp.y = p.getInt("bat_cy", statusBarHeight() / 2) - bar.getMeasuredHeight() / 2;
        } else {
            lp.gravity = Gravity.TOP | Gravity.END;
            lp.x = dp(p.getInt("bat_x", 56));
            lp.y = Math.max(0, (statusBarHeight() - bar.getMeasuredHeight()) / 2);
        }
        try {
            wm.addView(bar, lp);
        } catch (Exception e) {
            bar = null;
        }
    }

    private void hideBattery() {
        if (bar != null) {
            try { wm.removeView(bar); } catch (Exception e) { /* ignore */ }
            bar = null;
        }
    }

    // ───────────── ضبط المكان بالسحب ─────────────

    private void showCalib(SharedPreferences p) {
        if (calGem != null) return;
        calGem = batteryView(p, batSize(p));
        if (calGem == null) return;
        int[] sc = screen();
        calW = calGem.getMeasuredWidth();
        calH = calGem.getMeasuredHeight();
        int cx = p.getInt("bat_cx", -1);
        calCx = cx >= 0 ? cx * sc[0] / 1000f : sc[0] / 2f;
        calCy = sc[1] * 0.3f;
        calGemLp = params(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, true);
        calGem.setOnTouchListener(new View.OnTouchListener() {
            float offX, offY;
            @Override
            public boolean onTouch(View v, MotionEvent e) {
                if (e.getActionMasked() == MotionEvent.ACTION_DOWN) {
                    offX = calCx - e.getRawX();
                    offY = calCy - e.getRawY();
                } else if (e.getActionMasked() == MotionEvent.ACTION_MOVE) {
                    calCx = e.getRawX() + offX;
                    calCy = e.getRawY() + offY;
                    moveCalib(0, 0);
                }
                return true;
            }
        });
        calGemLp.x = (int) calCx - calW / 2;
        calGemLp.y = (int) calCy - calH / 2;

        calPanel = new LinearLayout(ctx);
        calPanel.setOrientation(LinearLayout.VERTICAL);
        calPanel.setGravity(Gravity.CENTER);
        calPanel.setPadding(dp(12), dp(10), dp(12), dp(10));
        GradientDrawable g = new GradientDrawable();
        g.setCornerRadius(dp(16));
        g.setColor(Color.parseColor("#E6222233"));
        calPanel.setBackground(g);
        TextView hint = new TextView(ctx);
        hint.setText(p.getString("cal_hint", ""));
        hint.setTextColor(Color.WHITE);
        hint.setGravity(Gravity.CENTER);
        hint.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 13);
        hint.setMaxWidth(dp(260));
        calPanel.addView(hint);
        LinearLayout row = new LinearLayout(ctx);
        row.setGravity(Gravity.CENTER);
        String[] label = {"◀", "▶", "▲", "▼", "✓"};
        for (int i = 0; i < label.length; i++) {
            final int k = i;
            TextView b = new TextView(ctx);
            b.setText(label[i]);
            b.setTextColor(Color.WHITE);
            b.setGravity(Gravity.CENTER);
            b.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 20);
            GradientDrawable bg = new GradientDrawable();
            bg.setShape(GradientDrawable.OVAL);
            bg.setColor(Color.parseColor(i == 4 ? "#43A047" : "#667788"));
            b.setBackground(bg);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(44), dp(44));
            lp.setMargins(dp(4), dp(8), dp(4), 0);
            b.setOnClickListener(v -> {
                if (k == 0) moveCalib(-dp(1), 0);
                else if (k == 1) moveCalib(dp(1), 0);
                else if (k == 2) moveCalib(0, -dp(1));
                else if (k == 3) moveCalib(0, dp(1));
                else finishCalib();
            });
            row.addView(b, lp);
        }
        calPanel.addView(row);
        calPanelLp = params(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, true);
        calPanelLp.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        calPanelLp.y = (int) (sc[1] * 0.5f);
        try {
            wm.addView(calGem, calGemLp);
            wm.addView(calPanel, calPanelLp);
        } catch (Exception e) {
            hideCalib();
        }
    }

    private void moveCalib(int dx, int dy) {
        if (calGem == null) return;
        calCx += dx;
        calCy += dy;
        calGemLp.x = (int) calCx - calW / 2;
        calGemLp.y = (int) calCy - calH / 2;
        try { wm.updateViewLayout(calGem, calGemLp); } catch (Exception e) { /* ignore */ }
    }

    private void finishCalib() {
        int[] sc = screen();
        prefs().edit().putInt("bat_cx", Math.round(calCx * 1000f / sc[0])).putInt("bat_cy", Math.round(calCy))
                .putBoolean("bat_cal", false).putBoolean("bat_on", true).apply();
        hideCalib();
        refresh();
    }

    private void hideCalib() {
        for (View v : new View[]{calGem, calPanel}) {
            if (v != null) {
                try { wm.removeView(v); } catch (Exception e) { /* ignore */ }
            }
        }
        calGem = null;
        calPanel = null;
    }
}
