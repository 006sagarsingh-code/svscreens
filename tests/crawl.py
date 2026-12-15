import os,sys,json,time,re
# A-to-Z crawler: opens every screen, tab and button of Lekha (owner), team quotation page and the field app (owner / sales / install)
# on a rich fake data set, and reports every JS error with where it happened. Confirm dialogs are dismissed (nothing destructive goes through).
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'e2e.py')).read();exec(_s[:_s.find("with sync_playwright() as p:")])
from playwright.sync_api import sync_playwright
def E(t,amt,**k):return enc({"type":t,"amount":amt,"paid":0,"status":"active","date":today,"month":today[:7],"createdAt":today+"T09:00:00","mode":"UPI",**k})
JP={**J1,"status":"open","doneAt":None,"customer":"AEROVA HOME SYSTEM PUNJAB - (MR. PARVEEN)","source":"Dealer","dealer":"AEROVA HOME SYSTEMS","account":"Aerova","address":"11-F RISHI NAGAR, LUDHIANA","ordNo":87,"rcQuoteId":"RP","value":5526000,"materials":[{"n":"Subframe 1.00\" X 4.00\"","ok":False}]}
JC={"kind":"complaint","status":"open","customer":"MR. GUPTA","phone":"+91-98100 22211","address":"SAKET","issue":"Mesh loose","dueDate":today,"createdAt":today+"T08:00:00"}
SEED["lk"]["jobs"].update({"JP":enc(JP),"JC":enc(JC)})
SEED["lk"]["receipts"]["RP"]=enc({"type":"order","jobId":"JP","os":1,"fyL":"2026-27","no":"87","date":today,"customer":JP["customer"],"band":"GERMAN PLEATED MESH 95 GSM  -  JINDAL ALUMINIUM SECTIONS","rows":[
  {"d":"GERMAN PLEATED MESH DOOR","op":"C","var":"SLEEK","loc":"BALCONY","fl":"GROUND FLOOR","cP":"WHITE","cM":"GREY","col":"WHITE / GREY","w":"240","h":"230","q":"1","r":"275"},
  {"d":"HONEYCOMB PARTITION DOOR","op":"4P","p4s":"H","p4m":"M","mt":"pet","loc":"LIVING","fl":"1ST FLOOR","col":"BROWN / BLACK / BEIGE","w":"420","h":"250","q":"1","r":"350"},
  {"d":"FIXED MESH","mt":"ss","loc":"KITCHEN","fl":"1ST FLOOR","col":"BLACK / BLACK","w":"200","h":"40","q":"1","r":"320"},
  {"d":"SUBFRAME 1.00\" X 2.00\"","acc":1,"u":"RFT","q":"12","r":"45","w":"","h":""}],"totals":{"area":120},"updatedAt":today+"T10:00:00"})
SEED["lk"]["entries"].update({
 "S1":E("sale",5526000,party="AEROVA HOME SYSTEMS",partyKey="aerova home systems",account="Aerova",site=JP["customer"],jobId="JP"),
 "R2":E("receipt",500000,party="AEROVA HOME SYSTEMS",partyKey="aerova home systems",account="Aerova"),
 "X1":E("expense",30000,category="Petrol",detail="bike",holder="Vikas",mode="Cash"),
 "T1":E("transfer",200000,fromH="Govind",toH="Sagar",from_="Cash",to="Cash",mode=""),
 "P1":E("purchase",1200000,party="JINDAL",partyKey="jindal",category="Material"),
 "PV":enc({"type":"expense","amount":45000,"paid":0,"status":"pending","voice":True,"date":today,"month":today[:7],"createdAt":today+"T21:00:00","mode":"Cash","category":"Petrol","detail":"voice","holder":"Sagar"})})
errs=[];step=["start"]
def hook(pg):
    pg.on("pageerror",lambda e:errs.append(f"[{step[0]}] {e} @ {str(getattr(e,'stack','') or '')[:260]}"))
    pg.on("console",lambda m:errs.append(f"[{step[0]}] console: {m.text[:200]}") if m.type=="error" and "404" not in m.text and "ERR_" not in m.text else None)
    pg.on("dialog",lambda d:d.dismiss())
    pg.on("popup",lambda p:p.close())
SKIP=re.compile(r"sign ?out|log ?out|lock|sos|emergency|band karo app|reset|restore|delete|uninstall|logout",re.I)
CANDS="""(scope)=>{const root=scope?document.querySelector(scope):document;if(!root)return [];const out=[];let i=0;
  root.querySelectorAll('button,[role=button],summary').forEach(b=>{if(b.closest('#sheetRoot .sheet')&&!scope)return;const r=b.getBoundingClientRect();if(b.disabled||!r.width||!r.height)return;
    const st=getComputedStyle(b);if(st.visibility==='hidden'||st.display==='none')return;const t=(b.innerText||b.getAttribute('aria-label')||'').trim().slice(0,40);b.setAttribute('data-crawl',++i);out.push([i,t])});return out}"""
def close_sheet(pg):
    pg.evaluate("()=>{try{if(typeof closeSheet==='function')closeSheet()}catch(_){};document.querySelectorAll('[data-close]').forEach(b=>b.click&&0)}")
    try: pg.keyboard.press("Escape")
    except Exception: pass
def sheet_open(pg):
    return pg.evaluate("()=>!!document.querySelector('.sheet, [role=dialog][open], .modal.show')")
def click(pg,i):
    try: pg.evaluate(f"()=>{{const b=document.querySelector('[data-crawl=\"{i}\"]');if(b)b.click()}}");return True
    except Exception as e: errs.append(f"[{step[0]}] click failed {e}");return False
def crawl_lekha(pg,url,label,maxb=45):
    pg.goto(url);pg.wait_for_timeout(7000)
    views=pg.evaluate("()=>[...new Set([...document.querySelectorAll('[data-view]')].map(b=>b.dataset.view))]")
    n=0
    for v in views:
        step[0]=f"{label} view:{v}";pg.evaluate(f"()=>{{const b=document.querySelector('[data-view=\"{v}\"]');b&&b.click()}}");pg.wait_for_timeout(1200)
        segs=pg.evaluate("()=>[...document.querySelectorAll('main .seg button')].map(b=>b.innerText.trim())") or [""]
        for sg in segs:
            if sg:
                step[0]=f"{label} view:{v} tab:{sg}";pg.evaluate(f"()=>{{const b=[...document.querySelectorAll('main .seg button')].find(b=>b.innerText.trim()==={json.dumps(sg)});b&&b.click()}}");pg.wait_for_timeout(900)
            cands=pg.evaluate(CANDS,"main") or []
            for i,t in cands[:maxb]:
                if SKIP.search(t) or not t: continue
                step[0]=f"{label} view:{v} tab:{sg} btn:{t}"
                # re-tag (render may have changed) and click by text order
                cur=pg.evaluate(CANDS,"main");m=[c for c in cur if c[1]==t]
                if not m: continue
                u0=pg.url;click(pg,m[0][0]);pg.wait_for_timeout(700);n+=1
                if sheet_open(pg):
                    sc=pg.evaluate(CANDS,".sheet") or []
                    for j,tt in sc[:12]:
                        if not tt or SKIP.search(tt) or re.search(r"save|bhejo|send|whatsapp|final|approve|hatao|complete|cancel|mark|done|ho gaya|✓|✕|delete|remove|submit|confirm",tt,re.I): continue
                        step[0]=f"{label} view:{v} tab:{sg} btn:{t} > sheet:{tt}";click(pg,j);pg.wait_for_timeout(500);n+=1
                    close_sheet(pg);pg.wait_for_timeout(300)
                if pg.url.split("#")[0]!=u0.split("#")[0]:
                    pg.goto(url);pg.wait_for_timeout(5000);pg.evaluate(f"()=>{{const b=document.querySelector('[data-view=\"{v}\"]');b&&b.click()}}");pg.wait_for_timeout(800)
                    if sg: pg.evaluate(f"()=>{{const b=[...document.querySelectorAll('main .seg button')].find(b=>b.innerText.trim()==={json.dumps(sg)});b&&b.click()}}");pg.wait_for_timeout(500)
    return n
def crawl_simple(pg,url,label,rounds=2,maxb=60):
    pg.goto(url);pg.wait_for_timeout(6000);n=0;seen=set()
    for r in range(rounds):
        cands=pg.evaluate(CANDS,None) or []
        for i,t in cands[:maxb]:
            if not t or SKIP.search(t) or (r,t) in seen: continue
            seen.add((r,t));step[0]=f"{label} btn:{t}"
            cur=pg.evaluate(CANDS,None);m=[c for c in cur if c[1]==t]
            if not m: continue
            u0=pg.url;click(pg,m[0][0]);pg.wait_for_timeout(700);n+=1
            if sheet_open(pg): close_sheet(pg);pg.wait_for_timeout(300)
            if pg.url.split("#")[0]!=u0.split("#")[0]: pg.goto(url);pg.wait_for_timeout(4500)
    return n
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    tot={}
    for vw,lab in [((390,844),"mobile"),((1280,900),"desktop")]:
        ctx=b.new_context(viewport={"width":vw[0],"height":vw[1]},accept_downloads=True);pg=mk(ctx);hook(pg)
        pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
        as_user(pg,"owner")
        if os.environ.get("CRAWL_FIELD"):
            if lab!="mobile": continue
        else: tot[f"lekha-{lab}"]=crawl_lekha(pg,ORIGIN+"lekha/",f"LEKHA/{lab}")
        if lab=="mobile":
            tot["team-owner"]=crawl_simple(pg,ORIGIN+"lekha/team.html#q","TEAMQ/owner")
            tot["field-owner"]=crawl_simple(pg,ORIGIN,"FIELD/owner")
            for who in ["govind","kuldeep"]:
                as_user(pg,who);tot[f"field-{who}"]=crawl_simple(pg,ORIGIN,f"FIELD/{who}");tot[f"teamq-{who}"]=crawl_simple(pg,ORIGIN+"lekha/team.html#q",f"TEAMQ/{who}",rounds=1)
        ctx.close()
    b.close()
allerr=[e for e in errs+[x for x in errors] if "favicon" not in e and "Failed to load resource" not in e]
uniq=[];[uniq.append(e) for e in allerr if e.split("] ",1)[-1][:120] not in [u.split("] ",1)[-1][:120] for u in uniq]]
print("CLICKS",json.dumps(tot));print("ERRORS",len(allerr),"UNIQUE",len(uniq))
for e in uniq[:60]:print(" -",e[:420])
print("CRAWL OK" if not uniq else "CRAWL FAIL")
