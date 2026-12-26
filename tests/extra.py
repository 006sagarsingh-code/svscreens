import os,sys,json
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'aerova3.py')).read();exec(_s[:_s.find("SEED[\"lk\"][\"jobs\"][\"JP\"]")])
# Extra amount: money above a bill stays apart, it never pays another bill by itself. bills due - extra - running advance = closing balance.
D=lambda n,**k:enc({**J1,"customer":"AEROVA HOME SYSTEMS - (SITE %d)"%n,"address":"PLOT %d, TEST ROAD"%n,"source":"Dealer","dealer":"AEROVA HOME SYSTEMS","account":"Aerova","ordNo":300+n,"status":"done","doneAt":today,"dueDate":today,"orderDate":today,"saleId":"SE%d"%n,"value":[0,1000000,2000000,3000000][n],**k})
def V(t,amt,**k):return enc({"type":t,"amount":amt,"paid":0,"status":"active","date":today,"month":today[:7],"createdAt":today+"T10:00:00","holder":"Sagar","mode":"AU Bank","party":"AEROVA HOME SYSTEMS","partyKey":"aerova home systems","account":"Aerova",**k})
SEED["lk"]["jobs"]={"JE1":D(1),"JE2":D(2),"JE3":D(3,status="open",doneAt=None),"JE4":D(3,status="cancelled",doneAt=None,saleId="",ordNo=304)}
SEED["lk"]["entries"]={"SE1":V("sale",1000000,jobId="JE1"),"SE2":V("sale",2000000,jobId="JE2"),"SE3":V("sale",3000000,jobId="JE3",pending=True),"AE3":V("receipt",500000,jobId="JE3",kind="advance",mode="Cash"),
 "AE4":V("receipt",400000,jobId="JE4",kind="advance"),"RF4":V("refund",400000,jobId="JE4")}
Q="""()=>{const X=LKX,L=X.clientLedger(X.clientById('c_aerova_dl'),'2000-01-01',X.today());return {close:L.close,due:L.billsDue,extra:L.extra,run:L.runAdv,n:L.extras.length,age:L.age.a30,due1:X.jobMoney(X.jobs.get('JE1')).due,due2:X.jobMoney(X.jobs.get('JE2')).due,rec:[...X.entries.values()].filter(e=>e.type==='receipt'&&e.status==='active').map(e=>[e.amount,e.jobId||'',e.extraOf||'',e.note||''])}}"""
def pay(pg,split):
    pg.evaluate("[...document.querySelectorAll(\"button\")].find(b=>b.offsetParent&&b.innerText.trim()===\"Sagar\")?.click()");pg.wait_for_timeout(1200)
    pg.evaluate("LKX.openEntry({type:'receipt'})");pg.wait_for_timeout(900)
    pg.evaluate("(()=>{const q=document.getElementById('d_billq');q.value='301';q.dispatchEvent(new Event('input',{bubbles:true}))})()");pg.wait_for_timeout(700)
    pg.evaluate("document.querySelector('[data-billpick=JE1]').click()");pg.wait_for_timeout(700)
    pg.evaluate("(()=>{const q=document.getElementById('d_amount');q.value='13000';q.dispatchEvent(new Event('input',{bubbles:true}))})()");pg.wait_for_timeout(500)
    live=pg.evaluate("document.getElementById('billLive2').innerText")
    if split:pg.evaluate("document.querySelector('[data-spreadon]').click()");pg.wait_for_timeout(400)
    pg.evaluate("LKX.draft.mode='AU Bank';LKX.draft.holder='Sagar'")
    pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/^Save karo/.test(b.innerText.trim())).pop().click()");pg.wait_for_timeout(2500);return live
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);res=[]
    for split in (False,True):
        pg=mk(b.new_context(viewport={"width":390,"height":844}))
        pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('svUI','ghar')}",SEED)
        as_user(pg,"owner");pg.goto(ORIGIN+"lekha/?ui=ghar");pg.wait_for_timeout(8000)
        live=pay(pg,split);r=pg.evaluate(Q);r["live"]=live;res.append(r);print(json.dumps(r))
        if not split:
            pg.evaluate("LKX.closeSheet();LKX.setView('home')");pg.wait_for_timeout(1500);home=pg.evaluate("document.body.innerText").replace("\n"," ");bank="Bank, UPI ₹13,000" in home and "Cash ₹5,000" in home;print("HOME BANK:",bank)
    b.close()
a,s=res
ok=(a["due1"],a["due2"],a["extra"],a["run"],a["due"],a["close"],a["n"],a["age"])==(0,2000000,300000,500000,2000000,1200000,1,2000000) and not any("agle order" in x[3] for x in a["rec"]) and "adjust nahi hoga" in a["live"] and bank
ok2=s["due2"]==1700000 and s["extra"]==0 and s["close"]==1200000   # only after the owner's own tap
print("EXTRA OK" if ok and ok2 else f"EXTRA FAIL {ok} {ok2}")
print("ERRORS:",[e for e in errors if "404" not in e][:6])
