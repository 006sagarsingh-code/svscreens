import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED.setdefault("lkt",{}).setdefault("config",{})["db"]={"at":int(time.time()*1000)-40*3600*1000}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(8000)
    r=pg.evaluate("""(async()=>{await db.doc('config/app').set({aiUrl:'https://x.test'});await new Promise(z=>setTimeout(z,800));
      const ros=Object.keys(((await RDB.ref('config/app/roster').get()).val())||{}).length;const snaps=Object.keys(((await RDB.ref('private/snap/config_app').get()).val())||{}).length;
      await new Promise(z=>setTimeout(z,1200));const al=ownerAlerts().map(a=>a.t).filter(t=>/backup/i.test(t));return JSON.stringify({ros,snaps,al})})()""")
    print("SAFE:",r)
    b.close()
d=json.loads(r);ok=d["ros"]>=2 and d["snaps"]>=1 and len(d["al"])==1
print("SAFETY OK" if ok else "SAFETY FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
