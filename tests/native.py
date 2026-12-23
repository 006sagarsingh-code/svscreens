import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e5.py')).read().split("with sync_playwright() as p:")[0])
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"s1","name":"Anita Sharma","mob":"9899988877","tel":"9899988877","addr":"B-4, Vasant Kunj, New Delhi","work":"Pleated mesh – 3 doors","time":"11:00","ll":[28.52,77.15]}]},
 f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"s2","name":"Rohan Mehta","mob":"9811122233","tel":"9811122233","addr":"C-12, Sector 45, Gurugram","work":"Installation","time":"12:00","ll":[28.44,77.06],"collect":5000}]}}
from playwright.sync_api import sync_playwright
MOCK='''window.__L={};window.__auth=0;window.__exit=0;window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>true,Plugins:{},registerPlugin:n=>{
 if(n==="App")return {addListener:(e,cb)=>{window.__L[e]=cb;return Promise.resolve({remove(){}})},removeAllListeners:()=>{window.__L={};return Promise.resolve()},exitApp:()=>{window.__exit++},minimizeApp:()=>{}};
 if(n==="BiometricAuthNative")return {checkBiometry:async()=>({isAvailable:true,deviceIsSecure:true}),internalAuthenticate:async()=>{window.__auth++;await new Promise(r=>setTimeout(r,300));return {}}};
 if(n==="BackgroundGeolocation")return {addWatcher:async()=>"w",removeWatcher:async()=>{}};
 return new Proxy({},{get:()=>async()=>({})})}};'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    ctx.add_init_script(MOCK)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('svs-has-login','1')}",SEED)
    as_user(pg,"govind");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(1200)
    print("LOCK shown:",pg.evaluate("!!document.getElementById('svLock')"));pg.wait_for_timeout(2500);print("after auto-unlock:",pg.evaluate("[!!document.getElementById('svLock'),window.__auth,Object.keys(window.__L)]"))
    pg.evaluate("document.querySelector('[data-open2]').click()");pg.wait_for_timeout(600);print("job open:",pg.evaluate("JOPEN"))
    pg.evaluate("window.__L.backButton({canGoBack:false})");pg.wait_for_timeout(500);print("after back JOPEN:",pg.evaluate("JOPEN"),"exit:",pg.evaluate("window.__exit"))
    pg.evaluate("window.__L.backButton({canGoBack:false})");pg.wait_for_timeout(300);print("1st root back exit:",pg.evaluate("window.__exit"),"toast:",pg.evaluate("[...document.querySelectorAll('div')].some(d=>/phir se back/.test(d.textContent))"))
    pg.evaluate("window.__L.backButton({canGoBack:false})");pg.wait_for_timeout(300);print("2nd root back exit:",pg.evaluate("window.__exit"))
    pg.evaluate("(document.querySelector('[data-tt=me]')||document.querySelector('[data-gh=\"ttab:me\"]')).click()");pg.wait_for_timeout(500);print("lock toggle:",pg.evaluate("!!document.getElementById('lkTg')&&document.getElementById('lkTg').textContent"));shot(pg,"60_profile_lock")
    # pause >60s simulation
    pg.evaluate("window.__L.appStateChange({isActive:false})");print("ss:",pg.evaluate("JSON.stringify(sessionStorage)"));pg.evaluate("sessionStorage.setItem('svs-paused',String(Date.now()-120000));window.__L.appStateChange({isActive:true})");pg.wait_for_timeout(400);print("relock after 2 min:",pg.evaluate("!!document.getElementById('svLock')"),pg.evaluate("JSON.stringify(sessionStorage)"))
    pg.wait_for_timeout(1500)
    # lekha owner: fingerprint replaces PIN
    as_user(pg,"owner");pg.evaluate("sessionStorage.clear();localStorage.setItem('sv_me',JSON.stringify('Sagar'))");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(8000)
    print("LEKHA pin overlay:",pg.evaluate("!!document.querySelector('.pinbox')"),"auth calls:",pg.evaluate("window.__auth"),"vihaan btn:",pg.evaluate("!!document.getElementById('vhBtn')"))
    pg.evaluate("document.getElementById('vhBtn').click()");pg.wait_for_timeout(600);pg.evaluate("window.__L.backButton({})");pg.wait_for_timeout(400);print("lekha back closes sheet:",pg.evaluate("document.getElementById('sheetRoot').innerHTML.length<10"))
    pg.evaluate("window.__L.backButton({})");pg.wait_for_timeout(1500);print("lekha back → app:",pg.url)
    shot(pg,"61_after_back")
    b.close()
print("ERRORS:",[e for e in errors if "vibrate" not in e and "404" not in e][:8])
