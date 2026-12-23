package com.salazakikatoliki.oraetlabora;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Enable edge-to-edge display before super.onCreate() so the window is
        // edge-to-edge before Capacitor sets its content view. Required for
        // apps targeting SDK 35+ (Android 15+), where system bars are
        // transparent/overlay and content must not be hidden behind them.
        // ScreenEdgesPlugin tells the page how much room those bars need.
        registerPlugin(VerseImagePlugin.class);
        registerPlugin(ScreenEdgesPlugin.class);
        setTheme(R.style.AppTheme_NoActionBar);
        EdgeToEdge.enable(this);
        super.onCreate(savedInstanceState);
    }
}
