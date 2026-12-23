"""Simple mode: installer home = attendance only, shift reminders, live OT counter, owner fills sales result."""
import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000);SEED["config"]["app"]["simple"]=True
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"Vasant Kunj","time":"11:00","ll":[28.52,77.15]}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"k1","name":"JOB ONE","mob":"9800000001","addr":"Delhi","ll":[28.5,77.1]}]}}
SEED["trips"]={f"{today}-kuldeep":{"exec":"kuldeep","date":today,"start":{"at":now-4*3600000}}}
SETNOW="window.setNowMin=m=>{const R=window._RD||(window._RD=Date);const t=new R();t.setHours(Math.floor(m/60),m%60,5,0);if(t.getDay()===1)t.setDate(t.getDate()+1);const off=t-R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}};window.Date=D};window.resetNow=()=>{if(window._RD)window.Date=window._RD}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.on("dialog",lambda d:d.accept());pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    db=lambda:json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    as_user(pg,"kuldeep");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(3500)
    nav=pg.inner_text("#navwrap");v=pg.inner_text("#view")
    print("INST NO JOBS TAB:","Jobs" not in nav,"| HISAAB:","Is mahine ka hisaab" in v,"| NO JOB LIST:","Jobs done" not in v and "JOB ONE" not in v)
    # location is on: also then no job name, no "kaam baaki", no navigation on an installer's home (owner's rule of 13 Dec)
    pg.evaluate("LIVE.kuldeep={lat:28.5,lng:77.1,at:Date.now(),hb:Date.now()};GPS.state='on';TTAB='home';render()");pg.wait_for_timeout(900);v=pg.inner_text("#view")
    print("INST HOME WITHOUT JOBS:",not any(w in v for w in ("JOB ONE","Job One","kaam baaki","Navigation","Agla kaam","Job kholo")))
    pg.evaluate(SETNOW);pg.evaluate("setNowMin(shOut('kuldeep')+37);render()");pg.wait_for_timeout(800)
    print("OT LIVE:",pg.evaluate("(document.getElementById('otLive')||{}).innerText||''").replace("\n"," | "))
    shot(pg,"simple_inst")
    r=pg.evaluate("remTimes('kuldeep').map(x=>x.k+':'+x.m)");print("REM B:",r)
    pg.evaluate("window.SAID=[];remSay=t=>SAID.push(t);REM.said={};setNowMin(shOut('kuldeep'));remTick()")
    print("SAID OUT:",pg.evaluate("SAID.length===1&&SAID[0].includes('overtime')"))
    pg.evaluate("resetNow()");as_user(pg,"govind");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(3500)
    pg.evaluate(SETNOW);pg.evaluate("window.SAID=[];remSay=t=>SAID.push(t);REM.said={};setNowMin(shIn('govind')-5);remTick();resetNow()")
    print("SALES JOBS TAB:",any(w in pg.inner_text("#navwrap") for w in ("Jobs","Kaam")),"| SAID IN5:",pg.evaluate("SAID.length===1&&SAID[0].includes('Paanch')"))
    # owner fills govind's result
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(5000)
    n=pg.locator('[data-of^="govind|"]').count();print("OF BTN:",n>0,"| none for installer:",pg.locator('[data-of^="kuldeep|"]').count()==0)
    pg.locator('[data-of^="govind|"]').first.click();pg.wait_for_timeout(1200)
    print("OWNER BANNER:","Owner entry" in pg.inner_text("#sheet"))
    pg.evaluate("F.reason='🚦 Heavy traffic';F.outcome='no';F.gps=[28.7,77.4,10]");pg.click("#fsub");pg.wait_for_timeout(2000)
    print("FERR:",pg.inner_text("#ferr") if pg.locator("#ferr").count() else "-");st=((db().get("trips") or {}).get(f"{today}-govind") or {}).get("stops",{}).get("s1",{"dep":{}});print("OWNER SAVED:",bool(st.get("dep")),st["dep"].get("byOwner"),bool(st.get("arr")))
    shot(pg,"simple_owner")
    b.close()
print("SIMPLE OK");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:8])
