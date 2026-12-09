/* LKT-SYNC START (inserted by tools/build_team.py – do not edit by hand) */
/* Owner side of the team tools. Runs only in the owner's Lekha.
   Mirror OUT (team can read):  lkt/jobs (direct SV Screens orders only, no ledger) · lkt/receipts (item rows of those) · lkt/config/warranty
   Team IN:  lkt/wc/<job>          warranty record → lk/jobs/<job>.wc (automatic)
             lkt/qreq/<uid>/<id>   quotation (numbered by the team from lkt/qseq) → lk/receipts/tq_<id> (automatic, as a normal quotation)
                                    "final" = customer confirmed → owner approves → Lekha's own Order-final (openConvert)
                                    visit charge paid → owner approves → Lekha's own visit entry (visitFromQuote)
             lkt/exp/<uid>/<id>    site kharcha → owner approves → Lekha's own Kharcha voucher (openVoucher) */
const LKT={rdb:null,last:{},timer:null,qreq:{},exp:{},on:false,qnext:0};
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
async function lktPush(){if(!LKT.rdb||!jobsReady)return;await lktApplyWc();await lktImportQ();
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
      if(fin){doc.recv=fin.chq?"":String(fin.adv||"");doc.modes=Number(fin.adv)>0?[fin.mode||"Cash"]:[];doc.chq=!!fin.chq;if(fin.iDate)doc.iDate=fin.iDate;doc.payDate=today()}
      delete doc.id;delete doc.updatedAt;const cmp=o=>{const x={...o};delete x.id;delete x.updatedAt;return JSON.stringify(x)};if(ex&&cmp(ex)===cmp(doc))continue;
      doc.updatedAt=new Date().toISOString();
      try{await db.collection("receipts").doc(rid).set(doc);rcRecs.set(rid,{...doc,id:rid});if(!q.rid)await LKT.rdb.ref(`lkt/qreq/${q.uid}/${q.id}`).update({rid})}catch(e){console.warn("lkt import",e)}}}finally{lktQBusy=false}lktBadge()}
/* ---- night approvals: order final · visit charge · site kharcha ---- */
function lktExpList(){const L=[];for(const uid in LKT.exp)for(const id in LKT.exp[uid]){const x=LKT.exp[uid][id];if(x&&x.status==="pending")L.push({uid,id,...x})}return L.sort((a,b)=>(a.at||0)-(b.at||0))}
function lktTodo(){const Q=lktQList().filter(q=>q.n&&q.status!=="approved");
  return {ord:Q.filter(q=>q.status==="final"),vis:Q.filter(q=>Number(q.d.visit)>0&&!q.visitOk),exp:lktExpList()}}
function lktBadge(){let b=document.getElementById("lktBar");const T=lktTodo();const n=T.ord.length+T.vis.length+T.exp.length;if(!n){if(b)b.remove();return}
  if(!b){b=document.createElement("button");b.id="lktBar";b.type="button";b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:40;background:#0e0d0b;color:#e8cf8a;border:1.5px solid #c9a227;font:800 14px -apple-system,Segoe UI,sans-serif;padding:11px 18px;border-radius:999px;box-shadow:0 10px 28px rgba(0,0,0,.35);cursor:pointer;max-width:92vw";b.onclick=lktOpenList;document.body.appendChild(b)}
  b.textContent=`✅ Team approvals: ${[T.ord.length?T.ord.length+" order":"",T.vis.length?T.vis.length+" visit charge":"",T.exp.length?T.exp.length+" kharcha":""].filter(Boolean).join(" · ")}`}
async function lktPhotos(id){try{const v=(await LKT.rdb.ref("lkt/expPhoto/"+id).get()).val()||{};return Object.values(v).filter(x=>typeof x==="string")}catch(_){return []}}
function lktOpenList(){const T=lktTodo();if(!(T.ord.length+T.vis.length+T.exp.length)){toast("Koi approval baaki nahi");return}
  const qRow=(q,kind)=>{const r=rcRecs.get("tq_"+q.id);const C=rcCalc(r||q.d);const f=q.final||{};return `<div class="pdrow" style="padding:10px 0;border-top:1px solid var(--line)"><span class="pdn"><b>${esc(q.d.customer||"")}</b><span class="sub">${esc(q.byName||"")} · Quotation ${esc(q.no||"")} · ${fmt(C.grand)}<br>${kind==="ord"?`Advance <b>${f.chq?"cancelled cheque":fmt(toPaise(f.adv)||0)}</b>${Number(f.adv)>0?" · "+esc(f.mode||"Cash"):""}${f.iDate?" · install "+esc(dLabel(f.iDate)):""}${f.note?" · "+esc(f.note):""}`:`Visit charge <b>${fmt(toPaise(q.d.visit)||0)}</b> · ${esc(q.d.vMode||"Cash")}`}</span></span>
    <span class="row" style="gap:6px">${r?`<button type="button" class="btn sm" data-lka="${kind}|${q.uid}|${q.id}">${kind==="ord"?"Order final karo":"Approve"}</button>`:`<span class="sub">sync ho raha hai…</span>`}<button type="button" class="btn sm ghost" data-lkr="${kind}|${q.uid}|${q.id}">Reject</button></span></div>`};
  const eRow=x=>`<div class="pdrow" style="padding:10px 0;border-top:1px solid var(--line)"><span class="pdn"><b>${fmt(toPaise(x.amount)||0)} · ${esc(x.cat)}</b><span class="sub">${esc(x.byName||"")} · ${esc(dLabel(x.date||today()))} · ${esc(x.site&&x.site.name||"General")}${x.site&&x.site.bill?" ("+esc(x.site.bill)+")":""}${x.note?"<br>"+esc(x.note):""}<br>${x.paid==="own"?"Apni jeb se diya – wapas dena hai":"Company cash se"}</span><span class="lkph" data-lkph="${x.id}"></span></span>
    <span class="row" style="gap:6px"><button type="button" class="btn sm" data-lka="exp|${x.uid}|${x.id}">Voucher banao</button><button type="button" class="btn sm ghost" data-lkr="exp|${x.uid}|${x.id}">Reject</button></span></div>`;
  openSheet({title:"✅ Team approvals",body:`${T.ord.length?`<h3 style="margin:0">📦 Order final (${T.ord.length})</h3><p class="sub" style="margin:2px 0 4px">Lekha ka apna "Order final" khulega · check karke save karo · sale aur advance wahin se judenge.</p>${T.ord.map(q=>qRow(q,"ord")).join("")}`:""}
    ${T.vis.length?`<h3 style="margin:14px 0 0">🧭 Visit charge (${T.vis.length})</h3>${T.vis.map(q=>qRow(q,"vis")).join("")}`:""}
    ${T.exp.length?`<h3 style="margin:14px 0 0">🧾 Site kharcha (${T.exp.length})</h3><p class="sub" style="margin:2px 0 4px">Lekha ka Kharcha voucher khulega, site tag hogi · Save karte hi voucher number lagega.</p>${T.exp.map(eRow).join("")}`:""}`,
    onMount(r){r.querySelectorAll("[data-lkph]").forEach(async el=>{const P=await lktPhotos(el.dataset.lkph);el.innerHTML=P.map(s=>`<a href="${s}" target="_blank" rel="noopener"><img src="${s}" alt="Photo" style="width:64px;height:64px;object-fit:cover;border-radius:10px;margin:6px 6px 0 0;border:1px solid var(--line)"></a>`).join("")});
      r.querySelectorAll("[data-lka]").forEach(b=>b.onclick=async()=>{const [k,uid,id]=b.dataset.lka.split("|");
        if(k==="ord"){openConvert("tq_"+id);return}
        if(k==="vis"){b.disabled=true;try{await visitFromQuote({...rcRecs.get("tq_"+id),id:"tq_"+id});await LKT.rdb.ref(`lkt/qreq/${uid}/${id}`).update({visitOk:Date.now()});toast("✓ Visit charge hisaab me");lktOpenList()}catch(e){b.disabled=false;toast("Save nahi hua: "+(e&&e.code||e),true)}return}
        const x=LKT.exp[uid]&&LKT.exp[uid][id];if(!x)return;const cat=VC_CATS.includes(x.cat)?x.cat:"Other kharcha";const jid=x.site&&x.site.jobId&&jobs.get(x.site.jobId)?x.site.jobId:"";
        openVoucher({date:x.date||today(),cat,amount:String(x.amount||""),detail:String(x.detail||x.cat||"").toUpperCase(),payee:String(x.byName||"").toUpperCase(),tags:new Set(jid?[jid]:[]),note:[x.site&&!jid?x.site.name:"",x.note,x.paid==="own"?"APNI JEB SE":""].filter(Boolean).join(" · "),_lkexp:{uid,id}})});
      r.querySelectorAll("[data-lkr]").forEach(b=>b.onclick=()=>{const [k,uid,id]=b.dataset.lkr.split("|");
        openSheet({title:"Reject",body:fld("Wajah (team ko dikhegi)",`<input id="lkqWhy" placeholder="jaise: bill photo saaf nahi">`,"full"),foot:`<button class="btn" type="button" id="lkqGo">Reject</button>`,onMount(r2){r2.querySelector("#lkqGo").onclick=async()=>{const why=r2.querySelector("#lkqWhy").value.trim()||"Owner ne reject kiya";
          try{const path=k==="exp"?`lkt/exp/${uid}/${id}`:`lkt/qreq/${uid}/${id}`;const up=k==="exp"?{status:"rejected",why}:k==="vis"?{visitOk:-1,visitWhy:why}:{status:"saved",finalWhy:why,final:null};await LKT.rdb.ref(path).update({...up,dAt:Date.now()});toast("Reject ho gaya");lktOpenList()}catch(e){toast("Save nahi hua: "+(e&&e.code||e),true)}}}})})}})}
async function lktExpDone(ref,vno,eid){try{await LKT.rdb.ref(`lkt/exp/${ref.uid}/${ref.id}`).update({status:"approved",vno,eid,dAt:Date.now()});toast("✓ "+vno+" · team ko dikh gaya")}catch(e){console.warn("lkt exp",e)}}
function lktStart(){if(LKT.on)return;LKT.on=true;try{LKT.rdb=firebase.database()}catch(_){return}
  LKT.rdb.ref("lkt/wc").on("value",lktApplyWc,e=>console.warn("lkt wc",e&&e.code));
  LKT.rdb.ref("lkt/qreq").on("value",s=>{LKT.qreq=s.val()||{};lktBadge();lktSchedule()},e=>console.warn("lkt qreq",e&&e.code));
  LKT.rdb.ref("lkt/exp").on("value",s=>{LKT.exp=s.val()||{};lktBadge()},e=>console.warn("lkt exp",e&&e.code));
  LKT.rdb.ref("lkt/qseq").on("value",s=>{const v=s.val()||{};LKT.qnext=Number(v.next)||0},()=>{});
  setInterval(lktPush,60000);lktSchedule();if(/qappr/.test(location.hash))setTimeout(lktOpenList,3500)}
const _lktQR=queueRender;queueRender=function(){lktSchedule();return _lktQR.apply(this,arguments)};
/* LKT-SYNC END */
