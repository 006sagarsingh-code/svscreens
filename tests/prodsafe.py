"""Production sheet, nothing may be made wrong: the sheet follows the order's own receipt (a later size, colour, mesh or a merged quotation), asks before printing
what is not certain, marks it on paper, and a second print says what changed. An order printed before this rule does not ask for a new print by itself."""
import os, sys, json, base64, subprocess, tempfile
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
bad = []
def check(n, ok, more=""): print(n + ":", bool(ok), str(more)[:330]); (None if ok else bad.append(n))
def db(pg): return json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))["lk"]
def dec(d): return json.loads(d["j"])
B = {"pet": "PPF+ PET MESH 85 GSM  -  JINDAL ALUMINIUM SECTIONS", "ss": "SS-304 STAINLESS STEEL MESH  -  JINDAL ALUMINIUM SECTIONS", "poly": "POLYESTER FIBRE MESH 65 GSM  -  JINDAL ALUMINIUM SECTIONS"}
R = lambda d, w, h, col="WHITE / BLACK", **k: {"d": d, "loc": k.pop("loc", "BALCONY"), "col": col, "w": str(w), "h": str(h), "q": str(k.pop("q", 1)), "r": "200", **k}
D = "PLEATED MESH DOOR  -  "
def order(n, rows, band="pet", orc=True, **k):
    q = {"type": "quote", "no": str(1600 + n), "date": today, "customer": f"CUSTOMER {n}", "phone": "+91-98000 000%02d" % n, "addr": "A-1, SAKET", "band": B[band], "rows": rows, "inst": "FREE", "trans": "FREE", "disc": "", "notes": k.pop("notes", ""), "status": "converted", "convertedJobId": f"O{n}", "convertedAt": today + "T10:00:00", "updatedAt": today + "T09:00:00", "createdAt": today + "T09:00:00"}
    j = {"kind": "order", "status": "open", "customer": q["customer"], "custKey": q["customer"].lower(), "phone": q["phone"], "address": q["addr"], "product": "Pleated Mosquito Mesh", "details": B[band].split("  -")[0], "dueDate": today, "orderDate": today, "createdAt": today + "T10:00:00", "source": "Direct", "dealer": "", "account": "SV Screens (Direct)", "ordNo": n, "ordFy": "2026-27", "rcQuoteId": f"Q{n}", "quoteNo": f"SVS/26-27/{1600+n}",
         "materials": [], "xtra": True, "note": "", "value": 2000000, "items": [{"desc": r["d"], "size": f'{r["w"]} x {r["h"]} cm' if r["w"] else "", "qty": int(r["q"])} for r in rows], **k}
    out = {"job": j, "q": q}
    if orc: o = json.loads(json.dumps(q)); [o.pop(x) for x in ("status", "convertedJobId", "convertedAt")]; o.update(type="order", os=1, fyL="2026-27", no=str(n), jobId=f"O{n}"); out["o"] = o
    return out
OR = {1: order(1, [R(D + "SINGLE DOOR", 90, 210), R(D + "DOUBLE DOOR", 180, 210, op="C")]),
      2: order(2, [R(D + "SINGLE DOOR", 91, 211)]), 3: order(3, [R("PLEATED MESH DOOR", 92, 212)], notes="ONE DOOR 10 MM SLEEK BOTTOM", orc=False),
      4: order(4, [R("POLYESTER FIBRE PLEATED MESH DOOR", 161, 223, mt="poly"), R("POLYESTER FIBRE PLEATED MESH DOOR", 90, 210, "NOT CONFIRMED / GREY", mt="poly"), R("POLYESTER FIBRE PLEATED MESH DOOR", 90, "", mt="poly"), R("PLEATED MESH DOOR", 90, 210, "WHITE")], band="poly"),
      5: order(5, [R("PLEATED MESH DOOR", 90, 210, var="SLEEK", op="LR"), R("PLEATED MESH DOOR", 91, 210, op="LR")], notes="EK SLEEK BOTTOM. " + "CUSTOMER NE KAHA HAI KI HANDLE NEECHE LAGANA HAI, SUBAH 11 SE PEHLE MAT AANA. " * 4 + "AAKHRI BAAT", nt=1)}
OR[4]["job"]["items"][0]["size"] = "160 x 223 cm"; OR[5]["q"]["rows"][0]["nt"] = OR[5]["o"]["rows"][0]["nt"] = "Handle left, pipe aage hai"
Q9 = {**OR[2]["q"], "no": "1699", "status": "", "convertedJobId": "", "convertedAt": "", "band": B["ss"], "rows": [R(D + "SINGLE DOOR", 77.7, 188.8, "BROWN / GREY"), R(D + "SINGLE DOOR", 66.6, 99.9, "BROWN / GREY")]}
OPT = {**OR[2]["q"], "no": "1700", "customer": "OPTION WALE", "phone": "+91-97000 00000", "status": "", "convertedJobId": "", "convertedAt": "", "rows": [R("POLYESTER FIBRE PLEATED MESH DOOR", 90, 210, mt="poly", op="LR")], "band": B["poly"], "cmp": ["poly", "ss"], "cmpR": {"poly": "200", "ss": "320"}}
SEED["lk"]["jobs"] = {f"O{n}": enc(x["job"]) for n, x in OR.items()}; SEED["lk"]["entries"] = {}
SEED["lk"]["receipts"] = {**{f"Q{n}": enc(x["q"]) for n, x in OR.items()}, **{f"A{n}": enc(x["o"]) for n, x in OR.items() if "o" in x}, "Q9": enc(Q9), "QO": enc(OPT)}
def text(b):
    f = tempfile.mktemp(suffix=".pdf"); open(f, "wb").write(b); t = subprocess.run(["pdftotext", "-layout", f, "-"], capture_output=True, text=True).stdout; return " ".join(t.split()), f
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); os.environ["SV_UI"] = "classic"
    c = b.new_context(viewport={"width": 420, "height": 860}, accept_downloads=True, timezone_id="Asia/Kolkata"); pg = mk(c); pg.goto(ORIGIN + "manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", SEED); as_user(pg, "owner")
    def load(): pg.goto(ORIGIN + "lekha/index.html"); pg.wait_for_function("window.LKX&&!LKX.opening()&&LKX.jobs.size>4&&LKX.rcRecs.size>8", timeout=60000); pg.wait_for_timeout(1500)
    pdf = lambda ids: text(base64.b64decode(pg.evaluate("async ids=>{const b=await LKX.icProdPdf(ids.map(i=>LKX.jobs.get(i)));const f=new FileReader();return await new Promise(r=>{f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)})}", ids)))
    rows = lambda i: pg.evaluate("i=>LKX.icRows(LKX.jobs.get(i)).map(r=>[r.d,r.w,r.h,r.col].join('|'))", i); chk = lambda i, hard=True: pg.evaluate("a=>LKX.icCheck(LKX.jobs.get(a[0])).filter(x=>x.hard===a[1]).map(x=>(x.i+1)+' '+x.t)", [i, hard]); state = lambda i: pg.evaluate("i=>{const j=LKX.jobs.get(i);return !j.prodPrintedAt?'new':LKX.icState(j)}", i)
    save = lambda rid, js: pg.evaluate("async a=>{const d=JSON.parse(JSON.stringify(LKX.rcRecs.get(a[0])));(new Function('d',a[1]))(d);LKX.openRc(d);await new Promise(r=>setTimeout(r,250));document.getElementById('rcSave').click();await new Promise(r=>setTimeout(r,1300))}", [rid, js])
    load()
    # what is not certain
    c4 = chk("O4"); check("DOUBTS FOUND", len(c4) == 5 and any("161 cm chauda" in x for x in c4) and any(x.startswith("2 Profile ka colour pakka nahi") for x in c4) and any(x.startswith("3 Size nahi") for x in c4) and any(x.startswith("4 Mesh ka colour nahi") for x in c4) and any("alag hain" in x for x in c4), c4)
    check("CLEAN ORDERS STAY QUIET", chk("O1") == [] and chk("O2") == [] and chk("O5") == [], [chk("O1"), chk("O2"), chk("O3"), chk("O5")])
    # every piece, remark and note is on the paper; one sleek piece stays one
    t, f = pdf(["O5", "O3"]); check("NOTHING CUT", "AAKHRI BAAT" in t and "NOTE: HANDLE LEFT, PIPE AAGE HAI" in t and t.count("10 MM SLEEK BOTTOM") >= 2 and "!! 1 10 MM SLEEK BOTTOM" in t, t[:200]); os.replace(f, OUT / "prodsafe_5.pdf")
    check("SLEEK PIECE BY PIECE", pg.evaluate("LKX.icRows(LKX.jobs.get('O5')).map(r=>LKX.icRowFlags(r,LKX.jobs.get('O5')).sleek)") == [True, False] and pg.evaluate("LKX.icRows(LKX.jobs.get('O3')).map(r=>LKX.icRowFlags(r,{...LKX.jobs.get('O3'),details:'10 MM SLEEK'}).sleek)") == [True])
    # the notes speak of a sleek bottom and no piece carries it: worth a look, never a stop
    soft = lambda note: pg.evaluate("n=>{const j=LKX.jobs.get('O1');return LKX.icCheck({...j,note:n}).map(x=>x.k+(x.hard?' HARD':''))}", note)
    check("NOTE WITHOUT A PIECE", any("10 mm sleek" in x for x in chk("O3", False)) and not any("sleek" in x for x in chk("O5", False)) and soft("EK DOOR FREEDOM TWO WAY") == ["note"] and soft("SLEEK NAHI CHAHIYE") == [] and soft("DOUBLE DOOR BEECH ME") == [], [chk("O3", False), chk("O5", False), soft("EK DOOR FREEDOM TWO WAY")])
    # sizes: low and wide pieces, and small ones beside big ones, are everyday work and stay quiet; a door the wrong way round and a whole order in inches do not
    sz = lambda *w: pg.evaluate("R=>{const j=LKX.jobs.get('O1'),q=LKX.icSrc(j);return LKX.icCheck({...j,items:null,_rec:{...q,rows:R}}).filter(x=>x.k==='size').map(x=>(x.i+1)+' '+x.t+(x.hard?' HARD':''))}", list(w))
    S1, S2 = D + "SINGLE DOOR", D + "DOUBLE DOOR"
    q1 = [sz(R(S2, 247, 71.5, op="C")), sz(R(S2, 355, 88, op="C"), R(S1, 305, 75.5)), sz(R(S2, 273, 248, op="C"), R(S1, 72.5, 93)), sz(R(S1, 45.7, 76.8), R(S1, 78.1, 94))]
    q2 = [sz(R(S1, 210, 90, op="LR")), sz(R(S1, 36, 84), R(S2, 60, 84, op="C")), sz(R(S1, 15, 210))]
    check("SIZES THAT ARE NORMAL STAY QUIET", q1 == [[], [], [], []], q1); check("SIZES THAT READ WRONG", ["ulti" in " ".join(q2[0]), "inch me" in " ".join(q2[1]), len(q2[1]), "HARD" in " ".join(q2[2])] == [True, True, 1, True] and "HARD" not in " ".join(q2[0] + q2[1]), q2)
    check("PIECES, NOT LENGTHS", pg.evaluate("R=>{const j=LKX.jobs.get('O1'),q=LKX.icSrc(j);return LKX.icPieces({...j,items:null,_rec:{...q,rows:R}})}", [R(S1, 90, 210, q=2), R(S2, 180, 210, op="C"), {"d": 'SUBFRAME 1.00" X 1.00"', "loc": "", "col": "WHITE", "w": "", "h": "", "q": "24", "r": "0", "acc": 1}]) == {"n": 3, "a": 1})
    # print order 1 with the old mark: it must not come back by itself
    pg.evaluate("async()=>{const j=LKX.jobs.get('O1');await LKX.jobUp('O1',{prodPrintedAt:new Date().toISOString(),prodSig:LKX.icSig1(j),ssNo:'SS-1'})}"); check("OLD PRINT STAYS OK", state("O1") == "ok" and not pg.evaluate("LKX.icNeedPrint(LKX.jobs.get('O1'))"))
    # printed with the old mark, later only the date moved and a material was ticked: still the printed pieces. A changed size is not.
    pg.evaluate("async()=>{const j=LKX.jobs.get('O1');await LKX.jobUp('O1',{materials:[{n:'Subframe',ok:false},{n:'Silicone',ok:false}],dueDate:LKX.addDay(LKX.today(),2)});await LKX.jobUp('O1',{prodSig:LKX.icSig1(LKX.jobs.get('O1'))});await LKX.jobUp('O1',{materials:[{n:'Subframe',ok:true},{n:'Silicone',ok:false}],dueDate:LKX.addDay(LKX.today(),9)})}")
    check("DATE AND TICKS: NO NEW PRINT", state("O1") == "ok", state("O1"))
    pg.evaluate("async()=>{window.__d=LKX.jobs.get('O1').details||'';await LKX.jobUp('O1',{details:'ALAG'})}"); check("OTHER WORK: CHANGED", state("O1") == "changed", state("O1")); pg.evaluate("async()=>{await LKX.jobUp('O1',{details:window.__d})}")
    # the order's own receipt gets a new size and colour: sheet, state and paper follow
    save("A1", "d.rows[0].w='95.5';d.rows[1].col='BROWN / GREY'"); r1 = rows("O1"); check("SHEET FOLLOWS THE RECEIPT", r1[0].endswith("|95.5|210|WHITE / BLACK") and r1[1].endswith("BROWN / GREY") and dec(db(pg)["receipts"]["Q1"])["rows"][0]["w"] == "90", r1)
    check("ASKS FOR A NEW PRINT", state("O1") == "changed" and pg.evaluate("LKX.icNeedPrint(LKX.jobs.get('O1'))") and chk("O1") == [], [state("O1"), chk("O1")])
    t, f = pdf(["O1"]); check("REVISED PAPER", "REVISED SHEET" in t and "BADLA: SIZE PEHLE 90 X 210" in t and "PROFILE PEHLE WHITE" in t and "95.5" in t, t[:420]); os.replace(f, OUT / "prodsafe_1.pdf")
    # a second quotation is merged into the running order: other sizes, other mesh, one piece more
    pg.evaluate("async()=>{await LKX.mergeQ('Q9','O2')}"); pg.wait_for_timeout(1200); r2 = rows("O2"); m2 = pg.evaluate("LKX.icRows(LKX.jobs.get('O2')).map(r=>LKX.icMeshType(r,LKX.jobs.get('O2')))"); check("MERGED QUOTATION", len(r2) == 2 and "|77.7|188.8|" in r2[0] and m2 == ["SS-304 MESH"] * 2 and chk("O2") == [], [r2, m2, chk("O2")])
    # without a receipt the last touched quotation counts
    save("Q3", "d.rows[0].h='233'"); check("QUOTATION WITHOUT RECEIPT", "|92|233|" in rows("O3")[0] and chk("O3") == [], rows("O3"))
    # print button: asks first, prints the sure ones, then remembers what was printed
    pg.evaluate("LKX.setView('home')"); pg.wait_for_timeout(300); pg.evaluate("LKX.printQ(['O4','O5'])"); pg.wait_for_timeout(600); s = pg.inner_text("#sheetRoot"); shot(pg, "prodsafe_ask"); n = pg.locator("[data-pcfix]").count()
    with pg.expect_download() as dl: pg.click("#pcOk")
    pg.wait_for_timeout(1500); j5, j4 = dec(db(pg)["jobs"]["O5"]), dec(db(pg)["jobs"]["O4"]); check("ASKS BEFORE PRINT", "pakka karo" in s and n == 1 and "161 cm" in s and j5.get("prodPrintedAt") and len(j5["prodSnap"]["r"]) == 2 and not j4.get("prodPrintedAt"), s[:160].replace("\n", " | "))
    pg.evaluate("async()=>{await LKX.jobUp('O5',{dueDate:LKX.addDay(LKX.today(),3)})}"); check("DATE MOVE NEEDS NO PRINT", state("O5") == "ok"); save("A5", "d.rows.splice(1,1);d.rows[0].w='88'"); t, f = pdf(["O5"]); check("PIECE TAKEN OUT", state("O5") == "changed" and "YE PIECE AB NAHI BANANA" in t and "91 X 210" in t and "SIZE PEHLE 90 X 210" in t, t[:300]); os.replace(f, OUT / "prodsafe_gone.pdf")
    # 2-4 mesh options: no order before the customer has chosen
    pg.evaluate("LKX.convertQ('QO')"); pg.wait_for_timeout(500); s = pg.inner_text("#sheetRoot"); before = len(db(pg)["jobs"]); pg.click("[data-cvopt='ss']"); pg.wait_for_timeout(1200); q = dec(db(pg)["receipts"]["QO"]); s2 = pg.inner_text("#sheetRoot")
    check("OPTION CHOSEN FIRST", "kaunsi mesh" in s.lower() and "cmp" not in q and q["rows"][0]["mt"] == "ss" and q["rows"][0]["r"] == "320" and "Convert karo" in s2 and len(db(pg)["jobs"]) == before, [s[:60], q["rows"][0]["d"]])
    c.close(); b.close()
E_ = [e for e in errors if "404" not in e and "Failed to load" not in e and "vibrate" not in e and "ERR_" not in e]
print("ERRORS:", E_[:6]); print("PRODSAFE OK" if not bad and not E_ else "PRODSAFE FAIL " + str(bad))
