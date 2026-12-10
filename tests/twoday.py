import os,sys,datetime
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'p3.py')).read();exec(_s[:_s.find("with sync_playwright() as p:\n    b=p.chromium")])
D=lambda n:(datetime.date.today()+datetime.timedelta(days=n)).isoformat()
for k,(nm,dd,ph) in {"N1":("Near One",D(1),"+91-98100 00001"),"N2":("Near Two",D(2),"+91-98100 00002"),"F5":("Far Five",D(5),"+91-98100 00005")}.items():
    SEED["lk"]["jobs"][k]=enc({**J1,"status":"open","customer":nm,"phone":ph,"dueDate":dd,"ordNo":70+len(k)})
    SEED["lk"]["jobs"][k].pop("doneAt",None) if isinstance(SEED["lk"]["jobs"][k],dict) and "doneAt" in SEED["lk"]["jobs"][k] else None
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(9000)
    pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(9000);pg.evaluate("lkSync(true)");pg.wait_for_timeout(6000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    sched={v.get("name"):(v.get("team"),v.get("date")) for v in (db.get("private",{}).get("jobs") or {}).values() if v.get("name") in ("NEAR ONE","NEAR TWO","FAR FIVE")}
    print("SCHED:",sorted(sched.items()));print("ALLJOBS:",[(v.get("name"),v.get("due"),v.get("team"),v.get("date"),v.get("status")) for v in (db.get("private",{}).get("jobs") or {}).values()]);print("LKBUSY:",pg.evaluate("[typeof LKJ_BUSY,PRIV_ON,instTeams().map(e=>e.slug)]"))
    print("ROUTES:",sorted(k for k,v in (db.get("routes") or {}).items() if any(s.get("name") in ("NEAR ONE","NEAR TWO") for s in v.get("stops",[]))))
    as_user(pg,"kamini");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(7000)
    print("KAMINI:",pg.evaluate("facQueue().map(o=>o.c).sort().join(',')"),"| LATER:",pg.evaluate("facLater().length"))
    print("TEXT:",pg.inner_text(".fqq")[:160].replace("\n"," | ") if pg.locator(".fqq").count() else "none")
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
