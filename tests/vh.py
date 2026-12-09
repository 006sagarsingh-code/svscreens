import os,sys
import json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"B-4, Vasant Kunj, New Delhi","work":"Pleated mesh – 3 doors","time":"11:00","ll":[28.52,77.15]}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"s2","name":"Rohan Mehta","mob":"9811122233","tel":"9811122233","addr":"C-12, Sector 45, Gurugram","work":"Installation","time":"12:00","ll":[28.44,77.06],"collect":5000}]}}

J4={**J1,"status":"open","customer":"Late Customer","phone":"+91-98100 11122","dueDate":"2026-12-01","ordNo":11};J4.pop("doneAt",None)
SEED["lk"]["jobs"]["J4"]=enc(J4)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(26000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));N=list((db.get("notif",{}).get("uO") or {}).values())
    print("NOTIFS:",[(n["title"][:70],n["url"][:60]) for n in N if n.get("kind")=="vihaan"])
    u=[n["url"] for n in N if n.get("kind")=="vihaan"][0]
    pg.goto(ORIGIN+u);pg.wait_for_timeout(6000);shot(pg,"vh_focus")
    print("FOCUS:",pg.evaluate("(()=>{const r=[...document.querySelectorAll('.vhi')].find(x=>x.style.outline);return r?r.innerText.slice(0,80):'none'})()"))
    pg.evaluate("document.querySelector('[data-vhs]').click()");pg.wait_for_timeout(2500)
    print("AFTER SKIP:",pg.inner_text("#sheetRoot")[:300].replace("\n"," | "))
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("SKIPS:",json.loads(db["lk"]["config"]["settings"]["j"]).get("vhSkip"))
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:8])
