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
const LK_SYNC=/[?&]sync=1/.test(location.search)&&window.top!==window&&(()=>{try{return top.location.origin===location.origin}catch(_){return false}})();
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
      items:(j.items||[]).map(x=>({desc:x.desc||"",size:x.size||"",qty:x.qty||0,area:x.area||0,amount:x.amount||0})),dueDate:j.dueDate||"",dueTime:j.dueTime||"",doneAt:j.doneAt||"",orderDate:j.orderDate||"",createdAt:j.createdAt||"",
      source:j.source||"Direct",account:j.account||"",team:typeof j.team==="number"?j.team:null,_tn:lktTeamName(j),installers:j.installers||[],ordNo:j.ordNo||ordNoOf(j.id)||0,ordFy:jobFy(j),bill:billNo(j.id),quoteNo:j.quoteNo||"",wc:j.wc||null,
      _m:{got:mo.got||0,due:Math.max(mo.due||0,0),val:mo.gross||mo.value||0,modes}}}
  const R={};for(const r of rcRecs.values()){const jid=r.jobId||r.convertedJobId;if(!jid||!ids.has(jid))continue;
    const o=JSON.parse(JSON.stringify(r));for(const k of ["id","byId","history","teamQ","_qreq","fu","lostWhy","visitId"])delete o[k];R[r.id]=o}
  return {J,R}}
function lktOwnNext(){let n=rcCfg.next||1587;for(const r of rcRecs.values())if(!r.os&&Number(r.no)>=n)n=Number(r.no)+1;return n}
async function lktPush(){if(!LKT.rdb||!jobsReady)return;await lktApplyWc();await lktImportQ();await lktNotPaid();
  const {J,R}=lktBuild();const up={};
  const put=(path,obj)=>{const s=JSON.stringify(obj);if(LKT.last[path]===s)return;LKT.last[path]=s;up[path]=obj};
  const enc=o=>{const x={};for(const k in o)x[k]=lktEnc(o[k]);return x};
  put("jobs",enc(J));put("receipts",enc(R));put("config/warranty",lktEnc(wcCfg));
  try{await LKT.rdb.ref("lkt/config/sync").set({at:Date.now(),by:LK_SYNC?"app":"lekha"})}catch(_){}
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
  try{    const seen=new Set();for(const uid in LKT.pay)for(const id in LKT.pay[uid]){const x=LKT.pay[uid][id];if(!x||x.kind!=="pay"||seen.has(id))continue;seen.add(id);
      if(x.status==="approved"&&x.mode==="bank"&&x.eid){const e=entries.get(x.eid);if(e&&!e.bankOk&&(x.dAt||0)<Date.now()-3*864e5)add("Bank",2,"🏦",`${x.bmode||"UPI"} ${fmt(toPaise(x.amount))} → ${x.to}: bank statement me match nahi`,`${x.customer} · ${x.byName} · ${dLabel(x.date)} · statement upload karke milao`,{bank:1})}
      if(x.status!=="rejected"&&!x.wa&&(x.at||0)>Date.now()-7*864e5)add("Team",1,"💬",`Customer ko payment receipt nahi gayi: ${x.customer}`,`${fmt(toPaise(x.amount))} · ${x.byName} · customer ko pata hona chahiye kitna diya`,null)}}catch(e){console.warn("vh pay",e)}
  try{for(const r of marginRows(curMonth))if(r.net<0)add("Profit",2,"📉",`Site loss me: ${r.j.customer} (${billNo(r.j.id)})`,`Margin ${fmt(r.c.gm)} − site kharcha ${fmt(r.sx)} = ${fmt(r.net)}`,{job:r.j.id})}catch(e){}
  return out.sort((a,b)=>b.sev-a.sev)}
/* ---- site profit ---- */
function vhProfit(){let R=[];try{R=marginRows(curMonth)}catch(_){}const noCost=[...jobs.values()].filter(j=>j.kind==="order"&&j.status==="done"&&String(j.doneAt||"").slice(0,7)===curMonth&&!(j.lines&&j.lines.length)).length;
  R.sort((a,b)=>b.net-a.net);const tot=R.reduce((a,r)=>a+r.net,0),sale=R.reduce((a,r)=>a+r.c.net,0);
  const li=r=>`<div class="vhi s0"><span class="vhic">${r.net<0?"📉":"💹"}</span><span class="vht"><b>${esc(r.j.customer)} · ${fmt(r.net)}</b><span class="sub">${esc(billNo(r.j.id))} · sale ${fmt(r.c.net)} · material ${fmt(r.c.cost)} · site kharcha ${fmt(r.sx)} · ${r.c.net?pct(r.net/r.c.net*100):"–"}</span></span></div>`;
  return `<h3 class="vhg">💹 Site profit · ${esc(curMonth)}</h3>${R.length?`<div class="vhi s0"><span class="vhic">Σ</span><span class="vht"><b>${R.length} site · net ${fmt(tot)}</b><span class="sub">Sale ${fmt(sale)} · average ${sale?pct(tot/sale*100):"–"}${noCost?` · ${noCost} order me costing nahi (order → 📊 Items aur margin)`:""}</span></span></div>${R.slice(0,3).map(li).join("")}${R.length>3?`<p class="sub" style="margin:6px 0 0">Sabse kam:</p>${R.slice(-Math.min(3,R.length-3)).map(li).join("")}`:""}`:`<p class="sub">Is mahine abhi koi installation costing ke saath nahi${noCost?` · ${noCost} order me costing bharni baaki`:""}.</p>`}`}
/* ---- daily report ---- */
function vhReportData(d){d=d||today();const A=active().filter(e=>e.date===d);const by={};let inn=0,kh=0;
  for(const e of A){const r=cashIO(e);for(const k in r)if(r[k]>0&&e.type!=="transfer"){by[k]=(by[k]||0)+r[k];inn+=r[k]}if(e.type==="expense"&&!e.drawing)kh+=e.amount}
  const ord=[...jobs.values()].filter(j=>j.kind==="order"&&String(j.orderDate||"")===d&&!["cancelled","removed"].includes(j.status));
  const Q=[...rcRecs.values()].filter(x=>x.type==="quote"&&!x.os&&!x.voided&&x.date===d);
  const B=balances();const team=holders().filter(h=>!VH_OWN.test(h)).map(h=>[h,B.by[h+"|Cash"]||0]).filter(x=>x[1]>0);
  const tm=addDay(d,1);const inst=[...jobs.values()].filter(j=>j.status==="open"&&j.dueDate===tm);let fu=0;try{fu=pipeList().filter(qDue).length}catch(_){}
  const L=vhIssues();return {d,by,inn,kh,ord,Q,team,inst,fu,L,sc:vhScore(L),T:lktTodo()}}
function vhReportText(R){const ln=[`📊 *SV Screens · ${dLong(R.d)}*`,`💰 Aaya: ${fmt(R.inn)}${Object.keys(R.by).length?" ("+Object.entries(R.by).map(([k,v])=>k.replace("|"," ")+" "+fmt(v)).join(", ")+")":""}`,`🧾 Kharcha: ${fmt(R.kh)}`,`📦 Naye order: ${R.ord.length}${R.ord.length?" · "+fmt(R.ord.reduce((a,j)=>a+(jobMoney(j).gross||j.value||0),0)):""}`,`📝 Quotation: ${R.Q.length}${R.Q.length?" · "+fmt(R.Q.reduce((a,x)=>a+(x.totals&&x.totals.grand||0),0)):""}`];
  if(R.team.length)ln.push(`💵 Team ke paas cash: ${R.team.map(([h,v])=>h+" "+fmt(v)).join(", ")}`);const n=lktN(R.T);if(n)ln.push(`✅ Approval baaki: ${n}`);
  ln.push(`🗓 Kal: ${R.inst.length} installation · ${R.fu} follow-up`,`🤖 Vihaan score: ${R.sc}/100${R.L.filter(x=>x.sev>=3).length?" · zaroori: "+R.L.filter(x=>x.sev>=3).slice(0,3).map(x=>x.t).join(" | "):""}`);return ln.join("\n")}
function vhReport(){const R=vhReportData();const txt=vhReportText(R);try{LS.set("vhRep",today())}catch(_){}
  openSheet({title:"📊 Aaj ki report",body:`<pre class="vhrep">${esc(txt.replace(/\*/g,""))}</pre>`,foot:`<button class="btn ghost" type="button" id="vhAll">🤖 Poora Vihaan check</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">💬 WhatsApp par bhejo</a>`,onMount(r){r.querySelector("#vhAll").onclick=vhOpen}})}
/* ---- bank statement match ---- */
let xlsxP=null;function loadXlsx(){if(!xlsxP)xlsxP=loadScript("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js").then(()=>{if(!window.XLSX)throw new Error("xlsx");return window.XLSX}).catch(e=>{xlsxP=null;throw e});return xlsxP}
function vhDate(v){if(v==null||v==="")return "";if(typeof v==="number"&&v>20000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return d.toISOString().slice(0,10)}
  const s=String(v).trim();const M={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};let m;
  if(m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))return `${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;
  if(m=s.match(/^(\d{1,2})[\/\-.\s]([A-Za-z]{3})[A-Za-z]*[\/\-.\s,]*(\d{2,4})/)){const y=m[3].length===2?"20"+m[3]:m[3];return `${y}-${String(M[m[2].toLowerCase()]||1).padStart(2,"0")}-${m[1].padStart(2,"0")}`}
  if(m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/)){const y=m[3].length===2?"20"+m[3]:m[3];return `${y}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`}return ""}
function vhNum(v){if(typeof v==="number")return v;const n=Number(String(v||"").replace(/[^\d.\-]/g,""));return isFinite(n)?n:0}
function vhParseRows(rows){let hi=-1,C={};for(let i=0;i<Math.min(rows.length,40);i++){const r=rows[i].map(x=>String(x||"").toLowerCase());const d=r.findIndex(x=>/date/.test(x)&&!/value/.test(x));const cr=r.findIndex(x=>/(credit|deposit|\bcr\b|cr\.?\s*amount|money in)/.test(x));const ds=r.findIndex(x=>/(narration|description|particular|remark|details|transaction)/.test(x));
    if(d>=0&&cr>=0){hi=i;C={d,cr,ds};break}}
  if(hi<0)throw new Error("Statement me Date aur Credit/Deposit column nahi mila");const out=[];
  for(let i=hi+1;i<rows.length;i++){const r=rows[i];const dt=vhDate(r[C.d]);const amt=vhNum(r[C.cr]);if(!dt||!(amt>0))continue;out.push({date:dt,amt:Math.round(amt*100),txt:C.ds>=0?String(r[C.ds]||""):"",line:i+1})}return out}
async function vhReadFile(f){if(/\.csv$/i.test(f.name)||/text\/csv/.test(f.type)){const t=await f.text();return t.split(/\r?\n/).map(l=>{const o=[];let cur="",q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===","&&!q){o.push(cur);cur=""}else cur+=ch}o.push(cur);return o})}
  const X=await loadXlsx();const wb=X.read(await f.arrayBuffer(),{type:"array"});const sh=wb.Sheets[wb.SheetNames[0]];return X.utils.sheet_to_json(sh,{header:1,raw:true,defval:""})}
function vhBank(){const H=holders().filter(h=>VH_OWN.test(h)||bankList(h).length);let st={h:H[0],bank:""};
  const body=()=>{const B=bankList(st.h);if(!st.bank||!B.includes(st.bank))st.bank=B[0]||"UPI";return `<div class="infobox" style="margin-bottom:10px">Bank app / net banking se statement <b>Excel (.xlsx / .xls) ya CSV</b> me download karo, yahan daalo. Vihaan har UPI/bank entry ko statement se milayega: jo statement me nahi, wo galat ho sakti hai; jo statement me hai par Lekha me nahi, wo chadhani baaki hai.</div>
    ${fld("Kiska account",`<div class="chips">${H.map(h=>`<button type="button" class="chip" data-vbh="${esc(h)}" aria-pressed="${st.h===h}">${esc(h)}</button>`).join("")}</div>`,"full")}
    ${fld("Kaunsa bank / mode",`<div class="chips">${[...new Set([...bankList(st.h),"UPI","Bank"])].map(b=>`<button type="button" class="chip" data-vbb="${esc(b)}" aria-pressed="${st.bank===b}">${esc(b)}</button>`).join("")}</div>`,"full","Lekha me jo mode is account ke liye likhte ho")}
    <label class="btn" style="width:100%;margin-top:10px;justify-content:center">📄 Statement file chuno<input type="file" id="vbF" accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></label><div id="vbOut" style="margin-top:12px"></div>`};
  openSheet({title:"🏦 Bank statement milao",body:body(),onMount(r){const sb=r.querySelector("#sbody");const wire=()=>{sb.querySelectorAll("[data-vbh]").forEach(b=>b.onclick=()=>{st.h=b.dataset.vbh;st.bank="";sb.innerHTML=body();wire()});sb.querySelectorAll("[data-vbb]").forEach(b=>b.onclick=()=>{st.bank=b.dataset.vbb;sb.innerHTML=body();wire()});
      sb.querySelector("#vbF").onchange=async e=>{const f=e.target.files[0];if(!f)return;const out=sb.querySelector("#vbOut");out.innerHTML=`<div class="sub">Padh raha hoon…</div>`;
        try{const S=vhParseRows(await vhReadFile(f));if(!S.length)throw new Error("Koi credit entry nahi mili");const from=S.reduce((a,x)=>x.date<a?x.date:a,S[0].date),to=S.reduce((a,x)=>x.date>a?x.date:a,S[0].date);
          const isB=m=>m&&m!=="Cash";const E=active().filter(e=>e.type==="receipt"&&e.date>=addDay(from,-1)&&e.date<=addDay(to,1)).flatMap(e=>isSplit(e)?e.splits.filter(p=>key(p.holder||H0())===key(st.h)&&isB(p.mode)).map(p=>({e,amt:p.amount,mode:p.mode})):(key(hOf(e))===key(st.h)&&isB(e.mode)?[{e,amt:e.amount,mode:e.mode}]:[]));
          const used=new Set(),ok=[],miss=[];for(const x of E){const i=S.findIndex((s,k)=>!used.has(k)&&s.amt===x.amt&&Math.abs(dayDiff(s.date)-dayDiff(x.e.date))<=2);if(i>=0){used.add(i);ok.push([x,S[i]])}else miss.push(x)}
          const extra=S.filter((s,k)=>!used.has(k));
          for(const [x,s] of ok){if(!x.e.bankOk)try{await db.collection("entries").doc(x.e.id).update({bankOk:{at:new Date().toISOString(),file:f.name.slice(0,60),line:s.line}});entries.set(x.e.id,{...entries.get(x.e.id),bankOk:{at:new Date().toISOString()}})}catch(_){}}
          const row=(ic,t,sub)=>`<div class="vhi s0"><span class="vhic">${ic}</span><span class="vht"><b>${t}</b><span class="sub">${sub}</span></span></div>`;
          out.innerHTML=`<div class="vhscore"><div class="vhring" style="--p:${E.length?Math.round(ok.length*100/E.length):100}"><b>${ok.length}</b><span>/${E.length}</span></div><div><b>${ok.length} entry statement se match ✓</b><span class="sub">${dLabel(from)} – ${dLabel(to)} · ${esc(st.h)} · ${S.length} credit statement me</span></div></div>
            ${miss.length?`<h3 class="vhg">⚠ Lekha me hai, statement me nahi (${miss.length})</h3>${miss.map(x=>row("❗",`${fmt(x.amt)} · ${esc(x.e.party||x.e.site||"")}`,`${dLabel(x.e.date)} · ${esc(x.mode)} · ${esc(x.e.note||"").slice(0,80)} · galat account / galat amount / paisa aaya hi nahi?`)).join("")}`:""}
            ${extra.length?`<h3 class="vhg">➕ Statement me hai, Lekha me nahi (${extra.length})</h3>${extra.slice(0,30).map(s=>row("➕",`${fmt(s.amt)} · ${dLabel(s.date)}`,esc(s.txt.slice(0,90))+" · kiska paisa hai? Lekha me chadhao")).join("")}`:""}`;
          toast(`✓ ${ok.length} match · ${miss.length} Lekha-only · ${extra.length} statement-only`)}catch(er){out.innerHTML=`<div class="warnbox">${esc(er.message||er)}</div>`}}};wire()}})}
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
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:12px 0 0"><button type="button" class="btn sm" data-vhx="rep">📊 Aaj ki report</button><button type="button" class="btn sm ghost" data-vhx="bank">🏦 Bank statement milao</button></div>
    ${vhProfit()}
    <h3 class="vhg">💡 Vihaan ke suggestion</h3>${vhSuggest().map(x=>`<div class="vhi s0"><span class="vhic">💡</span><span class="vht"><b>${esc(x.t)}</b><span class="sub">${esc(x.s)}</span></span></div>`).join("")}
    <p class="sub" style="margin-top:12px">Vihaan har check aapke Lekha ke data se khud karta hai (koi bahar ka AI nahi, free). Har entry aur approval ke baad score apne aap update hota hai.</p>`,
    onMount(r){r.querySelectorAll("[data-vhx]").forEach(b=>b.onclick=()=>b.dataset.vhx==="rep"?vhReport():vhBank());r.querySelectorAll("[data-vha]").forEach(b=>b.onclick=()=>{const x=L[+b.dataset.vha];const a=x&&x.act;if(!a)return;
      if(a.bank){vhBank();return}
      if(a.hlo){closeSheet();setTimeout(()=>{const t=document.createElement("button");t.dataset.hlo=a.hlo;t.hidden=true;document.body.appendChild(t);t.click();t.remove()},50);return}
      if(a.appr){lktOpenList();return}
      if(a.pipe){closeSheet();setTimeout(()=>{try{openPipeline()}catch(_){}},50);return}
      if(a.visit){const v=visits.get(a.visit);if(v)openVisit(v);return}
      if(a.job){closeSheet();try{kaamQ=String((jobs.get(a.job)||{}).customer||"");kaamTab="order";setView("kaam")}catch(_){}}})}})}
function vhButton(){let b=document.getElementById("vhBtn");if(!b){b=document.createElement("button");b.id="vhBtn";b.type="button";b.onclick=vhOpen;b.style.cssText="position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:40;border:1.5px solid #c9a227;background:#0e0d0b;color:#e8cf8a;font:800 14px -apple-system,Segoe UI,sans-serif;padding:10px 14px;border-radius:999px;box-shadow:0 8px 22px rgba(0,0,0,.3);cursor:pointer";document.body.appendChild(b)}
  let L=[];try{L=vhIssues()}catch(_){}const n=L.filter(x=>x.sev>=2).length;b.textContent=`🤖 Vihaan${n?" · "+n:" ✓"}`}
(()=>{const st=document.createElement("style");st.textContent=".vhscore{display:flex;gap:14px;align-items:center;margin-bottom:6px}.vhscore b{display:block;font-size:16px}.vhring{flex:none;width:84px;height:84px;border-radius:50%;background:conic-gradient(var(--gold) calc(var(--p)*1%),var(--line) 0);display:flex;align-items:center;justify-content:center;flex-direction:column;position:relative}.vhring::before{content:'';position:absolute;inset:7px;border-radius:50%;background:var(--panel)}.vhring b,.vhring span{position:relative}.vhring b{font-size:26px}.vhring span{font-size:11px;color:var(--muted)}.vhg{margin:16px 0 4px;font-size:15px}.vhi{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}.vhi .btn{flex:none}.vhic{flex:none;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:var(--bg);font-size:18px}.vhi.s3 .vhic{background:color-mix(in srgb,var(--neg) 14%,var(--panel))}.vhi.s2 .vhic{background:var(--warnbg)}.vht{flex:1;min-width:0}.vht b{display:block;font-size:14px}.sfoot{flex-wrap:wrap}.sfoot>.btn{flex:1 1 40%}.vhrep{white-space:pre-wrap;font:14px/1.6 -apple-system,Segoe UI,sans-serif;background:var(--bg);border-radius:12px;padding:12px;margin:0}";document.head.appendChild(st)})();
/* ================= 📷 SCAN & PAY (owner) – any UPI QR → UPI app → Lekha's own entry form ================= */
let jsqrP=null;function loadJsQR(){if(!jsqrP)jsqrP=loadScript("https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js").then(()=>{if(!window.jsQR)throw new Error("jsqr");return window.jsQR}).catch(e=>{jsqrP=null;throw e});return jsqrP}
function spParse(t){t=String(t||"").trim();if(!/^upi:\/\/pay/i.test(t))return null;let q;try{q=new URL(t.replace(/^upi:\/\/pay/i,"https://x/pay")).searchParams}catch(_){return null}const pa=q.get("pa");if(!pa)return null;
  return {raw:t,pa,pn:q.get("pn")||"",am:q.get("am")||"",tn:q.get("tn")||"",signed:!!q.get("sign"),mc:q.get("mc")||""}}
function spLink(P,amt,note){let t=P.raw;if(P.signed)return t;const u=new URL(t.replace(/^upi:\/\/pay/i,"https://x/pay"));if(amt)u.searchParams.set("am",String(amt));if(!u.searchParams.get("cu"))u.searchParams.set("cu","INR");if(note&&!u.searchParams.get("tn"))u.searchParams.set("tn",String(note).slice(0,50));return "upi://pay"+u.search}
let spCam=null;function spStop(){try{spCam&&spCam.getTracks().forEach(t=>t.stop())}catch(_){}spCam=null}
function spOpen(){const pend=LS.get("spPend",null);if(pend&&Date.now()-pend.at<30*60000)return spAfter(pend);
  openSheet({title:"📷 Scan & Pay",body:`<div class="spbox"><video id="spV" playsinline muted autoplay></video><i class="spfr"></i></div><p class="sub" style="text-align:center;margin:8px 0">Kisi bhi UPI QR ko frame me rakho</p>
    <label class="btn ghost" style="width:100%;justify-content:center">🖼 Gallery / screenshot se QR<input type="file" accept="image/*" id="spF" hidden></label>
    <details style="margin-top:10px"><summary class="sub">QR nahi hai? UPI ID likho</summary><div class="row" style="gap:8px;margin-top:8px"><input id="spId" placeholder="name@bank" style="flex:1"><button type="button" class="btn sm" id="spIdGo">Aage</button></div></details>`,
    onMount(r){let done=false;const got=t=>{if(done)return;const P=spParse(t);if(!P){toast("Ye UPI QR nahi hai",true);return}done=true;spStop();spForm(P)};
      const cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});const det=("BarcodeDetector" in window)?new BarcodeDetector({formats:["qr_code"]}):null;
      const scanImg=async src=>{try{if(det){const c=await det.detect(src);if(c&&c[0])return c[0].rawValue}}catch(_){}const J=await loadJsQR();const w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;if(!w)return "";const s=Math.min(1,900/Math.max(w,h));cv.width=w*s;cv.height=h*s;cx.drawImage(src,0,0,cv.width,cv.height);const k=J(cx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height);return k?k.data:""};
      (async()=>{try{spCam=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});const v=r.querySelector("#spV");v.srcObject=spCam;await v.play();
        const loop=async()=>{if(done||!spCam||!document.getElementById("spV"))return spStop();try{const t=await scanImg(v);if(t)return got(t)}catch(_){}setTimeout(loop,250)};loop()}catch(e){toast("Camera nahi khula – gallery se QR chuno",true)}})();
      r.querySelector("#spF").onchange=async e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=async()=>{const t=await scanImg(im);if(t)got(t);else toast("Is photo me QR nahi mila",true)};im.src=URL.createObjectURL(f)};
      r.querySelector("#spIdGo").onclick=()=>{const id=r.querySelector("#spId").value.trim();if(!/^[\w.\-]{2,}@[\w.\-]{2,}$/.test(id))return toast("UPI ID sahi likho (name@bank)",true);got(`upi://pay?pa=${encodeURIComponent(id)}`)}}});
  const mo=new MutationObserver(()=>{if(!document.getElementById("spV")){spStop();mo.disconnect()}});mo.observe(document.body,{childList:true,subtree:true})}
function spForm(P){const hs=holders().filter(h=>VH_OWN.test(h));const st={type:"expense",amt:P.am||"",note:"",h:hs.find(h=>key(h)===key(me()))||hs[0]||me(),mode:""};
  const body=()=>{const B=modesFor(st.h).filter(m=>m!=="Cash");if(!B.includes(st.mode))st.mode=B[0]||"UPI";return `<div class="spto"><span>₹</span><div><b>${esc(P.pn||"UPI payee")}</b><span class="sub">${esc(P.pa)}${P.mc?" · merchant":""}</span></div></div>
    ${fld("Amount (₹)",`<input id="spA" inputmode="decimal" value="${esc(st.amt)}" ${P.signed&&P.am?"readonly":""} placeholder="0" style="font-size:26px;font-weight:800">`,"full",P.signed&&P.am?"Amount QR me fixed hai":"")}
    ${fld("Payment kis liye",`<input id="spN" value="${esc(st.note)}" placeholder="jaise: 2 ton aluminium powder coating / petrol / office rent">`,"full")}
    ${fld("Lekha me kahan",`<div class="chips">${[["expense","🧾 Kharcha"],["purchase","📦 Material purchase"],["payment","🤝 Party ko payment"]].map(([k,l])=>`<button type="button" class="chip" data-spt="${k}" aria-pressed="${st.type===k}">${l}</button>`).join("")}</div>`,"full")}
    ${fld("Kiske account se",`<div class="chips">${hs.map(h=>`<button type="button" class="chip" data-sph="${esc(h)}" aria-pressed="${st.h===h}">${esc(h)}</button>`).join("")}</div><div class="chips" style="margin-top:6px">${B.map(m=>`<button type="button" class="chip" data-spm="${esc(m)}" aria-pressed="${st.mode===m}">${esc(m)}</button>`).join("")}</div>`,"full")}`};
  openSheet({title:"📷 Scan & Pay",body:body(),foot:`<button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="button" id="spPay">Pay with UPI app →</button>`,onMount(r){const sb=r.querySelector("#sbody");
    const sync=()=>{const a=sb.querySelector("#spA"),n=sb.querySelector("#spN");if(a)st.amt=a.value;if(n)st.note=n.value};
    sb.addEventListener("click",e=>{const t=e.target.closest("[data-spt],[data-sph],[data-spm]");if(!t)return;sync();if(t.dataset.spt)st.type=t.dataset.spt;if(t.dataset.sph){st.h=t.dataset.sph;st.mode=""}if(t.dataset.spm)st.mode=t.dataset.spm;sb.innerHTML=body()});
    r.querySelector("#spPay").onclick=()=>{sync();const a=Number(String(st.amt).replace(/[^\d.]/g,""))||0;if(!(a>0))return toast("Amount daalo",true);if(st.note.trim().length<3)return toast("Payment kis liye ki – likho",true);
      const pend={P,amt:a,note:st.note.trim(),type:st.type,h:st.h,mode:st.mode,at:Date.now()};LS.set("spPend",pend);location.href=spLink(P,a,st.note.trim());setTimeout(()=>{if(!document.hidden&&LS.get("spPend",null))spAfter(pend)},4000)}}})}
function spAfter(p){if(document.getElementById("spYes"))return;try{if(/scan/.test(location.hash))history.replaceState(null,"",location.pathname+location.search)}catch(_){}openSheet({title:"Payment ho gaya?",body:`<div class="spto"><span>₹</span><div><b>${fmt(Math.round(p.amt*100))} → ${esc(p.P.pn||p.P.pa)}</b><span class="sub">${esc(p.note)}</span></div></div>
    ${fld("UPI reference / UTR (optional)",`<input id="spU" inputmode="numeric" placeholder="UPI app me 12 ank ka number">`,"full")}<p class="sub">UPI app me "Success" dikha ho tabhi haan dabao. Lekha ka form khulega · check karke Save.</p>`,
    foot:`<button class="btn ghost" type="button" id="spNo">❌ Nahi hua</button><button class="btn ghost" type="button" id="spRe">↻ Dobara pay</button><button class="btn" type="button" id="spYes">✅ Ho gaya · Lekha me chadhao</button>`,
    onMount(r){r.querySelector("#spNo").onclick=()=>{LS.set("spPend",null);closeSheet();toast("Theek hai, kuch nahi chadha")};r.querySelector("#spRe").onclick=()=>{location.href=spLink(p.P,p.amt,p.note)};
      r.querySelector("#spYes").onclick=()=>{const utr=r.querySelector("#spU").value.trim();LS.set("spPend",null);const nm=String(p.P.pn||p.P.pa).toUpperCase();
        const d=newDraft(p.type);photo=null;dupArmed=null;draft=d;Object.assign(draft,{date:today(),amount:String(p.amt),mode:p.mode||"UPI",holder:p.h,detail:p.note.toUpperCase(),note:[`UPI → ${p.P.pa}`,utr?"UTR "+utr:""].filter(Boolean).join(" · ").toUpperCase(),ref:utr});
        if(p.type==="expense")draft.payee=nm;else{draft.party=nm;if(p.type==="purchase")draft.paid=String(p.amt)}renderEntryForm();toast("Category chuno aur Save karo")}}})}
function spButton(){if(document.getElementById("spBtn"))return;const b=document.createElement("button");b.id="spBtn";b.type="button";b.textContent="📷 Scan & Pay";b.onclick=spOpen;b.style.cssText="position:fixed;right:12px;bottom:calc(132px + env(safe-area-inset-bottom,0px));z-index:40;border:1.5px solid #c9a227;background:#fff8e6;color:#0e0d0b;font:800 14px -apple-system,Segoe UI,sans-serif;padding:10px 14px;border-radius:999px;box-shadow:0 8px 22px rgba(0,0,0,.2);cursor:pointer";document.body.appendChild(b)}
document.addEventListener("visibilitychange",()=>{if(document.hidden||LK_SYNC)return;const p=LS.get("spPend",null);if(p&&Date.now()-p.at<30*60000&&!sheetOpen)spAfter(p)});
(()=>{const st=document.createElement("style");st.textContent=".spbox{position:relative;border-radius:18px;overflow:hidden;background:#000;aspect-ratio:1/1}.spbox video{width:100%;height:100%;object-fit:cover}.spfr{position:absolute;inset:18%;border:3px solid #e8cf8a;border-radius:18px;box-shadow:0 0 0 999px rgba(0,0,0,.35)}.spto{display:flex;gap:12px;align-items:center;background:var(--bg);border-radius:14px;padding:12px;margin-bottom:12px}.spto>span{flex:none;width:44px;height:44px;border-radius:50%;background:#0e0d0b;color:#e8cf8a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px}.spto b{display:block;font-size:16px}#sheetRoot:not(:empty)~#svBack{display:none!important}";document.head.appendChild(st)})();
function lktStart(){if(LKT.on)return;LKT.on=true;try{LKT.rdb=firebase.database()}catch(_){return}
  LKT.rdb.ref("lkt/wc").on("value",lktApplyWc,e=>console.warn("lkt wc",e&&e.code));
  LKT.rdb.ref("lkt/qreq").on("value",s=>{LKT.qreq=s.val()||{};lktBadge();lktSchedule()},e=>console.warn("lkt qreq",e&&e.code));
  LKT.rdb.ref("lkt/exp").on("value",s=>{LKT.exp=s.val()||{};lktBadge()},e=>console.warn("lkt exp",e&&e.code));
  LKT.rdb.ref("lkt/pay").on("value",s=>{LKT.pay=s.val()||{};lktBadge();lktNotPaid()},e=>console.warn("lkt pay",e&&e.code));
  LKT.rdb.ref("lkt/csub").on("value",s=>{LKT.sub=s.val()||{};lktBadge()},e=>console.warn("lkt csub",e&&e.code));
  LKT.rdb.ref("lkt/qseq").on("value",s=>{const v=s.val()||{};LKT.qnext=Number(v.next)||0},()=>{});
  setInterval(lktPush,60000);lktSchedule();if(/qappr/.test(location.hash))setTimeout(lktOpenList,3500);if(/vihaan/.test(location.hash))setTimeout(vhOpen,4000);if(/report/.test(location.hash))setTimeout(vhReport,4500);if(!LK_SYNC){setTimeout(vhButton,4000);setTimeout(spButton,4000);if(/scan/.test(location.hash)){const tryScan=n=>{if(!sheetOpen)spOpen();else if(n<8)setTimeout(()=>tryScan(n+1),1500)};setTimeout(()=>tryScan(0),3500)}}}
let vhT=null;const _lktQR=queueRender;queueRender=function(){lktSchedule();clearTimeout(vhT);vhT=setTimeout(()=>{try{vhButton()}catch(_){}},1500);return _lktQR.apply(this,arguments)};
/* LKT-SYNC END */
