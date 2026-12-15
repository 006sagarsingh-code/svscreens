import os,sys,json,time,base64
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
NZ=[{"d":"PLEATED MESH DOOR  -  DOUBLE DOOR","loc":"MAIN ENTRANCE","col":"","w":"284.5","h":"260.3","q":"1","r":"180"},
 {"d":"PLEATED MESH DOOR  -  SINGLE DOOR","loc":"SIDE OPENING","col":"","w":"30.5","h":"236.9","q":"1","r":"180"},
 {"d":"PLEATED MESH DOOR  -  DOUBLE DOOR","loc":"BALCONY","col":"","w":"213.4","h":"259.1","q":"1","r":"180"}]
BASE={"type":"quote","no":"1719","date":today,"customer":"MR. NAZIM","phone":"8449980459","addr":"","hno":"","area":"Madanpur Khadar","city":"New Delhi","state":"Delhi","pin":"110076","mBy":"PAWAN RAJAN","mDate":today,"iDate":"","notes":"","band":"POLYESTER FIBRE MESH 65 GSM  -  JINDAL ALUMINIUM SECTIONS","rows":NZ,"inst":"600","trans":"FREE","sil":"FREE","disc":"","recv":"","modes":[],"exec":"SAGAR SINGH","execPhone":"","stamp":True,"advPct":25}
MIX=[dict(NZ[0],col="WHITE / BLACK"),{"d":"HONEYCOMB PARTITION DOOR","loc":"LIVING ROOM","col":"BLACK / IVORY","w":"150","h":"240","q":"1","r":"350","op":"C"},
 {"d":"DUET SYSTEM DOOR","loc":"BEDROOM 2","col":"BROWN / BLACK / BEIGE","w":"100","h":"215","q":"1","r":"500"},{"d":"CRYSTAL FOLDING DOOR","loc":"BALCONY","col":"BLACK","w":"240","h":"230","q":"1","r":"900"},
 {"d":"SECURITY METAL MESH DOOR","loc":"MAIN ENTRY","col":"BLACK","w":"100","h":"215","q":"1","r":"650"},{"d":"PLEATED MESH WINDOW","loc":"KITCHEN","col":"WHITE / GREY","w":"120","h":"110","q":"2","r":"220","op":"RL"},
 {"d":"PLEATED MESH DOOR (FREEDOM TWO-WAY) WITH EXTRA LONG DESCRIPTION FOR TEST","loc":"STUDY ROOM UPPER FLOOR","col":"WOODEN / BLACK","w":"95","h":"210","q":"1","r":"220"}]
ACC=[{"d":'ALUMINIUM SUBFRAME 1" X 1"',"loc":"","col":"WHITE","w":"","h":"","q":"2","r":"600","u":"PCS"},{"d":"SS-304 BEADING","loc":"","col":"","w":"","h":"","q":"12.5","r":"45","u":"RFT"}]
cases={"nazim":BASE}
which=sys.argv[1:] or ["nazim"]
for n in [1,4,7,12]:
    rr=(MIX*3)[:n];cases[f"i{n}"]=dict(BASE,rows=rr,customer="MRS. ANITA SHARMA-KAPOOR",trans="800",sil="350",hno="H.No. 12-B",street="Ridgewood Estate, DLF Phase 4",area="Gurugram",city="Gurugram",state="Haryana",pin="122009")
CFG=[{"d":"GERMAN PLEATED MESH DOOR  -  DOUBLE DOOR","loc":"BALCONY","col":"WHITE / GREY","w":"240","h":"230","q":"1","r":"450","op":"C","var":"SLEEK"},
 {"d":"PLEATED MESH DOOR  -  SINGLE DOOR","loc":"MAIN ENTRANCE","col":"BLACK / BLACK","w":"120","h":"215","q":"1","r":"220","op":"TW"},
 {"d":"PLEATED MESH DOOR","loc":"LIVING ROOM","col":"BROWN / BLACK / IVORY","w":"300","h":"240","q":"1","r":"350","op":"4P"},
 {"d":"GERMAN PLEATED MESH DOOR  -  SINGLE DOOR","loc":"KITCHEN","col":"IVORY / GREY","w":"90","h":"210","q":"1","r":"450","op":"RL","var":"SLEEK"}]
cases["cfg"]=dict(BASE,rows=CFG,band="GERMAN PLEATED MESH 95 GSM  -  JINDAL ALUMINIUM SECTIONS")
NEW=[{"d":"PP / PET PLEATED MESH DOOR","loc":"MAIN ENTRANCE","fl":"GROUND FLOOR","cP":"WHITE","cM":"BLACK","col":"WHITE / BLACK","w":"240","h":"230","q":"1","r":"220","op":"C","var":"SLEEK"},
 {"d":"HONEYCOMB PARTITION DOOR","loc":"LIVING ROOM","fl":"GROUND FLOOR","op":"4P","p4s":"H","p4m":"M","mt":"ger","cP":"BROWN","cM":"GREY","cF":"BEIGE","col":"BROWN / GREY / BEIGE","w":"420","h":"250","q":"1","r":"350"},
 {"d":"GERMAN PLEATED MESH DOOR","loc":"BALCONY","fl":"1ST FLOOR","op":"4P","p4s":"M","p4m":"M","cP":"BLACK","cM":"GREY","col":"BLACK / GREY","w":"400","h":"240","q":"1","r":"275"},
 {"d":"HONEYCOMB PARTITION DOOR","loc":"STUDY ROOM","fl":"1ST FLOOR","op":"4P","p4s":"H","p4m":"H","cP":"WHITE","cF":"GREY","col":"WHITE / GREY","w":"380","h":"240","q":"1","r":"350"},
 {"d":"DUET SYSTEM DOOR","loc":"BEDROOM","fl":"2ND FLOOR","mt":"pet","op":"RL","cP":"WHITE","cM":"BLACK","cF":"IVORY","col":"WHITE / BLACK / IVORY","w":"100","h":"215","q":"1","r":"500"},
 {"d":"FIXED MESH","loc":"KITCHEN","fl":"2ND FLOOR","mt":"ss","cP":"BLACK","cM":"BLACK","col":"BLACK / BLACK","w":"200","h":"40","q":"1","r":"320"},
 {"d":"SS (STAINLESS STEEL) PLEATED MESH DOOR","loc":"TERRACE","fl":"TERRACE","op":"TW","var":"SLEEK","cP":"BLACK","cM":"BLACK","col":"BLACK / BLACK","w":"120","h":"215","q":"1","r":"320"}]
cases["new"]=dict(BASE,rows=NEW,trans="500",band="PPF+ PET MESH 85 GSM  -  JINDAL ALUMINIUM SECTIONS")
OPTR=[{"d":"POLYESTER FIBRE PLEATED MESH DOOR","loc":"MAIN ENTRANCE","cP":"WHITE","cM":"BLACK","col":"WHITE / BLACK","w":"240","h":"230","q":"1","r":"200","op":"C"},
 {"d":"POLYESTER FIBRE PLEATED MESH WINDOW","loc":"KITCHEN","cP":"WHITE","cM":"BLACK","col":"WHITE / BLACK","w":"120","h":"110","q":"2","r":"200","op":"C"},
 {"d":"HONEYCOMB PARTITION DOOR","loc":"LIVING ROOM","cP":"BLACK","cF":"IVORY","col":"BLACK / IVORY","w":"150","h":"240","q":"1","r":"350","op":"C"},
 {"d":"FIXED MESH","loc":"STAIRS","mt":"poly","cP":"WHITE","cM":"BLACK","col":"WHITE / BLACK","w":"90","h":"60","q":"1","r":"200"}]
cases["opt"]=dict(BASE,rows=OPTR+ACC,cmp=["poly","pet","ss","ger"],cmpR={"poly":"200","pet":"220","ss":"320","ger":"275"},band="POLYESTER FIBRE MESH 65 GSM  -  JINDAL ALUMINIUM SECTIONS",inst="1000")
cases["opt2"]=dict(BASE,rows=OPTR[:2],cmp=["pet","ger"],band="POLYESTER FIBRE MESH 65 GSM  -  JINDAL ALUMINIUM SECTIONS")
cases["acc"]=dict(BASE,rows=NZ+ACC)
cases["order"]=dict(BASE,type="order",recv="8000",iDate=today,rows=MIX[:3])
cases["final"]=dict(BASE,type="final",recv="27825",iDate=today)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.route("**/fontkit.umd.min.js",lambda r:r.fulfill(body=(NM/"@pdf-lib/fontkit/dist/fontkit.umd.js").read_bytes(),content_type="application/javascript"));pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3500)
    for k in which:
        dd=cases[k]
        r=pg.evaluate("async d=>{try{const C=__svPdf.rcCalc(d);const by=await __svPdf.lux(d);let s='';for(const x of by)s+=String.fromCharCode(x);return {ok:true,b:btoa(s),grand:C.grand}}catch(e){return {ok:false,e:String(e&&e.stack||e)}}}",dd)
        if not r["ok"]:print("ERR",k,r["e"][:900]);continue
        open(f"/tmp/q_{k}.pdf","wb").write(base64.b64decode(r["b"]));print("PDF",k,"grand",r["grand"])
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
