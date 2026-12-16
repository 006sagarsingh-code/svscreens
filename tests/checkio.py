"""Check-in → Reached (text pin) → Complete → Check-out works end to end; text pins are read as numbers."""
import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Vanya – Hapur","mob":"9899988877","addr":"Hapur","time":"11:00","ll":"28.721195,77.8485201"}]}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,geolocation={"latitude":28.721,"longitude":77.8484},permissions=["geolocation"])
    pg=mk(ctx);pg.on("dialog",lambda d:d.accept());pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    db=lambda:json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    as_user(pg,"govind");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(3500)
    print("LL NUM:",pg.evaluate("JSON.stringify(todayList('govind')[0].ll)"))
    pg.evaluate("openForm('govind','start')");pg.wait_for_timeout(2500);pg.evaluate("F.reason=F.reason||'🚦 Traffic jam / road block';F.gps=[28.721,77.8484,10];SELFIE='data:image/jpeg;base64,/9j/4AAQ'")
    pg.click("#fsub");pg.wait_for_timeout(2500);T=(db().get("trips") or {}).get(f"{today}-govind",{})
    print("CHECKIN:",bool(T.get("start")),"| km:",T.get("start",{}).get("mapsKm"),"| err:",pg.inner_text("#ferr") if pg.locator("#ferr").is_visible() else "-")
    pg.evaluate("closeSheet&&closeSheet()");pg.evaluate("openForm('govind','arr',0)");pg.wait_for_timeout(1500);pg.evaluate("F.reason='🚦 Heavy traffic';F.gps=[28.7212,77.8486,10]");pg.click("#fsub");pg.wait_for_timeout(2000)
    a=db()["trips"][f"{today}-govind"].get("stops",{}).get("s1",{}).get("arr",{});print("REACHED:",bool(a),"siteM:",a.get("siteM"),"pinReq:",a.get("pinReq"))
    pg.evaluate("closeSheet()");pg.evaluate("openForm('govind','dep',0)");pg.wait_for_timeout(1500);pg.evaluate("F.reason='🚦 Heavy traffic';F.outcome='no';F.gps=[28.7212,77.8486,10]");pg.click("#fsub");pg.wait_for_timeout(2000)
    print("DONE:",bool(db()["trips"][f"{today}-govind"]["stops"]["s1"].get("dep")),"| err:",pg.inner_text("#ferr") if pg.locator("#ferr").is_visible() else "-")
    pg.evaluate("closeSheet()");render=pg.evaluate("render()");pg.wait_for_timeout(800)
    pg.evaluate("window.__outOk=1;openForm('govind','finish')");pg.wait_for_timeout(2500);pg.evaluate("F.reason=F.reason||'🚦 Heavy traffic';F.gps=[28.507,77.1367,10];SELFIE='data:image/jpeg;base64,/9j/4AAQ'")
    pg.click("#fsub");pg.wait_for_timeout(2500);T=db()["trips"][f"{today}-govind"]
    print("CHECKOUT:",bool(T.get("finish")),"| err:",pg.inner_text("#ferr") if pg.locator("#ferr").is_visible() else "-")
    shot(pg,"checkio")
    # outstation: owner marks Kuldeep for Jhansi, then Kuldeep checks in 400 km away – auto approved
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(4500)
    print("OUTS BTNS:",pg.evaluate("[...document.querySelectorAll('[data-outs]')].map(b=>b.dataset.outs)"));pg.click('[data-outs=""]');pg.wait_for_timeout(400);pg.click('[data-osp="kuldeep"]');pg.wait_for_timeout(400);pg.wait_for_timeout(500);pg.click('[data-op="Jhansi"]');pg.click("#osS");pg.wait_for_timeout(1500)
    print("OUT SAVED:",(db().get("config",{}).get("app",{}).get("outstation",{}).get("kuldeep") or {}).get("place"),"| tag:","Outstation · Jhansi" in pg.inner_text("#view"));shot(pg,"outstation_owner")
    # notification auto-resolve: old info alert + duplicate + decided approval
    pg.evaluate("""async()=>{const u=firebase.auth().currentUser.uid;const n=Date.now();await RDB.ref('notif/'+u).update({a1:{title:'☀️ Aaj ka brief',kind:'brief',at:n-30*3600e3,read:0},a2:{title:'🤖 Vihaan: 3 bank SMS',kind:'vihaan',at:n-60000,read:0},a3:{title:'🤖 Vihaan: 4 bank SMS',kind:'vihaan',at:n-30000,read:0},a4:{title:'🆕 New lead',kind:'lead',at:n-10000,read:0}});NRES.last=0;await notifResolve()}""")
    pg.wait_for_timeout(1200);N=pg.evaluate("""async()=>{const u=firebase.auth().currentUser.uid;const s=(await RDB.ref('notif/'+u).get()).val()||{};return ['a1','a2','a3','a4'].map(k=>(s[k]||{}).read||0)}""")
    print("NOTIF READ (old,dupOld,dupNew,new):",N)
    as_user(pg,"kuldeep");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(3500)
    print("OUT BANNER:","Outstation duty par ho – Jhansi" in pg.inner_text("#view"))
    pg.evaluate("openForm('kuldeep','start')");pg.wait_for_timeout(2500);pg.evaluate("F.reason=F.reason||'🚦 Traffic jam / road block';F.gps=[25.448,78.568,10];SELFIE='data:image/jpeg;base64,/9j/4AAQ'");pg.click("#fsub");pg.wait_for_timeout(2500)
    K=(db().get("trips") or {}).get(f"{today}-kuldeep",{}).get("start",{});print("OUT CHECKIN:",bool(K),K.get("appr"),(K.get("geo") or {}).get("why"))
    b.close()
print("CHECKIO OK");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
