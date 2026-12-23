import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000)
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"g1","name":"Anita Sharma","mob":"9899988877","addr":"Vasant Kunj","time":"11 AM"}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"k1","name":"Rohan Mehta","mob":"9811122233","addr":"Sector 45","time":"12 PM","src":"job:lk_J9"},{"id":"k2","name":"Ready Wala","mob":"9811122299","addr":"Saket","time":"3 PM","src":"job:lk_J8"}]}}
SEED["trips"]={f"{today}-govind":{"exec":"govind","date":today,"start":{"at":now-3*3600e3},"stops":{"g1":{"arr":{"at":now-2*3600e3},"dep":{"at":now-3600e3,"outcome":"order","col":5000}}}},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"start":{"at":now-4*3600e3}}}
SEED["private"]={"leads":{"L1":{"name":"Anita Sharma","mob":"9899988877","status":"won","product":"Pleated Mosquito Mesh","created":now-5*864e5,"updated":now-1000},
 "L2":{"name":"Price Wala","mob":"9822200000","status":"new","created":now-600000}}}
SEED["lkt"]={"fq":{"J9":{"c":"ROHAN MEHTA","due":today,"rows":[]},"J8":{"c":"READY WALA","due":today,"rows":[]}}}
SEED["fac"]={"ready":{"J8":{"at":now-1800e3,"by":"f_kamini"}}}
SEED["lkt"]["qreq"]={"uG":{"Q1":{"status":"saved","n":1701,"no":"SV-1701","d":{"customer":"DISC TEST","phone":"9811100009","date":today,"rows":[],"disc":"900"},"by":"govind","byName":"Govind","uid":"uG","at":now,"discOk":0,"discPct":18}}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(12000)
    pg.evaluate("view='owner';render()");pg.wait_for_timeout(1500)
    print("FEED:",pg.inner_text(".lfeed")[:400].replace("\n"," | ") if pg.locator(".lfeed").count() else "none");shot(pg,"s6_feed")
    pg.click("#c3go");pg.wait_for_timeout(300);pg.fill("#c3q","98999");pg.wait_for_timeout(1500)
    print("C360:",pg.inner_text("#sheet")[:350].replace("\n"," | "));shot(pg,"s6_c360")
    pg.evaluate("closeSheet();openLead()");pg.wait_for_timeout(400);pg.fill("#lm","9899988877");pg.fill("#ln","Dup Test");pg.click("#lsub");pg.wait_for_timeout(500)
    print("DUP:",pg.inner_text("#lerr"))
    pg.evaluate("closeSheet();view='leads';LEADTAB='open';render()");pg.wait_for_timeout(800)
    print("FUN1:",pg.inner_text(".fun").replace("\n"," ") if pg.locator(".fun").count() else "none")
    pg.click('[data-llost="L2"]');pg.wait_for_timeout(400);pg.click('[data-lw="Rate zyada"]');pg.click("#lwOk");pg.wait_for_timeout(1500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("LOST:",db["private"]["leads"]["L2"].get("status"),db["private"]["leads"]["L2"].get("lostCat"))
    print("FUN2:",pg.inner_text(".card:has(.fun)").replace("\n"," ")[:200] if pg.locator(".fun").count() else "none");shot(pg,"s6_funnel")
    # installer view
    pg.evaluate("localStorage.removeItem('__fakeuser')");as_user(pg,"kuldeep");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(9000)
    pg.evaluate("TTAB='jobs';JSEG='today';JOPEN=null;render()");pg.wait_for_timeout(1200)
    print("ISTEP:",pg.locator(".istep").count(),"MATNO:",pg.locator(".matno").count(),pg.inner_text(".istepl") if pg.locator(".istepl").count() else "");shot(pg,"s6_install")
    # discount approval in team.html (owner)
    pg.evaluate("localStorage.removeItem('__fakeuser')");as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.reload();pg.wait_for_timeout(3500)
    print("GOVIND PILL:",pg.locator(".tmpill,.gx-qc .gx-p").first.inner_text().strip() if pg.locator(".tmpill,.gx-qc .gx-p").count() else "none")
    pg.click("[data-tmqpdf]");pg.wait_for_timeout(600);print("PDF BLOCKED:",pg.evaluate("document.body.innerText.includes('owner approval ke baad')"))
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/team.html#q");pg.reload();pg.wait_for_timeout(3500)
    print("OWNER BTN:",pg.locator("[data-tmqdisc]").count())
    if pg.locator("[data-tmqdisc]").count():pg.click('[data-tmqdisc="Q1|1"]');pg.wait_for_timeout(1200)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("DISC:",db["lkt"]["qreq"]["uG"]["Q1"].get("discOk"))
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
