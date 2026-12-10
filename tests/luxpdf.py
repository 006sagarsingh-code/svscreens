import os,sys,json,time,base64
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000)
rows=[{"d":"PLEATED MESH DOOR  -  SINGLE DOOR","loc":"MASTER BEDROOM","col":"WHITE / BLACK","w":"91.4","h":"213.4","q":"1","r":"220"},
 {"d":"PLEATED MESH DOOR  -  DOUBLE DOOR","loc":"BALCONY","col":"BROWN / BLACK","w":"182.9","h":"220","q":"1","r":"220"},
 {"d":"PLEATED MESH WINDOW","loc":"KITCHEN","col":"WHITE / WHITE","w":"120","h":"110","q":"2","r":"220"},
 {"d":"HONEYCOMB PARTITION DOOR","loc":"LIVING ROOM","col":"GREY / BLACK","w":"150","h":"240","q":"1","r":"350"},
 {"d":'SUBFRAME 0.75" X 0.75"  -  265 CM',"loc":"","col":"WHITE","w":"","h":"","q":"4","r":"450"}]
rows=rows[:2]+[
 {"d":"PLEATED MESH DOOR  -  SINGLE DOOR","loc":"STUDY","col":"BLACK / BLACK","w":"95","h":"210","q":"1","r":"220","op":"RL","var":"SLEEK","hl":"gold"},
 {"d":"PLEATED MESH DOOR (FOUR PANEL)","loc":"BALCONY FULL","col":"WHITE / GREY","w":"360","h":"240","q":"1","r":"220"},
 {"d":"HONEYCOMB PARTITION DOOR","loc":"LIVING ROOM","col":"WHITE / IVORY","w":"150","h":"240","q":"1","r":"350","op":"C"},
 {"d":"DUET SYSTEM DOOR","loc":"BEDROOM 2","col":"BROWN / BLACK / BEIGE","w":"100","h":"215","q":"1","r":"500"},
 {"d":"HONEYCOMB + PLEATED MESH PANEL","loc":"DINING","col":"WHITE / BLACK / GREY","w":"180","h":"230","q":"1","r":"420"},
 {"d":"CRYSTAL FOLDING DOOR (FROSTED)","loc":"BATH","col":"WHITE","w":"240","h":"230","q":"1","r":"900","var":"FROSTED"},
 {"d":"SECURITY METAL MESH DOOR","loc":"MAIN ENTRY","col":"BLACK","w":"100","h":"215","q":"1","r":"650","op":"HL"},
 {"d":"PLEATED MESH WINDOW","loc":"KITCHEN","col":"WHITE / WHITE","w":"120","h":"110","q":"2","r":"220"},
 {"d":'SUBFRAME 0.75" X 0.75"  -  265 CM',"loc":"","col":"WHITE","w":"","h":"","q":"4","r":"450"}]
D={"type":"quote","no":"1702","date":today,"customer":"MR. ROHAN MEHTA","phone":"9811122233","addr":"C-12, SECTOR 45, NEAR GALLERIA MARKET, GURUGRAM, HARYANA 122003","mBy":"GOVIND CHAUDHARY","mDate":today,"iDate":"","notes":"","band":"PPF+ PET MESH 85 GSM  -  JINDAL ALUMINIUM SECTIONS","rows":rows,"inst":"FREE","trans":"FREE","disc":"1500","recv":"","modes":[],"exec":"GOVIND CHAUDHARY","execPhone":"9811100000","stamp":True,"visit":"249"}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.route("**/fontkit.umd.min.js",lambda r:r.fulfill(body=(NM/"@pdf-lib/fontkit/dist/fontkit.umd.js").read_bytes(),content_type="application/javascript"));pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3500)
    out={}
    for t in ["quote","order","final"]:
        dd=dict(D);dd["type"]=t
        if t!="quote":dd["recv"]="20000";dd["iDate"]=today
        r=pg.evaluate("async d=>{try{const C=__svPdf.rcCalc(d);const by=await __svPdf.rcPdf(d);let s='';for(const x of by)s+=String.fromCharCode(x);const pc=(await PDFLib.PDFDocument.load(by)).getPageCount();return {ok:true,b:btoa(s),grand:C.grand,lux:'ok',pc}}catch(e){return {ok:false,e:String(e&&e.stack||e)}}}",dd)
        if not r["ok"]:print("ERR",t,r["e"][:600]);continue
        open(f"/tmp/lux_{t}.pdf","wb").write(base64.b64decode(r["b"]));print("PDF",t,"grand",r["grand"],r["lux"]);print("PAGES",t,r["pc"])
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
