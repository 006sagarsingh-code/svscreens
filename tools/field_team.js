// ================= TEAM TOOLS (warranty certificate · quotation) – see tools/build_team.py =================
// Installation team: warranty certificate (only direct SV Screens orders, from Lekha's team mirror).
// Sales team: quotation for their own customer → owner approves in Lekha → number + PDF.
function teamTool(mode,s){try{sessionStorage.setItem("svs-tpref",JSON.stringify(s?{mode,name:s.name||"",mob:s.mob||s.tel||"",addr:s.addr||"",stop:s.id||"",work:s.work||""}:{mode}))}catch(e){}location.href="lekha/team.html#"+mode}
(()=>{const st=document.createElement("style");st.textContent=".ttool{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:1.5px solid #c9a227;background:#fffbef;border-radius:16px;padding:14px;margin-bottom:12px;font:inherit;color:inherit;cursor:pointer}.ttool i{font-style:normal;font-size:26px}.ttool b{display:block;font-size:15px}.ttool span{font-size:12.5px;color:var(--mute)}.ttool em{margin-left:auto;font-style:normal;font-size:20px;color:#9c7a2c}";document.head.appendChild(st)})();
const _renderJobT=renderJob;renderJob=function(slug,id){_renderJobT(slug,id);const f=stopById(id);const s=f&&f.s;if(!s||!$("jBack"))return;
  const card=isInst(slug)?(isComp(s)?"":`<button class="ttool anim" id="jWC"><i>🛡</i><div><b>Warranty certificate</b><span>After installation – direct SV Screens customers only</span></div><em>›</em></button>`)
    :isComp(s)?"":`<button class="ttool anim" id="jQT"><i>🧮</i><div><b>Make quotation</b><span>Name, mobile & address filled in · owner approves</span></div><em>›</em></button>`;
  const pyb=isComp(s)?"":`<button class="ttool anim" id="jPY"><i>💰</i><div><b>Payment from customer</b><span>Received (cash / UPI to Sagar or Vikas) or not paid</span></div><em>›</em></button>`;
  const kh=`<button class="ttool anim" id="jEX"><i>₹</i><div><b>Kharcha / purchase for this site</b><span>Petrol, silicone, porter… with bill photo · owner approves</span></div><em>›</em></button>`;
  {const c=document.querySelector("#view .card:nth-of-type(2)");if(c)c.insertAdjacentHTML("afterend",card+pyb+kh)}
  if($("jPY"))$("jPY").onclick=()=>teamTool("pay",s);
  if($("jEX"))$("jEX").onclick=()=>teamTool("exp",s);
  if($("jWC"))$("jWC").onclick=()=>teamTool("wc",s);if($("jQT"))$("jQT").onclick=()=>teamTool("q",s);if($("jQ"))$("jQ").onclick=()=>teamTool("q",s)};
const _renderExecT=renderExec;renderExec=function(slug){_renderExecT(slug);if(JOPEN||TTAB!=="home"||!execBy(slug)||isFactory(slug))return;
  if($("tQuote"))$("tQuote").onclick=()=>teamTool("q");
  const v=$("view");if(!v||$("tTool"))return;const nxt=v.querySelector(".sec")||v.querySelector(".tstats");
  const h=isInst(slug)?`<button class="ttool anim" id="tTool"><i>🛡</i><div><b>Warranty certificates</b><span>Make & send after installation</span></div><em>›</em></button>`:`<button class="ttool anim" id="tTool"><i>🧮</i><div><b>My quotations</b><span>Make new · see approved · download PDF</span></div><em>›</em></button>`;
  const h3=`<button class="ttool anim" id="tPay"><i>💰</i><div><b>Payments & cash with me</b><span>Record payment · hand over cash</span></div><em>›</em></button>`;const h2=`<button class="ttool anim" id="tExp"><i>₹</i><div><b>My kharcha</b><span>Add petrol / purchase · see approved vouchers</span></div><em>›</em></button>`;
  if(nxt)nxt.insertAdjacentHTML("beforebegin",h+h3+h2);else v.insertAdjacentHTML("beforeend",h+h3+h2);$("tPay").onclick=()=>teamTool("pay");$("tTool").onclick=()=>teamTool(isInst(slug)?"wc":"q");$("tExp").onclick=()=>teamTool("exp")};
const _renderQuoteT=renderQuote;renderQuote=function(){if(!isOwner){view="exec";teamTool("q");return}return _renderQuoteT()};
// team can only open its own screens – everything else is owner-only
const _renderT=render;render=function(){if(!isOwner&&session&&!["exec","quote","auth","splash","verify","profile","pending","perm"].includes(view))view="exec";return _renderT.apply(this,arguments)};
// owner: team quotations waiting for approval
let TQ_N=0,TX_N=0,TQ_ON=false;
function tqSubscribe(){if(TQ_ON||!isOwner)return;TQ_ON=true;const XC={exp:0,pay:0,csub:0};["exp","pay","csub"].forEach(k=>RDB.ref("lkt/"+k).on("value",s=>{const v=s.val()||{};let n=0;for(const u in v)for(const id in v[u])if(v[u][id]&&v[u][id].status==="pending"&&v[u][id].kind!=="notpaid")n++;XC[k]=n;n=XC.exp+XC.pay+XC.csub;const ch=n!==TX_N;TX_N=n;if(ch&&view==="owner"&&!$("mask").classList.contains("on"))render()},()=>{}));RDB.ref("lkt/qreq").on("value",s=>{const v=s.val()||{};let n=0;for(const u in v)for(const id in v[u])if(v[u][id]&&v[u][id].status==="final")n++;for(const u in v)for(const id in v[u]){const q=v[u][id];if(q&&Number(q.d&&q.d.visit)>0&&!q.visitOk&&q.status!=="approved")n++}const ch=n!==TQ_N;TQ_N=n;if(ch&&view==="owner"&&!$("mask").classList.contains("on"))render()},()=>{})}
const _ownerAlertsT=ownerAlerts;ownerAlerts=function(){tqSubscribe();const A=_ownerAlertsT();if(TQ_N+TX_N)A.unshift({c:"y",t:`✅ Team approvals waiting – ${[TQ_N?TQ_N+" order/visit":"",TX_N?TX_N+" payment/kharcha":""].filter(Boolean).join(" · ")}`,go:"lekhaq"});A.push({c:"b",t:"🤖 Vihaan – full business check: score, mistakes, suggestions",go:"vihaan"});A.push({c:"b",t:"📷 Scan & Pay – any UPI QR, entry goes into Lekha",go:"scanpay"});return A};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-go="lekhaq"],[data-go="vihaan"],[data-go="scanpay"]');if(b){e.stopPropagation();e.preventDefault();location.href=b.dataset.go==="vihaan"?"lekha/#vihaan":b.dataset.go==="scanpay"?"lekha/#scan":"lekha/#qappr"}},true);
// owner: keep the team mirror fresh without opening Lekha (hidden Lekha in sync mode) + 9 PM Vihaan report
let LKS_ON=false;function lkSyncStart(){if(LKS_ON||!isOwner)return;LKS_ON=true;const mk=()=>{let f=document.getElementById("lkSync");if(f)f.remove();f=document.createElement("iframe");f.id="lkSync";f.src="lekha/?sync=1";f.setAttribute("aria-hidden","true");f.tabIndex=-1;f.style.cssText="position:fixed;width:1px;height:1px;left:-10px;top:-10px;border:0;opacity:0;pointer-events:none";document.body.appendChild(f)};
  setTimeout(mk,6000);setInterval(()=>{if(!document.hidden)mk()},15*60000)}
const _ownerAlertsS=ownerAlerts;ownerAlerts=function(){lkSyncStart();const A=_ownerAlertsS();const h=new Date().getHours();let seen="";try{seen=localStorage.getItem("svs-rep")||""}catch(e){}
  if(h>=21&&seen!==TODAY)A.unshift({c:"b",t:"📊 Aaj ki Vihaan report ready – collection, cash, kharcha, kal ka kaam",go:"vhrep"});return A};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-go="vhrep"]');if(b){e.stopPropagation();e.preventDefault();try{localStorage.setItem("svs-rep",TODAY)}catch(_){}location.href="lekha/#report"}},true);
// ---------- fingerprint lock toggle + professional back button (tools/applock.js) ----------
window.svBackHandler=function(){if($("camOv")){$("camOv").querySelector("#camX").click();return true}
  if($("mask")&&$("mask").classList.contains("on")){closeSheet();return true}
  if(typeof JOPEN!=="undefined"&&JOPEN){JOPEN=null;render();return true}
  if(view==="exec"&&typeof TTAB!=="undefined"&&TTAB!=="home"){TTAB="home";render();return true}
  if(isOwner&&view!=="owner"&&!["auth","splash","verify","profile","pending","perm"].includes(view)){view=["updates","att","coll","quote","perf","access"].includes(view)?"more":"owner";render();return true}
  return false};
const _onAuthL=onAuth;onAuth=async function(u){try{SVLock.login(!!(u&&!u.isAnonymous))}catch(e){}return _onAuthL(u)};
function lockRow(){if(!window.SVLock||!SVLock.native)return "";const on=SVLock.enabled();return `<div class="card anim"><h3>🔒 Fingerprint lock</h3><div class="srow"><span>App kholte hi fingerprint / screen lock maangega</span><button class="mini" id="lkTg" style="background:${on?"#16a34a":"#e5e7eb"};color:${on?"#fff":"#111"}">${on?"ON":"OFF"}</button></div></div>`}
function lockBind(){const b=$("lkTg");if(b)b.onclick=async()=>{const ok=await SVLock.set(!SVLock.enabled());if(ok)toast(SVLock.enabled()?"🔒 Fingerprint lock ON":"Fingerprint lock OFF");render()}}
const _renderTMeL=renderTMe;renderTMe=function(slug){_renderTMeL(slug);const v=$("view");if(v&&!$("lkTg")){v.insertAdjacentHTML("afterbegin",'<div id="lkWrap"></div>');const w=$("lkWrap");w.outerHTML=lockRow();const c=v.querySelector(".card:nth-of-type(2)");if(c&&$("lkTg")){c.insertAdjacentElement("beforebegin",$("lkTg").closest(".card"))}}lockBind()};
const _renderMoreL=renderMore;renderMore=function(){_renderMoreL();const v=$("view");if(v&&isOwner&&!$("lkTg")){const h=lockRow();if(h){const pg=v.querySelector(".mitem");if(pg)pg.insertAdjacentHTML("beforebegin",h);else v.insertAdjacentHTML("beforeend",h)}}lockBind()};
// ---------- notifications (tools/notify.js): owner uid, job-assigned alerts, deep links ----------
const _onAuthN=onAuth;onAuth=async function(u){const r=await _onAuthN(u);try{if(u&&isOwner&&window.SVN)SVN.setOwner(u.uid)}catch(e){}return r};
const _addStopN=addStop;addStop=async function(slug,date,s){const r=await _addStopN(slug,date,s);try{if(isOwner&&window.SVN)SVN.toSlug(slug,{title:`🗓 New job · ${niceDay(date)}${s.time?" · "+s.time:""}`,body:`${s.name||""} · ${s.addr||""}${s.collect?" · collect "+rup(s.collect):""}`,url:"./#t=jobs",kind:"job",wa:(CONF.phones||{}).owner||""})}catch(e){}return r};
function svHashGo(){const m=location.hash.match(/#t=(home|jobs|att|me)/);if(m&&session&&!isOwner){TTAB=m[1];JOPEN=null;view="exec";render();history.replaceState(null,"",location.pathname)}
  const o=location.hash.match(/#v=(owner|map|jobs|leads|more|updates|att|coll|perf|access)/);if(o&&isOwner){view=o[1];render();history.replaceState(null,"",location.pathname)}}
window.addEventListener("hashchange",svHashGo);setInterval(()=>{if(/#[tv]=/.test(location.hash))svHashGo()},1500);
/* ===== 🔒 customer tracking: public per-visit copy (pub/<stopId>) so customers never see other customers' data ===== */
const PUB_LAST={};function pubDoc(x,t,s){const T=t||{};const ts=T.stops||{};const st={};const all=(x.stops||[]).filter(Boolean);
  for(const y of all){const e=ts[y.id]||{};st[y.id]={arr:e.arr||0,dep:e.dep||0}}
  return {d:x.date,e:x.exec,at:Date.now(),me:{id:s.id,time:s.time||"",ll:s.ll||null,name:String(s.name||"").split(" ")[0],ord:s.ord??99,cancelled:!!s.cancelled,movedTo:s.movedTo||""},
    others:all.filter(y=>y.id!==s.id).map(y=>({id:y.id,ord:y.ord??99,cancelled:!!y.cancelled,movedTo:y.movedTo?1:0})),tr:{start:T.start?1:0,finish:T.finish?1:0,stops:st}}}
function pubSync(){try{if(typeof ROUTES!=="object"||!window.RDB)return;const me=(typeof PROFILE!=="undefined"&&PROFILE&&PROFILE.slug)||"";if(!isOwner&&!me)return;
  const from=new Date(Date.now()-864e5).toLocaleDateString("en-CA");
  for(const k in ROUTES){const x=ROUTES[k];if(!x||!x.date||x.date<from)continue;if(!isOwner&&x.exec!==me)continue;
    for(const s of (x.stops||[]).filter(Boolean)){if(!s.id||/[.#$\[\]\/]/.test(s.id))continue;const d=pubDoc(x,TRIPS[k],s);const sig=JSON.stringify({...d,at:0});if(PUB_LAST[s.id]===sig)continue;PUB_LAST[s.id]=sig;RDB.ref("pub/"+s.id).set(d).catch(()=>{delete PUB_LAST[s.id]})}}}catch(e){console.warn("pub",e)}}
const PUB_ON=false;/* turns on together with the new Firebase rules */setInterval(()=>{if(PUB_ON&&typeof DATA_ON!=="undefined"&&DATA_ON)pubSync()},20000);
/* ===== 🔗 One chain: Lekha order (approved) → field app order → schedule → installed → Lekha "Complete" approval ===== */
let LKJ_BUSY=false,LKJ_LAST=0;
async function lkJobsImport(){if(LKJ_BUSY||!isOwner||!PRIV_ON||!window.RDB)return;if(Date.now()-LKJ_LAST<90000)return;LKJ_BUSY=true;LKJ_LAST=Date.now();
  try{const [js,rs,ms]=await Promise.all([RDB.ref("lk/jobs").get(),RDB.ref("lk/receipts").get(),RDB.ref("lkt/jobs").get()]);const J=js.val()||{},R=rs.val()||{},M=ms.val()||{};
    const dec=v=>{try{return JSON.parse(v&&v.j||"null")}catch(_){return null}};const rows={};for(const k in R){const r=dec(R[k]);if(r&&r.jobId&&r.type==="order"&&!r.void)rows[r.jobId]=r}
    const F=PRIV.jobs||{};const byLk={},byMob={};for(const id in F){const f=F[id];if(!f)continue;if(f.lkId)byLk[f.lkId]=id;else if(f.mob&&!["installed","cancelled"].includes(f.status))byMob[f.mob]=id}
    for(const lid in J){const j=dec(J[lid]);if(!j||j.kind!=="order")continue;const fid=byLk[lid];
      if(j.status==="cancelled"||j.status==="removed"){if(fid&&!["installed","cancelled"].includes(F[fid].status))await privUpd("jobs/"+fid,{status:"cancelled",lkNote:"Lekha me cancel"});continue}
      if(j.status!=="open"||fid)continue;
      const mob=String(j.phone||"").replace(/\D/g,"").slice(-10);if(mob.length<10)continue;
      if(byMob[mob]){await privUpd("jobs/"+byMob[mob],{lkId:lid});continue}
      const rc=rows[lid];const items=rc&&rc.rows?rc.rows.map(x=>[x.loc,`${x.w} x ${x.h} cm`,x.d,x.col,Number(x.q)>1?x.q+" PCS":""].filter(Boolean).join(" – ")).join("\n"):(j.details||j.product||"");
      const m=(M[lid]||{})._m||{};const mats=j.materials||[];const ready=mats.length&&mats.every(x=>x.ok);
      const o={name:String(j.customer||"").toUpperCase(),mob,addr:j.address||"",items:items.toUpperCase(),source:j.source==="Dealer"?(j.dealer||"Dealer"):"Direct",product:j.product||"Pleated Mosquito Mesh Door",
        total:Math.round((m.val||0)/100),adv:Math.round((m.got||0)/100),orderDate:j.orderDate||TODAY,due:j.dueDate||addDays(TODAY,7),note:["LEKHA",j.ordNo?"ORDER "+j.ordNo:"",j.dealer||""].filter(Boolean).join(" · "),
        status:"production",created:Date.now(),mat:ready?Object.fromEntries(MAT.map(([k])=>[k,true])):{},lkId:lid};
      await privSet("jobs/lk_"+lid.replace(/[.#$\[\]\/]/g,"_"),o)}}
  catch(e){console.warn("lk→field",e)}finally{LKJ_BUSY=false}}
setInterval(()=>{if(!document.hidden)lkJobsImport()},30000);setTimeout(lkJobsImport,6000);
