package com.duvy.app;

import android.app.KeyguardManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.widget.ImageView;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONObject;
import org.json.JSONTokener;

/** تسأل السيرفر عن الجديد حتى والتطبيق مسكر. لا تستلم أي نص من الرسائل. */
public class DuvyService extends Service {
    static final String PREFS = "duvy";
    private static final String QUIET = "quiet2", EVENTS = "events", ALERT = "alert2", SOFT = "soft2";
    private HandlerThread thread;
    private Handler worker;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private String shownIcon = "";
    private long waitingDrawing = 0;
    private View overlay;

    private final BroadcastReceiver unlocked = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            worker.post(() -> showDrawing());
        }
    };

    private final Runnable loop = new Runnable() {
        @Override
        public void run() {
            try {
                poll();
            } catch (Exception ignored) {
                // لا يوجد اتصال، نحاول لاحقاً
            }
            PowerManager power = (PowerManager) getSystemService(POWER_SERVICE);
            worker.postDelayed(this, power.isInteractive() ? 10000 : 30000);
        }
    };

    static void start(Context c) {
        if (!c.getSharedPreferences(PREFS, MODE_PRIVATE).contains("device")) return;
        Intent i = new Intent(c, DuvyService.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        channels();
        thread = new HandlerThread("duvy");
        thread.start();
        worker = new Handler(thread.getLooper());
        registerReceiver(unlocked, new IntentFilter(Intent.ACTION_USER_PRESENT));
        worker.post(loop);
        floaty = new Floaty(this);
        floaty.refresh();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (floaty != null) floaty.refresh();
        shownIcon = iconKey();
        Notification n = ongoing(shownIcon);
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING);
        else startForeground(1, n);
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        unregisterReceiver(unlocked);
        worker.removeCallbacksAndMessages(null);
        thread.quitSafely();
        removeOverlay();
        if (floaty != null) floaty.destroy();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    private String text(String key) {
        try {
            return new JSONObject(prefs().getString("texts", "{}")).optString(key, "Duvy")
                    .replace("{n}", prefs().getString("name", ""));
        } catch (Exception e) {
            return "Duvy";
        }
    }

    private void channels() {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.deleteNotificationChannel("service");
        NotificationChannel quiet = new NotificationChannel(QUIET, "Duvy", NotificationManager.IMPORTANCE_MIN);
        quiet.setShowBadge(false);
        nm.createNotificationChannel(quiet);
        nm.createNotificationChannel(new NotificationChannel(EVENTS, "Duvy 💌", NotificationManager.IMPORTANCE_HIGH));
        nm.deleteNotificationChannel("alert");
        NotificationChannel alert = new NotificationChannel(ALERT, "Duvy 🔔", NotificationManager.IMPORTANCE_HIGH);
        alert.enableVibration(true);
        alert.setVibrationPattern(new long[]{0, 250, 120, 250});
        alert.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build());
        nm.createNotificationChannel(alert);
        NotificationChannel soft = new NotificationChannel(SOFT, "Duvy 🤍", NotificationManager.IMPORTANCE_LOW);
        soft.setSound(null, null);
        soft.enableVibration(false);
        soft.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        nm.createNotificationChannel(soft);
    }

    private Notification.Builder builder(String channel) {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, channel) : new Notification.Builder(this);
        Intent open = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        b.setContentIntent(PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE));
        b.setColor(Color.parseColor("#800020"));
        return b;
    }

    // أيقونة الإشعار الدائم هي التي تظهر بجانب الساعة: شكل الهدية المعروضة
    private int icon(String gift) {
        switch (gift) {
            case "kiss": return R.drawable.ic_g_kiss;
            case "bear": return R.drawable.ic_g_bear;
            case "rose": return R.drawable.ic_g_rose;
            case "letter": return R.drawable.ic_g_letter;
            case "bouquet": return R.drawable.ic_g_bouquet;
            case "f_rose": return R.drawable.ic_g_rose;
            case "f_tulip": return R.drawable.ic_g_tulip;
            default: return gift.startsWith("f_") ? R.drawable.ic_g_flower : R.drawable.ic_g_heart;
        }
    }

    // الهدية المختارة للبطارية لها الأولوية، وإلا الهدية المعروضة من الصندوق
    private String iconKey() {
        String pick = prefs().getString("bat_img", "");
        return pick.isEmpty() ? prefs().getString("featured", "") : pick;
    }

    // شكل بلون واحد (أبيض) للهدية: أندرويد يلوّنه حسب ثيم الموبايل ويناسب حجم أيقونات الشريط
    private android.graphics.drawable.Icon silhouette(String gift) {
        if (gift.isEmpty() || Build.VERSION.SDK_INT < 23) return null;
        try (java.io.InputStream in = getAssets().open("gifts_sil/" + gift + ".png")) {
            android.graphics.Bitmap b = android.graphics.BitmapFactory.decodeStream(in);
            return b == null ? null : android.graphics.drawable.Icon.createWithBitmap(b);
        } catch (Exception e) {
            return null;
        }
    }

    private Notification ongoing(String gift) {
        Notification.Builder nb = builder(QUIET);
        android.graphics.drawable.Icon sil = silhouette(gift);
        if (sil != null) nb.setSmallIcon(sil); else nb.setSmallIcon(icon(gift));
        return nb.setContentTitle("Duvy").setContentText(text("running"))
                .setOngoing(true).setShowWhen(false).setPriority(Notification.PRIORITY_MIN).build();
    }

    private Floaty floaty;

    private void notice(int id, String key, boolean alert) { notice(id, key, alert ? ALERT : EVENTS); }

    private void notice(int id, String key, String channel) {
        if (floaty != null) floaty.say(text(key));
        Notification.Builder b = builder(channel).setSmallIcon(R.drawable.ic_g_heart)
                .setContentTitle("Duvy").setContentText(text(key)).setAutoCancel(true)
                .setVisibility(Notification.VISIBILITY_PRIVATE);
        if (Build.VERSION.SDK_INT < 26 && !SOFT.equals(channel)) b.setDefaults(Notification.DEFAULT_ALL).setPriority(Notification.PRIORITY_HIGH);
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(id, b.build());
    }

    private Object call(String function, JSONObject args) throws Exception {
        SharedPreferences p = prefs();
        args.put("p_key", p.getString("device", ""));
        HttpURLConnection c = (HttpURLConnection) new URL(p.getString("url", "") + "/rest/v1/rpc/" + function).openConnection();
        try {
            c.setConnectTimeout(15000);
            c.setReadTimeout(15000);
            c.setRequestMethod("POST");
            c.setRequestProperty("apikey", p.getString("apikey", ""));
            c.setRequestProperty("Content-Type", "application/json");
            c.setDoOutput(true);
            try (OutputStream out = c.getOutputStream()) {
                out.write(args.toString().getBytes("UTF-8"));
            }
            if (c.getResponseCode() >= 300) throw new Exception("http " + c.getResponseCode());
            ByteArrayOutputStream body = new ByteArrayOutputStream();
            try (InputStream in = c.getInputStream()) {
                byte[] buffer = new byte[8192];
                for (int n; (n = in.read(buffer)) > 0; ) body.write(buffer, 0, n);
            }
            String s = body.toString("UTF-8");
            return s.isEmpty() ? null : new JSONTokener(s).nextValue();
        } finally {
            c.disconnect();
        }
    }

    private void poll() throws Exception {
        Object result = call("device_poll", new JSONObject());
        if (!(result instanceof JSONObject)) return;
        JSONObject r = (JSONObject) result;
        SharedPreferences p = prefs();
        if (r.optBoolean("revoked")) {
            p.edit().remove("device").apply();
            stopSelf();
            return;
        }
        if (!r.optBoolean("paired")) return;

        boolean ready = p.getBoolean("ready", false);
        // والتطبيق مفتوح أمام المستخدم لا حاجة لإشعار
        boolean tell = ready && !MainActivity.visible;
        SharedPreferences.Editor e = p.edit().putString("name", r.optString("name")).putBoolean("ready", true);

        String[] counters = {"message", "location", "gift", "play", "touch", "letter", "game", "remind", "garden", "pet", "occasion"};
        for (int i = 0; i < counters.length; i++) {
            long now = r.optLong(counters[i]);
            if (now > p.getLong(counters[i], 0)) {
                e.putLong(counters[i], now);
                if (tell) {
                    e.apply();
                    notice(i < 10 ? 10 + i : 24, counters[i], false);
                }
            }
        }
        JSONObject nudge = r.optJSONObject("nudge");
        if (nudge != null && nudge.optLong("id") > p.getLong("nudge", 0)) {
            e.putLong("nudge", nudge.optLong("id"));
            e.apply();
            if (tell) notice(20, "nudge", "alert".equals(nudge.optString("style")) ? ALERT : SOFT);
        }
        for (String key : new String[]{"upset", "mood"}) {
            String now = r.isNull(key) ? "" : r.optString(key);
            if (!now.equals(p.getString(key, ""))) {
                e.putString(key, now);
                e.apply();
                if (tell && !now.isEmpty()) notice(key.equals("upset") ? 21 : 22, key, false);
            }
        }
        String featured = r.isNull("featured") ? "" : r.optString("featured");
        e.putString("featured", featured).apply();
        if (!iconKey().equals(shownIcon)) {
            shownIcon = iconKey();
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(1, ongoing(shownIcon));
        }
        waitingDrawing = r.isNull("drawing") ? 0 : r.optLong("drawing");
        if (waitingDrawing > p.getLong("drawing", 0) && !MainActivity.visible) {
            p.edit().putLong("drawing", waitingDrawing).apply();
            notice(23, "drawing", false);
        }
        showDrawing();
    }

    // تظهر الرسمة 5 ثوان فوق الشاشة حين يكون الموبايل مفتوحاً (تحتاج إذن الظهور فوق التطبيقات)
    private void showDrawing() {
        long id = waitingDrawing;
        if (id == 0 || overlay != null || MainActivity.visible) return;
        if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)) return;
        PowerManager power = (PowerManager) getSystemService(POWER_SERVICE);
        KeyguardManager lock = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        if (!power.isInteractive() || lock.isKeyguardLocked()) return;
        try {
            Object data = call("device_drawing", new JSONObject().put("p_id", id));
            if (!(data instanceof String)) return;
            String s = (String) data;
            byte[] bytes = Base64.decode(s.substring(s.indexOf(',') + 1), Base64.DEFAULT);
            Bitmap picture = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
            if (picture == null) return;
            waitingDrawing = 0;
            ui.post(() -> {
                if (addOverlay(picture)) {
                    new Thread(() -> {
                        try { call("device_seen_drawing", new JSONObject().put("p_id", id)); } catch (Exception ignored) { }
                    }).start();
                }
            });
        } catch (Exception ignored) {
        }
    }

    private boolean addOverlay(Bitmap picture) {
        removeOverlay();
        ImageView image = new ImageView(this);
        image.setImageBitmap(picture);
        image.setBackgroundColor(0xCC3D0818);
        image.setPadding(40, 80, 40, 80);
        image.setOnClickListener(v -> removeOverlay());
        int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                : WindowManager.LayoutParams.TYPE_PHONE;
        WindowManager.LayoutParams params = new WindowManager.LayoutParams(WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.MATCH_PARENT, type, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT);
        try {
            ((WindowManager) getSystemService(WINDOW_SERVICE)).addView(image, params);
            overlay = image;
            ui.postDelayed(this::removeOverlay, 8000);
            return true;
        } catch (Exception ignored) {
            return false;
        }
    }

    private void removeOverlay() {
        ui.removeCallbacksAndMessages(null);
        if (overlay == null) return;
        try {
            ((WindowManager) getSystemService(WINDOW_SERVICE)).removeView(overlay);
        } catch (Exception ignored) {
        }
        overlay = null;
    }
}
