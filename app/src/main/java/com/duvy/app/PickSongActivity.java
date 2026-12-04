package com.duvy.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;

/** موقع يوتيوب الرسمي داخل التطبيق: يبحث المستخدم ويفتح الأغنية ثم يضغط زر الإرسال. بدون أي مفتاح. */
public class PickSongActivity extends Activity {
    private WebView web;
    private Button send;
    private String picked;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private final Runnable watch = new Runnable() {
        @Override
        public void run() {
            picked = videoId(web.getUrl());
            send.setEnabled(picked != null);
            send.setText(getIntent().getStringExtra(picked != null ? "send" : "hint"));
            handler.postDelayed(this, 600);
        }
    };

    static String videoId(String url) {
        if (url == null) return null;
        Uri u = Uri.parse(url);
        if (u.getHost() == null || !u.getHost().endsWith("youtube.com") || u.getPath() == null) return null;
        String id = null;
        if (u.getPath().equals("/watch")) id = u.getQueryParameter("v");
        else if (u.getPath().startsWith("/shorts/")) id = u.getLastPathSegment();
        return id != null && id.matches("[A-Za-z0-9_-]{11}") ? id : null;
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setFitsSystemWindows(true);
        send = new Button(this);
        send.setAllCaps(false);
        send.setTextSize(17);
        send.setTextColor(0xFFFFF1C1);
        send.setBackgroundColor(0xFF800020);
        send.setOnClickListener(v -> {
            if (picked == null) return;
            String title = web.getTitle() == null ? "" : web.getTitle().replace(" - YouTube", "");
            setResult(RESULT_OK, new Intent().putExtra("id", picked).putExtra("title", title));
            finish();
        });
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame()) return false;
                Uri u = r.getUrl();
                String host = u.getHost();
                return !("https".equals(u.getScheme()) && host != null
                        && (host.equals("youtube.com") || host.endsWith(".youtube.com")
                        || host.equals("consent.google.com") || host.equals("accounts.google.com")));
            }
        });
        box.addView(send, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        box.addView(web, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1));
        setContentView(box);
        web.loadUrl("https://m.youtube.com/");
        handler.post(watch);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else finish();
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        web.destroy();
        super.onDestroy();
    }
}
