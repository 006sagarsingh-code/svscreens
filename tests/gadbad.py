"""Fix pack 13 Dec: overflow shift, Reached gate + pin check, Complete needs Reached, owner not late, material overdue, tracking banner."""
import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
yday=time.strftime("%Y-%m-%d",time.localtime(time.time()-86400));now=int(time.time()*1000)
SEED["config"]["app"]["roster"]["sagar"]={"name":"SAGAR","kind":"sales","since":today}
SEED["routes"]={
 f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"Vasant Kunj","time":"11:00","ll":[28.52,77.15]},
                                                         {"id":"s2","name":"Rohan Mehta","mob":"9811122233","tel":"9811122233","addr":"Saket","time":"13:00","ll":[28.524,77.21]},
                                                         {"id":"s3","name":"No Pin Wala","mob":"9811122299","tel":"9811122299","addr":"Lado Sarai","time":"15:00"}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":f"k{i}","name":f"OLD JOB {i}","mob":f"98000000{i:02d}","addr":"Delhi","work":"Installation","ll":[28.5+i/100,77.1]} for i in range(7)]},
 f"{today}-sagar":{"exec":"sagar","date":today,"stops":[{"id":"o1","name":"Owner Visit","mob":"9000000001","addr":"Gwal Pahari","ll":[28.43,77.14]}]}}
SEED["trips"]={f"{today}-govind":{"exec":"govind","date":today,"start":{"at":now-3*3600000}}}
SEED["fac"]={"short":{"sh1":{"item":"mesh","itemName":"Mesh / fabric ready","c":"AEROVA PUNJAB","needBy":yday,"status":"ordered","eta":yday,"at":now-2*86400000,"byName":"Kamini"}}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.on("dialog",lambda d:d.accept());pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    db=lambda:json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    # ---- employee: Reached gate ----
    as_user(pg,"govind");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(3500)
    print("BANNER:",pg.evaluate("trkBanner('govind',tripToday('govind')).includes('Browser me live tracking')"))
    pg.evaluate("openForm('govind','arr',0)");pg.wait_for_timeout(1200);pg.evaluate("F.gps=[28.60,77.30,12];F.reason='🚦 Heavy traffic'")
    pg.click("#fsub");pg.wait_for_timeout(500);t=pg.inner_text("#ferr");print("FAR BLOCK:","door ho" in t,"| saved:",bool(((db().get("trips") or {}).get(f"{today}-govind") or {}).get("stops")))
    shot(pg,"gad_far")
    pg.click("#pinReq");pg.wait_for_timeout(300);pg.click("#fsub");pg.wait_for_timeout(1500)
    a=db()["trips"][f"{today}-govind"]["stops"]["s1"]["arr"];print("PINREQ:",a.get("pinReq"),a.get("siteM")>1000)
    # Complete without Reached is blocked
    pg.evaluate("closeSheet();openForm('govind','dep',1)");pg.wait_for_timeout(900);pg.evaluate("F.reason='🚦 Heavy traffic';F.outcome='no'");pg.click("#fsub");pg.wait_for_timeout(400)
    print("DEP BLOCK:","Pehle" in pg.inner_text("#ferr"))
    # near site -> accepted without request
    pg.evaluate("closeSheet();openForm('govind','arr',1)");pg.wait_for_timeout(1000);pg.evaluate("F.gps=[28.5242,77.2101,15];F.reason='🚦 Heavy traffic'");pg.click("#fsub");pg.wait_for_timeout(1500)
    a2=db()["trips"][f"{today}-govind"]["stops"]["s2"]["arr"];print("NEAR OK:",not a2.get("pinReq"),a2.get("siteM"))
    # site without pin -> pin saved from check-in
    pg.evaluate("closeSheet();openForm('govind','arr',2)");pg.wait_for_timeout(1000);pg.evaluate("F.gps=[28.53,77.19,10];F.reason='🚦 Heavy traffic'");pg.click("#fsub");pg.wait_for_timeout(1500)
    print("NEWPIN:",db()["trips"][f"{today}-govind"]["stops"]["s3"]["arr"].get("newPin"))
    # ---- owner ----
    pg.evaluate("closeSheet()");as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(5000)
    v=pg.inner_text("#view");shot(pg,"gad_owner")
    print("OVF:","aaj 7:30 PM tak fit nahi" in v,"| NO 1:30 AM:",not __import__("re").search(r"(?<!\d)[14]:30 AM",v))  # "11:30 AM" is a normal time
    print("OWNER NOT LATE:","Owner – aapke apne visits" in v)
    print("PINCARD:","Site check" in v,"| MAT LATE:","din late" in v,"Aa gaya" in v)
    pg.click('[data-pin$="|ok"]');pg.wait_for_timeout(11500)
    s1=[x for x in db()["routes"][f"{today}-govind"]["stops"] if x["id"]=="s1"][0];print("PIN FIXED:",s1["ll"]==[28.6,77.3])
    s3=[x for x in db()["routes"][f"{today}-govind"]["stops"] if x["id"]=="s3"][0];print("PIN HEALED:",s3.get("ll"))
    pg.click('[data-fsr]');pg.wait_for_timeout(1000);print("MAT RECEIVED:",db()["fac"]["short"]["sh1"]["status"])
    pg.click('[data-ovf="kuldeep"]');pg.wait_for_timeout(2500)
    tom=time.strftime("%Y-%m-%d",time.localtime(time.time()+86400));R=db()["routes"]
    moved=len((R.get(f"{tom}-kuldeep") or {}).get("stops") or []);print("SHIFTED:",moved>0,"| left today:",pg.evaluate("ovfList('kuldeep').length"))
    shot(pg,"gad_owner_after")
    b.close()
print("GADBAD OK");print("ERRORS:",[e for e in errors][:8])
