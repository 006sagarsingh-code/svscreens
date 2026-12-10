import os,sys,json,time,datetime
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000);yd=(datetime.date.today()-datetime.timedelta(days=1)).isoformat()
SEED["config"]["app"]["ownerUid"]="uO"
SEED["routes"]={f"{yd}-govind":{"exec":"govind","date":yd,"stops":[{"id":"y1","name":"A","time":"11 AM"},{"id":"y2","name":"B","time":"1 PM"},{"id":"y3","name":"C","time":"3 PM"}]},
 f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"t1","name":"Far Site","time":"9 AM","ll":[28.52,77.15]},{"id":"t2","name":"No Call","time":"6 PM","ll":[28.53,77.16],"callFirst":1}]}}
SEED["trips"]={f"{yd}-govind":{"exec":"govind","date":yd,"start":{"at":now-864e5},"stops":{"y1":{"arr":{"at":1},"dep":{"at":2,"outcome":"order"}},"y2":{"arr":{"at":1},"dep":{"at":2,"outcome":"quote"}}}},
 f"{today}-govind":{"exec":"govind","date":today,"start":{"at":now-3600e3},"stops":{"t1":{"arr":{"at":now-1800e3,"gps":[28.55,77.15,10]}}}}}
SEED["flags"]={f"gps-{today}-govind":{"slug":"govind","date":today,"fake":1,"at":now}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(12000)
    pg.evaluate("istNow=()=>({h:12,m:0,day:TODAY})")
    print("CH:",pg.evaluate("chowkidar().map(a=>a.t)"))
    bd=pg.evaluate("(()=>{const b=briefData();return {vis:b.vis,done:b.done,ord:b.ord,quo:b.quo,per:b.per}})()");print("BRIEF:",json.dumps(bd))
    pg.evaluate("istNow=()=>({h:12,m:0,day:TODAY})")
    print("CRON:",pg.evaluate("ownerCron()"));print("CRON2:",pg.evaluate("ownerCron()"))
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));n=list((db.get("notif") or {}).get("uO",{}).values());print("NOTIF:",[x["title"] for x in n])
    pg.evaluate("openBrief()");pg.wait_for_timeout(600);print("SHEET:",pg.inner_text("#sheet")[:250].replace("\n"," | "));shot(pg,"brief")
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
