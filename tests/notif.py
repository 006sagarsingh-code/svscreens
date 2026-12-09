import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e5.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["config"]["app"]["ownerUid"]="uO"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,accept_downloads=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('sv_me',JSON.stringify('Sagar'));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(7000)   # mirror
    as_user(pg,"kuldeep");pg.goto(ORIGIN+"lekha/team.html#pay");pg.reload();pg.wait_for_timeout(3000)
    pg.evaluate("document.querySelector('[data-tmpay=J1]').click()");pg.wait_for_timeout(500);pg.fill("#tpA","1500");pg.evaluate("document.getElementById('tpOnly').click()");pg.wait_for_timeout(1500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("OWNER NOTIF:",[(n["title"],n["url"]) for n in (db.get("notif",{}).get("uO") or {}).values()])
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(6000)
    print("bell:",pg.evaluate("document.getElementById('svnBell')&&document.getElementById('svnBell').innerText"))
    pg.evaluate("document.getElementById('svnBell').click()");pg.wait_for_timeout(500);shot(pg,"70_notif_centre");print("CENTRE:",pg.inner_text(".svnP")[:300].replace("\n"," | "))
    pg.evaluate("document.querySelector('.svnO').click()");pg.wait_for_timeout(8000);print("opened:",pg.url);shot(pg,"71_notif_opened");print("sheet:",pg.inner_text("#sheetRoot")[:120].replace("\n"," / "))
    # owner approves payment -> team notif
    pg.evaluate("document.querySelector('[data-lka^=pay]').click()");pg.wait_for_timeout(1500);pg.evaluate("document.getElementById('eSave').click()");pg.wait_for_timeout(2500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("TEAM NOTIF:",[(n["title"],n["url"]) for n in (db.get("notif",{}).get("uK") or {}).values()])
    # live banner on team page
    as_user(pg,"kuldeep");pg.goto(ORIGIN+"lekha/team.html#pay");pg.reload();pg.wait_for_timeout(2500)
    pg.evaluate("firebase.database().ref('notif/uK').push({title:'🗓 New job · today',body:'Test site',url:'./#t=jobs',at:Date.now(),sent:0,read:0})");pg.wait_for_timeout(1200);print("banner:",pg.evaluate("!!document.querySelector('.svnB')"));shot(pg,"72_banner")
    pg.evaluate("document.querySelector('.svnB').click()");pg.wait_for_timeout(5000);print("banner open ->",pg.url,"TTAB:",pg.evaluate("typeof TTAB!=='undefined'?TTAB:null"))
    # owner adds stop -> team notif
    b.close()
print("ERRORS:",[e for e in errors if "vibrate" not in e and "404" not in e][:8])
