import json, pathlib, sys, time, os
from playwright.sync_api import sync_playwright
WEB = pathlib.Path(os.environ.get("SV_WEB","/home/claude/svscreens/web")); LIB = pathlib.Path(os.environ.get("SV_LIB","/home/claude/testlibs")); NM = LIB / "node_modules"; FIX = pathlib.Path(os.environ.get("SV_FIX","/home/claude/shots"))
OUT = pathlib.Path(os.environ.get("SV_OUT","/home/claude/shots")); OUT.mkdir(exist_ok=True, parents=True)
ORIGIN = "http://sv.test/"
CDN = {"firebase-app-compat": LIB / "fakefb.js", "firebase-auth-compat": None, "firebase-database-compat": None,
       "pdf-lib": NM / "pdf-lib/dist/pdf-lib.min.js", "fontkit": NM / "@pdf-lib/fontkit/dist/fontkit.umd.min.js",
       "jspdf": NM / "jspdf/dist/jspdf.umd.min.js", "qrcode": NM / "qrcode-generator/qrcode.js"}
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
               "config": {"security": enc({"h": "TESTPIN"}), "install": enc({"teams": [{"name": "Team Kuldeep", "members": []}]}), "settings": enc({"startMonth": "2026-01"}),
                          "receipts": enc({"next": 1600})}}}
SEED["config"]["app"]["simple"]=False  # old job-flow tests run with full team app; simple.py turns it on
USERS = {"owner": {"uid": "uO", "email": "006sagarsingh@gmail.com", "emailVerified": True},
         "kuldeep": {"uid": "uK", "email": "k@x.com", "emailVerified": True}, "govind": {"uid": "uG", "email": "g@x.com", "emailVerified": True}}
errors = []
def route(r):
    u = r.request.url
    for k, f in CDN.items():
        if k in u and ("gstatic" in u or "cdn" in u or "unpkg" in u):
            return r.fulfill(body=f.read_bytes() if f else b"", content_type="application/javascript")
    if "fonts.googleapis" in u or "fonts.gstatic" in u: return r.fulfill(body=b"", content_type="text/css")
    if "leaflet" in u and (NM/"leaflet/dist/leaflet.js").exists() and (os.environ.get("SV_LEAFLET") == "real" or "t.html" in (r.request.frame.url if r.request.frame else "")): return r.fulfill(body=(NM/"leaflet/dist"/("leaflet.js" if u.endswith(".js") else "leaflet.css")).read_bytes(), content_type="application/javascript" if u.endswith(".js") else "text/css")
    if "tile.openstreetmap" in u: return r.fulfill(status=204, body=b"")
    if "leaflet" in u: return r.fulfill(body=b"(function(){const ly=()=>({addTo(){return this},bindPopup(){return this},bindTooltip(){return this},setLatLng(){return this},setIcon(){return this},setRadius(){return this},setLatLngs(){return this},setStyle(){return this},on(){return this},remove(){return this}});window.L={map:()=>({setView(){return this},on(){return this},remove(){},fitBounds(){return this},removeLayer(){return this},addLayer(){return this},invalidateSize(){return this}}),tileLayer:()=>ly(),marker:()=>ly(),circle:()=>ly(),circleMarker:()=>ly(),polyline:()=>ly(),layerGroup:()=>ly(),divIcon:o=>o,latLngBounds:()=>({extend(){return this},isValid(){return true}})}})()" if u.endswith(".js") else b"", content_type="application/javascript" if u.endswith(".js") else "text/css")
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
    pg = ctx.new_page(); pg.route("**/*", route)
    # these tests check the engine through the classic screens; tests/ghar.py checks the new design
    ui = os.environ.get("SV_UI", "classic")  # old tests check the engine through the classic screens; tests/ghar.py uses "ghar"; "auto" = what a new phone gets
    if ui == "classic": pg.add_init_script("try{localStorage.setItem('svUI','classic')}catch(e){}")
    elif ui == "ghar": pg.add_init_script("try{localStorage.getItem('svUI')||localStorage.setItem('svUI','ghar')}catch(e){}")
    # "team" = the whole team works in the new design, the owner's own screens of these older tests stay classic (what they read is on the classic screens)
    elif ui == "team": pg.add_init_script("try{const u=JSON.parse(localStorage.getItem('__fakeuser')||'null');localStorage.setItem('svUI',u&&/^(uO|owner)$/.test(u.uid)?'classic':'ghar')}catch(e){}")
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
    # 3) sales: quotation
    as_user(pg, "govind")
    pg.evaluate("localStorage.setItem('svs-tpref', '')")
    pg.evaluate("sessionStorage.setItem('svs-tpref',JSON.stringify({mode:'q',name:'Anita Sharma',mob:'9899988877',addr:'B-4, Vasant Kunj, New Delhi',stop:'s1'}))")
    pg.goto(ORIGIN + "lekha/team.html#q"); pg.reload(); pg.wait_for_timeout(2500); shot(pg, "04_q_form")
    pg.fill("[data-tmr='0|uw']", "36"); pg.fill("[data-tmr='0|uh']", "84")
    pg.select_option("[data-tmr='0|locsel']", "BALCONY"); pg.click("[data-tmqadd]"); pg.fill("[data-tmr='1|uw']", "20"); pg.fill("[data-tmr='1|uh']", "30"); pg.select_option("[data-tmr='1|locsel']", "KITCHEN")
    pg.fill("[data-tmq='visit']", "249"); pg.wait_for_timeout(300)
    print("calc:", pg.inner_text("#tmc0"), "||", pg.inner_text("#tmc1")); print("sum:", pg.inner_text("#tmsum").replace("\n", " | "))
    pg.locator("#tmsum").scroll_into_view_if_needed(); shot(pg, "05_q_sum")
    pg.click("[data-tmqsave]"); pg.wait_for_timeout(1200); shot(pg, "06_q_pending"); pg.evaluate("(document.querySelector('#sheetRoot [data-close]')||{click(){}}).click()"); pg.wait_for_timeout(300)
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); q = db["lkt"]["qreq"]["uG"]; qid = list(q)[0]; print("qreq:", q[qid]["status"], q[qid]["d"]["rows"])
    # 4) owner approves in Lekha
    as_user(pg, "owner"); pg.goto(ORIGIN + "lekha/#qappr"); pg.reload(); pg.wait_for_timeout(6000); shot(pg, "07_owner_list")
    pg.click("[data-lkqok]"); pg.wait_for_timeout(1500); shot(pg, "08_owner_receipt")
    pg.click("#rcSave"); pg.wait_for_timeout(3000)
    db = json.loads(pg.evaluate("localStorage.getItem('__fakedb')")); qq = db["lkt"]["qreq"]["uG"][qid]; print("after approve:", qq["status"], qq.get("no"))
    print("owner applied wc:", json.loads(db["lk"]["jobs"]["J1"]["j"]).get("wc", {}).get("no"), "| lkt/wc left:", list(db["lkt"].get("wc", {}).keys()))
    # 5) sales downloads PDF
    as_user(pg, "govind"); pg.evaluate("sessionStorage.removeItem('svs-tpref')"); pg.goto(ORIGIN + "lekha/team.html#q"); pg.reload(); pg.wait_for_timeout(2500); shot(pg, "09_q_approved")
    with pg.expect_download(timeout=60000) as dl:
        pg.click("[data-tmqpdf]")
    dl.value.save_as(str(OUT / "quotation.pdf"))
    # 6) field app pages (team home)
    b.close()
print("ERRORS:", [e for e in errors if "favicon" not in e][:20])
