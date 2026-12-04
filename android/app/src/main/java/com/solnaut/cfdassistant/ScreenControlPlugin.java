package com.solnaut.cfdassistant;

import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.os.Build;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ScreenControl")
public class ScreenControlPlugin extends Plugin {

    private boolean immersive;
    private int previousCutoutMode;

    @PluginMethod
    public void setOrientation(PluginCall call) {
        String mode = call.getString("mode", "auto");
        int orientation;
        switch (mode) {
            case "landscape":
                orientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
                break;
            case "portrait":
                orientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT;
                break;
            case "auto":
                orientation = ActivityInfo.SCREEN_ORIENTATION_FULL_USER;
                break;
            default:
                call.reject("Unsupported screen orientation mode");
                return;
        }

        var activity = getActivity();
        activity.runOnUiThread(() -> {
            activity.setRequestedOrientation(orientation);
            call.resolve(readState());
        });
    }

    @PluginMethod
    public void setImmersive(PluginCall call) {
        boolean enabled = call.getBoolean("enabled", false);
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            if (Build.VERSION.SDK_INT >= 28 && enabled != immersive) {
                WindowManager.LayoutParams attributes = window.getAttributes();
                if (enabled) {
                    previousCutoutMode = attributes.layoutInDisplayCutoutMode;
                    attributes.layoutInDisplayCutoutMode =
                        WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                } else {
                    attributes.layoutInDisplayCutoutMode = previousCutoutMode;
                }
                window.setAttributes(attributes);
            }
            immersive = enabled;
            applySystemBars();
            call.resolve(readState());
        });
    }

    @PluginMethod
    public void getState(PluginCall call) {
        getActivity().runOnUiThread(() -> call.resolve(readState()));
    }

    @Override
    protected void handleOnResume() {
        if (immersive) {
            applySystemBars();
        }
    }

    private void applySystemBars() {
        Window window = getActivity().getWindow();
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, window.getDecorView());
        if (immersive) {
            controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            controller.hide(WindowInsetsCompat.Type.systemBars());
        } else {
            controller.show(WindowInsetsCompat.Type.systemBars());
        }
    }

    private JSObject readState() {
        var activity = getActivity();
        Configuration configuration = activity.getResources().getConfiguration();
        JSObject state = new JSObject();
        state.put("orientation", configuration.orientation == Configuration.ORIENTATION_LANDSCAPE
            ? "landscape" : "portrait");
        state.put("mode", switch (activity.getRequestedOrientation()) {
            case ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE -> "landscape";
            case ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT -> "portrait";
            default -> "auto";
        });
        state.put("immersive", immersive);
        return state;
    }
}
