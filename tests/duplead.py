"""Duplicate lead: same mobile must warn, even when the stored number has +91 / spaces / dashes
(old dupLead compared raw text, so "+91 98999 88877" never matched "9899988877").
Also: new number saves once with no warning; 2nd Save after warning creates exactly ONE lead."""
import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000)
SEED["private"]={"leads":{"L1":{"name":"Test Lead A","mob":"+91 98999 88877","status":"new","created":now-864e5}},
 "jobs":{"J1":{"name":"Test Order B","mob":"+91-98111-22233","status":"pending"}}}
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(12000)
    def nleads():return len(json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))["private"]["leads"])
    def save(mob,name):
        pg.evaluate("closeSheet();openLead()");pg.wait_for_timeout(400);pg.fill("#lm",mob);pg.fill("#ln",name);pg.click("#lsub");pg.wait_for_timeout(800)
        return pg.inner_text("#lerr") if pg.locator("#sheet #lerr").count() else ""
    res["lead"]=save("9899988877","Dup One");print("LEAD DUP:",res["lead"])
    res["job"]=save("98111 22233","Dup Two");print("JOB DUP:",res["job"])
    n0=nleads();res["new"]=save("9700000001","Fresh");pg.wait_for_timeout(800);n1=nleads();print("NEW:",repr(res["new"]),n0,"->",n1)
    res["again"]=save("9899988877","Dup Again");pg.click("#lsub");pg.wait_for_timeout(1500);n2=nleads();print("FORCE:",n1,"->",n2)
    b.close()
errs=[e for e in errors if "vibrate" not in e and "404" not in e][:8];print("ERRORS:",errs)
ok=("pehle se" in res["lead"] and "lead" in res["lead"] and "pehle se" in res["job"] and "order" in res["job"]
    and "pehle se" not in res["new"] and n1==n0+1 and n2==n1+1 and not errs)
print("DUPLEAD OK" if ok else "DUPLEAD FAIL")
