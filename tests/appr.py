import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e5.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
import time as _t
E2={"type":"receipt","kind":"payment","amount":200000,"mode":"UPI","holder":"Vikas","party":"Rohan Mehta","partyKey":"rohan mehta","jobId":"J1","status":"active","date":today,"month":today[:7],"createdAt":today+"T11:00:00"}
SEED["lk"]["entries"]["E2"]=enc(E2)
SEED["lk"]["config"]["settings"]=enc({"startMonth":today[:7],"smsAcc":{"1234":"Vikas|UPI","5678":"Sagar|UPI"}})
now=int(_t.time()*1000)
MSGS=[{"id":"1","address":"AX-AUBANK","date":now-60000,"body":"Rs.300.00 debited from A/c XX5678 on "+today+" to VPA jindal.alu@okaxis UPI Ref 434312345678. Not you? Call 18001200"},
 {"id":"2","address":"VM-YESBNK","date":now-50000,"body":"INR 17.70 debited from A/c XX1234 on 09-DEC-26. Info: SMS ALERT CHARGES. Avl Bal INR 44,532.30"},
 {"id":"3","address":"JM-YESBNK","date":now-40000,"body":"Rs.2,000.00 credited to A/c XX1234 on 09-12-26 by VPA rohan@okicici (UPI Ref No 434399998888). Avl Bal Rs 52000"},
 {"id":"4","address":"AX-AUBANK","date":now-30000,"body":"Rs.450.00 debited from A/c XX5678 on 09-12-26 to VPA sharma.hw@ybl UPI Ref 434300001111"},
 {"id":"5","address":"AX-AUBANK","date":now-20000,"body":"Your OTP for txn of Rs.999 is 123456"},
 {"id":"6","address":"VK-KOTAKB","date":now-10000,"body":"Sent Rs.1500.00 from Kotak Bank AC X9999 to abc@ybl on 09-12-26.UPI Ref 434355556666"}]
SEED["lk"]["bankmail"]={"bm1":enc({"id":"bm1","from":"alerts@hdfcbank.net","subject":"You have done a UPI txn","body":"Dear Customer, Rs.450.00 has been debited from account **5678 to VPA sharma.hw@ybl on 09-12-26. Your UPI transaction reference number is 434300001111.","date":now-29000}),
 "bm2":enc({"id":"bm2","from":"alerts@hdfcbank.net","subject":"Credit alert","body":"INR 1,180.00 credited to your A/c XX1234 on 09-Dec-26 by UPI from SBI GENERAL INSURANCE REFUND. Ref 434377776666","date":now-5000})}
MOCK='''window.__L={};window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>true,Plugins:{},registerPlugin:n=>{
 if(n==="SmsReader")return {read:async o=>({messages:%s.filter(m=>m.date>(o.since||0))})};
 if(n==="App")return {addListener:(e,cb)=>{window.__L[e]=cb;return Promise.resolve({remove(){}})},removeAllListeners:()=>Promise.resolve(),exitApp(){},minimizeApp(){}};
 if(n==="BiometricAuthNative")return {checkBiometry:async()=>({isAvailable:false}),internalAuthenticate:async()=>{}};
 return new Proxy({},{get:()=>async()=>({})})}};'''%json.dumps(MSGS)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    ctx.add_init_script(MOCK)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pend={"P":{"raw":"upi://pay?pa=jindal.alu@okaxis&pn=Jindal","pa":"jindal.alu@okaxis","pn":"Jindal Aluminium"},"amt":300,"note":"bike petrol","cat":"Petrol","site":"J1","h":"Sagar","mode":"UPI","at":now-120000}
    pg.evaluate("([s,p])=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('sv_me',JSON.stringify('Sagar'));localStorage.setItem('sv_spPend',JSON.stringify(p));localStorage.setItem('sv_smsSince',String(Date.now()-3600000))}",[SEED,pend])
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/#sms");pg.wait_for_timeout(13000);shot(pg,"80_sms")
    print("SMS SHEET:",pg.inner_text("#sheetRoot")[:1400].replace("\n"," | "))
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    print("FEED:",[(json.loads(v["j"])["status"],json.loads(v["j"]).get("auto"),json.loads(v["j"])["amt"]) for v in (db["lk"].get("smsfeed") or {}).values()])
    print("ENTRIES:",[(e.get("type"),e.get("category"),e.get("amount"),e.get("holder"),e.get("voucherNo"),e.get("site","")[:20],bool(e.get("bankOk"))) for e in [json.loads(v["j"]) for v in db["lk"]["entries"].values()]])
    print("NEEDOK:",[e.get("needOk") for e in [json.loads(v["j"]) for v in db["lk"]["entries"].values()]])
    pg.evaluate("location.hash='#qappr'");pg.wait_for_timeout(2500);print("APPR:",pg.inner_text("#sheetRoot")[:500].replace("\n"," | "));shot(pg,"appr_auto")
    pg.evaluate("document.querySelector('[data-lkno]')&&document.querySelector('[data-lkno]').click()");pg.wait_for_timeout(2000)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("AFTER:",[(e.get("amount"),e.get("status"),e.get("needOk")) for e in [json.loads(v["j"]) for v in db["lk"]["entries"].values()]])
    print("NOTIF:",[n["title"] for n in (db.get("notif",{}).get("uO") or {}).values()])
    b.close()
print("ERRORS:",[e for e in errors if "vibrate" not in e and "404" not in e][:8])
