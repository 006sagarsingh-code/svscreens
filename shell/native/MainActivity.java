package in.svscreens.field;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  /* Every minute, tell the web app "phone is alive" – keeps owner's live map honest even with the screen off. */
  private final Handler hb = new Handler(Looper.getMainLooper());
  private final Runnable tick = new Runnable() {
    @Override
    public void run() {
      try {
        if (getBridge() != null) {
          WebView w = getBridge().getWebView();
          if (w != null) w.evaluateJavascript("window.svHb&&window.svHb()", null);
        }
      } catch (Exception e) { }
      hb.postDelayed(this, 60000);
    }
  };

  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(SmsReaderPlugin.class);
    registerPlugin(SvPowerPlugin.class);
    super.onCreate(savedInstanceState);
    hb.postDelayed(tick, 60000);
  }

  @Override
  public void onDestroy() {
    hb.removeCallbacks(tick);
    super.onDestroy();
  }
}
