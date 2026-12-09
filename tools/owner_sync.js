/* LKT-SYNC START (inserted by tools/build_team.py – do not edit by hand) */
/* Owner side: mirrors only what the team needs into "lkt/" and brings team work back.
   lkt/jobs      – direct SV Screens orders (never dealer: Aerova / Nexora / Living), no ledger
   lkt/receipts  – only the item rows of those orders (needed for the warranty product/colour)
   lkt/config/warranty – certificate settings
   lkt/wc/<job>  – warranty records written by installers → copied into lk/jobs/<job>.wc
   lkt/qreq/<uid>/<id> – quotations made by sales execs → owner approves here (number given at approval) */
const LKT={rdb:null,last:{},timer:null,qreq:{},on:false};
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
async function lktPush(){if(!LKT.rdb||!jobsReady)return;if(LKT.wcRaw&&Object.keys(LKT.wcRaw).length)await lktApplyWc();const {J,R}=lktBuild();const up={};
  const put=(path,obj)=>{const s=JSON.stringify(obj);if(LKT.last[path]===s)return;LKT.last[path]=s;up[path]=obj};
  const enc=o=>{const x={};for(const k in o)x[k]=lktEnc(o[k]);return x};
  put("jobs",enc(J));put("receipts",enc(R));put("config/warranty",lktEnc(wcCfg));
  for(const p in up){try{await LKT.rdb.ref("lkt/"+p).set(Object.keys(up[p]).length?up[p]:null)}catch(e){delete LKT.last[p];console.warn("lkt push",p,e&&e.code)}}}
function lktSchedule(){clearTimeout(LKT.timer);LKT.timer=setTimeout(lktPush,3000)}
let lktWcBusy=false;
async function lktApplyWc(snap){if(snap)LKT.wcRaw=snap.val()||{};if(!jobsReady||lktWcBusy)return;lktWcBusy=true;try{await lktApplyWc0(LKT.wcRaw||{})}finally{lktWcBusy=false}}
async function lktApplyWc0(v){for(const id in v){const wc=lktDec(v[id]);const j=jobs.get(id);if(!wc||!j)continue;
    const cur=JSON.stringify(j.wc||{}),nxt=JSON.stringify(wc);
    if(cur!==nxt){const ok=await jobUpdate(id,{wc},{t:"Warranty certificate – team "+(wc.byName||""),by:wc.byName||"team"});if(!ok)continue}
    try{await LKT.rdb.ref("lkt/wc/"+id).remove()}catch(_){}}}
/* ---- quotation approvals ---- */
function lktPending(){const L=[];for(const uid in LKT.qreq)for(const id in LKT.qreq[uid]){const q=LKT.qreq[uid][id];if(q&&q.status==="pending")L.push({uid,id,...q})}return L.sort((a,b)=>(a.at||0)-(b.at||0))}
function lktBadge(){let b=document.getElementById("lktBar");const L=lktPending();if(!L.length){if(b)b.remove();return}
  if(!b){b=document.createElement("button");b.id="lktBar";b.type="button";b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:40;background:#0e0d0b;color:#e8cf8a;border:1.5px solid #c9a227;font:800 14px -apple-system,Segoe UI,sans-serif;padding:11px 18px;border-radius:999px;box-shadow:0 10px 28px rgba(0,0,0,.35);cursor:pointer;max-width:92vw";b.onclick=lktOpenList;document.body.appendChild(b)}
  b.textContent=`📝 ${L.length} team quotation${L.length>1?"s":""} waiting for approval · Review`}
function lktOpenList(){const L=lktPending();if(!L.length){toast("No quotation waiting");return}
  openSheet({title:"📝 Team quotations · approval",body:`<p class="sub" style="margin:0 0 10px">Number is given only when you approve (Save). You can change anything before saving.</p>${L.map(q=>{let C={grand:0,area:0};try{C=rcCalc(q.d)}catch(_){}return `<div class="pdrow" style="padding:10px 0;border-top:1px solid var(--line)"><span class="pdn"><b>${esc(q.d.customer||"")}</b><span class="sub">${esc(q.byName||"")} · ${esc(fmtPhone(q.d.phone||""))} · ${esc(dLabel(String(q.d.date||today())))}<br>${esc(String(q.d.band||"").split("  -")[0])} · ${C.area.toFixed(2)} sq.ft · <b>${fmt(C.grand)}</b>${q.note?`<br>📝 ${esc(q.note)}`:""}</span></span><span class="row" style="gap:6px"><button type="button" class="btn sm" data-lkqok="${q.uid}|${q.id}">Review &amp; approve</button><button type="button" class="btn sm ghost" data-lkqno="${q.uid}|${q.id}">Reject</button></span></div>`}).join("")}`,
    onMount(r){r.querySelectorAll("[data-lkqok]").forEach(b=>b.onclick=()=>{const [uid,id]=b.dataset.lkqok.split("|");const q=LKT.qreq[uid]&&LKT.qreq[uid][id];if(!q)return;
        const pref={...JSON.parse(JSON.stringify(q.d)),type:"quote",no:String(rcNextNo()),os:0,_qreq:{uid,id,by:q.byName||""}};delete pref.id;openReceipt(pref);toast("Check the quotation, then tap Save or ⬇ PDF to approve")});
      r.querySelectorAll("[data-lkqno]").forEach(b=>b.onclick=()=>{const [uid,id]=b.dataset.lkqno.split("|");
        openSheet({title:"Reject quotation",body:fld("Reason (team will see it)",`<input id="lkqWhy" placeholder="e.g. rate wrong, size re-check">`,"full"),foot:`<button class="btn" type="button" id="lkqGo">Reject</button>`,onMount(r2){r2.querySelector("#lkqGo").onclick=async()=>{const why=r2.querySelector("#lkqWhy").value.trim()||"Rejected by owner";
          try{await LKT.rdb.ref(`lkt/qreq/${uid}/${id}`).update({status:"rejected",why,dAt:Date.now()});toast("Rejected");closeSheet()}catch(e){toast("Could not save: "+(e&&e.code||e),true)}}}})})}})}
async function lktApproved(doc,rid){const q=doc._qreq;if(!q||!LKT.rdb)return;
  try{const fin={...doc,id:rid};await LKT.rdb.ref(`lkt/qreq/${q.uid}/${q.id}`).update({status:"approved",no:rcLabel(doc),rid,fin:JSON.stringify(fin),dAt:Date.now()});toast("✓ Approved · team can now download "+rcLabel(doc))}catch(e){toast("Approved in Lekha, but team copy not updated: "+(e&&e.code||e),true)}}
function lktStart(){if(LKT.on)return;LKT.on=true;try{LKT.rdb=firebase.database()}catch(_){return}
  LKT.rdb.ref("lkt/wc").on("value",lktApplyWc,e=>console.warn("lkt wc",e&&e.code));
  LKT.rdb.ref("lkt/qreq").on("value",s=>{LKT.qreq=s.val()||{};lktBadge()},e=>console.warn("lkt qreq",e&&e.code));
  setInterval(lktPush,60000);lktSchedule();if(/qappr/.test(location.hash))setTimeout(lktOpenList,2500)}
const _lktQR=queueRender;queueRender=function(){lktSchedule();return _lktQR.apply(this,arguments)};
/* LKT-SYNC END */
