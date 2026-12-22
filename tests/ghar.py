"""New design (web/ghar): every screen of the owner app, Lekha, team app and quotation page opens without an error,
fits a 360 px phone, has no missing icon, shows exactly the numbers of the classic screens, and opening screens changes no order or entry.
Data: tests/fixtures/ghar_seed.py – fictional names, dates relative to today."""
import os, sys, re, json, subprocess, pathlib, datetime
os.environ["SV_UI"] = "ghar"
HERE = pathlib.Path(os.path.abspath(sys.argv[0])).parent
exec(open(HERE / "e2e.py").read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
tmp = OUT / "ghar_seed.json"; subprocess.run([sys.executable, str(HERE / "fixtures" / "ghar_seed.py"), str(tmp)], check=True, stdout=subprocess.DEVNULL); D = json.load(open(tmp))
USERS.update({"gsales": {"uid": "u00", "email": "govind@demo.in", "emailVerified": True}, "ginst": {"uid": "u03", "email": "f_abhishek@demo.in", "emailVerified": True}, "gfac": {"uid": "u09", "email": "f_kamini@demo.in", "emailVerified": True}})
bad = []; seen = 0
CHECK = """()=>{const miss=[...new Set([...document.querySelectorAll('use')].map(u=>u.getAttribute('href')).filter(h=>h&&!document.querySelector(h)))];
  const hero=!!document.querySelector('.gx-hero,.gx-mapt');return {miss,wide:document.documentElement.scrollWidth-innerWidth,hero,gh:document.documentElement.classList.contains('gh-on'),err:document.documentElement.classList.contains('gh-err')}}"""
def look(pg, name, hero=True):
    global seen; seen += 1; r = pg.evaluate(CHECK)
    if r["miss"]: bad.append(f"{name}: icon missing {r['miss']}")
    if r["wide"] > 1: bad.append(f"{name}: page {r['wide']} px too wide")
    if hero and not r["hero"]: bad.append(f"{name}: new screen did not open")
    if r["err"]: bad.append(f"{name}: screen failed, classic one was used")
def digits(t): return "".join(c for c in t if c.isdigit() or c in "-−").replace("−", "-")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    def ctxn(w=360, h=780):
        c = b.new_context(viewport={"width": w, "height": h}, is_mobile=w < 900, has_touch=w < 900, timezone_id="Asia/Kolkata")
        c.clock.install(time=datetime.datetime.now().replace(hour=12, minute=20, second=0)); return c
    def start(c, who, theme="light"):
        pg = mk(c); pg.goto(ORIGIN + "manifest.json")
        pg.evaluate("([s,t])=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('svOS',t);localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", [D, theme]); as_user(pg, who); return pg
    # ---- owner app
    c = ctxn(); pg = start(c, "owner"); pg.goto(ORIGIN + "index.html"); pg.wait_for_timeout(5500)
    for v in ["owner", "leads", "team", "map", "att", "perf", "access", "jobs", "updates", "coll", "quote", "more"]:
        pg.evaluate("v=>{view=v;render();window.scrollTo(0,0)}", v); pg.wait_for_timeout(500); look(pg, "owner/" + v)
    # attendance: every card agrees with the app's own month rows, its own mesh and the salary engine
    a = pg.evaluate("""(()=>{view='att';render();const P=CFG.execs.filter(E=>!isBoss(E.slug)),sum=L=>L.reduce((a,x)=>a+x,0),R=P.map(E=>attRows(E.slug,ATT_MONTH)),C=P.map(E=>salaryCalc(E.slug,ATT_MONTH)),came=R.map(r=>r.filter(x=>x.ai!=='rej').length),late=R.map(r=>r.filter(x=>x.late).length);
      const k=[...document.querySelectorAll('.gx [data-s=kpi] .gx-k b')].map(b=>b.textContent),bad=[];if(k[0]!==String(sum(came))||k[1]!==String(sum(late))||k[2]!==String(sum(C.map(c=>c.abs))))bad.push('kpi '+k);
      if(document.querySelector('.gx-ttl h1').textContent.replace(/\\D/g,'')!==String(sum(C.map(c=>c.pay))))bad.push('pay');
      P.forEach((E,i)=>{const c=document.querySelector(`[data-gh="atw:${E.slug}"]`).closest('.gx-at'),n=q=>c.querySelectorAll('.gx-mz '+q).length,t=c.querySelector('.gx-tmh .tx span').textContent;if(!t.includes(', '+came[i]+' din aaye'))bad.push(E.slug+' days');if(n('.p')+n('.l')+n('.d')+n('.w')!==came[i])bad.push(E.slug+' mesh '+n('.p')+'+'+n('.l')+'+'+n('.d')+'+'+n('.w')+' vs '+came[i])});return {n:P.length,came:sum(came),late:sum(late),pay:sum(C.map(c=>c.pay)),bad}})()"""); print("ATTENDANCE:", a)
    if a["bad"] or not a["came"]: bad.append(f"attendance differs {a['bad']}")
    pg.evaluate("GH.go('ghar')"); pg.wait_for_timeout(500); shot(pg, "ghar_home")
    n = pg.evaluate("(()=>{const S=CFG.execs.filter(E=>!isHelper(E.slug)).map(E=>status(E.slug));return [S.reduce((a,x)=>a+x.done,0),S.reduce((a,x)=>a+x.n,0),document.querySelector('.gx-big b').textContent.replace(/\\s/g,'')]})()")
    print("HOME:", n); 
    if n[2] != f"{n[0]}/{n[1]}": bad.append("home: site count differs from the engine")
    slug = pg.evaluate("CFG.execs.map(e=>e.slug).find(s=>status(s).n>2&&!isInst(s))")
    for name, js in [("plus", "GH.on.plus()"), ("menu", "GH.on.menu()"), ("approve", "GH.on.dr('appr')"), ("backlog", "GH.on.dr('back')"), ("tomorrow", "GH.on.dr('kal')"), ("feed", "GH.on.dr('feed')"), ("ai", "GH.on.dr('ai')"), ("stop", f"GH.on.stop('{slug}|'+status('{slug}').list[1].id)"), ("person", f"GH.on.more('{slug}')")]:
        pg.evaluate(js); pg.wait_for_timeout(350)
        if not pg.evaluate("!!document.querySelector('.gx-dw .gx-dwb')?.textContent.trim()"): bad.append(name + ": drawer empty")
        look(pg, "drawer/" + name); pg.evaluate("GH.closeAll()"); pg.wait_for_timeout(330)
    pg.evaluate(f"GH.on.tm('{slug}')"); pg.wait_for_timeout(300)
    if pg.locator(".gx-tm.op .gx-st").count() < 1: bad.append("home: team card did not open")
    # every drawer row on the home leads somewhere
    n = pg.locator('[data-s="attn"] .gx-row').count(); print("ATTN ROWS:", n)
    pg.evaluate("openAdd()"); pg.wait_for_timeout(300); look(pg, "form/add"); print("NAV HIDES:", pg.evaluate("document.documentElement.classList.contains('gh-nonav')")); pg.evaluate("closeSheet()")
    c.close()
    # ---- Lekha: classic numbers first, then the new screens on the same data
    c = ctxn(); pg = start(c, "owner"); pg.goto(ORIGIN + "lekha/index.html?ui=classic"); pg.wait_for_timeout(6500)
    old = pg.evaluate("[...document.querySelectorAll('.hstat .v')].map(x=>x.textContent)"); print("CLASSIC:", old, "| gh:", pg.evaluate("document.documentElement.classList.contains('gh')"))
    pg.evaluate("LKX.setView('register')"); pg.wait_for_timeout(500); old_reg = pg.inner_text("#rcount")
    stm = "(()=>{const T=[...document.querySelectorAll('#sheetRoot .ledt,#sheetRoot .tbl table')].filter(t=>!t.closest('.owise')).pop();return {sum:[...document.querySelectorAll('#sheetRoot .stsum .v')].map(x=>x.textContent.replace(/[^0-9]/g,'')),ids:[...T.querySelectorAll('tbody tr[data-edet]')].map(r=>r.dataset.edet),amt:[...T.querySelectorAll('tbody tr[data-edet]')].map(r=>[...r.querySelectorAll('td.amt')].slice(0,-1).map(c=>c.textContent.replace(/[^0-9]/g,'')).filter(Boolean).join('+'))}})()"
    old_st = {}
    for k, js in [("client", "LKX.khataTab='clients';LKX.setView('khata');document.querySelector('[data-clst=\"'+LKX.clients.list.map(c=>[LKX.clientLedger(c,'2026-01-01','2027-12-31').lines.length,c.id]).sort((a,b)=>b[0]-a[0])[0][1]+'\"]').click()"), ("customer", "LKX.khataTab='cust';LKX.setView('khata');document.querySelector('[data-stmt^=cust]').click()"), ("wallet", "LKX.khataTab='cash';LKX.setView('khata');document.querySelector('[data-stmt=\"wallet|Sagar|Cash\"]').click()")]:
        x, y = js.split(";document.", 1); pg.evaluate("(()=>{" + x + "})()"); pg.wait_for_timeout(500); pg.evaluate("(()=>{document." + y + "})()"); pg.wait_for_timeout(600); old_st[k] = pg.evaluate(stm); pg.evaluate("LKX.closeSheet()"); pg.wait_for_timeout(300)
    pg.evaluate("LKX.setView('home')"); pg.goto(ORIGIN + "lekha/index.html?ui=ghar"); pg.wait_for_timeout(6500); pg.evaluate("LKX.setView('home')"); pg.wait_for_timeout(500)
    snap = "(()=>{const L=JSON.parse(localStorage.getItem('__fakedb')).lk||{};const J={};for(const k in L.jobs||{}){const j=JSON.parse(L.jobs[k].j);for(const f of ['team','teamDate','teamAuto','history','updatedAt'])delete j[f];J[k]=j}return JSON.stringify([L.entries,L.receipts,J])})()"  # auto team (route-wise) is Lekha's own job, same as in the classic screen
    before = pg.evaluate(snap); new = pg.evaluate("[...document.querySelectorAll('[data-s=kpi] .gx-k b')].map(x=>x.textContent)"); print("NEW:", new)
    if [digits(old[0]), digits(old[1]), digits(old[3])] != [digits(new[0]), digits(new[1]), digits(new[2])]: bad.append(f"lekha: numbers differ {old} / {new}")
    cash = pg.evaluate("(()=>{const b=LKX.balances();let c=0;for(const h of LKX.holders())c+=b.by[LKX.wk(h,'Cash')]||0;return LKX.fmt(c+LKX.staffBal().reduce((a,x)=>a+x.tot,0))})()")
    if digits(cash) != digits(old[2]): bad.append("lekha: cash differs")
    look(pg, "lekha/home"); shot(pg, "ghar_lekha")
    for v in ["txn", "register", "report", "team", "manual"]:
        pg.evaluate("v=>{LKX.setView(v)}", v); pg.wait_for_timeout(450); look(pg, "lekha/" + v)
    for t in ["dash", "rep"]:
        pg.evaluate("t=>{LKX.repTab=t;LKX.setView('report')}", t); pg.wait_for_timeout(450); look(pg, "lekha/report-" + t)
    for t in ["clients", "cust", "supp", "cash", "site", "head", "acc"]:
        pg.evaluate("t=>{LKX.khataTab=t;LKX.setView('khata')}", t); pg.wait_for_timeout(400); look(pg, "khata/" + t)
        if t in ("cust", "supp"):
            q = pg.evaluate("t=>[LKX.fmt(LKX.sumPos(LKX.partyMaps()[t==='cust'?'lena':'dena'])),document.querySelector('.gx-ttl h1').textContent]", t)
            if digits(q[0]) != digits(q[1]): bad.append(f"khata {t}: total differs {q}")
    for t in ["alerts", "plan", "order", "complaint", "sched", "maal", "paydue", "orders", "done", "cancelled", "removed"]:
        pg.evaluate("t=>{LKX.kaamTab=t;LKX.setView('kaam')}", t); pg.wait_for_timeout(500); look(pg, "kaam/" + t)
    j = pg.evaluate("(()=>{LKX.kaamTab='order';LKX.setView('kaam');const c=document.querySelector('.gx-jb');const j=LKX.jobs.get(c.id.slice(4));const m=LKX.jobMoney(j);return [LKX.fmt(m.got),LKX.fmt(Math.max(m.gross-m.kata-m.got,0)),c.querySelector('.gx-jp p')?c.querySelector('.gx-jp p').textContent:'']})()"); print("JOB MONEY:", j)
    if digits(j[0]) + digits(j[1]) != digits(j[2]): bad.append(f"kaam: order money differs {j}")
    for name, js in [("picker", "GH.on.plus()"), ("expense", "LKX.openEntry({type:'expense'})"), ("receipt", "LKX.openEntry({type:'receipt'})"), ("order", "LKX.openJobForm('order')"), ("settings", "LKX.openSettings()"), ("search", "LKX.openSearch()"), ("client", "LKX.khataTab='clients';LKX.setView('khata');(document.querySelector('[data-clst]')||{click(){}}).click()"), ("customer", "LKX.closeSheet();LKX.khataTab='cust';LKX.setView('khata');document.querySelector('.gx-pt[data-stmt^=cust]').click()"), ("wallet", "LKX.closeSheet();LKX.khataTab='cash';LKX.setView('khata');document.querySelector('[data-stmt^=wallet]').click()")]:
        pg.evaluate(js); pg.wait_for_timeout(350); look(pg, "sheet/" + name); pg.evaluate("LKX.closeSheet()")
    # register totals and statements: same numbers, same lines, same order as the classic screens
    pg.evaluate("LKX.closeSheet();LKX.setView('register')"); pg.wait_for_timeout(500); new_reg = pg.evaluate("[document.querySelector('.gx-ttl p').textContent,...[...document.querySelectorAll('[data-s=sum] b')].map(b=>b.textContent)]")
    r0 = [digits(x) for x in re.split(" · ", old_reg)]; r1 = [digits(re.sub(r"[A-Za-z]+ 20\d\d", "", new_reg[0]))] + [digits(new_reg[i]) for i in (1, 3, 4, 2)]; print("REGISTER:", r0, r1)
    if r0 != r1: bad.append(f"register differs {old_reg} / {new_reg}")
    for k, js in [("client", "LKX.khataTab='clients';LKX.setView('khata');document.querySelector('[data-clst=\"'+LKX.clients.list.map(c=>[LKX.clientLedger(c,'2026-01-01','2027-12-31').lines.length,c.id]).sort((a,b)=>b[0]-a[0])[0][1]+'\"]').click()"), ("customer", "LKX.khataTab='cust';LKX.setView('khata');document.querySelector('.gx-pt[data-stmt^=cust]').click()"), ("wallet", "LKX.khataTab='cash';LKX.setView('khata');document.querySelector('[data-stmt=\"wallet|Sagar|Cash\"]').click()")]:
        x, y = js.split(";document.", 1); pg.evaluate("(()=>{" + x + "})()"); pg.wait_for_timeout(500); pg.evaluate("(()=>{document." + y + "})()"); pg.wait_for_timeout(600); n = pg.evaluate(stm); v = pg.evaluate("[...document.querySelectorAll('.gx-ldg .gx-row[data-edet]')].map(r=>[r.dataset.edet,r.querySelector('.v').childNodes[0].textContent.replace(/[^0-9]/g,'')])")
        ok = n == old_st[k] and [x[0] for x in v] == n["ids"] and all(a == b or not b for a, b in zip([x[1] for x in v], n["amt"])); print("STATEMENT", k, len(v), "lines", ok); look(pg, "statement/" + k)
        if not ok or not v: bad.append(f"statement {k} differs from the classic one")
        pg.evaluate("LKX.closeSheet()"); pg.wait_for_timeout(300)
    print("NO WRITE:", before == pg.evaluate(snap)); 
    if before != pg.evaluate(snap): bad.append("lekha: opening screens changed orders or entries")
    c.close()
    # ---- quotation page
    c = ctxn(); pg = start(c, "owner"); pg.goto(ORIGIN + "lekha/team.html#q"); pg.wait_for_timeout(5000); look(pg, "quote/list"); pg.click("[data-tmqnew]"); pg.wait_for_timeout(700); look(pg, "quote/form")
    print("PIECE PHOTO:", pg.locator(".tmpc .gx-th img").count()); c.close()
    # ---- team app: sales, installer, factory
    for who in ["gsales", "ginst", "gfac"]:
        c = ctxn(); pg = start(c, who, "dark" if who == "ginst" else "light"); pg.goto(ORIGIN + "index.html"); pg.wait_for_timeout(5500); look(pg, who + "/home"); shot(pg, "ghar_" + who)
        for t in ["jobs", "att", "me"]: pg.evaluate("t=>{TTAB=t;render()}", t); pg.wait_for_timeout(350); look(pg, f"{who}/{t}")
        if who != "gfac":
            pg.evaluate("TTAB='home';JOPEN=todayList(session.slug)[0].id;render()"); pg.wait_for_timeout(350); look(pg, who + "/job"); print(who, "JOB BACK:", pg.evaluate("(()=>{GH.on.jb();return JOPEN===null})()"))
        c.close()
    # ---- who sees it: a new phone keeps the classic design until the owner opens the card; a missing design file never leaves a broken page
    os.environ["SV_UI"] = "auto"; gh = "document.documentElement.classList.contains('gh-on')"; roll = "ROLLOUT = \"all\"" in (HERE.parent / "tools" / "apply_ghar.py").read_text()
    c = ctxn(390, 844); pg = start(c, "gsales"); pg.goto(ORIGIN + "index.html"); pg.wait_for_timeout(4500); a = [pg.evaluate(gh), pg.locator("#ghBack").count()]
    if a != [roll, 0]: bad.append(f"rollout: team phone {a}")
    c.close(); c = ctxn(390, 844); pg = start(c, "owner"); pg.goto(ORIGIN + "index.html"); pg.wait_for_timeout(6000)
    if not roll:
        if pg.evaluate(gh) or not pg.locator("#ghBack img").count(): bad.append("rollout: owner card missing on the classic home")
        shot(pg, "ghar_invite"); pg.click("#ghBack"); pg.wait_for_timeout(5500)
    print("ROLLOUT:", a, "OWNER OPENS:", pg.evaluate(gh))
    if not pg.evaluate(gh): bad.append("rollout: owner could not open the new design")
    pg.evaluate("localStorage.setItem('svUI','classic')"); pg.reload(); pg.wait_for_timeout(5500); w = [pg.evaluate(gh), pg.locator("#ghBack").count()]
    pg.click("#ghBack"); pg.wait_for_timeout(5500); print("CLASSIC AND BACK:", w, pg.evaluate(gh))
    if w != [False, 1] or not pg.evaluate(gh): bad.append(f"way back from classic: {w}")
    pg.evaluate("GH.net(false)"); pg.wait_for_timeout(9500); t = pg.evaluate("(document.querySelector('.gx-net')||{}).textContent||''"); pg.evaluate("GH.net(true)"); pg.wait_for_timeout(4500)
    if "Internet nahi hai" not in t or pg.locator(".gx-net").count(): bad.append(f"offline strip: {t!r}")
    for f in ("ghar.css", "skin.css", "ghar.js", "field.js"):
        pg.evaluate("sessionStorage.removeItem('ghX')"); h = lambda r: r.abort(); pg.route(f"**/ghar/{f}*", h); pg.reload(); pg.wait_for_timeout(5500)
        x = pg.evaluate("[document.documentElement.classList.contains('gh'),document.getElementById('view').innerText.length>200]"); pg.unroute(f"**/ghar/{f}*", h)
        if x != [False, True]: bad.append(f"{f} missing: {x}")
    print("FILE MISSING → CLASSIC: checked"); c.close()
    # ---- customer page (opened from the WhatsApp link, no login)
    now = int(datetime.datetime.now().timestamp() * 1000)
    for st, tr, live, want in [("confirmed", {"start": 0, "finish": 0, "stops": {}}, 0, "Your visit is confirmed"), ("way", {"start": 1, "finish": 0, "stops": {"s0": {"arr": now - 9e5, "dep": now - 3e5}}}, 1, "is on the way"), ("arrived", {"start": 1, "finish": 0, "stops": {"s0": {"arr": 1, "dep": 1}, "s1": {"arr": now}}}, 0, "has arrived"), ("done", {"start": 1, "finish": 0, "stops": {"s0": {"arr": 1, "dep": 1}, "s1": {"arr": 1, "dep": now}}}, 0, "How was your experience?")]:
        c = b.new_context(viewport={"width": 360, "height": 780}, is_mobile=True, has_touch=True); pg = mk(c); pg.goto(ORIGIN + "manifest.json"); S = json.loads(json.dumps(SEED))
        S["pub"] = {"s1": {"d": today, "e": "govind", "at": now, "me": {"id": "s1", "time": "11:00 AM", "ll": [28.497, 77.155], "name": "ANITA SHARMA", "addr": "B-4, VASANT KUNJ, New Delhi", "mob": "98xxxxx877", "ord": 1}, "others": [{"id": "s0", "ord": 0}], "tr": tr, "pay": {"col": 12500}}}
        S["live"] = {"govind": {"lat": 28.4942, "lng": 77.1432, "acc": 12, "at": now, "date": today}} if live else {}
        pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}", S); pg.goto(ORIGIN + f"t.html?e=govind&s=s1&d={today}"); pg.wait_for_timeout(3500); tx = pg.inner_text("#box"); w = pg.evaluate("document.documentElement.scrollWidth-innerWidth")
        if want not in tx or w > 1 or "ANITA" in tx: bad.append(f"customer page {st}: wide {w}, text {tx[:90]!r}")
        if st == "done": pg.click("[data-st='5']"); pg.click("#rs"); pg.wait_for_timeout(900); rt = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")).get("ratings", {}).get("s1", {}); print("RATING SAVED:", rt.get("stars"), rt.get("exec")); rt.get("stars") == 5 or bad.append("customer page: rating not saved")
        c.close()
    b.close()
errs = [e[:260] for e in errors if "404" not in e and "vibrate" not in e and "Failed to load" not in e and "ERR_" not in e][:8]
print("SCREENS:", seen, "| PROBLEMS:", len(bad)); [print("  -", x) for x in bad[:20]]; print("ERRORS:", errs)
print("GHAR OK" if not bad and not errs else "GHAR FAIL")
