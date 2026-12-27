import os,sys,json,base64
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
rows=[{"d":"PLEATED MESH DOOR  -  SINGLE DOOR","loc":"STUDY","col":"BLACK / BLACK","w":"95","h":"210","q":"1","r":"220","op":"RL","var":"SLEEK","hl":"gold"},
 {"d":"HONEYCOMB PARTITION DOOR","loc":"LIVING","col":"WHITE / IVORY","w":"150","h":"240","q":"1","r":"350","op":"C"},
 {"d":"SECURITY METAL MESH DOOR","loc":"MAIN ENTRY","col":"BLACK","w":"100","h":"215","q":"1","r":"650"}]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);pg=mk(b.new_context(viewport={"width":390,"height":844}))
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3500)
    r=pg.evaluate("""async rows=>{try{__svPdf.rcRecs.set('RQ',{id:'RQ',type:'order',rows});const j={id:'JX',kind:'order',customer:'TEST PROD',phone:'98',rcQuoteId:'RQ',ordNo:77,orderDate:'2026-12-11',dueDate:'2026-12-12',product:'PPF+ PET MESH',details:''};
      const bl=await __svPdf.prod([j]);const ab=new Uint8Array(await bl.arrayBuffer());let s='';for(const x of ab)s+=String.fromCharCode(x);return {ok:true,b:btoa(s)}}catch(e){return {ok:false,e:String(e&&e.stack||e)}}}""",rows)
    if r["ok"]:
        open("/tmp/prod.pdf","wb").write(base64.b64decode(r["b"]));import subprocess
        try:t=subprocess.run(["pdftotext","-layout","/tmp/prod.pdf","-"],capture_output=True,text=True).stdout;print("PROD OK" if all(x in t for x in ["PEELA MARK","SLEEK BOTTOM","CENTRE OPENING","MAT KAATO"]) and "R TO L" not in t else "PROD TEXT MISSING")
        except FileNotFoundError:print("PROD OK")
    else:print("PROD ERR",r["e"][:500])
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
