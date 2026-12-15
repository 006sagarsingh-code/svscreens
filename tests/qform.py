import os,sys,json,time,base64
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.route("**/fontkit.umd.min.js",lambda r:r.fulfill(body=(NM/"@pdf-lib/fontkit/dist/fontkit.umd.js").read_bytes(),content_type="application/javascript"))
    pg.route("https://api.postalpincode.in/**",lambda r:r.abort())
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3000)
    pg.click("[data-tmqnew]");pg.wait_for_timeout(400)
    pg.select_option("[data-tmq='title']","MR.");pg.fill("[data-tmq='customer']","NAZIM");pg.fill("[data-tmq='phone']","8449980459");pg.press("[data-tmq='phone']","Tab")
    ph=pg.input_value("[data-tmq='phone']")
    pg.fill("[data-tmq='hno']","H.NO. 21");pg.fill("[data-tmq='pin']","110076");pg.wait_for_timeout(800)
    city=pg.input_value("[data-tmq='city']");st=pg.input_value("[data-tmq='state']")
    pg.fill("[data-tmq='area']","");pg.type("[data-tmq='area']","MADAN");pg.wait_for_timeout(900)
    opts=pg.locator(".svdd button").count();pg.click(".svdd button >> nth=0");pg.wait_for_timeout(300)
    area=pg.input_value("[data-tmq='area']")
    pg.fill("[data-tmr='0|uw']","112");pg.fill("[data-tmr='0|uh']","102.5")
    pg.click("[data-tmqsave]");pg.wait_for_timeout(500);t1=pg.inner_text("#toast") if pg.locator("#toast").count() else ""
    pg.select_option("[data-tmr='0|locsel']","__O");pg.wait_for_timeout(300);pg.fill("[data-tmr='0|loc']","STUDY ROOM")
    pg.select_option("[data-tmr='0|op']","LR");pg.wait_for_timeout(300)
    pg.click("[data-tmqacc]");pg.wait_for_timeout(300);pg.select_option("[data-tmr='1|accsel']","__O");pg.wait_for_timeout(300);pg.fill("[data-tmr='1|d']",'ALUMINIUM SUBFRAME 1" X 1"');pg.fill("[data-tmr='1|q']","2");pg.select_option("[data-tmr='1|u']","PCS");pg.fill("[data-tmr='1|r']","600")
    pg.fill("[data-tmq='trans']","500");pg.fill("[data-tmq='sil']","250");pg.click("[data-tmch='inst|rule']");pg.wait_for_timeout(300)
    summ=pg.inner_text("#tmsum").replace("\n"," | ")
    pg.click("[data-tmqsave]");pg.wait_for_timeout(1500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));q=db["lkt"]["qreq"]["uG"];qid=list(q)[0];d=q[qid]["d"]
    print("PH",ph,"CITY",city,st,"OPTS",opts,"AREA",area)
    print("TOAST1",t1[-80:]);print("SUM",summ)
    print("REC",json.dumps({k:d.get(k) for k in ["title","customer","phone","hno","area","city","state","pin","addr","inst","trans","sil"]}));print("ROWS",json.dumps([{k:r.get(k) for k in ["d","loc","u","q","r","acc"]} for r in d["rows"]]))
    r=pg.evaluate("async d=>{d.no=d.no||'1600';const C=__svPdf.rcCalc(d);const by=await __svPdf.lux(d);let s='';for(const x of by)s+=String.fromCharCode(x);return {b:btoa(s),g:C.grand,sil:C.sil}}",d)
    open("/tmp/qform.pdf","wb").write(base64.b64decode(r["b"]));print("GRAND",r["g"],"SIL",r["sil"])
    b.close()
ok=ph=="+91 84499 80459" and city=="NEW DELHI" and opts>=1 and "MADANPUR" in area and d["rows"][0]["loc"]=="STUDY ROOM" and d["rows"][1].get("u")=="PCS" and d.get("sil")=="250" and "MADANPUR KHADAR" in d["addr"] and r["sil"]==25000
print("QFORM OK" if ok else "QFORM FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "postalpincode" not in e and "ERR_FAILED" not in e][:6])
