package in.svscreens.field;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  /* Every 30 s, tell the web app "phone is alive" – keeps owner's live map honest even with the screen off. */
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
      hb.postDelayed(this, 30000);
    }
  };

  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(SmsReaderPlugin.class);
    registerPlugin(SvPowerPlugin.class);
    registerPlugin(SvVoicePlugin.class);
    super.onCreate(savedInstanceState);
    hb.postDelayed(tick, 30000);
    micFrom(getIntent());
  }

  /* Home-screen shortcut "Bol ke entry" (long-press the app icon): opens Lekha straight into the mic. */
  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    micFrom(intent);
  }

  private void micFrom(Intent it) {
    if (it == null || !"1".equals(it.getStringExtra("sv_mic"))) return;
    it.removeExtra("sv_mic");
    final String js = "(function(){if(!/^https?:/.test(location.href)||document.readyState==='loading')return 'wait';var h=location.href.replace(/[#?].*$/,'');var i=h.indexOf('/lekha/');var b=i>=0?h.slice(0,i+1):h.replace(/[^/]*$/,'');var t=b+'lekha/#mic';if(location.href===t){window.dispatchEvent(new HashChangeEvent('hashchange'))}else location.href=t;return 'done'})()";
    final int[] tries = {0};
    hb.postDelayed(new Runnable() {
      @Override
      public void run() {
        final Runnable self = this;
        try {
          WebView v = getBridge() != null ? getBridge().getWebView() : null;
          if (v == null) { if (++tries[0] < 15) hb.postDelayed(self, 1000); return; }
          v.evaluateJavascript(js, r -> { if (r == null || !r.contains("done")) { if (++tries[0] < 15) hb.postDelayed(self, 1000); } });
        } catch (Exception e) { }
      }
    }, 800);
  }


  @Override
  public void onDestroy() {
    hb.removeCallbacks(tick);
    super.onDestroy();
  }
}
