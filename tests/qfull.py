"""The complete quotation form (owner and sales, new and classic look): who took the sizes, discount in rupees / percent / final amount,
GST and advance, a customer the app already knows fills himself in, "one more like this", the factory note that never reaches the customer,
nothing drawn again while someone types, and the owner's "Order final" that opens Lekha's own page with the same total."""
import sys, os, json, time, pathlib, re
HERE = pathlib.Path(__file__).resolve().parent
exec(open(HERE / "e2e.py").read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SHOT = OUT
bad = []
def ck(name, ok, info=""):
    print(("ok   " if ok else "FAIL ") + name, info if not ok else "")
    if not ok: bad.append(name)
now = int(time.time() * 1000)
S = json.loads(json.dumps(SEED))
S["config"]["app"]["roster"]["vicky"] = {"name": "Vicky", "kind": "sales", "since": today}
S["config"]["app"]["phones"].update({"govind": "9811100000", "vicky": "9811100002"})
ST = {"id": "s1", "name": "Mrs. Anita Sharma", "mob": "9899988877", "addr": "B-4, Second floor, Saket, New Delhi 110017", "ll": [28.52, 77.21], "time": "11 AM – 12 PM", "product": "Honeycomb Partition Door", "work": "Site inspection + measurement"}
S["routes"] = {today + "-govind": {"exec": "govind", "date": today, "start": "10:00", "stops": [ST]}}
S["trips"] = {today + "-govind": {"exec": "govind", "date": today, "start": {"at": now - 3 * 36e5}, "stops": {"s1": {"arr": {"at": now - 2 * 36e5}}}}}
S["private"] = {"leads": {"L1": {"name": "Mrs. Anita Sharma", "mob": "9899988877", "addr": ST["addr"], "product": ST["product"], "status": "visit", "visitDate": today, "exec": "govind", "stopId": "s1", "next": today, "created": now - 864e5, "lastNote": "Ghar me kaam chal raha hai"}, "L2": {"name": "Mrs. Anita Sharma", "mob": "9899988877", "status": "won", "lastNote": "Purana order", "created": now - 90 * 864e5}}}
S["lkt"] = {"qseq": {"next": 1700, "last": 1699}}
S["config"]["app"]["simple"] = False

def ctx(b, ui):
    os.environ["SV_UI"] = ui
    c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=1.5, timezone_id="Asia/Kolkata", accept_downloads=True)
    pg = mk(c); pg.goto(ORIGIN + "manifest.json")
    pg.evaluate("([s,u])=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('svUI',u)}", [S, ui])
    return c, pg
D = "(TMX.TM.qEdit.d)"
def total(f): return f.evaluate("(()=>{const t=document.querySelector('#tmsum .tmtot b');return t?t.textContent:''})()")
def customer(f, name="RAVI KUMAR", ph="9812345678"):
    f.fill("[data-tmq='customer']", name); f.fill("[data-tmq='phone']", ph); f.fill("[data-tmq='hno']", "C-9"); f.fill("[data-tmq='area']", "SAKET")
def piece(f, i, w, h, loc="BALCONY", op="LR"):
    f.fill(f"[data-tmr='{i}|uw']", str(w)); f.fill(f"[data-tmr='{i}|uh']", str(h)); f.select_option(f"[data-tmr='{i}|locsel']", loc)
    f.wait_for_timeout(120); f.select_option(f"[data-tmr='{i}|op']", op); f.wait_for_timeout(120)
def recs(pg): return pg.evaluate("(()=>{const q=(JSON.parse(localStorage.getItem('__fakedb')).lkt||{}).qreq||{};const o=[];for(const u in q)for(const k in q[u])o.push({id:k,...q[u][k]});return o.sort((a,b)=>a.at0-b.at0)})()")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    # ---------------- owner, inside the app
    c, pg = ctx(b, "ghar"); as_user(pg, "owner"); pg.goto(ORIGIN + "index.html"); pg.wait_for_function("window.GH&&GH.quote&&window.PRIV===undefined||true"); pg.wait_for_timeout(3500)
    pg.evaluate("GH.go('sales')"); pg.wait_for_timeout(700); pg.evaluate("GH.on.lt('visit')"); pg.wait_for_timeout(500)
    ck("a lead whose visit is done offers the quotation", pg.locator('[data-gh="lqt:L1"]').count() == 1)
    pg.click('[data-gh="lqt:L1"]'); pg.wait_for_timeout(3500)
    f = [x for x in pg.frames if "team.html" in x.url][0]
    d = f.evaluate(f"(d=>[d.title,d.customer,d.phone,d.hno,d.street,d.area,d.city,d.pin,d.mBy,d.mDate,d.exec,d._stop,d.rows[0].d])({D})")
    ck("lead → everything filled in", d[:8] == ["MRS.", "ANITA SHARMA", "+91-98999 88877", "B-4", "SECOND FLOOR", "SAKET", "NEW DELHI", "110017"] and d[8].startswith("GOVIND") and d[9] == today and d[10].startswith("GOVIND") and d[11] == "s1" and d[12] == "HONEYCOMB PARTITION DOOR", d)
    f.evaluate("document.querySelector('[data-tmqcancel]').click()"); pg.wait_for_timeout(500); f.click("[data-tmqnew]"); pg.wait_for_timeout(500)
    # typed number → same customer in one tap, even while the field is still in use
    f.fill("[data-tmq='phone']", "98999 88877"); pg.wait_for_timeout(300)
    ck("known number is offered", f.locator("[data-tmfd]").count() == 1 and "Govind" in f.inner_text("[data-tmfd]"), f.locator("[data-tmfd]").count())
    pg.screenshot(path=str(SHOT / "qfull_find.png")); f.click("[data-tmfd]"); pg.wait_for_timeout(500)
    d = f.evaluate(f"(d=>[d.customer,d.area,d.mBy,d.execPhone])({D})"); ck("one tap fills him in", d[0] == "ANITA SHARMA" and d[1] == "SAKET" and d[2].startswith("GOVIND") and d[3].replace(" ", "").replace("-", "").endswith("9811100000"), d)
    # background news while typing: the field keeps its place
    f.focus("[data-tmq='street']"); f.evaluate("window.__same=document.querySelector('[data-tmq=\"street\"]')")
    f.evaluate("LK_FDB_TEST=0;firebase.database().ref('lkt/receipts/zz').set({j:JSON.stringify({type:'order',no:'1'}),t:1})"); pg.wait_for_timeout(500)
    ck("news in the background does not redraw the form", f.evaluate("window.__same.isConnected&&document.activeElement===window.__same"))
    f.click("[data-qx]"); pg.wait_for_timeout(500)
    ck("the person who took the sizes is asked first", f.evaluate("document.querySelector('#main .tmform[data-qs=\"1\"] .flabel').textContent").strip() == "Naap kisne li")
    f.click("[data-tmwho^='mBy|VICKY']"); pg.wait_for_timeout(200); d = f.evaluate(f"(d=>[d.mBy,d.exec,d.execPhone])({D})"); ck("executive follows the measurement for the owner", d[0] == "VICKY" and d[1] == "VICKY" and d[2].replace(" ", "").endswith("9811100002".replace(" ", "")) or "98111 00002" in d[2], d)
    f.select_option("[data-tmq='band']", "PPF+ PET MESH 85 GSM  -  JINDAL ALUMINIUM SECTIONS"); pg.wait_for_timeout(200); f.select_option("[data-tmr='0|prod']", "PP / PET PLEATED MESH DOOR"); pg.wait_for_timeout(200)
    piece(f, 0, 36, 84)
    f.click("[data-tmqnt='0']"); pg.wait_for_timeout(200); f.fill("[data-tmr='0|nt']", "pipe aage hai"); f.click("[data-tmqcp='0']"); pg.wait_for_timeout(400)
    d = f.evaluate(f"(d=>d.rows.map(r=>[r.d,r._uw,r._uh,r.op,r.loc,r.nt]))({D})"); ck("one more like this is a full second piece", len(d) == 2 and d[0] == d[1], d)
    f.fill("[data-tmr='1|uw']", "48"); pg.wait_for_timeout(100); f.click("[data-qx]"); pg.wait_for_timeout(500)
    G0 = f.evaluate("(()=>{const C=LKC({...TMX.TM.qEdit.d,disc:''});return C.goods})()") if f.evaluate("typeof LKC!=='undefined'") else None
    t0 = total(f); base = int(re.sub(r"[^\d]", "", t0)); ck("no discount: total is the goods", base == 10780, t0)
    f.fill("[data-tmdv]", "780"); pg.wait_for_timeout(200); ck("₹ discount", total(f) == "₹10,000" and f.evaluate(D + ".disc") == "780", total(f))
    f.click("[data-tmdm='pc']"); pg.wait_for_timeout(200); f.fill("[data-tmdv]", "10"); pg.wait_for_timeout(200); ck("% discount", total(f) == "₹9,702" and f.evaluate(D + ".disc") == "1078", [total(f), f.evaluate(D + ".disc")])
    f.click("[data-tmdm='fa']"); pg.wait_for_timeout(200); ck("switching keeps the amount", f.input_value("[data-tmdv]") == "9702", f.input_value("[data-tmdv]"))
    f.fill("[data-tmdv]", "9500"); pg.wait_for_timeout(200); ck("final amount", total(f) == "₹9,500" and f.evaluate(D + ".disc") == "1280", total(f))
    f.fill("[data-tmq='inst']", "500"); pg.wait_for_timeout(200); ck("final amount stays agreed when a charge is added", total(f) == "₹9,500" and f.evaluate(D + ".disc") == "1780", total(f))
    f.click("details[data-tmfold='term']>summary"); pg.wait_for_timeout(250); f.click("[data-tmgst='18']"); pg.wait_for_timeout(300)
    # every whole-rupee final amount with GST inside: exact, or one paisa under – never above
    r = f.evaluate("""()=>{const d=TMX.TM.qEdit.d,o=[0,0,0];const keep=d.discV;for(let v=7000;v<7900;v++){d.discV=String(v);const i=document.querySelector('[data-tmdv]');i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));const t=document.querySelector('#tmsum .tmtot b').textContent.replace(/[^\\d.]/g,''),x=Math.round(Number(t)*100)-v*100;if(x===0)o[0]++;else if(x===-1)o[1]++;else o[2]++}d.discV=keep;const i=document.querySelector('[data-tmdv]');i.value=keep;i.dispatchEvent(new Event('input',{bubbles:true}));return o}""")
    ck("final amount with GST inside: exact or a paisa under", r[2] == 0 and r[0] > 700, r); ck("GST line is shown", "GST 18%" in f.inner_text("#tmsum") and total(f) == "₹9,500", f.inner_text("#tmsum"))
    f.click("[data-tmgst='0']"); pg.wait_for_timeout(200); f.click("[data-tmadv='30']"); pg.wait_for_timeout(150)
    f.click("details[data-tmfold='more']>summary"); pg.wait_for_timeout(200); f.fill("[data-tmq='notes']", "FRAME WHITE"); f.click("[data-tmxt='SILICONE' i]"); pg.wait_for_timeout(200)
    pg.screenshot(path=str(SHOT / "qfull_money.png"))
    f.click("[data-qx]"); pg.wait_for_timeout(1800); R = recs(pg); q = R[-1]["d"]
    ck("saved as shown", len(R) == 1 and q["disc"] == "1780" and q["mBy"] == "VICKY" and q["exec"] == "VICKY" and q["advPct"] == 30 and q["notes"] == "FRAME WHITE" and [x.upper() for x in q["extras"]] == ["SILICONE"] and q["rows"][0]["nt"] == "pipe aage hai" and q["discM"] == "fa" and q["discV"] == "9500" and not [k for k in q if k.startswith("_") and k != "_stop"] and "discPct" not in R[0], {k: q.get(k) for k in ("disc", "mBy", "exec", "advPct", "notes", "extras", "discM", "discV")})
    L = json.loads(pg.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('__fakedb')).private.leads)")); ck("the lead moves on by itself, the old talk stays, a finished one is left alone", L["L1"]["status"] == "quote" and re.match(r"Ghar me kaam chal raha hai · Quotation \S", L["L1"]["lastNote"]) and L["L1"]["next"] > today and L["L1"]["amt"] == 9500 and L["L2"]["status"] == "won" and L["L2"]["lastNote"] == "Purana order" and "follow-up" in f.inner_text(".tmdone").lower(), L)
    ck("next steps are offered", f.locator("[data-tdn='pdf']").count() == 1 and f.locator("[data-tdn='fin']").count() == 1 and "₹9,500" in f.inner_text(".tmdone")); pg.wait_for_timeout(300); pg.screenshot(path=str(SHOT / "qfull_done.png"))
    txt = f.evaluate("""async()=>{const q=Object.values(TMX.TM.q)[0];const d=JSON.parse(JSON.stringify(q.d));d.no=String(q.n);const u=await window.__svPdf.rcPdf(d);return u&&(u.length||u.byteLength||1)}"""); ck("PDF is made", bool(txt), txt)
    # opens again exactly as agreed
    f.evaluate("document.querySelector('#sheetRoot [data-close]').click()"); pg.wait_for_timeout(400); lst = f.inner_text("#main"); ck("list tells discount and who measured", "discount" in lst and "naap Vicky" in lst, lst[-500:])
    f.click(".gx-qc .gx-mr>summary"); pg.wait_for_timeout(250); pg.screenshot(path=str(SHOT / "qfull_list.png")); f.click("[data-tmqed]"); pg.wait_for_timeout(700); d = f.evaluate(f"(d=>[d.discM,d.discV,d.disc,d.rows[0].nt])({D})"); ck("edit shows the same discount", d == ["fa", "9500", "1780", "pipe aage hai"], d)
    f.evaluate("document.querySelector('[data-tmqcancel]').click()"); pg.wait_for_timeout(300)
    # a copied message fills the pieces; a line in another unit is converted, a cm line stays exactly as written
    T = f.evaluate("""()=>['Balcony 120 x 210 cm 2 pcs\\nKitchen 36 x 84 inch\\n9876543210',"3'6 x 7'",'36 x 84','1200 x 2100','Balcony door: 240 x 230 qty 2\\nBathroom window 20" x 30"','Bedroom 2 - 3 ft x 7 ft','call 98111 22233 rate 220'].map(t=>{const p=TMX.sizesOf(t);return [p.unit,p.rows.map(r=>[r.w,r.h,r.loc,r.q].join('|')).join(' ; '),p.phone]})""")
    ck("sizes out of a message", T == [["cm", "120|210|BALCONY|2 ; 91.44|213.36|KITCHEN|1", "9876543210"], ["in", "42|84||1", ""], ["in", "36|84||1", ""], ["mm", "1200|2100||1", ""], ["cm", "240|230|BALCONY|2 ; 50.8|76.2|BATHROOM|1", ""], ["ft", "3|7|BEDROOM 2|1", ""], ["", "", "9811122233"]], T)
    f.click("[data-tmqnew]"); pg.wait_for_timeout(500); customer(f); f.click("[data-qx]"); pg.wait_for_timeout(500); f.click("[data-tmpaste]"); pg.wait_for_timeout(300); f.fill("#tmPaste", "Balcony 120 x 210 cm 2 pcs\nKitchen 36 x 84 inch"); f.click("[data-tmpastego]"); pg.wait_for_timeout(500)
    d = f.evaluate(f"(d=>[d._unit,d.rows.map(r=>[r.w,r.h,r.loc].join('|'))])({D})"); ck("pasted sizes become pieces, one line each", d == ["cm", ["120|210|BALCONY", "120|210|BALCONY", "91.44|213.36|KITCHEN"]], d)
    f.evaluate("document.querySelector('[data-tmqcancel]').click()"); pg.wait_for_timeout(300)
    # owner: order final → Lekha's own page, same total, factory note on the production sheet, not on the customer's paper
    f.click("[data-tmqfin]"); pg.wait_for_timeout(6000); L = [x for x in pg.frames if re.search(r"/lekha/($|\?|#|index)", x.url) and "team" not in x.url and "sync" not in x.url]
    ck("owner's order final opens in Lekha", bool(L) and L[0].locator("#cv_total, [data-cvsave], #cvSave, #sheetRoot .sheet").count() > 0, [x.url for x in pg.frames])
    if L:
        l = L[0]; st = l.inner_text("#sheetRoot"); ck("with the agreed total", "9,500" in st or l.evaluate("[...document.querySelectorAll('#sheetRoot input')].some(i=>i.value.replace(/[^\\d]/g,'')==='9500')"), st[:600]); pg.screenshot(path=str(SHOT / "qfull_conv.png"))
        s = l.evaluate("""()=>{const q=[...LKX.rcRecs.values()].find(r=>r.type==='quote'&&/ANITA/.test(r.customer||''));if(!q)return null;const j={id:'T1',kind:'order',status:'open',customer:'ANITA SHARMA',rcQuoteId:q.id,details:'',dueDate:LKX.today(),orderDate:LKX.today(),stage:'measured'};return LKX.icRows(j).map(r=>[r.w,r.h,r.nt])}"""); ck("factory note reaches the production rows", bool(s) and s[0][2] == "pipe aage hai", s)
    ck("no page errors (owner)", not [e for e in errors if not e.startswith("console:")], errors[:3]); errors.clear(); c.close()
    # ---------------- sales executive, new look and classic
    for ui in ("ghar", "classic"):
        c, pg = ctx(b, ui); as_user(pg, "govind"); pg.goto(ORIGIN + "lekha/team.html#q"); pg.wait_for_timeout(3500); pg.click("[data-tmqnew]"); pg.wait_for_timeout(600)
        customer(pg); nx = (lambda: (pg.click("[data-qx]"), pg.wait_for_timeout(450))) if ui == "ghar" else (lambda: None); nx()
        ck(ui + ": own name chosen", pg.evaluate(D + ".mBy").startswith("GOVIND"), pg.evaluate(D + ".mBy")); piece(pg, 0, 36, 84); nx()
        pg.click("[data-tmdm='pc']"); pg.wait_for_timeout(200); pg.fill("[data-tmdv]", "9"); pg.wait_for_timeout(200); ck(ui + ": 9% needs nobody", "owner" not in pg.inner_text("#tmdn"), pg.inner_text("#tmdn"))
        pg.fill("[data-tmdv]", "15"); pg.wait_for_timeout(200); ck(ui + ": over the limit he is told before saving", "owner ki haan" in pg.inner_text("#tmdn"), pg.inner_text("#tmdn")); pg.screenshot(path=str(SHOT / f"qfull_exec_{ui}.png"))
        if ui == "ghar": pg.click("[data-qx]")
        else: pg.click("[data-tmqsave]")
        pg.wait_for_timeout(1500); R = recs(pg); ck(ui + ": waits for the owner", R[-1].get("discOk") == 0 and R[-1]["discPct"] == 15 and pg.locator("[data-tdn='pdf']").count() == 0 and "Owner ki haan" in pg.inner_text("#sheetRoot"), R[-1].get("discPct"))
        ck(f"no page errors ({ui})", not [e for e in errors if not e.startswith("console:")], errors[:3]); errors.clear(); c.close()
    b.close()
print("QFULL OK" if not bad else "QFULL BAD: " + "; ".join(bad))
