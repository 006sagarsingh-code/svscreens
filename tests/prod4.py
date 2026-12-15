import os,sys,json,base64,subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
# Real orders from Sagar's 15 Dec production sheet (old text-only rows) + the new structured rows
JOBS=[
 ("SABBINA",[{"d":"(GERMAN) PLEATED MESH DOOR - SINGLE DOOR","col":"WHITE / GREY","w":"91","h":"221","q":"1"},{"d":"(GERMAN) PLEATED MESH DOOR - SINGLE DOOR","col":"WHITE / GREY","w":"80.5","h":"220.5","q":"1"}],"GERMAN"),
 ("ANJANI JAIN",[{"d":"DUET SYSTEM - ((HONEYCOMB + POLYESTER PP MESH))","col":"BROWN / GREY / BROWN","w":"154","h":"306.5","q":"2"}],"DUET"),
 ("RITI SINGH",[{"d":"PLEATED MESH DOOR - (DOUBLE DOOR)","col":"BLACK / GREY","w":"358","h":"164.5","q":"1"},{"d":"FIXED MESH","col":"BLACK / GREY","w":"358","h":"31","q":"1"}],"POLYESTER"),
 ("SARITA VIHAR",[{"d":"FOUR PANEL - (DOUBLE DOOR MESH + TWO WAY MESH)","col":"WHITE / GREY","w":"450","h":"260.2","q":"1"}],"PET"),
 ("NEW FORMAT",[
   {"d":"GERMAN PLEATED MESH DOOR","op":"C","var":"SLEEK","cP":"WHITE","cM":"GREY","col":"WHITE / GREY","w":"240","h":"230","q":"1","fl":"GROUND FLOOR","loc":"BALCONY"},
   {"d":"HONEYCOMB PARTITION DOOR","op":"4P","p4s":"H","p4m":"M","mt":"pet","cP":"BROWN","cM":"BLACK","cF":"BEIGE","col":"BROWN / BLACK / BEIGE","w":"420","h":"250","q":"1","fl":"GROUND FLOOR","loc":"LIVING ROOM"},
   {"d":"PP / PET PLEATED MESH DOOR","op":"4P","p4s":"M","p4m":"M","cP":"WHITE","cM":"BLACK","col":"WHITE / BLACK","w":"400","h":"240","q":"1","fl":"1ST FLOOR","loc":"TERRACE DOOR"},
   {"d":"HONEYCOMB PARTITION DOOR","op":"4P","p4s":"H","p4m":"H","cP":"BLACK","cF":"GREY","col":"BLACK / GREY","w":"380","h":"240","q":"1","fl":"1ST FLOOR"},
   {"d":"DUET SYSTEM DOOR","mt":"ger","op":"LR","cP":"WHITE","cM":"BLACK","cF":"IVORY","col":"WHITE / BLACK / IVORY","w":"100","h":"215","q":"1","fl":"2ND FLOOR"},
   {"d":"FIXED MESH","mt":"ss","cP":"BLACK","cM":"BLACK","col":"BLACK / BLACK","w":"200","h":"40","q":"1","fl":"2ND FLOOR"},
   {"d":"SS (STAINLESS STEEL) PLEATED MESH DOOR","op":"TW","cP":"BLACK","cM":"BLACK","col":"BLACK / BLACK","w":"120","h":"215","q":"1","fl":"2ND FLOOR"},
   {"d":"ALUMINIUM SUBFRAME 1\" X 1\"","acc":1,"u":"PCS","q":"2","w":"","h":""}],""),
]
NEED=["GERMAN MESH 95 GSM (NAYA ITEM)","DUET:","HONEYCOMB FABRIC","FIXED MESH · PLEATED NAHI","!! 1 FIXED MESH","SIDE:","BEECH:","NO CENTRE BAR","10 MM SLEEK BOTTOM","DOUBLE DOOR · CENTRE OPENING","FREEDOM TWO-WAY","GROUND FLOOR","FLOOR-WISE","!! 2 GERMAN","FIXED · SS-304 MESH","HONEYCOMB + PET MESH · 4 PANEL","DUET · HONEYCOMB +"]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);pg=mk(b.new_context(viewport={"width":390,"height":844}))
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3500)
    r=pg.evaluate("""async JOBS=>{try{const L=JOBS.map(([c,rows,prod],i)=>{__svPdf.rcRecs.set('RQ'+i,{id:'RQ'+i,type:'order',rows});return {id:'JX'+i,kind:'order',customer:c,phone:'+91-98100 0000'+i,rcQuoteId:'RQ'+i,ordNo:95+i,orderDate:'2026-12-11',dueDate:'2026-12-20',product:prod,details:'',quoteNo:'SVS/26-27/'+(1700+i)}});
      const bl=await __svPdf.prod(L);const ab=new Uint8Array(await bl.arrayBuffer());let s='';for(const x of ab)s+=String.fromCharCode(x);return {ok:true,b:btoa(s)}}catch(e){return {ok:false,e:String(e&&e.stack||e)}}}""",JOBS)
    if r["ok"]:
        open("/tmp/prod4.pdf","wb").write(base64.b64decode(r["b"]))
        import shutil
        if not shutil.which("pdftotext"):print("%s OK (pdf made; pdftotext not installed here)"%"PROD4");raise SystemExit
        t=subprocess.run(["pdftotext","-layout","/tmp/prod4.pdf","-"],capture_output=True,text=True).stdout
        miss=[x for x in NEED if x not in t];bad=[x for x in ["HC SIDES · MESH MIDDLE"] if x in t]
        print("PROD4 OK" if not miss and not bad else "PROD4 MISSING "+str(miss)+" BAD "+str(bad))
    else:print("PROD4 ERR",r["e"][:900])
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
