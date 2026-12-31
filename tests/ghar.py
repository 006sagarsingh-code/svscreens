"""New design (web/ghar): every screen of the owner app, Lekha, team app and quotation page opens without an error,
fits a 360 px phone, has no missing icon, shows exactly the numbers of the classic screens, and opening screens changes no order or entry.
Data: tests/fixtures/ghar_seed.py – fictional names, dates relative to today."""
import os, sys, re, json, subprocess, pathlib, datetime
os.environ["SV_UI"] = "ghar"; os.environ["SV_LEAFLET"] = "real"  # the map screen runs with the real map library
HERE = pathlib.Path(os.path.abspath(sys.argv[0])).parent
exec(open(HERE / "e2e.py").read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
tmp = OUT / "ghar_seed.json"; subprocess.run([sys.executable, str(HERE / "fixtures" / "ghar_seed.py"), str(tmp)], check=True, stdout=subprocess.DEVNULL); D = json.load(open(tmp))
USERS.update({"gsales": {"uid": "u00", "email": "govind@demo.in", "emailVerified": True}, "ginst": {"uid": "u03", "email": "f_abhishek@demo.in", "emailVerified": True}, "gfac": {"uid": "u09", "email": "f_kamini@demo.in", "emailVerified": True}})
bad = []; seen = 0
CHECK = """()=>{const miss=[...new Set([...document.querySelectorAll('use')].map(u=>u.getAttribute('href')).filter(h=>h&&!document.querySelector(h)))];
  const hero=!!document.querySelector('.gx-hero,.gx-mapt');return {miss,wide:document.documentElement.scrollWidth-document.documentElement.clientWidth/* innerWidth grows with the page on a phone and hides the fault */,hero,over:[...document.querySelectorAll('.gx-fit,.gx-c,.gx-row,.gx-jb,.gx-ld')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2&&!/auto|scroll/.test(getComputedStyle(e).overflowX)).map(e=>e.className+' +'+(e.scrollWidth-e.clientWidth)+' '+e.textContent.trim().slice(0,40)).slice(0,3),gh:document.documentElement.classList.contains('gh-on'),err:document.documentElement.classList.contains('gh-err'),cut:[...document.querySelectorAll('.gx-pick span,.gx-pk span,.gx-k>span')].filter(s=>s.clientWidth&&s.scrollWidth>s.clientWidth+1).map(s=>s.textContent.trim()).slice(0,4)}}"""
def look(pg, name, hero=True):
    global seen; seen += 1; r = pg.evaluate(CHECK)
    if r["miss"]: bad.append(f"{name}: icon missing {r['miss']}")
    if r["wide"] > 1: bad.append(f"{name}: page {r['wide']} px too wide")
    if hero and not r["hero"]: bad.append(f"{name}: new screen did not open")
    if r["err"]: bad.append(f"{name}: screen failed, classic one was used")
    if r["cut"]: bad.append(f"{name}: words cut {r['cut']}")
    if r["over"]: bad.append(f"{name}: wider than its card {r['over']}")
def settle(pg, q=230, top=9000):
    """wait until the page stops changing (a slow CI machine needs longer than a fixed pause)"""
    last, t = None, 0
    while t < top:
        pg.wait_for_timeout(q); t += q
        try: x = pg.evaluate("document.body.innerText.length+'|'+document.getElementsByTagName('*').length")
        except Exception: last = None; continue  # the page is reloading
        if x == last: return
        last = x
def boot(pg, url=None, on=None, least=2500, top=45000):
    """open a page and wait until it has really painted; on=True/False: also wait for the new / the classic design"""
    if url: pg.goto(url)
    c = "" if on is None else "&&document.documentElement.classList.contains('gh-on')===" + str(on).lower()
    try: pg.wait_for_function("()=>{const v=document.getElementById('view')||document.getElementById('app')||document.body;return !!v&&v.innerText.trim().length>150" + c + "}", timeout=top)
    except Exception as e: print("SLOW PAGE:", pg.url[-60:], str(e)[:80])
    pg.wait_for_timeout(least); settle(pg, 700, 12000)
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
    c = ctxn(); pg = start(c, "owner"); boot(pg, ORIGIN + "index.html")
    for v in ["owner", "leads", "team", "map", "att", "perf", "access", "jobs", "updates", "coll", "quote", "more"]:
        pg.evaluate("v=>{view=v;render();window.scrollTo(0,0)}", v); settle(pg); look(pg, "owner/" + v)
    # field jobs: every open order is one card, money and material exactly as the job says
    x = pg.evaluate("""(async()=>{view='jobs';JOBTAB='inst';JOBF='active';render();for(let i=0;i<9&&document.querySelector('[data-gh=jn]');i++){document.querySelector('[data-gh=jn]').click();await new Promise(r=>setTimeout(r,80))}
      const J=Object.values(PRIV.jobs).filter(j=>!['installed','cancelled'].includes(j.status)),C=[...document.querySelectorAll('.gx-fj')],bad=[],id=c=>c.querySelector('[data-gh^="jedit:"]').dataset.gh.slice(6);
      for(const c of C){const j=PRIV.jobs[id(c)],got=(j.adv||0)+(j.collected||0),bal=Math.max(0,(j.total||0)-(j.adv||0)-(j.pend||0)-(j.collected||0)),t=c.querySelector('.gx-jp p').textContent;if(!t.includes(rup(got)+' mila, '+rup(j.total||0)+' me se')||(!j.dealer&&bal&&!t.includes(rup(bal)+' lena hai')))bad.push(j.name+': '+t);if(c.querySelectorAll('.gx-mtl [aria-pressed=true]').length!==MAT.filter(([k])=>(j.mat||{})[k]).length)bad.push(j.name+' material')}
      return {n:J.length,cards:C.length,bad:bad.slice(0,3)}})()"""); print("FIELD JOBS:", x)
    if x["bad"] or x["n"] != x["cards"] or not x["n"]: bad.append(f"field jobs differ {x}")
    look(pg, "owner/jobs-all"); pg.evaluate("GH.on.jtab('comp')"); settle(pg); look(pg, "owner/jobs-comp"); pg.evaluate("GH.on.jtab('svc')"); settle(pg); look(pg, "owner/jobs-svc"); pg.evaluate("GH.on.jtab('inst')")
    # an order that lives in Lekha is edited and ticked there: its form opens inside the same app
    pg.evaluate("(()=>{const i=Object.keys(PRIV.jobs).find(k=>PRIV.jobs[k].lkId&&!['installed','cancelled'].includes(PRIV.jobs[k].status));window.__nm=PRIV.jobs[i].name;GH.on.jmat(i+'|mesh')})()")
    try: pg.wait_for_function("()=>{const f=document.querySelector('iframe.gx-frame.on');return !!f&&!!f.contentDocument.querySelector('#sheetRoot #j_customer')&&f.contentDocument.querySelector('#sheetRoot #j_customer').value.toUpperCase()===window.__nm.toUpperCase()}", timeout=40000); print("JOB OPENS IN LEKHA: ok")
    except Exception: bad.append("field jobs: the Lekha order did not open")
    pg.evaluate("GH.go('ghar')"); settle(pg)
    # a lead that is only a visit from WhatsApp: name, number and product come from the visit, nothing is saved until he taps "theek karo", then the record is complete
    x = pg.evaluate("""(async()=>{view='leads';LEADTAB='open';render();for(let i=0;i<6&&document.querySelector('[data-gh=ln]');i++){document.querySelector('[data-gh=ln]').click();await new Promise(r=>setTimeout(r,120))}const T=[...document.querySelectorAll('.gx-ld')],c=T.find(t=>/98100 99922/.test(t.textContent)),raw=JSON.parse(localStorage.getItem('__fakedb')).private.leads.wa9810099922,L=P0.repairs().filter(r=>r.k==='lead');
      const r={nameless:T.filter(t=>t.querySelector('.tx b').textContent.trim()==='Lead').length,card:!!c&&/Honeycomb/.test(c.textContent)&&!!c.querySelector('a[href="tel:+919810099922"]'),raw:Object.keys(raw).sort().join(),fix:L.length,pool:dpPool(addDays(TODAY,1)).filter(p=>/^wa98/.test(p.id)).length};await P0.applyRepairs();await new Promise(r=>setTimeout(r,700));const n=JSON.parse(localStorage.getItem('__fakedb')).private.leads.wa9810099922;r.after=[n.name&&n.name.slice(0,20),n.mob,n.product,n.status,n.exec,!!n.stopId,n.lastNote];r.left=P0.repairs().filter(r=>r.k==='lead').length;LEADTAB='due';return r})()"""); print("LEAD FROM VISIT:", x)
    if x["nameless"] or not x["card"] or x["raw"] != "lastNote,updated" or x["fix"] != 2 or x["pool"] or x["left"] or x["after"][1:] != ["9810099922", "Honeycomb Partition", "visit", "govind", True, "✅ Call pe confirm"]: bad.append(f"lead from a visit: {x}")
    # attendance: every card agrees with the app's own month rows, its own mesh and the salary engine
    a = pg.evaluate("""(()=>{view='att';render();const P=CFG.execs.filter(E=>!isBoss(E.slug)),sum=L=>L.reduce((a,x)=>a+x,0),R=P.map(E=>attRows(E.slug,ATT_MONTH)),C=P.map(E=>salaryCalc(E.slug,ATT_MONTH)),came=R.map(r=>r.filter(x=>x.ai!=='rej').length),late=R.map(r=>r.filter(x=>x.late).length);
      const k=[...document.querySelectorAll('.gx [data-s=kpi] .gx-k b')].map(b=>b.textContent),bad=[];if(k[0]!==String(sum(came))||k[1]!==String(sum(late))||k[2]!==String(sum(C.map(c=>c.abs))))bad.push('kpi '+k);
      if(document.querySelector('.gx-ttl h1').textContent.replace(/\\D/g,'')!==String(sum(C.map(c=>c.pay))))bad.push('pay');
      P.forEach((E,i)=>{const c=document.querySelector(`[data-gh="atw:${E.slug}"]`).closest('.gx-at'),n=q=>c.querySelectorAll('.gx-mz '+q).length,t=c.querySelector('.gx-tmh .tx span').textContent;if(!t.includes(', '+came[i]+' din aaye'))bad.push(E.slug+' days');if(n('.p')+n('.l')+n('.d')+n('.w')!==came[i])bad.push(E.slug+' mesh '+n('.p')+'+'+n('.l')+'+'+n('.d')+'+'+n('.w')+' vs '+came[i])});return {n:P.length,came:sum(came),late:sum(late),pay:sum(C.map(c=>c.pay)),bad}})()"""); print("ATTENDANCE:", a)
    if a["bad"] or not a["came"]: bad.append(f"attendance differs {a['bad']}")
    pg.evaluate("GH.go('ghar')"); settle(pg); shot(pg, "ghar_home")
    n = pg.evaluate("(()=>{const S=CFG.execs.filter(E=>!isHelper(E.slug)).map(E=>status(E.slug));return [S.reduce((a,x)=>a+x.done,0),S.reduce((a,x)=>a+x.n,0),document.querySelector('.gx-big b').textContent.replace(/\\s/g,'')]})()")
    print("HOME:", n); 
    if n[2] != f"{n[0]}/{n[1]}": bad.append("home: site count differs from the engine")
    slug = pg.evaluate("CFG.execs.map(e=>e.slug).find(s=>status(s).n>2&&!isInst(s))")
    for name, js in [("plus", "GH.on.plus()"), ("menu", "GH.on.menu()"), ("approve", "GH.on.dr('appr')"), ("backlog", "GH.on.dr('back')"), ("tomorrow", "GH.on.dr('kal')"), ("feed", "GH.on.dr('feed')"), ("ai", "GH.on.dr('ai')"), ("stop", f"GH.on.stop('{slug}|'+status('{slug}').list[1].id)"), ("person", f"GH.on.more('{slug}')")]:
        pg.evaluate(js); settle(pg)
        if not pg.evaluate("!!document.querySelector('.gx-dw .gx-dwb')?.textContent.trim()"): bad.append(name + ": drawer empty")
        look(pg, "drawer/" + name); pg.evaluate("GH.closeAll()"); settle(pg)
    # approvals: everything that waits is there once, with its two buttons, and the cost shown is the salary engine's
    pg.evaluate("GH.on.dr('appr')"); settle(pg)
    for _ in range(6):
        if not pg.locator("[data-gh=apn]").count(): break
        pg.evaluate("document.querySelector('[data-gh=apn]').click()"); settle(pg)
    x = pg.evaluate("""(()=>{const P=pendingApprovals(),bad=[];for(const {t,k,min} of P){const b=document.querySelector(`[data-ap="${t.date}-${t.exec}|${k}|ok"]`),r=b&&b.closest('.gx-row');if(!r){bad.push('missing '+t.date+t.exec+k);continue}if(k==='late'||k==='early'){const c=salaryCalc(t.exec,t.date.slice(0,7)),cut=c.perMin?rup(Math.round(Math.ceil((min||0)/15)*15*c.perMin)):'';if(cut&&!r.textContent.includes(cut))bad.push('cost '+t.exec+t.date)}}return {n:P.length,rows:document.querySelectorAll('.gx-dwb [data-ap$="|ok"]').length,leaves:pendingLeaves().length===document.querySelectorAll('.gx-dwb [data-lv$="|paid"]').length,bad:bad.slice(0,3)}})()"""); print("APPROVALS:", x)
    if x["bad"] or x["n"] != x["rows"] or not x["leaves"] or not x["n"]: bad.append(f"approvals differ {x}")
    pg.evaluate("GH.closeAll()"); settle(pg)
    pg.evaluate(f"GH.on.tm('{slug}')"); settle(pg)
    if pg.locator(".gx-tm.op .gx-st").count() < 1: bad.append("home: team card did not open")
    # every drawer row on the home leads somewhere
    n = pg.locator('[data-s="attn"] .gx-row').count(); print("ATTN ROWS:", n)
    ST = "const k=Object.keys(ROUTES).find(x=>x.startsWith(TODAY)&&(ROUTES[x].stops||[]).length>2),id=ROUTES[k].stops[1].id;"
    for name, js in [("schedule", "openSchedule('job',Object.keys(PRIV.jobs)[0])"), ("postpone", ST + "openResch(id)"), ("cancel", ST + "openCancel(id)"), ("edit", ST + "openEdit(id)"), ("pins", "openPins()"), ("rates", "openRates()"), ("payrules", "openPayRules()"), ("factory", "openFactory()"), ("slip", "openSlip(CFG.execs.find(e=>!isBoss(e.slug)).slug,TODAY.slice(0,7))"), ("crew", "openCrew(CFG.execs.find(e=>e.kind==='install').slug)"), ("complaint", "openComplaint()"), ("order", "_openJobLk()")]:
        pg.evaluate("()=>{" + js + "}"); settle(pg); look(pg, "form/" + name)
        if not pg.locator("#sheet h2 .gx-fi .gi").count(): bad.append(f"form {name}: head was not dressed")
        pg.evaluate("GH.closeAll();try{closeSheet()}catch(e){}"); settle(pg)
    # a lead written in the dressed form reaches the database exactly as typed, with the product picked by picture
    pg.evaluate("openLead()"); settle(pg); pg.fill("#ln", "Test Lead"); pg.fill("#lm", "9810012345"); q = pg.locator("#sheet .gx-pk"); q.nth(2).click(); want = pg.evaluate("document.getElementById('lp').value"); txt = q.nth(2).inner_text(); pg.click("#sheet .sbtn"); pg.wait_for_timeout(900); settle(pg)
    g = pg.evaluate("(()=>{const l=Object.values(PRIV.leads).find(l=>l.mob==='9810012345');return l&&[l.name,l.product]})()"); print("LEAD SAVED:", g, "| picture:", txt.replace("\n", " "))
    if not g or g[0] != "Test Lead" or g[1] != want or not want: bad.append(f"lead form: saved {g}, picked {want}")
    pg.evaluate("try{closeSheet()}catch(e){}"); settle(pg)
    pg.evaluate("openAdd()"); settle(pg); look(pg, "form/add"); print("NAV HIDES:", pg.evaluate("document.documentElement.classList.contains('gh-nonav')")); pg.evaluate("closeSheet()")
    c.close()
    # ---- Lekha: classic numbers first, then the new screens on the same data
    c = ctxn(); pg = start(c, "owner"); boot(pg, ORIGIN + "lekha/index.html?ui=classic")
    old = pg.evaluate("[...document.querySelectorAll('.hstat .v')].map(x=>x.textContent)"); print("CLASSIC:", old, "| gh:", pg.evaluate("document.documentElement.classList.contains('gh')"))
    pg.evaluate("LKX.setView('register')"); settle(pg); old_reg = pg.inner_text("#rcount")
    RUP = "(()=>{const w=document.createTreeWalker(document.getElementById('main'),4),T=[];let n;while(n=w.nextNode())T.push(n.nodeValue);return [...new Set((T.join(' | ').match(/[−-]?₹\\s?[\\d,]+(\\.\\d+)?/g)||[]).map(x=>x.replace(/[₹,\\s]/g,'')))]})()"
    REPM = (datetime.date.today() - datetime.timedelta(days=7)).strftime("%Y-%m")  # monthly report of a month that has data: on the 1st-7th the new month is nearly empty (failed on 1 Jan)
    pg.evaluate("m=>{LKX.curMonth=m;LKX.repTab='rep';LKX.setView('report')}", REPM); settle(pg); rep_old = pg.evaluate(RUP); pg.evaluate("LKX.curMonth=new Date().toLocaleDateString('en-CA').slice(0,7)")
    stm = "(()=>{const T=[...document.querySelectorAll('#sheetRoot .ledt,#sheetRoot .tbl table')].filter(t=>!t.closest('.owise')).pop();return {sum:[...document.querySelectorAll('#sheetRoot .stsum .v')].map(x=>x.textContent.replace(/[^0-9]/g,'')),ids:[...T.querySelectorAll('tbody tr[data-edet]')].map(r=>r.dataset.edet),amt:[...T.querySelectorAll('tbody tr[data-edet]')].map(r=>[...r.querySelectorAll('td.amt')].slice(0,-1).map(c=>c.textContent.replace(/[^0-9]/g,'')).filter(Boolean).join('+'))}})()"
    old_st = {}
    for k, js in [("client", "LKX.khataTab='clients';LKX.setView('khata');document.querySelector('[data-clst=\"'+LKX.clients.list.map(c=>[LKX.clientLedger(c,'2026-01-01','2027-12-31').lines.length,c.id]).sort((a,b)=>b[0]-a[0])[0][1]+'\"]').click()"), ("customer", "LKX.khataTab='cust';LKX.setView('khata');document.querySelector('[data-stmt^=cust]').click()"), ("wallet", "LKX.khataTab='cash';LKX.setView('khata');document.querySelector('[data-stmt=\"wallet|Sagar|Cash\"]').click()")]:
        x, y = js.split(";document.", 1); pg.evaluate("(()=>{" + x + "})()"); settle(pg); pg.evaluate("(()=>{document." + y + "})()"); settle(pg); old_st[k] = pg.evaluate(stm); pg.evaluate("LKX.closeSheet()"); settle(pg)
    pg.evaluate("LKX.setView('home')"); boot(pg, ORIGIN + "lekha/index.html?ui=ghar"); pg.evaluate("LKX.setView('home')"); settle(pg)
    snap = "(()=>{const L=JSON.parse(localStorage.getItem('__fakedb')).lk||{};const J={};for(const k in L.jobs||{}){const j=JSON.parse(L.jobs[k].j);for(const f of ['team','teamDate','teamAuto','history','updatedAt'])delete j[f];J[k]=j}return JSON.stringify([L.entries,L.receipts,J])})()"  # auto team (route-wise) is Lekha's own job, same as in the classic screen
    before = pg.evaluate(snap); new = pg.evaluate("[...document.querySelectorAll('[data-s=kpi] .gx-k b')].map(x=>x.textContent)"); print("NEW:", new)
    if [digits(old[0]), digits(old[1]), digits(old[3])] != [digits(new[0]), digits(new[1]), digits(new[2])]: bad.append(f"lekha: numbers differ {old} / {new}")
    cash = pg.evaluate("(()=>{const b=LKX.balances();let c=0;for(const h of LKX.holders())c+=b.by[LKX.wk(h,'Cash')]||0;return LKX.fmt(c+LKX.staffBal().reduce((a,x)=>a+x.tot,0))})()")
    if digits(cash) != digits(old[2]): bad.append("lekha: cash differs")
    look(pg, "lekha/home"); shot(pg, "ghar_lekha")
    for v in ["txn", "register", "report", "team", "manual"]:
        pg.evaluate("v=>{LKX.setView(v)}", v); settle(pg); look(pg, "lekha/" + v)
    for t in ["dash", "rep"]:
        pg.evaluate("([t,m])=>{if(t==='rep')LKX.curMonth=m;LKX.repTab=t;LKX.setView('report')}", [t, REPM]); settle(pg); look(pg, "lekha/report-" + t)
        if t == "rep":  # the full report: every amount of the classic report is here and nothing else
            pg.evaluate("document.querySelector('[data-gh=rall]').click()"); settle(pg); x = pg.evaluate(RUP); m1, m2 = [v for v in rep_old if v not in x and v != "0"], [v for v in x if v not in rep_old]; print("REPORT: classic", len(rep_old), "new", len(x), "missing", m1[:6], "extra", m2[:6])
            if m1 or m2 or len(x) < 40: bad.append(f"report differs: missing {m1[:8]}, extra {m2[:8]}")
            pg.evaluate("LKX.curMonth=new Date().toLocaleDateString('en-CA').slice(0,7)")
    for t in ["clients", "cust", "supp", "cash", "site", "head", "acc"]:
        pg.evaluate("t=>{LKX.khataTab=t;LKX.setView('khata')}", t); settle(pg); look(pg, "khata/" + t)
        if t in ("cust", "supp"):
            q = pg.evaluate("t=>[LKX.fmt(LKX.sumPos(LKX.partyMaps()[t==='cust'?'lena':'dena'])),document.querySelector('.gx-ttl h1').textContent]", t)
            if digits(q[0]) != digits(q[1]): bad.append(f"khata {t}: total differs {q}")
    for t in ["alerts", "plan", "order", "complaint", "sched", "maal", "paydue", "orders", "done", "cancelled", "removed"]:
        pg.evaluate("t=>{LKX.kaamTab=t;LKX.setView('kaam')}", t); settle(pg); look(pg, "kaam/" + t)
    j = pg.evaluate("(()=>{LKX.kaamTab='order';LKX.setView('kaam');const c=document.querySelector('.gx-jb');const j=LKX.jobs.get(c.id.slice(4));const m=LKX.jobMoney(j);return [LKX.fmt(m.got),LKX.fmt(Math.max(m.gross-m.kata-m.got,0)),c.querySelector('.gx-jp p')?c.querySelector('.gx-jp p').textContent:'']})()"); print("JOB MONEY:", j)
    if digits(j[0]) + digits(j[1]) != digits(j[2]): bad.append(f"kaam: order money differs {j}")
    pg.evaluate("window.BTN=k=>{const b=document.createElement('button');b.dataset[k]='1';document.getElementById('main').append(b);b.click();b.remove()}")
    for name, js in [("picker", "GH.on.plus()"), ("expense", "LKX.openEntry({type:'expense'})"), ("receipt", "LKX.openEntry({type:'receipt'})"), ("order", "LKX.openJobForm('order')"), ("settings", "LKX.openSettings()"), ("ratecard", "LKX.openRateCard()"), ("papers", "BTN('rclist')"), ("dayclose", "BTN('dayclose')"), ("clients", "BTN('cliset')"), ("backup", "BTN('backup')"), ("search", "LKX.openSearch()"), ("client", "LKX.khataTab='clients';LKX.setView('khata');(document.querySelector('[data-clst]')||{click(){}}).click()"), ("customer", "LKX.closeSheet();LKX.khataTab='cust';LKX.setView('khata');document.querySelector('.gx-pt[data-stmt^=cust]').click()"), ("wallet", "LKX.closeSheet();LKX.khataTab='cash';LKX.setView('khata');document.querySelector('[data-stmt^=wallet]').click()")]:
        pg.evaluate(js); settle(pg); look(pg, "sheet/" + name); pg.evaluate("LKX.closeSheet()")
    # register totals and statements: same numbers, same lines, same order as the classic screens
    pg.evaluate("LKX.closeSheet();LKX.setView('register')"); settle(pg); new_reg = pg.evaluate("[document.querySelector('.gx-ttl p').textContent,...[...document.querySelectorAll('[data-s=sum] b')].map(b=>b.textContent)]")
    r0 = [digits(x) for x in re.split(" · ", old_reg)]; r1 = [digits(re.sub(r"[A-Za-z]+ 20\d\d", "", new_reg[0]))] + [digits(new_reg[i]) for i in (1, 3, 4, 2)]; print("REGISTER:", r0, r1)
    if r0 != r1: bad.append(f"register differs {old_reg} / {new_reg}")
    for k, js in [("client", "LKX.khataTab='clients';LKX.setView('khata');document.querySelector('[data-clst=\"'+LKX.clients.list.map(c=>[LKX.clientLedger(c,'2026-01-01','2027-12-31').lines.length,c.id]).sort((a,b)=>b[0]-a[0])[0][1]+'\"]').click()"), ("customer", "LKX.khataTab='cust';LKX.setView('khata');document.querySelector('.gx-pt[data-stmt^=cust]').click()"), ("wallet", "LKX.khataTab='cash';LKX.setView('khata');document.querySelector('[data-stmt=\"wallet|Sagar|Cash\"]').click()")]:
        x, y = js.split(";document.", 1); pg.evaluate("(()=>{" + x + "})()"); settle(pg); pg.evaluate("(()=>{document." + y + "})()"); settle(pg); n = pg.evaluate(stm); v = pg.evaluate("[...document.querySelectorAll('.gx-ldg .gx-row[data-edet]')].map(r=>[r.dataset.edet,r.querySelector('.v').childNodes[0].textContent.replace(/[^0-9]/g,'')])")
        ok = n == old_st[k] and [x[0] for x in v] == n["ids"] and all(a == b or not b for a, b in zip([x[1] for x in v], n["amt"])); print("STATEMENT", k, len(v), "lines", ok); look(pg, "statement/" + k)
        if not ok or not v: bad.append(f"statement {k} differs from the classic one")
        pg.evaluate("LKX.closeSheet()"); settle(pg)
    print("NO WRITE:", before == pg.evaluate(snap)); 
    if before != pg.evaluate(snap): bad.append("lekha: opening screens changed orders or entries")
    # an expense written in the dressed form: amount in words, one-line summary, and saved by Lekha exactly as typed
    pg.evaluate("LKX.setView('home');LKX.openEntry({type:'expense'})"); settle(pg); pg.fill("#d_amount", "1234"); pg.locator('#sheetRoot [data-set="category"]').first.click(); settle(pg); cat = pg.evaluate("document.querySelector('#sheetRoot [data-set=\"category\"][aria-pressed=\"true\"]').dataset.v"); w = pg.inner_text("#sheetRoot .gx-wd"); s1 = pg.inner_text("#sheetRoot .gx-par")
    n0 = pg.evaluate("LKX.entries.size"); pg.evaluate("[...document.querySelectorAll('#sheetRoot .sfoot .btn')].filter(b=>!b.classList.contains('ghost')).pop().click()"); pg.wait_for_timeout(1200); settle(pg)
    e = pg.evaluate("(()=>{const L=[...LKX.entries.values()].filter(e=>e.type==='expense'&&e.amount===123400);const e=L[L.length-1];return e&&[e.amount,e.category,e.type,e.status||'active']})()"); print("EXPENSE:", w, "|", s1.replace("\n", " "), "| saved", e, n0, pg.evaluate("LKX.entries.size"))
    if not e or e[1] != cat or "1 hazaar 234" not in w or "1,234" not in s1: bad.append(f"expense form: {e} / {cat} / {w} / {s1}")
    c.close()
    # ---- quotation page
    c = ctxn(); pg = start(c, "owner"); boot(pg, ORIGIN + "lekha/team.html#q"); look(pg, "quote/list"); pg.click("[data-tmqnew]"); settle(pg); look(pg, "quote/form")
    print("PIECE PHOTO:", pg.locator(".tmpc .gx-th img").count()); c.close()
    # ---- team app: sales, installer, factory
    for who in ["gsales", "ginst", "gfac"]:
        c = ctxn(); pg = start(c, who, "dark" if who == "ginst" else "light"); boot(pg, ORIGIN + "index.html"); look(pg, who + "/home"); shot(pg, "ghar_" + who)
        for t in ["jobs", "att", "me"]: pg.evaluate("t=>{TTAB=t;render()}", t); settle(pg); look(pg, f"{who}/{t}")
        if who != "gfac":
            pg.evaluate("TTAB='home';JOPEN=todayList(session.slug)[0].id;render()"); settle(pg); look(pg, who + "/job"); print(who, "JOB BACK:", pg.evaluate("(()=>{GH.on.jb();return JOPEN===null})()"))
        c.close()
    # ---- who sees it: a new phone keeps the classic design until the owner opens the card; a missing design file never leaves a broken page
    os.environ["SV_UI"] = "auto"; gh = "document.documentElement.classList.contains('gh-on')"; roll = "ROLLOUT = \"all\"" in (HERE.parent / "tools" / "apply_ghar.py").read_text()
    c = ctxn(390, 844); pg = start(c, "gsales"); boot(pg, ORIGIN + "index.html"); a = [pg.evaluate(gh), pg.locator("#ghBack").count()]
    if a != [roll, 0]: bad.append(f"rollout: team phone {a}")
    c.close(); c = ctxn(390, 844); pg = start(c, "owner"); boot(pg, ORIGIN + "index.html")
    if not roll:
        if pg.evaluate(gh) or not pg.locator("#ghBack img").count(): bad.append("rollout: owner card missing on the classic home")
        shot(pg, "ghar_invite"); pg.click("#ghBack"); boot(pg, on=True)
    print("ROLLOUT:", a, "OWNER OPENS:", pg.evaluate(gh))
    if not pg.evaluate(gh): bad.append("rollout: owner could not open the new design")
    pg.evaluate("localStorage.setItem('svUI','classic')"); pg.reload(); boot(pg); w = [pg.evaluate(gh), pg.locator("#ghBack").count()]
    pg.click("#ghBack"); boot(pg, on=True); print("CLASSIC AND BACK:", w, pg.evaluate(gh))
    if w != [False, 1] or not pg.evaluate(gh): bad.append(f"way back from classic: {w}")
    t = ""
    for _ in range(3):  # the page's own "connected" signal can arrive late on a slow machine and rightly clear the strip once
        pg.evaluate("GH.net(false)")
        try: pg.wait_for_function("()=>/Internet nahi hai/.test((document.querySelector('.gx-net')||{}).textContent||'')", timeout=20000); t = pg.evaluate("document.querySelector('.gx-net').textContent"); break
        except Exception: pass
    pg.evaluate("GH.net(true)")
    try: pg.wait_for_function("()=>!document.querySelector('.gx-net')", timeout=45000)
    except Exception: pass
    if "Internet nahi hai" not in t or pg.locator(".gx-net").count(): bad.append(f"offline strip: {t!r}")
    for f in ("ghar.css", "skin.css", "rang.css", "form.css", "ghar.js", "field.js", "form.js"):
        pg.evaluate("sessionStorage.removeItem('ghX')"); h = lambda r: r.abort(); pg.route(f"**/ghar/{f}*", h); pg.reload(); boot(pg)
        x = pg.evaluate("[document.documentElement.classList.contains('gh'),document.getElementById('view').innerText.length>200]"); pg.unroute(f"**/ghar/{f}*", h)
        if x != [False, True]: bad.append(f"{f} missing: {x}")
    print("FILE MISSING → CLASSIC: checked"); c.close()
    # a browser too old for this design keeps the classic one, complete
    c = ctxn(390, 844); c.add_init_script("CSS.supports=()=>false"); pg = start(c, "owner"); pg.evaluate("localStorage.setItem('svUI','ghar')"); boot(pg, ORIGIN + "index.html"); x = pg.evaluate("[document.documentElement.classList.contains('gh'),document.getElementById('view').innerText.length>200]"); print("OLD BROWSER → CLASSIC:", x)
    if x != [False, True]: bad.append(f"old browser: {x}")
    c.close()
    # ---- customer page (opened from the WhatsApp link, no login)
    now = int(datetime.datetime.now().timestamp() * 1000)
    for st, tr, live, want in [("confirmed", {"start": 0, "finish": 0, "stops": {}}, 0, "Your visit is confirmed"), ("way", {"start": 1, "finish": 0, "stops": {"s0": {"arr": now - 9e5, "dep": now - 3e5}}}, 1, "is on the way"), ("arrived", {"start": 1, "finish": 0, "stops": {"s0": {"arr": 1, "dep": 1}, "s1": {"arr": now}}}, 0, "has arrived"), ("done", {"start": 1, "finish": 0, "stops": {"s0": {"arr": 1, "dep": 1}, "s1": {"arr": 1, "dep": now}}}, 0, "How was your experience?")]:
        c = b.new_context(viewport={"width": 360, "height": 780}, is_mobile=True, has_touch=True); pg = mk(c); pg.goto(ORIGIN + "manifest.json"); S = json.loads(json.dumps(SEED))
        S["pub"] = {"s1": {"d": today, "e": "govind", "at": now, "me": {"id": "s1", "time": "11:00 AM", "ll": [28.497, 77.155], "name": "ANITA SHARMA", "addr": "B-4, VASANT KUNJ, New Delhi", "mob": "98xxxxx877", "ord": 1}, "others": [{"id": "s0", "ord": 0}], "tr": tr, "pay": {"col": 12500}}}
        S["live"] = {"govind": {"lat": 28.4942, "lng": 77.1432, "acc": 12, "at": now, "date": today}} if live else {}
        pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}", S); pg.goto(ORIGIN + f"t.html?e=govind&s=s1&d={today}"); pg.wait_for_timeout(1500); settle(pg, 700, 12000); tx = pg.inner_text("#box"); w = pg.evaluate("document.documentElement.scrollWidth-innerWidth")
        if want not in tx or w > 1 or "ANITA" in tx: bad.append(f"customer page {st}: wide {w}, text {tx[:90]!r}")
        if st == "done": pg.click("[data-st='5']"); pg.click("#rs"); pg.wait_for_timeout(900); rt = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")).get("ratings", {}).get("s1", {}); print("RATING SAVED:", rt.get("stars"), rt.get("exec")); rt.get("stars") == 5 or bad.append("customer page: rating not saved")
        c.close()
    b.close()
errs = [e[:260] for e in errors if "404" not in e and "vibrate" not in e and "Failed to load" not in e and "ERR_" not in e][:8]
print("SCREENS:", seen, "| PROBLEMS:", len(bad)); [print("  -", x) for x in bad[:20]]; print("ERRORS:", errs)
print("GHAR OK" if not bad and not errs else "GHAR FAIL")
