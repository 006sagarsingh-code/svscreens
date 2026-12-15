import os,sys,json
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'p1.py')).read();exec(_s[:_s.find("with sync_playwright() as p:\n    b=p.chromium")])
# Aerova: Delhi / Jhansi / Punjab — teeno ka alag hisaab. Amounts untouched; only the branch book changes.
def E(t,amt,**k):return enc({"type":t,"amount":amt,"paid":0,"status":"active","date":today,"month":today[:7],"createdAt":today+"T10:00:00","mode":"UPI",**k})
JP={**J1,"customer":"AEROVA HOME SYSTEM PUNJAB - (MR. PARVEEN)","source":"Dealer","dealer":"AEROVA HOME SYSTEMS","account":"Aerova","address":"11-F RISHI NAGAR, LUDHIANA"}
SEED["lk"]["jobs"]["JP"]=enc(JP)
SEED["lk"]["entries"].update({
 "S1":E("sale",5526000,party="AEROVA HOME SYSTEMS",partyKey="aerova home systems",account="Aerova",site=JP["customer"],jobId="JP"),   # Punjab order (dealer = Aerova)
 "R1":E("receipt",1000000,party="AEROVA HOME SYSTEMS",partyKey="aerova home systems",account="Aerova",site=JP["customer"],jobId="JP"), # Punjab order advance
 "S2":E("sale",3000000,party="AEROVA HOME SYSTEMS",partyKey="aerova home systems",account="Aerova",site="MR. SHARMA, SAKET"),          # Delhi
 "R2":E("receipt",500000,party="AEROVA HOME SYSTEMS",partyKey="aerova home systems",account="Aerova"),                                 # lump-sum → Delhi
 "S3":E("sale",2000000,party="AEROVA HOME SYSTEMS",partyKey="aerova home systems",account="Aerova Jhansi",site="JHANSI SITE"),        # Jhansi
 "S4":E("sale",700000,party="AEROVA PUNJAB",partyKey="aerova punjab",account="Aerova",site="BATHINDA")})                               # Punjab by party name
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);pg=mk(b.new_context(viewport={"width":1280,"height":900}))
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(9000)
    r=pg.evaluate("()=>{const x=window.__svPdf.ledger();x.bal=Object.fromEntries(x.bal);return x}")
    print(json.dumps(r,indent=0))
    bal=r["bal"];pb=bal.get("Aerova Home Systems - (Punjab)");dl=bal.get("Aerova Home Systems - (Delhi)");jh=bal.get("Aerova Home Systems - (Jhansi)")
    ok=pb==5526000-1000000+700000 and dl==3000000-500000 and jh==2000000 and "Aerova Punjab" in r["accs"]
    print("AEROVA3 OK" if ok else f"AEROVA3 FAIL pb={pb} dl={dl} jh={jh}")
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
