"""Safety lock: the customer's page lives on its own visit only (no team list, no other customer, no note or amount), the live dot goes to the one
customer the team is heading to, old public copies get small, and the app opens its newest version by itself – never in the middle of a form."""
import os, sys, json, time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
import datetime as dt
now = int(time.time() * 1000); yday = (dt.date.today() - dt.timedelta(days=9)).isoformat(); bad = []
ST = lambda i, n, t, ll, **k: {"id": i, "name": n, "mob": "98999888" + i[-1] + "0", "addr": "House " + i + ", Vasant Kunj, New Delhi", "work": "Pleated mesh", "time": t, "ll": ll, **k}
SEED["config"]["app"]["phones"]["govind"] = "9811100000"; SEED["config"]["app"]["roster"]["govind"]["veh"] = {"no": "DL-3S-AB-1234", "type": "2 Wheeler"}
SEED["config"]["brand"] = {"review": "https://g.page/r/demo/review"}; SEED["config"]["rates"] = [{"p": "Secret rate", "r": 200}]
SEED["routes"] = {f"{today}-govind": {"exec": "govind", "date": today, "stops": [ST("s1", "Anita Sharma", "11:00 AM", [28.52, 77.15]), ST("s2", "Rohan Mehta", "1:00 PM", [28.50, 77.10]), ST("s3", "Neha Gupta", "3:00 PM", [28.48, 77.08])]},
                  f"{yday}-govind": {"exec": "govind", "date": yday, "stops": [ST("o1", "Purana Ek", "11:00 AM", [28.5, 77.1]), ST("o2", "Purana Do", "1:00 PM", [28.5, 77.1])]}}
SEED["trips"] = {f"{today}-govind": {"exec": "govind", "date": today, "start": {"at": now - 3600000}, "stops": {}},
                 f"{yday}-govind": {"exec": "govind", "date": yday, "start": {"at": now - 9 * 864e5}, "stops": {"o1": {"arr": {"at": now - 9 * 864e5}, "dep": {"at": now - 9 * 864e5 + 9e5, "outcome": "quote", "note": "INTERNAL NOTE", "amt": 54321}}}}}
SEED["pub"] = {"o1": {"d": yday, "e": "govind", "me": {"id": "o1", "name": "Purana"}, "others": [{"id": "o2", "ord": 1}], "tr": {"start": 1, "stops": {"o1": {"arr": {"at": 1}, "dep": {"at": 2, "note": "INTERNAL NOTE", "amt": 54321}}, "o2": {"arr": 0, "dep": 0}}}}}
def db(pg): return json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
def check(n, ok, more=""): print(n + ":", bool(ok), more); (None if ok else bad.append(n))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, timezone_id="Asia/Kolkata"); pg = mk(ctx); pg.goto(ORIGIN + "manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}", SEED)
    as_user(pg, "govind"); pg.goto(ORIGIN + "index.html"); pg.wait_for_function("typeof DATA_ON!=='undefined'&&DATA_ON&&Object.keys(ROUTES).length>0", timeout=60000); pg.wait_for_timeout(1500)
    pg.evaluate("pubSync()"); pg.wait_for_timeout(600); pg.evaluate("gpsPush('govind',28.515,77.17,8,6)"); pg.wait_for_timeout(700); P = db(pg)["pub"]
    check("ONLY OWN VISIT", all(not any(o in json.dumps(P[i]) for o in ("s1", "s2", "s3") if o != i) for i in ("s1", "s2", "s3")))
    check("HEADING TO", [P[i]["tr"]["nx"] for i in ("s1", "s2", "s3")] == [1, 0, 0], [P[i]["tr"]["nx"] for i in ("s1", "s2", "s3")])
    check("LIVE DOT TO ONE", P["s1"].get("lv", {}).get("lat") == 28.515 and "lv" not in P["s2"] and "lv" not in P["s3"])
    check("PERSON WITH THE VISIT", P["s1"]["x"]["n"] == "Govind" and P["s1"]["x"]["ph"] == "9811100000" and P["s1"]["x"]["k"] == "sales" and P["s1"]["x"]["rv"].startswith("https://g.page"))
    check("APP VERSION ON LIVE", db(pg)["live"]["govind"].get("ver") == json.load(open(WEB / "ver.json"))["v"])
    # first visit done: the dot and "on the way" move on, no note or amount goes out
    pg.evaluate("async t=>{await RDB.ref('trips/'+TODAY+'-govind/stops/s1').set({arr:{at:t-9e5,gps:[28.5,77.1,9]},dep:{at:t,outcome:'quote',note:'INTERNAL NOTE',amt:54321}})}", now); pg.wait_for_timeout(700)
    pg.evaluate("pubSync()"); pg.wait_for_timeout(500); pg.evaluate("GPS.last=0;gpsPush('govind',28.505,77.12,8,6)"); pg.wait_for_timeout(700); P = db(pg)["pub"]
    check("DOT MOVES ON", "lv" not in P["s1"] and P["s2"]["lv"]["lat"] == 28.505 and [P[i]["tr"]["nx"] for i in ("s1", "s2")] == [0, 1])
    check("NO NOTE, NO AMOUNT", "INTERNAL" not in json.dumps({k: P[k] for k in ("s1", "s2", "s3")}) and "54321" not in json.dumps({k: P[k] for k in ("s1", "s2", "s3")}) and P["s1"]["tr"]["stops"]["s1"]["dep"] == {"at": now})
    # the customer: the team list, rates and staff location are not there for this page any more
    full = db(pg); lock = {k: v for k, v in full.items() if k in ("pub", "ratings")}; pg.evaluate("s=>{localStorage.removeItem('__fakeuser');localStorage.setItem('__fakedb',JSON.stringify(s))}", lock)
    T = {}
    for i in ("s1", "s2", "s3"):
        pg.goto(ORIGIN + f"t.html?e=govind&s={i}&d={today}"); pg.wait_for_timeout(2500); T[i] = pg.inner_text("#box").replace("\n", " | "); shot(pg, "lock_" + i)
        if i == "s2": check("CUSTOMER ON THE WAY", "on the way" in T[i] and pg.evaluate("document.body.classList.contains('live')") and pg.locator('a[href="tel:+919811100000"]').count() == 1 and "DL-3S-AB-1234" in T[i], T[i][:120])
    check("CUSTOMER NEXT IN LINE", "next in line" in T["s3"], T["s3"][:110]); check("CUSTOMER DONE", "completed" in T["s1"].lower(), T["s1"][:90])
    # owner app: older public copies become small, once; routes and trips stay exactly as they were
    pg.evaluate("s=>localStorage.setItem('__fakedb',JSON.stringify(s))", full); as_user(pg, "owner"); pg.goto(ORIGIN + "index.html"); pg.wait_for_function("typeof DATA_ON!=='undefined'&&DATA_ON&&Object.keys(ROUTES).length>1&&Object.keys(TRIPS).length>1", timeout=60000); pg.wait_for_timeout(1500)
    before = {k: json.dumps(db(pg)[k], sort_keys=True) for k in ("trips",)}; pg.evaluate("pubTrim()"); pg.wait_for_timeout(2500); D = db(pg); o = json.dumps(D["pub"]["o1"])
    check("OLD COPIES SMALL", "o2" not in o and "INTERNAL" not in o and "54321" not in o and D["pub"]["o1"]["tr"]["stops"]["o1"]["dep"]["at"] > 0 and "o2" not in D["pub"], o[:160])
    check("TRIPS UNTOUCHED", before["trips"] == json.dumps(D["trips"], sort_keys=True) and "INTERNAL NOTE" in before["trips"])
    # newest version by itself
    pg.evaluate("sessionStorage.removeItem('svFresh');window.__mark=1"); pg.route("**/ver.json*", lambda r: r.fulfill(body='{"v":"zzz"}', content_type="application/json"))
    pg.evaluate("openAdd()"); pg.wait_for_timeout(600); pg.evaluate("SVFresh.look()"); pg.wait_for_timeout(1500); check("FORM OPEN → NO RELOAD", pg.evaluate("window.__mark===1&&SVFresh.next==='zzz'"))
    pg.evaluate("closeSheet()"); pg.wait_for_timeout(400); pg.evaluate("SVFresh.look()"); pg.wait_for_timeout(6000); check("IDLE → NEWEST OPENS", pg.evaluate("window.__mark!==1"))
    pg.evaluate("window.__mark=2"); pg.evaluate("SVFresh.look()"); pg.wait_for_timeout(2500); check("NO SECOND RELOAD", pg.evaluate("window.__mark===2"))
    b.close()
E_ = [e for e in errors if "404" not in e and "Failed to load" not in e and "vibrate" not in e and "ERR_" not in e]
print("ERRORS:", E_[:6]); print("LOCK OK" if not bad and not E_ else "LOCK FAIL " + str(bad))
