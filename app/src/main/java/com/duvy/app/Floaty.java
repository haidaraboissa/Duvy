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
    private TextView pct;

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
                if (can && p.getBoolean("bat_on", false)) showBattery(p); else hideBattery();
            } catch (Exception e) {
                // لا نوقف الخدمة بسبب شاشة عائمة
            }
        });
    }

    public void destroy() {
        ui.removeCallbacksAndMessages(null);
        hidePet();
        hideBattery();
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
        pick();
        ui.removeCallbacks(tick);
        ui.post(tick);
    }

    private void hidePet() {
        ui.removeCallbacks(tick);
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
                yoff = (float) (Math.sin(now / 110.0) * dp(3));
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
        say("💗", 1800);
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
        ui.post(() -> {
            if (pet == null) return;
            long now = SystemClock.uptimeMillis();
            if (mode != PLAY) {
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

    // ───────────── بطارية شريط الحالة ─────────────

    private void showBattery(SharedPreferences p) {
        hideBattery();
        String img = p.getString("bat_img", "");
        String text = p.getString("bat_text", "");
        boolean withPct = p.getBoolean("bat_pct", false);
        if (img.isEmpty() && text.isEmpty() && !withPct) return;
        int s = Math.max(10, Math.min(48, p.getInt("bat_size", 22)));
        bar = new LinearLayout(ctx);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        if (!img.isEmpty()) {
            try (InputStream in = ctx.getAssets().open("gifts/" + img + ".webp")) {
                Bitmap b = BitmapFactory.decodeStream(in);
                if (b != null) {
                    ImageView v = new ImageView(ctx);
                    v.setImageBitmap(b);
                    v.setScaleType(ImageView.ScaleType.FIT_CENTER);
                    bar.addView(v, new LinearLayout.LayoutParams(dp(s), dp(s)));
                }
            } catch (Exception e) {
                // صورة غير موجودة: نكمل بالنص
            }
        } else if (!text.isEmpty()) {
            TextView t = new TextView(ctx);
            t.setText(text);
            t.setSingleLine(true);
            t.setTextColor(Color.WHITE);
            t.setTypeface(null, android.graphics.Typeface.BOLD);
            t.setTextSize(TypedValue.COMPLEX_UNIT_DIP, Math.max(9, s * 0.55f));
            t.setShadowLayer(3, 0, 0, Color.BLACK);
            bar.addView(t);
        }
        if (withPct) {
            pct = new TextView(ctx);
            pct.setTextColor(Color.WHITE);
            pct.setTypeface(null, android.graphics.Typeface.BOLD);
            pct.setTextSize(TypedValue.COMPLEX_UNIT_DIP, Math.max(9, s * 0.5f));
            pct.setShadowLayer(3, 0, 0, Color.BLACK);
            pct.setPadding(dp(3), 0, 0, 0);
            bar.addView(pct);
            updatePct();
        }
        WindowManager.LayoutParams lp = params(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, false);
        lp.gravity = Gravity.TOP | Gravity.END;
        lp.x = dp(p.getInt("bat_x", 56));
        lp.y = dp(p.getInt("bat_y", 2));
        try {
            wm.addView(bar, lp);
        } catch (Exception e) {
            bar = null;
            return;
        }
        ui.removeCallbacks(pctTask);
        if (withPct) ui.postDelayed(pctTask, 30000);
    }

    private final Runnable pctTask = new Runnable() {
        @Override
        public void run() {
            if (bar == null || pct == null) return;
            updatePct();
            ui.postDelayed(this, 30000);
        }
    };

    private void updatePct() {
        if (pct == null) return;
        Intent i = ctx.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        if (i == null) return;
        int level = i.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), scale = i.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
        if (level >= 0 && scale > 0) pct.setText((level * 100 / scale) + "%");
    }

    private void hideBattery() {
        ui.removeCallbacks(pctTask);
        if (bar != null) {
            try { wm.removeView(bar); } catch (Exception e) { /* ignore */ }
            bar = null;
            pct = null;
        }
    }
}
