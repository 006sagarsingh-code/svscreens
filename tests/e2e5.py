import json, pathlib, sys, time, os
from playwright.sync_api import sync_playwright
WEB = pathlib.Path(os.environ.get("SV_WEB","/home/claude/svscreens/web")); LIB = pathlib.Path(os.environ.get("SV_LIB","/home/claude/testlibs")); NM = LIB / "node_modules"; FIX = pathlib.Path(os.environ.get("SV_FIX","/home/claude/shots"))
OUT = pathlib.Path(os.environ.get("SV_OUT","/home/claude/shots")); OUT.mkdir(exist_ok=True, parents=True)
ORIGIN = "http://sv.test/"
CDN = {"firebase-app-compat": LIB / "fakefb.js", "firebase-auth-compat": None, "firebase-database-compat": None,
       "pdf-lib": NM / "pdf-lib/dist/pdf-lib.min.js", "fontkit": NM / "@pdf-lib/fontkit/dist/fontkit.umd.min.js",
       "jspdf": NM / "jspdf/dist/jspdf.umd.min.js", "qrcode": NM / "qrcode-generator/qrcode.js", "jsqr": NM / "jsqr/dist/jsQR.js"}
def enc(d): return {"j": json.dumps(d), "m": d.get("month"), "t": 1}
today = time.strftime("%Y-%m-%d")
J1 = {"kind": "order", "status": "done", "customer": "Rohan Mehta", "phone": "+91-98111 22233", "address": "C-12, Sector 45, Gurugram", "product": "Pleated Mesh Door", "details": "PPF+ PET mesh",
      "dueDate": today, "doneAt": today, "orderDate": today, "createdAt": today + "T10:00:00", "source": "Direct", "account": "SV Screens (Direct)", "team": 0, "ordNo": 7, "ordFy": "2026-27", "installers": ["Kuldeep"]}
J2 = {**J1, "customer": "Dealer Customer", "phone": "+91-90000 11111", "source": "Dealer", "dealer": "Aerova", "account": "Aerova", "ordNo": 8}
RC1 = {"type": "order", "jobId": "J1", "os": 1, "fyL": "2026-27", "no": "7", "date": today, "band": "PPF+ PET MESH 85 GSM  -  JINDAL ALUMINIUM SECTIONS",
       "rows": [{"d": "PLEATED MESH DOOR  -  SINGLE DOOR", "loc": "BALCONY", "col": "WHITE / BLACK", "w": "90", "h": "210", "q": "1", "r": "220"}], "totals": {"area": 21}, "updatedAt": today + "T10:00:00"}
E1 = {"type": "receipt", "kind": "advance", "amount": 1500000, "mode": "UPI", "jobId": "J1", "status": "active", "date": today, "month": today[:7], "createdAt": today + "T10:00:00"}
SEED = {"users": {"uK": {"name": "Kuldeep", "mob": "9876543210", "role": "install", "status": "active", "slug": "kuldeep", "email": "k@x.com"},
                  "uG": {"name": "Govind Choudhary", "mob": "9811100000", "role": "sales", "status": "active", "slug": "govind", "email": "g@x.com"}},
        "config": {"app": {"roster": {"kuldeep": {"name": "Team Kuldeep", "kind": "install", "since": today}, "govind": {"name": "Govind", "kind": "sales", "since": today}}, "phones": {"owner": "7678616311"}}},
        "lk": {"jobs": {"J1": enc(J1), "J2": enc(J2)}, "receipts": {"R1": enc(RC1)}, "entries": {"E1": enc(E1)},
               "config": {"security": enc({"h": "TESTPIN"}), "install": enc({"teams": [{"name": "Team Kuldeep", "members": []}]}), "settings": enc({"startMonth": today[:7]}),
                          "receipts": enc({"next": 1600})}}}
USERS = {"owner": {"uid": "uO", "email": "006sagarsingh@gmail.com", "emailVerified": True},
         "kuldeep": {"uid": "uK", "email": "k@x.com", "emailVerified": True}, "govind": {"uid": "uG", "email": "g@x.com", "emailVerified": True}}
errors = []
def route(r):
    u = r.request.url
    for k, f in CDN.items():
        if k in u and ("gstatic" in u or "cdn" in u or "unpkg" in u):
            return r.fulfill(body=f.read_bytes() if f else b"", content_type="application/javascript")
    if "fonts.googleapis" in u or "fonts.gstatic" in u: return r.fulfill(body=b"", content_type="text/css")
    if "leaflet" in u: return r.fulfill(body=b"window.L={map:()=>({setView(){return this},on(){},remove(){}}),tileLayer:()=>({addTo(){}}),marker:()=>({addTo(){return this},bindPopup(){return this}}),circle:()=>({addTo(){return this}})}" if u.endswith(".js") else b"", content_type="application/javascript" if u.endswith(".js") else "text/css")
    if u.startswith(ORIGIN):
        p = u[len(ORIGIN):].split("#")[0].split("?")[0] or "index.html"
        if p.endswith("/"): p += "index.html"
        f = WEB / p
        if f.is_file():
            ct = "text/html" if p.endswith(".html") else "application/pdf" if p.endswith(".pdf") else "image/png" if p.endswith(".png") else "font/otf" if p.endswith(".otf") else "application/javascript" if p.endswith(".js") else "text/css" if p.endswith(".css") else "image/webp" if p.endswith(".webp") else "font/woff2" if p.endswith(".woff2") else "application/json"
            return r.fulfill(body=f.read_bytes(), content_type=ct)
        return r.fulfill(status=404, body=b"")
    return r.abort()
def mk(ctx):
    pg = ctx.new_page(); pg.route("**/*", route); pg.add_init_script("try{const u=JSON.parse(localStorage.getItem('__fakeuser')||'null');localStorage.setItem('svUI','%s'==='team'&&u&&!/^(uO|owner)$/.test(u.uid)?'ghar':'classic')}catch(e){}" % os.environ.get("SV_UI", ""))
    pg.on("pageerror", lambda e: errors.append(str(e)+" @ "+str(getattr(e,"stack",""))[:300]))
    pg.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
    return pg
def as_user(pg, who):
    pg.evaluate("u=>{localStorage.setItem('__fakeuser',JSON.stringify(u));sessionStorage.setItem('sv_pin_s','TESTPIN')}", USERS[who])
def shot(pg, n): pg.screenshot(path=str(OUT / f"{n}.png"), full_page=False)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, accept_downloads=True)
    pg = mk(ctx); pg.goto(ORIGIN + "manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}", SEED)
    # 1) owner opens Lekha -> mirror is written
    as_user(pg, "owner"); pg.goto(ORIGIN + "lekha/"); pg.wait_for_timeout(6000)
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    lkt = db.get("lkt", {}); print("mirror jobs:", list((lkt.get("jobs") or {}).keys()), "receipts:", list((lkt.get("receipts") or {}).keys()))
    m1 = json.loads(lkt["jobs"]["J1"]["j"]); print("J1 mirror money:", m1["_m"], "bill:", m1["bill"], "team:", m1["_tn"])
    assert "J2" not in lkt["jobs"], "dealer job leaked"
    assert "entries" not in lkt and "amount" not in json.dumps(lkt["receipts"]), "ledger leaked"
    # 2) installer: field app -> warranty
    as_user(pg, "kuldeep"); pg.evaluate("localStorage.setItem('svs-perm-ok','1')")
    pg.goto(ORIGIN + "lekha/team.html#wc"); pg.wait_for_timeout(2500); shot(pg, "01_install_list")
    print("installer page text:", pg.inner_text("main")[:400].replace("\n", " | "))
    assert "Dealer Customer" not in pg.inner_text("main")
    pg.click("[data-tmwc='J1']"); pg.wait_for_timeout(1200); shot(pg, "02_wc_sheet")
    pg.click("#wcPv"); pg.wait_for_selector("#wcPrev img", timeout=60000); pg.wait_for_timeout(800)
    pg.locator("#wcPrev img").first.scroll_into_view_if_needed(); shot(pg, "03_wc_preview")
    with pg.expect_download(timeout=60000) as dl:
        pg.click("#wcDl")
    d = dl.value; d.save_as(str(OUT / "warranty.pdf")); pg.wait_for_timeout(1500)
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); print("team wc record:", list(db["lkt"].get("wc", {}).keys()))
    # 3) sales: quotation -> number + PDF right away
    as_user(pg, "govind")
    pg.evaluate("sessionStorage.setItem('svs-tpref',JSON.stringify({mode:'q',name:'Anita Sharma',mob:'9899988877',addr:'B-4, Vasant Kunj, New Delhi',stop:'s1'}))")
    pg.goto(ORIGIN + "lekha/team.html#q"); pg.reload(); pg.wait_for_timeout(2500)
    # the new design asks in steps ("Aage"), the classic page shows everything at once
    nx = lambda: (pg.click("[data-qx]"), pg.wait_for_timeout(500)) if pg.locator("[data-qx]").count() else None
    save = lambda: nx() if pg.locator("[data-qx]").count() else pg.click("[data-tmqsave]")
    def piece(i, w, h, loc, op):
        pg.fill(f"[data-tmr='{i}|uw']", w); pg.fill(f"[data-tmr='{i}|uh']", h); pg.select_option(f"[data-tmr='{i}|locsel']", loc); pg.wait_for_timeout(200); pg.select_option(f"[data-tmr='{i}|op']", op); pg.wait_for_timeout(200)
    nx(); piece(0, "36", "84", "BALCONY", "LR"); pg.click("[data-tmqadd]"); pg.wait_for_timeout(400); piece(1, "20", "30", "KITCHEN", "RL"); nx()
    pg.fill("[data-tmq='visit']", "249"); pg.wait_for_timeout(300)
    save(); pg.wait_for_timeout(1500); shot(pg, "10_q_saved"); pg.evaluate("(document.querySelector('#sheetRoot [data-close]')||{click(){}}).click()"); pg.wait_for_timeout(300)
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); q = db["lkt"]["qreq"]["uG"]; qid = list(q)[0]; print("saved:", q[qid]["status"], q[qid]["no"], "qseq:", db["lkt"].get("qseq"))
    with pg.expect_download(timeout=60000) as dl:
        pg.click(f"[data-tmqpdf='{qid}']")
    dl.value.save_as(str(OUT / "quotation_now.pdf")); print("PDF ok right after save")
    # second quotation gets next number
    pg.click("[data-tmqnew]"); pg.fill("[data-tmq='customer']","Second Cust"); pg.fill("[data-tmq='phone']","9811111111"); pg.fill("[data-tmq='area']","SAKET"); pg.wait_for_timeout(200); nx(); piece(0, "30", "60", "WINDOW", "LR"); nx(); save(); pg.wait_for_timeout(1200); pg.evaluate("(document.querySelector('#sheetRoot [data-close]')||{click(){}}).click()"); pg.wait_for_timeout(300)
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); print("numbers:", sorted(x["no"] for x in db["lkt"]["qreq"]["uG"].values()))
    # order final
    pg.click(f"[data-tmqfin='{qid}']"); pg.wait_for_timeout(600); pg.fill("#tfA","3000"); pg.click("#tfGo"); pg.wait_for_timeout(1200); shot(pg, "11_q_final")
    # 4) installer adds kharcha with photo
    as_user(pg, "kuldeep"); pg.evaluate("sessionStorage.setItem('svs-tpref',JSON.stringify({mode:'exp',name:'Rohan Mehta',mob:'+91-98111 22233',stop:'s2'}))")
    pg.goto(ORIGIN + "lekha/team.html#exp"); pg.reload(); pg.wait_for_timeout(2500)
    pg.click("[data-tmxc='Silicone']"); pg.fill("[data-tmx='amount']","180"); pg.fill("[data-tmx='note']","2 silicone")
    pg.set_input_files("[data-tmxph='bill']", str(OUT/"01_install_list.png")); pg.wait_for_timeout(800); shot(pg, "12_exp_form")
    pg.click("[data-tmxsave]"); pg.wait_for_timeout(1200); shot(pg, "13_exp_list")
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); ex=db["lkt"]["exp"]["uK"]; print("exp:", [(x["cat"],x["amount"],x["site"]) for x in ex.values()], "photos:", list(db["lkt"].get("expPhoto",{}).keys()))
    # 4b) installer payments
    pg.click("[data-tmtab='pay']"); pg.wait_for_timeout(500)
    pg.click("[data-tmpay='J1']"); pg.wait_for_timeout(500); pg.fill("#tpA","5000")
    with pg.expect_download(timeout=60000) as dl:
        pg.click("#tpGo")
    dl.value.save_as(str(OUT/"pay_receipt.pdf")); print("RECEIPT PDF saved"); pg.wait_for_timeout(1000)
    pg.click("[data-tmpay='J1']"); pg.wait_for_timeout(500); pg.fill("#tpA","2000"); pg.click("[data-tpm='upi:Vikas']"); pg.fill("#tpR","4821"); pg.click("#tpOnly"); pg.wait_for_timeout(1000)
    pg.click("[data-tmnop='J1']"); pg.wait_for_timeout(500); pg.click("[data-tnr='Will pay later']"); pg.fill("#tnA","1500"); pg.click("#tnGo"); pg.wait_for_timeout(1000)
    shot(pg,"20_pay_list"); print("cash card:", pg.inner_text(".tmcash").replace("\n"," | "))
    pg.click("[data-tmsub]"); pg.wait_for_timeout(500); pg.fill("#tsA","3000"); pg.click("#tsGo"); pg.wait_for_timeout(1000)
    print("cash after handover:", pg.inner_text(".tmcash").replace("\n"," | ")); shot(pg,"21_pay_after")
    # 5) owner night approvals
    as_user(pg, "owner"); pg.goto(ORIGIN + "lekha/#qappr"); pg.reload(); pg.wait_for_timeout(7000); shot(pg,"22_owner_all")
    print("approvals:", pg.inner_text("#sheetRoot")[:900].replace("\n"," | "))
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); print("party follow-up:", [json.loads(v["j"]).get("promiseDate") for v in (db["lk"].get("parties") or {}).values()])
    for kind in ["pay","pay","sub"]:
        pg.goto(ORIGIN + "lekha/#qappr"); pg.reload(); pg.wait_for_timeout(6500)
        pg.click(f"[data-lka^='{kind}']"); pg.wait_for_timeout(1500); shot(pg,f"23_owner_{kind}")
        pg.click("#eSave"); pg.wait_for_timeout(2500)
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    ents=[json.loads(v["j"]) for v in db["lk"]["entries"].values()]
    print("lekha entries:", [(e.get("type"),e.get("kind"),e.get("amount"),e.get("mode"),e.get("holder"),e.get("fromH"),e.get("toH")) for e in ents])
    print("holders:", json.loads(db["lk"]["config"]["settings"]["j"]).get("holders"))
    print("pay after:", [(x.get("kind"),x["status"]) for x in db["lkt"]["pay"]["uK"].values()], "csub:", [x["status"] for x in db["lkt"]["csub"]["uK"].values()])
    as_user(pg, "kuldeep"); pg.goto(ORIGIN + "lekha/team.html#pay"); pg.reload(); pg.wait_for_timeout(2500); shot(pg,"24_inst_after"); print("cash final:", pg.inner_text(".tmcash").replace("\n"," | "))
    as_user(pg,"owner"); pg.goto(ORIGIN+"lekha/#report"); pg.reload(); pg.wait_for_timeout(9000); shot(pg,"31_report"); print("REPORT:", pg.inner_text("#sheetRoot")[:700].replace("\n"," | "))
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); print("WA flags:", [(x.get("amount"),x.get("wa")) for x in db["lkt"]["pay"]["uK"].values()])
    pg.goto(ORIGIN+"lekha/#vihaan"); pg.reload(); pg.wait_for_timeout(8000); shot(pg,"30_vihaan")
    pg.click("[data-vhx='bank']"); pg.wait_for_timeout(800); pg.click("[data-vbh='Vikas']"); pg.wait_for_timeout(300)
    import tempfile,datetime as _dt;_d=_dt.date.today().strftime("%d/%m/%Y");_st=os.path.join(tempfile.gettempdir(),"stmt_today.csv");open(_st,"w").write(open(str(FIX/"stmt.csv")).read().replace("09/12/2026",_d)) ; pg.set_input_files("#vbF", _st); pg.wait_for_timeout(2500); shot(pg,"32_bank"); print("BANK:", pg.inner_text("#vbOut")[:600].replace("\n"," | "))
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); print("bankOk:", [json.loads(v["j"]).get("bankOk") is not None for v in db["lk"]["entries"].values() if json.loads(v["j"]).get("holder")=="Vikas"])
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('__fakedb'));delete d.lkt.config.sync;localStorage.setItem('__fakedb',JSON.stringify(d))}")
    pg.evaluate("localStorage.setItem('sv_me',JSON.stringify('Sagar'))"); pg.goto(ORIGIN+"lekha/#scan"); pg.reload(); pg.wait_for_timeout(7000); print("SHEET@SCAN:", pg.inner_text("#sheetRoot")[:120].replace("\n"," / "))
    pg.set_input_files("#spF", str(FIX/"upi_qr.png")); pg.wait_for_timeout(2500); shot(pg,"40_scan_form"); print("SCAN:", pg.inner_text("#sheetRoot")[:300].replace("\n"," | "))
    pg.goto(ORIGIN+"index.html"); pg.wait_for_timeout(16000); db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); print("SYNC via app:", db["lkt"]["config"].get("sync")); shot(pg,"33_owner_home")

    pg.mouse.wheel(0,1500); pg.wait_for_timeout(500)
    b.close()
print("ERRORS:", [e for e in errors if "favicon" not in e][:20])
