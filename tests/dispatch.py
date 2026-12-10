import os,sys,json,time,datetime
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
tom=(datetime.date.today()+datetime.timedelta(days=1)).isoformat()
SEED["config"]["app"]["roster"]["pawan"]={"name":"Pawan Rajan","kind":"sales","since":today}
SEED["users"]["uP"]={"name":"Pawan","mob":"9811100001","role":"sales","status":"active","slug":"pawan","email":"p@x.com"}
# Govind already has an 11 AM visit in Vasant Kunj tomorrow; Pawan has one in Gurugram
SEED["routes"]={f"{tom}-govind":{"exec":"govind","date":tom,"stops":[{"id":"b1","name":"Booked VK","mob":"9800000001","addr":"Vasant Kunj","time":"11 AM","ll":[28.52,77.155]}]},
                f"{tom}-pawan":{"exec":"pawan","date":tom,"stops":[{"id":"b2","name":"Booked GGN","mob":"9800000002","addr":"Sector 45 Gurugram","time":"11 AM","ll":[28.44,77.06]}]}}
SEED["private"]={"leads":{
 "L1":{"name":"Near VK","mob":"9811111111","area":"Vasant Kunj","addr":"C-2 Vasant Kunj","ll":[28.525,77.16],"pt":"1 PM","pd":tom,"status":"new","product":"Pleated Mosquito Mesh"},
 "L2":{"name":"Near GGN","mob":"9822222222","area":"Gurugram","addr":"Sec 46 Gurugram","ll":[28.435,77.065],"pt":"1 PM","pd":tom,"status":"new","product":"Invisible Grill"},
 "L3":{"name":"Same time VK","mob":"9833333333","area":"Vasant Kunj","addr":"B-1 VK","ll":[28.522,77.158],"pt":"11 AM","pd":tom,"status":"new","product":"Duet System"},
 "L4":{"name":"Old lost","mob":"9844444444","status":"lost","pd":tom}}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(12000)
    plan=pg.evaluate("dpPlan(TOMORROW).map(x=>x.l.name+'>'+x.slug+(x.clash?'!':''))");print("PLAN:",sorted(plan))
    pg.evaluate("view='leads';render()");pg.wait_for_timeout(800);pg.click("#lAuto");pg.wait_for_timeout(800);shot(pg,"dispatch_plan")
    print("SHEET:",pg.inner_text("#sheet")[:300].replace("\n"," | "))
    pg.click("#dpOk");pg.wait_for_timeout(4000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    print("ROUTES:",{k:[s["name"] for s in v["stops"]] for k,v in db["routes"].items()})
    print("LEADS:",{k:(v.get("status"),v.get("exec")) for k,v in db["private"]["leads"].items()})
    # team govind reschedules L1
    sid=db["private"]["leads"]["L1"]["stopId"]
    pg.evaluate("localStorage.removeItem('__fakeuser')");as_user(pg,"govind");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(10000)
    pg.evaluate("TTAB='jobs';JSEG='up';JOPEN=null;render()");pg.wait_for_timeout(1000)
    print("CALLBTNS:",pg.locator("[data-call]").count());shot(pg,"dispatch_team")
    pg.click(f'[data-call="{tom}|{sid}|resched"]');pg.wait_for_timeout(500);pg.fill("#rsT","5 PM");pg.click("#rsOk");pg.wait_for_timeout(2500)
    print("ROW:",pg.inner_text(".callrow.done") if pg.locator(".callrow.done").count() else "none")
    # owner applies
    pg.evaluate("localStorage.removeItem('__fakeuser')");as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(10000)
    pg.evaluate("dpApply()");pg.wait_for_timeout(3000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    l1=db["private"]["leads"]["L1"];print("L1:",l1.get("status"),l1.get("pd"),l1.get("pt"),l1.get("stopId"))
    print("MOVED:",[s.get("movedTo") for s in db["routes"][f"{tom}-govind"]["stops"] if s["id"]==sid])
    print("POOL:",pg.evaluate("dpPool(addDays(TOMORROW,1)).map(x=>x.l.name)"))
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
