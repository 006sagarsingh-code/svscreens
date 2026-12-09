import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e5.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
E2={"type":"receipt","kind":"payment","amount":200000,"mode":"UPI","holder":"Vikas","party":"Rohan Mehta","partyKey":"rohan mehta","jobId":"J1","status":"active","date":today,"month":today[:7],"createdAt":today+"T11:00:00"}
SEED["lk"]["entries"]["E2"]=enc(E2)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,accept_downloads=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('sv_me',JSON.stringify('Sagar'))}",SEED);as_user(pg,"owner")
    pg.goto(ORIGIN+"lekha/#vihaan");pg.wait_for_timeout(9000)
    pg.evaluate("document.querySelector('[data-vhx=bank]').click()");pg.wait_for_timeout(800);pg.evaluate("document.querySelector('[data-vbh=Vikas]').click()");pg.wait_for_timeout(300)
    pg.set_input_files("#vbF",str(FIX/"stmt2.csv"));pg.wait_for_timeout(2500);shot(pg,"50_bank2");print("BANK2:",pg.inner_text("#vbOut")[:1200].replace("\n"," | "))
    pg.evaluate("document.getElementById('vbAuto').click()");pg.wait_for_timeout(3500);shot(pg,"51_bank2_after");print("AFTER AUTO:",pg.inner_text("#vbOut")[:700].replace("\n"," | "))
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("NEW ENTRIES:",[(e.get("type"),e.get("category"),e.get("party"),e.get("amount"),e.get("mode"),e.get("holder"),e.get("fromH"),e.get("to")) for e in [json.loads(v["j"]) for v in db["lk"]["entries"].values()] if e.get("bankOk",{}).get("auto")])
    # scan & pay with site
    pg.goto(ORIGIN+"lekha/#scan");pg.reload();pg.wait_for_timeout(8000)
    pg.set_input_files("#spF",str(FIX/"upi_qr.png"));pg.wait_for_timeout(2500)
    pg.evaluate("document.querySelector('[data-sps=J1]').click()");pg.wait_for_timeout(300);pg.evaluate("document.querySelector('[data-spc=Petrol]').click()");pg.wait_for_timeout(300)
    pg.fill("#spA","300");pg.fill("#spN","bike petrol");shot(pg,"52_scan_site");print("SCANFORM:",pg.inner_text("#sbody")[:700].replace("\n"," | "))
    try: pg.evaluate("document.getElementById('spPay').click()")
    except Exception as e: print("nav",str(e)[:60])
    pg.wait_for_timeout(5000);pg.fill("#spU","998877665544");pg.evaluate("document.getElementById('spYes').click()");pg.wait_for_timeout(2000);shot(pg,"53_scan_voucher")
    print("VOUCHER SHEET:",pg.inner_text("#sheetRoot")[:400].replace("\n"," | "))
    pg.evaluate("document.getElementById('vcGo').click()");pg.wait_for_timeout(3000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("VOUCHER:",[(e.get("voucherNo"),e.get("category"),e.get("amount"),e.get("mode"),e.get("holder"),e.get("site")) for e in [json.loads(v["j"]) for v in db["lk"]["entries"].values()] if e.get("voucherNo")])
    b.close()
print("ERRORS:",[e for e in errors if "favicon" not in e and "vibrate" not in e][:10])
