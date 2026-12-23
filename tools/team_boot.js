/* ================= TEAM BOOT (team.html only – built by tools/build_team.py) ================= */
/* The team page runs the original Lekha code (same warranty certificate, same quotation PDF),
   but only on the team mirror "lkt/". No ledger, khata, cash, salary or reports are ever loaded. */
const TM={u:null,prof:null,slug:"",kind:"",name:"",mb:"",phone:"",tab:"",fold:{},q:{},exp:{},pay:{},sub:{},qEdit:null,xEdit:null,pref:null,ready:{jobs:false,rc:false},search:"",rdb:firebase.database()};
const TM_BANDS=[...RC_BANDS,["CRYSTAL FOLDING DOOR  -  JINDAL ALUMINIUM SECTIONS",650],["FROSTED PANEL DOOR  -  JINDAL ALUMINIUM SECTIONS",650],["SECURITY MESH + CRYSTAL FOLDING DOOR",1000],["HONEYCOMB CELLULAR FABRIC (PRINTED)  -  JINDAL ALUMINIUM SECTIONS",400]];
const TM_UNITS=[["cm","cm",1],["in","inch",2.54],["ft","feet",30.48],["mm","mm",0.1]];
function renderNav(){}
function renderMain(){tmRender()}
function setSync(){}
function jobMoney(j){const m=j._m||{};return {value:0,gross:0,kata:0,adv:0,later:0,got:m.got||0,refund:0,forfeit:0,due:m.due||0,held:0}}
function tmDec(v){if(v&&typeof v.j==="string"){try{return JSON.parse(v.j)}catch(_){return null}}return v||null}
function tmCanWc(){return TM.kind==="install"||TM.kind==="owner"}
function tmCanQ(){return TM.kind==="sales"||TM.kind==="owner"}
function tmCm(v,u){const f=(TM_UNITS.find(x=>x[0]===u)||TM_UNITS[0])[2];const n=Number(String(v).replace(/,/g,"."));return n>0?Math.round(n*f*100)/100:0}
const tmPh=p=>String(p||"").replace(/\D/g,"").slice(-10);
const tmQLabel=(d,n)=>`SVS/${rcFY(d.date)}/${n}`;
/* ---------- data (mirror only) ---------- */
const tmNo=()=>Object.assign(new Error("not allowed"),{code:"PERMISSION_DENIED"});
db={collection:c=>({doc:id=>({update:async u=>{if(c!=="jobs"||Object.keys(u).some(k=>k!=="wc"))throw tmNo();
      const wc={...(u.wc||{}),by:TM.slug,byName:TM.name,byAt:new Date().toISOString()};await TM.rdb.ref("lkt/wc/"+id).set({j:JSON.stringify(wc),t:Date.now()});const j=jobs.get(id);if(j)jobs.set(id,{...j,wc})},
    set:async()=>{throw tmNo()},get:async()=>({exists:false,data:()=>undefined})})}),
  doc:()=>({set:async()=>{throw tmNo()},get:async()=>({exists:false,data:()=>undefined}),update:async()=>{throw tmNo()}})};
function tmSubscribe(){let rawJ={},rawWc={};const merge=()=>{jobs.clear();for(const id in rawJ){const j=tmDec(rawJ[id]);if(!j)continue;const w=rawWc[id]?tmDec(rawWc[id]):null;jobs.set(id,{...j,id,...(w?{wc:w}:{})})}jobsChanged();jobsReady=true;TM.ready.jobs=true;if(!busy())tmRender()};
  /* data that arrives in the background never draws a form again while someone is typing in it */
  const busy=()=>sheetOpen||TM.qEdit||TM.xEdit,err=e=>{TM.err=(e&&e.code)||"error";if(!busy())tmRender()};
  TM.rdb.ref(TM.kind==="owner"?"lkt/jobs":`lkt/mj/${TM.slug}/jobs`).on("value",s=>{rawJ=s.val()||{};merge()},err);
  {TM.rdb.ref(TM.kind==="owner"?"lkt/receipts":`lkt/mj/${TM.slug}/receipts`).on("value",s=>{rcRecs.clear();const v=s.val()||{};for(const id in v){const r=tmDec(v[id]);if(r)rcRecs.set(id,{...r,id})}TM.ready.rc=true;if(!busy())tmRender()},()=>{});
    TM.rdb.ref("lkt/config/sync").on("value",s=>{TM.sync=(s.val()||{}).at||0},()=>{});
    TM.rdb.ref("lkt/config/warranty").on("value",s=>{const w=tmDec(s.val());if(w)wcCfg={...wcCfg,...w}},()=>{})}
  const mine=(p,key,flag)=>{const ref=TM.kind==="owner"?TM.rdb.ref(p):TM.rdb.ref(p+"/"+TM.u.uid);
    ref.on("value",s=>{const v=s.val()||{};const o={};if(TM.kind==="owner"){for(const uid in v)for(const id in v[uid])o[id]={...v[uid][id],uid}}else for(const id in v)o[id]={...v[id],uid:TM.u.uid};TM[key]=o;TM.ready[flag]=true;if(!busy())tmRender()},err)};
  if(!tmCanWc())TM.rdb.ref("lkt/config/sync").on("value",s=>{TM.sync=(s.val()||{}).at||0},()=>{});
  if(tmCanQ())mine("lkt/qreq","q","q");mine("lkt/exp","exp","x");mine("lkt/pay","pay","p");mine("lkt/csub","sub","s")}
/* ---------- shell ---------- */
function tmHead(){const tabs=[];if(tmCanWc())tabs.push(["wc","🛡 Warranty"]);if(tmCanQ())tabs.push(["q","🧮 Quotations"]);tabs.push(["pay","💰 Payment"]);tabs.push(["exp","₹ Kharcha"]);
  return `<div class="tmhd"><a class="tmback" href="../">‹ App</a><div><b>${esc(TM.name||"SV Screens")}</b><span>${TM.kind==="install"?"Installation team":TM.kind==="sales"?"Sales & measurement":"Owner"}</span></div></div>
  <div class="tmtabs">${tabs.map(([k,l])=>`<button type="button" data-tmtab="${k}" aria-pressed="${TM.tab===k}">${l}</button>`).join("")}</div>`}
function tmRender(){if(!TM.u)return;if(TM.qEdit)return tmQForm();if(TM.xEdit)return tmXForm();let h=tmHead();
  if((TM.tab==="wc"||TM.tab==="pay")&&TM.sync&&Date.now()-TM.sync>36e5*6)h+=`<div class="warnbox" style="margin-bottom:10px">Site list was last updated ${Math.round((Date.now()-TM.sync)/36e5)} h ago. If a new order is missing, ask the owner to open the app once.</div>`;
  if(TM.err&&/PERMISSION/i.test(TM.err))h+=`<div class="warnbox">Access is not switched on for your account yet. Ask the owner to approve you in the app (More → Team access).</div>`;
  h+=TM.tab==="wc"?tmWcList():TM.tab==="q"?tmQList():TM.tab==="pay"?tmPList():tmXList();main.innerHTML=h}
/* ---------- warranty (installation team) ---------- */
function tmMine(j){const me=key(TM.name).replace(/^team\s+/,"");const tn=key(j._tn||"").replace(/^team\s+/,"");return !!(me&&tn&&(tn.includes(me)||me.includes(tn)))||(j.installers||[]).some(n=>key(n).includes(me.split(" ")[0]||"#"))}
function tmWcCard(j){const st=j.wc&&j.wc.joinedTo?`<span class="tmpill">In card of ${esc((jobs.get(j.wc.joinedTo)||{}).bill||"")}</span>`:j.wc&&j.wc.no?`<span class="tmpill ok">✓ Certificate ${esc(j.wc.no)}${j.wc.sent?" · sent":""}</span>`:`<span class="tmpill no">Certificate not made</span>`;
  const dt=j.status==="done"?"Installed "+dLabel(j.doneAt||""):"Installation "+dLabel(j.dueDate||"");
  return `<div class="tmcard"><div class="tmrow"><div><b>${esc(j.customer)}</b><div class="sub">${esc(j.bill||"")} · ${esc(dt)}${j._tn?" · "+esc(j._tn):""}</div></div>${st}</div>
   <div class="sub" style="margin:6px 0">📍 ${esc(String(j.address||"").slice(0,120))}<br>🧾 ${esc(j.product||j.details||"")}${j._m&&j._m.due>0?` · <b class="neg">Collect today ${fmt(j._m.col??j._m.due)}</b>${j._m.pend?` <span class="sub">(${fmt(j._m.pend)} awaiting owner approval)</span>`:""}`:""}</div>
   <button type="button" class="btn" style="width:100%" data-tmwc="${j.id}">${j.wc&&j.wc.no?"🛡 Open certificate":"🛡 Make warranty certificate"}</button></div>`}
function tmWcList(){if(!TM.ready.jobs)return `<div class="card"><div class="sub">Loading sites…</div></div>`;
  const q=key(TM.search);const L=[...jobs.values()].filter(j=>!q||key(j.customer+" "+j.phone+" "+j.address+" "+j.bill).includes(q)).sort((a,b)=>String(b.doneAt||b.dueDate).localeCompare(String(a.doneAt||a.dueDate)));
  const mine=L.filter(tmMine),rest=L.filter(j=>!tmMine(j));
  let h=`<div class="tminfo">Certificates are only for <b>direct SV Screens customers</b>. Dealer jobs (Aerova, Nexora, Living) never appear here. One house = one card.</div>
   <input class="tmsearch" data-tmsearch value="${esc(TM.search)}" placeholder="Search name, mobile, address">`;
  if(TM.pref&&TM.pref.mode==="wc"&&!TM.prefDone){const m=L.filter(j=>tmPh(j.phone)&&tmPh(j.phone)===tmPh(TM.pref.mob));if(!m.length)h+=`<div class="warnbox" style="margin:10px 0">No direct SV Screens order found for <b>${esc(TM.pref.name||"")}</b> (${esc(TM.pref.mob||"")}). It may be a dealer job, or not entered by the office yet. Call the office.</div>`}
  h+=`<div class="tmsec">My team's sites (${mine.length})</div>`+(mine.length?mine.map(tmWcCard).join(""):`<div class="sub" style="margin:4px 2px 12px">No site assigned to your team in the last 60 days.</div>`);
  if(rest.length)h+=`<div class="tmsec">Other direct sites (${rest.length})</div>`+rest.slice(0,q?40:15).map(tmWcCard).join("");
  return h}
/* ---------- quotations (sales) ---------- */
/* who can have taken the sizes: today's sales people first, then the names Lekha has always known */
const tmF1=n=>key(String(n||"").replace(/^TEAM\s+/i,"")).split(" ")[0],tmNice=n=>String(n||"").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
function tmPeopleOf(R,P){const L=[],add=(n,ph)=>{const f=tmF1(n);if(!f)return;const o=L.find(x=>tmF1(x.n)===f);if(o){if(ph&&!o.ph)o.ph=fmtPhone(ph);return}L.push({n:MB_DEFAULT.find(x=>tmF1(x)===f)||String(n).replace(/^TEAM\s+/i,"").toUpperCase().trim(),ph:ph?fmtPhone(ph):""})};
  if(TM.kind!=="owner")add(TM.mb,TM.phone);for(const s in R||{})if(R[s]&&R[s].kind==="sales")add(R[s].name||s,(P||{})[s]);MB_DEFAULT.forEach(n=>add(n));return L}
async function tmLoadPeople(){TM.people=tmPeopleOf(LS.get("tmRoster",null));try{const a=(await TM.rdb.ref("config/app").get()).val()||{};TM.ownPh=(a.phones||{}).owner||"";TM.people=tmPeopleOf(a.roster,a.phones);const R={};for(const s in a.roster||{})if(a.roster[s]&&a.roster[s].kind==="sales")R[s]={name:a.roster[s].name||s,kind:"sales"};LS.set("tmRoster",R)}catch(_){}
  if(!TM.qEdit)return;const d=TM.qEdit.d;if(!TM.qEdit.id&&!d.execPhone){d.execPhone=tmPhOf(d.exec);const i=main.querySelector('[data-tmq="execPhone"]');if(i)i.value=d.execPhone}
  /* only the name buttons are drawn again: whoever is typing keeps his place */
  main.querySelectorAll("[data-tmwb]").forEach(b=>{if(!b.contains(document.activeElement))b.innerHTML=tmWho(b.dataset.tmwb)})}
function tmWho(f){const d=TM.qEdit.d,v=String(d[f]||""),ot=d["_o_"+f]||(v&&!TM.people.some(p=>key(p.n)===key(v)));return `<div class="chips tmwho">${TM.people.map(p=>`<button type="button" class="chip" data-tmwho="${f}|${esc(p.n)}" aria-pressed="${!ot&&key(p.n)===key(v)}">${esc(tmNice(p.n).split(" ")[0])}</button>`).join("")}<button type="button" class="chip" data-tmwho="${f}|__O" aria-pressed="${!!ot}">Koi aur</button></div>${ot?`<input data-tmq="${f}" value="${esc(v)}" placeholder="Naam likho" style="margin-top:8px">`:""}`}
const tmPhOf=n=>{const p=(TM.people||[]).find(x=>tmF1(x.n)===tmF1(n));return p&&p.ph?p.ph:tmF1(n)==="sagar"&&TM.ownPh?fmtPhone(TM.ownPh):""};
/* discount: rupees, percent, or the final amount agreed with the customer. All three end in the one field Lekha has always used (d.disc). */
function tmDisc(d){const C=rcCalc({...d,disc:""}),base=C.goods+C.inst+C.trans+(C.sil||0),v=Number(String(d.discV==null?"":d.discV).replace(/[^\d.]/g,""))||0,m=d.discM||"rs";let off=0;
  if(m==="pc")off=Math.round(base*Math.min(v,100)/10000)*100;else if(m==="fa"){if(v>0){const F=Math.round(v*100),tot=o=>{const t=base-o-C.visit;return t+Math.round(t*(C.gstPct||0)/100)};off=base-C.visit-Math.round(F/(1+(C.gstPct||0)/100));/* GST is rounded to the paisa: take the discount that lands on the agreed amount, never above it */const k=[0,1,-1].find(k=>tot(off+k)===F);off=Math.max(0,off+(k==null?[0,1].find(k=>tot(off+k)<F)||0:k))}}else off=toPaise(String(v))||0;
  d.disc=off>0?plain(off).replace(/\.00$/,""):"";return {base,off,v,m,C,pct:base>0?off*100/base:0}}
function tmDiscNote(d){const D=tmDisc(d),G=rcCalc(d).grand,p=Math.round(D.pct*10)/10;if(!D.v)return D.m==="fa"?`Abhi ka total ${fmt(G)} hai. Customer se jo tay hua wo likho.`:"Khaali chhodo to koi discount nahi.";
  if(D.off>=D.base&&D.base)return `<b class="neg">Discount total se zyada hai</b>`;if(!D.off)return D.m==="fa"?`<b class="neg">Total hi ${fmt(G)} hai, isse kam likho</b>`:"";
  return `<b>${fmt(D.off)} kam (${p}%)</b> · ab total ${fmt(G)}${TM.kind!=="owner"&&D.pct>TM_DISC_LIMIT?`<br><b class="neg">${TM_DISC_LIMIT}% se zyada: owner ki haan ke baad hi PDF jayegi</b>`:""}`}
/* an older quotation, or one whose discount was changed in Lekha, opens in plain rupees */
function tmDiscOpen(d){const old=String(d.disc||"");if(d.discM&&d.discV!=null&&String(tmDisc({...d}).off/100)===String(Number(old)||0)){return}d.discM="rs";d.discV=old}
/* everyone this phone already knows: earlier quotations and orders, and (inside the app) booked visits and leads */
function tmFind(q){const t=String(q||"").trim().toLowerCase(),n=t.replace(/\D/g,""),num=n.length>=6,R=new Map();if(!num&&t.length<3)return [];
  const hit=(nm,m)=>num?tmPh(m).includes(n.slice(-10)):String(nm||"").toLowerCase().includes(t),add=o=>{o.mob=tmPh(o.mob);if(!o.name)return;const k=o.mob||key(o.name),p=R.get(k);if(!p)R.set(k,o);else for(const f in o)if(!p[f]&&o[f])p[f]=o[f]};
  try{const E=window.GH&&GH.emb;if(E&&E.custs)E.custs(q).forEach(x=>add({...x}))}catch(_){}
  Object.values(TM.q).sort((a,b)=>(b.at||0)-(a.at||0)).forEach(x=>{const d=x.d||{};if(hit(d.customer,d.phone))add({name:[d.title,d.customer].filter(Boolean).join(" "),mob:d.phone,addr:d.addr||"",box:svHasStruct(d)?{hno:d.hno,street:d.street,area:d.area,city:d.city,state:d.state,pin:d.pin}:null,no:x.no})});
  for(const j of jobs.values())if(hit(j.customer,j.phone))add({name:j.customer,mob:j.phone,addr:j.address||j.addr||"",no:j.bill||""});
  return [...R.values()].slice(0,3)}
function tmFindShow(q){const b=document.getElementById("tmFind");if(!b||!TM.qEdit||TM.qEdit.id)return;const d=TM.qEdit.d,L=TM.fl=(d._fd?[]:tmFind(q)).filter(x=>!(tmPh(d.phone)===x.mob&&key(d.customer)===key(svNameSplit(x.name).customer)&&svHasStruct(d)));
  const h=L.map((x,i)=>`<button type="button" class="tmfd" data-tmfd="${i}"><span><b>${esc(tmNice(x.name))}</b><small>${esc([x.addr?tmNice(x.addr).split(",").slice(0,3).join(","):"",x.by?`Naap: ${tmNice(x.by).split(" ")[0]}${x.date?", "+dLabel(x.date):""}`:x.no||""].filter(Boolean).join(" · ")||x.mob)}</small></span><em>Bhar do</em></button>`).join("");/* same people as before: leave the buttons alone, a tap may be on its way */if(b._h!==h){b._h=h;b.innerHTML=h}}
/* the product written in the lead opens as the first piece (only while no size is typed) */
function tmProdOf(p){const t=svU(p),rx=/DUET/.test(t)?/^DUET/:/HONEYCOMB/.test(t)?/^HONEYCOMB/:/SECURITY/.test(t)?/^SECURITY/:/CRYSTAL|ACRYLIC|TRANSPARENT/.test(t)?/^CRYSTAL/:null,b=rx&&TM_BANDS.find(b=>rx.test(b[0]));return {band:b?b[0]:"",ger:/GERMAN/.test(t)}}
function tmFirst(d,product){const P=tmProdOf(product);if(P.band)d.band=P.band;d.rows=[];const r=tmQRow(d);d.rows=[r];if(P.ger){const g=SV_PROD.find(x=>/GERMAN/.test(x.n)&&x.k==="door");if(g)tmRowSet(r,"prod",g.n,d)}}
function tmFindTake(x){const d=TM.qEdit.d;if(x.product&&d.rows.length===1&&!d.rows[0].acc&&!Number(d.rows[0]._uw)&&!Number(d.rows[0]._uh))tmFirst(d,x.product);Object.assign(d,svNameSplit(x.name));if(x.mob)d.phone=fmtPhone(x.mob);const B=x.box||svAddrSplit(x.addr);if(svHasStruct(B)){for(const k of ["hno","street","area","city","state","pin"])d[k]=String(B[k]||"").toUpperCase();d.addr=svAddrCompose(d)}
  if(x.by){const p=TM.people.find(p=>tmF1(p.n)===tmF1(x.by));d.mBy=p?p.n:String(x.by).toUpperCase();if(x.date)d.mDate=x.date;if(TM.kind==="owner"){d.exec=d.mBy;d.execPhone=tmPhOf(d.exec)}}if(x.stop)d._stop=x.stop;d._fd=1;tmQForm();tmQRecalc();toast(x.by?`Details bhar gaye. Naap ${tmNice(d.mBy).split(" ")[0]} ne li`:"Details bhar gaye, ek baar dekh lo")}
function tmQBlank(p){p=p||{};const N=svNameSplit(p.name),B=p.box||svAddrSplit(p.addr);return {type:"quote",no:"",date:today(),...N,...B,phone:p.mob?fmtPhone(p.mob):"",addr:svHasStruct(B)?svAddrCompose(B):"",mBy:TM.kind==="owner"?LS.get("tmMb",TM.mb):TM.mb,mDate:today(),iDate:"",notes:"",
  band:TM_BANDS[1][0],rows:[],inst:"FREE",trans:"FREE",disc:"",recv:"",modes:[],ref:"",payDate:"",rem1:"",rem2:"",term:"",exec:TM.kind==="owner"?LS.get("tmMb",TM.mb):TM.mb,execPhone:TM.phone||"",stamp:true,jobId:"",visit:"",vMode:"Cash",discM:"rs",discV:"",_unit:LS.get("tmUnit","in"),_stop:p.stop||""}}
function tmQDoc(q){const d=JSON.parse(JSON.stringify(q.d));d.no=String(q.n);if(!d.rem1&&!d.rem2){try{[d.rem1,d.rem2]=rcAutoRem(d)}catch(_){}}return d}
function tmQState(q){if(q.discOk===-1)return `<span class="tmpill" style="color:#b91c1c">✕ Discount reject</span>`;if(q.discOk===0)return `<span class="tmpill wait">⚠️ Discount ${q.discPct}% · owner OK baaki</span>`;if(q.status==="approved")return `<span class="tmpill ok">✓ Order booked</span>`;if(q.status==="final")return `<span class="tmpill wait">⏳ Order final · owner approval</span>`;return `<span class="tmpill">Quotation ${esc(q.no||"")}</span>`}
function tmQList(){const L=Object.entries(TM.q).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
  let h=`<button type="button" class="btn tmnew" data-tmqnew="1">＋ New quotation</button><button type="button" class="btn ghost" data-tmqhelp="1" style="width:100%;margin:-4px 0 12px">📘 Quotation kaise banaye – 1 minute tutorial</button><div class="tminfo">Save = quotation number + PDF right away for the customer. When the customer confirms, tap <b>✅ Order final</b> — the owner approves it, then it becomes an order.</div>`;
  if(!TM.ready.q)return h+`<div class="sub">Loading…</div>`;
  if(!L.length)return h+`<div class="card"><div class="sub">No quotations yet.</div></div>`;
  return h+L.map(([id,q])=>{let C={grand:0,area:0,visit:0};try{C=rcCalc(q.d)}catch(_){}const vis=Number(q.d.visit)>0;
    return `<div class="tmcard"><div class="tmrow"><div><b>${esc(q.d.customer)}</b><div class="sub">${esc(q.no||"")} · ${esc(fmtPhone(q.d.phone))} · ${esc(dLabel(q.d.date))}${TM.kind==="owner"?" · "+esc(q.byName||""):""}</div></div>${tmQState(q)}</div>
     <div class="sub" style="margin:6px 0">${esc(String(q.d.band||"").split("  -")[0])} · ${C.area.toFixed(2)} sq.ft${q.d.mBy?" · naap "+esc(tmNice(q.d.mBy).split(" ")[0]):""}${C.disc?` · ${fmt(C.disc)} discount`:""} · <b>${(()=>{const O=q.status==="saved"?svOpts(q.d):null;return O?O.length+" options · from "+fmt(Math.min(...O.map(o=>o.C?o.C.grand:0))):fmt(C.grand)})()}</b>${vis?` · visit ${fmt(C.visit)} ${q.visitOk>0?"✓ approved":q.visitOk<0?"✕ "+esc(q.visitWhy||"rejected"):"(owner approval)"}`:""}${q.finalWhy&&q.status==="saved"?`<br><b class="neg">Order final returned: ${esc(q.finalWhy)}</b>`:""}${q.status==="final"&&q.final?`<br>Advance ${q.final.chq?"cancelled cheque":fmt(toPaise(q.final.adv)||0)+(Number(q.final.adv)>0?" · "+tmRecvTxt(q.final):"")}`:""}</div>
     ${(()=>{const O=q.status==="saved"?svOpts(q.d):null;if(!O)return q.d.cmpPick?`<div class="sub" style="margin:-2px 0 6px">✓ Customer ne chuna: <b>${esc((svMk(q.d.cmpPick.k)||{n:""}).n)}</b></div>`:"";return `<div class="tminfo" style="margin:6px 0">🔀 ${O.length} mesh options · customer jo chune wo tap karo:<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${O.map(o=>`<button type="button" class="btn sm ghost" data-tmqpick="${id}|${o.k}">✓ ${o.L} · ${esc(o.m.n)} · ${fmt(o.C?o.C.grand:0)}</button>`).join("")}</div></div>`})()}
     ${q.discOk===0&&TM.kind==="owner"?`<div class="row" style="gap:8px;margin:6px 0"><button type="button" class="btn sm tmok" data-tmqdisc="${id}|1">✓ Discount OK (${q.discPct}%)</button><button type="button" class="btn sm ghost" data-tmqdisc="${id}|-1">✕ Discount nahi</button></div>`:""}     <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-tmqpdf="${id}">⬇ PDF</button>${q.status==="saved"&&svOpts(q.d)?`<button type="button" class="btn sm ghost" data-tmqpdfx="${id}">⬇ Har mesh ki alag PDF</button>`:""}<button type="button" class="btn sm ghost" data-tmqwa="${id}">💬 WhatsApp</button>${q.status==="saved"?`<button type="button" class="btn sm ghost" data-tmqed="${id}">✎ Edit</button><button type="button" class="btn sm tmok" data-tmqfin="${id}">✅ Order final</button>`:""}${q.status==="final"?`<button type="button" class="btn sm ghost" data-tmqfin="${id}">✎ Change advance</button>`:""}</div></div>`}).join("")}
function tmQForm(){const E=TM.qEdit,d=E.d;const C=rcCalc(d);const worth=rcInstWorth(d);const items=RC_ITEMS.filter(x=>x[2]);const u=d._unit;
  const opt=(v,l,cur)=>`<option value="${esc(v)}" ${String(cur??"")===String(v)?"selected":""}>${esc(l)}</option>`;
  if(!TM.people)TM.people=tmPeopleOf(LS.get("tmRoster",null));const own=TM.kind==="owner",who=f=>`<div data-tmwb="${f}">${tmWho(f)}</div>`;
  const chip=(at,l,on)=>`<button type="button" class="chip" ${at} aria-pressed="${!!on}">${esc(l)}</button>`,fold=(k,t,s,h)=>`<details class="card tmform tmfold" data-qs="2" data-tmfold="${k}" ${TM.fold[k]?"open":""}><summary><b>${t}</b><span>${s}</span></summary><div class="tmfb">${h}</div></details>`;
  const accH=(r,i)=>{const c=rcRowCalc(r);return `<div class="tmpc"><div class="tmrow"><b>Accessory / add-on ${i+1}</b><button type="button" class="xbtn" data-tmqx="${i}" aria-label="Remove">✕</button></div>
    ${(()=>{const own=r._oA||(r.d&&!SV_ADDONS.some(a=>a.n===r.d));return `<select data-tmr="${i}|accsel" aria-label="Add-on">${opt("","Add-on chuno",own?"__O":r.d)}<optgroup label="Subframe (RFT)">${SV_ADDONS.filter(a=>/^SUBFRAME/.test(a.n)).map(a=>opt(a.n,a.n,own?"__O":r.d)).join("")}</optgroup><optgroup label="Baker rod (RFT)">${SV_ADDONS.filter(a=>/^BAKER/.test(a.n)).map(a=>opt(a.n,a.n,own?"__O":r.d)).join("")}</optgroup><optgroup label="Lock (per piece)">${SV_ADDONS.filter(a=>/LOCK/.test(a.n)).map(a=>opt(a.n,a.n,own?"__O":r.d)).join("")}</optgroup>${opt("__O","Other add-on (likho)…",own?"__O":"")}</select>${own?`<input data-tmr="${i}|d" list="tmAccL" value="${esc(r.d)}" placeholder="Add-on ka naam"><datalist id="tmAccL">${['L-ANGLE / PATTI','SS-304 BEADING','EXTRA HANDLE','MAGNETIC LOCK','KEY LOCK','EXTRA BOTTOM TRACK','BOTTOM TRACK COVER','EXTRA BRUSH STRIP','STOPPER'].map(x=>`<option value="${esc(x)}">`).join("")}</datalist>`:""}`})()}
    <div class="tmg3"><label>Qty<input data-tmr="${i}|q" inputmode="decimal" value="${esc(r.q)}"></label><label>Unit<select data-tmr="${i}|u">${SV_UNITS.map(([v,l])=>`<option value="${v}" ${String(r.u||"PCS")===v?"selected":""}>${l}</option>`).join("")}</select></label><label>Rate ₹ / ${esc(r.u||"PCS")}<input data-tmr="${i}|r" inputmode="decimal" value="${esc(r.r)}"></label></div>
    <div class="tmcalc" id="tmc${i}">${c.q} × ₹${esc(r.r||0)} = <b>${fmt(c.amt)}</b></div></div>`};
  const colSel=(r,i,L,lab,list)=>{const v=svU(r["c"+L]).trim();const own=r["_o"+L]||(v&&!list.includes(v));return `<div class="svloc"><label class="tmlab">${lab}</label><select data-tmr="${i}|c${L}sel">${opt("","Choose",own?"__O":v)}${list.map(x=>opt(x,x,own?"__O":v)).join("")}${opt("__O","Customer colour (likho)…",own?"__O":"")}</select>${own?`<input data-tmr="${i}|c${L}" value="${esc(r["c"+L]||"")}" placeholder="${lab} colour">`:""}</div>`};
  const rowH=(r,i)=>{if(r.acc)return accH(r,i);svColInit(r);const c=rcRowCalc(r);const k=svKind(r),ops=svOpenings(r),is4=String(r.op||"")==="4P",L=svLayers(r);const needMt=L.m&&!svMeshNamed(r);
    const prods=SV_PROD.map(x=>x.n);const flOwn=r._oFl||(r.fl&&!SV_FLOORS.includes(svU(r.fl)));
    return `<div class="tmpc"><div class="tmrow"><b>Piece ${i+1}</b><button type="button" class="xbtn" data-tmqx="${i}" aria-label="Remove">✕</button></div>
    <select data-tmr="${i}|prod" aria-label="Product">${prods.includes(r.d)?"":opt(r.d,r.d?"(purana naam) "+r.d:"Product chuno",r.d)}${prods.map(x=>opt(x,x,r.d)).join("")}</select>
    <div class="tmg2">${svLocHTML(r,`data-tmr="${i}`)}<div class="svloc"><select data-tmr="${i}|flsel" aria-label="Floor">${opt("","Floor (optional)",flOwn?"__O":svU(r.fl))}${SV_FLOORS.map(f=>opt(f,f,flOwn?"__O":svU(r.fl))).join("")}${opt("__O","Other floor (likho)…",flOwn?"__O":"")}</select>${flOwn?`<input data-tmr="${i}|fl" value="${esc(r.fl||"")}" placeholder="e.g. MEZZANINE">`:""}</div></div>
    ${needMt?`<select data-tmr="${i}|mt" aria-label="Mesh type">${opt("","Mesh type: choose *",r.mt||"")}${SV_MK.map(m=>opt(m.k,m.n+" MESH"+(m.k==="ger"?" (95 GSM)":""),r.mt||"")).join("")}</select>`:""}
    ${ops.length?`<div class="tmg2${svCanSleek(r)?"":" one"}"><select data-tmr="${i}|op" aria-label="Opening">${opt("","Opening: choose *",r.op||"")}${ops.map(([v,l])=>opt(v,l,r.op||"")).join("")}</select>${svCanSleek(r)?`<select data-tmr="${i}|var" aria-label="Bottom">${opt("","Bottom: standard",r.var||"")}${opt("SLEEK","10 mm sleek bottom",r.var||"")}</select>`:""}</div>`:""}
    ${is4?`<div class="tminfo" style="margin:8px 0 0">4-panel: side panels jamb se aate hain, beech wala dono taraf chalta hai · centre me bar nahi</div><div class="tmg2"><select data-tmr="${i}|p4s" aria-label="Side panels">${opt("H","Side · HONEYCOMB",r.p4s)}${opt("M","Side · MESH",r.p4s)}</select><select data-tmr="${i}|p4m" aria-label="Middle panel">${opt("M","Beech · MESH",r.p4m)}${opt("H","Beech · HONEYCOMB",r.p4m)}</select></div>`:""}
    <div class="tmg3">${colSel(r,i,"P","Profile",SV_PCOL)}${L.m?colSel(r,i,"M","Mesh",SV_MCOL):""}${L.f?colSel(r,i,"F","Fabric",SV_FCOL):""}${L.n?colSel(r,i,"N","Panel",SV_NCOL):""}</div>
    <div class="tmg3"><label>Width (${u})<input data-tmr="${i}|uw" inputmode="decimal" value="${esc(r._uw||"")}"></label><label>Height (${u})<input data-tmr="${i}|uh" inputmode="decimal" value="${esc(r._uh||"")}"></label><label>Rate ₹/sq.ft<input data-tmr="${i}|r" inputmode="decimal" value="${esc(r.r)}"></label></div>
    <div class="tmcalc" id="tmc${i}">${c.w>0&&c.h>0?`${c.w} × ${c.h} cm → slab ${rcSlab(c.w)}" × ${rcSlab(c.h)}" = <b>${c.area.toFixed(2)} sq.ft</b> · ${fmt(c.amt)}`:"Enter width and height"}</div>
    ${r.nt!=null&&(r.nt!==""||r._nt)?`<label class="tmlab tmnt">Factory ke liye note (customer ko nahi dikhega)<input data-tmr="${i}|nt" value="${esc(r.nt)}" placeholder="Jaise: pipe aage hai, handle left"></label>`:""}
    <div class="tmpb"><button type="button" class="linkbtn" data-tmqcp="${i}">Isi jaisa ek aur</button>${r.nt!=null&&(r.nt!==""||r._nt)?"":`<button type="button" class="linkbtn" data-tmqnt="${i}">Factory note</button>`}</div></div>`};
  const cmp=Array.isArray(d.cmp)?d.cmp:[];const cmpH=fold("cmp","Mesh ke option",cmp.length>=2?cmp.map(k=>esc(svMk(k).n)).join(", "):"Customer ko 2-4 mesh ke rate dikhane ho",`<div class="chips">${SV_MK.map(m=>`<button type="button" class="chip" data-tmcmp="${m.k}" aria-pressed="${cmp.includes(m.k)}">${esc(m.n)}</button>`).join("")}</div>
   ${cmp.length?`<div class="tmg2" style="margin-top:8px">${cmp.map(k=>`<label class="tmlab">${esc(svMk(k).n)} ₹/sq.ft<input data-tmcr="${k}" inputmode="decimal" value="${esc((d.cmpR||{})[k]??svMeshRate(k))}"></label>`).join("")}</div>`:""}
   <div class="sub" style="margin-top:6px">${cmp.length>=2?`PDF me ${cmp.length} options ka alag-alag total aayega (pleated mesh door / window / fixed mesh pe). Customer jo chune, list me <b>✓ Option</b> dabao.`:"2 ya zyada mesh chuno to ek hi quotation me saare options ka total chala jayega."}</div>`);
  const DM=cmp.length>=2?"rs":d.discM||"rs";if(cmp.length>=2&&d.discM!=="rs"){tmDisc(d);d.discM="rs";d.discV=d.disc}
  const discH=`<div class="card tmform tmdisc" data-qs="2"><div class="sub" style="font-weight:800;letter-spacing:.06em;margin-bottom:6px">DISCOUNT</div>${cmp.length>=2?`<div class="sub" style="margin-bottom:8px">Mesh ke option chalu hain: har option par itna hi discount lagega.</div>`:`<div class="segm tmdm">${[["rs","₹ me"],["pc","% me"],["fa","Final amount"]].map(([k,l])=>`<button type="button" data-tmdm="${k}" aria-pressed="${DM===k}">${l}</button>`).join("")}</div>`}
   <div class="bigamt sm tmdv"><span>${DM==="pc"?"%":"₹"}</span><input data-tmdv="1" inputmode="decimal" value="${esc(d.discV??"")}" placeholder="${DM==="fa"?"Customer se kitne me tay hua":"0"}" aria-label="Discount"></div><div class="sub" id="tmdn" style="margin-top:8px">${tmDiscNote(d)}</div></div>`;
  const adv=d.chq?"Cancelled cheque":(d.advPct||50)+"% advance",gst=Number(d.gstPct)||0,D7=n=>addDay(today(),n);
  const termH=fold("term","Advance, GST aur date",`${adv}, ${gst?"GST 18% jodi":"GST alag"}${d.iDate?", "+esc(dLabel(d.iDate)):""}`,
   fld("Advance kitna",`<div class="chips">${[10,20,25,30,40,50].map(n=>chip(`data-tmadv="${n}"`,n+"%",!d.chq&&(d.advPct||50)===n)).join("")}${chip('data-tmadv="chq"',"Cancelled cheque",d.chq)}</div>`,"full")+fld("GST",`<div class="chips">${chip('data-tmgst="0"',"Alag (bill ho to 18% extra)",!gst)}${chip('data-tmgst="18"',"18% total me jodo",gst)}</div>`,"full")
   +(gst||d.gstin?fld("Customer ka GSTIN",`<input data-tmq="gstin" value="${esc(d.gstin||"")}" maxlength="15" placeholder="Company ho to" style="text-transform:uppercase">`,"full"):"")
   +fld("Installation kab (tay ho to)",`<div class="chips">${[[5,"5 din me"],[7,"7 din me"],[10,"10 din me"],[15,"15 din me"]].map(([n,l])=>chip(`data-tmdue="${D7(n)}"`,l,d.iDate===D7(n))).join("")}</div><input type="date" data-tmq="iDate" value="${esc(d.iDate||"")}" min="${today()}" style="margin-top:8px">`,"full"));
  const XL=rcXtraList(d),xs=Array.isArray(d.extras)?d.extras:[],storm=/CRYSTAL|ACRYLIC|SECURITY|BLACKOUT/i.test((d.band||"")+" "+d.rows.map(r=>r.d).join(" "));
  const moreH=fold("more","Note aur baaki details",[d.notes?"Note likha hai":"",xs.length?xs.length+" extra saman":"",d.exec?"Executive "+esc(tmNice(d.exec).split(" ")[0]):""].filter(Boolean).join(", ")||"Note, extra saman, executive",
   fld("Customer ke liye note (PDF par chhapega)",`<textarea data-tmq="notes" rows="2" placeholder="Jaise: frame white, jaali grey">${esc(d.notes||"")}</textarea>`,"full")
   +fld("Extra saman saath le jana (sirf hamare liye)",`<div class="chips">${XL.map(n=>chip(`data-tmxt="${esc(n)}"`,n,xs.some(x=>key(x)===key(n)))).join("")}</div>`,"full")
   +fld("Executive ka naam (PDF par)",who("exec"),"full")+fld("Executive ka number",`<input data-tmq="execPhone" inputmode="tel" value="${esc(d.execPhone||"")}" placeholder="+91-98XXX XXXXX">`,"full")
   +(own?fld("PDF me kaunsa bank",`<div class="chips">${chip('data-tmbank="sav"',"Saving, AU Bank",rcBank(d)==="sav")}${chip('data-tmbank="cur"',"Current, YES Bank",rcBank(d)==="cur")}</div>`,"full")+fld("Quotation ki date",`<input type="date" data-tmq="date" value="${esc(d.date)}" max="${today()}">`,"full"):"")
   +(storm?`<label class="row" style="gap:10px;min-height:44px;cursor:pointer"><input type="checkbox" data-tmstorm="1" ${d.storm?"checked":""} style="width:22px;height:22px"> Storm assurance likho (aandhi se nuksaan cover)</label>`:""));
  main.innerHTML=`<div class="tmhd"><button type="button" class="tmback" data-tmqcancel="1">‹ Back</button><div><b>${E.id?"Edit quotation "+esc(E.no||""):"New quotation"}</b><span>${E.id?"Same number stays":"Number is given when you save"}</span></div></div>
  <div class="card tmform" data-svteam="1" data-qs="0">${svCustHTML(d,"data-tmq")}</div><div class="card tmform" data-qs="1">
   ${fld("Naap kisne li",who("mBy"),"full")}<label class="tmmd"><span>Naap ki date</span><input type="date" data-tmq="mDate" value="${esc(d.mDate||"")}" max="${today()}"></label>
   ${fld("Product / series",`<select data-tmq="band">${TM_BANDS.map(b=>`<option value="${esc(b[0])}" ${b[0]===d.band?"selected":""}>${esc(b[0].split("  -")[0])} · ₹${b[1]}</option>`).join("")}</select>`,"full")}
   ${fld("I measured in",`<div class="chips">${TM_UNITS.map(x=>`<button type="button" class="chip" data-tmunit="${x[0]}" aria-pressed="${u===x[0]}">${x[1]}</button>`).join("")}</div>`,"full","Sizes go into the quotation in CM automatically.")}
   <label class="btn ghost" style="width:100%;margin-top:10px;display:flex;justify-content:center;gap:8px;cursor:pointer">📷 Screenshot / photo se sizes bharo<input type="file" accept="image/*" id="tmOcr" style="display:none"></label><div class="sub" id="tmOcrMsg" style="margin-top:6px">WhatsApp chat, likhi hui parchi ya naap ki photo daalo · sizes, mobile apne aap bhar jayenge · check karke save karo.</div></div>
  ${d.rows.map(rowH).join("")}<div class="tmg2" style="margin-bottom:12px"><button type="button" class="btn ghost" style="width:100%" data-tmqadd="1">＋ Add piece</button><button type="button" class="btn ghost" style="width:100%" data-tmqacc="1">＋ Accessory / add-on</button></div>${discH}
  <div class="card tmform" data-qs="2"><div class="sub" style="font-weight:800;letter-spacing:.06em;margin-bottom:6px">CHARGES · "Not charged" = PDF par "—"</div>${[["inst","🔧 Installation","Rule: mesh/honeycomb ₹500 up to 2 pcs, ₹200 per pc for 3+ · security/crystal ₹1,000 single, ₹500 per pc for 2+"],["trans","🚚 Transportation",""],["sil","💧 Silicone / sealant",""]].map(([k,l,h])=>fld(l,`<div class="row" style="flex-wrap:nowrap;gap:6px"><button type="button" class="chip" data-tmch="${k}|free" aria-pressed="${!d[k]||d[k]==="FREE"}">Not charged</button><input data-tmq="${k}" inputmode="decimal" value="${d[k]&&d[k]!=="FREE"?esc(d[k]):""}" placeholder="₹ amount" style="flex:1;min-width:0">${k==="inst"?`<button type="button" class="chip" data-tmch="inst|rule">Rule ${fmt(worth)}</button>`:""}</div>`,"full",h)).join("")}
   <div class="fgrid">${fld("Visit charge paid (₹)",`<input data-tmq="visit" inputmode="numeric" value="${esc(d.visit)}" placeholder="0">`)}${fld("Paid by",`<div class="chips">${["Cash","UPI"].map(m=>`<button type="button" class="chip" data-tmmode="${m}" aria-pressed="${(d.vMode||"Cash")===m}">${m}</button>`).join("")}</div>`)}</div></div>
  ${termH}${cmpH}${moreH}
  <div class="card tmsum" id="tmsum">${tmSumH(C)}</div>
  <button type="button" class="btn tmsave" data-tmqsave="1">${E.id?"Save changes":"Save · get quotation number"}</button>`;
  if(!E.id){const f=main.querySelector('[data-svteam] [data-tmq="phone"]'),w=f&&f.closest(".svf");if(w){const b=document.createElement("div");b.id="tmFind";w.after(b);const n=tmPh(d.phone);if(!d._fd&&(n.length>=6||String(d.customer||"").trim().length>2))tmFindShow(n.length>=6?d.phone:d.customer)}}
}
function tmSumH(C){const O=TM.qEdit?svOpts(TM.qEdit.d):null;if(O)return `<div class="tmrow"><span>Chargeable area</span><b>${C.area.toFixed(2)} sq.ft · ${C.units} pcs</b></div>${O.map(o=>`<div class="tmrow tmtot"><span>Option ${o.L} · ${esc(o.m.n)}</span><b>${fmt(o.C?o.C.grand:0)}</b></div>`).join("")}<div class="sub">${C.disc?`Har option me ${fmt(C.disc)} discount kata hua. `:""}${C.gst?"GST 18% ke saath":"GST alag"} · har option me installation / transport same</div>`;return `<div class="tmrow"><span>Chargeable area</span><b>${C.area.toFixed(2)} sq.ft · ${C.units} pcs</b></div><div class="tmrow"><span>Goods</span><b>${fmt(C.goods)}</b></div><div class="tmrow"><span>Installation</span><b>${C.inst?fmt(C.inst):"—"}</b></div><div class="tmrow"><span>Transportation</span><b>${C.trans?fmt(C.trans):"—"}</b></div><div class="tmrow"><span>Silicone / sealant</span><b>${C.sil?fmt(C.sil):"—"}</b></div>${C.disc?`<div class="tmrow tmoff"><span>Discount (${Math.round(C.disc*1000/Math.max(1,C.goods+C.inst+C.trans+(C.sil||0)))/10}%)</span><b>– ${fmt(C.disc)}</b></div>`:""}${C.visit?`<div class="tmrow"><span>Visit charge paid (–)</span><b>${fmt(C.visit)}</b></div>`:""}${C.gst?`<div class="tmrow"><span>GST ${C.gstPct}%</span><b>${fmt(C.gst)}</b></div>`:""}<div class="tmrow tmtot"><span>${C.gst?"Total (GST ke saath)":"Total (excl. GST)"}</span><b>${fmt(C.grand)}</b></div>`}
function tmQRow(d){const band=TM_BANDS.find(b=>b[0]===d.band)||TM_BANDS[0];const last=d.rows.filter(r=>!r.acc).slice(-1)[0];
  if(last){const r={d:last.d,loc:"",fl:last.fl||"",cP:last.cP||"",cM:last.cM||"",cF:last.cF||"",_ci:1,w:"",h:"",q:"1",r:last.r,_uw:"",_uh:""};if(last.mt)r.mt=last.mt;/* opening / bottom are chosen per piece (never copied: a sleek bottom must not spread by itself) */r.col=svColCompose(r);return r}
  const B=band[0],mk=svMeshOf(B);const it=/SECURITY/.test(B)?(/\+/.test(B)?"SECURITY MESH + CRYSTAL FOLDING DOOR":"SECURITY METAL MESH DOOR"):/CRYSTAL|FROSTED/.test(B)?"CRYSTAL FOLDING DOOR":/^HONEYCOMB/.test(B)?"HONEYCOMB PARTITION DOOR":/^DUET/.test(B)?"DUET SYSTEM DOOR":mk?svMk(mk).n+" PLEATED MESH DOOR":"POLYESTER FIBRE PLEATED MESH DOOR";
  const r={d:it,loc:"",fl:"",cP:"WHITE",cM:"",cF:"",_ci:1,w:"",h:"",q:"1",r:String(band[1]),_uw:"",_uh:""};if(/^DUET/.test(B))r.mt="poly";else if(mk)r.mt=mk;if(/FROSTED/.test(B))r.var="FROSTED";if(svLayers(r).m)r.cM="BLACK";if(svLayers(r).n)r.cN=/FROSTED/.test(B)?"FROSTED":"CLEAR";r.col=svColCompose(r);return r}
/* one change in a piece's product / mesh / opening / 4-panel / floor / colours — returns true when the card must be redrawn */
function tmRowSet(r,f,v,d){if(f==="prod"){if(r.d===v)return false;const old=svDefRate(r,d.band);r.d=v;const p=SV_PROD.find(x=>x.n===v);if(p&&p.m)r.mt=p.m;else if(p&&["fixed","duet"].includes(p.k)){if(!svMk(r.mt))r.mt=svMeshOf(d.band)||"poly"}else if(p)delete r.mt;
    if(r.op&&!svOpenings(r).some(o=>o[0]===r.op))r.op="";if(r.op!=="4P"){delete r.p4s;delete r.p4m}if(r.var==="SLEEK"&&!svCanSleek(r))r.var="";if(r.var==="FROSTED"&&svKind(r)!=="cry")r.var="";
    const nd=svDefRate(r,d.band);if(nd&&(!Number(r.r)||Number(r.r)===old))r.r=String(nd);else if(!nd&&Number(r.r)===old)r.r="";delete r.min;if(svLayers(r).m&&!r.cM)r.cM="BLACK";if(svLayers(r).n&&!r.cN)r.cN="CLEAR";r.col=svColCompose(r);return true}
  if(f==="mt"){if(r.mt===v)return false;const old=svDefRate(r,d.band);r.mt=v;const nd=svDefRate(r,d.band);if(nd&&(!Number(r.r)||Number(r.r)===old))r.r=String(nd);return true}
  if(f==="op"){if(String(r.op||"")===v)return false;r.op=v;if(v==="4P"){const h=svKind(r)==="honey";if(!r.p4s)r.p4s=h?"H":"M";if(!r.p4m)r.p4m=h?"H":"M"}else{delete r.p4s;delete r.p4m}if(svLayers(r).m&&!r.cM)r.cM="BLACK";if(svLayers(r).m&&!svMeshNamed(r)&&!svMk(r.mt))r.mt=svMeshOf(d.band)||"";r.col=svColCompose(r);return true}
  if(f==="p4s"||f==="p4m"){if(r[f]===v)return false;r[f]=v;const L=svLayers(r);if(L.m&&!r.cM)r.cM="BLACK";if(L.m&&!svMeshNamed(r)&&!svMk(r.mt))r.mt=svMeshOf(d.band)||"";r.col=svColCompose(r);return true}
  if(f==="flsel"){if(v==="__O"){r._oFl=1;r.fl=""}else{r._oFl=0;r.fl=v}return true}
  if(f==="accsel"){if(v==="__O"){r._oA=1;r.d="";r.u=r.u||"PCS"}else{r._oA=0;r.d=v;const a=SV_ADDONS.find(x=>x.n===v);if(a)r.u=a.u}return true}
  const m=f.match(/^c([PMFN])sel$/);if(m){const L=m[1];if(v==="__O"){r["_o"+L]=1;r["c"+L]=""}else{r["_o"+L]=0;r["c"+L]=v}if(L==="N")r.var=/FROST/.test(svU(v))?"FROSTED":"";r.col=svColCompose(r);return true}
  return false}
function tmQOpen(id,pref){TM.fold={};if(!TM.people)TM.people=tmPeopleOf(LS.get("tmRoster",null));if(id){const q=TM.q[id];TM.qEdit={id,uid:q.uid,n:q.n,no:q.no,d:JSON.parse(JSON.stringify(q.d))};const raw=(()=>{try{return JSON.parse(q.raw||"[]")}catch(_){return []}})();TM.qEdit.d._unit=q.unit||"cm";TM.qEdit.d.rows.forEach((r,i)=>{r._uw=raw[i]?raw[i].w:r.w;r._uh=raw[i]?raw[i].h:r.h;tmLegacyOp(r)});tmDiscOpen(TM.qEdit.d)}
  else{const d=tmQBlank(pref);tmFirst(d,pref&&pref.product);if(pref&&pref.by){const q=TM.people&&TM.people.find(x=>tmF1(x.n)===tmF1(pref.by));d.mBy=q?q.n:String(pref.by).toUpperCase();if(pref.date)d.mDate=pref.date;if(TM.kind==="owner"){d.exec=d.mBy;d.execPhone=tmPhOf(d.exec)}}if(TM.kind==="owner"&&!d.execPhone)d.execPhone=tmPhOf(d.exec);TM.qEdit={id:"",d}}tmQForm();window.scrollTo(0,0)}
/* an old piece (opening written in its name) opens with the opening already chosen */
function tmLegacyOp(r){if(r.acc||r.op||!svOpenings(r).length)return;const t=svU(r.d);if(svIs4P(r)){const p=svP4(r);r.op="4P";r.p4s=p.s;r.p4m=p.m}else if(/TWO\s*-?\s*WAY|FREEDOM/.test(t))r.op="TW";else if(/DOUBLE|CENT(RE|ER)\s*OPEN/.test(t))r.op="C";else if(/R\s*-?\s*TO\s*-?\s*L/.test(t))r.op="RL";else if(/SINGLE|L\s*-?\s*TO\s*-?\s*R/.test(t))r.op="LR"}
function tmQRecalc(){const d=TM.qEdit.d;d.rows.forEach((r,i)=>{if(r.acc){const el=document.getElementById("tmc"+i);if(el){const c=rcRowCalc(r);el.innerHTML=`${c.q} × ₹${r.r||0} = <b>${fmt(c.amt)}</b>`}return}r.w=String(tmCm(r._uw,d._unit)||"");r.h=String(tmCm(r._uh,d._unit)||"");r.min=rcMin(r.d);const el=document.getElementById("tmc"+i);if(el){const c=rcRowCalc(r);el.innerHTML=c.w>0&&c.h>0?`${c.w} × ${c.h} cm → slab ${rcSlab(c.w)}" × ${rcSlab(c.h)}" = <b>${c.area.toFixed(2)} sq.ft</b> · ${fmt(c.amt)}`:"Enter width and height"}});
  if(d._instRule&&d.inst!=="FREE")d.inst=String(rcInstWorth(d)/100);const dn=document.getElementById("tmdn");if(dn)dn.innerHTML=tmDiscNote(d);else tmDisc(d);const s=document.getElementById("tmsum");if(s)s.innerHTML=tmSumH(rcCalc(d))}
async function tmTakeNo(){const r=await TM.rdb.ref("lkt/qseq").transaction(v=>{v=v||{};const n=Math.max(Number(v.next)||0,Number(v.floor)||0,1);v.next=n+1;v.last=n;return v});if(!r.committed)throw new Error("number not taken");return Number(r.snapshot.val().last)}
async function tmQSave(btn){const E=TM.qEdit,d=E.d,own=TM.kind==="owner";tmQRecalc();
  if(String(d.customer).trim().length<2)return toast("Enter customer name",true);if(tmPh(d.phone).length<10)return toast("Enter 10-digit mobile",true);
  const C=rcCalc(d);if(!C.rows.length)return toast("Add at least one piece",true);if(C.rows.length>14)return toast("Max 14 pieces in one quotation",true);
  for(const [i,r] of C.rows.entries()){if(r.acc){if(!String(r.d||"").trim())return toast(`Accessory ${i+1}: item ka naam likho`,true);if(!(r.q>0)||!(r.rateP>0))return toast(`Accessory ${i+1}: qty aur rate daalo`,true);continue}if(!(r.w>0&&r.h>0))return toast(`Piece ${i+1}: enter width and height`,true);if(!(r.rateP>0))return toast(`Piece ${i+1}: enter rate`,true);if(!String(r.loc||"").trim())return toast(`Piece ${i+1}: location chuno (Main entrance, Balcony…)`,true);
    const L=svLayers(r);if(svOpenings(r).length&&!r.op)return toast(`Piece ${i+1}: opening chuno (single / double / two-way / 4-panel)`,true);if(L.m&&!svMeshNamed(r)&&!svMk(r.mt))return toast(`Piece ${i+1}: mesh type chuno`,true);
    if(r._ci){const c=svCols(r);if(!c.p)return toast(`Piece ${i+1}: profile colour chuno`,true);if(L.m&&!c.m)return toast(`Piece ${i+1}: mesh colour chuno`,true);if(L.f&&!c.f)return toast(`Piece ${i+1}: fabric colour chuno`,true);if(L.n&&!c.n)return toast(`Piece ${i+1}: panel colour chuno`,true)}}
  {const M=C.rows.filter(r=>!r.acc);const nf=M.filter(r=>String(r.fl||"").trim()).length;if(nf&&nf<M.length)return toast("Floor-wise quotation: har piece ka floor chuno (ya kisi ka bhi mat chuno)",true)}
  if(Array.isArray(d.cmp)&&d.cmp.length){if(d.cmp.length<2)return toast("Mesh options: kam se kam 2 mesh chuno, ya options hata do",true);if(!d.rows.some(svSwapable))return toast("Mesh options sirf pleated mesh door / window / fixed mesh pe lagte hain",true);for(const k of d.cmp)if(!(Number((d.cmpR||{})[k])>0))return toast(`${svMk(k).n}: rate daalo`,true)}
  if(svHasStruct(d)){if(!String(d.area||"").trim())return toast("Area / locality likho",true);d.addr=svAddrCompose(d)}else if(!String(d.addr||"").trim())return toast("Customer ka address bharo (area / PIN)",true);if(d.waSame===false&&svPh10(d.wa).length!==10)return toast("WhatsApp number 10 digit ka daalo",true);
  if(C.disc>=C.goods+C.inst+C.trans+(C.sil||0)&&C.disc)return toast("Discount total se zyada hai",true);if(C.grand<0)return toast("Visit charge is more than the total",true);
  if(!String(d.mBy||"").trim())return toast("Naap kisne li, chuno",true);{const D=tmDisc(d);if(D.m==="fa"&&D.v>0&&!D.off&&Math.round(D.v*100)-C.grand>50)return toast(`Final amount ${fmt(C.grand)} se zyada hai. Rate badhao ya amount theek karo`,true)}
  d.phone=fmtPhone(d.phone);d.customer=String(d.customer).toUpperCase().trim();d.addr=String(d.addr).toUpperCase().trim();LS.set("tmUnit",d._unit);
  const raw=JSON.stringify(d.rows.map(r=>({w:r._uw,h:r._uh})));const clean=JSON.parse(JSON.stringify(d));clean.rows=clean.rows.map(r=>{const o={...r};delete o._uw;delete o._uh;delete o.min;return o});delete clean._unit;delete clean._fd;delete clean._instRule;delete clean._o_mBy;delete clean._o_exec;clean.mBy=String(clean.mBy||"").toUpperCase().trim();clean.exec=String(clean.exec||"").toUpperCase().trim();clean.execPhone=clean.execPhone?fmtPhone(clean.execPhone):"";if(clean.gstin)clean.gstin=String(clean.gstin).toUpperCase().trim();if(!clean.discV){delete clean.discM;delete clean.discV}if(own)LS.set("tmMb",clean.mBy);clean.rows.forEach(r=>{for(const k of ["_locO","locsel","_colO","colsel","_ci","_oP","_oM","_oF","_oN","_oFl","_oA","_nt"])delete r[k];if(!String(r.nt||"").trim())delete r.nt;if(!r.acc&&(r.cP||r.cM||r.cF))r.col=svColCompose(r)});
  /* mesh options: rows are stored as option A (Lekha lists / totals use option A until the customer chooses) */
  if(Array.isArray(clean.cmp)&&clean.cmp.length>=2){const keep={cmp:clean.cmp,cmpR:clean.cmpR};const a=svApplyOpt(clean,clean.cmp[0]);clean.rows=a.rows;clean.band=a.band;Object.assign(clean,keep)}else{delete clean.cmp;delete clean.cmpR}
  btn.disabled=true;btn.textContent="Saving…";
  try{const uid=E.uid||TM.u.uid;let id=E.id,n=E.n;
    if(!id){n=await tmTakeNo();id=TM.rdb.ref(`lkt/qreq/${uid}`).push().key}
    clean.no=String(n);const rec={status:"saved",n,no:tmQLabel(clean,n),d:clean,raw,unit:d._unit,by:TM.slug,byName:TM.name,uid,at:Date.now(),stop:d._stop||""};
    if(E.id){const old=TM.q[E.id]||{};rec.at0=old.at0||old.at;if(old.visitOk)rec.visitOk=old.visitOk;if(old.rid)rec.rid=old.rid;if(old.status==="final"){rec.status="final";rec.final=old.final}}else rec.at0=rec.at;
    {const base=C.goods+C.inst+C.trans+(C.sil||0),pct=base>0?C.disc*100/base:0;const old=E.id?(TM.q[E.id]||{}):{};
     if(TM.kind!=="owner"&&pct>TM_DISC_LIMIT){rec.discPct=Math.round(pct*10)/10;rec.discOk=(old.discOk===1&&String((old.d||{}).disc)===String(d.disc))?1:0}}
    if(rec.discOk!==0&&rec.discOk!==1)delete rec.discOk;
    await TM.rdb.ref(`lkt/qreq/${uid}/${id}`).set(rec);TM.q[id]={...rec,uid};
    TM.qEdit=null;try{sessionStorage.removeItem("svs-tpref")}catch(_){}tmRender();window.scrollTo(0,0);tmQDone(id,!E.id);
    if(rec.discOk===0)tmN({title:`⚠️ Discount ${rec.discPct}% · approve karo`,body:`${clean.customer} · ${rec.no} · limit ${TM_DISC_LIMIT}% · by ${TM.name}`,url:"lekha/team.html#q",kind:"quote"});
    if(!E.id)tmN({title:`📝 New quotation · ${TM.name}`,body:`${clean.customer} · ${rec.no} · ${fmt(rcCalc(clean).grand)}${Number(clean.visit)>0?" · visit "+fmt(toPaise(clean.visit))+" paid":""}`,url:Number(clean.visit)>0?"lekha/#qappr":"lekha/#pipe",kind:"quote"})}
  catch(e){btn.disabled=false;btn.textContent=E.id?"Save changes":"Save · get quotation number";toast("Could not save: "+(e&&e.code||e.message||e),true)}}
const TM_DISC_LIMIT=10;
function tmQDone(id,fresh){const q=TM.q[id];if(!q)return;const C=rcCalc(q.d),O=q.status==="saved"?svOpts(q.d):null,hold=TM.kind!=="owner"&&(q.discOk===0||q.discOk===-1);
  openSheet({title:fresh?"Quotation ban gayi":"Quotation badal gayi",body:`<div class="tmdone"><span>${esc(q.no)}</span><b>${esc(tmNice(q.d.customer))}</b><strong>${O?`${O.length} option, ${fmt(Math.min(...O.map(o=>o.C.grand)))} se`:fmt(C.grand)}</strong><em>${[`${C.units} piece`,C.disc?`${fmt(C.disc)} discount`:"",C.gst?"GST ke saath":"GST alag"].filter(Boolean).join(", ")}</em></div>
    ${hold?`<div class="warnbox">Discount ${q.discPct}% hai. Owner ki haan aate hi PDF aur WhatsApp khul jayenge.</div>`:`<div class="tmnx"><button type="button" class="btn" data-tdn="pdf">⬇ PDF bhejo</button><button type="button" class="btn ghost" data-tdn="wa">💬 WhatsApp message</button>${O?"":`<button type="button" class="btn ghost" data-tdn="fin">✅ Order final</button>`}</div>`}`,
    foot:`<button class="btn ghost" type="button" data-tdn="new">Ek aur quotation</button><button class="btn ghost" type="button" data-close>Theek hai</button>`,
    onMount(r){r.querySelectorAll("[data-tdn]").forEach(b=>b.onclick=()=>{const k=b.dataset.tdn;if(k==="pdf")tmQPdf(id,b);else if(k==="wa")tmQWa(id);else if(k==="fin"){closeSheet();setTimeout(()=>tmQFinal(id),60)}else{closeSheet();tmQOpen("",null)}})}})}
/* the owner needs nobody's approval: Lekha's own "order final" page opens for this quotation */
function tmOwnFinal(id){const h="conv=tq_"+id;try{const E=window.GH&&GH.emb;if(E&&E.lekha){E.lekha(h,"kaam");return}}catch(_){}location.href="./#"+h}
function tmQHelp(){const st=[["1","Customer","Naam, 10-digit mobile aur pura address bharo (flat, society, sector)."],["2","Main series","Upar se main mesh/series chuno – naye piece usi se banenge. Mixed order ho to har piece ka product alag chuno, rate apne aap aa jayega."],["3","Har piece alag","Product, location, floor (floor-wise quotation ho to), opening (single / double / two-way / 4-panel – side aur beech me mesh ya honeycomb), colour (profile / mesh / fabric) aur size. Waisa hi ek aur piece ho to \"Isi jaisa ek aur\" dabao."],["3B","Mesh options","Customer saare mesh ke rate dekhna chahe to 2-4 mesh chuno – ek hi PDF me har option ka total. Customer jo chune, list me ✓ Option dabao."],["4","Area apne aap","App 6-inch slab aur minimum 11 sq.ft (security/crystal 21) khud lagata hai – haath se area mat likho."],["5","Charges","Installation / transport FREE ya amount. Discount ₹ me, % me, ya seedha final amount likho. 10% se zyada ho to owner ka OK chahiye."],["6","Save","Save dabao → quotation number milta hai."],["7","⬇ PDF","Signature PDF banti hai: cover page, poori quotation, terms + warranty + payment QR, aur har piece ki technical drawing."],["8","💬 WhatsApp","Customer ko PDF + message bhejo. Customer haan bole to ✅ Order final dabao – owner approve karke order bana dega."]];
  openSheet({title:"📘 Quotation – step by step",body:`<div class="tminfo">Har quotation customer ko ek brand ki tarah dikhni chahiye – sahi size, sahi rate, saaf drawing.</div>${st.map(([n,t,x])=>`<div class="tmcard" style="display:flex;gap:12px;align-items:flex-start"><b style="flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#0e0d0b;color:#e8cf8a">${n}</b><div><b>${t}</b><div class="sub" style="margin-top:2px">${x}</div></div></div>`).join("")}<div class="tminfo">Tip: size galat lage to PDF ke drawing page pe har piece ka W × H cm aur inch dono dikhte hain – customer ke saath wahi milao.</div>`,foot:`<button class="btn" type="button" data-close>Samajh gaya ✓</button>`})}
function tmDiscHold(q){if(q&&(q.discOk===0||q.discOk===-1)&&TM.kind!=="owner"){toast(q.discOk===-1?"Discount reject hua – discount kam karke edit karo":`Discount ${q.discPct}% – owner approval ke baad PDF/WhatsApp khulega`,true);return true}return false}
async function tmQPdf(id,btn){const q=TM.q[id];if(!q||!q.n)return;if(tmDiscHold(q))return;const d=tmQDoc(q);const t=btn.textContent;btn.disabled=true;btn.textContent="Making PDF…";
  try{const bytes=await rcPdf(d);const D=await window.claude.use("downloads");await D.save({filename:`SV_Screens_Quotation_${String(q.no||"").replace(/[^A-Za-z0-9]+/g,"-")}_${String(d.customer).replace(/[^A-Za-z0-9]+/g,"_")}.pdf`,data:new Blob([bytes],{type:"application/pdf"})});toast("PDF ready ✓")}
  catch(e){if(!(e&&e.name==="AbortError"))toast("PDF error: "+(e&&e.message||e),true)}finally{btn.disabled=false;btn.textContent=t}}
function tmQWa(id){const q=TM.q[id];if(!q||!q.n)return;if(tmDiscHold(q))return;const d=tmQDoc(q);const C=rcCalc(d);const nm=String(d.customer).replace(/\b\w+/g,w=>w[0]+w.slice(1).toLowerCase());
  const O=svOpts(d);const tot=O?`${O.length} mesh options: ${fmt(Math.min(...O.map(o=>o.C.grand)))} to ${fmt(Math.max(...O.map(o=>o.C.grand)))}`:`Total: ${fmt(C.grand)}`;
  const txt=waOn()?WA2.quote({n:nm,no:q.no,tot:O?tot:"Total "+fmt(C.grand),till:waTill(addDay(d.date,30)),opt:!!O}):`Hello ${nm}, your SV Screens quotation is ready.\nQuotation no: ${q.no}\n${tot} · valid till ${rcDate(addDay(d.date,30))}\nPDF attached – ${O?"choose your option and reply here":"reply here to book your installation slot"}.`;
  window.open(`https://wa.me/${waNum(d.waSame===false&&d.wa?d.wa:d.phone)}?text=${encodeURIComponent(txt)}`,"_blank")}
/* same sizes, one PDF per mesh option (A / B / C / D) — quotation number stays, option letter added */
async function tmQPdfEach(id,btn){const q=TM.q[id];if(!q||!q.n)return;if(tmDiscHold(q))return;const d=tmQDoc(q);const O=svOpts(d);if(!O)return;const t=btn.textContent;btn.disabled=true;
  try{const D=await window.claude.use("downloads");for(const o of O){btn.textContent=`Making ${o.L}…`;const d2={...o.d,no:String(q.n)+"-"+o.L,optOf:{L:o.L,n:o.m.n,tot:O.length}};const bytes=await rcPdf(d2);
      await D.save({filename:`SV_Screens_Quotation_${String(q.no||"").replace(/[^A-Za-z0-9]+/g,"-")}-${o.L}_${o.m.n.replace(/[^A-Za-z0-9]+/g,"_")}_${String(d.customer).replace(/[^A-Za-z0-9]+/g,"_")}.pdf`,data:new Blob([bytes],{type:"application/pdf"})})}
    toast(`✓ ${O.length} alag PDF ready (${O.map(o=>o.L).join(" / ")})`)}
  catch(e){if(!(e&&e.name==="AbortError"))toast("PDF error: "+(e&&e.message||e),true)}finally{btn.disabled=false;btn.textContent=t}}
async function tmQPick(id,k,btn){const q=TM.q[id];const m=svMk(k);if(!q||!m||!svOpts(q.d))return;
  if(!confirm(`Customer ne ${m.n} mesh chuna?\n\nQuotation ${q.no} isi mesh aur rate ke saath final ho jayegi (number same rahega). Baaki options hat jayenge.`))return;
  const d2=svApplyOpt(q.d,k);d2.cmpPick={k,at:new Date().toISOString(),by:TM.name};const rec={...q,d:d2,at:Date.now()};delete rec.uid;btn.disabled=true;
  try{await TM.rdb.ref(`lkt/qreq/${q.uid}/${id}`).set(rec);TM.q[id]={...rec,uid:q.uid};tmRender();toast(`✓ ${m.n} final · ab ⬇ PDF bhejo, phir ✅ Order final`);
    tmN({title:`🔀 Option chosen · ${m.n}`,body:`${q.d.customer} · ${q.no} · ${fmt(rcCalc(d2).grand)} · by ${TM.name}`,url:"lekha/team.html#q",kind:"quote"})}
  catch(e){btn.disabled=false;toast("Could not save: "+(e&&e.code||e.message||e),true)}}
function tmQFinal(id){const q=TM.q[id];if(!q)return;if(tmDiscHold(q))return;if(svOpts(q.d))return toast("Pehle customer ka mesh option chuno (✓ Option button)",true);if(TM.kind==="owner")return tmOwnFinal(id);const f={adv:"",mode:"Cash",chq:false,iDate:addDay(today(),7),note:"",...(q.final||{})};const C=rcCalc(q.d);
  openSheet({title:"✅ Order final · "+esc(q.d.customer),body:`<div class="tminfo" style="margin-bottom:10px">Quotation ${esc(q.no)} · total <b>${fmt(C.grand)}</b>. The owner approves this, then the order, advance and sale are added in Lekha.</div>
    <div class="fgrid">${fld("Advance received (₹)",`<input id="tfA" inputmode="numeric" value="${esc(f.adv)}" placeholder="0">`)}${fld("Received as",`<select id="tfM">${TM_RECV.map(([v,l])=>`<option value="${v}" ${tmRecvKey(f)===v?"selected":""}>${l}</option>`).join("")}</select>`,"full","Cash stays with you (shown in 💰 Payment) until you hand it over.")}
    ${fld("Cancelled cheque instead of advance",`<label class="row" style="gap:8px;min-height:44px"><input type="checkbox" id="tfC" ${f.chq?"checked":""} style="width:22px;height:22px"> Yes, customer gave a cancelled cheque</label>`,"full")}
    ${fld("Installation date asked",`<input type="date" id="tfI" value="${esc(f.iDate)}" min="${today()}">`)}${fld("Note for owner",`<input id="tfN" value="${esc(f.note)}" placeholder="optional">`,"full")}</div>`,
    foot:`<button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="button" id="tfGo">Send for approval</button>`,
    onMount(r){r.querySelector("#tfGo").onclick=async e=>{const adv=Number(String(r.querySelector("#tfA").value).replace(/[^\d.]/g,""))||0,chq=r.querySelector("#tfC").checked;
      if(!adv&&!chq)return toast("Enter the advance, or tick cancelled cheque",true);if(adv*100>C.grand)return toast("Advance is more than the total",true);
      e.target.disabled=true;const fin={adv,...tmRecvOf(r.querySelector("#tfM").value),chq,iDate:r.querySelector("#tfI").value,note:r.querySelector("#tfN").value.trim(),at:new Date().toISOString()};
      try{await TM.rdb.ref(`lkt/qreq/${q.uid}/${id}`).update({status:"final",final:fin,finalWhy:null});TM.q[id]={...q,status:"final",final:fin};closeSheet();toast("✓ Sent to owner for order approval");tmN({title:`✅ Order final · approve karo`,body:`${q.d.customer} · ${q.no} · advance ${fin.chq?"cancelled cheque":fmt(fin.adv*100)+" "+(fin.mode==="cash"?"cash with "+TM.name:fin.bmode+" → "+fin.to)} · by ${TM.name}`,url:"lekha/#qappr",kind:"order"})}catch(er){e.target.disabled=false;toast("Could not save: "+(er&&er.code||er),true)}}}})}
/* ---------- payments on site (everyone) ---------- */
const TM_RECV=[["cash","💵 Cash – stays with me"],["upi:Sagar","UPI → Sagar"],["bank:Sagar","Bank transfer → Sagar"],["upi:Vikas","UPI → Vikas"],["bank:Vikas","Bank transfer → Vikas"]];
function tmRecvOf(v){if(v==="cash")return {mode:"cash",to:"",bmode:""};const [m,to]=v.split(":");return {mode:"bank",to,bmode:m==="upi"?"UPI":"Bank"}}
function tmRecvKey(f){return f&&f.mode==="bank"?(f.bmode==="Bank"?"bank:":"upi:")+(f.to||"Sagar"):"cash"}
function tmRecvTxt(f){return f.mode==="cash"?"Cash with "+esc(f.byName||"me"):esc(f.bmode||"UPI")+" → "+esc(f.to||"")}
const TM_NOPAY=["Will pay later","Not at home","Work complaint first","Refused to pay","Other"];
function tmCash(){const live=x=>x.status!=="rejected";let inn=0,pend=0;for(const x of Object.values(TM.pay))if(x.kind==="pay"&&x.mode==="cash"&&live(x)){inn+=Number(x.amount)||0;if(x.status==="pending")pend+=Number(x.amount)||0}
  for(const q of Object.values(TM.q))if(q.final&&q.final.mode==="cash"&&!q.final.chq&&(q.status==="final"||q.status==="approved"))inn+=Number(q.final.adv)||0;
  let out=0;for(const x of Object.values(TM.sub))if(live(x))out+=Number(x.amount)||0;return {hand:Math.max(inn-out,0),pend}}
function tmPList(){const C=tmCash();const q=key(TM.search);
  const L=[...jobs.values()].filter(j=>!q||key(j.customer+" "+j.phone+" "+j.address+" "+j.bill).includes(q)).sort((a,b)=>((b._m&&b._m.due)||0)-((a._m&&a._m.due)||0)||String(b.dueDate).localeCompare(String(a.dueDate)));
  const R=Object.entries(TM.pay).sort((a,b)=>(b[1].at||0)-(a[1].at||0)).slice(0,25);
  let h=`<div class="tmcash"><div><span>Cash with you</span><b>${fmt(C.hand*100)}</b>${C.pend?`<em>${fmt(C.pend*100)} waiting for owner check</em>`:""}</div>${C.hand>0?`<button type="button" class="btn" data-tmsub="1">🤝 Hand over cash</button>`:""}</div>
   <div class="tminfo">Record every payment the customer gives you. Cash stays in your name until you hand it over. UPI / bank goes to Sagar or Vikas. If the customer doesn't pay, tap <b>Not paid</b> — the office follows up.</div>
   <input class="tmsearch" data-tmsearch value="${esc(TM.search)}" placeholder="Search customer, mobile, order no.">`;
  if(!TM.ready.jobs)return h+`<div class="sub">Loading…</div>`;
  const td=today(),isT=j=>j.dueDate===td||String(j.doneAt||"")===td;const LT=L.filter(isT),LR=L.filter(j=>!isT(j));
  const card=j=>{const due=j._m?(j._m.col??j._m.due)||0:0;return `<div class="tmcard"><div class="tmrow"><div><b>${esc(j.customer)}</b><div class="sub">${esc(j.bill||"")} · ${j.status==="done"?"Installed "+esc(dLabel(j.doneAt)):"Install "+esc(dLabel(j.dueDate))}</div></div>${due>0?`<span class="tmpill no">Due ${fmt(due)}</span>`:j.status==="done"?`<span class="tmpill ok">Clear</span>`:`<span class="tmpill">Open order</span>`}</div>
    <div class="row" style="gap:8px;margin-top:10px"><button type="button" class="btn sm tmok" data-tmpay="${j.id}">💰 Payment received</button><button type="button" class="btn sm ghost" data-tmnop="${j.id}">✕ Not paid</button></div></div>`};
  h+=`<div class="tmsec">📌 Today's sites (${LT.length})</div>`+(LT.length?LT.map(card).join(""):`<div class="sub" style="margin:0 2px 8px">No direct site scheduled today.</div>`);
  h+=`<div class="tmsec">Other direct orders (${LR.length})</div>`+(LR.length?LR.slice(0,q?40:15).map(card).join(""):`<div class="sub">No other order.</div>`);
  if(R.length)h+=`<div class="tmsec">My entries</div>`+R.map(([id,x])=>`<div class="tmcard"><div class="tmrow"><div><b>${x.kind==="notpaid"?"Not paid · "+esc(x.reason||""):fmt((Number(x.amount)||0)*100)+" · "+(x.mode==="cash"?"Cash":esc(x.bmode)+" → "+esc(x.to))}</b><div class="sub">${esc(x.customer||"")} · ${esc(x.bill||"")} · ${esc(dLabel(x.date))}${x.promise?" · promise "+esc(dLabel(x.promise)):""}</div></div>${x.status==="approved"?`<span class="tmpill ok">✓ ${x.kind==="notpaid"?"Sent to office":"In Lekha"}</span>`:x.status==="rejected"?`<span class="tmpill no">Rejected</span>`:`<span class="tmpill wait">⏳ Owner check</span>`}</div>${x.status==="rejected"&&x.why?`<div class="sub neg"><b>Reason: ${esc(x.why)}</b></div>`:""}${x.kind==="pay"&&x.status!=="rejected"&&jobs.get(x.jobId)?`<button type="button" class="btn sm ghost" style="margin-top:8px" data-tmrcpt="${id}">🧾 Receipt PDF</button>`:""}</div>`).join("");
  const S=Object.entries(TM.sub).sort((a,b)=>(b[1].at||0)-(a[1].at||0)).slice(0,10);
  if(S.length)h+=`<div class="tmsec">Cash handed over</div>`+S.map(([id,x])=>`<div class="tmcard"><div class="tmrow"><div><b>${fmt((Number(x.amount)||0)*100)} → ${esc(x.to)}</b><div class="sub">${esc(dLabel(x.date))}</div></div>${x.status==="approved"?`<span class="tmpill ok">✓ Received</span>`:x.status==="rejected"?`<span class="tmpill no">Not received</span>`:`<span class="tmpill wait">⏳ Owner check</span>`}</div></div>`).join("");
  return h}
function tmPayForm(jid){const j=jobs.get(jid);if(!j)return;const due=j._m&&(j._m.col??j._m.due)?(j._m.col??j._m.due)/100:"";let shot="";
  openSheet({title:"💰 Payment · "+esc(j.customer),body:`<div class="tminfo" style="margin-bottom:10px">${esc(j.bill||"")}${due?` · balance <b>${fmt(due*100)}</b>`:""}</div>
    <div class="fgrid">${fld("Amount received (₹)",`<input id="tpA" inputmode="decimal" value="${esc(due)}" placeholder="0">`)}${fld("Date",`<input type="date" id="tpD" value="${today()}" max="${today()}">`)}
    ${fld("Received as",`<div class="chips">${TM_RECV.map(([v,l],i)=>`<button type="button" class="chip" data-tpm="${v}" aria-pressed="${i===0}">${l}</button>`).join("")}</div>`,"full")}
    ${fld("UPI / bank reference (optional)",`<input id="tpR" placeholder="UTR / last 4 digits">`,"full")}${fld("Note (optional)",`<input id="tpN">`,"full")}</div>
    <label class="tmphoto" style="margin-top:8px"><i>📸</i><b>Payment screenshot</b><span id="tpS">Optional</span><input type="file" accept="image/*" id="tpF" hidden></label>`,
    foot:`<button class="btn ghost" type="button" id="tpOnly">Save only</button><button class="btn" type="button" id="tpGo">Save + send receipt 💬</button>`,
    onMount(r){let mv="cash";r.querySelectorAll("[data-tpm]").forEach(b=>b.onclick=()=>{mv=b.dataset.tpm;r.querySelectorAll("[data-tpm]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
      r.querySelector("#tpF").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{shot=await tmShrink(f);r.querySelector("#tpS").textContent="✓ Added"}catch(_){toast("Could not read the photo",true)}};
      const go=async(e,wa)=>{const amt=Number(String(r.querySelector("#tpA").value).replace(/[^\d.]/g,""))||0;if(!(amt>0))return toast("Enter the amount",true);if(due&&amt>due&&!r.querySelector("#tpN").value.trim())return toast(`More than Collect today (${fmt(due*100)}). Write the reason in Note – extra goes as customer advance.`,true);
        e.target.disabled=true;const uid=TM.u.uid;const ref=TM.rdb.ref(`lkt/pay/${uid}`).push();
        const rec={status:"pending",kind:"pay",wa:!!wa,jobId:j.id,bill:j.bill||"",customer:j.customer||"",amount:amt,...tmRecvOf(mv),ref:r.querySelector("#tpR").value.trim(),note:r.querySelector("#tpN").value.trim(),date:r.querySelector("#tpD").value||today(),by:TM.slug,byName:TM.name,uid,at:Date.now(),photo:shot?1:0};
        try{await ref.set(rec);if(shot)try{await TM.rdb.ref(`lkt/payPhoto/${ref.key}/shot`).set(shot)}catch(_){toast("Saved, screenshot did not upload",true)}closeSheet();TM.tab="pay";tmRender();toast(rec.mode==="cash"?"✓ Saved · cash is in your name now":"✓ Saved · owner will check");tmN({title:`💰 Payment ${fmt(amt*100)} · ${j.customer}`,body:`${j.bill||""} · ${rec.mode==="cash"?"Cash with "+TM.name:rec.bmode+" → "+rec.to}${rec.ref?" · Ref "+rec.ref:""} · approve karo`,url:"lekha/#qappr",kind:"pay"});if(wa)await tmSendReceipt(j,rec)}catch(er){e.target.disabled=false;toast("Could not save: "+(er&&er.code||er),true)}};
      r.querySelector("#tpGo").onclick=e=>go(e,true);r.querySelector("#tpOnly").onclick=e=>go(e,false)}})}
function tmRcDoc(j,rec){const amt=Number(rec.amount)||0;const L=[...rcRecs.values()].filter(r=>!r.voided&&(r.jobId===j.id||r.convertedJobId===j.id));
  const base=L.filter(r=>r.type!=="quote").sort((a,b)=>String(b.updatedAt||b.date).localeCompare(String(a.updatedAt||a.date)))[0]||L.find(r=>r.type==="quote");
  let d=base?JSON.parse(JSON.stringify(base)):{customer:String(j.customer||"").toUpperCase(),phone:j.phone||"",addr:String(j.address||"").toUpperCase(),band:"",rows:[],inst:"FREE",trans:"FREE",stamp:true,mBy:"",notes:""};
  d.customer=d.customer||String(j.customer||"").toUpperCase();d.phone=d.phone||j.phone||"";d.addr=d.addr||String(j.address||"").toUpperCase();
  if(!d.rows||!d.rows.length)d.rows=(j.items||[]).filter(x=>Number(x.amount)>0).map(x=>({d:String(x.desc||"").toUpperCase(),loc:"",col:"",w:"",h:"",q:"1",r:String(x.amount)}));
  if(!d.rows.length)d.rows=[{d:String(j.product||"ORDER").toUpperCase(),loc:"",col:"",w:"",h:"",q:"1",r:String(((j._m&&j._m.val)||0)/100)}];
  const got=((j._m&&j._m.got)||0)/100+amt;const qRef=base&&base.type==="quote"?{no:`SVS/${rcFY(base.date)}/${base.no}`,date:base.date}:d.qRef;
  d={...d,type:"order",os:1,fyL:j.ordFy,no:String(j.ordNo||""),date:rec.date||today(),recv:String(got),modes:[rec.mode==="cash"?"Cash":(rec.bmode||"UPI")],payDate:rec.date||today(),ref:rec.ref||"",rem1:"",rem2:"",term:"",chq:false,qRef,jobId:j.id};delete d.id;delete d.status;
  if(rcCalc(d).due<=0)d.type="final";try{[d.rem1,d.rem2]=rcAutoRem(d)}catch(_){}return d}
async function tmSendReceipt(j,rec){if(!j.ordNo){toast("Order number missing – receipt PDF not made",true);return}const d=tmRcDoc(j,rec);const C=rcCalc(d);
  const msg=`Payment received ✅ ${fmt((Number(rec.amount)||0)*100)} · Order ${j.bill||ordLabel(d.fyL,d.no)} · Balance ${C.due>0?fmt(C.due):"Nil"}. Receipt attached – thank you for choosing SV Screens.`;
  const bar=document.createElement("div");bar.className="toast";bar.textContent="Making receipt PDF…";document.body.appendChild(bar);
  try{const bytes=await rcPdf(d);bar.remove();const D=await window.claude.use("downloads");const how=await D.save({filename:`SV_Screens_Receipt_${String(j.bill||d.no).replace(/[^A-Za-z0-9]+/g,"-")}_${String(j.customer||"").replace(/[^A-Za-z0-9]+/g,"_")}.pdf`,data:new Blob([bytes],{type:"application/pdf"}),text:msg});
    if(how==="download"){toast("PDF downloaded · attach it in WhatsApp");window.open(`https://wa.me/${waNum(j.phone)}?text=${encodeURIComponent(msg)}`,"_blank")}else toast("✓ Choose WhatsApp → customer")}
  catch(e){bar.remove();if(!(e&&e.name==="AbortError")){toast("PDF error – sending the message only",true);window.open(`https://wa.me/${waNum(j.phone)}?text=${encodeURIComponent(msg)}`,"_blank")}}}
function tmN(n){try{window.SVN&&SVN.toOwner({...n,wa:TM.phone||""})}catch(_){}}
function tmNoPay(jid){const j=jobs.get(jid);if(!j)return;const due=j._m&&j._m.due?j._m.due/100:"";
  openSheet({title:"✕ Not paid · "+esc(j.customer),body:`${fld("Why",`<div class="chips">${TM_NOPAY.map((x,i)=>`<button type="button" class="chip" data-tnr="${esc(x)}" aria-pressed="${i===0}">${esc(x)}</button>`).join("")}</div>`,"full")}
    <div class="fgrid">${fld("Promised date",`<input type="date" id="tnD" min="${today()}" value="${addDay(today(),3)}">`)}${fld("Amount pending (₹)",`<input id="tnA" inputmode="decimal" value="${esc(due)}">`)}${fld("Note",`<input id="tnN" placeholder="e.g. will pay after Diwali">`,"full")}</div>`,
    foot:`<button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="button" id="tnGo">Save</button>`,
    onMount(r){let why=TM_NOPAY[0];r.querySelectorAll("[data-tnr]").forEach(b=>b.onclick=()=>{why=b.dataset.tnr;r.querySelectorAll("[data-tnr]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
      r.querySelector("#tnGo").onclick=async e=>{e.target.disabled=true;const uid=TM.u.uid;
        const rec={status:"pending",kind:"notpaid",jobId:j.id,bill:j.bill||"",customer:j.customer||"",reason:why,promise:r.querySelector("#tnD").value,amount:Number(String(r.querySelector("#tnA").value).replace(/[^\d.]/g,""))||0,note:r.querySelector("#tnN").value.trim(),date:today(),by:TM.slug,byName:TM.name,uid,at:Date.now()};
        try{await TM.rdb.ref(`lkt/pay/${uid}`).push().set(rec);closeSheet();TM.tab="pay";tmRender();toast("✓ Office will follow up");tmN({title:`⚠ Payment nahi mili · ${j.customer}`,body:`${j.bill||""} · ${why}${rec.promise?" · promise "+dLabel(rec.promise):""}${rec.amount?" · "+fmt(rec.amount*100):""} · ${TM.name}`,url:"lekha/#vihaan",kind:"notpaid"})}catch(er){e.target.disabled=false;toast("Could not save: "+(er&&er.code||er),true)}}}})}
function tmSubForm(){const C=tmCash();
  openSheet({title:"🤝 Hand over cash",body:`<div class="tminfo" style="margin-bottom:10px">Cash with you: <b>${fmt(C.hand*100)}</b></div><div class="fgrid">${fld("Amount (₹)",`<input id="tsA" inputmode="decimal" value="${C.hand}">`)}${fld("Given to",`<div class="chips">${["Sagar","Vikas"].map((x,i)=>`<button type="button" class="chip" data-tst="${x}" aria-pressed="${i===0}">${x}</button>`).join("")}</div>`)}${fld("Note",`<input id="tsN">`,"full")}</div>`,
    foot:`<button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="button" id="tsGo">Save</button>`,
    onMount(r){let to="Sagar";r.querySelectorAll("[data-tst]").forEach(b=>b.onclick=()=>{to=b.dataset.tst;r.querySelectorAll("[data-tst]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
      r.querySelector("#tsGo").onclick=async e=>{const amt=Number(String(r.querySelector("#tsA").value).replace(/[^\d.]/g,""))||0;if(!(amt>0))return toast("Enter the amount",true);if(amt>C.hand)return toast("More than the cash with you",true);
        e.target.disabled=true;const uid=TM.u.uid;const rec={status:"pending",amount:amt,to,note:r.querySelector("#tsN").value.trim(),date:today(),by:TM.slug,byName:TM.name,uid,at:Date.now()};
        try{await TM.rdb.ref(`lkt/csub/${uid}`).push().set(rec);closeSheet();tmRender();toast(`✓ Saved · ${to} will confirm`);tmN({title:`🤝 Cash ${fmt(amt*100)} · ${TM.name} → ${to}`,body:"Cash mila ho to confirm karo",url:"lekha/#qappr",kind:"csub"})}catch(er){e.target.disabled=false;toast("Could not save: "+(er&&er.code||er),true)}}}})}
/* ---------- site kharcha / purchase (everyone) ---------- */
const TM_XCATS=["Petrol","Silicone","Screw / rivet / fastener","Double tape","Porter","Tempo / transport","Rickshaw kiraya","Parking / toll","Labour / karigar","Chai-pani / khana","Tools","Bike repair / puncture","Other kharcha"];
function tmXState(x){return x.status==="approved"?`<span class="tmpill ok">✓ ${esc(x.vno||"Approved")}</span>`:x.status==="rejected"?`<span class="tmpill no">Rejected</span>`:`<span class="tmpill wait">⏳ Owner approval</span>`}
function tmXList(){const L=Object.entries(TM.exp).sort((a,b)=>(b[1].at||0)-(a[1].at||0));const pend=L.filter(([,x])=>x.status==="pending").reduce((a,[,x])=>a+(Number(x.amount)||0),0);
  let h=`<button type="button" class="btn tmnew" data-tmxnew="1">＋ Add kharcha / purchase</button><div class="tminfo">Petrol, silicone, porter, anything bought for a site. Add the bill photo. The owner approves at night — it goes into Lekha as a Kharcha voucher for that site.${pend?`<br><b>Waiting for approval: ${fmt(pend*100)}</b>`:""}</div>`;
  if(!TM.ready.x)return h+`<div class="sub">Loading…</div>`;if(!L.length)return h+`<div class="card"><div class="sub">No kharcha added yet.</div></div>`;
  return h+L.slice(0,40).map(([id,x])=>`<div class="tmcard"><div class="tmrow"><div><b>${fmt((Number(x.amount)||0)*100)} · ${esc(x.cat)}</b><div class="sub">${esc(dLabel(x.date))} · ${esc(x.site&&x.site.name||"General")}${TM.kind==="owner"?" · "+esc(x.byName||""):""}</div></div>${tmXState(x)}</div>${x.note?`<div class="sub" style="margin-top:6px">${esc(x.note)}</div>`:""}${x.status==="rejected"&&x.why?`<div class="sub neg" style="margin-top:6px"><b>Reason: ${esc(x.why)}</b></div>`:""}</div>`).join("")}
function tmXOpen(pref){const site=pref&&pref.name?{name:pref.name,mob:pref.mob||"",stop:pref.stop||""}:null;if(site){const m=[...jobs.values()].filter(j=>tmPh(j.phone)&&tmPh(j.phone)===tmPh(site.mob));if(m.length){site.jobId=m[0].id;site.bill=m[0].bill||""}}
  TM.xEdit={date:today(),site,siteTxt:"",cat:"Petrol",amount:"",paid:"own",note:"",ph:{}};tmXForm();window.scrollTo(0,0)}
function tmXForm(){const X=TM.xEdit;
  main.innerHTML=`<div class="tmhd"><button type="button" class="tmback" data-tmxcancel="1">‹ Back</button><div><b>Kharcha / purchase</b><span>Owner approves · goes into Lekha</span></div></div>
  <div class="card tmform">${X.site?`<div class="tminfo" style="margin:0 0 10px">📌 Site: <b>${esc(X.site.name)}</b>${X.site.bill?" · "+esc(X.site.bill):""}</div>`:fld("Site (optional)",`<input data-tmx="siteTxt" value="${esc(X.siteTxt)}" placeholder="Customer name / area – or leave empty for general">`,"full")}
   ${fld("What for",`<div class="chips">${TM_XCATS.map(c=>`<button type="button" class="chip" data-tmxc="${esc(c)}" aria-pressed="${X.cat===c}">${esc(c)}</button>`).join("")}</div>`,"full")}
   <div class="fgrid">${fld("Amount (₹)",`<input data-tmx="amount" inputmode="decimal" value="${esc(X.amount)}" placeholder="0">`)}${fld("Date",`<input type="date" data-tmx="date" value="${esc(X.date)}" max="${today()}">`)}</div>
   ${fld("Paid from",`<div class="chips"><button type="button" class="chip" data-tmxp="own" aria-pressed="${X.paid==="own"}">My own pocket</button><button type="button" class="chip" data-tmxp="co" aria-pressed="${X.paid==="co"}">Company cash I had</button></div>`,"full")}
   ${fld("Note (optional)",`<input data-tmx="note" value="${esc(X.note)}" placeholder="e.g. 2 silicone for balcony">`,"full")}
   <div class="tmg2">${["bill","item"].map(k=>`<label class="tmphoto">${X.ph[k]?`<img src="${X.ph[k]}" alt="">`:`<i>${k==="bill"?"🧾":"📦"}</i>`}<b>${k==="bill"?"Bill photo":"Item photo"}</b><span>${X.ph[k]?"Tap to change":k==="bill"?"Recommended":"Optional"}</span><input type="file" accept="image/*" capture="environment" data-tmxph="${k}" hidden></label>`).join("")}</div></div>
  <button type="button" class="btn tmsave" data-tmxsave="1">Save · send to owner</button>`}
function tmShrink(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const s=Math.min(1,960/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",0.56))};im.src=fr.result};fr.readAsDataURL(file)})}
async function tmXSave(btn){const X=TM.xEdit;const amt=Number(String(X.amount).replace(/[^\d.]/g,""))||0;if(!(amt>0))return toast("Enter the amount",true);if(amt>50000)return toast("Amount looks too high – check it",true);
  btn.disabled=true;btn.textContent="Saving…";
  try{const uid=TM.u.uid;const ref=TM.rdb.ref(`lkt/exp/${uid}`).push();const site=X.site||(X.siteTxt.trim()?{name:X.siteTxt.trim()}:null);
    const rec={status:"pending",cat:X.cat,amount:amt,date:X.date||today(),site,paid:X.paid,note:X.note.trim(),by:TM.slug,byName:TM.name,uid,at:Date.now(),photos:Object.keys(X.ph).length};
    await ref.set(rec);for(const k in X.ph){try{await TM.rdb.ref(`lkt/expPhoto/${ref.key}/${k}`).set(X.ph[k])}catch(e){toast("Saved, but the "+k+" photo did not upload",true)}}
    TM.xEdit=null;TM.tab="exp";try{sessionStorage.removeItem("svs-tpref")}catch(_){}tmRender();window.scrollTo(0,0);toast("✓ Saved · sent to owner");tmN({title:`🧾 Kharcha ${fmt(amt*100)} · ${rec.cat}`,body:`${TM.name} · ${site?site.name:"General"}${rec.photos?" · bill photo":" · no bill"}${rec.note?" · "+rec.note:""}`,url:"lekha/#qappr",kind:"exp"})}
  catch(e){btn.disabled=false;btn.textContent="Save · send to owner";toast("Could not save: "+(e&&e.code||e),true)}}
window.svBackHandler=()=>{if(sheetOpen){closeSheet();return true}if(TM.qEdit){TM.qEdit=null;tmRender();return true}if(TM.xEdit){TM.xEdit=null;tmRender();return true}return false};window.svBackUp=()=>{location.href="../"};
/* ---------- events ---------- */
main.addEventListener("click",async e=>{const g=s=>e.target.closest(s);let b;
  if(b=g("[data-tmtab]")){TM.tab=b.dataset.tmtab;tmRender();return}
  if(b=g("[data-tmwc]")){openWarranty(b.dataset.tmwc);return}
  if(b=g("[data-tmqnew]")){tmQOpen("",null);return}
  if(b=g("[data-tmqed]")){tmQOpen(b.dataset.tmqed);return}
  if(b=g("[data-tmqfin]")){tmQFinal(b.dataset.tmqfin);return}
  if(b=g("[data-tmqpdfx]")){tmQPdfEach(b.dataset.tmqpdfx,b);return}
  if(b=g("[data-tmqpick]")){const [id,k]=b.dataset.tmqpick.split("|");tmQPick(id,k,b);return}
  if(b=g("[data-tmqhelp]")){tmQHelp();return}
  if(b=g("[data-tmqdisc]")){const [id,v]=b.dataset.tmqdisc.split("|");const q=TM.q[id];if(q){const upd=v==="1"?{discOk:1,discBy:"owner",discAt:Date.now()}:{discOk:-1,status:"saved",finalWhy:"Discount approve nahi hua – discount kam karke quotation edit karo"};TM.rdb.ref(`lkt/qreq/${q.uid}/${id}`).update(upd).then(()=>{Object.assign(TM.q[id],upd);tmRender();toast(v==="1"?"✓ Discount approved":"Returned to executive")}).catch(e=>toast("Could not save",true))}return}
  if(b=g("[data-tmqpdf]")){tmQPdf(b.dataset.tmqpdf,b);return}
  if(b=g("[data-tmqwa]")){tmQWa(b.dataset.tmqwa);return}
  if(b=g("[data-tmxnew]")){tmXOpen(null);return}
  if(b=g("[data-tmpay]")){tmPayForm(b.dataset.tmpay);return}
  if(b=g("[data-tmnop]")){tmNoPay(b.dataset.tmnop);return}
  if(b=g("[data-tmsub]")){tmSubForm();return}
  if(b=g("[data-tmrcpt]")){const x=TM.pay[b.dataset.tmrcpt];const j=x&&jobs.get(x.jobId);if(j)tmSendReceipt(j,x);return}
  if(TM.xEdit){const X=TM.xEdit;
    if(g("[data-tmxcancel]")){TM.xEdit=null;tmRender();return}
    if(b=g("[data-tmxc]")){X.cat=b.dataset.tmxc;tmXForm();return}
    if(b=g("[data-tmxp]")){X.paid=b.dataset.tmxp;tmXForm();return}
    if(b=g("[data-tmxsave]")){tmXSave(b);return}return}
  if(!TM.qEdit)return;const d=TM.qEdit.d;
  if(g("[data-tmqcancel]")){TM.qEdit=null;tmRender();return}
  if(g("[data-tmqadd]")){d.rows.push(tmQRow(d));tmQForm();return}
  if(b=g("[data-tmfd]")){const x=(TM.fl||[])[+b.dataset.tmfd];if(x)tmFindTake(x);return}
  if(b=g("[data-tmqx]")){d.rows.splice(+b.dataset.tmqx,1);tmQForm();tmQRecalc();return}
  if(b=g("[data-tmqcp]")){const i=+b.dataset.tmqcp,r=JSON.parse(JSON.stringify(d.rows[i]));d.rows.push(r);tmQForm();tmQRecalc();toast(`Piece ${d.rows.length} jud gaya, size aur jagah dekh lo`);return}
  if(b=g("[data-tmqnt]")){const r=d.rows[+b.dataset.tmqnt];r.nt=r.nt||"";r._nt=1;tmQForm();const e=main.querySelector(`[data-tmr="${b.dataset.tmqnt}|nt"]`);if(e)e.focus();return}
  if(b=g("[data-tmwho]")){const [f,n]=b.dataset.tmwho.split("|");if(n==="__O"){d["_o_"+f]=1;d[f]="";tmQForm();const e=main.querySelector(`[data-tmq="${f}"]`);if(e)e.focus();return}delete d["_o_"+f];const was=d.mBy;d[f]=n;if(f==="exec")d.execPhone=tmPhOf(n);else if(TM.kind==="owner"&&(!d.exec||key(d.exec)===key(was))){d.exec=n;d.execPhone=tmPhOf(n)}tmQForm();return}
  if(b=g("[data-tmdm]")){const D=tmDisc(d);d.discM=b.dataset.tmdm;d.discV=!D.off?"":d.discM==="pc"?String(Math.round(D.pct*100)/100):d.discM==="fa"?plain(rcCalc(d).grand).replace(/\.00$/,""):plain(D.off).replace(/\.00$/,"");tmQForm();tmQRecalc();const e=main.querySelector("[data-tmdv]");if(e)e.focus();return}
  if(b=g("[data-tmadv]")){if(b.dataset.tmadv==="chq")d.chq=!d.chq;else{d.chq=false;d.advPct=+b.dataset.tmadv}tmQForm();return}
  if(b=g("[data-tmgst]")){d.gstPct=+b.dataset.tmgst;tmQForm();tmQRecalc();return}
  if(b=g("[data-tmdue]")){d.iDate=d.iDate===b.dataset.tmdue?"":b.dataset.tmdue;tmQForm();return}
  if(b=g("[data-tmbank]")){d.bank=b.dataset.tmbank;tmQForm();return}
  if(b=g("[data-tmxt]")){const n=b.dataset.tmxt,L=Array.isArray(d.extras)?d.extras:[];d.extras=L.some(x=>key(x)===key(n))?L.filter(x=>key(x)!==key(n)):[...L,n];tmQForm();return}
  if(b=g("[data-tmunit]")){d._unit=b.dataset.tmunit;tmQForm();tmQRecalc();return}
  if(b=g("[data-tmcmp]")){const k=b.dataset.tmcmp;const c=new Set(Array.isArray(d.cmp)?d.cmp:[]);if(c.has(k))c.delete(k);else c.add(k);const L=SV_MK.map(m=>m.k).filter(x=>c.has(x));if(L.length){d.cmp=L;d.cmpR={...(d.cmpR||{})};L.forEach(x=>{if(d.cmpR[x]==null)d.cmpR[x]=String(svMeshRate(x))})}else{delete d.cmp;delete d.cmpR}tmQForm();tmQRecalc();return}
  if(g("[data-tmqacc]")){d.rows.push({acc:1,d:"",u:"RFT",q:"1",r:"",col:"",loc:"",w:"",h:""});tmQForm();return}
  if(b=g("[data-tmch]")){const [k,v]=b.dataset.tmch.split("|");if(v==="free"){d[k]="FREE";if(k==="inst")d._instRule=false}else{d._instRule=true;d.inst=String(rcInstWorth(d)/100)}tmQForm();tmQRecalc();return}
  if(b=g("[data-tminst]")){d.inst=b.dataset.tminst==="free"?"FREE":String(rcInstWorth(d)/100);tmQForm();return}
  if(b=g("[data-tmmode]")){d.vMode=b.dataset.tmmode;tmQForm();return}
  if(b=g("[data-tmqsave]")){tmQSave(b);return}});
main.addEventListener("input",e=>{const t=e.target;if(t.dataset.tmsearch!=null){TM.search=t.value;const p=t.selectionStart;tmRender();const n=main.querySelector("[data-tmsearch]");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(_){}}return}
  if(TM.xEdit&&t.dataset.tmx){TM.xEdit[t.dataset.tmx]=t.value;return}
  if(!TM.qEdit)return;const d=TM.qEdit.d;
  if(t.dataset.tmdv){d.discV=t.value;tmQRecalc();return}
  if(t.dataset.tmstorm){d.storm=t.checked;return}
  if(t.dataset.tmq){const k=t.dataset.tmq;d[k]=t.value;if(k==="inst")d._instRule=false;if(["inst","trans","sil"].includes(k)){if(!String(t.value).trim())d[k]="FREE";const c=t.closest(".row"),f=c&&c.querySelector("[data-tmch]");if(f)f.setAttribute("aria-pressed",String(d[k]==="FREE"))}if(["visit","inst","trans","sil"].includes(k))tmQRecalc();if(k==="phone"||k==="customer"){d._fd=0;tmFindShow(k==="customer"&&tmPh(d.phone).length===10?d.phone:t.value)}return}
  if(t.dataset.tmr&&/\|locsel$/.test(t.dataset.tmr)){const r=d.rows[+t.dataset.tmr.split("|")[0]];if(!r)return;if(t.value==="__O"){r._locO=1;r.loc=""}else{r._locO=0;r.loc=t.value}tmQForm();if(r._locO){const n=main.querySelector(`[data-tmr="${t.dataset.tmr.split("|")[0]}|loc"]`);if(n)n.focus()}return}
  if(t.dataset.tmcr){d.cmpR={...(d.cmpR||{}),[t.dataset.tmcr]:t.value};tmQRecalc();return}
  if(t.dataset.tmr){const [i,f]=t.dataset.tmr.split("|");if(/^(prod|mt|op|p4s|p4m|flsel|accsel|c[PMFN]sel)$/.test(f)){const r=d.rows[+i];if(r&&tmRowSet(r,f,t.value,d)){tmQForm();tmQRecalc()}return}if(/^c[PMFN]$/.test(f)){const r=d.rows[+i];if(r){r[f]=String(t.value).toUpperCase();if(f==="cN")r.var=/FROST/.test(r.cN)?"FROSTED":"";r.col=svColCompose(r)}return}}
  if(t.dataset.tmr&&/\|u$/.test(t.dataset.tmr)){const r=d.rows[+t.dataset.tmr.split("|")[0]];if(r){r.u=t.value;tmQForm();tmQRecalc()}return}
  if(t.dataset.tmr){const [i,f]=t.dataset.tmr.split("|");const r=d.rows[+i];if(!r)return;if(f==="uw")r._uw=t.value;else if(f==="uh")r._uh=t.value;else r[f]=t.value;tmQRecalc()}});
main.addEventListener("toggle",e=>{const k=e.target.dataset&&e.target.dataset.tmfold;if(k)TM.fold[k]=e.target.open},true);
main.addEventListener("change",async e=>{const t=e.target;
  if(TM.xEdit&&t.dataset.tmxph){const f=t.files&&t.files[0];if(!f)return;try{TM.xEdit.ph[t.dataset.tmxph]=await tmShrink(f);tmXForm()}catch(_){toast("Could not read the photo",true)}return}
  if(TM.xEdit&&t.dataset.tmx){TM.xEdit[t.dataset.tmx]=t.value;return}
  if(!TM.qEdit)return;const d=TM.qEdit.d;
  if(t.dataset.tmq==="band"){const ob=d.band;d.band=t.value;const br=TM_BANDS.find(b=>b[0]===t.value);const ok=svMeshOf(ob),nk=svMeshOf(t.value),bk=svKind({d:String(t.value).split("  -")[0]});
    /* series = main product: its rows follow the new series; other products in a mixed quotation keep their own product and rate */
    d.rows.forEach((r,i)=>{if(r.acc)return;const rk=svRowMesh(r,ob);if(nk&&svSwapable(r)&&(!rk||rk===ok)){Object.assign(r,svApplyOpt({type:"x",rows:[r],band:""},nk).rows[0])}else if(!nk&&br&&svKind(r)===bk&&!(bk==="door"||bk==="window"))r.r=String(br[1])});tmQForm();tmQRecalc();return}
  if(t.dataset.tmr){const [i,f]=t.dataset.tmr.split("|");if(/^(prod|mt|op|p4s|p4m|flsel|accsel|c[PMFN]sel)$/.test(f)){const r=d.rows[+i];if(r&&tmRowSet(r,f,t.value,d)){tmQForm();tmQRecalc()}return}if(/^c[PMFN]$/.test(f)){const r=d.rows[+i];if(r){r[f]=String(t.value).toUpperCase();if(f==="cN")r.var=/FROST/.test(r.cN)?"FROSTED":"";r.col=svColCompose(r)}return}}
  if(t.dataset.tmr){const [i,f]=t.dataset.tmr.split("|");const r=d.rows[+i];if(r){if(f==="uw")r._uw=t.value;else if(f==="uh")r._uh=t.value;else r[f]=t.value;tmQRecalc()}}});
/* ---------- start ---------- */
(async()=>{const u=await LK_AUTH;main.innerHTML=`<div class="card"><div class="sub">Loading…</div></div>`;
  if(!u||u.isAnonymous){main.innerHTML=`<div class="card"><h3>Please sign in</h3><p class="sub">Open this page from the SV Screens app after signing in.</p><a class="btn" href="../">Open SV Screens app</a></div>`;return}
  TM.u=u;myId=u.uid;const isOwn=(u.email||"").toLowerCase()==="006sagarsingh@gmail.com"&&u.emailVerified;
  try{if(isOwn){TM.kind="owner";TM.name="Sagar Singh";TM.slug="owner"}else{const p=(await TM.rdb.ref("users/"+u.uid).get()).val();TM.prof=p;
      if(!p||p.status!=="active"||!p.slug){main.innerHTML=`<div class="card"><h3>Waiting for approval</h3><p class="sub">The owner has not approved your account yet.</p><a class="btn" href="../">Back to app</a></div>`;return}
      TM.slug=p.slug;TM.name=p.name||p.slug;TM.phone=p.mob?fmtPhone(p.mob):"";
      let r=null;try{r=(await TM.rdb.ref("config/app/roster/"+p.slug).get()).val()}catch(_){}
      if(r&&r.name)TM.name=r.name;TM.kind=(r&&r.kind)||(p.role==="install"?"install":p.role==="factory"?"factory":"sales")}}
  catch(e){main.innerHTML=`<div class="card"><h3>Could not load</h3><p class="sub">${esc(e&&e.code||e)}</p><a class="btn" href="">Retry</a></div>`;return}
  if(TM.kind==="factory"){main.innerHTML=`<div class="card"><h3>Not available</h3><p class="sub">These tools are for the installation and sales teams.</p><a class="btn" href="../">Back to app</a></div>`;return}
  {const full=String((TM.prof&&TM.prof.name)||TM.name).toUpperCase();const f1=key(full.replace(/^TEAM\s+/,"")).split(" ")[0];TM.mb=MB_DEFAULT.find(n=>key(n).split(" ")[0]===f1)||full}
  try{TM.pref=JSON.parse(sessionStorage.getItem("svs-tpref")||"null")}catch(_){}
  const want=(location.hash.match(/#(wc|q|exp|pay)/)||[])[1]||(TM.pref&&TM.pref.mode);TM.tab=want==="q"&&tmCanQ()?"q":want==="wc"&&tmCanWc()?"wc":want==="exp"?"exp":want==="pay"?"pay":tmCanWc()?"wc":"q";
  tmSubscribe();tmRender();if(tmCanQ())tmLoadPeople();
  if(TM.pref&&TM.pref.mode==="q"&&tmCanQ())tmQOpen("",TM.pref);
  if(TM.pref&&TM.pref.mode==="pay"){const go=()=>{if(!TM.ready.jobs)return setTimeout(go,300);const m=[...jobs.values()].filter(j=>tmPh(j.phone)&&tmPh(j.phone)===tmPh(TM.pref.mob));if(m.length===1)tmPayForm(m[0].id);else{TM.search=m.length?tmPh(TM.pref.mob):"";tmRender();if(!m.length)toast("No direct SV Screens order for this customer – call the office",true)}try{sessionStorage.removeItem("svs-tpref")}catch(_){}};go()}
  if(TM.pref&&TM.pref.mode==="exp"){const go=()=>{if(!TM.ready.jobs)return setTimeout(go,300);tmXOpen(TM.pref)};go()}
  if(TM.pref&&TM.pref.mode==="wc"&&tmCanWc()){const tryOpen=()=>{if(!TM.ready.jobs||!TM.ready.rc)return setTimeout(tryOpen,300);const m=[...jobs.values()].filter(j=>tmPh(j.phone)&&tmPh(j.phone)===tmPh(TM.pref.mob));if(m.length===1){TM.prefDone=true;openWarranty(m[0].id)}else{TM.search=m.length?tmPh(TM.pref.mob):"";tmRender()}try{sessionStorage.removeItem("svs-tpref")}catch(_){}};tryOpen()}
})();

/* ===== 📷 Screenshot / photo → quotation sizes (free OCR on the phone, nothing leaves the app except the OCR model download) ===== */
let tmTess=null;function tmLoadTess(){if(window.Tesseract)return Promise.resolve();if(tmTess)return tmTess;tmTess=new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";s.onload=ok;s.onerror=()=>{tmTess=null;no(new Error("net"))};document.head.appendChild(s)});return tmTess}
function tmOcrParse(t){const T=String(t||"").replace(/[×✕✖]/g,"x").replace(/\r/g,"");const out=[];let unit="";const U={cm:0,in:0,ft:0,mm:0};
  const re=/(\d{1,4}(?:[.,]\d{1,2})?)\s*(cm|mm|inch|inches|in|"|''|ft|feet|foot|')?\s*(?:x|\*|by|X)\s*(\d{1,4}(?:[.,]\d{1,2})?)\s*(cm|mm|inch|inches|in|"|''|ft|feet|foot|')?/gi;
  for(const line of T.split(/\n/)){let m;re.lastIndex=0;while((m=re.exec(line))){const a=Number(m[1].replace(",",".")),b=Number(m[3].replace(",","."));if(!(a>0&&b>0))continue;const uu=(m[2]||m[4]||"").toLowerCase();
      const k=/^(cm)$/.test(uu)?"cm":/^mm$/.test(uu)?"mm":/^(ft|feet|foot|')$/.test(uu)?"ft":/^(inch|inches|in|"|'')$/.test(uu)?"in":"";if(k)U[k]++;
      const loc=line.slice(0,m.index).replace(/[^A-Za-z ]/g," ").replace(/\s+/g," ").trim().split(" ").slice(-3).join(" ");const q=(line.slice(m.index+m[0].length).match(/(\d{1,2})\s*(?:pcs?|nos?|pieces?|qty)\b/i)||line.slice(m.index+m[0].length).match(/^\s*[-=:(]*\s*(\d{1,2})\s*\)?\s*$/)||[])[1];
      out.push({w:a,h:b,loc:loc.toUpperCase(),q:q||"1"})}}
  unit=Object.entries(U).sort((x,y)=>y[1]-x[1])[0];unit=unit&&unit[1]?unit[0]:"";
  if(!unit&&out.length){const mx=Math.max(...out.map(r=>Math.max(r.w,r.h)));unit=mx>400?"mm":mx>130?"cm":mx<=12?"ft":"in"}
  const ph=(T.replace(/[\s-]/g,"").match(/(?:\+?91)?([6-9]\d{9})/)||[])[1]||"";return {rows:out.slice(0,30),unit,phone:ph}}
document.addEventListener("change",async ev=>{const t=ev.target;if(!t||t.id!=="tmOcr"||!t.files||!t.files[0]||!TM.qEdit)return;const msg=document.getElementById("tmOcrMsg");const say=h=>{if(msg)msg.innerHTML=h};
  say("⏳ Photo padh raha hoon… (pehli baar 10-20 sec)");try{await tmLoadTess();const r=await Tesseract.recognize(t.files[0],"eng");const P=tmOcrParse(r&&r.data&&r.data.text);
    if(!P.rows.length){say("Is photo me size nahi mila (jaise 84 x 36). Saaf photo daalo ya haath se bharo.");return}
    const d=TM.qEdit.d;if(P.unit&&TM_UNITS.some(x=>x[0]===P.unit))d._unit=P.unit;if(P.phone&&!d.phone)d.phone=P.phone;
    d.rows=d.rows.filter(r=>r._uw||r._uh);for(const x of P.rows){const r=tmQRow(d);r._uw=String(x.w);r._uh=String(x.h);r.loc=x.loc;r.q=x.q;d.rows.push(r)}
    tmQRecalc();tmQForm();const m2=document.getElementById("tmOcrMsg");if(m2)m2.innerHTML=`✓ ${P.rows.length} size mile (${esc(P.unit||"")})${P.phone?" · mobile "+esc(P.phone):""} · <b>ek baar check karke save karo</b>`}
  catch(e){say("Photo nahi padh paya – internet check karo ya haath se bharo.")}finally{t.value=""}});
