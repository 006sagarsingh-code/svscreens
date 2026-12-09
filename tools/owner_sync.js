/* LKT-SYNC START (inserted by tools/build_team.py – do not edit by hand) */
/* Owner side of the team tools. Runs only in the owner's Lekha.
   Mirror OUT (team can read):  lkt/jobs (direct SV Screens orders only, no ledger) · lkt/receipts (item rows of those) · lkt/config/warranty
   Team IN:  lkt/wc/<job>          warranty record → lk/jobs/<job>.wc (automatic)
             lkt/qreq/<uid>/<id>   quotation (numbered by the team from lkt/qseq) → lk/receipts/tq_<id> (automatic, as a normal quotation)
                                    "final" = customer confirmed → owner approves → Lekha's own Order-final (openConvert)
                                    visit charge paid → owner approves → Lekha's own visit entry (visitFromQuote)
             lkt/exp/<uid>/<id>    site kharcha → owner approves → Lekha's own Kharcha voucher (openVoucher)
             lkt/pay/<uid>/<id>    payment collected on site (cash stays with the team member as a Lekha holder; bank/UPI to Sagar or Vikas)
                                    → owner approves → Lekha's own "Payment mili" (billPick) · "not paid" → Lekha follow-up (saveFu), automatic
             lkt/csub/<uid>/<id>   cash handed over to Sagar / Vikas → owner approves → Lekha's own transfer entry */
const LKT={rdb:null,last:{},timer:null,qreq:{},exp:{},pay:{},sub:{},on:false,qnext:0};
const LKT_DEALER=/AEROVA|NEXORA|LIVING/i;
function lktEnc(d){return {j:JSON.stringify(d),t:Date.now()}}
function lktDec(v){if(v&&typeof v.j==="string"){try{return JSON.parse(v.j)}catch(_){return null}}return v||null}
function lktIsDirect(j){if(!j||j.kind!=="order")return false;if(j.status==="cancelled"||j.status==="removed"||j.removed)return false;
  if(j.source==="Dealer")return false;if(LKT_DEALER.test(String(j.dealer||"")+" "+String(j.account||"")))return false;
  if(j.account&&!/DIRECT|SV SCREENS/i.test(j.account))return false;return true}
function lktWindow(j){const t=today();if(j.status==="done")return String(j.doneAt||"")>=addDay(t,-60);return String(j.dueDate||"")>=addDay(t,-30)}
function lktTeamName(j){try{return typeof j.team==="number"&&icCfg.teams[j.team]?icCfg.teams[j.team].name:""}catch(_){return ""}}
function lktBuild(){const J={},ids=new Set();
  for(const j of jobs.values()){if(!lktIsDirect(j)||!lktWindow(j))continue;ids.add(j.id);
    const mo=jobMoney(j);const modes=[...new Set([...entries.values()].filter(e=>e.status==="active"&&e.jobId===j.id&&e.type==="receipt").flatMap(e=>e.splits&&e.splits.length>1?e.splits.map(p=>p.mode):[e.mode]).filter(Boolean))].map(m=>m==="Bank"?"BANK TRANSFER":String(m).toUpperCase());
    J[j.id]={kind:"order",status:j.status,customer:j.customer||"",phone:j.phone||"",address:j.address||"",product:j.product||"",details:j.details||"",
      items:(j.items||[]).map(x=>({desc:x.desc||"",size:x.size||"",qty:x.qty||0,area:x.area||0})),dueDate:j.dueDate||"",dueTime:j.dueTime||"",doneAt:j.doneAt||"",orderDate:j.orderDate||"",createdAt:j.createdAt||"",
      source:j.source||"Direct",account:j.account||"",team:typeof j.team==="number"?j.team:null,_tn:lktTeamName(j),installers:j.installers||[],ordNo:j.ordNo||ordNoOf(j.id)||0,ordFy:jobFy(j),bill:billNo(j.id),quoteNo:j.quoteNo||"",wc:j.wc||null,
      _m:{got:mo.got||0,due:Math.max(mo.due||0,0),modes}}}
  const R={};for(const r of rcRecs.values()){const jid=r.jobId||r.convertedJobId;if(!jid||!ids.has(jid))continue;
    R[r.id]={type:r.type,jobId:r.jobId||"",convertedJobId:r.convertedJobId||"",voided:!!r.voided,os:r.os||0,fyL:r.fyL||"",no:String(r.no||""),date:r.date||"",band:r.band||"",
      rows:(r.rows||[]).map(x=>({d:x.d||"",loc:x.loc||"",col:x.col||"",w:x.w||"",h:x.h||"",q:x.q||"1"})),totals:{area:(r.totals&&r.totals.area)||0}}}
  return {J,R}}
function lktOwnNext(){let n=rcCfg.next||1587;for(const r of rcRecs.values())if(!r.os&&Number(r.no)>=n)n=Number(r.no)+1;return n}
async function lktPush(){if(!LKT.rdb||!jobsReady)return;await lktApplyWc();await lktImportQ();await lktNotPaid();
  const {J,R}=lktBuild();const up={};
  const put=(path,obj)=>{const s=JSON.stringify(obj);if(LKT.last[path]===s)return;LKT.last[path]=s;up[path]=obj};
  const enc=o=>{const x={};for(const k in o)x[k]=lktEnc(o[k]);return x};
  put("jobs",enc(J));put("receipts",enc(R));put("config/warranty",lktEnc(wcCfg));
  for(const p in up){try{await LKT.rdb.ref("lkt/"+p).set(Object.keys(up[p]).length?up[p]:null)}catch(e){delete LKT.last[p];console.warn("lkt push",p,e&&e.code)}}
  /* shared quotation number line: team takes numbers from lkt/qseq, never below the owner's own next number */
  const fl=lktOwnNext();if(LKT.lastFloor!==fl){try{await LKT.rdb.ref("lkt/qseq").transaction(v=>{v=v||{};v.floor=Math.max(fl,Number(v.floor)||0);return v});LKT.lastFloor=fl}catch(e){console.warn("lkt qseq",e&&e.code)}}}
function lktSchedule(){clearTimeout(LKT.timer);LKT.timer=setTimeout(lktPush,3000)}
let lktWcBusy=false;
async function lktApplyWc(snap){if(snap)LKT.wcRaw=snap.val()||{};if(!jobsReady||lktWcBusy||!LKT.wcRaw)return;lktWcBusy=true;try{const v=LKT.wcRaw;for(const id in v){const wc=lktDec(v[id]);const j=jobs.get(id);if(!wc||!j)continue;
    if(JSON.stringify(j.wc||{})!==JSON.stringify(wc)){const ok=await jobUpdate(id,{wc},{t:"Warranty certificate – team "+(wc.byName||""),by:wc.byName||"team"});if(!ok)continue}
    try{await LKT.rdb.ref("lkt/wc/"+id).remove()}catch(_){}}}finally{lktWcBusy=false}}
/* ---- team quotations → Lekha receipts (automatic) ---- */
function lktQList(){const L=[];for(const uid in LKT.qreq)for(const id in LKT.qreq[uid]){const q=LKT.qreq[uid][id];if(q&&q.d)L.push({uid,id,...q})}return L}
let lktQBusy=false;
async function lktImportQ(){if(!db||lktQBusy)return;lktQBusy=true;try{for(const q of lktQList()){if(!q.n)continue;const rid="tq_"+q.id;const ex=rcRecs.get(rid);
      if(ex&&ex.status==="converted"){if(q.status!=="approved")try{await LKT.rdb.ref(`lkt/qreq/${q.uid}/${q.id}`).update({status:"approved",rid,ordJob:ex.convertedJobId||"",dAt:Date.now()})}catch(_){}continue}
      const d={...q.d};delete d.id;const C=rcCalc(d);const fin=q.status==="final"?q.final:null;
      const doc={...(ex||{}),...d,type:"quote",no:String(q.n),os:0,teamQ:{uid:q.uid,id:q.id,by:q.byName||""},byId:q.uid,totals:{goods:C.goods,grand:C.grand,recv:C.recv,due:C.due,area:C.area},createdAt:(ex&&ex.createdAt)||new Date(q.at0||q.at||Date.now()).toISOString()};
      if(fin){doc.recv=fin.chq?"":String(fin.adv||"");doc.modes=Number(fin.adv)>0?[fin.mode==="cash"?"Cash":(fin.bmode||"UPI")]:[];doc.recvH=fin.mode==="cash"?lktTitle(q.byName):(fin.to||"");doc.chq=!!fin.chq;if(fin.iDate)doc.iDate=fin.iDate;doc.payDate=today()}
      delete doc.id;delete doc.updatedAt;const cmp=o=>{const x={...o};delete x.id;delete x.updatedAt;return JSON.stringify(x)};if(ex&&cmp(ex)===cmp(doc))continue;
      doc.updatedAt=new Date().toISOString();
      try{await db.collection("receipts").doc(rid).set(doc);rcRecs.set(rid,{...doc,id:rid});if(!q.rid)await LKT.rdb.ref(`lkt/qreq/${q.uid}/${q.id}`).update({rid})}catch(e){console.warn("lkt import",e)}}}finally{lktQBusy=false}lktBadge()}
/* ---- night approvals: order final · visit charge · site kharcha ---- */
function lktExpList(){const L=[];for(const uid in LKT.exp)for(const id in LKT.exp[uid]){const x=LKT.exp[uid][id];if(x&&x.status==="pending")L.push({uid,id,...x})}return L.sort((a,b)=>(a.at||0)-(b.at||0))}
function lktPend(src){const L=[];for(const uid in src)for(const id in src[uid]){const x=src[uid][id];if(x&&x.status==="pending")L.push({uid,id,...x})}return L.sort((a,b)=>(a.at||0)-(b.at||0))}
function lktTodo(){const Q=lktQList().filter(q=>q.n&&q.status!=="approved");
  return {ord:Q.filter(q=>q.status==="final"),vis:Q.filter(q=>Number(q.d.visit)>0&&!q.visitOk),exp:lktExpList(),pay:lktPend(LKT.pay).filter(x=>x.kind!=="notpaid"),sub:lktPend(LKT.sub)}}
const lktN=T=>T.ord.length+T.vis.length+T.exp.length+T.pay.length+T.sub.length;
function lktTitle(n){return String(n||"").toLowerCase().replace(/^team\s+/,"").replace(/\b\w/g,c=>c.toUpperCase())}
async function lktEnsureHolder(name){const nm=lktTitle(name);if(!nm)return "";const ex=holders().find(h=>key(h)===key(nm));if(ex)return ex;
  const next={...settings,holders:[...holders(),nm]};await db.doc("config/settings").set(next);settings=next;try{setBankModes()}catch(_){}toast(`"${nm}" ab Lekha me 'paisa kiske paas' list me hai (team cash)`);return nm}
function lktBankMode(h,m){const B=bankList(h);return B.length?B[0]:(m==="UPI"?"UPI":"Bank")}
async function lktOpenPay(x){const j=jobs.get(x.jobId);if(!j)return toast("Ye order Lekha me nahi mila",true);
  const holder=x.mode==="cash"?await lktEnsureHolder(x.byName):(holders().find(h=>key(h)===key(x.to))||x.to||me());
  const d=newDraft("receipt");photo=null;dupArmed=null;draft=d;billPick(j.id);
  Object.assign(draft,{date:x.date||today(),amount:String(x.amount),mode:x.mode==="cash"?"Cash":lktBankMode(holder,x.bmode),holder,note:[`Team: ${x.byName}`,x.ref?"Ref "+x.ref:"",x.note].filter(Boolean).join(" · ").toUpperCase(),_lkpay:{uid:x.uid,id:x.id,src:"pay"}});
  renderEntryForm();toast("Check karke Save karo · payment usi order me judegi")}
async function lktOpenSub(x){const from=await lktEnsureHolder(x.byName);const to=holders().find(h=>key(h)===key(x.to))||x.to;
  const d=newDraft("transfer");photo=null;dupArmed=null;draft=d;Object.assign(draft,{date:x.date||today(),amount:String(x.amount),from:"Cash",to:"Cash",fromH:from,toH:to,note:`TEAM CASH HANDOVER · ${String(x.byName).toUpperCase()} → ${String(to).toUpperCase()}${x.note?" · "+String(x.note).toUpperCase():""}`,_lkpay:{uid:x.uid,id:x.id,src:"sub"}});
  renderEntryForm();toast("Cash handover · check karke Save karo")}
async function lktPayDone(ref,eid){try{await LKT.rdb.ref(`lkt/${ref.src==="sub"?"csub":"pay"}/${ref.uid}/${ref.id}`).update({status:"approved",eid:eid||"",dAt:Date.now()});toast("✓ Lekha me chadh gaya · team ko dikh gaya")}catch(e){console.warn("lkt pay",e)}}
let lktNpBusy=false;
async function lktNotPaid(){if(lktNpBusy||!db)return;lktNpBusy=true;try{for(const x of lktPend(LKT.pay).filter(x=>x.kind==="notpaid")){const j=jobs.get(x.jobId);if(!j)continue;const party=jobParty(j);
      const ok=await saveFu("lena",key(party),{name:party},{text:`TEAM ${String(x.byName).toUpperCase()}: PAYMENT NAHI MILI · ${String(x.reason||"").toUpperCase()}${x.note?" · "+String(x.note).toUpperCase():""}`,date:x.promise||"",amt:toPaise(x.amount)||0,phone:j.phone||""},true);
      if(ok){await jobUpdate(x.jobId,{},{t:`Payment nahi mili (${x.byName}): ${x.reason||""}${x.promise?" · vaada "+dLabel(x.promise):""}`,by:x.byName||"team"});await LKT.rdb.ref(`lkt/pay/${x.uid}/${x.id}`).update({status:"approved",dAt:Date.now()})}}}catch(e){console.warn("lkt notpaid",e)}finally{lktNpBusy=false}}
function lktBadge(){let b=document.getElementById("lktBar");const T=lktTodo();const n=lktN(T);if(!n){if(b)b.remove();return}
  if(!b){b=document.createElement("button");b.id="lktBar";b.type="button";b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:40;background:#0e0d0b;color:#e8cf8a;border:1.5px solid #c9a227;font:800 14px -apple-system,Segoe UI,sans-serif;padding:11px 18px;border-radius:999px;box-shadow:0 10px 28px rgba(0,0,0,.35);cursor:pointer;max-width:92vw";b.onclick=lktOpenList;document.body.appendChild(b)}
  b.textContent=`✅ Team approvals: ${[T.ord.length?T.ord.length+" order":"",T.vis.length?T.vis.length+" visit charge":"",T.exp.length?T.exp.length+" kharcha":"",T.pay.length?T.pay.length+" payment":"",T.sub.length?T.sub.length+" cash handover":""].filter(Boolean).join(" · ")}`}
async function lktPhotos(id,root){try{const v=(await LKT.rdb.ref(`lkt/${root||"expPhoto"}/`+id).get()).val()||{};return Object.values(v).filter(x=>typeof x==="string")}catch(_){return []}}
function lktOpenList(){const T=lktTodo();if(!lktN(T)){toast("Koi approval baaki nahi");return}
  const qRow=(q,kind)=>{const r=rcRecs.get("tq_"+q.id);const C=rcCalc(r||q.d);const f=q.final||{};return `<div class="pdrow" style="padding:10px 0;border-top:1px solid var(--line)"><span class="pdn"><b>${esc(q.d.customer||"")}</b><span class="sub">${esc(q.byName||"")} · Quotation ${esc(q.no||"")} · ${fmt(C.grand)}<br>${kind==="ord"?`Advance <b>${f.chq?"cancelled cheque":fmt(toPaise(f.adv)||0)}</b>${Number(f.adv)>0?" · "+(f.mode==="cash"?"Cash · "+esc(lktTitle(q.byName))+" ke paas":esc(f.bmode||"UPI")+" → "+esc(f.to||"")):""}${f.iDate?" · install "+esc(dLabel(f.iDate)):""}${f.note?" · "+esc(f.note):""}`:`Visit charge <b>${fmt(toPaise(q.d.visit)||0)}</b> · ${esc(q.d.vMode||"Cash")}`}</span></span>
    <span class="row" style="gap:6px">${r?`<button type="button" class="btn sm" data-lka="${kind}|${q.uid}|${q.id}">${kind==="ord"?"Order final karo":"Approve"}</button>`:`<span class="sub">sync ho raha hai…</span>`}<button type="button" class="btn sm ghost" data-lkr="${kind}|${q.uid}|${q.id}">Reject</button></span></div>`};
  const eRow=x=>`<div class="pdrow" style="padding:10px 0;border-top:1px solid var(--line)"><span class="pdn"><b>${fmt(toPaise(x.amount)||0)} · ${esc(x.cat)}</b><span class="sub">${esc(x.byName||"")} · ${esc(dLabel(x.date||today()))} · ${esc(x.site&&x.site.name||"General")}${x.site&&x.site.bill?" ("+esc(x.site.bill)+")":""}${x.note?"<br>"+esc(x.note):""}<br>${x.paid==="own"?"Apni jeb se diya – wapas dena hai":"Company cash se"}</span><span class="lkph" data-lkph="${x.id}"></span></span>
    <span class="row" style="gap:6px"><button type="button" class="btn sm" data-lka="exp|${x.uid}|${x.id}">Voucher banao</button><button type="button" class="btn sm ghost" data-lkr="exp|${x.uid}|${x.id}">Reject</button></span></div>`;
  const pRow=x=>`<div class="pdrow" style="padding:10px 0;border-top:1px solid var(--line)"><span class="pdn"><b>${fmt(toPaise(x.amount)||0)} · ${esc(x.customer||"")}</b><span class="sub">${esc(x.bill||"")} · ${esc(x.byName||"")} · ${esc(dLabel(x.date||today()))}<br>${x.mode==="cash"?`<b>Cash · ${esc(lktTitle(x.byName))} ke paas</b> (jab tak jama na kare)`:`<b>${esc(x.bmode||"UPI")} → ${esc(x.to||"")}</b>${x.ref?" · Ref "+esc(x.ref):""}`}${x.note?" · "+esc(x.note):""}</span><span class="lkph" data-lkph="p_${x.id}"></span></span>
    <span class="row" style="gap:6px"><button type="button" class="btn sm" data-lka="pay|${x.uid}|${x.id}">Payment mili · Save</button><button type="button" class="btn sm ghost" data-lkr="pay|${x.uid}|${x.id}">Reject</button></span></div>`;
  const sRow=x=>`<div class="pdrow" style="padding:10px 0;border-top:1px solid var(--line)"><span class="pdn"><b>${fmt(toPaise(x.amount)||0)} cash · ${esc(lktTitle(x.byName))} → ${esc(x.to||"")}</b><span class="sub">${esc(dLabel(x.date||today()))}${x.note?" · "+esc(x.note):""}</span></span>
    <span class="row" style="gap:6px"><button type="button" class="btn sm" data-lka="sub|${x.uid}|${x.id}">Cash mil gaya · Save</button><button type="button" class="btn sm ghost" data-lkr="sub|${x.uid}|${x.id}">Nahi mila</button></span></div>`;
  openSheet({title:"✅ Team approvals",body:`${T.ord.length?`<h3 style="margin:0">📦 Order final (${T.ord.length})</h3><p class="sub" style="margin:2px 0 4px">Lekha ka apna "Order final" khulega · check karke save karo · sale aur advance wahin se judenge.</p>${T.ord.map(q=>qRow(q,"ord")).join("")}`:""}
    ${T.vis.length?`<h3 style="margin:14px 0 0">🧭 Visit charge (${T.vis.length})</h3>${T.vis.map(q=>qRow(q,"vis")).join("")}`:""}
    ${T.pay.length?`<h3 style="margin:14px 0 0">💰 Payment mili (${T.pay.length})</h3><p class="sub" style="margin:2px 0 4px">Lekha ka "Payment mili" usi order par khulega · Save karte hi hisaab, khata aur order ka baaki sab update.</p>${T.pay.map(pRow).join("")}`:""}
    ${T.sub.length?`<h3 style="margin:14px 0 0">🤝 Cash jama (${T.sub.length})</h3>${T.sub.map(sRow).join("")}`:""}
    ${T.exp.length?`<h3 style="margin:14px 0 0">🧾 Site kharcha (${T.exp.length})</h3><p class="sub" style="margin:2px 0 4px">Lekha ka Kharcha voucher khulega, site tag hogi · Save karte hi voucher number lagega.</p>${T.exp.map(eRow).join("")}`:""}`,
    onMount(r){r.querySelectorAll("[data-lkph]").forEach(async el=>{const P=await lktPhotos(el.dataset.lkph.replace(/^p_/,""),el.dataset.lkph.startsWith("p_")?"payPhoto":"expPhoto");el.innerHTML=P.map(s=>`<a href="${s}" target="_blank" rel="noopener"><img src="${s}" alt="Photo" style="width:64px;height:64px;object-fit:cover;border-radius:10px;margin:6px 6px 0 0;border:1px solid var(--line)"></a>`).join("")});
      r.querySelectorAll("[data-lka]").forEach(b=>b.onclick=async()=>{const [k,uid,id]=b.dataset.lka.split("|");
        if(k==="ord"){const q=LKT.qreq[uid]&&LKT.qreq[uid][id];if(q&&q.final&&q.final.mode==="cash")await lktEnsureHolder(q.byName);openConvert("tq_"+id);return}
        if(k==="pay"){const x=LKT.pay[uid]&&LKT.pay[uid][id];if(x)lktOpenPay({uid,id,...x});return}
        if(k==="sub"){const x=LKT.sub[uid]&&LKT.sub[uid][id];if(x)lktOpenSub({uid,id,...x});return}
        if(k==="vis"){b.disabled=true;try{await visitFromQuote({...rcRecs.get("tq_"+id),id:"tq_"+id});await LKT.rdb.ref(`lkt/qreq/${uid}/${id}`).update({visitOk:Date.now()});toast("✓ Visit charge hisaab me");lktOpenList()}catch(e){b.disabled=false;toast("Save nahi hua: "+(e&&e.code||e),true)}return}
        const x=LKT.exp[uid]&&LKT.exp[uid][id];if(!x)return;const cat=VC_CATS.includes(x.cat)?x.cat:"Other kharcha";const jid=x.site&&x.site.jobId&&jobs.get(x.site.jobId)?x.site.jobId:"";
        openVoucher({date:x.date||today(),cat,amount:String(x.amount||""),detail:String(x.detail||x.cat||"").toUpperCase(),payee:String(x.byName||"").toUpperCase(),tags:new Set(jid?[jid]:[]),note:[x.site&&!jid?x.site.name:"",x.note,x.paid==="own"?"APNI JEB SE":""].filter(Boolean).join(" · "),_lkexp:{uid,id}})});
      r.querySelectorAll("[data-lkr]").forEach(b=>b.onclick=()=>{const [k,uid,id]=b.dataset.lkr.split("|");
        openSheet({title:"Reject",body:fld("Wajah (team ko dikhegi)",`<input id="lkqWhy" placeholder="jaise: bill photo saaf nahi">`,"full"),foot:`<button class="btn" type="button" id="lkqGo">Reject</button>`,onMount(r2){r2.querySelector("#lkqGo").onclick=async()=>{const why=r2.querySelector("#lkqWhy").value.trim()||"Owner ne reject kiya";
          try{const path=k==="exp"?`lkt/exp/${uid}/${id}`:k==="pay"?`lkt/pay/${uid}/${id}`:k==="sub"?`lkt/csub/${uid}/${id}`:`lkt/qreq/${uid}/${id}`;const up=k==="exp"||k==="pay"||k==="sub"?{status:"rejected",why}:k==="vis"?{visitOk:-1,visitWhy:why}:{status:"saved",finalWhy:why,final:null};await LKT.rdb.ref(path).update({...up,dAt:Date.now()});toast("Reject ho gaya");lktOpenList()}catch(e){toast("Save nahi hua: "+(e&&e.code||e),true)}}}})})}})}
async function lktExpDone(ref,vno,eid){try{await LKT.rdb.ref(`lkt/exp/${ref.uid}/${ref.id}`).update({status:"approved",vno,eid,dAt:Date.now()});toast("✓ "+vno+" · team ko dikh gaya")}catch(e){console.warn("lkt exp",e)}}
/* ================= VIHAAN · owner's checker (free, runs inside Lekha, no outside AI) =================
   Uses Lekha's own "Munshi ki jaanch" (healthIssues) for the hisaab and adds orders, quotations, visits, team and cash checks,
   a 100-point score and data-based suggestions. Opens from the 🤖 button or lekha/#vihaan. */
const VH_OWN=/^(sagar|vikas)$/i;
function vhIssues(){const td=today(),out=[];const add=(g,sev,ic,t,s,act)=>out.push({g,sev,ic,t,s,act});
  try{for(const x of healthIssues())out.push({g:"Hisaab",sev:x.sev,ic:x.ic,t:x.t,s:x.s,act:{hlo:x.id}})}catch(e){console.warn("vh health",e)}
  try{const B=balances();for(const h of holders()){if(VH_OWN.test(h))continue;const c=B.by[h+"|Cash"]||0;if(c<=0)continue;
      const last=[...entries.values()].filter(e=>e.status==="active"&&e.type==="transfer"&&key(hOf(e,"fromH"))===key(h)).map(e=>e.date).sort().pop()||"";
      const first=[...entries.values()].filter(e=>e.status==="active"&&e.type==="receipt"&&key(hOf(e))===key(h)&&e.date>last).map(e=>e.date).sort()[0]||td;const age=-dayDiff(first);
      if(age>=2)add("Team cash",age>=4?3:2,"💵",`${h} ke paas ${fmt(c)} cash ${age} din se`,"Jama karwao · jab tak jama nahi, paisa company ke haath me nahi hai",null)}}catch(e){console.warn("vh cash",e)}
  for(const j of jobs.values()){if(j.kind!=="order"||j.removed||["cancelled","removed"].includes(j.status))continue;const mo=jobMoney(j);const nm=`${j.customer||""} (${billNo(j.id)})`;
    if(j.status==="open"&&j.dueDate&&j.dueDate<td)add("Orders",3,"⏰",`Installation date nikal gayi: ${nm}`,`${dLabel(j.dueDate)} thi · lagao ya nayi date daalo (wajah ke saath)`,{job:j.id});
    if(j.status==="open"&&j.dueDate&&dayDiff(j.dueDate)>=0&&dayDiff(j.dueDate)<=2&&matPending(j).length)add("Orders",2,"🧰",`Material ready nahi: ${nm}`,`Installation ${dLabel(j.dueDate)} · baaki: ${matPending(j).map(x=>x.n||x.name||x).slice(0,3).join(", ")}`,{job:j.id});
    if(j.status==="open"&&!mo.got&&!j.chq&&String(j.orderDate||"")<addDay(td,-1))add("Orders",2,"💸",`Advance nahi aaya: ${nm}`,"Order bina advance ke chal raha hai · confirm karo",{job:j.id});
    if(j.status==="done"&&lktIsDirect(j)&&!(j.wc&&(j.wc.no||j.wc.joinedTo))&&String(j.doneAt||"")<=addDay(td,-2)&&String(j.doneAt||"")>=addDay(td,-60))add("Orders",2,"🛡",`Warranty certificate nahi diya: ${nm}`,`Installed ${dLabel(j.doneAt)} · team app me 1 tap me ban jata hai`,{job:j.id});
    if(j.status==="done"&&mo.due>0&&String(j.doneAt||"")<=addDay(td,-7)){const pi=pInfo("lena",key(jobParty(j)))||{};if(!pi.promiseDate||pi.promiseDate<td)add("Payment",mo.due>=500000?3:2,"📞",`${fmt(mo.due)} baaki · ${nm}`,`Installation ${-dayDiff(j.doneAt)} din pehle · ${pi.promiseDate?"vaada "+dLabel(pi.promiseDate)+" nikal gaya":"follow-up date nahi"}`,{job:j.id})}}
  try{const P=pipeList();const due=P.filter(qDue);if(due.length)add("Quotations",due.length>=5?2:1,"🔥",`${due.length} quotation ka follow-up aaj`,`Total ${fmt(due.reduce((a,x)=>a+(x.totals&&x.totals.grand||0),0))} · har din ki deri se order haath se jaata hai`,{pipe:1});
    const old=P.filter(x=>qAge(x)>30);if(old.length)add("Quotations",1,"🗓",`${old.length} quotation 30 din se purani (expire)`,"Nayi date se dobara bhejo ya 'Nahi hua' me wajah ke saath band karo",{pipe:1})}catch(e){}
  try{for(const v of visits.values()){if(!v||v.deleted||v.result==="final"||v.result==="no"||v.jobId||v.quoteId)continue;if(!v.date||v.date>addDay(td,-1)||v.date<addDay(td,-30))continue;
      add("Visits",2,"🧭",`Visit hui, quotation nahi bani: ${v.customer||""}`,`${dLabel(v.date)} · ${v.exec||""} · quotation bhejo ya result likho`,{visit:v.id})}}catch(e){}
  try{const T=lktTodo();const old=[...T.ord,...T.pay,...T.sub,...T.exp].filter(x=>(x.at||0)<Date.now()-864e5);if(old.length)add("Team",2,"✅",`${old.length} team approval 1 din se pending`,"Raat ko ek baar me approve karo · cash aur hisaab tabhi milte hain",{appr:1});
    const np=T.exp.filter(x=>!x.photos&&Number(x.amount)>=500);if(np.length)add("Team",1,"🧾",`${np.length} kharcha ₹500+ bina bill photo`,np.map(x=>`${x.byName} ${fmt(toPaise(x.amount))}`).slice(0,3).join(" · "),{appr:1})}catch(e){}
  return out.sort((a,b)=>b.sev-a.sev)}
function vhScore(L){return Math.max(0,100-L.reduce((a,x)=>a+(x.sev>=3?6:x.sev===2?3:1),0))}
function vhSuggest(){const td=today(),m=td.slice(0,7),out=[];const S=(t,s)=>out.push({t,s});
  try{const Q=[...rcRecs.values()].filter(x=>x.type==="quote"&&!x.os&&!x.voided&&String(x.date||"").slice(0,7)===m);const cv=Q.filter(x=>x.status==="converted").length;
    if(Q.length>=5){const pc=Math.round(cv*100/Q.length);S(`Is mahine quotation → order: ${pc}% (${cv}/${Q.length})`,pc<30?"30% se kam hai · quotation ke 24 ghante me follow-up aur Sat/Sun visit slot offer karo":"Achha chal raha hai · isi follow-up rhythm ko rakho")}
    const by={};for(const x of Q){const k=String(x.mBy||x.exec||"?").toUpperCase();by[k]=by[k]||{n:0,c:0};by[k].n++;if(x.status==="converted")by[k].c++}
    const R=Object.entries(by).filter(([,v])=>v.n>=3).map(([k,v])=>({k,p:Math.round(v.c*100/v.n),n:v.n})).sort((a,b)=>b.p-a.p);
    if(R.length>=2)S(`Executive conversion: ${R.map(x=>`${x.k.split(" ")[0]} ${x.p}%`).join(" · ")}`,`${R[0].k.split(" ")[0]} ka tareeka baaki team ko sikhao`)}catch(e){}
  try{const V=[...visits.values()].filter(v=>v&&String(v.date||"").slice(0,7)===m);if(V.length>=5){const wq=V.filter(v=>v.quoteId||v.jobId||v.result==="final").length;const pc=Math.round(wq*100/V.length);if(pc<90)S(`Sirf ${pc}% visit par quotation bani`,"Har visit par usi din quotation bane · team app me Save karte hi number + PDF milta hai")}}catch(e){}
  try{const D=[...jobs.values()].filter(j=>j.kind==="order"&&j.status==="done"&&lktIsDirect(j)&&String(j.doneAt||"").slice(0,7)===m);if(D.length>=3){const w=D.filter(j=>j.wc&&(j.wc.no||j.wc.joinedTo)).length;const pc=Math.round(w*100/D.length);if(pc<100)S(`Warranty certificate: ${pc}% installations par`,"Certificate + Google review request se repeat aur referral orders badhte hain")}}catch(e){}
  try{const pm=addMonth(m,-1);const ex=mm=>{const o={};for(const e of active())if(e.type==="expense"&&e.month===mm&&!e.drawing)o[e.category]=(o[e.category]||0)+e.amount;return o};const a=ex(m),b=ex(pm);
    for(const c in a){if(!b[c]||a[c]<50000)continue;const up=Math.round((a[c]-b[c])*100/b[c]);if(up>=40)S(`${c} kharcha pichhle mahine se ${up}% zyada`,`${fmt(a[c])} vs ${fmt(b[c])} · site-wise voucher dekho kahan badha`)}}catch(e){}
  try{const P=pipeList();const tot=P.reduce((a,x)=>a+(x.totals&&x.totals.grand||0),0);if(tot>0)S(`${fmt(tot)} ki ${P.length} quotation abhi open`,"Inme se 20% bhi close hui to ye mahina strong banega · top 5 badi quotation ko aaj call karo")}catch(e){}
  if(!out.length)S("Abhi data kam hai","Team app se quotation, payment aur kharcha aane lagenge to Vihaan aur gehre suggestion dega");
  return out}
function vhOpen(){let L=[];try{L=vhIssues()}catch(e){console.warn(e)}const sc=vhScore(L);const G=[...new Set(L.map(x=>x.g))];
  const row=(x,i)=>`<div class="vhi s${x.sev}"><span class="vhic">${x.ic}</span><span class="vht"><b>${esc(x.t)}</b><span class="sub">${esc(x.s)}</span></span>${x.act?`<button type="button" class="btn sm" data-vha="${i}">Dekho</button>`:""}</div>`;
  openSheet({title:"🤖 Vihaan · business check",body:`<div class="vhscore"><div class="vhring" style="--p:${sc}"><b>${sc}</b><span>/100</span></div><div><b>${sc>=90?"Bahut badhiya — sab fit":sc>=70?"Theek hai, kuch cheezein dekh lo":"Dhyan do — galtiyan ho rahi hain"}</b><span class="sub">${L.length?`${L.filter(x=>x.sev>=3).length} zaroori · ${L.filter(x=>x.sev===2).length} dekh lo · ${L.filter(x=>x.sev<2).length} chhoti`:"Koi galti nahi mili"}</span></div></div>
    ${G.map(g=>`<h3 class="vhg">${esc(g)} <span class="sub">(${L.filter(x=>x.g===g).length})</span></h3>${L.map((x,i)=>x.g===g?row(x,i):"").join("")}`).join("")}
    <h3 class="vhg">💡 Vihaan ke suggestion</h3>${vhSuggest().map(x=>`<div class="vhi s0"><span class="vhic">💡</span><span class="vht"><b>${esc(x.t)}</b><span class="sub">${esc(x.s)}</span></span></div>`).join("")}
    <p class="sub" style="margin-top:12px">Vihaan har check aapke Lekha ke data se khud karta hai (koi bahar ka AI nahi, free). Har entry aur approval ke baad score apne aap update hota hai.</p>`,
    onMount(r){r.querySelectorAll("[data-vha]").forEach(b=>b.onclick=()=>{const x=L[+b.dataset.vha];const a=x&&x.act;if(!a)return;
      if(a.hlo){closeSheet();setTimeout(()=>{const t=document.createElement("button");t.dataset.hlo=a.hlo;t.hidden=true;document.body.appendChild(t);t.click();t.remove()},50);return}
      if(a.appr){lktOpenList();return}
      if(a.pipe){closeSheet();setTimeout(()=>{try{openPipeline()}catch(_){}},50);return}
      if(a.visit){const v=visits.get(a.visit);if(v)openVisit(v);return}
      if(a.job){closeSheet();try{kaamQ=String((jobs.get(a.job)||{}).customer||"");kaamTab="order";setView("kaam")}catch(_){}}})}})}
function vhButton(){let b=document.getElementById("vhBtn");if(!b){b=document.createElement("button");b.id="vhBtn";b.type="button";b.onclick=vhOpen;b.style.cssText="position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:40;border:1.5px solid #c9a227;background:#0e0d0b;color:#e8cf8a;font:800 14px -apple-system,Segoe UI,sans-serif;padding:10px 14px;border-radius:999px;box-shadow:0 8px 22px rgba(0,0,0,.3);cursor:pointer";document.body.appendChild(b)}
  let L=[];try{L=vhIssues()}catch(_){}const n=L.filter(x=>x.sev>=2).length;b.textContent=`🤖 Vihaan${n?" · "+n:" ✓"}`}
(()=>{const st=document.createElement("style");st.textContent=".vhscore{display:flex;gap:14px;align-items:center;margin-bottom:6px}.vhscore b{display:block;font-size:16px}.vhring{flex:none;width:84px;height:84px;border-radius:50%;background:conic-gradient(var(--gold) calc(var(--p)*1%),var(--line) 0);display:flex;align-items:center;justify-content:center;flex-direction:column;position:relative}.vhring::before{content:'';position:absolute;inset:7px;border-radius:50%;background:var(--panel)}.vhring b,.vhring span{position:relative}.vhring b{font-size:26px}.vhring span{font-size:11px;color:var(--muted)}.vhg{margin:16px 0 4px;font-size:15px}.vhi{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}.vhi .btn{flex:none}.vhic{flex:none;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:var(--bg);font-size:18px}.vhi.s3 .vhic{background:color-mix(in srgb,var(--neg) 14%,var(--panel))}.vhi.s2 .vhic{background:var(--warnbg)}.vht{flex:1;min-width:0}.vht b{display:block;font-size:14px}";document.head.appendChild(st)})();
function lktStart(){if(LKT.on)return;LKT.on=true;try{LKT.rdb=firebase.database()}catch(_){return}
  LKT.rdb.ref("lkt/wc").on("value",lktApplyWc,e=>console.warn("lkt wc",e&&e.code));
  LKT.rdb.ref("lkt/qreq").on("value",s=>{LKT.qreq=s.val()||{};lktBadge();lktSchedule()},e=>console.warn("lkt qreq",e&&e.code));
  LKT.rdb.ref("lkt/exp").on("value",s=>{LKT.exp=s.val()||{};lktBadge()},e=>console.warn("lkt exp",e&&e.code));
  LKT.rdb.ref("lkt/pay").on("value",s=>{LKT.pay=s.val()||{};lktBadge();lktNotPaid()},e=>console.warn("lkt pay",e&&e.code));
  LKT.rdb.ref("lkt/csub").on("value",s=>{LKT.sub=s.val()||{};lktBadge()},e=>console.warn("lkt csub",e&&e.code));
  LKT.rdb.ref("lkt/qseq").on("value",s=>{const v=s.val()||{};LKT.qnext=Number(v.next)||0},()=>{});
  setInterval(lktPush,60000);lktSchedule();if(/qappr/.test(location.hash))setTimeout(lktOpenList,3500);if(/vihaan/.test(location.hash))setTimeout(vhOpen,4000);setTimeout(vhButton,4000)}
let vhT=null;const _lktQR=queueRender;queueRender=function(){lktSchedule();clearTimeout(vhT);vhT=setTimeout(()=>{try{vhButton()}catch(_){}},1500);return _lktQR.apply(this,arguments)};
/* LKT-SYNC END */
