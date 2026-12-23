import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e5.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"kuldeep");pg.evaluate("sessionStorage.setItem('svs-tpref',JSON.stringify({mode:'exp',name:'Rohan Mehta',mob:'+91-98111 22233',stop:'s2'}))")
    pg.goto(ORIGIN+"lekha/team.html#exp");pg.wait_for_timeout(3000)
    pg.evaluate("localStorage.setItem('__fakeoffline','1')");pg.wait_for_timeout(300)
    pg.click("[data-tmxc='Silicone']");pg.fill("[data-tmx='amount']","240");pg.fill("[data-tmx='note']","offline test")
    pg.set_input_files("[data-tmxph='bill']",str(FIX/"upi_qr.png"));pg.wait_for_timeout(800)
    pg.click("[data-tmxsave]");pg.wait_for_timeout(12000);shot(pg,"off_1")
    print("SCREEN MOVED:", any(w in pg.inner_text("main") for w in ("Add kharcha","Kharcha ya saman jodo")), "|", pg.inner_text("main")[:160].replace("\n"," "), "| BADGE:", pg.evaluate("(document.getElementById('svOutbox')||{}).textContent||''"))
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));print("SERVER BEFORE:",len(((db.get("lkt") or {}).get("exp") or {}).get("uK") or {}),"| OUTBOX:",pg.evaluate("SVOutbox.pending()"))
    pg.reload();pg.wait_for_timeout(4000);print("AFTER CLOSE+OPEN OFFLINE:",pg.evaluate("SVOutbox.pending()"),"|",pg.evaluate("(document.getElementById('svOutbox')||{}).textContent||''"))
    pg.evaluate("localStorage.removeItem('__fakeoffline')");pg.reload();pg.wait_for_timeout(9000);shot(pg,"off_2")
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));ex=(db["lkt"].get("exp") or {}).get("uK") or {}
    print("SERVER AFTER:",[(x["cat"],x["amount"],x["status"]) for x in ex.values()],"photos:",len(db["lkt"].get("expPhoto",{})),"| OUTBOX:",pg.evaluate("SVOutbox.pending()"))
    b.close()
print("ERRORS:",[e for e in errors if "favicon" not in e][:8])
