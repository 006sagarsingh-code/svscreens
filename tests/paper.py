"""Receipt / quotation form of Lekha in the new design: four parts, one line per finished piece. Everything typed must be saved exactly as in the classic form,
no field of the app may get lost, and what is not certain is shown on the very box it belongs to."""
import sys, os, json, time, pathlib
HERE = pathlib.Path(__file__).resolve().parent
exec(open(HERE / "e2e.py").read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
bad = []
def ck(name, ok, info=""):
    print(("ok   " if ok else "FAIL ") + name, info if not ok else "")
    if not ok: bad.append(name)
S = json.loads(json.dumps(SEED))
B = "DUET SYSTEM  -  HONEYCOMB FABRIC + PLEATED MESH"
S["lk"]["jobs"]["K1"] = enc({**J1, "status": "open", "stage": "prod", "customer": "MR. DUET", "details": "Duet system", "product": "Duet System", "dueDate": today, "value": 3000000, "ordNo": 21, "items": []})
S["lk"]["receipts"]["KR1"] = enc({"type": "order", "jobId": "K1", "os": 1, "fyL": "2026-27", "no": "21", "date": today, "customer": "MR. DUET", "phone": "+91-98100 22233", "addr": "B-7, GREEN PARK, NEW DELHI", "band": B, "inst": "FREE", "trans": "FREE", "disc": "", "recv": "",
    "rows": [{"d": "DUET SYSTEM DOOR", "mt": "poly", "loc": "BALCONY", "col": "BROWN / GREY / BROWN", "w": "154", "h": "306.5", "q": "1", "r": "500"}, {"d": "PLEATED MESH DOOR - SINGLE DOOR", "loc": "KITCHEN", "col": "NOT CONFIRMED / BLACK", "w": "90", "h": "210", "q": "1", "r": "220"}, {"d": 'SUBFRAME 1.00" X 1.00"', "u": "RFT", "acc": 1, "col": "WHITE", "q": "14", "r": "45", "w": "", "h": ""}], "totals": {}, "updatedAt": today + "T10:00:00", "createdAt": today + "T10:00:00"})
def rec(pg, rid): return json.loads(json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))["lk"]["receipts"][rid]["j"])
def clean(d): return {k: v for k, v in d.items() if k not in ("updatedAt", "createdAt", "byId", "prodSnap")}
def work(pg, new):
    go = (lambda n: (pg.click(f"[data-wzp='{n}']"), pg.wait_for_timeout(300))) if new else (lambda n: None)
    pg.evaluate("LKX.openRc(LKX.rcRecs.get('KR1'))"); pg.wait_for_timeout(900)
    if new:
        n = pg.evaluate("[...document.querySelectorAll('#sheetRoot [data-rr]')].map(e=>e.dataset.rr).sort().join(',')"); ck("opens on the pieces", pg.evaluate("GH.steps.P.on&&GH.steps.P.n===1&&document.querySelectorAll('.rcrow.gx-shut').length===3")); F["rr"] = n
        ck("every doubt stands on its piece", pg.evaluate("[...document.querySelectorAll('#rcRows .gx-pcs em')].map(e=>e.textContent)") == ["Single ya double?", "Colour pakka nahi"], pg.evaluate("[...document.querySelectorAll('#rcRows .gx-pcs em')].map(e=>e.textContent)"))
        pg.click("[data-rp='0']"); pg.wait_for_timeout(250); ck("and on its box", pg.evaluate("[...document.querySelectorAll('.rcrow:not(.gx-shut) .gx-rl.ask')].map(e=>e.dataset.k)") == ["op"] and "single hai ya double" in pg.inner_text(".gx-ra"), pg.inner_text(".gx-ra"))
        ck("only the boxes this product has", pg.evaluate("['p4s','p4m','cN'].every(k=>document.querySelector(`.rcrow:not(.gx-shut) [data-k=\"${k}\"]`).classList.contains('gx-hid'))&&!document.querySelector('.rcrow:not(.gx-shut) [data-k=\"cF\"]').classList.contains('gx-hid')")); shot(pg, "paper_naap")
    else: F["rr0"] = pg.evaluate("[...document.querySelectorAll('#sheetRoot [data-rr]')].map(e=>e.dataset.rr).sort().join(',')")
    pg.select_option("[data-rr='0|op']", "C"); pg.wait_for_timeout(250)
    if new: ck("chosen: the doubt is gone", pg.evaluate("document.querySelectorAll('#rcRows .gx-pcs em').length") == 1)
    pg.fill("[data-rr='0|nt']", "PIPE AAGE HAI")
    if new: pg.click("[data-rp='1']"); pg.wait_for_timeout(250)
    pg.fill("[data-rr='1|cP']", "WHITE"); pg.fill("[data-rr='1|w']", "91.5"); pg.press("[data-rr='1|w']", "Tab"); pg.wait_for_timeout(300)
    pg.click("[data-rcadd='size']"); pg.wait_for_timeout(600)
    if new: ck("a new piece opens by itself", pg.evaluate("GH.steps.P.o===3&&!document.querySelectorAll('#rcRows .rcrow')[3].classList.contains('gx-shut')"))
    pg.fill("[data-rr='3|d']", "PP / PET PLEATED MESH WINDOW"); pg.fill("[data-rr='3|loc']", "BATHROOM"); pg.fill("[data-rr='3|cP']", "WHITE"); pg.fill("[data-rr='3|cM']", "GREY"); pg.fill("[data-rr='3|w']", "60"); pg.fill("[data-rr='3|h']", "90"); pg.fill("[data-rr='3|r']", "220"); pg.press("[data-rr='3|r']", "Tab"); pg.wait_for_timeout(300)
    go(0); pg.fill("[data-rc='customer']", "MR. DUET KUMAR"); go(2); pg.click("[data-rcfree='inst']"); pg.wait_for_timeout(300); pg.fill("[data-rc='inst']", "700"); pg.fill("[data-rc='disc']", "500"); pg.fill("[data-rc='recv']", "5000"); pg.press("[data-rc='recv']", "Tab"); pg.wait_for_timeout(400)
    if new: a = pg.inner_text(".gx-par b"); b_ = pg.evaluate("LKX.fmt(LKX.rcCalc(LKX.rc).grand)"); ck("total in sight is the app's own", a == b_, [a, b_]); shot(pg, "paper_money")
    go(3); pg.click("[data-rcx='SILICONE' i]"); pg.wait_for_timeout(300)
    if new: shot(pg, "paper_pdf")
    pg.click("#rcSave"); pg.wait_for_timeout(1500); return clean(rec(pg, "KR1"))
F = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); R = {}
    for ui in ("classic", "ghar"):
        os.environ["SV_UI"] = ui; c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, timezone_id="Asia/Kolkata"); pg = mk(c); pg.goto(ORIGIN + "manifest.json")
        pg.evaluate("([s,u])=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'));localStorage.setItem('svUI',u)}", [S, ui])
        as_user(pg, "owner"); pg.goto(ORIGIN + "lekha/index.html"); pg.wait_for_function("window.LKX&&LKX.jobsReady&&LKX.jobs.size>1", timeout=60000); pg.wait_for_timeout(2500)
        R[ui] = work(pg, ui == "ghar")
        if ui == "ghar":
            pg.evaluate("LKX.closeSheet()"); pg.wait_for_timeout(300)
            # one line address stays one line until he asks for the boxes
            pg.evaluate("LKX.openRc(LKX.rcRecs.get('KR1'))"); pg.wait_for_timeout(700); pg.click("[data-wzp='0']"); pg.wait_for_timeout(300)
            ck("old address stays one line", pg.evaluate("document.querySelector('.svcust').classList.contains('gx-hid')&&!!document.querySelector('textarea[data-rc=\"addr\"]')")); pg.click("[data-svopen]"); pg.wait_for_timeout(200); ck("boxes on request", pg.evaluate("!document.querySelector('.svcust').classList.contains('gx-hid')"))
            ck("back goes one part back, not out", pg.evaluate("GH.steps.goP(2),GHL.back()&&GH.steps.P.n===1&&!!document.querySelector('#rcRows')"))
            # something missing: he lands on the part where it is
            pg.evaluate("GH.steps.goP(0)"); pg.fill("[data-rc='customer']", ""); pg.click("[data-wzp='2']"); pg.wait_for_timeout(200); pg.click("#rcSave"); pg.wait_for_timeout(500); ck("missing name: customer part opens", pg.evaluate("GH.steps.P.n===0")); pg.evaluate("LKX.closeSheet()"); pg.wait_for_timeout(300)
            # the production list sends him to the exact piece
            pg.evaluate("LKX.rcRecs.get('KR1').rows[1].cP='NOT CONFIRMED';LKX.rcRecs.get('KR1').rows[1].col='NOT CONFIRMED / BLACK';LKX.icFix('K1')"); pg.wait_for_timeout(1000); ck("'theek karo' opens the exact piece", pg.evaluate("GH.steps.P.n===1&&GH.steps.P.o===1&&!!document.querySelector('.rcrow:not(.gx-shut) .gx-rl[data-k=\"cP\"].ask')"), pg.evaluate("[GH.steps.P.n,GH.steps.P.o]")); pg.evaluate("LKX.closeSheet()")
        c.close()
    ck("no field of the app is lost", F["rr"] == F["rr0"], [F["rr"][:200], F["rr0"][:200]])
    ck("saved exactly as in the classic form", R["classic"] == R["ghar"])
    if R["classic"] != R["ghar"]:
        for k in sorted(set(R["classic"]) | set(R["ghar"])):
            if R["classic"].get(k) != R["ghar"].get(k): print("  ", k, json.dumps(R["classic"].get(k))[:700], "\n   ->", json.dumps(R["ghar"].get(k))[:700])
    ck("what was typed is there", R["ghar"]["rows"][0]["op"] == "C" and R["ghar"]["rows"][0]["nt"] == "PIPE AAGE HAI" and R["ghar"]["rows"][3]["loc"] == "BATHROOM" and R["ghar"]["inst"] == "700" and R["ghar"]["customer"] == "MR. DUET KUMAR", R["ghar"]["rows"][0])
    b.close()
E_ = [e for e in errors if "404" not in e and "Failed to load" not in e and "ERR_" not in e and "postalpincode" not in e]
ck("no page errors", not E_, E_[:4]); print("PAPER OK" if not bad else "PAPER BAD: " + "; ".join(bad))
