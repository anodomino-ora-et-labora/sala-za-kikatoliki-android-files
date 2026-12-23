package com.salazakikatoliki.oraetlabora;

import android.os.Build;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;

/**
 * Lets the page paint behind the clock and the navigation buttons. The page learns how tall
 * those bars are and keeps its own text clear of them, and shrinks when the keyboard opens.
 */
@CapacitorPlugin(name = "ScreenEdges")
public class ScreenEdgesPlugin extends Plugin {

    private volatile int top = 0;
    private volatile int bottom = 0;
    private volatile boolean keyboard = false;

    /** Read by the page as soon as it starts, before its first paint. */
    public class Edges {

        @JavascriptInterface
        public int top() {
            return top;
        }

        @JavascriptInterface
        public int bottom() {
            return bottom;
        }
    }

    @Override
    public void load() {
        WebView page = getBridge().getWebView();
        page.addJavascriptInterface(new Edges(), "ScreenEdges");

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            getActivity().getWindow().setNavigationBarContrastEnforced(false);
        }

        View content = getActivity().findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            int keys = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom;
            float density = v.getResources().getDisplayMetrics().density;
            keyboard = insets.isVisible(WindowInsetsCompat.Type.ime()) && keys > 0;
            top = Math.round(bars.top / density);
            bottom = keyboard ? 0 : Math.round(bars.bottom / density);
            v.setPadding(bars.left, 0, bars.right, keyboard ? keys : 0);
            page.evaluateJavascript(
                String.format(Locale.US, "window.setScreenEdges&&setScreenEdges(%d,%d,%b)", top, bottom, keyboard),
                null
            );
            return WindowInsetsCompat.CONSUMED;
        });
    }
}
