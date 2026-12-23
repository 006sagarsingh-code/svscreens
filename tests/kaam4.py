import os,sys,json
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'p1.py')).read();exec(_s[:_s.find("with sync_playwright() as p:\n    b=p.chromium")])
# Kaam card: glowing flags + add-on chips; tick add-on / material -> "baaki" toast, all done -> celebrate
J4={**J1,"status":"open","customer":"MR. ROHIT","phone":"+91-98100 77788","address":"12-A, MODEL TOWN, LUDHIANA","ordNo":87,"dueDate":today,"value":5526000,"rcQuoteId":"R4","materials":[{"n":"Subframe 1.00\" X 4.00\"","ok":False}]};J4.pop("doneAt",None)
SEED["lk"]["jobs"]["J4"]=enc(J4)
SEED["lk"]["receipts"]["R4"]=enc({**RC1,"jobId":"J4","no":"87","rows":[{"d":"GERMAN PLEATED MESH DOOR","op":"C","var":"SLEEK","loc":"BALCONY","col":"WHITE / GREY","w":"240","h":"230","q":"1","r":"275"},{"d":"FIXED MESH","mt":"ss","loc":"KITCHEN","col":"BLACK / BLACK","w":"200","h":"40","q":"1","r":"320"},{"d":"ALUMINIUM SUBFRAME 1\" X 1\"","acc":1,"u":"PCS","q":"2","r":"600","w":"","h":""}]})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":1280,"height":900})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(9000)
    pg.evaluate("(document.querySelector('[data-view=\"kaam\"]')||{click(){}}).click()");pg.wait_for_timeout(1500)
    n=pg.locator("[data-jacc^='J4|']").count();fl=pg.locator(".svflags span").count()
    if n:
        c=pg.locator("[data-jacc^='J4|']").first;card=c.locator("xpath=ancestor::*[contains(@class,'svflags')]/..");card.screenshot(path="/tmp/kaam4_before.png")
        c.click();pg.wait_for_timeout(1500);t1=pg.evaluate("(document.getElementById('toast')||{}).textContent||''")
        pg.locator("[data-mat^='J4']").first.click();pg.wait_for_timeout(1800);cel=pg.evaluate("document.body.innerText.includes('sab saman poora')")
        db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));j=json.loads(db["lk"]["jobs"]["J4"]["j"])
        pg.locator("[data-jacc^='J4|']").first.locator("xpath=ancestor::*[contains(@class,'svflags')]/..").screenshot(path="/tmp/kaam4_after.png")
        print("KAAM4",n,fl,"TOAST:",t1,"| ACCOK:",j.get("accOk"),"| CEL:",cel)
        print("KAAM4 OK" if n==1 and fl>=4 and "baaki" in t1 and j.get("accOk")=={"0":True} and cel else "KAAM4 FAIL")
    else:print("KAAM4 FAIL no chips",fl)
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
