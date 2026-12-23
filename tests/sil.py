"""A quotation with a silicone charge becomes an order with that charge inside, and its advance receipt shows the same total. Without silicone nothing changes."""
import os, sys, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
bad = []
def check(n, ok, more=""): print(n + ":", bool(ok), str(more)[:330]); (None if ok else bad.append(n))
def dec(d): return json.loads(d["j"])
B = "PPF+ PET MESH 85 GSM  -  JINDAL ALUMINIUM SECTIONS"
def Q(n, **k): return {"type": "quote", "no": str(1700 + n), "date": today, "customer": f"SIL {n}", "phone": "+91-98000 000%02d" % n, "addr": "A-1, SAKET", "band": B, "rows": [{"d": "PLEATED MESH DOOR", "loc": "BALCONY", "col": "WHITE / BLACK", "w": "90", "h": "210", "q": "1", "r": "200", "op": "LR"}], "inst": "500", "trans": "FREE", "disc": "", "notes": "", "createdAt": today + "T09:00:00", "updatedAt": today + "T09:00:00", **k}
SEED["lk"]["jobs"] = {}; SEED["lk"]["entries"] = {}
SEED["lk"]["receipts"] = {"S1": enc(Q(1, sil="300")), "S2": enc(Q(2)), "S3": enc(Q(3, sil="300", disc="200")), "S4": enc({**Q(2, sil="450"), "no": "1709"})}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); os.environ["SV_UI"] = "classic"
    c = b.new_context(viewport={"width": 420, "height": 860}, timezone_id="Asia/Kolkata"); pg = mk(c); pg.goto(ORIGIN + "manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", SEED); as_user(pg, "owner")
    pg.goto(ORIGIN + "lekha/index.html"); pg.wait_for_function("window.LKX&&!LKX.opening()&&LKX.rcRecs.size>2", timeout=60000); pg.wait_for_timeout(1500)
    for q in ("S1", "S2", "S3"):
        g = pg.evaluate("i=>LKX.rcCalc(LKX.rcRecs.get(i)).grand", q); pg.evaluate("i=>LKX.convertQ(i)", q); pg.wait_for_timeout(700); hint = pg.inner_text("#sheetRoot"); pg.click("#cvGo"); pg.wait_for_timeout(2500)
        d = json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))["lk"]; J = [dec(x) for x in d["jobs"].values() if dec(x).get("rcQuoteId") == q]; R = [dec(x) for x in d["receipts"].values() if dec(x).get("type") == "order" and J and dec(x).get("customer") == J[0]["customer"]]
        ok = bool(J) and J[0]["value"] == g and bool(R) and abs(pg.evaluate("r=>LKX.rcCalc(r).grand", R[0]) - g) <= 1
        check(q + " ORDER = QUOTATION", ok and "items se zyada" not in hint, [g, J[0]["value"] if J else None, pg.evaluate("r=>LKX.rcCalc(r).grand", R[0]) if R else None, R[0].get("disc") if R else None]); pg.evaluate("LKX.closeSheet()"); pg.wait_for_timeout(300)
    db = lambda: json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))["lk"]
    # the final receipt made later from the order keeps the same total
    for q in ("S1", "S2", "S3"):
        x = pg.evaluate("""q=>{const j=[...LKX.jobs.values()].find(j=>j.rcQuoteId===q);document.querySelectorAll('#zz').forEach(e=>e.remove());document.body.insertAdjacentHTML('beforeend',`<button id="zz" data-jrc="${j.id}" data-jrct="final"></button>`);document.getElementById('zz').click();return new Promise(r=>setTimeout(()=>r([LKX.rcCalc(LKX.rc).grand,j.value,LKX.rc.disc,LKX.rc.type,LKX.rcCalc(LKX.rc).sil]),900))}""", q)
        check(q + " FINAL RECEIPT = ORDER", x[0] == x[1] and x[3] == "final" and x[4] == {"S1": 30000, "S2": 0, "S3": 30000}[q], x); pg.evaluate("LKX.closeSheet()"); pg.wait_for_timeout(300)
    # a changed quotation with silicone goes into the running order: order, its receipt and the sale say the same
    jid = pg.evaluate("[...LKX.jobs.values()].find(j=>j.rcQuoteId==='S2').id"); pg.evaluate("async j=>{await LKX.mergeQ('S4',j)}", jid); pg.wait_for_timeout(1800); d = db(); j = dec(d["jobs"][jid]); r = [dec(x) for x in d["receipts"].values() if dec(x).get("type") == "order" and dec(x).get("jobId") == jid][0]; g = pg.evaluate("LKX.rcCalc(LKX.rcRecs.get('S4')).grand")
    check("MERGED: ORDER = QUOTATION", j["value"] == g == 515000 and pg.evaluate("r=>LKX.rcCalc(r).grand", r) == g and dec(d["entries"][j["saleId"]])["amount"] == g, [g, j["value"], r.get("sil"), dec(d["entries"][j["saleId"]])["amount"]])
    c.close(); b.close()
E_ = [e for e in errors if "404" not in e and "Failed to load" not in e and "vibrate" not in e and "ERR_" not in e]
print("ERRORS:", E_[:6]); print("SIL OK" if not bad and not E_ else "SIL FAIL " + str(bad))
