import os,sys
import json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"B-4, Vasant Kunj, New Delhi","work":"Pleated mesh – 3 doors","time":"11:00","ll":[28.52,77.15]}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"s2","name":"Rohan Mehta","mob":"9811122233","tel":"9811122233","addr":"C-12, Sector 45, Gurugram","work":"Installation","time":"12:00","ll":[28.44,77.06],"collect":5000}]}}

J3={**J1,"status":"open","customer":"Neha Gupta","phone":"+91-98100 55544","address":"D-9, Saket, New Delhi","ordNo":9,"dueDate":today,"materials":[{"n":"Mesh","ok":True}]}
J3.pop("doneAt",None)
SEED["lk"]["jobs"]["J3"]=enc(J3)
SEED["lk"]["receipts"]["R3"]=enc({**RC1,"jobId":"J3","no":"9"})

import datetime
_t=datetime.date.today()+datetime.timedelta(days=1)
if _t.weekday()==0:_t+=datetime.timedelta(days=1)  # Monday = weekly off
tom=_t.isoformat()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.on("dialog",lambda d:d.accept());pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(12000)
    pg.evaluate("openSchedule('job','lk_J3')");pg.wait_for_timeout(800)
    pg.evaluate("t=>{$('sx').value='kuldeep';$('sd').value=t;$('ssub').click()}",tom);pg.wait_for_timeout(4000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));j=json.loads(db["lk"]["jobs"]["J3"]["j"])
    print("LEKHA AFTER ASSIGN:",j.get("dueDate")==tom,j.get("team"),j.get("teamAuto"),(j.get("history") or [{}])[-1].get("reason"))
    R=(db.get("routes") or {}).get(tom+"-kuldeep") or {};print("ROUTE TOM:",[x.get("name") for x in (R.get("stops") or [])])
    pg.evaluate("document.querySelector('[data-mat]')&&0");b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:8])
