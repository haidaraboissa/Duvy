package com.duvy.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import android.graphics.Insets;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.FrameLayout;
import android.webkit.JsPromptResult;
import org.json.JSONObject;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;

public class MainActivity extends Activity {
    private static final String HOST = "appassets.duvy";
    private static final int PICK = 1, MIC = 2, LOC = 3, NOTIFY = 4, SONG = 5;
    static volatile boolean visible;
    private GeolocationPermissions.Callback geoCallback;
    private String geoOrigin;
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest micRequest;
    private java.io.OutputStream saveOut;
    private Uri saveUri;
    private String saveMime = "";

    private void saveClose() {
        try { if (saveOut != null) saveOut.close(); } catch (Exception e) { /* ignore */ }
        saveOut = null;
        saveUri = null;
    }

    private FrameLayout rootView;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        // Android 15+ draws edge-to-edge: pad the page by the system bars and the keyboard ourselves
        FrameLayout root = new FrameLayout(this);
        rootView = root;
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, ins) -> {
            int l, t, r, b;
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = ins.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                l = i.left; t = i.top; r = i.right; b = i.bottom;
            } else {
                l = ins.getSystemWindowInsetLeft(); t = ins.getSystemWindowInsetTop();
                r = ins.getSystemWindowInsetRight(); b = ins.getSystemWindowInsetBottom();
            }
            v.setPadding(l, t, r, b);
            return ins;
        });
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(m, m);
            }
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);
        // لتشغيل صوت تنبيه النكزة دون لمس
        s.setMediaPlaybackRequiresUserGesture(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                String name = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
                if (name.isEmpty()) name = "index.html";
                if (name.contains("..")) return null;
                String type = name.endsWith(".js") ? "application/javascript"
                        : name.endsWith(".webp") ? "image/webp"
                        : name.endsWith(".png") ? "image/png"
                        : (name.endsWith(".jpg") || name.endsWith(".jpeg")) ? "image/jpeg"
                        : name.endsWith(".svg") ? "image/svg+xml"
                        : name.endsWith(".css") ? "text/css"
                        : name.endsWith(".json") ? "application/json"
                        : "text/html";
                try {
                    return new WebResourceResponse(type, type.startsWith("image/") ? null : "UTF-8", getAssets().open(name));
                } catch (IOException e) {
                    return null;
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                // الإطارات الداخلية (مشغل يوتيوب) تعمل داخل الصفحة
                if (!r.isForMainFrame()) return false;
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                // روابط الخريطة فقط تُفتح خارج التطبيق
                if ("https".equals(u.getScheme()) && ("maps.google.com".equals(u.getHost()) || "m.youtube.com".equals(u.getHost()))) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, u));
                    } catch (Exception ignored) {
                    }
                }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            // قناة الأوامر بين الصفحة وأندرويد، وتُقبل فقط من صفحات التطبيق نفسه
            @Override
            public boolean onJsPrompt(WebView v, String url, String message, String value, JsPromptResult result) {
                if (!"duvy".equals(message) || !HOST.equals(Uri.parse(url).getHost())) return false;
                String answer = "";
                try {
                    answer = command(new JSONObject(value));
                } catch (Exception ignored) {
                }
                result.confirm(answer);
                return true;
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                try {
                    Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                    pick.addCategory(Intent.CATEGORY_OPENABLE);
                    pick.setType("*/*");
                    java.util.ArrayList<String> types = new java.util.ArrayList<>();
                    for (String a : p.getAcceptTypes()) {
                        for (String one : a.split(",")) if (!one.trim().isEmpty() && one.trim().contains("/")) types.add(one.trim());
                    }
                    if (!types.isEmpty() && !types.contains("*/*")) pick.putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
                    startActivityForResult(pick, PICK);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (!HOST.equals(Uri.parse(origin).getHost())) {
                    cb.invoke(origin, false, false);
                } else if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    cb.invoke(origin, true, false);
                } else {
                    geoCallback = cb;
                    geoOrigin = origin;
                    requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION}, LOC);
                }
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                if (!HOST.equals(request.getOrigin().getHost())) {
                    request.deny();
                    return;
                }
                java.util.ArrayList<String> need = new java.util.ArrayList<>();
                for (String res : request.getResources()) {
                    if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res)) {
                        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) need.add(Manifest.permission.RECORD_AUDIO);
                    } else if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res)) {
                        if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) need.add(Manifest.permission.CAMERA);
                    } else {
                        request.deny();
                        return;
                    }
                }
                if (need.isEmpty()) {
                    request.grant(request.getResources());
                } else {
                    micRequest = request;
                    requestPermissions(need.toArray(new String[0]), MIC);
                }
            }
        });

        web.loadUrl("https://" + HOST + "/index.html");
        DuvyService.start(this);
        DuvyFcm.fetchToken(this);
        DuvyFcm.ensureChannels(this);
        takeOpen(getIntent());
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(DuvyService.PREFS, MODE_PRIVATE);
    }

    static volatile String pendingOpen = null;

    private static void takeOpen(Intent i) {
        if (i != null && i.getStringExtra("open") != null) { pendingOpen = i.getStringExtra("open"); i.removeExtra("open"); }
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        takeOpen(i);
        if (pendingOpen != null) web.evaluateJavascript("window.__checkOpen && window.__checkOpen()", null);
    }

    private long appVersion() {
        try {
            android.content.pm.PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0);
            return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
        } catch (Exception e) { return 0; }
    }

    private Billing billing;
    private Billing billing() { if (billing == null) billing = new Billing(this, web); return billing; }

    private String command(JSONObject c) throws Exception {
        switch (c.getString("cmd")) {
            case "bill_products": billing().products(); return "ok";
            case "bill_buy": billing().buy(c.getString("sku"), c.getString("account")); return "ok";
            case "bill_restore": billing().restore(); return "ok";
            case "bill_ack": billing().ack(c.getString("token")); return "ok";
            case "setup": {
                SharedPreferences.Editor e = prefs().edit();
                // حساب أو ربط جديد: نبدأ العدّ من الصفر دون إشعارات قديمة
                if (!c.getString("device").equals(prefs().getString("device", ""))) e.clear();
                e.putString("url", c.getString("url")).putString("apikey", c.getString("key"))
                        .putString("device", c.getString("device")).putString("texts", c.getJSONObject("texts").toString()).apply();
                DuvyService.start(this);
                return "ok";
            }
            case "exit":
                runOnUiThread(this::finish);
                return "ok";
            case "stop":
                prefs().edit().clear().apply();
                stopService(new Intent(this, DuvyService.class));
                return "ok";
            case "status": {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                PowerManager power = (PowerManager) getSystemService(POWER_SERVICE);
                return new JSONObject()
                        .put("notify", nm.areNotificationsEnabled())
                        .put("battery", Build.VERSION.SDK_INT < 23 || power.isIgnoringBatteryOptimizations(getPackageName()))
                        .put("overlay", Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(this))
                        .put("device", prefs().contains("device"))
                        .put("push", DuvyFcm.token(this))
                        .put("version", appVersion())
                        .put("maker", Build.MANUFACTURER == null ? "" : Build.MANUFACTURER.toLowerCase())
                        .toString();
            }
            // فتح رابط التحديث (متجر Google Play أو GitHub فقط)
            case "openurl": {
                Uri u = Uri.parse(c.getString("url"));
                if (!"https".equals(u.getScheme()) || !("play.google.com".equals(u.getHost()) || "github.com".equals(u.getHost()) || "haidaraboissa.github.io".equals(u.getHost()))) return "no";
                startActivity(new Intent(Intent.ACTION_VIEW, u));
                return "ok";
            }
            case "bars": {
                final boolean dark = c.optBoolean("dark");
                runOnUiThread(() -> {
                    if (rootView != null) {
                        if (dark) rootView.setBackgroundColor(0xFF15121F); else rootView.setBackground(null);
                    }
                    if (Build.VERSION.SDK_INT >= 30) {
                        WindowInsetsController wc = getWindow().getInsetsController();
                        if (wc != null) {
                            int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                            wc.setSystemBarsAppearance(dark ? 0 : m, m);
                        }
                    }
                });
                return "ok";
            }
            case "widget": {
                if (c.optBoolean("clear")) DuvyWidget.clear(this);
                else DuvyWidget.save(this, c.optString("partner"), c.optLong("since"), c.optBoolean("locked"), c.optString("days"), c.optString("lock"));
                return "ok";
            }
            case "share": {
                Intent sh = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, c.getString("text"));
                startActivity(Intent.createChooser(sh, null));
                return "ok";
            }
            case "mail": {
                open(new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:appduvy94@gmail.com"))
                        .putExtra(Intent.EXTRA_SUBJECT, "Duvy " + c.optString("subject"))
                        .putExtra(Intent.EXTRA_TEXT, c.optString("body")));
                return "ok";
            }
            case "bgsettings": {
                String[][] targets = {
                    {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
                    {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
                    {"com.huawei.systemmanager", "com.huawei.systemmanager.optimize.process.ProtectActivity"},
                    {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
                    {"com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"},
                    {"com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity"},
                    {"com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"},
                    {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
                    {"com.samsung.android.lool", "com.samsung.android.sm.battery.ui.BatteryActivity"},
                    {"com.asus.mobilemanager", "com.asus.mobilemanager.autostart.AutoStartActivity"},
                    {"com.letv.android.letvsafe", "com.letv.android.letvsafe.AutobootManageActivity"},
                    {"com.transsion.phonemaster", "com.cyin.himgr.autostart.AutoStartActivity"}};
                for (String[] t : targets) {
                    Intent i = new Intent().setClassName(t[0], t[1]);
                    if (getPackageManager().resolveActivity(i, 0) != null) {
                        try { open(i); return "ok"; } catch (Exception ignored) { }
                    }
                }
                open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                return "fallback";
            }
            case "powerkeeper": {
                Intent i = new Intent().setClassName("com.miui.powerkeeper", "com.miui.powerkeeper.ui.HiddenAppsConfigActivity")
                        .putExtra("package_name", getPackageName()).putExtra("package_label", "Duvy");
                if (getPackageManager().resolveActivity(i, 0) != null) { open(i); return "ok"; }
                return "none";
            }
            case "chansettings":
                if (Build.VERSION.SDK_INT >= 26) {
                    open(new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS)
                            .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()).putExtra(Settings.EXTRA_CHANNEL_ID, DuvyFcm.EVENTS));
                } else {
                    open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                }
                return "ok";
            case "pendingopen": {
                String v = pendingOpen; pendingOpen = null;
                return v == null ? "" : v;
            }
            case "pushtexts":
                DuvyFcm.saveTexts(this, c.getJSONObject("texts").toString());
                return "ok";
            case "notify":
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, NOTIFY);
                } else if (!((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).areNotificationsEnabled()) {
                    open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                }
                return "ok";
            case "battery":
                if (Build.VERSION.SDK_INT >= 23) {
                    open(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); // list screen: no special permission needed
                }
                return "ok";
            case "overlay":
                if (Build.VERSION.SDK_INT >= 23) {
                    open(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())));
                }
                return "ok";
            case "floaty": {
                SharedPreferences.Editor e = prefs().edit();
                JSONObject v = c.getJSONObject("set");
                for (String k : new String[]{"pet_on", "bat_on", "bat_pct", "bat_cal"}) if (v.has(k)) e.putBoolean(k, v.getBoolean(k));
                for (String k : new String[]{"pet_size", "bat_size", "bat_x", "bat_y", "bat_cx", "bat_cy"}) if (v.has(k)) e.putInt(k, v.getInt(k));
                for (String k : new String[]{"pet_kind", "bat_img", "bat_text", "cal_hint"}) if (v.has(k)) e.putString(k, v.getString(k));
                e.apply();
                DuvyService.start(this);
                return "ok";
            }
            case "floaty_get": {
                SharedPreferences p = prefs();
                return new JSONObject().put("pet_on", p.getBoolean("pet_on", false)).put("pet_kind", p.getString("pet_kind", ""))
                        .put("pet_size", p.getInt("pet_size", 90)).put("cal", p.getBoolean("bat_cal", false)).put("bat_on", p.getBoolean("bat_on", false))
                        .put("bat_img", p.getString("bat_img", "")).put("bat_text", p.getString("bat_text", ""))
                        .put("bat_size", p.getInt("bat_size", 0)).put("bat_cx", p.getInt("bat_cx", -1)).put("bat_x", p.getInt("bat_x", 56))
                        .put("bat_y", p.getInt("bat_y", 2)).put("bat_pct", p.getBoolean("bat_pct", false)).toString();
            }
            case "savefile": {
                String step = c.getString("step");
                if (step.equals("begin")) {
                    saveClose();
                    String name = c.getString("name").replaceAll("[\\\\/:*?\"<>|]", "_");
                    String mime = c.optString("mime", "application/octet-stream");
                    if (android.os.Build.VERSION.SDK_INT >= 29) {
                        android.content.ContentValues v = new android.content.ContentValues();
                        v.put(android.provider.MediaStore.Downloads.DISPLAY_NAME, name);
                        v.put(android.provider.MediaStore.Downloads.MIME_TYPE, mime);
                        v.put(android.provider.MediaStore.Downloads.RELATIVE_PATH, "Download/Duvy");
                        saveUri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                        if (saveUri == null) return "err";
                        saveOut = getContentResolver().openOutputStream(saveUri);
                    } else {
                        java.io.File dir = getExternalFilesDir(android.os.Environment.DIRECTORY_DOWNLOADS);
                        saveOut = new java.io.FileOutputStream(new java.io.File(dir, name));
                    }
                    saveMime = mime;
                    return saveOut == null ? "err" : "ok";
                } else if (step.equals("chunk")) {
                    if (saveOut == null) return "err";
                    saveOut.write(android.util.Base64.decode(c.getString("b64"), android.util.Base64.DEFAULT));
                    return "ok";
                } else {
                    Uri done = saveUri;
                    String mime = saveMime;
                    saveClose();
                    if (done != null) {
                        try {
                            Intent open = new Intent(Intent.ACTION_VIEW).setDataAndType(done, mime)
                                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(open);
                        } catch (Exception e) {
                            // لا يوجد تطبيق لفتحه: الملف محفوظ في التنزيلات
                        }
                    }
                    return "ok";
                }
            }
            case "song":
                startActivityForResult(new Intent(this, PickSongActivity.class)
                        .putExtra("send", c.getString("send")).putExtra("hint", c.getString("hint")), SONG);
                return "ok";
            default:
                return "";
        }
    }

    private void open(Intent i) {
        try {
            startActivity(i);
        } catch (Exception ignored) {
        }
    }

    @Override
    protected void onStart() {
        super.onStart();
        visible = true;
        web.evaluateJavascript("window.setVisible && window.setVisible(true)", null);
    }

    @Override
    protected void onStop() {
        visible = false;
        web.evaluateJavascript("window.setVisible && window.setVisible(false)", null);
        super.onStop();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.goBack && window.goBack())", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code == SONG && result == RESULT_OK && data != null) {
            web.evaluateJavascript("window.songPicked && window.songPicked(" + JSONObject.quote(data.getStringExtra("id"))
                    + "," + JSONObject.quote(data.getStringExtra("title")) + ")", null);
        }
        if (code == PICK && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            fileCallback = null;
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        if (code == LOC && geoCallback != null) {
            boolean ok = checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            geoCallback.invoke(geoOrigin, ok, false);
            geoCallback = null;
            return;
        }
        if (code != MIC || micRequest == null) return;
        boolean all = results.length > 0;
        for (int r : results) if (r != PackageManager.PERMISSION_GRANTED) all = false;
        if (all) {
            micRequest.grant(micRequest.getResources());
        } else {
            micRequest.deny();
        }
        micRequest = null;
    }
}
