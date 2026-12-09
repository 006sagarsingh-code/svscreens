package in.svscreens.field;

import android.Manifest;
import android.database.Cursor;
import android.net.Uri;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Reads bank SMS from the inbox (owner's phone only) so payments are recorded automatically. */
@CapacitorPlugin(name = "SmsReader", permissions = { @Permission(alias = "sms", strings = { Manifest.permission.READ_SMS }) })
public class SmsReaderPlugin extends Plugin {
  @PluginMethod
  public void read(PluginCall call) {
    if (getPermissionState("sms") != PermissionState.GRANTED) { requestPermissionForAlias("sms", call, "permCb"); return; }
    doRead(call);
  }

  @PermissionCallback
  private void permCb(PluginCall call) {
    if (getPermissionState("sms") == PermissionState.GRANTED) doRead(call); else call.reject("SMS permission denied", "denied");
  }

  private void doRead(PluginCall call) {
    long since = call.getLong("since", 0L);
    int limit = call.getInt("limit", 300);
    JSArray arr = new JSArray();
    Cursor c = null;
    try {
      c = getContext().getContentResolver().query(Uri.parse("content://sms/inbox"), new String[] { "_id", "address", "body", "date" }, "date > ?", new String[] { String.valueOf(since) }, "date DESC");
      int n = 0;
      while (c != null && c.moveToNext() && n < limit) {
        JSObject o = new JSObject();
        o.put("id", c.getString(0)); o.put("address", c.getString(1)); o.put("body", c.getString(2)); o.put("date", c.getLong(3));
        arr.put(o); n++;
      }
      JSObject r = new JSObject(); r.put("messages", arr); call.resolve(r);
    } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    finally { if (c != null) c.close(); }
  }
}
