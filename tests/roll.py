"""Who gets which design. Everyone gets the new one: team phones, the owner, a computer. The ways back all work: a person's own choice, the owner's switch for
the whole team (and on again), a design file that arrives cut off, a browser too old for it. Nothing but the look changes."""
import os, sys, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
os.environ["SV_UI"] = "auto"; bad = []
ON = "document.documentElement.classList.contains('gh-on')"
def check(n, ok, more=""): print(n + ":", bool(ok), str(more)[:300]); (None if ok else bad.append(n))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    def ctxn(phone=True, js=""):
        ctx = b.new_context(viewport={"width": 390 if phone else 1280, "height": 844}, screen={"width": 390 if phone else 1280, "height": 844}, is_mobile=phone, has_touch=phone, timezone_id="Asia/Kolkata")
        ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});" + js); return ctx
    def first(ctx, ui=None):
        pg = mk(ctx); pg.goto(ORIGIN + "manifest.json"); pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", SEED)
        if ui: pg.evaluate("u=>localStorage.setItem('svUI',u)", ui)
        return pg
    def run(who, page="index.html", phone=True, ui=None, wait=6500, js=""):
        ctx = ctxn(phone, js); pg = first(ctx, ui); as_user(pg, who); pg.goto(ORIGIN + page); pg.wait_for_timeout(wait); return pg, ctx, [pg.evaluate(ON), pg.evaluate("localStorage.getItem('svUI')")]
    # the team: sales and installer, field app and quotation page. Same work, same buttons.
    pg, c, r = run("govind"); check("TEAM PHONE OPENS NEW", r == [True, None], r); shot(pg, "roll_team")
    check("WELCOME ONCE", pg.locator(".gx-hi").count() == 1); pg.click("[data-gh='hi']"); pg.reload(); pg.wait_for_timeout(5000); check("WELCOME NOT AGAIN", pg.locator(".gx-hi").count() == 0 and pg.evaluate(ON))
    pg.goto(ORIGIN + "lekha/team.html#q"); pg.wait_for_timeout(5000); check("QUOTATION PAGE NEW", pg.evaluate(ON));
    # details left over from a quotation that was opened and closed must not open that form when the payment page is asked for
    pg.evaluate("()=>sessionStorage.setItem('svs-tpref',JSON.stringify({mode:'q',name:'PURANA NAAM',mob:'9000000000',addr:'A-1'}))")
    pg.goto(ORIGIN + "lekha/team.html#pay"); pg.reload(); pg.wait_for_timeout(5000); tx = pg.evaluate("()=>document.body.innerText+' '+[...document.querySelectorAll('input')].map(i=>i.value).join(' ')")
    check("PAYMENT LINK OPENS PAYMENT", "Aapke paas cash" in tx and "PURANA NAAM" not in tx, tx[:160]); pg.goto(ORIGIN + "lekha/team.html#q"); pg.wait_for_timeout(3000)
    # his own way back, and the way to the new one again
    pg.goto(ORIGIN + "index.html"); pg.wait_for_timeout(5000); pg.evaluate("GH.on.ttab('me')"); pg.wait_for_timeout(700); check("WAY BACK IN THE PROFILE", pg.locator("[data-gh='classic']").count() == 1)
    pg.once("dialog", lambda d: d.accept()); pg.click("[data-gh='classic']"); pg.wait_for_timeout(6500); r = [pg.evaluate(ON), pg.evaluate("localStorage.getItem('svUI')"), pg.locator("#ghBack").count()]; check("CLASSIC BY HIS OWN CHOICE", r == [False, "classic", 1], r); shot(pg, "roll_back")
    pg.click("#ghBack"); pg.wait_for_timeout(6500); check("AND NEW AGAIN", pg.evaluate(ON) and pg.evaluate("localStorage.getItem('svUI')") == "ghar"); c.close()
    pg, c, r = run("kuldeep"); check("INSTALLER OPENS NEW", r == [True, None], r); c.close()
    # the owner's switch: every team phone follows by itself, back and forth; the owner's own phone stays as it is
    ctx = ctxn(); pg = first(ctx); as_user(pg, "owner"); pg.goto(ORIGIN + "index.html"); pg.wait_for_timeout(6500); check("OWNER OPENS NEW", pg.evaluate(ON)); pg.evaluate("GH.on.menu()"); pg.wait_for_timeout(500); t = pg.inner_text(".gx-dw")
    pg.once("dialog", lambda d: d.accept()); pg.click("[data-gh='teamui']"); pg.wait_for_timeout(900); cfg = lambda: json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))["config"]["app"].get("teamUi"); check("OWNER SWITCHES THE TEAM BACK", "Team ka design" in t and cfg() == "classic" and pg.evaluate(ON), cfg())
    as_user(pg, "govind"); pg.goto(ORIGIN + "index.html"); pg.wait_for_timeout(11000); r = [pg.evaluate(ON), pg.evaluate("localStorage.getItem('svUI')"), pg.evaluate("localStorage.getItem('svUIby')"), pg.locator("#ghBack").count(), len(pg.inner_text("#view")) > 200]; check("TEAM PHONE GOES BACK", r == [False, "classic", "owner", 0, True], r)
    pg.reload(); pg.wait_for_timeout(5000); check("AND STAYS THERE", not pg.evaluate(ON))
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('__fakedb'));d.config.app.teamUi='ghar';localStorage.setItem('__fakedb',JSON.stringify(d))}"); pg.reload(); pg.wait_for_timeout(13000); r = [pg.evaluate(ON), pg.evaluate("localStorage.getItem('svUI')"), pg.evaluate("localStorage.getItem('svUIby')")]; check("SWITCHED ON AGAIN", r == [True, None, None], r); ctx.close()
    # a computer, Lekha, and a choice that was made earlier
    pg, c, r = run("owner", phone=False); check("COMPUTER OPENS NEW", r[0], r); c.close()
    pg, c, r = run("owner", "lekha/index.html", wait=9500); check("LEKHA OPENS NEW", r[0], r); c.close()
    pg, c, r = run("owner", ui="classic"); check("HIS CHOICE STAYS", r == [False, "classic"], r); c.close()
    pg, c, r = run("govind", js="CSS.supports=()=>false;"); check("OLD BROWSER STAYS CLASSIC", r[0] is False and len(pg.inner_text("#view")) > 200 and pg.locator("#ghBack").count() == 0, r); c.close()
    # a design file that arrives only half: classic opens, complete, and the new design comes back later by itself
    for f in ("skin.css", "form.css"):
        ctx = ctxn(); pg = first(ctx); as_user(pg, "govind"); src = (WEB / "ghar" / f).read_bytes(); h = lambda r: r.fulfill(body=src[:len(src) // 2], content_type="text/css"); pg.route(f"**/ghar/{f}*", h); pg.goto(ORIGIN + "index.html"); pg.wait_for_timeout(9000)
        r = [pg.evaluate("document.documentElement.classList.contains('gh')"), len(pg.inner_text("#view")) > 200, pg.evaluate("localStorage.getItem('svUI')")]; check(f"{f} CUT OFF → CLASSIC", r == [False, True, None], r)
        pg.unroute(f"**/ghar/{f}*", h); pg.evaluate("sessionStorage.removeItem('ghX')"); pg.reload(); pg.wait_for_timeout(5500); check(f"{f} THERE AGAIN → NEW", pg.evaluate(ON)); ctx.close()
    # little memory: same screens, no glass effects
    pg, c, r = run("kuldeep", js="Object.defineProperty(navigator,'deviceMemory',{get:()=>2});"); check("SMALL PHONE LIGHTER", r[0] and pg.evaluate("document.documentElement.classList.contains('gh-lite')&&getComputedStyle(document.querySelector('.gx-nav>div')).backdropFilter") == "none", r); c.close(); b.close()
E_ = [e for e in errors if "404" not in e and "Failed to load" not in e and "vibrate" not in e and "ERR_" not in e]
print("ERRORS:", E_[:6]); print("ROLL OK" if not bad and not E_ else "ROLL FAIL " + str(bad)); sys.exit(1 if bad else 0)
