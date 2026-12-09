import os,sys
import json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"B-4, Vasant Kunj, New Delhi","work":"Pleated mesh – 3 doors","time":"11:00","ll":[28.52,77.15]}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"s2","name":"Rohan Mehta","mob":"9811122233","tel":"9811122233","addr":"C-12, Sector 45, Gurugram","work":"Installation","time":"12:00","ll":[28.44,77.06],"collect":5000}]}}

J3={**J1,"status":"open","customer":"Neha Gupta","phone":"+91-98100 55544","address":"D-9, Saket, New Delhi","ordNo":9,"dueDate":today,"materials":[{"n":"Mesh","ok":True}],"team":0,"teamDate":today}
J3.pop("doneAt",None)
SEED["lk"]["jobs"]["J3"]=enc(J3)
SEED["lk"]["receipts"]["R3"]=enc({**RC1,"jobId":"J3","no":"9"})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(12000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));pj=(db.get("private") or {}).get("jobs") or {}
    print("FIELD JOBS:",{k:(v.get("name"),v.get("status"),v.get("lkId"),v.get("items"),v.get("total"),v.get("adv"),bool(v.get("mat"))) for k,v in pj.items()})
    R=(db.get("routes") or {}).get(today+"-kuldeep") or {};print("ROUTE:",[x.get("name") for x in (R.get("stops") or [])],"FJ:",pj.get("lk_J3",{}).get("status"),pj.get("lk_J3",{}).get("team"))
    pg.evaluate("localStorage.setItem('sv_me',JSON.stringify('Sagar'))");pg.evaluate("openJob('lk_J3')");pg.wait_for_timeout(9000);print("EDIT OPENS:",pg.url.split("/")[-1],"|",pg.inner_text("#sheetRoot")[:80].replace("\n"," "))
    pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(4000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    db["private"]["jobs"]["lk_J3"].update({"status":"installed","team":"kuldeep","installedAt":int(time.time()*1000),"collected":3000})
    pg.evaluate("s=>localStorage.setItem('__fakedb',JSON.stringify(s))",db)
    pg.goto(ORIGIN+"lekha/#qappr");pg.wait_for_timeout(9000);shot(pg,"chain_appr")
    print("APPR:",pg.inner_text("#sheetRoot")[:400].replace("\n"," | "))
    pg.evaluate("document.querySelector('[data-lkin]')&&document.querySelector('[data-lkin]').click()");pg.wait_for_timeout(3000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));j=json.loads(db["lk"]["jobs"]["J3"]["j"]);print("LEKHA J3:",j.get("status"),j.get("doneAt"),j.get("installers"))
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:8])
