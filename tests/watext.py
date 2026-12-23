"""WhatsApp texts: as long as the owner has not turned the short ones on, every text stays the old one; after his tap every text is the short one
(about 25 words, one question, no "ji", no "Namaste", no unfilled value), only the switch itself is saved, and one tap brings the old ones back."""
import os, sys, json, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
bad = []
def check(n, ok, more=""): print(n + ":", bool(ok), str(more)[:400]); (None if ok else bad.append(n))
def db(pg): return json.loads(pg.evaluate("localStorage.getItem('__fakedb')"))
def conf(pg): v = db(pg)["lk"].get("config", {}).get("warranty"); return json.loads(v["j"]) if v else {}
ALL = """()=>{const X=window.LKX,W=X.wa,o=[],J=[...X.jobs.values()],add=(k,t)=>o.push([k,String(t)]);
for(const j of J){for(const [k,t] of W.waTemplates(j))add("order "+k,t);for(const k of ["shift","pre","ack"])add(k,W.IC_MSG[k](j,X.addDay(X.today(),2)));add("remind",W.IC_MSG.remind(j));if(j.kind==="order"&&j.doneAt)add("svc",W.svcMsg({j}))}
for(const c of X.clients.list)for(const tag of ["all","m"])add("stmt",W.clientWaText(c,{tag,from:X.today().slice(0,8)+"01",to:X.today()}));
const q={id:"q1",type:"quote",no:"1720",customer:"MR. RAHUL SHARMA",phone:"9800000001",rows:[{d:"PLEATED MESH DOOR",w:"90",h:"210",q:"1",r:"220"}],totals:{grand:5430000}};
for(const n of [1,4,10,25,40])add("quote "+n,W.qMsg({...q,date:X.addDay(X.today(),-n)}));add("quote chq",W.qMsg({...q,chq:true,date:X.today()}));
const c={customer:"MR. RAHUL SHARMA",no:"SVW-410",order:"SV-1",prod:"poly",more:[],inst:X.today(),phone:"9800000001",colsBy:{}};
add("cert",W.wcWaText(c,"cert"));add("cert hc",W.wcWaText({...c,prod:"hc"},"cert"));add("cert 2",W.wcWaText({...c,more:[{k:"hc"}]},"cert"));add("review",W.wcWaText(c,"remind"));
add("lead",W.leadMsg({name:"ANITA",product:"Honeycomb Partition"}));add("lead no name",W.leadMsg({name:"",product:"Aur"}));return o}"""
def words(t): return len([w for w in re.sub(r"https?://\S+|[–·()*]", " ", t).split() if re.search(r"\w", w)])
os.environ["SV_UI"] = "ghar"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, timezone_id="Asia/Kolkata"); pg = mk(ctx); pg.goto(ORIGIN + "manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", SEED)
    pg.evaluate("localStorage.setItem('svUI','ghar')"); as_user(pg, "owner"); pg.goto(ORIGIN + "lekha/index.html"); pg.wait_for_function("window.LKX&&LKX.jobsReady&&LKX.jobs.size>1", timeout=60000); pg.wait_for_timeout(2500)
    old = pg.evaluate(ALL); before = db(pg); c0 = conf(pg)
    check("OLD TEXTS BY DEFAULT", old and all("Namaste" in t for _, t in old), len(old))
    pg.click("[data-gh=menu]"); pg.wait_for_timeout(800); pg.click(".gx-dw [data-watexts]"); pg.wait_for_timeout(900); check("FROM THE MENU", pg.locator("#waSw").count() == 1); pg.evaluate("LKX.closeSheet()"); pg.wait_for_timeout(500)
    pg.evaluate("LKX.openSettings()"); pg.wait_for_timeout(700); pg.click("[data-watexts]"); pg.wait_for_timeout(700)
    n = pg.locator(".watx").count(); S = pg.evaluate("LKX.wa.waSamples()"); check("SCREEN SHOWS EVERY TEXT", n == len(S) == 21, n); shot(pg, "wa_texts")
    check("READING SAVES NOTHING", db(pg)["lk"] == before["lk"])
    pg.click("#waSw"); pg.wait_for_timeout(1200); c1 = conf(pg)
    check("ONLY THE SWITCH IS SAVED", c1.pop("waShort", None) is True and c1 == c0, c1.keys())
    new = pg.evaluate(ALL); check("SAME LIST", len(new) >= len(old) - 2, [len(old), len(new)])
    for k, t in new + S:
        w = words(t); w0 = [k, w, t]
        if w > 27 or t.count("?") > 1 or re.search(r"\bji\b|Namaste|\bHi\b|Hello|Badhiya|undefined|NaN|null|\[object|dhanyavaad|kripya|81787", t, re.I): check("TEXT " + k, False, w0)
    print("longest:", max(words(t) for _, t in new + S)); [print("  ", k, "|", t.replace("\n", " / ")) for k, t in dict((k, t) for k, t in new).items()]
    pg.evaluate("LKX.wa.openWaTexts()"); pg.wait_for_timeout(500); pg.click("#waSw"); pg.wait_for_timeout(1000)
    check("ONE TAP BACK", pg.evaluate(ALL) == old and conf(pg).get("waShort") is False)
    print("ERRS:", [e for e in ERR] if "ERR" in globals() else "-"); b.close()
print("WATEXT OK" if not bad else "WATEXT FAIL " + str(bad)); sys.exit(1 if bad else 0)
