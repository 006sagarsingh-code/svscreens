"""Business-rules guard (blueprint v2 "verify app follows Sagar's rules"): locks the rules that already live in the app
so a future change cannot silently break them. Read-only checks – no calculation or money code is changed.
- min chargeable area: pleated mesh / honeycomb / invisible grill 11 sq.ft, security / crystal 21 sq.ft
- a normal-size row is billed on its real (slab) area, not the minimum
- default discount = 0 (empty discount field gives 0 off)
- quotation valid 30 days (validTill = date + 30, printed in the PDF terms)"""
import os,sys,json
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
def row(d,w,h): return {"d":d,"loc":"TEST","col":"WHITE","w":str(w),"h":str(h),"q":"1","r":"100"}
ROWS=[row("PLEATED MESH WINDOW",50,50),row("HONEYCOMB PARTITION DOOR",50,50),row("INVISIBLE GRILL",50,50),
      row("SECURITY METAL MESH DOOR",50,50),row("CRYSTAL FOLDING DOOR",50,50),row("POLYESTER FIBRE PLEATED MESH DOOR",240,230)]
Q={"type":"quote","no":"T1","date":today,"customer":"TEST CUSTOMER","phone":"9000000000","area":"Test","city":"Test","state":"Delhi","pin":"110001",
   "band":"POLYESTER FIBRE MESH 65 GSM  -  JINDAL ALUMINIUM SECTIONS","rows":ROWS,"inst":"FREE","trans":"FREE","sil":"FREE","disc":"","recv":"","modes":[],"advPct":25}
JS="""d=>{d=JSON.parse(d);const c=__svPdf.rcCalc(d);const rs=(c.rows||[]).map(r=>Number(r.area??r.sq??r.a2??0));
 return {areas:rs,disc:Number(c.disc)||0,grand:c.grand,keys:Object.keys((c.rows||[])[0]||{})}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3500)
    r=pg.evaluate(JS,json.dumps(Q))
    b.close()
src=(WEB/'lekha/team.html').read_text()
print("KEYS:",r["keys"])
print("AREAS:",r["areas"],"| DISC:",r["disc"],"| GRAND:",r["grand"])
v30=("addDay(d.date||today(),30)" in src) and ("valid for 30 days" in src)
print("VALID30:",v30)
errs=[e for e in errors if "404" not in e and "vibrate" not in e][:6];print("ERRORS:",errs)
a=r["areas"]
ok=(len(a)==6 and a[:3]==[11,11,11] and a[3:5]==[21,21] and a[5]>21 and r["disc"]==0 and r["grand"]>0 and v30 and not errs)
print("RULES OK" if ok else "RULES FAIL")
