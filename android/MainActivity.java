package dev.hobbyhub.neurobox;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import org.json.JSONArray;
import org.json.JSONException;

public final class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String ASSET_ORIGIN = "https://" + ASSET_HOST;
    private static final String APP_PATH = "/neuro-box/app/";
    private static final int LOCATION_REQUEST = 1;
    private GeolocationPermissions.Callback locationCallback;
    private String locationOrigin;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        WebView webView = new WebView(this);
        webView.setBackgroundColor(Color.BLACK);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setGeolocationEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        webView.addJavascriptInterface(new Haptics(), "NeuroBoxHaptics");
        webView.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(
                    WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!ASSET_HOST.equals(uri.getHost())) return null;
                String path = uri.getPath();
                if (!"https".equals(uri.getScheme()) || !"GET".equals(request.getMethod())
                        || path == null || !path.startsWith(APP_PATH)) return missing();
                String name = path.substring(APP_PATH.length());
                if (name.isEmpty()) name = "index.html";
                if (!name.matches("[A-Za-z0-9_-]+\\.[A-Za-z0-9]+")) return missing();
                try {
                    return new WebResourceResponse(contentType(name), "UTF-8",
                            getAssets().open("neuro-box/app/" + name));
                } catch (IOException error) {
                    return missing();
                }
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!request.isForMainFrame() || !"https".equals(uri.getScheme())) return true;
                if (ASSET_HOST.equals(uri.getHost())) {
                    String path = uri.getPath();
                    if (APP_PATH.equals(path) || (APP_PATH + "index.html").equals(path)) return false;
                    uri = uri.buildUpon().authority("hobbyhub.dev").build();
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException ignored) {}
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public void onGeolocationPermissionsShowPrompt(
                    String origin, GeolocationPermissions.Callback callback) {
                if (!ASSET_ORIGIN.equals(origin) && !(ASSET_ORIGIN + "/").equals(origin)) {
                    callback.invoke(origin, false, false);
                } else if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)
                        == PackageManager.PERMISSION_GRANTED) {
                    callback.invoke(origin, true, false);
                } else if (locationCallback == null) {
                    locationCallback = callback;
                    locationOrigin = origin;
                    requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}, LOCATION_REQUEST);
                } else {
                    callback.invoke(origin, false, false);
                }
            }
        });
        setContentView(webView);
        webView.loadUrl(ASSET_ORIGIN + APP_PATH);
    }

    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request, permissions, results);
        if (request == LOCATION_REQUEST && locationCallback != null) {
            GeolocationPermissions.Callback callback = locationCallback;
            String origin = locationOrigin;
            locationCallback = null;
            locationOrigin = null;
            callback.invoke(origin,
                    results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED, false);
        }
    }

    public final class Haptics {
        @JavascriptInterface public void pulse(final String pattern) {
            if (pattern == null || pattern.length() > 64) return;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (!hasWindowFocus()) return;
                    Vibrator vibrator = getSystemService(Vibrator.class);
                    if (vibrator == null || !vibrator.hasVibrator()) return;
                    try {
                        if (pattern.startsWith("[")) {
                            JSONArray values = new JSONArray(pattern);
                            if (values.length() == 0 || values.length() > 8) return;
                            long[] durations = new long[values.length() + 1];
                            for (int i = 0; i < values.length(); i++) {
                                durations[i + 1] = Math.max(0, Math.min(150, values.getInt(i)));
                            }
                            vibrator.vibrate(VibrationEffect.createWaveform(durations, -1));
                        } else {
                            int duration = Math.max(1, Math.min(150, Integer.parseInt(pattern)));
                            vibrator.vibrate(VibrationEffect.createOneShot(
                                    duration, VibrationEffect.DEFAULT_AMPLITUDE));
                        }
                    } catch (IllegalArgumentException | JSONException ignored) {}
                }
            });
        }
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private static String contentType(String name) {
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "text/javascript";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".ttf")) return "font/ttf";
        if (name.endsWith(".webmanifest")) return "application/manifest+json";
        return "text/plain";
    }
}
