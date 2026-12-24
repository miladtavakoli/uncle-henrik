package ir.noui.uncle;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** The whole game is inside the app; this shows it full screen, without a browser or a network. */
public class MainActivity extends Activity {
    /** Never requested over the network: every address on it is answered from the app's own files. */
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        useWholeScreen();
        web = new WebView(this);
        web.setBackgroundColor(0xff7d0a2c);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setTextZoom(100);
        settings.setUserAgentString(settings.getUserAgentString() + " KeriApp");
        web.setWebViewClient(new Files());
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private class Files extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!HOST.equals(url.getHost())) return null;
            String path = url.getPath().substring(1);
            try {
                return new WebResourceResponse(type(path), "utf-8", getAssets().open("www/" + path));
            } catch (IOException e) {
                WebResourceResponse missing = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
                missing.setStatusCodeAndReasonPhrase(404, "Not Found");
                return missing;
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String address) {
            Uri url = Uri.parse(address);
            if (HOST.equals(url.getHost())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, url));
            } catch (RuntimeException e) {
                // no app for this link
            }
            return true;
        }
    }

    private static String type(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    /** Back pauses a running stage; otherwise it leaves the game open in the background. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.keri && keri.G.run && dispatchEvent(new PopStateEvent('popstate')))", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String paused) {
                if (!"true".equals(paused)) moveTaskToBack(true);
            }
        });
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) useWholeScreen();
    }

    private void useWholeScreen() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        if (Build.VERSION.SDK_INT < 28) return;
        try {
            // layoutInDisplayCutoutMode = SHORT_EDGES; newer than the library this is compiled with
            WindowManager.LayoutParams params = getWindow().getAttributes();
            WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(params, 1);
            getWindow().setAttributes(params);
        } catch (ReflectiveOperationException e) {
            // the strip beside the camera stays empty
        }
    }
}
