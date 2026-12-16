import os,sys,json,datetime
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
D=lambda n:(datetime.date.today()+datetime.timedelta(days=n)).isoformat()
y2,tom=D(-2),D(1)
J3={**J1,"status":"open","customer":"Open Order","phone":"+91-98222 33344","doneAt":None,"ordNo":9}
SEED["lk"]["jobs"]["J3"]=enc(J3)
SEED["config"]["app"]["roster"]["sid_x1"]={"name":"Siddharth Gupta","kind":"install","since":today}
SEED["config"]["app"]["roster"]["kuldeep"]["helper"]=False
SEED["routes"]={
 f"{y2}-govind":{"exec":"govind","date":y2,"stops":[{"id":"o1","name":"Old Pending","mob":"9811111111","addr":"Saket","time":"11:00"},
                                                    {"id":"o2","name":"Old But Replanned","mob":"9822222222","addr":"Dwarka","time":"12:00"}]},
 f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"t1","name":"Late Cust","mob":"9833333331","time":"11:00","ll":[28.52,77.15]},
                                                        {"id":"t2","name":"Early Cust","mob":"9833333332","time":"9:00 AM","ll":[28.53,77.16]},
                                                        {"id":"t3","name":"After Cust","mob":"9833333333","time":"after 4 PM"},
                                                        {"id":"t4","name":"No Time","mob":"9833333334"},
                                                        {"id":"t5","name":"Replanned Today","mob":"9822222222","time":"3 PM"}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"k1","name":"Lekha Done Job","mob":"9844444441","src":"job:F1","time":"12:00"},
                                                          {"id":"k2","name":"Team Done Job","mob":"9844444442","src":"job:F2","time":"14:00"}]},
 f"{y2}-kuldeep":{"exec":"kuldeep","date":y2,"stops":[{"id":"k0","name":"Dup Old","mob":"9844444443","src":"job:F3"}]},
 f"{tom}-kuldeep":{"exec":"kuldeep","date":tom,"stops":[{"id":"k9","name":"Dup New","mob":"9844444443","src":"job:F3"},{"id":"k8","name":"Dup Five A","mob":"9844444445","src":"job:F5"}]},
 f"{D(3)}-kuldeep":{"exec":"kuldeep","date":D(3),"stops":[{"id":"k7","name":"Dup Five B","mob":"9844444445","src":"job:F5"}]},
 f"{D(-1)}-govind":{"exec":"govind","date":D(-1),"stops":[{"id":"r1","name":"Karol Bagh","mob":"9311601078","movedTo":"resched:"+tom},{"id":"x1","name":"TEST CLAUDE","mob":"123"}]}}
SEED["trips"]={f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":{"k2":{"arr":{"at":0},"dep":{"at":0,"outcome":"idone"}}}}}
SEED["private"]={"jobs":{"F1":{"name":"Lekha Done Job","mob":"9844444441","status":"installed","installedAt":0,"stopId":"k1","team":"kuldeep","date":today},
                         "F2":{"name":"Team Done Job","mob":"9844444442","status":"scheduled","lkId":"J3","stopId":"k2","team":"kuldeep","date":today},
                         "F3":{"name":"Dup","mob":"9844444443","status":"scheduled","stopId":"k0","team":"kuldeep","date":y2}}}
fails=[]
def chk(c,m):
    print(("PASS " if c else "FAIL ")+m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    import time as _t;ms=int(_t.time()*1000)-120000  # "now" (after the 16 Dec auto-sync start), works in any timezone
    SEED["trips"][f"{today}-kuldeep"]["stops"]["k2"]={"arr":{"at":ms-3600000},"dep":{"at":ms,"outcome":"idone"}}
    SEED["private"]["jobs"]["F1"]["installedAt"]=ms
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(9000)
    # B1
    tl=pg.evaluate("todayList('govind').map(s=>s.name)");print("govind today:",tl)
    chk("Old Pending" not in tl,"B1 purana stop aaj ke route me nahi")
    bl=pg.evaluate("P0.backlog().map(o=>o.s.name)");print("backlog:",bl)
    chk("Old Pending" in bl,"B1 purana stop Backlog me")
    chk("Old But Replanned" not in bl,"B1 jo aaj dobara plan hai wo backlog me nahi")
    pg.evaluate("view='owner';render()");pg.wait_for_timeout(800)
    chk(pg.locator(".blcard").count()==1,"B1 owner Home pe Backlog card")
    pg.click("[data-blt]");pg.wait_for_timeout(500);shot(pg,"p0_backlog")
    # B4 order + time
    chk(tl[:3]==["Early Cust","Late Cust","Replanned Today"],"B4 route customer time ke order me: "+str(tl))
    arr=pg.evaluate("(()=>{const l=todayList('govind'),P=plan('govind',l);return l.map((s,i)=>[s.name,P.stops[i].arr])})()");print("plan:",arr)
    chk(dict(arr)["Early Cust"]==540 and dict(arr)["Late Cust"]==660 and dict(arr)["Replanned Today"]==900,"B4 plan time = customer time (9:00/11:00/15:00)")
    chk(pg.evaluate("[P0.fixT({time:'after 4 PM'}),P0.fixT({time:'Time to be confirmed'}),P0.fixT({time:'3:30 PM'}),P0.fixT({time:'14:30'}),P0.fixT({time:'4'})]")==[None,None,930,870,960],"B4 time parser")
    pg.click("[data-ost='govind']");pg.wait_for_timeout(400);pg.fill("#p0st","08:30");pg.click("#p0ss");pg.wait_for_timeout(1500)
    chk(pg.evaluate("ROUTES[TODAY+'-govind'].start")=="08:30","B4 per-person start time save")
    # B1 action: Aaj
    pg.click("[data-bl='today|o1']");pg.wait_for_timeout(2500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    old=[s for s in db["routes"][f"{y2}-govind"]["stops"] if s["id"]=="o1"][0]
    chk(old.get("movedTo")==today,"B1 Aaj → purana stop movedTo aaj")
    chk(sum(1 for s in db["routes"][f"{today}-govind"]["stops"] if s["name"]=="Old Pending")==1,"B1 aaj ke route me ek hi copy")
    # B3 sync
    pg.evaluate("P0.sync(true)");pg.wait_for_timeout(4000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    k1=[s for s in db["routes"][f"{today}-kuldeep"]["stops"] if s["id"]=="k1"][0];print("k1:",k1.get("done"))
    chk(bool(k1.get("done")) and k1["done"]["by"]=="Lekha","B3 Lekha installed → OS stop Done")
    j3=json.loads(db["lk"]["jobs"]["J3"]["j"]);print("J3:",j3.get("status"),j3.get("doneAt"),j3.get("installers"))
    chk(j3.get("status")=="done" and j3.get("doneAt")==today,"B3 team 'Installation Complete' → Lekha Complete")
    # B2 duplicates
    bl=pg.evaluate("P0.backlog().map(o=>o.s.name)");chk("Dup Old" not in bl,"B2 purani duplicate copy backlog me nahi (aage plan hai)")
    pg.evaluate("(async()=>{const s=stopBase({name:'Dup',mob:'9844444443',date:addDays(TODAY,2)});s.src='job:F3';await addStop('kuldeep',addDays(TODAY,2),s)})()");pg.wait_for_timeout(2500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    act=[(k,s["id"]) for k,r in db["routes"].items() for s in r["stops"] if s.get("src")=="job:F3" and not s.get("movedTo") and not s.get("cancelled")]
    print("F3 active:",act);chk(len(act)==1,"B2 ek order = ek active stop")
    # B5
    err=pg.evaluate("P0.move('t4','2026-13-45','govind','x').then(()=>'ok',e=>e.message)");chk(err=="Date sahi nahi hai","B5 galat date save nahi hoti")
    err=pg.evaluate("P0.move('t4','','govind','x').then(()=>'ok',e=>e.message)");chk(err=="Date sahi nahi hai","B5 khaali date save nahi hoti")
    # B6 owner done
    pg.evaluate("view='owner';render()");pg.wait_for_timeout(800)
    n=pg.locator("[data-odone='t4']").count();chk(n>=1,"B6 owner card pe ✓ Done button")
    pg.locator("[data-odone='t4']").first.dispatch_event("click");pg.wait_for_timeout(700);shot(pg,"p0_done_sheet");print("SHEET:",pg.inner_text("#sheet")[:80].replace("\n"," | "));pg.click("#p0ds",timeout=5000);pg.wait_for_timeout(2000)
    chk(pg.evaluate("!!(eventsOf('govind')['t4']||{}).dep"),"B6 Done ke baad stop complete dikhta hai")
    # B7 undo
    pg.evaluate(f"decide('{today}-govind','in','ok')");pg.wait_for_timeout(1200)
    chk(pg.locator("#p0undo.on").count()==1,"B7 Undo bar dikhta hai");shot(pg,"p0_undo")
    pg.click("#p0ub");pg.wait_for_timeout(11000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    chk(not ((db.get("private",{}).get("appr") or {}).get(f"{today}-govind") or {}).get("in"),"B7 Undo dabane pe kuch save nahi hua")
    pg.evaluate(f"decide('{today}-govind','in','rej')");pg.wait_for_timeout(11500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    chk(((db.get("private",{}).get("appr") or {}).get(f"{today}-govind") or {}).get("in")=="rej","B7 10 sec baad faisla save")
    pg.evaluate("view='owner';render()");pg.wait_for_timeout(800)
    chk(pg.locator("[data-dect]").count()==1,"B7 'Aaj ke faisle' card")
    pg.click("[data-dect]");pg.wait_for_timeout(400);pg.once("dialog",lambda d:d.accept());pg.click("[data-rev='0']");pg.wait_for_timeout(2000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    chk(not ((db.get("private",{}).get("appr") or {}).get(f"{today}-govind") or {}).get("in"),"B7 Revert ke baad faisla hat gaya")
    chk(pg.evaluate("P0.leadOf('Team Kuldeep')")=="sid_x1","Team master: Lekha 'Kuldeep' → OS Siddharth")
    chk(pg.evaluate("P0.leadOf('Bobby')")=="","Team master: Manoj roster me nahi to purana tareeka")
    chk(pg.evaluate("lkSlugOfTeam('Team Rohit')")=="","Team master: baaki naam same")
    rp=pg.evaluate("P0.repairs().map(x=>x.k)");print("REPAIRS:",rp)
    chk(sorted(rp)==["dup","rs","test"],"Repair list: invalid date + duplicate + test")
    pg.evaluate("view='owner';render()");pg.wait_for_timeout(800);shot(pg,"p0_repair")
    pg.once("dialog",lambda d:d.accept());pg.click("[data-p0fix]");pg.wait_for_timeout(4000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    chk(any(x["name"]=="Karol Bagh" and not x.get("movedTo") for x in db["routes"][f"{tom}-govind"]["stops"]) if f"{tom}-govind" in db["routes"] else False,"Repair: Karol Bagh kal ke route me")
    r1=[x for x in db["routes"][f"{D(-1)}-govind"]["stops"] if x["id"]=="r1"][0];chk(r1.get("movedTo")==tom,"Repair: purani copy pe sahi date")
    x1=[x for x in db["routes"][f"{D(-1)}-govind"]["stops"] if x["id"]=="x1"][0];chk(x1.get("cancelled") is True,"Repair: test visit cancel (delete nahi)")
    f5=[(k,x["id"]) for k,r in db["routes"].items() for x in r["stops"] if x.get("src")=="job:F5" and not x.get("movedTo")];chk(len(f5)==1,"Repair: duplicate merge "+str(f5))
    chk(pg.evaluate("P0.repairs().length")==0,"Repair ke baad list khaali")
    pg.evaluate("TRIPS[TODAY+'-govind']=Object.assign(TRIPS[TODAY+'-govind']||{exec:'govind',date:TODAY,stops:{}},{start:{at:Date.now()-60000}});delete TRIPS[TODAY+'-govind'].finish;openForm('govind','finish')");pg.wait_for_timeout(500)
    t=pg.inner_text("#sheet");chk("Aapka IN lag chuka hai" in t and pg.locator("#sheet #fsub").count()==0,"OUT guard: IN ke 1 min baad OUT form nahi khulta");shot(pg,"p0_outguard")
    pg.evaluate("closeSheet()")
    # staff view: govind sees no backlog stop
    pg.evaluate("localStorage.removeItem('__fakeuser')");as_user(pg,"govind");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(7000);shot(pg,"p0_govind")
    chk("Old But Replanned" not in pg.inner_text("#view"),"B1 staff ko purana stop nahi dikhta")
    b.close()
E=[e for e in errors if "404" not in e and "Failed to load" not in e];print("ERRORS:",E[:8])
print("P0 OK" if not fails and not E else "P0 FAIL "+str(len(fails)))
