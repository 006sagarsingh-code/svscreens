import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000)
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"g1","name":"Anita Sharma","mob":"9800000001","tel":"+919800000001","addr":"Vasant Kunj","time":"11 AM","ll":[28.52,77.155]}]}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=mk(ctx);pg.add_init_script("window.__said=[];Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{cancel(){},getVoices(){return []},speak(u){window.__said.push(u.text)}}});window.SpeechSynthesisUtterance=function(t){this.text=t}")
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(9000)
    pg.evaluate("svAiToggle(true)");pg.wait_for_timeout(500);t1=pg.inner_text("#svAiPop .saat") if pg.query_selector("#svAiPop .saat") else "";print("FIELD:",t1)
    pg_said=pg.evaluate("window.__said");print("SAID:",pg_said)
    shot(pg,"saathi")
    pg.click("#saaOff") if False else None
    pg.evaluate("localStorage.setItem('svs-saathi','off');render();svAiDraw()");pg.wait_for_timeout(500);print("OFFBTN:",bool(pg.query_selector("#saaOn")))
    b.close()
ok="Check in" in t1 and len(pg_said)>0
print("SAATHI OK" if ok else "SAATHI FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
