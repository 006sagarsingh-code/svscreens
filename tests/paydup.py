"""Blueprint v2 test: a team payment is never counted twice.
Installer saves a UPI payment with no network -> app closed/opened offline -> back online -> outbox replays
again and again (+ a simulated "it actually reached the server before the phone knew") -> exactly ONE payment
record on the server. Test only: no app or money code is changed."""
import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e5.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
def pays(pg):
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));return ((db.get("lkt") or {}).get("pay") or {}).get("uK") or {}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(6000)          # owner mirror -> lkt/jobs/J1
    as_user(pg,"kuldeep");pg.goto(ORIGIN+"lekha/team.html#pay");pg.wait_for_timeout(3000)
    pg.evaluate("localStorage.setItem('__fakeoffline','1')");pg.wait_for_timeout(600)
    pg.click("[data-tmpay='J1']");pg.wait_for_timeout(500);pg.fill("#tpA","2000");pg.click("[data-tpm='upi:Vikas']");pg.fill("#tpR","4821")
    pg.click("#tpOnly");pg.wait_for_timeout(9000)
    before=len(pays(pg));pend=pg.evaluate("SVOutbox.pending()");print("OFFLINE SAVE: server",before,"| outbox",pend)
    for _ in range(2):                                                                # app closed + opened, still offline
        pg.reload();pg.wait_for_timeout(2500)
    print("REOPENED OFFLINE: server",len(pays(pg)),"| outbox",pg.evaluate("SVOutbox.pending()"))
    # the write reached the server but the phone never got the OK: copy the outbox entry to the server ourselves
    pg.evaluate("""()=>{const L=JSON.parse(localStorage.getItem('sv_outbox_v1')||'[]');const db=JSON.parse(localStorage.getItem('__fakedb'));
      for(const x of L){if(!/^lkt\\/pay\\//.test(x.p))continue;let o=db;const ps=x.p.split('/');ps.slice(0,-1).forEach(k=>{o[k]=o[k]||{};o=o[k]});o[ps[ps.length-1]]=x.v}
      localStorage.setItem('__fakedb',JSON.stringify(db))}""")
    print("SERVER HAS IT ALREADY:",len(pays(pg)))
    pg.evaluate("localStorage.removeItem('__fakeoffline')");pg.reload();pg.wait_for_timeout(9000)
    for _ in range(3):
        pg.evaluate("SVOutbox.replay()");pg.wait_for_timeout(1500)
    pg.reload();pg.wait_for_timeout(5000)
    P=pays(pg);vals=[(x.get("amount"),x.get("status")) for x in P.values()]
    print("SERVER AFTER:",len(P),vals,"| outbox",pg.evaluate("SVOutbox.pending()"))
    ok=before==0 and pend>=1 and len(P)==1 and pg.evaluate("SVOutbox.pending()")==0
    b.close()
print("ERRORS:",[e for e in errors if "favicon" not in e][:8])
print("PAYDUP OK" if ok else "PAYDUP FAIL")
