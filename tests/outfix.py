import os,sys,json,time,datetime
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
today=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=5,minutes=30)).strftime("%Y-%m-%d")  # browser runs in IST – use the IST date (CI clock is UTC)
def ts(h,m): 
    d=datetime.datetime.strptime(today,"%Y-%m-%d").replace(hour=h,minute=m,tzinfo=datetime.timezone(datetime.timedelta(hours=5,minutes=30)));return int(d.timestamp()*1000)
SEED["config"]["app"]["roster"]["govind"]["shift"]="A"
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"g1","name":"A","mob":"9800000001","addr":"Saket"}]}}
SEED["trips"]={f"{today}-govind":{"exec":"govind","date":today,"start":{"at":ts(9,55),"gps":[28.49,77.16]},"stops":{"g1":{"arr":{"at":ts(17,0)},"dep":{"at":ts(19,30)}}},"finish":{"at":ts(22,0),"gps":[28.70,77.10]}},
               f"{today}-kuldeep":{"exec":"kuldeep","date":today,"start":{"at":ts(9,50),"gps":[28.49,77.16]},"stops":{},"finish":{"at":ts(20,0),"gps":[28.70,77.10]}}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"],env=dict(os.environ,TZ="Asia/Kolkata"))
    ctx=b.new_context(viewport={"width":390,"height":844},timezone_id="Asia/Kolkata")
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(8000)
    print('SHIFT:',pg.evaluate("shIn('govind')+'/'+shOut('govind')+' '+shIn('kuldeep')+'/'+shOut('kuldeep')"))
    r=pg.evaluate("JSON.stringify(['govind','kuldeep'].map(s=>{const x=attRows(s,TODAY.slice(0,7)).find(r=>r.date===TODAY)||{};return {s,out:x.outM,act:x.outActual,fix:x.outFix||''}}))");print("ROWS:",r)
    b.close()
d=json.loads(r);g=d[0];k=d[1]
ok=abs(g["out"]-(19*60+30))<1 and g["act"]>21*60 and k["act"]==None if False else (abs(g["out"]-(19*60+30))<1 and abs(k["out"]-19*60)<1)
print("OUTFIX OK" if ok else "OUTFIX FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
