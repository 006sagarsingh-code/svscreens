import os,sys,json
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'p1.py')).read();exec(_s[:_s.find("with sync_playwright() as p:\n    b=p.chromium")])
# 🎤 Bol ke entry: #mic deep link opens the mic, speech fills the box, AI makes the entries, they are shown for review (nothing saved by itself)
INIT=r"""
(()=>{class FakeRec{constructor(){this.lang="";this.continuous=false;this.interimResults=false}
  start(){window.__micStarted=(window.__micStarted||0)+1;setTimeout(()=>{const r=[{0:{transcript:"petrol 300 cash vikas ne diya"},isFinal:true,length:1}];this.onresult&&this.onresult({resultIndex:0,results:r});setTimeout(()=>this.onend&&this.onend(),50)},300)}
  stop(){this.onend&&this.onend()}}
  window.webkitSpeechRecognition=FakeRec;window.SpeechRecognition=FakeRec;
  let real;Object.defineProperty(window,"claude",{configurable:true,get(){return real},set(v){real=v&&v.use?{...v,use:async n=>n==="sample"?{limits:async()=>({}),json:async p=>{window.__aiPrompt=p;return {items:[{type:"expense",date:new Date().toISOString().slice(0,10),amount:300,mode:"Cash",holder:"Vikas",category:"Petrol",detail:"petrol"}]}}}:v.use(n)}:v}})})();
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844});ctx.add_init_script(INIT)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(8000)
    chip=pg.locator("[data-voice].svvchip").count();fab=pg.locator("#svvFab").count()
    pg.goto(ORIGIN+"lekha/#mic");pg.wait_for_timeout(9000)
    st=pg.evaluate("({mic:window.__micStarted||0,txt:(document.getElementById('bkTxt')||{}).value||'',out:(document.getElementById('bkOut')||{}).innerText||'',ai:!!window.__aiPrompt,hash:location.hash})")
    pg.screenshot(path="/tmp/voice.png")
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));n_before=len(SEED["lk"]["entries"]);n_after=len(db["lk"]["entries"])
    print(json.dumps({"chip":chip,"fab":fab,**{k:(v[:160] if isinstance(v,str) else v) for k,v in st.items()},"saved_by_itself":n_after!=n_before}))
    # save → goes to Approval (pending), then approve with a corrected amount
    pg.locator("#bkGo").click();pg.wait_for_timeout(2500)
    db=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));new=[k for k in db["lk"]["entries"] if k not in SEED["lk"]["entries"]]
    pend=pg.evaluate("[...document.querySelectorAll('[data-svappr]')].length")
    pg.screenshot(path="/tmp/voice_home.png");pg.locator("[data-svappr]").first.click();pg.wait_for_timeout(800);pg.screenshot(path="/tmp/voice_ap.png");pg.fill("[data-apamt]","350");pg.locator("[data-apok]").first.click();pg.wait_for_timeout(2000)
    db2=json.loads(pg.evaluate("localStorage.getItem('__fakedb')"));pg.screenshot(path="/tmp/voice2.png")
    st2=pg.evaluate("ids=>ids.map(id=>{const e=window.__svPdf&&null;return id})",new)
    led=pg.evaluate("()=>window.__svPdf.ledger().acc.length")
    dec=lambda v:json.loads(v["j"]) if isinstance(v,dict) and "j" in v else v
    e1=dec(db["lk"]["entries"][new[0]]) if new else {};e2=dec(db2["lk"]["entries"][new[0]]) if new else {}
    print("NEW",len(new),"PENDCARD",pend,"BEFORE",e1.get("status"),e1.get("amount"),"AFTER",e2.get("status"),e2.get("amount"))
    ok2=len(new)==1 and pend==1 and e1.get("status")=="pending" and e2.get("status")=="active" and e2.get("amount")==35000
    ok=ok2 and chip==1 and fab==0 and st["mic"]>=1 and "petrol 300" in st["txt"] and st["ai"] and "300" in st["out"] and st["hash"]=="" and n_after==n_before
    print("VOICE OK" if ok else "VOICE FAIL")
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
