import os,sys
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'p1.py')).read();exec(_s[:_s.find("with sync_playwright() as p:\n    b=p.chromium")])
SEED["users"]["uF"]={"name":"Kamini Rawat","mob":"9000000000","role":"factory","status":"active","slug":"f_kamini","email":"f@x.com"}
SEED["config"]["app"]["ownerUid"]="uO"
USERS["kamini"]={"uid":"uF","email":"f@x.com","emailVerified":True}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(9000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));fq=(db.get("lkt") or {}).get("fq") or {}
    print("FQ:",{k:(v.get("c"),len(v.get("rows",[])),bool(v.get("dealer"))) for k,v in fq.items()})
    print("FQ MONEY LEAK:",any(("val" in json.dumps(v)) or ("amount" in json.dumps(v)) for v in fq.values()))
    as_user(pg,"kamini");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(6000)
    print("QUEUE:",pg.evaluate("document.querySelectorAll('.fqcard').length"))
    # the hint card counts the open orders and leads to the list on this page (there is no Jobs tab for the factory)
    print("FAC HINT:",pg.evaluate("(()=>{const K=TODAY+'-f_kamini',old=TRIPS[K];TRIPS[K]={start:{at:Date.now()-36e5,time:'9:30 AM',ai:'ok'},stops:{}};render();const n=saaNext('f_kamini')||{},c=document.querySelector('.gx-nxt,.saa'),q=document.querySelectorAll('.fqcard').length,r=[n.k==='fac'+q,!/Jobs/.test(n.t||''),!c||/material/i.test(c.innerText),typeof n.fn==='function'];if(old)TRIPS[K]=old;else delete TRIPS[K];render();return r})()"))
    pg.evaluate("document.querySelector('[data-fqt]').click()");pg.wait_for_timeout(1200)
    pg.evaluate("document.querySelector('[data-fqs]').click()");pg.wait_for_timeout(500)
    pg.evaluate("$('fsN').value='Brown profile 2 lengths short';$('fsQ').value='2';$('fsS').click()");pg.wait_for_timeout(1500)
    pg.screenshot(path="/tmp/prev/p3_factory.png")
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    print("MAT:",list(((db.get("fac") or {}).get("mat") or {}).values())[:1] and len(list(((db.get("fac") or {}).get("mat") or {}).values())[0]),"SHORT:",[x["status"] for x in ((db.get("fac") or {}).get("short") or {}).values()],"OWNER NOTIF:",[n["title"][:30] for n in ((db.get("notif") or {}).get("uO") or {}).values() if "short" in n.get("kind","")])
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(8000)
    print("OWNER ALERT:",pg.evaluate("!!document.querySelector('.fqalert')"));pg.screenshot(path="/tmp/prev/p3_owner.png")
    pg.evaluate("window.prompt=()=>TODAY;document.querySelector('[data-fso]').click()");pg.wait_for_timeout(1500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("AFTER ORDERED:",[x["status"] for x in db["fac"]["short"].values()])
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
