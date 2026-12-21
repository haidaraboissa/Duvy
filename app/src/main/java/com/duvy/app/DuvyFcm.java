package com.duvy.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;
import org.json.JSONObject;

/** إشعارات الأصدقاء عبر Firebase والتطبيق مغلق. الرسالة تحمل نوع الحدث واسم المرسل فقط، لا نص الرسالة. */
public class DuvyFcm extends FirebaseMessagingService {
    private static final String PREFS = "duvy_push", ALERT = "alert2", SOFT = "soft2";
    static final String EVENTS = "events";

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    static String token(Context c) {
        return prefs(c).getString("token", "");
    }

    static void saveTexts(Context c, String json) {
        prefs(c).edit().putString("texts", json).apply();
    }

    /** يطلب الرمز من Firebase ويحفظه ليرسله التطبيق للخادم */
    static void fetchToken(Context c) {
        try {
            final Context app = c.getApplicationContext();
            FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
                if (task.isSuccessful() && task.getResult() != null) prefs(app).edit().putString("token", task.getResult()).apply();
            });
        } catch (Throwable ignored) {
        }
    }

    @Override
    public void onNewToken(String token) {
        prefs(this).edit().putString("token", token).apply();
    }

    @Override
    public void onMessageReceived(RemoteMessage message) {
        Map<String, String> d = message.getData();
        String key = d.get("t");
        if (key == null || MainActivity.visible) return;
        String mode = d.get("a") == null ? "0" : d.get("a");
        boolean alert = "1".equals(mode), soft = "2".equals(mode);
        String name = d.get("n") == null ? "" : d.get("n");
        String body = "Duvy";
        try {
            body = new JSONObject(prefs(this).getString("texts", "{}")).optString(key, "Duvy").replace("{n}", name);
        } catch (Exception ignored) {
        }
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            channels(nm);
            b = new Notification.Builder(this, alert ? ALERT : soft ? SOFT : EVENTS);
        } else {
            b = new Notification.Builder(this).setDefaults(Notification.DEFAULT_ALL).setPriority(Notification.PRIORITY_HIGH);
        }
        Intent open = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (d.get("s") != null) open.putExtra("open", ("1".equals(d.get("p")) ? "1|" : "0|") + d.get("s"));
        b.setContentIntent(PendingIntent.getActivity(this, (int) (System.currentTimeMillis() & 0xfffffff), open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT))
                .setColor(Color.parseColor("#800020")).setSmallIcon(R.drawable.ic_g_heart)
                .setContentTitle("Duvy").setContentText(body).setAutoCancel(true)
                .setVisibility(Notification.VISIBILITY_PRIVATE);
        nm.notify(100 + (key + name).hashCode() % 10000, b.build());
    }

    static void ensureChannels(Context c) { new DuvyFcm().channels((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)); }

    private void channels(NotificationManager nm) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel ev = new NotificationChannel(EVENTS, "Duvy 💌", NotificationManager.IMPORTANCE_HIGH);
        ev.enableVibration(true);
        ev.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build());
        ev.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        nm.createNotificationChannel(ev);
        nm.deleteNotificationChannel("alert");
        NotificationChannel alert = new NotificationChannel(ALERT, "Duvy 🔔", NotificationManager.IMPORTANCE_HIGH);
        alert.enableVibration(true);
        alert.setVibrationPattern(new long[]{0, 250, 120, 250});
        alert.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build());
        nm.createNotificationChannel(alert);
        nm.deleteNotificationChannel("alert");
        NotificationChannel soft = new NotificationChannel(SOFT, "Duvy 🤍", NotificationManager.IMPORTANCE_LOW);
        soft.setSound(null, null);
        soft.enableVibration(false);
        soft.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        nm.createNotificationChannel(soft);
    }
}
