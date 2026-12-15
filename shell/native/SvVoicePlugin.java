package in.svscreens.field;

import android.app.Activity;
import android.content.Intent;
import android.speech.RecognizerIntent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;

/** "Bol ke entry": phone ka apna Google voice dialog khol ke jo bola wo text wapas deta hai (WebView me browser mic nahi chalta). */
@CapacitorPlugin(name = "SvVoice")
public class SvVoicePlugin extends Plugin {
  @PluginMethod
  public void listen(PluginCall call) {
    try {
      Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
      i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
      String lang = call.getString("lang", "hi-IN");
      i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
      i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
      i.putExtra(RecognizerIntent.EXTRA_PROMPT, call.getString("prompt", "Bolo…"));
      i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
      startActivityForResult(call, i, "onVoice");
    } catch (Exception e) {
      call.reject("Voice input is phone me nahi mila (Google app chahiye)", "unavailable");
    }
  }

  @ActivityCallback
  private void onVoice(PluginCall call, ActivityResult result) {
    if (call == null) return;
    JSObject r = new JSObject();
    String text = "";
    if (result.getResultCode() == Activity.RESULT_OK && result.getData() != null) {
      ArrayList<String> m = result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
      if (m != null && !m.isEmpty() && m.get(0) != null) text = m.get(0);
    }
    r.put("text", text);
    call.resolve(r);
  }
}
