import os,sys,json,base64,subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
# Schedule PDF: DHYAAN box + glowing flags per site (double / 4-panel / sleek / German / fixed / duet / add-ons)
ROWS=[{"d":"GERMAN PLEATED MESH DOOR","op":"C","var":"SLEEK","cP":"WHITE","cM":"GREY","col":"WHITE / GREY","w":"240","h":"230","q":"1"},
 {"d":"HONEYCOMB PARTITION DOOR","op":"4P","p4s":"H","p4m":"M","mt":"pet","col":"BROWN / BLACK / BEIGE","w":"420","h":"250","q":"1"},
 {"d":"FIXED MESH","mt":"ss","col":"BLACK / BLACK","w":"200","h":"40","q":"1"},
 {"d":"ALUMINIUM SUBFRAME 1\" X 1\"","acc":1,"u":"PCS","q":"2","w":"","h":""}]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);pg=mk(b.new_context(viewport={"width":390,"height":844}))
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3500)
    r=pg.evaluate("""async R=>{try{const P=__svPdf;P.rcRecs.set('RS1',{id:'RS1',type:'order',rows:R});P.rcRecs.set('RS2',{id:'RS2',type:'order',rows:[{d:'PP / PET PLEATED MESH DOOR',op:'LR',col:'WHITE / BLACK',w:'100',h:'210',q:'1'}]});
      P.jobs.clear();P.jobs.set('S1',{id:'S1',kind:'order',status:'open',customer:'MR. SHARMA',phone:'+91-98100 00001',address:'B-12, SAKET, NEW DELHI',dueDate:'2026-12-20',dueTime:'10:00',rcQuoteId:'RS1',product:'GERMAN',materials:[]});
      P.jobs.set('S2',{id:'S2',kind:'order',status:'open',customer:'MS. GUPTA',phone:'+91-98100 00002',address:'DLF PHASE 4, GURUGRAM',dueDate:'2026-12-20',dueTime:'14:00',rcQuoteId:'RS2',product:'PET',materials:[]});
      const bl=await P.sched('2026-12-20');const ab=new Uint8Array(await bl.arrayBuffer());let s='';for(const x of ab)s+=String.fromCharCode(x);return {ok:true,b:btoa(s)}}catch(e){return {ok:false,e:String(e&&e.stack||e)}}}""",ROWS)
    if r["ok"]:
        open("/tmp/sched4.pdf","wb").write(base64.b64decode(r["b"]));import shutil
        if not shutil.which("pdftotext"):print("%s OK (pdf made; pdftotext not installed here)"%"SCHED4");raise SystemExit
        t=subprocess.run(["pdftotext","-layout","/tmp/sched4.pdf","-"],capture_output=True,text=True).stdout
        need=["DHYAAN","1 GERMAN MESH (NAYA)","4-PANEL: SIDE HONEYCOMB","1 FIXED MESH","1 SLEEK BOTTOM","1 DOUBLE DOOR","+ ALUMINIUM SUBFRAME"];miss=[x for x in need if x not in t]
        print("SCHED4 OK" if not miss else "SCHED4 MISSING "+str(miss))
    else:print("SCHED4 ERR",r["e"][:800])
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
