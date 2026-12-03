package dev.hobbyhub.neurobox;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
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
    private WebView webView;
    private boolean locating;
    private LocationManager locationManager;
    private LocationListener locationListener;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final Runnable locationTimeout = new Runnable() {
        @Override public void run() { finishWeatherLocation(null, "timeout"); }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        webView = new WebView(this);
        webView.setBackgroundColor(Color.BLACK);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        webView.addJavascriptInterface(new Haptics(), "NeuroBoxHaptics");
        webView.addJavascriptInterface(new WeatherLocation(), "NeuroBoxWeather");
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
        setContentView(webView);
        webView.loadUrl(ASSET_ORIGIN + APP_PATH);
    }

    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request, permissions, results);
        if (request == LOCATION_REQUEST && locating) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) {
                findWeatherLocation();
            } else {
                finishWeatherLocation(null, "denied");
            }
        }
    }

    public final class WeatherLocation {
        @JavascriptInterface public void locate() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (locating || isFinishing() || !hasWindowFocus()) return;
                    locating = true;
                    if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)
                            == PackageManager.PERMISSION_GRANTED) {
                        findWeatherLocation();
                    } else {
                        requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}, LOCATION_REQUEST);
                    }
                }
            });
        }
    }

    private void findWeatherLocation() {
        locationManager = getSystemService(LocationManager.class);
        if (locationManager == null) {
            finishWeatherLocation(null, "unavailable");
            return;
        }
        Location recent = null;
        boolean activeProvider = false;
        locationListener = new LocationListener() {
            @Override public void onLocationChanged(Location location) {
                finishWeatherLocation(location, "");
            }
            @Override public void onProviderEnabled(String provider) {}
            @Override public void onProviderDisabled(String provider) {}
            @Override public void onStatusChanged(String provider, int status, Bundle extras) {}
        };
        for (String provider : locationManager.getProviders(true)) {
            if (!LocationManager.NETWORK_PROVIDER.equals(provider) && !"fused".equals(provider)) continue;
            try {
                Location cached = locationManager.getLastKnownLocation(provider);
                if (cached != null &&
                        SystemClock.elapsedRealtimeNanos() - cached.getElapsedRealtimeNanos() <= 600_000_000_000L &&
                        (recent == null || cached.getElapsedRealtimeNanos() > recent.getElapsedRealtimeNanos())) {
                    recent = cached;
                }
                locationManager.requestLocationUpdates(provider, 0L, 0f, locationListener, Looper.getMainLooper());
                activeProvider = true;
            } catch (IllegalArgumentException | SecurityException ignored) {}
        }
        if (recent != null) {
            finishWeatherLocation(recent, "");
        } else if (activeProvider) {
            mainHandler.postDelayed(locationTimeout, 20000);
        } else {
            finishWeatherLocation(null, "unavailable");
        }
    }

    private void clearWeatherLocation() {
        locating = false;
        mainHandler.removeCallbacks(locationTimeout);
        if (locationManager != null && locationListener != null) {
            locationManager.removeUpdates(locationListener);
        }
        locationListener = null;
    }

    private void finishWeatherLocation(Location location, String error) {
        if (!locating) return;
        clearWeatherLocation();
        String result = location == null
                ? "null,null," + org.json.JSONObject.quote(error)
                : location.getLatitude() + "," + location.getLongitude() + ",null";
        webView.evaluateJavascript("window.neuroBoxWeatherResult(" + result + ")", null);
    }

    @Override protected void onDestroy() {
        clearWeatherLocation();
        super.onDestroy();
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
