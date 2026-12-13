package in.svscreens.field;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Keeps live tracking alive: checks / asks to turn off battery optimisation for the app. */
@CapacitorPlugin(name = "SvPower")
public class SvPowerPlugin extends Plugin {
  @PluginMethod
  public void isIgnoring(PluginCall call) {
    boolean ok = true;
    if (Build.VERSION.SDK_INT >= 23) {
      PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
      ok = pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
    }
    JSObject r = new JSObject();
    r.put("ignoring", ok);
    r.put("maker", Build.MANUFACTURER);
    call.resolve(r);
  }

  @PluginMethod
  public void request(PluginCall call) {
    try {
      if (Build.VERSION.SDK_INT >= 23) {
        Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
        i.setData(Uri.parse("package:" + getContext().getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
      }
      call.resolve();
    } catch (Exception e) {
      try {
        Intent i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
      } catch (Exception e2) {
        call.reject("Could not open battery settings");
      }
    }
  }
}
