package com.duvy.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/** Home-screen widget: partner name and days together. A Duvy+ perk; the app tells us whether it is unlocked. */
public class DuvyWidget extends AppWidgetProvider {
    static final String PREFS = "duvy_widget";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    /** Called by the app whenever it has fresh data. */
    static void save(Context ctx, String partner, long since, boolean locked, String daysLabel, String lockText) {
        SharedPreferences.Editor e = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit();
        e.putString("partner", partner).putLong("since", since).putBoolean("locked", locked)
                .putString("days", daysLabel).putString("lock", lockText).apply();
        refresh(ctx);
    }

    static void clear(Context ctx) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear().apply();
        refresh(ctx);
    }

    static void refresh(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, DuvyWidget.class));
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    private static RemoteViews build(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_duvy);
        long since = p.getLong("since", 0);
        String partner = p.getString("partner", "");
        if (since <= 0 || partner.isEmpty()) {
            v.setTextViewText(R.id.w_title, "💗 Duvy");
            v.setTextViewText(R.id.w_days, "—");
            v.setTextViewText(R.id.w_sub, "");
        } else if (p.getBoolean("locked", false)) {
            v.setTextViewText(R.id.w_title, "♥ " + partner + " ♥");
            v.setTextViewText(R.id.w_days, "💎");
            v.setTextViewText(R.id.w_sub, p.getString("lock", "Duvy+"));
        } else {
            long days = Math.max(0, (System.currentTimeMillis() - since) / 86400000L);
            v.setTextViewText(R.id.w_title, "♥ " + partner + " ♥");
            v.setTextViewText(R.id.w_days, String.valueOf(days));
            v.setTextViewText(R.id.w_sub, "✦ " + p.getString("days", "days") + " ✦");
        }
        Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }
}
