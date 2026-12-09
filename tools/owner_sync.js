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
function vhParseRows(rows){let hi=-1,C={};const rx={d:/^(txn\.?\s*|transaction\s*|tran\s*)?date$|^date$|txn date|tran date|transaction date|value dt|^dt$/,cr:/(credit|deposit|\bcr\b|cr\.?\s*amount|money in|withdrawal amt\.?\s*\(cr\))/,dr:/(debit|withdrawal|\bdr\b|dr\.?\s*amount|money out)/,ds:/(narration|description|particular|remark|details|transaction details)/,bal:/(balance|closing)/,ref:/(ref|chq|cheque|utr)/,amt:/^(amount|txn amount|transaction amount)$/,ty:/^(dr\s*\/\s*cr|cr\s*\/\s*dr|type|txn type)$/};
  for(let i=0;i<Math.min(rows.length,40);i++){const r=rows[i].map(x=>String(x||"").toLowerCase().trim());const f=k=>r.findIndex(x=>x&&rx[k].test(x)&&!(k==="d"&&/value/.test(x)&&r.some(y=>/txn|tran|transaction/.test(y))));
    const d=r.findIndex(x=>/date/.test(x)&&!/value/.test(x))>=0?r.findIndex(x=>/date/.test(x)&&!/value/.test(x)):f("d");const cr=f("cr"),dr=f("dr"),am=f("amt");
    if(d>=0&&(cr>=0||dr>=0||am>=0)){hi=i;C={d,cr,dr,am,ty:f("ty"),ds:f("ds"),bal:f("bal"),ref:f("ref")};break}}
  if(hi<0)throw new Error("Statement me Date aur Credit/Debit column nahi mila");const out=[];
  for(let i=hi+1;i<rows.length;i++){const r=rows[i];const dt=vhDate(r[C.d]);if(!dt)continue;let amt=0;
    if(C.cr>=0&&vhNum(r[C.cr])>0)amt=vhNum(r[C.cr]);else if(C.dr>=0&&vhNum(r[C.dr])>0)amt=-vhNum(r[C.dr]);else if(C.am>=0){const a=vhNum(r[C.am]);const t=C.ty>=0?String(r[C.ty]).toUpperCase():"";amt=/D/.test(t)?-Math.abs(a):/C/.test(t)?Math.abs(a):a}
    if(!amt)continue;out.push({date:dt,amt:Math.round(amt*100),txt:C.ds>=0?String(r[C.ds]||"").trim():"",ref:C.ref>=0?String(r[C.ref]||"").trim():"",bal:C.bal>=0&&String(r[C.bal]).trim()!==""?Math.round(vhNum(r[C.bal])*100):null,line:i+1})}
  return out}
/* statement narration → books head (accounts language) */
function vhGuessHead(s){const t=String(s.txt||"").toUpperCase(),cr=s.amt>0;
  if(cr){if(/\bINT(EREST)?\b.*(CR|PD|CREDIT)|INT\.?PD|SB INT|INTEREST/.test(t))return {t:"other",dir:"in",cat:"Bank interest",a:"Interest Income",auto:1};
    if(/REFUND|REVERSAL|REV\b/.test(t))return {t:"other",dir:"in",cat:"Refund / reversal",a:"Refund Received",auto:0};return {t:"receipt",a:"Receipt from Customer / Party",auto:0}}
  if(/\bEMI\b|LOAN|NACH|ACH\s*D|ECS|BAJAJ|HDFC ?LTD|TATA CAP|MANDATE|SI\b.*LOAN/.test(t))return {t:"payment",cat:"",party:(t.match(/(BAJAJ[A-Z ]*|TATA CAP[A-Z ]*|HDFC[A-Z ]*|ICICI[A-Z ]*|KOTAK[A-Z ]*|AXIS[A-Z ]*|SBI[A-Z ]*|IDFC[A-Z ]*|HOME CREDIT|AU [A-Z ]*)/)||["LOAN EMI"])[0].trim(),a:"Loan Repayment (EMI)",auto:1};
  if(/CHG|CHARGE|CHRG|GST ON|SMS ALERT|AMC|DEBIT CARD FEE|MIN BAL|PENAL|IMPS CHG|NEFT CHG|ANNUAL FEE/.test(t))return {t:"expense",cat:"Bank charges",a:"Bank Charges",auto:1};
  if(/ATM|CASH WDL|CASH WITHDRAWAL|SELF/.test(t))return {t:"transfer",a:"Cash withdrawn (Bank → Cash)",auto:1};
  if(/PETROL|FUEL|HPCL|BPCL|IOCL|INDIAN OIL|NAYARA/.test(t))return {t:"expense",cat:"Petrol",a:"Conveyance – Fuel",auto:1};
  if(/BSES|TATA POWER|ELECTRIC|DHBVN|UHBVN/.test(t))return {t:"expense",cat:"Bijli",a:"Electricity",auto:1};
  if(/AIRTEL|JIO|VODAFONE|BSNL|BROADBAND/.test(t))return {t:"expense",cat:"Phone / internet",a:"Telephone & Internet",auto:1};
  if(/FACEBK|FACEBOOK|META PLATFORM|GOOGLE ?ADS|GOOGLE INDIA/.test(t))return {t:"expense",cat:"Ads / marketing",a:"Advertisement & Marketing",auto:1};
  if(/RENT/.test(t))return {t:"expense",cat:"Rent",a:"Rent",auto:1};
  if(/SALARY|SAL\b/.test(t))return {t:"expense",cat:"Salary",a:"Salaries & Wages",auto:0};
  if(/INSURANCE|LIC\b|POLICY/.test(t))return {t:"expense",cat:"Other kharcha",a:"Insurance",auto:0};
  if(/GST|GSTN|CBIC|TAX|TDS/.test(t))return {t:"expense",cat:"Other kharcha",a:"Taxes & Duties",auto:0};
  return {t:"expense",cat:"Other kharcha",a:"Unclassified – choose head",auto:0}}
async function vhBook(s,H,h,mode,quiet){const g=vhGuessHead(s),A=Math.abs(s.amt);const note=("STATEMENT: "+(s.txt||"")+(s.ref?" · REF "+s.ref:"")).slice(0,240).toUpperCase();
  if(quiet){const e={type:g.t,date:s.date,month:s.date.slice(0,7),amount:A,paid:0,party:"",partyKey:"",category:"",detail:"",account:g.t==="payment"||g.t==="transfer"?"":GENERAL,site:"",siteKey:"",mode:g.t==="transfer"?"":mode,ref:s.ref||"",note,qty:"",payee:"",status:"active",createdAt:new Date().toISOString(),byId:myId||"",splits:[],bankOk:{at:new Date().toISOString(),auto:1}};
    if(g.t!=="transfer")e.holder=h;if(g.t==="expense"){e.category=g.cat;e.detail=String(g.a).toUpperCase();e.drawing=g.cat===DRAWING}
    if(g.t==="payment"){e.party=g.party||"LOAN EMI";e.partyKey=key(e.party)}if(g.t==="other"){e.category=g.cat;e.dir=g.dir;e.business=true}
    if(g.t==="transfer"){e.from=mode;e.to="Cash";e.fromH=h;e.toH=h}
    normEntryNames(e);await addEntry(e);return true}
  const d=newDraft(g.t==="other"?"other":g.t);photo=null;dupArmed=null;draft=d;Object.assign(draft,{date:s.date,amount:String(A/100),mode,holder:h,note,ref:s.ref||""});
  if(g.t==="expense"){draft.category=g.cat;draft.detail=String(g.a).toUpperCase()}else if(g.t==="payment")draft.party=g.party||"";else if(g.t==="transfer"){draft.from=mode;draft.to="Cash";draft.fromH=h;draft.toH=h}else if(g.t==="other"){draft.category=g.cat;draft.odir=g.dir||"in"}
  draft._bankRow=s;renderEntryForm();return false}
function vhBank(){const H=holders().filter(h=>VH_OWN.test(h)||bankList(h).length);let st={h:H[0],bank:""},last=null;
  const body=()=>{const B=bankList(st.h);if(!st.bank||![...B,"UPI","Bank"].includes(st.bank))st.bank=B[0]||"UPI";return `<div class="infobox" style="margin-bottom:10px">Bank app / net banking se statement <b>Excel (.xlsx / .xls) ya CSV</b> me download karo. Vihaan <b>har credit aur har debit</b> (UPI, NEFT, EMI, auto-debit, charges, ATM) ko Lekha se milayega, jo Lekha me nahi hai uska accounts head batayega, aur <b>closing balance</b> paisa-paisa check karega.</div>
    ${fld("Kiska account",`<div class="chips">${H.map(h=>`<button type="button" class="chip" data-vbh="${esc(h)}" aria-pressed="${st.h===h}">${esc(h)}</button>`).join("")}</div>`,"full")}
    ${fld("Kaunsa bank",`<div class="chips">${[...new Set([...B,...(B.length?[]:["UPI","Bank"])])].map(b=>`<button type="button" class="chip" data-vbb="${esc(b)}" aria-pressed="${st.bank===b}">${esc(b)}</button>`).join("")}</div>`,"full",B.length?"Jis bank ka statement hai":"Is holder ka bank naam Settings me nahi hai · UPI + Bank dono milenge")}
    <label class="btn" style="width:100%;margin-top:10px;justify-content:center">📄 Statement file chuno<input type="file" id="vbF" accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></label><div id="vbOut" style="margin-top:12px"></div>`};
  const run=async(S,fname,out)=>{const from=S.reduce((a,x)=>x.date<a?x.date:a,S[0].date),to=S.reduce((a,x)=>x.date>a?x.date:a,S[0].date);const B=bankList(st.h);
    const want=m=>m&&m!=="Cash"&&(B.length?m===st.bank:true);const E=[];
    for(const e of active()){if(e.date<addDay(from,-2)||e.date>addDay(to,2))continue;const r=cashIO(e);for(const k in r){const [hh,m]=k.split("|");if(key(hh)!==key(st.h)||!want(m)||!r[k])continue;E.push({e,amt:r[k],mode:m})}}
    const used=new Set(),ok=[],miss=[];
    for(const x of E.sort((a,b)=>a.e.date.localeCompare(b.e.date))){let bi=-1,bd=9;S.forEach((s,k)=>{if(used.has(k)||s.amt!==x.amt)return;const dd=Math.abs(dayDiff(s.date)-dayDiff(x.e.date));if(dd<=3&&dd<bd){bd=dd;bi=k}});if(bi>=0){used.add(bi);ok.push([x,S[bi]])}else miss.push(x)}
    const extra=S.map((s,k)=>({...s,k})).filter(s=>!used.has(s.k));
    for(const [x,s] of ok){if(!x.e.bankOk)try{const bo={at:new Date().toISOString(),file:fname.slice(0,60),line:s.line};await db.collection("entries").doc(x.e.id).update({bankOk:bo});entries.set(x.e.id,{...entries.get(x.e.id),bankOk:bo})}catch(_){}}
    // closing balance check
    const lastRow=[...S].reverse().find(s=>s.bal!=null&&s.date===to)||[...S].reverse().find(s=>s.bal!=null);let bal="";
    if(lastRow){const Bk=balances(lastRow.date);const mine=Object.entries(Bk.by).filter(([k])=>{const [hh,m]=k.split("|");return key(hh)===key(st.h)&&want(m)}).reduce((a,[,v])=>a+v,0);const diff=mine-lastRow.bal;
      bal=`<div class="${Math.abs(diff)<1?"infobox":"warnbox"}" style="margin:10px 0"><b>${Math.abs(diff)<1?"✓ Closing balance paisa-paisa match":"⚠ Balance me farak: "+fmt(Math.abs(diff))+(diff>0?" (Lekha me zyada)":" (bank me zyada)")}</b><br>Bank ${dLabel(lastRow.date)}: ${fmt(lastRow.bal)} · Lekha: ${fmt(mine)}${Math.abs(diff)>=1&&!openingMap()[st.h+"|"+(B.length?st.bank:"UPI")]?" · pehle opening balance daalo":""}</div>`}
    last={S,ok,miss,extra,fname};
    const row=(ic,t,sub,btn)=>`<div class="vhi s0"><span class="vhic">${ic}</span><span class="vht"><b>${t}</b><span class="sub">${sub}</span></span>${btn||""}</div>`;
    const autoN=extra.filter(s=>vhGuessHead(s).auto).length;
    out.innerHTML=`<div class="vhscore"><div class="vhring" style="--p:${S.length?Math.round(ok.length*100/S.length):100}"><b>${ok.length}</b><span>/${S.length}</span></div><div><b>${ok.length} statement entry Lekha se match ✓</b><span class="sub">${dLabel(from)} – ${dLabel(to)} · ${esc(st.h)} · ${esc(B.length?st.bank:"UPI/Bank")}</span></div></div>${bal}
      ${extra.length?`<h3 class="vhg">➕ Bank me hai, Lekha me nahi (${extra.length})</h3>${autoN?`<button type="button" class="btn sm" id="vbAuto" style="margin:4px 0 8px">⚡ ${autoN} pakke wale (EMI, charges, ATM, petrol, bijli…) ek saath chadhao</button>`:""}${extra.map(s=>{const g=vhGuessHead(s);return row(s.amt>0?"⬇":"⬆",`${s.amt>0?"+":"−"}${fmt(Math.abs(s.amt))} · ${dLabel(s.date)} · ${esc(g.a)}`,esc(s.txt.slice(0,90))+(s.ref?" · "+esc(s.ref):""),`<button type="button" class="btn sm" data-vbadd="${s.k}">Chadhao</button>`)}).join("")}`:""}
      ${miss.length?`<h3 class="vhg">⚠ Lekha me hai, bank me nahi (${miss.length})</h3>${miss.map(x=>row("❗",`${x.amt>0?"+":"−"}${fmt(Math.abs(x.amt))} · ${esc(x.e.party||x.e.payee||x.e.category||x.e.site||"")}`,`${dLabel(x.e.date)} · ${esc(x.mode)} · ${esc(String(x.e.note||"").slice(0,70))} · galat bank / galat amount / galat date?`,`<button type="button" class="btn sm ghost" data-vbe="${x.e.id}">Dekho</button>`)).join("")}`:""}
      ${!extra.length&&!miss.length?`<div class="infobox">🎉 Har entry match · is statement ka hisaab 100% fit</div>`:""}`;
    out.querySelectorAll("[data-vbadd]").forEach(b=>b.onclick=()=>{const s=extra.find(x=>x.k===+b.dataset.vbadd);if(s)vhBook(s,null,st.h,B.length?st.bank:(vhGuessHead(s).t==="transfer"?"Bank":"UPI"),false)});
    out.querySelectorAll("[data-vbe]").forEach(b=>b.onclick=()=>openEntryDetail(b.dataset.vbe));
    const au=out.querySelector("#vbAuto");if(au)au.onclick=async()=>{au.disabled=true;let n=0;for(const s of extra.filter(x=>vhGuessHead(x).auto)){try{if(await vhBook(s,null,st.h,B.length?st.bank:"Bank",true))n++}catch(e){console.warn(e)}}toast(`✓ ${n} entry chadh gayi`);await run(S,fname,out)}};
  openSheet({title:"🏦 Bank statement milao",body:body(),onMount(r){const sb=r.querySelector("#sbody");const wire=()=>{sb.querySelectorAll("[data-vbh]").forEach(b=>b.onclick=()=>{st.h=b.dataset.vbh;st.bank="";sb.innerHTML=body();wire()});sb.querySelectorAll("[data-vbb]").forEach(b=>b.onclick=()=>{st.bank=b.dataset.vbb;sb.innerHTML=body();wire()});
      sb.querySelector("#vbF").onchange=async e=>{const f=e.target.files[0];if(!f)return;const out=sb.querySelector("#vbOut");out.innerHTML=`<div class="sub">Padh raha hoon…</div>`;
        try{const S=vhParseRows(await vhReadFile(f));if(!S.length)throw new Error("Statement me koi entry nahi mili");await run(S,f.name,out)}catch(er){out.innerHTML=`<div class="warnbox">${esc(er.message||er)}</div>`}}};wire()}})}
async function vhReadFile(f){if(/\.csv$/i.test(f.name)||/text\/csv/.test(f.type)){const t=await f.text();return t.split(/\r?\n/).map(l=>{const o=[];let cur="",q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===","&&!q){o.push(cur);cur=""}else cur+=ch}o.push(cur);return o})}
  const X=await loadXlsx();const wb=X.read(await f.arrayBuffer(),{type:"array"});const sh=wb.Sheets[wb.SheetNames[0]];return X.utils.sheet_to_json(sh,{header:1,raw:true,defval:""})}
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
/* Accounting heads (Lekha's own categories, shown with the books name) */
const SP_HEADS=[
  ["🚗 Gaadi / conveyance","expense",[["Petrol","Conveyance – Fuel"],["Bike service","Vehicle Maintenance"],["Bike repair / puncture","Vehicle Maintenance"]]],
  ["🚚 Maal dhulai","expense",[["Porter","Freight & Cartage"],["Tempo / transport","Freight & Cartage"],["Rickshaw kiraya","Freight & Cartage"],["Loading / unloading","Freight & Cartage"],["Parking / toll","Conveyance – Toll & Parking"]]],
  ["🧴 Site consumables","expense",[["Silicone","Site Consumables"],["Screw / rivet / fastener","Site Consumables"],["Double tape","Site Consumables"]]],
  ["☕ Staff welfare","expense",[["Chai-pani / khana","Staff Welfare – Refreshments"]]],
  ["👷 Labour & staff","expense",[["Labour / karigar","Labour Charges"],["Installation labour","Installation Labour"],["Salary","Salaries & Wages"],["Staff advance","Staff Advance (recoverable)"]]],
  ["🛠 Tools","expense",[["Tools","Tools & Equipment"],["Tool repair","Repairs & Maintenance"]]],
  ["🏢 Office & overheads","expense",[["Rent","Rent"],["Bijli","Electricity"],["Phone / internet","Telephone & Internet"],["Ads / marketing","Advertisement & Marketing"],["Office kharcha","Office Expenses"],["Bank charges","Bank Charges"]]],
  ["📦 Material purchase","purchase",[["Aluminium profile","Purchase – Aluminium"],["Powder coating","Purchase – Powder Coating"],["Subframe","Purchase – Subframe"],["Polyester mesh","Purchase – Mesh"],["PPF+ / PET mesh","Purchase – Mesh"],["SS-304 mesh","Purchase – Mesh"],["Fibreglass mesh","Purchase – Mesh"],["Honeycomb fabric","Purchase – Fabric"],["Security mesh","Purchase – Mesh"],["Acrylic sheet","Purchase – Acrylic"],["Components / hardware","Purchase – Components"],["Thread / cord","Purchase – Components"],["Magnet","Purchase – Components"],["Rollers","Purchase – Components"],["Handle / lock","Purchase – Components"],["PVC strips","Purchase – Components"],["Installation consumables (bulk)","Purchase – Consumables"],["Packing material","Purchase – Packing"],["Invisible grill wire","Purchase – Grill Wire"],["Fabrication (bahar se)","Job Work / Fabrication"],["Other material","Purchase – Other"]]],
  ["🤝 Party / loan","payment",[["Supplier payment","Payment to Creditor"],["Loan EMI","Loan Repayment (EMI)"],["Other party payment","Payment to Party"]]],
  ["🏠 Personal","expense",[["Ghar / personal (nikasi)","Drawings"],["Other kharcha","Miscellaneous Expenses"]]]];
function spHeadOf(cat){for(const [g,t,L] of SP_HEADS)for(const [c,a] of L)if(c===cat)return {g,t,c,a};return {g:"",t:"expense",c:cat,a:cat}}
function spGuess(P){const n=String((P.pn||"")+" "+P.pa).toUpperCase();if(/PETROL|FUEL|HPCL|BPCL|IOCL|INDIAN ?OIL|BHARAT PET|HP PAY|NAYARA|SHELL/.test(n))return "Petrol";if(/JINDAL|ALUMIN/.test(n))return "Aluminium profile";if(/POWDER|COATING/.test(n))return "Powder coating";if(/RESTAURANT|FOOD|DHABA|SWIGGY|ZOMATO|TEA|CHAI|CAFE|SWEETS/.test(n))return "Chai-pani / khana";if(/PORTER|TRANSPORT|LOGISTIC/.test(n))return "Porter";if(/HARDWARE|ENTERPRISE|TRADERS/.test(n))return "Components / hardware";if(/BSES|TATA POWER|ELECTRIC/.test(n))return "Bijli";if(/AIRTEL|JIO|VODAFONE|\bVI\b|BROADBAND/.test(n))return "Phone / internet";if(/FACEBOOK|META|GOOGLE ADS/.test(n))return "Ads / marketing";return "Petrol"}
function spSites(d){return [...jobs.values()].filter(j=>!["cancelled","removed"].includes(j.status)&&!j.removed&&(j.dueDate===d||String(j.doneAt||"")===d)).sort((a,b)=>String(a.dueTime||"99").localeCompare(String(b.dueTime||"99")))}
function spP2P(P){return !P.mc||/^0+$/.test(P.mc)}
function spForm(P){const hs=holders().filter(h=>VH_OWN.test(h));const st={cat:spGuess(P),site:"",amt:P.am||"",note:"",h:hs.find(h=>key(h)===key(me()))||hs[0]||me(),mode:"",open:""};
  const body=()=>{const B=modesFor(st.h).filter(m=>m!=="Cash");if(!B.includes(st.mode))st.mode=B[0]||"UPI";const S=spSites(today());const H=spHeadOf(st.cat);
    return `<div class="spto"><span>₹</span><div><b>${esc(P.pn||"UPI payee")}</b><span class="sub">${esc(P.pa)}${P.mc?" · merchant":""}</span></div></div>
    ${spP2P(P)?`<div class="warnbox" style="margin-bottom:10px"><b>Ye personal UPI ID hai.</b> GPay / PhonePe jaise apps personal ID par bahar se khula payment aksar "declined for security reasons" kar dete hain. Agar aisa ho: UPI app me khud scan karke pay karo, phir yahan <b>"Pay kar diya · record karo"</b> dabao.</div>`:""}
    ${fld("Amount (₹)",`<input id="spA" inputmode="decimal" value="${esc(st.amt)}" ${P.signed&&P.am?"readonly":""} placeholder="0" style="font-size:26px;font-weight:800">`,"full",P.signed&&P.am?"Amount QR me fixed hai":"")}
    ${fld(`📌 Aaj ki site (${S.length})`,S.length?`<div class="spsites">${S.map(j=>`<button type="button" class="spsite" data-sps="${j.id}" aria-pressed="${st.site===j.id}"><b>${esc(j.customer||"")}</b><span>${esc(billNo(j.id)||"")}${j.kind==="complaint"?" · complaint":""}${typeof j.team==="number"&&icCfg.teams[j.team]?" · "+esc(icCfg.teams[j.team].name):""}</span></button>`).join("")}<button type="button" class="spsite" data-sps="" aria-pressed="${!st.site}"><b>Kisi site ka nahi</b><span>Office / general / stock</span></button></div>`:`<p class="sub" style="margin:0">Aaj koi site schedule nahi · general kharcha banega</p>`,"full")}
    ${fld("Kis cheez ka (accounts head)",`<div class="sphead">${SP_HEADS.map(([g,t,L])=>{const on=L.some(x=>x[0]===st.cat);return `<details ${on||st.open===g?"open":""}><summary>${esc(g)}${on?` · <b>${esc(st.cat)}</b>`:""}</summary><div class="chips">${L.map(([c])=>`<button type="button" class="chip" data-spc="${esc(c)}" aria-pressed="${st.cat===c}">${esc(c)}</button>`).join("")}</div></details>`}).join("")}</div><div class="sub" style="margin-top:6px">Books me: <b>${esc(H.a)}</b> · ${H.t==="purchase"?"Purchase":H.t==="payment"?"Party payment":"Expense"}${st.site&&H.t==="expense"?" · site voucher":""}</div>`,"full")}
    ${fld("Detail (kis liye)",`<input id="spN" value="${esc(st.note)}" placeholder="${H.t==="purchase"?"jaise: 2 ton white powder coating":"jaise: bike petrol Gurgaon site"}">`,"full")}
    ${fld("Kiske account se",`<div class="chips">${hs.map(h=>`<button type="button" class="chip" data-sph="${esc(h)}" aria-pressed="${st.h===h}">${esc(h)}</button>`).join("")}</div><div class="chips" style="margin-top:6px">${B.map(m=>`<button type="button" class="chip" data-spm="${esc(m)}" aria-pressed="${st.mode===m}">${esc(m)}</button>`).join("")}</div>`,"full")}`};
  openSheet({title:"📷 Scan & Pay",body:body(),foot:`<button class="btn ghost" type="button" id="spDone">Pay kar diya · record karo</button><button class="btn" type="button" id="spPay">Pay with UPI app →</button>`,onMount(r){const sb=r.querySelector("#sbody");
    const sync=()=>{const a=sb.querySelector("#spA"),n=sb.querySelector("#spN");if(a)st.amt=a.value;if(n)st.note=n.value};
    sb.addEventListener("click",e=>{const t=e.target.closest("[data-spc],[data-sph],[data-spm],[data-sps]");if(!t)return;sync();if(t.dataset.spc)st.cat=t.dataset.spc;if(t.dataset.sph){st.h=t.dataset.sph;st.mode=""}if(t.dataset.spm)st.mode=t.dataset.spm;if(t.dataset.sps!=null)st.site=t.dataset.sps;const sc=sb.scrollTop;sb.innerHTML=body();sb.scrollTop=sc});
    r.querySelector("#spDone").onclick=()=>{sync();const a=Number(String(st.amt).replace(/[^\d.]/g,""))||0;if(!(a>0))return toast("Amount daalo",true);const pend={P,amt:a,note:st.note.trim(),cat:st.cat,site:st.site,h:st.h,mode:st.mode,at:Date.now()};LS.set("spPend",pend);spAfter(pend)};
    r.querySelector("#spPay").onclick=()=>{sync();const a=Number(String(st.amt).replace(/[^\d.]/g,""))||0;if(!(a>0))return toast("Amount daalo",true);
      const pend={P,amt:a,note:st.note.trim(),cat:st.cat,site:st.site,h:st.h,mode:st.mode,at:Date.now()};LS.set("spPend",pend);try{navigator.clipboard&&navigator.clipboard.writeText(P.pa)}catch(_){}location.href=spLink(P,a,st.note.trim()||st.cat);setTimeout(()=>{if(!document.hidden&&LS.get("spPend",null))spAfter(pend)},4000)}}})}
function spBook(p,utr){const nm=String(p.P.pn||p.P.pa).toUpperCase();const H=spHeadOf(p.cat||"Other kharcha");const j=p.site&&jobs.get(p.site);const note=[`UPI → ${p.P.pa}`,utr?"UTR "+utr:"",H.a].filter(Boolean).join(" · ").toUpperCase();
  if(H.t==="expense"&&j&&VC_CATS.includes(H.c)){openVoucher({date:today(),cat:H.c,amount:String(p.amt),detail:(p.note||H.c).toUpperCase(),payee:nm,tags:new Set([j.id]),holder:p.h,mode:p.mode||"UPI",note:[p.note,utr?"UTR "+utr:"",`UPI ${p.P.pa}`].filter(Boolean).join(" · ")});toast("Site voucher · Save karo");return}
  const d=newDraft(H.t);photo=null;dupArmed=null;draft=d;Object.assign(draft,{date:today(),amount:String(p.amt),mode:p.mode||"UPI",holder:p.h,note,ref:utr||""});
  if(H.t==="expense"){draft.category=H.c;draft.detail=(p.note||H.c).toUpperCase();draft.payee=nm;if(j){draft.site=j.customer||"";draft.jobId=j.id}}
  else if(H.t==="purchase"){draft.category=H.c;draft.party=nm;draft.paid=String(p.amt);if(j){draft.site=j.customer||""}}
  else{draft.party=nm}
  renderEntryForm();toast("Sab bhar diya · check karke Save karo")}
function spAfter(p){if(document.getElementById("spYes"))return;try{if(/scan/.test(location.hash))history.replaceState(null,"",location.pathname+location.search)}catch(_){}const H=spHeadOf(p.cat||"");const j=p.site&&jobs.get(p.site);
  openSheet({title:"Payment ho gaya?",body:`<div class="spto"><span>₹</span><div><b>${fmt(Math.round(p.amt*100))} → ${esc(p.P.pn||p.P.pa)}</b><span class="sub">${esc(H.a||"")}${j?" · "+esc(j.customer)+" ("+esc(billNo(j.id))+")":""}${p.note?" · "+esc(p.note):""}</span></div></div>
    ${fld("UPI reference / UTR",`<input id="spU" inputmode="numeric" placeholder="UPI app me 12 ank ka number">`,"full","Bank statement se match karne me kaam aata hai")}<p class="sub">UPI app me "Success" dikha ho tabhi haan dabao.</p>`,
    foot:`<button class="btn ghost" type="button" id="spNo">❌ Nahi hua</button><button class="btn ghost" type="button" id="spCp">📋 UPI ID copy</button><button class="btn ghost" type="button" id="spRe">↻ Dobara pay</button><button class="btn" type="button" id="spYes">✅ Ho gaya · Lekha me chadhao</button>`,
    onMount(r){r.querySelector("#spNo").onclick=()=>{LS.set("spPend",null);closeSheet();toast("Theek hai, kuch nahi chadha")};r.querySelector("#spRe").onclick=()=>{location.href=spLink(p.P,p.amt,p.note||p.cat)};r.querySelector("#spCp").onclick=async()=>{try{await navigator.clipboard.writeText(p.P.pa);toast("✓ "+p.P.pa+" copy · UPI app me paste karke pay karo")}catch(_){toast(p.P.pa)}};
      r.querySelector("#spYes").onclick=()=>{const utr=r.querySelector("#spU").value.trim();LS.set("spPend",null);spBook(p,utr)}}})}
function spButton(){if(document.getElementById("spBtn"))return;const b=document.createElement("button");b.id="spBtn";b.type="button";b.textContent="📷 Scan & Pay";b.onclick=spOpen;b.style.cssText="position:fixed;right:12px;bottom:calc(132px + env(safe-area-inset-bottom,0px));z-index:40;border:1.5px solid #c9a227;background:#fff8e6;color:#0e0d0b;font:800 14px -apple-system,Segoe UI,sans-serif;padding:10px 14px;border-radius:999px;box-shadow:0 8px 22px rgba(0,0,0,.2);cursor:pointer";document.body.appendChild(b)}
document.addEventListener("visibilitychange",()=>{if(document.hidden||LK_SYNC)return;const p=LS.get("spPend",null);if(p&&Date.now()-p.at<30*60000&&!sheetOpen)spAfter(p)});
(()=>{const st=document.createElement("style");st.textContent=".spbox{position:relative;border-radius:18px;overflow:hidden;background:#000;aspect-ratio:1/1}.spbox video{width:100%;height:100%;object-fit:cover}.spfr{position:absolute;inset:18%;border:3px solid #e8cf8a;border-radius:18px;box-shadow:0 0 0 999px rgba(0,0,0,.35)}.spto{display:flex;gap:12px;align-items:center;background:var(--bg);border-radius:14px;padding:12px;margin-bottom:12px}.spto>span{flex:none;width:44px;height:44px;border-radius:50%;background:#0e0d0b;color:#e8cf8a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px}.spto b{display:block;font-size:16px}.spsites{display:grid;grid-template-columns:1fr 1fr;gap:8px}.spsite{text-align:left;border:1.5px solid var(--line2);background:var(--panel);border-radius:12px;padding:10px;font:inherit;color:inherit;cursor:pointer;min-height:56px}.spsite b{display:block;font-size:14px}.spsite span{font-size:11.5px;color:var(--muted)}.spsite[aria-pressed=true]{border-color:var(--gold);background:var(--goldsoft)}.sphead details{border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin-bottom:6px}.sphead summary{font-weight:700;font-size:14px;cursor:pointer}.sphead .chips{margin-top:8px}#sheetRoot:not(:empty)~#svBack{display:none!important}";document.head.appendChild(st)})();
window.svBackHandler=()=>{if(LK_SYNC)return false;if(sheetOpen){closeSheet();return true}if(view!=="home"){setView("home");return true}return false};window.svBackUp=()=>{location.href="../"};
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
