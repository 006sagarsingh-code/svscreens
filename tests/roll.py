"""Who gets the new design by itself: only the owner, only on a phone, only once. The team, a computer and a phone where he chose the classic design stay as they are."""
import os, sys, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
os.environ["SV_UI"] = "auto"; bad = []
def check(n, ok, more=""): print(n + ":", bool(ok), str(more)[:300]); (None if ok else bad.append(n))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    def run(who, page="index.html", phone=True, ui=None, wait=6500):
        ctx = b.new_context(viewport={"width": 390 if phone else 1280, "height": 844}, screen={"width": 390 if phone else 1280, "height": 844}, is_mobile=phone, has_touch=phone, timezone_id="Asia/Kolkata")
        ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})"); pg = mk(ctx); pg.goto(ORIGIN + "manifest.json")
        pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", SEED)
        if ui: pg.evaluate("u=>localStorage.setItem('svUI',u)", ui)
        as_user(pg, who); pg.goto(ORIGIN + page); pg.wait_for_timeout(wait)
        r = [pg.evaluate("document.documentElement.classList.contains('gh-on')"), pg.evaluate("localStorage.getItem('svUI')")]; return pg, ctx, r
    pg, c, r = run("owner"); pg.wait_for_timeout(2500); r[0] = pg.evaluate("document.documentElement.classList.contains('gh-on')"); check("OWNER PHONE OPENS NEW", r == [True, "ghar"], r); shot(pg, "roll_owner")
    pg.reload(); pg.wait_for_timeout(5000); check("STAYS NEW", pg.evaluate("document.documentElement.classList.contains('gh-on')")); c.close()
    pg, c, r = run("owner", "lekha/index.html", wait=9500); check("LEKHA ON PHONE", r == [True, "ghar"], r); c.close()
    pg, c, r = run("govind"); check("TEAM STAYS", r == [False, None], r); c.close()
    pg, c, r = run("owner", phone=False); check("COMPUTER STAYS, CARD THERE", r == [False, None] and pg.locator("#ghBack").count() == 1, r); c.close()
    pg, c, r = run("owner", ui="classic"); check("HIS CHOICE STAYS", r == [False, "classic"], r); c.close(); b.close()
print("ROLL OK" if not bad else "ROLL FAIL " + str(bad)); sys.exit(1 if bad else 0)
