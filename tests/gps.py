import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e5.py')).read().split("with sync_playwright() as p:")[0])
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"B-4, Vasant Kunj, New Delhi","work":"Pleated mesh – 3 doors","time":"11:00","ll":[28.52,77.15]}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"s2","name":"Rohan Mehta","mob":"9811122233","tel":"9811122233","addr":"C-12, Sector 45, Gurugram","work":"Installation","time":"12:00","ll":[28.44,77.06],"collect":5000}]}}
from playwright.sync_api import sync_playwright
MOCK='''window.__REQ=[];window.__H={request:async o=>{window.__REQ.push({url:o.url,method:o.method,data:o.data});return {status:window.__HST||200,data:{}}}};window.__L={};window.__auth=0;window.__exit=0;window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>true,Plugins:{},registerPlugin:n=>{
 if(n==="App")return {addListener:(e,cb)=>{window.__L[e]=cb;return Promise.resolve({remove(){}})},removeAllListeners:()=>{window.__L={};return Promise.resolve()},exitApp:()=>{window.__exit++},minimizeApp:()=>{}};
 if(n==="BiometricAuthNative")return {checkBiometry:async()=>({isAvailable:true,deviceIsSecure:true}),internalAuthenticate:async()=>{window.__auth++;await new Promise(r=>setTimeout(r,300));return {}}};
 if(n==="CapacitorHttp")return window.__H;
 if(n==="BackgroundGeolocation")return {addWatcher:async()=>"w",removeWatcher:async()=>{}};
 return new Proxy({},{get:()=>async()=>({})})}};'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    ctx.add_init_script(MOCK)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('svs-has-login','1')}",SEED)
    as_user(pg,"kuldeep");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(4000)
    pg.evaluate("(()=>{const u=firebase.auth().currentUser;u.getIdTokenResult=async()=>({token:'TOK1',expirationTime:new Date(Date.now()+3600e3).toUTCString()});u.refreshToken='RT'})()")
    pg.evaluate("gpsPush('kuldeep',28.5,77.2,10,5)");pg.wait_for_timeout(800)
    r=pg.evaluate("window.__REQ");print("NATIVE:",[(x['method'],x['url'].split('.app/')[1].split('?')[0],'auth=TOK1' in x['url']) for x in r])
    pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});GPSN.exp=0;GPS.last=0;window.__REQ=[]")
    pg.evaluate("gpsPush('kuldeep',28.51,77.21,10,5)");pg.wait_for_timeout(800)
    print("BG:",[(x['method'],x['url'].split('?')[0][-40:]) for x in pg.evaluate("window.__REQ")])
    pg.evaluate("window.__HST=500;GPS.last=0;GPSN.exp=Date.now()+3e6;GPSN.tok='T'");pg.evaluate("gpsPush('kuldeep',28.52,77.22,10,5)");pg.wait_for_timeout(1500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("FALLBACK live lat:",(db.get("live") or {}).get("kuldeep",{}).get("lat"))
    b.close()
print("ERRORS:",[e for e in errors if "vibrate" not in e and "404" not in e][:8])
