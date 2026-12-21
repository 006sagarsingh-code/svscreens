"""Owner settings checklist (blueprint v2 CFG-01..16): lekha/#cfg opens a read-only sheet with all 16 items,
live checks come from Lekha's own config (rate card), and opening it writes nothing to the database."""
import os,sys,json
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/#cfg");pg.wait_for_timeout(16000)
    before=pg.evaluate("localStorage.getItem('__fakedb')")
    shot(pg,"cfg")
    rows=pg.evaluate("[...document.querySelectorAll('[data-cfg]')].map(r=>[r.dataset.cfg,+r.dataset.st])")
    txt=pg.inner_text("#sheetRoot")
    pg.wait_for_timeout(1500);after=pg.evaluate("localStorage.getItem('__fakedb')")
    pg.goto(ORIGIN+"lekha/#vihaan");pg.wait_for_timeout(9000)
    vh=pg.evaluate("!!document.querySelector('[data-vhx=cfg]')")
    if vh:
        pg.click("[data-vhx=cfg]");pg.wait_for_timeout(1500);vh=pg.evaluate("document.querySelectorAll('[data-cfg]').length")==16
    b.close()
st=dict(rows)
print("ROWS:",len(rows),"| IDS:",rows[0][0],rows[-1][0])
print("STATIC:",st.get("CFG-04"),st.get("CFG-05"),st.get("CFG-09"),st.get("CFG-12"))
print("TITLE:","Settings checklist" in txt,"| READONLY:","Sirf dekhne ke liye" in txt)
cfg_before=json.loads(before).get("lk",{}).get("config",{});cfg_after=json.loads(after).get("lk",{}).get("config",{})
print("NO WRITE:",cfg_before==cfg_after,"| VH BUTTON:",vh)
errs=[e for e in errors if "404" not in e and "vibrate" not in e][:6];print("ERRORS:",errs)
ok=(len(rows)==16 and st.get("CFG-04")==1 and st.get("CFG-05")==2 and st.get("CFG-12")==0 and cfg_before==cfg_after and vh and not errs)
print("CFG OK" if ok else "CFG FAIL")
