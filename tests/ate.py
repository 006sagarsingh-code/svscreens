import datetime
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
    pg.evaluate("(()=>{const s=document.createElement('style');s.textContent='#svAiFab{visibility:hidden!important}';document.head.appendChild(s)})()")  # on the 1st of a month the slip has one row and the floating SV AI button sat on top of it (failed on 1 Jan)
    pg.evaluate("openSlip('govind',TODAY.slice(0,7))");pg.wait_for_timeout(600)
    n=pg.locator("[data-ate]").count();pg.click(f'[data-ate="{today}"]');pg.wait_for_timeout(300)
    lastbtn=pg.inner_text("#aeLast");pg.click("#aeLast");pg.fill("#aeWhy","");pg.click("#aeSave");pg.wait_for_timeout(300);t1=pg.evaluate("document.querySelector('#toast').innerText")
    pg.fill("#aeWhy","Ghar se OUT kiya, last site 7:30 par khatam");pg.fill("#aeIn","09:40");pg.click("#aeSave");pg.wait_for_timeout(1500)
    r=pg.evaluate("JSON.stringify((()=>{const x=attRows('govind',TODAY.slice(0,7)).find(r=>r.date===TODAY);const c=salaryCalc('govind',TODAY.slice(0,7));return {in:x.inM,out:x.outM,ao:x.ao,ed:x.edited,fix:x.outFix,late:c.lateMin,ot:c.ot,db:FAKE_DB?1:0}})())") if False else pg.evaluate("JSON.stringify((()=>{const x=attRows('govind',TODAY.slice(0,7)).find(r=>r.date===TODAY);const c=salaryCalc('govind',TODAY.slice(0,7));return {in:x.inM,out:x.outM,ao:x.ao,ed:x.edited,fix:x.outFix,late:c.lateMin,ot:c.ot}})())")
    ed=pg.locator(".ateR.ed").count();print("N",n,"LAST",lastbtn,"T1",t1[-60:],"ED",ed);print("R:",r)
    pg.evaluate(f"openSlip('govind',TODAY.slice(0,7))");pg.wait_for_timeout(300);pg.click(f'[data-ate="{today}"]');pg.click("#aeUndo");pg.wait_for_timeout(1200)
    u=pg.evaluate("JSON.stringify(attRows('govind',TODAY.slice(0,7)).find(r=>r.date===TODAY).outM)");print("UNDO:",u)
    b.close()
d=json.loads(r)
ok=d["in"]==580 and d["out"]==1170 and d["ed"] and d["ot"]==0 and d["late"]==(0 if datetime.datetime.strptime(today,"%Y-%m-%d").weekday()==0 else 15) and "Wajah" in t1 and u=="1170"
print("ATE OK" if ok else "ATE FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
