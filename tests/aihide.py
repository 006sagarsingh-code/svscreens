# SV AI floating button must not cover a bottom sheet: hidden while #mask is open, back after close (1 Jan: it covered the salary-slip row)
import os,sys,json,datetime
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
VIS="(()=>{const b=document.getElementById('svAiFab');return !!b&&getComputedStyle(b).display!=='none'})()"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"],env=dict(os.environ,TZ="Asia/Kolkata"))
    ctx=b.new_context(viewport={"width":390,"height":844},timezone_id="Asia/Kolkata")
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(8000)
    before=pg.evaluate(VIS)
    pg.evaluate("openSlip('govind',TODAY.slice(0,7))");pg.wait_for_timeout(100)
    instant=pg.evaluate(VIS);pg.wait_for_timeout(1000);during=pg.evaluate(VIS)
    pg.evaluate("closeSheet()");pg.wait_for_timeout(1200);after=pg.evaluate(VIS)
    print("FAB:",before,instant,during,after)
    b.close()
ok=before and not instant and not during and after
print("AIHIDE OK" if ok else "AIHIDE FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
