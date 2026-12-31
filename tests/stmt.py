import os,sys,json,datetime
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'aerova3.py')).read();exec(_s[:_s.find("with sync_playwright() as p:\n    b=p.chromium")])
# Statement PDF v2: ek mahina, ek Amount Due, staff notes bahar, columns na chipkein
mo=today[:7];pm=(datetime.date(int(mo[:4]),int(mo[5:]),1)-datetime.timedelta(days=1)).strftime("%Y-%m")
d1,d2=min(mo+"-02",today),min(mo+"-06",today)  # never in the future: on the 1st of a month the 2nd/6th had not come yet (failed on 1 Jan)
def JD(n,**k):return {**J1,"customer":"AEROVA CUSTOMER "+n,"source":"Dealer","dealer":"AEROVA HOME SYSTEMS","account":"Aerova","ordNo":200+int(n),**k}
jobs={"JD1":JD("1",address="B-20, PHASE-2, BUDH BAZAAR, VERY LONG ADDRESS LINE THAT MUST WRAP NICELY",doneAt=pm+"-17",dueDate=pm+"-17",orderDate=pm+"-10",saleId="SD1",product="Honeycomb Partition"),
      "JD2":JD("2",address="G-322, IIIRD FLOOR, AYA NAGAR",doneAt=d1,dueDate=d1,orderDate=pm+"-28",saleId="SD2"),
      "JD3":JD("3",address="A2-40-41, NDRF ROAD, GOVINDPURAM",doneAt=d2,dueDate=d2,orderDate=d1,saleId="SD3"),
      "JD4":JD("4",status="open",address="PLOT 465, NITI KHAND-2, INDIRAPURAM",doneAt=None,dueDate=today,orderDate=d1,saleId="SD4")}
for k,v in jobs.items():SEED["lk"]["jobs"][k]=enc(v)
def EE(t,amt,date,**k):return enc({"type":t,"amount":amt,"paid":0,"status":"active","date":date,"month":date[:7],"createdAt":date+"T10:00:00","mode":"UPI","party":"AEROVA HOME SYSTEMS","partyKey":"aerova home systems","account":"Aerova",**k})
SEED["lk"]["entries"].update({
 "SD1":EE("sale",2044000,pm+"-17",jobId="JD1"),
 "SD2":EE("sale",836000,d1,jobId="JD2"),"RD2":EE("receipt",836000,d1,jobId="JD2",mode="Cash",holder="Vikas",note="ROHIT NE SAGAR KO DIYE CASH"),"XD2":EE("receipt",164000,d1,extraOf="JD2",mode="Cash",holder="Vikas",note="Extra payment"),
 "SD3":EE("sale",2356000,d2,jobId="JD3"),"RD3":EE("receipt",2300000,d2,jobId="JD3",mode="AU Bank",splits=[{"mode":"AU Bank","amount":1500000,"holder":"Sagar"},{"mode":"Cash","amount":800000,"holder":"Sagar"}],note="SITE PAR 500 RS/- RUK"),
 "SD4":EE("sale",6993000,today,jobId="JD4",pending=True),"AD4":EE("receipt",372000,d2,jobId="JD4",kind="advance",note="ABHISDHEK NE DIYA")})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);pg=mk(b.new_context(viewport={"width":390,"height":844},accept_downloads=True))
    errs=[];pg.on("pageerror",lambda e:errs.append(str(e)));pg.on("console",lambda m:errs.append("C:"+m.text) if m.type=="error" and "404" not in m.text else None)
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(8000)
    pg.evaluate("[...document.querySelectorAll('[data-view=khata]')].find(b=>b.offsetParent)?.click()");pg.wait_for_timeout(1500)
    pg.evaluate("[...document.querySelectorAll('.seg button')].find(b=>/client/i.test(b.textContent))?.click()");pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('[data-clst=c_aerova_dl]').click()");pg.wait_for_timeout(2500)
    dl=[];pg.on("download",lambda d:(dl.append(d.suggested_filename),d.save_as("/tmp/stmt_test.pdf")))
    pg.evaluate("(document.getElementById('csPdf')||{click(){}}).click()");pg.wait_for_timeout(6000)
    b.close()
import subprocess
txt=subprocess.run(["pdftotext","-layout","/tmp/stmt_test.pdf","-"],capture_output=True,text=True).stdout
print(txt[:3500])
bad=[w for w in ["ROHIT NE","SITE PAR","ABHISDHEK","recd. by"] if w in txt]
print("LEAK:",bad,"ERRS:",errs[:4],"DL:",dl)
ok=dl and not bad and not errs and "AMOUNT DUE" in txt and "OLDER BILLS STILL UNPAID" in txt and "extra amount, kept separately" in txt and "FINAL ACCOUNT" in txt and "EXTRA AMOUNT RECEIVED" in txt and "adjusted in next bill" not in txt and "AU Bank ₹15,000 + Cash ₹8,000" in txt and "Rs." not in txt
print("STMT OK" if ok else "STMT FAIL")
