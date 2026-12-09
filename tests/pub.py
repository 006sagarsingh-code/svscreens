import os,sys
import json,time
import json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"B-4, Vasant Kunj, New Delhi","work":"Pleated mesh – 3 doors","time":"11:00","ll":[28.52,77.15]}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"s2","name":"Rohan Mehta","mob":"9811122233","tel":"9811122233","addr":"C-12, Sector 45, Gurugram","work":"Installation","time":"12:00","ll":[28.44,77.06],"collect":5000}]}}

with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(25000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("PUB:",json.dumps(db.get("pub"))[:500])
    pg.evaluate("localStorage.removeItem('__fakeuser')")
    pg.goto(ORIGIN+f"t.html?e=govind&s=s1&d={today}");pg.wait_for_timeout(4000);print("T:",pg.inner_text("#box")[:300].replace("\n"," | "));shot(pg,"pub_t")
    b.close()
print("ERRORS:",errors[:8])
