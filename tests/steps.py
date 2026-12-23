"""Long forms in short steps (web/ghar/steps.js): the same typing in the classic one-page form and in the new steps saves exactly the same order and
quotation; a missing field is shown on its own step; a form left halfway is offered again; the back button goes one step back."""
import os, sys, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
bad = []
def check(n, ok, more=""): print(n + ":", bool(ok), str(more)[:300]); (None if ok else bad.append(n))
def db(pg): return json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
def dec(d): return json.loads(d["j"])
VOL = ("createdAt", "byId", "at", "saleId", "jobId", "history", "at0", "sig", "updatedAt", "by")
def norm(d):
    if isinstance(d, dict): return {k: norm(v) for k, v in sorted(d.items()) if k not in VOL}
    return [norm(x) for x in d] if isinstance(d, list) else d
def order(pg, new):
    """one order: customer, phone, address, dealer no, details, one more material, date +7, 32,000 with 10,000 advance"""
    ids = set(db(pg)["lk"]["jobs"]); ent = set(db(pg)["lk"].get("entries", {}))
    pg.evaluate("()=>{const b=document.createElement('button');b.dataset.newjob='order';document.body.append(b)}")
    pg.evaluate("window.LKX.openJobForm('order')"); pg.wait_for_timeout(900)
    nx = (lambda: (pg.click("[data-wzx]"), pg.wait_for_timeout(450))) if new else (lambda: None)
    if new:
        nx(); check("NAME FIRST", pg.evaluate("GH.steps.S.n===0&&document.querySelector('.gx-need #j_customer')!==null"))
    pg.fill("#j_customer", "Vikram Sethi"); pg.fill("#j_phone", "9800011122"); pg.fill("#j_address", "B-14, Greater Kailash 1"); nx()
    pg.fill("#j_details", "2 door, 120x210 cm, black"); pg.click('[data-jmat="Handle / lock"]'); pg.wait_for_timeout(300); nx()
    if new:
        nx(); check("DATE FIRST", pg.evaluate("GH.steps.S.n===2"))
    pg.locator("[data-jdue]").nth(2).click(); pg.wait_for_timeout(400); nx()
    pg.fill("#j_value", "32000"); pg.fill("#j_advance", "10000"); pg.wait_for_timeout(700)
    if new: shot(pg, "steps_money"); pg.keyboard.press("Escape") if False else None
    pg.click("#jSave"); pg.wait_for_timeout(1800); d = db(pg)["lk"]
    j = [dec(v) for k, v in d["jobs"].items() if k not in ids]; e = sorted([norm(dec(v)) for k, v in d["entries"].items() if k not in ent], key=lambda x: x.get("type", ""))
    return [norm(x) for x in j], e
def quote(pg, new, fr=None):
    n0 = set((db(pg)["lkt"].get("qreq") or {}).get("uG", {}))
    pg.click("[data-tmqnew]"); pg.wait_for_timeout(700)
    nx = (lambda: (pg.click("[data-qx]"), pg.wait_for_timeout(500))) if new else (lambda: None)
    if new: nx(); check("QUOTE NAME FIRST", pg.evaluate("GH.steps.Z.n===0"))
    pg.fill("[data-tmq='customer']", "Anita Sharma"); pg.fill("[data-tmq='phone']", "9899988877"); pg.fill("[data-tmq='hno']", "B-4"); pg.fill("[data-tmq='area']", "SAKET"); pg.wait_for_timeout(300); nx()
    for i, (w, h, loc, op) in enumerate([("36", "84", "BALCONY", "LR"), ("48", "84", "KITCHEN", "C"), ("20", "30", "BATHROOM WINDOW", "RL")]):
        if i: pg.click("[data-tmqadd]"); pg.wait_for_timeout(700)
        pg.fill(f"[data-tmr='{i}|uw']", w); pg.fill(f"[data-tmr='{i}|uh']", h); pg.select_option(f"[data-tmr='{i}|locsel']", loc); pg.wait_for_timeout(250)
        if new and i == 1: pg.click("[data-qx]"); pg.wait_for_timeout(500); check("PIECE GAP SHOWN", pg.evaluate("GH.steps.Z.n===1&&GH.steps.Z.o===1&&document.querySelector('.gx-need')!==null"))
        pg.select_option(f"[data-tmr='{i}|op']", op); pg.wait_for_timeout(250)
    if new:
        check("DONE PIECES FOLD", pg.evaluate("[...document.querySelectorAll('.tmpc')].map(c=>c.classList.contains('gx-shut'))") == [True, True, False], pg.inner_text(".tmpc >> nth=0").replace("\n", " | "))
        a = pg.inner_text(".gx-qb .t b"); b_ = pg.evaluate("document.querySelector('#tmsum .tmtot b').textContent"); check("BAR = TOTAL", a == b_, [a, b_])
        pg.click("[data-pc='0']"); pg.wait_for_timeout(300); check("PIECE OPENS", pg.evaluate("GH.steps.Z.o===0")); shot(pg, "steps_quote")
    nx(); pg.click("[data-tmch='inst|rule']"); pg.wait_for_timeout(300); pg.fill("[data-tmq='visit']", "249"); pg.wait_for_timeout(300)
    if new: shot(pg, "steps_total"); check("BAR AFTER CHARGES", pg.inner_text(".gx-qb .t b") == pg.evaluate("document.querySelector('#tmsum .tmtot b').textContent"), pg.inner_text(".gx-qb .t b")); pg.click("[data-qx]")
    else: pg.click("[data-tmqsave]")
    pg.wait_for_timeout(1800); check("NEXT STEPS SHOWN", pg.locator("[data-tdn='pdf']").count() == 1); pg.evaluate("(document.querySelector('#sheetRoot [data-close]')||{click(){}}).click()"); pg.wait_for_timeout(400)
    q = db(pg)["lkt"]["qreq"]["uG"]; R = [v for k, v in q.items() if k not in n0]
    for r in R: r.pop("n", None); r.pop("no", None); r["d"].pop("no", None)
    return [norm(r) for r in R]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); O, K = {}, {}
    for ui in ("classic", "ghar"):
        os.environ["SV_UI"] = ui; new = ui == "ghar"
        ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, timezone_id="Asia/Kolkata"); pg = mk(ctx); pg.goto(ORIGIN + "manifest.json")
        pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", SEED)
        pg.evaluate("u=>localStorage.setItem('svUI',u)", ui); as_user(pg, "owner"); pg.goto(ORIGIN + "lekha/index.html"); pg.wait_for_function("window.LKX&&LKX.jobsReady&&LKX.jobs.size>1", timeout=60000); pg.wait_for_timeout(2500)
        O[ui] = order(pg, new)
        if new:
            check("SAVED FORM CLOSED", pg.evaluate("!document.querySelector('#sheetRoot .sheet')&&!sessionStorage.getItem('gxOrd')"))
            # left halfway: offered next time, and everything typed is back
            pg.evaluate("LKX.openJobForm('order')"); pg.wait_for_timeout(700); pg.fill("#j_customer", "Adhoora Kumar"); pg.fill("#j_phone", "9811100009"); pg.click("[data-wzx]"); pg.wait_for_timeout(400); pg.fill("#j_details", "ek khidki"); pg.wait_for_timeout(200)
            check("BACK = ONE STEP", pg.evaluate("GHL.back()&&GH.steps.S.n===0")); pg.evaluate("GHL.back()"); pg.wait_for_timeout(500); check("THEN IT CLOSES", pg.evaluate("!document.querySelector('#sheetRoot .sheet')"))
            pg.evaluate("LKX.openJobForm('order')"); pg.wait_for_timeout(700); check("OFFERED AGAIN", pg.locator(".gx-kept").count() == 1, pg.inner_text(".gx-kept").replace("\n", " | ")); shot(pg, "steps_kept")
            pg.click("[data-kept='1']"); pg.wait_for_timeout(600); check("TYPED IS BACK", pg.input_value("#j_customer") == "Adhoora Kumar" and pg.input_value("#j_phone").endswith("00009") and pg.evaluate("document.getElementById('j_details').value") == "ek khidki", [pg.input_value("#j_customer"), pg.input_value("#j_phone")])
            pg.evaluate("LKX.closeSheet()"); pg.wait_for_timeout(300)
            # an existing order: every step is one tap away and Save is always there
            jid = [k for k, v in db(pg)["lk"]["jobs"].items() if dec(v)["customer"] == "Vikram Sethi"][0]; pg.evaluate("i=>LKX.openJobForm('order',LKX.jobs.get(i))", jid); pg.wait_for_timeout(700)
            check("EDIT: SAVE ALWAYS", pg.locator("#jSave").is_visible() and pg.locator(".gx-wzf").count() == 0); pg.click("[data-wzp='3']"); pg.wait_for_timeout(400); pg.fill("#j_value", "33000"); pg.click("[data-wzp='0']"); pg.wait_for_timeout(400); pg.fill("#j_address", "B-15, Greater Kailash 1"); pg.click("#jSave"); pg.wait_for_timeout(1500)
            J = dec(db(pg)["lk"]["jobs"][jid]); check("EDIT SAVED", J["value"] == 3300000 and J["address"].startswith("B-15"), [J["value"], J["address"]])
            pg.evaluate("LKX.openJobForm('complaint')"); pg.wait_for_timeout(800); pg.fill("#j_customer", "Neha Gupta"); pg.click("[data-wzx]"); pg.wait_for_timeout(400); pg.click("[data-wzx]"); pg.wait_for_timeout(300); check("COMPLAINT: PROBLEM FIRST", pg.evaluate("GH.steps.S.n===1")); pg.locator("[data-jset='issue']").first.click(); pg.wait_for_timeout(300); pg.click("[data-wzx]"); pg.wait_for_timeout(400)
            n = len(db(pg)["lk"]["jobs"]); pg.click("#jSave"); pg.wait_for_timeout(1500); check("COMPLAINT SAVED", len(db(pg)["lk"]["jobs"]) == n + 1)
        as_user(pg, "govind"); pg.goto(ORIGIN + "lekha/team.html#q"); pg.wait_for_selector("[data-tmqnew]", timeout=60000); pg.wait_for_timeout(2500); K[ui] = quote(pg, new)
        if new:
            check("QUOTE FORM CLOSED", pg.locator(".gx-qb").count() == 0 and not pg.evaluate("sessionStorage.getItem('gxQt')"))
            pg.click("[data-tmqnew]"); pg.wait_for_timeout(600); pg.fill("[data-tmq='customer']", "Beech Me"); pg.fill("[data-tmr='0|uw']", "40", force=True) if False else None; pg.evaluate("GH.on.tb()"); pg.wait_for_timeout(600); check("QUOTE OFFERED AGAIN", pg.locator(".gx-kept").count() == 1); pg.click("[data-keptq='1']"); pg.wait_for_timeout(700); check("QUOTE IS BACK", pg.input_value("[data-tmq='customer']").lower() == "beech me")
        ctx.close()
    check("ORDER SAME", O["classic"] == O["ghar"] and len(O["ghar"][0]) == 1 and len(O["ghar"][1]) >= 2, [len(O["ghar"][0]), len(O["ghar"][1])])
    if O["classic"] != O["ghar"]: print("  classic", json.dumps(O["classic"])[:1500]); print("  new    ", json.dumps(O["ghar"])[:1500])
    check("QUOTE SAME", K["classic"] == K["ghar"] and len(K["ghar"]) == 1, len(K["ghar"]))
    if K["classic"] != K["ghar"]: print("  classic", json.dumps(K["classic"])[:1800]); print("  new    ", json.dumps(K["ghar"])[:1800])
    b.close()
E_ = [e for e in errors if "404" not in e and "Failed to load" not in e and "ERR_" not in e and "postalpincode" not in e]
print("ERRORS:", E_[:6]); print("STEPS OK" if not bad and not E_ else "STEPS FAIL " + str(bad))
