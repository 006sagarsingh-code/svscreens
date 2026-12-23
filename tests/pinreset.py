"""PIN bhool gaye: the owner proves himself with his own fresh login and sets a new Lekha PIN himself. A wrong account, a wrong password or an old login
changes nothing; a save changes the PIN and nothing else. Also: the login door, and no "0" or "sab saaf" on any screen while the books are still coming in."""
import os, sys, json, hashlib
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
bad = []; H = lambda pin: hashlib.sha256(("svlj:" + pin).encode()).hexdigest(); OLD, NEW, NEW2 = "482913", "739164", "605817"
SEED["lk"]["config"]["security"] = enc({"h": H(OLD)}); SEED["config"]["app"]["ownerUid"] = "uO"; OWN = USERS["owner"]["email"]
def check(n, ok, more=""): print(n + ":", bool(ok), str(more)[:260]); (None if ok else bad.append(n))
def db(pg): return json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
def sec(pg): return json.loads(db(pg)["lk"]["config"]["security"]["j"])
def rest(pg):
    d = db(pg); return {k + "/" + i: json.dumps(v, sort_keys=True) for k in ("jobs", "entries", "receipts", "config") for i, v in d["lk"][k].items() if i != "security"}
with sync_playwright() as p:
    # the PIN is hashed by the browser itself, which only secure pages may do (the live site is https)
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--unsafely-treat-insecure-origin-as-secure=http://sv.test"])
    def start(ui, init="", who="owner", page="lekha/index.html", seed=None, **ls):
        os.environ["SV_UI"] = ui; c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, timezone_id="Asia/Kolkata"); pg = mk(c)
        if init: pg.add_init_script(init)
        pg.goto(ORIGIN + "manifest.json"); pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", seed or SEED)
        for k, v in ls.items(): pg.evaluate("a=>localStorage.setItem(a[0],a[1])", [k, v])
        if who: as_user(pg, who)
        pg.evaluate("sessionStorage.removeItem('sv_pin_s')"); pg.goto(ORIGIN + page); return pg, c
    msg = lambda pg: pg.inner_text("#prMsg"); last = {}
    def tap(pg, q):  # the app itself ignores the same button within 1.5 seconds (no double saves), so a second try waits like a person does
        w = last.get(q, 0) + 1.6 - time.time(); (pg.wait_for_timeout(int(w * 1000)) if w > 0 else None); pg.click(q); last[q] = time.time()
    def new_pin(pg, a, z=None): pg.fill("#prA", a); pg.fill("#prC", z or a); tap(pg, "#prS"); pg.wait_for_timeout(700)
    for ui in ("classic", "ghar"):
        # one normal opening first, so that what the app writes by itself on its first start is not mistaken for the reset's work
        pg, c = start(ui); pg.wait_for_selector("#pinLock #pinIn", timeout=30000); pg.wait_for_timeout(900); pg.fill("#pinIn", OLD); pg.wait_for_function("!document.getElementById('pinLock')"); pg.wait_for_timeout(5000)
        pg.evaluate("sessionStorage.removeItem('sv_pin_s')"); pg.reload(); pg.wait_for_selector("#pinLock #pinIn", timeout=30000); pg.wait_for_timeout(1200); before = rest(pg); shot(pg, "pin_1_" + ui)
        pg.click("#pinFg"); pg.wait_for_selector("#prG"); shot(pg, "pin_2_" + ui)
        pg.evaluate("window.__g='someone@else.com'"); tap(pg, "#prG"); pg.wait_for_timeout(500); check(ui + " WRONG ACCOUNT REFUSED", "owner ka nahi" in msg(pg) and pg.locator("#prA").count() == 0, msg(pg))
        pg.fill("#prP", "wrongpass"); tap(pg, "#prGo"); pg.wait_for_timeout(500); check(ui + " WRONG PASSWORD REFUSED", "galat" in msg(pg) and pg.locator("#prA").count() == 0, msg(pg))
        pg.evaluate("window.__g=null;window.__stale=1"); tap(pg, "#prG"); pg.wait_for_timeout(500); check(ui + " OLD LOGIN REFUSED", "purani" in msg(pg) and pg.locator("#prA").count() == 0, msg(pg)); pg.evaluate("window.__stale=0")
        pg.click("#prF"); pg.wait_for_timeout(400); check(ui + " MAIL LINK TO THE OWNER ONLY", pg.evaluate("window.__mail") == OWN and "bhej diya" in msg(pg), msg(pg))
        pg.click("#prB"); pg.wait_for_timeout(300); pg.fill("#pinIn", "111222"); pg.wait_for_timeout(600); check(ui + " BACK TO THE PIN", "Galat PIN" in pg.inner_text("#pinMsg") and sec(pg) == {"h": H(OLD)})
        pg.click("#pinFg"); tap(pg, "#prG"); pg.wait_for_selector("#prA"); pg.wait_for_timeout(300); shot(pg, "pin_3_" + ui)
        new_pin(pg, "12345"); a = msg(pg); new_pin(pg, "777777"); q = msg(pg); new_pin(pg, "345678"); r = msg(pg); new_pin(pg, NEW, NEW2); m = msg(pg)
        check(ui + " WEAK OR DIFFERENT PIN REFUSED", "6 ank" in a and "aasaan" in q and "aasaan" in r and "same nahi" in m and sec(pg) == {"h": H(OLD)}, [a, q, r, m])
        new_pin(pg, NEW); pg.wait_for_timeout(1500); S = sec(pg)
        check(ui + " NEW PIN SAVED", S["h"] == H(NEW) and S["by"] == "uO" and S["how"] == "google" and set(S) == {"h", "changedAt", "by", "how"}, sorted(S)); check(ui + " OPEN", pg.locator("#pinLock").count() == 0 and not pg.evaluate("document.body.classList.contains('locked')"))
        now = rest(pg); check(ui + " NOTHING ELSE TOUCHED", now == before, sorted(k for k in set(now) | set(before) if now.get(k) != before.get(k)))
        n = db(pg).get("notif", {}).get("uO", {}); check(ui + " OWNER TOLD", any("PIN badla" in json.dumps(x, ensure_ascii=False) for x in n.values()) and set(db(pg).get("notif", {})) == {"uO"}, list(n.values())[:1])
        pg.evaluate("sessionStorage.removeItem('sv_pin_s')"); pg.reload(); pg.wait_for_selector("#pinIn"); pg.wait_for_timeout(900); pg.fill("#pinIn", OLD); pg.wait_for_timeout(600); o = pg.inner_text("#pinMsg"); pg.fill("#pinIn", NEW); pg.wait_for_timeout(900)
        check(ui + " OLD PIN DEAD, NEW ONE OPENS", "Galat" in o and pg.locator("#pinLock").count() == 0, o)
        # from inside: "PIN badlo", old PIN forgotten
        pg.evaluate("(()=>{const b=document.createElement('button');b.dataset.pinchange='1';b.id='tpc';document.body.appendChild(b);b.click()})()"); pg.wait_for_selector("#pcFg"); pg.click("#pcFg"); tap(pg, "#prG"); pg.wait_for_selector("#prA"); pg.wait_for_timeout(300); shot(pg, "pin_4_" + ui); new_pin(pg, NEW2); pg.wait_for_timeout(600)
        check(ui + " NEW PIN FROM SETTINGS", sec(pg)["h"] == H(NEW2) and pg.locator("#prA").count() == 0); c.close()
    # installed app: Google's window cannot open there, so only the owner password; remembered for 30 days when he ticks it
    pg, c = start("ghar", "window.Capacitor={isNativePlatform:()=>true,registerPlugin:()=>new Proxy({},{get:()=>async()=>({})})}"); pg.wait_for_selector("#pinFg", timeout=30000); pg.click("#pinFg"); pg.wait_for_selector("#prP"); g = pg.locator("#prG").count(); pg.fill("#prP", "ownerpass"); tap(pg, "#prGo"); pg.wait_for_selector("#prA"); pg.check("#prRem"); new_pin(pg, NEW); pg.wait_for_timeout(500)
    R = json.loads(pg.evaluate("localStorage.getItem('sv_pin')") or "{}"); check("INSTALLED APP", g == 0 and sec(pg)["how"] == "password" and R.get("h") == H(NEW)); c.close()
    # after a password reset by e-mail every old session is over: the same button logs him in again and goes on
    pg, c = start("ghar"); pg.wait_for_selector("#pinFg", timeout=30000); pg.click("#pinFg"); pg.evaluate("firebase.auth().signOut()"); pg.fill("#prP", "ownerpass"); tap(pg, "#prGo"); pg.wait_for_selector("#prA"); new_pin(pg, NEW); check("AFTER A PASSWORD RESET", sec(pg)["h"] == H(NEW)); c.close()
    # not logged in: one door (no PIN under it), with a way out when the password is forgotten
    for ui in ("classic", "ghar"):
        pg, c = start(ui, who=None); pg.wait_for_selector("#lkLogin #lkG", timeout=30000); pg.wait_for_timeout(900); shot(pg, "pin_5_" + ui); pl = pg.locator("#pinLock").count(); pg.click("#lkF"); pg.wait_for_timeout(300); t = pg.inner_text("#lkErr"); pg.fill("#lkP", "nope-nope"); tap(pg, "#lkS"); pg.wait_for_timeout(400); w = pg.inner_text("#lkErr")
        ml = pg.evaluate("window.__mail"); pg.fill("#lkP", "ownerpass"); tap(pg, "#lkS"); pg.wait_for_selector("#pinLock #pinIn", timeout=30000); check(ui + " LOGIN DOOR", pl == 0 and ml == OWN and "bhej diya" in t and "galat" in w and pg.locator("#lkLogin").count() == 0, [t[:40], w]); c.close()
    # the new design on a phone where nobody is logged in: the login page stands still (it once painted itself without end and froze the phone), and Google opens the app
    pg, c = start("auto", who=None, page="index.html?ui=ghar"); pg.wait_for_selector(".auth #aG", timeout=20000); pg.wait_for_timeout(2500); shot(pg, "pin_8_login")
    n = pg.evaluate("new Promise(r=>{let n=0;const o=new MutationObserver(x=>n+=x.length);o.observe(document.body,{childList:true,subtree:true});setTimeout(()=>{o.disconnect();r(n)},1200)})")
    check("LOGIN PAGE STANDS STILL", n < 40 and pg.locator("#view>.gx-hero2").count() == 1, n); pg.click("#aG"); pg.wait_for_function("isOwner&&view==='owner'", timeout=20000); pg.wait_for_timeout(1500); check("GOOGLE OPENS THE APP", pg.locator(".gx-nav").count() >= 1 and pg.locator(".auth").count() == 0); c.close()
    # slow network: no zero and no "all clear" before the books are in
    SEED["lk"]["config"]["security"] = enc({"h": "TESTPIN"}); T = {}
    pg, c = start("ghar", "sessionStorage.setItem('sv_pin_s','TESTPIN')", __slow="9000"); pg.wait_for_function("document.querySelector('#main .gx-hero h1')&&LKX.db", timeout=30000); pg.wait_for_timeout(2600)
    for v in ("home", "kaam", "khata", "txn", "register", "report", "team"): pg.evaluate("v=>LKX.setView(v)", v); pg.wait_for_timeout(520); T[v] = pg.inner_text("#main"); (shot(pg, "pin_6_open_" + v) if v in ("home", "kaam") else None)
    check("OPENING, NO FALSE ZERO", pg.evaluate("LKX.opening()") and not any(x in t for t in T.values() for x in ("₹0", "0 kaam", "baaki nahi", "saaf hai", "control me", "0 entry")), {k: t.split("\n")[-3:] for k, t in T.items()})
    pg.evaluate("LKX.setView('home')"); pg.wait_for_function("!LKX.opening()", timeout=20000); pg.wait_for_timeout(900); t = pg.inner_text("#main"); shot(pg, "pin_7_open"); check("THEN THE REAL NUMBERS", "khul raha" not in t and "₹15,000" in t and pg.locator("#main .gx-sk").count() == 0, t[:120].replace("\n", " | "))
    pg.evaluate("LKX.setView('kaam')"); pg.wait_for_timeout(500); t = pg.inner_text("#main"); check("KAAM REAL", "aa rahi" not in t and "kaam" in t.lower(), t[:80].replace("\n", " | ")); c.close(); b.close()
E_ = [e for e in errors if "404" not in e and "Failed to load" not in e and "vibrate" not in e and "ERR_" not in e and "fetching the script" not in e]  # (the notification worker's file cannot be fetched on the test address)
print("ERRORS:", E_[:6]); print("PINRESET OK" if not bad and not E_ else "PINRESET FAIL " + str(bad))
