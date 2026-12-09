import os,sys
import json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"B-4, Vasant Kunj, New Delhi","work":"Pleated mesh – 3 doors","time":"11:00","ll":[28.52,77.15]}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"s2","name":"Rohan Mehta","mob":"9811122233","tel":"9811122233","addr":"C-12, Sector 45, Gurugram","work":"Installation","time":"12:00","ll":[28.44,77.06],"collect":5000}]}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    for who in ["govind","kuldeep"]:
        as_user(pg,who);pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(3500);shot(pg,f"f_{who}_home")
        print(who,"home:",pg.inner_text("#view")[:300].replace("\n"," | "))
        pg.click("#tTool");pg.wait_for_timeout(2500);print(who,"->",pg.url);shot(pg,f"f_{who}_tool")
        pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(3000)
        pg.click("[data-open2]");pg.wait_for_timeout(800);shot(pg,f"f_{who}_job")
        btn="#jQT" if who=="govind" else "#jWC";pg.click(btn);pg.wait_for_timeout(3500);print(who,"job tool ->",pg.url);shot(pg,f"f_{who}_jobtool")
        print("  text:",pg.inner_text("main")[:250].replace("\n"," | "))
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(3500);shot(pg,"f_owner")
    b.close()
print("ERRORS:",[e for e in errors][:15])
