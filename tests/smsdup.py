"""Bank SMS: same payment must never be counted twice.
1) Same SMS read again (phone re-scan) -> no new feed item / entry.
2) Same UPI ref re-delivered with a NEW sms id, while another same-amount SMS with a different ref
   is already in the feed -> still a duplicate (old smsDup returned false on the first ref mismatch)."""
import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e5.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
import time as _t
SEED["lk"]["config"]["settings"]=enc({"startMonth":today[:7],"smsAcc":{"1234":"Vikas|UPI","5678":"Sagar|UPI"}})
now=int(_t.time()*1000)
A={"id":"1","address":"JM-YESBNK","date":now-30000,"body":"Rs.700.00 debited from A/c XX1234 on 09-12-26 to VPA aaa@ybl UPI Ref 434311110001"}
B={"id":"2","address":"JM-YESBNK","date":now-50000,"body":"Rs.700.00 debited from A/c XX1234 on 09-12-26 to VPA bbb@ybl UPI Ref 434322220002"}
B2=dict(B,id="9",date=now-20000)   # same bank ref as B, phone delivered it again with a new id
MOCK='''window.__M=%s;window.__L={};window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>true,Plugins:{},registerPlugin:n=>{
 if(n==="SmsReader")return {read:async o=>({messages:window.__M.filter(m=>m.date>(o.since||0))})};
 if(n==="App")return {addListener:(e,cb)=>{window.__L[e]=cb;return Promise.resolve({remove(){}})},removeAllListeners:()=>Promise.resolve(),exitApp(){},minimizeApp(){}};
 if(n==="BiometricAuthNative")return {checkBiometry:async()=>({isAvailable:false}),internalAuthenticate:async()=>{}};
 return new Proxy({},{get:()=>async()=>({})})}};'''
def counts(pg):
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
    feed=[json.loads(v["j"]) for v in (db["lk"].get("smsfeed") or {}).values()]
    ents=[json.loads(v["j"]) for v in db["lk"]["entries"].values()]
    return len(feed),len([e for e in ents if e.get("bankSms") or e.get("bankOk")])
ok=True
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    def run(msgs,first):
        ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
        ctx.add_init_script(MOCK%json.dumps(msgs));return ctx
    ctx=run([A,B],True);pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('sv_me',JSON.stringify('Sagar'));localStorage.setItem('sv_smsSince',String(Date.now()-3600000))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/#sms");pg.wait_for_timeout(12000)
    c1=counts(pg);print("FIRST:",c1)
    store=pg.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))");ctx.close()
    # 2) re-scan everything from scratch + re-delivered copy of B with new id
    ctx=run([A,B,B2],False);pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{s=JSON.parse(s);localStorage.clear();for(const k in s)localStorage.setItem(k,s[k]);localStorage.setItem('sv_smsSince',String(Date.now()-3600000))}",store)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/#sms");pg.wait_for_timeout(12000)
    c2=counts(pg);print("AFTER RESCAN:",c2)
    b.close()
errs=[e for e in errors if "vibrate" not in e and "404" not in e][:8];print("ERRORS:",errs)
if c1[0]==2 and c2==c1 and not errs:print("SMSDUP OK")
else:print("SMSDUP FAIL")
