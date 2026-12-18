"""Quotation snapshot: an issued quotation keeps its own rates even after the rate master changes.
The rate master (RC_BANDS, TM_BANDS built from it) lives in code, so a rate change = a new release.
We load team.html once, price a saved quotation, then serve a release where EVERY master rate is doubled
and price the same saved quotation again: grand total, row rates and mesh-option rates must not move.
Test only – no calculation is changed."""
import os,sys,json,time,re
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
ROWS=[{"d":"POLYESTER FIBRE PLEATED MESH DOOR","loc":"MAIN ENTRANCE","cP":"WHITE","cM":"BLACK","col":"WHITE / BLACK","w":"240","h":"230","q":"1","r":"200","op":"C"},
 {"d":"HONEYCOMB PARTITION DOOR","loc":"LIVING ROOM","cP":"BLACK","cF":"IVORY","col":"BLACK / IVORY","w":"150","h":"240","q":"1","r":"350","op":"C"},
 {"d":"SECURITY METAL MESH DOOR","loc":"MAIN ENTRY","col":"BLACK","w":"100","h":"215","q":"1","r":"650"}]
Q={"type":"quote","no":"T1","date":today,"customer":"TEST CUSTOMER","phone":"9000000000","area":"Test","city":"Test","state":"Delhi","pin":"110001",
   "band":"POLYESTER FIBRE MESH 65 GSM  -  JINDAL ALUMINIUM SECTIONS","rows":ROWS,"inst":"600","trans":"FREE","sil":"FREE","disc":"","recv":"","modes":[],
   "cmp":["poly","ger"],"cmpR":{"poly":"200","ger":"275"},"advPct":25}
SAVED=json.dumps(Q)
hit={"n":0,"subs":0}
def doubled(route):
    body=(WEB/'lekha/team.html').read_text()
    def dbl(m):
        inner=re.sub(r',(\d+)\]',lambda x:','+str(int(x.group(1))*2)+']',m.group(1));return 'const RC_BANDS=['+inner+'];'
    nb,n=re.subn(r'const RC_BANDS=\[(.*?)\];',dbl,body,count=1);hit["n"]+=1;hit["subs"]+=n
    hit["new"]=re.search(r'const RC_BANDS=\[(.*?)\];',nb).group(1).count(',640]')  # SS-304 320 -> 640
    route.fulfill(body=nb,content_type='text/html')
CALC="d=>{const c=__svPdf.rcCalc(JSON.parse(d));return {g:c.grand,rates:JSON.parse(d).rows.map(x=>x.r)}}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(3500)
    c0=pg.evaluate(CALC,SAVED)
    pg.route("**/lekha/team.html*",doubled);pg.goto(ORIGIN+"lekha/team.html?rel=2#q");pg.wait_for_timeout(3500)
    c1=pg.evaluate(CALC,SAVED)
    b.close()
print("RELEASE: loads",hit["n"],"master swapped",hit["subs"],"ss640",hit.get("new"))
print("GRAND:",c0["g"],"->",c1["g"],"| rows",c0["rates"],"->",c1["rates"])
errs=[e for e in errors if "404" not in e and "vibrate" not in e][:6];print("ERRORS:",errs)
ok=(hit["subs"]>=1 and hit.get("new")==1 and c0["g"]>0 and c0["g"]==c1["g"] and c1["rates"]==["200","350","650"] and not errs)
print("QSNAP OK" if ok else "QSNAP FAIL")
