import os,sys,json,time,base64
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
# Team quotation form · 15 Dec 2026: product per piece (mixed), mesh type, opening, 4-panel side/middle, colours per layer, floor-wise, mesh options + pick
def sel(pg,k,v):pg.select_option(f"[data-tmr='{k}']",v);pg.wait_for_timeout(250)
def piece(pg,i,prod,loc,fl,w,h):
    sel(pg,f"{i}|prod",prod);sel(pg,f"{i}|locsel","__O");pg.fill(f"[data-tmr='{i}|loc']",loc);sel(pg,f"{i}|flsel",fl) if fl else None
    pg.fill(f"[data-tmr='{i}|uw']",w);pg.fill(f"[data-tmr='{i}|uh']",h)
def cust(pg,name,ph):
    pg.click("[data-tmqnew]");pg.wait_for_timeout(400);pg.select_option("[data-tmq='title']","MR.");pg.fill("[data-tmq='customer']",name);pg.fill("[data-tmq='phone']",ph);pg.press("[data-tmq='phone']","Tab")
    pg.fill("[data-tmq='hno']","H.NO. 21");pg.fill("[data-tmq='area']","SAKET");pg.fill("[data-tmq='pin']","110017");pg.wait_for_timeout(300)
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.route("**/fontkit.umd.min.js",lambda r:r.fulfill(body=(NM/"@pdf-lib/fontkit/dist/fontkit.umd.js").read_bytes(),content_type="application/javascript"))
    pg.route("https://api.postalpincode.in/**",lambda r:r.abort());pg.on("dialog",lambda d:d.accept())
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3000)
    # ---------- 1: mixed products, floor-wise, 4-panel, duet, fixed ----------
    cust(pg,"FLOORWISE","9810011122")
    piece(pg,0,"GERMAN PLEATED MESH DOOR","BALCONY","GROUND FLOOR","240","230");res["rate0"]=pg.input_value("[data-tmr='0|r']")
    sel(pg,"0|op","C");sel(pg,"0|var","SLEEK");sel(pg,"0|cMsel","GREY")
    pg.click("[data-tmqadd]");pg.wait_for_timeout(300)
    piece(pg,1,"HONEYCOMB PARTITION DOOR","LIVING ROOM","1ST FLOOR","420","250");res["rate1"]=pg.input_value("[data-tmr='1|r']")
    sel(pg,"1|op","4P");res["p4def"]=[pg.input_value("[data-tmr='1|p4s']"),pg.input_value("[data-tmr='1|p4m']")];res["mt_before"]=pg.locator("[data-tmr='1|mt']").count()
    sel(pg,"1|p4m","M");res["mt_after"]=pg.locator("[data-tmr='1|mt']").count();sel(pg,"1|mt","pet");sel(pg,"1|cFsel","BEIGE");sel(pg,"1|cPsel","BROWN")
    pg.click("[data-tmqadd]");pg.wait_for_timeout(300)
    piece(pg,2,"DUET SYSTEM DOOR","BEDROOM","1ST FLOOR","100","215");sel(pg,"2|mt","ger");sel(pg,"2|op","RL");sel(pg,"2|cFsel","__O");pg.fill("[data-tmr='2|cF']","ivory");res["rate2"]=pg.input_value("[data-tmr='2|r']")
    pg.click("[data-tmqadd]");pg.wait_for_timeout(300)
    piece(pg,3,"FIXED MESH","STAIRS","2ND FLOOR","200","40");sel(pg,"3|mt","ss");res["rate3"]=pg.input_value("[data-tmr='3|r']");pg.fill("[data-tmr='3|r']","320");res["fixed_ops"]=pg.locator("[data-tmr='3|op']").count()
    pg.click("[data-tmqadd]");pg.wait_for_timeout(300)
    piece(pg,4,"CRYSTAL FOLDING DOOR","BALCONY","2ND FLOOR","240","230");sel(pg,"4|op","C");sel(pg,"4|cNsel","FROSTED")
    pg.click("[data-tmqacc]");pg.wait_for_timeout(300);sel(pg,"5|accsel",'SUBFRAME 1.00" X 2.50"');res["accunit"]=pg.input_value("[data-tmr='5|u']");pg.fill("[data-tmr='5|q']","14");pg.fill("[data-tmr='5|r']","45")
    pg.click("[data-tmqacc]");pg.wait_for_timeout(300);sel(pg,"6|accsel","TILT & TURN LOCK");res["lockunit"]=pg.input_value("[data-tmr='6|u']");pg.fill("[data-tmr='6|q']","2");pg.fill("[data-tmr='6|r']","650")
    pg.click("[data-tmqsave]");pg.wait_for_timeout(1500);pg.evaluate("(document.querySelector('#sheetRoot [data-close]')||{click(){}}).click()");pg.wait_for_timeout(300)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));Q=db["lkt"]["qreq"]["uG"];q1=[v for v in Q.values() if v["d"]["customer"]=="FLOORWISE"]
    res["saved1"]=bool(q1)
    if q1:
        d=q1[0]["d"];res["rows1"]=[{k:r.get(k) for k in ["d","mt","op","var","p4s","p4m","col","fl","r","u","q"]} for r in d["rows"]]
        r=pg.evaluate("async d=>{const by=await __svPdf.lux(d);let s='';for(const x of by)s+=String.fromCharCode(x);return btoa(s)}",d);open("/tmp/qform2a.pdf","wb").write(base64.b64decode(r))
    # ---------- 2: mesh options → customer picks SS ----------
    pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(2500)
    cust(pg,"OPTIONS","9810011133");sel(pg,"0|prod","POLYESTER FIBRE PLEATED MESH DOOR");sel(pg,"0|locsel","__O");pg.fill("[data-tmr='0|loc']","MAIN DOOR");sel(pg,"0|op","LR");pg.fill("[data-tmr='0|uw']","100");pg.fill("[data-tmr='0|uh']","215")
    pg.click("[data-tmqadd]");pg.wait_for_timeout(300);sel(pg,"1|prod","HONEYCOMB PARTITION DOOR");sel(pg,"1|locsel","__O");pg.fill("[data-tmr='1|loc']","LIVING");sel(pg,"1|op","C");sel(pg,"1|cFsel","IVORY");pg.fill("[data-tmr='1|uw']","150");pg.fill("[data-tmr='1|uh']","240")
    pg.click("details[data-tmfold='cmp']>summary");pg.wait_for_timeout(200)
    for k in ["poly","pet","ss"]:pg.click(f"[data-tmcmp='{k}']");pg.wait_for_timeout(250)
    res["sum"]=pg.inner_text("#tmsum").replace("\n"," | ")
    pg.click("[data-tmqsave]");pg.wait_for_timeout(1500);pg.evaluate("(document.querySelector('#sheetRoot [data-close]')||{click(){}}).click()");pg.wait_for_timeout(300)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));Q=db["lkt"]["qreq"]["uG"];q2=[(i,v) for i,v in Q.items() if v["d"]["customer"]=="OPTIONS"]
    res["saved2"]=bool(q2)
    if q2:
        i2,v2=q2[0];res["cmp"]=v2["d"].get("cmp");res["rowsA"]=[r["d"] for r in v2["d"]["rows"]]
        res["pickbtns"]=pg.locator(f"[data-tmqpick^='{i2}|']").count()
        pg.click(f"[data-tmqfin='{i2}']");pg.wait_for_timeout(400);res["finblock"]=pg.inner_text("#toast") if pg.locator("#toast").count() else ""
        r=pg.evaluate("async d=>{const by=await __svPdf.lux(d);let s='';for(const x of by)s+=String.fromCharCode(x);return btoa(s)}",v2["d"]);open("/tmp/qform2b.pdf","wb").write(base64.b64decode(r))
        pg.click(f"[data-tmqpick='{i2}|ss']");pg.wait_for_timeout(1500)
        db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));v3=db["lkt"]["qreq"]["uG"][i2]
        res["picked"]={"cmp":v3["d"].get("cmp"),"pick":(v3["d"].get("cmpPick") or {}).get("k"),"rows":[(r["d"],r["r"],r.get("mt")) for r in v3["d"]["rows"]],"no":v3["no"]==v2["no"],"status":v3["status"]}
    b.close()
print(json.dumps(res,indent=0))
R=res
ok=(R.get("rate0")=="275" and R.get("rate1")=="350" and R.get("p4def")==["H","H"] and R.get("mt_before")==0 and R.get("mt_after")==1 and R.get("rate2")=="500" and R.get("rate3")=="" and R.get("fixed_ops")==0 and R.get("saved1")
    and R["rows1"][1]["p4m"]=="M" and R["rows1"][1]["mt"]=="pet" and R["rows1"][1]["col"]=="BROWN / GREY / BEIGE" and R["rows1"][2]["col"]=="BROWN / GREY / IVORY" and R["rows1"][1]["var"] in (None,"") and R["rows1"][1]["op"]=="4P" and R["rows1"][0]["var"]=="SLEEK" and R["rows1"][0]["col"]=="WHITE / GREY" and R["rows1"][3]["fl"]=="2ND FLOOR"
    and R["rows1"][4]["col"].endswith("/ FROSTED") and R["rows1"][4]["var"]=="FROSTED" and R.get("accunit")=="RFT" and R.get("lockunit")=="PCS" and R["rows1"][5]["d"]=='SUBFRAME 1.00" X 2.50"' and R["rows1"][5]["u"]=="RFT"
    and R.get("cmp")==["poly","pet","ss"] and R.get("pickbtns")==3 and "option" in R.get("finblock","").lower() and R["picked"]["cmp"] is None and R["picked"]["pick"]=="ss" and list(R["picked"]["rows"][0])==["SS (STAINLESS STEEL) PLEATED MESH DOOR","320","ss"] and R["picked"]["rows"][1][0]=="HONEYCOMB PARTITION DOOR" and R["picked"]["no"])
chk={"rates":(R.get("rate0"),R.get("rate1"),R.get("rate2"),R.get("rate3")),"p4def":R.get("p4def"),"mt":(R.get("mt_before"),R.get("mt_after")),"picked":R.get("picked"),"fin":R.get("finblock"),"pb":R.get("pickbtns")}
print("QFORM2 OK" if ok else "QFORM2 FAIL "+json.dumps(chk));print("ERRORS:",[e for e in errors if "404" not in e and "postalpincode" not in e and "ERR_FAILED" not in e][:6])
