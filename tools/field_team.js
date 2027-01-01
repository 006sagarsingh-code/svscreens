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
const _renderExecT=renderExec;renderExec=function(slug){_renderExecT(slug);if(JOPEN||TTAB!=="home"||!execBy(slug)||isFactory(slug)||(simpleOn()&&isInst(slug)))return;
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
/* ===== 🔒 customer tracking: public per-visit copy (pub/<stopId>). It holds ONLY this one visit: no other customer's id, no team list, no note, no amount ===== */
const PUB_LAST={};
/* where the team is heading right now, in the app's own order: only that customer sees "on the way" and the live map */
function pubNext(slug){try{const T=tripToday(slug);if(!T.start||T.finish)return "";const L=todayList(slug),i=nextIdx(slug,L);return i<0?"":String(L[i].id||"")}catch(e){return ""}}
/* the person who visits: travels with the visit, so the customer page never needs the team list */
function pubWho(slug){const C=(typeof CONF==="object"&&CONF)||{};if(!C.phones&&!C.roster)return null;const r=(C.roster||{})[slug]||{},E=execBy(slug)||{};
  return {n:String(r.name||E.name||""),k:KIND(slug),ph:String((C.phones||{})[slug]||"").replace(/\D/g,"").slice(-10),veh:r.veh||null,rv:(typeof BRAND==="object"&&BRAND&&BRAND.review)||""}}
function pubDoc(x,t,s,nx){const T=t||{},e=(T.stops||{})[s.id]||{},at=v=>v&&v.at?{at:v.at}:0,off=!!(s.cancelled||s.movedTo||e.dep||s.done);
  const d={d:x.date,e:x.exec,at:Date.now(),me:{id:s.id,time:s.time||"",ll:s.ll||null,name:String(s.name||"").split(" ")[0],addr:String(s.addr||"").slice(0,90),work:prodOf(s),mob:(m=>m.length===10?m.slice(0,2)+"xxxxx"+m.slice(7):"")(String(s.mob||"").replace(/\D/g,"").slice(-10)),ord:s.ord??99,cancelled:!!s.cancelled,movedTo:s.movedTo||""},
    others:null,tr:{start:T.start?1:0,finish:T.finish?1:0,nx:nx&&nx===s.id?1:0,stops:{[s.id]:{arr:at(e.arr),dep:at(e.dep)||(s.done?{at:s.done.at||1}:0)}}}};
  const w=pubWho(x.exec);if(w)d.x=w;if(off)d.lv=null;return d}
/* the live dot goes only to the visit the team is heading to */
function pubLive(slug,lat,lng){const id=pubNext(slug);if(!id||/[.#$\[\]\/]/.test(id))return;const v={lat:+(+lat).toFixed(5),lng:+(+lng).toFixed(5),at:Date.now(),date:TODAY};
  const web=()=>RDB.ref("pub/"+id+"/lv").set(v).catch(()=>{});if(typeof gpsnHttp==="function"&&gpsnHttp())gpsnSend("pub/"+id+"/lv","PUT",v).then(ok=>{if(!ok)web()});else web()}
function pubSync(){try{if(typeof ROUTES!=="object"||!window.RDB)return;const me=(typeof PROFILE!=="undefined"&&PROFILE&&PROFILE.slug)||"";if(!isOwner&&!me)return;
  const from=new Date(Date.now()-864e5).toLocaleDateString("en-CA");
  const NX={};for(const k in ROUTES){const x=ROUTES[k];if(!x||!x.date||x.date<from)continue;if(!isOwner&&x.exec!==me)continue;const nx=x.date===TODAY||x.date<TODAY?(NX[x.exec]??(NX[x.exec]=pubNext(x.exec))):"";
    for(const s of (x.stops||[]).filter(Boolean)){if(!s.id||/[.#$\[\]\/]/.test(s.id))continue;const d=pubDoc(x,TRIPS[k],s,nx);const sig=JSON.stringify({...d,at:0});if(PUB_LAST[s.id]===sig)continue;PUB_LAST[s.id]=sig;RDB.ref("pub/"+s.id).update(d).catch(()=>{delete PUB_LAST[s.id]})}}
  if(isOwner&&typeof PRIV==="object"&&PRIV&&PRIV.jobs){for(const id in PRIV.jobs){const j=PRIV.jobs[id];if(!j||!j.stopId||/[.#$\[\]\/]/.test(j.stopId))continue;const pay=j.dealer?{dealer:1}:(j.lkCol!=null?{col:Math.max(0,j.lkCol)}:null);if(!pay)continue;const sig=JSON.stringify(pay);if(PUB_LAST["$"+j.stopId]===sig)continue;PUB_LAST["$"+j.stopId]=sig;RDB.ref("pub/"+j.stopId+"/pay").set(pay).catch(()=>{delete PUB_LAST["$"+j.stopId]})}}}catch(e){console.warn("pub",e)}}
/* older visits: their public copy gets the same small shape once (owner app, slowly in the background). Routes and trips themselves are not touched */
let PUB_TRIM=0;async function pubTrim(){if(PUB_TRIM||!isOwner||!Object.keys(ROUTES).length)return;PUB_TRIM=1;try{const F=RDB.ref("private/pubSmall");if(((await F.get()).val()||{}).v===2)return;
  const from=new Date(Date.now()-864e5).toLocaleDateString("en-CA"),L=[];for(const k in ROUTES){const x=ROUTES[k];if(!x||!x.date||x.date>=from)continue;for(const s of (x.stops||[]).filter(Boolean))if(s.id&&!/[.#$\[\]\/]/.test(s.id))L.push([x,TRIPS[k],s])}
  let n=0;for(const [x,t,s] of L){const P=RDB.ref("pub/"+s.id),old=(await P.get()).val();if(!old)continue;await P.update(pubDoc(x,t,s,""));n++;if(n%10===0)await new Promise(r=>setTimeout(r,400))}
  await F.set({at:Date.now(),n,v:2})}catch(e){PUB_TRIM=0;console.warn("pubTrim",e)}}
setTimeout(()=>{if(typeof DATA_ON!=="undefined"&&DATA_ON&&typeof isOwner!=="undefined"&&isOwner)pubTrim()},45000);
const PUB_ON=true;/* turns on together with the new Firebase rules */setInterval(()=>{if(PUB_ON&&typeof DATA_ON!=="undefined"&&DATA_ON)pubSync()},20000);
/* ===== 🔗 ONE PLACE FOR ORDERS: Lekha is the master. Field app orders are a live view of Lekha + only the route/schedule part. =====
   - Order details (customer, mobile, address, items, money, materials, install date, team) come from Lekha and refresh every 30 s.
   - Edit / New order in the field app opens Lekha's own order form.
   - Assign a team/date in the field app → written back to the Lekha order (date, team, history).
   - Lekha's plan for today/tomorrow (team + date) goes into the team's route automatically.
   - Lekha "done" → installed here; Lekha cancel → cancelled here. Field "installed" → owner approval in Lekha. */
let LKJ_BUSY=false,LKJ_LAST=0,LKJ_CACHE={jobs:{},teams:[]};
const lkDec=v=>{try{return JSON.parse(v&&v.j||"null")}catch(_){return null}};
const lkKey=s=>String(s||"").toLowerCase().replace(/^team\s+/,"").replace(/[^a-z0-9]/g,"");
function lkSlugOfTeam(name){const R=(CONF&&CONF.roster)||{};const k=lkKey(name);for(const sl in R){if(lkKey(R[sl].name)===k||lkKey(sl)===k)return sl}return ""}
function lkTeamIdx(slug){const R=(CONF&&CONF.roster)||{};const nm=lkKey((R[slug]||{}).name||slug);return LKJ_CACHE.teams.findIndex(t=>lkKey(t.name)===nm||lkKey(t.name)===lkKey(slug))}
async function lkJobWrite(lid,upd,hist){const ref=RDB.ref("lk/jobs/"+lid);const v=(await ref.get()).val();const j=lkDec(v);if(!j)return false;const n={...j,...upd};
  if(hist)n.history=[...(j.history||[]),{at:new Date().toISOString(),by:"field-app",...hist}].slice(-40);await ref.set({j:JSON.stringify(n),m:(v&&v.m)||null,t:Date.now()});LKJ_CACHE.jobs[lid]=n;return true}
/* one row → one line. Rows without width/height (subframe, profile lengths) print the section/length as entered – never "X CM". */
function svRowText(x){const w=String(x.w??"").trim(),h=String(x.h??"").trim();const size=w&&h&&Number(w)>0&&Number(h)>0?`${w} x ${h} cm`:"";
  const d=String(x.d||"").replace(/\s+-\s+/g," · ");return [x.loc,size,d,x.col,Number(x.q)>1?x.q+" PCS":""].filter(Boolean).join(" · ")}
function lkView(lid,j,rc,m){const mob=String(j.phone||"").replace(/\D/g,"").slice(-10);const mats=j.materials||[];
  const items=rc&&rc.rows?rc.rows.map(svRowText).join("\n"):(j.details||j.product||"");
  const o={name:String(j.customer||"").toUpperCase(),mob,addr:j.address||"",items:String(items).toUpperCase(),source:j.source==="Dealer"?(j.dealer||"Dealer"):"Direct",product:j.product||"Pleated Mosquito Mesh Door",
    total:Math.round(((m&&m.val)||0)/100)||Math.round(Number(j.value||0)/100)||0,adv:Math.round(((m&&m.got)||0)/100),pend:Math.round(((m&&m.pend)||0)/100),lkCol:m?Math.round((m.col||0)/100):null,dealer:j.source==="Dealer"||/aerova|nexora|living/i.test(String(j.dealer||"")+" "+String(j.account||""))?1:0,orderDate:j.orderDate||TODAY,due:j.dueDate||"",note:["LEKHA",j.ordNo?"ORDER "+j.ordNo:"",j.dealer||"",mob.length<10?"⚠ MOBILE LEKHA ME THEEK KARO":""].filter(Boolean).join(" · "),
    mat:mats.length&&mats.every(x=>x.ok)?Object.fromEntries(MAT.map(([k])=>[k,true])):{},lkMat:mats.map(x=>(x.ok?"✓ ":"○ ")+(x.n||"")).join("  "),lkId:lid};
  const ll=String(j.mapLink||"").match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);if(ll)o.ll=[+ll[1],+ll[2]];if(/^https:\/\//.test(j.mapLink||""))o.link=j.mapLink;return o}
const INST_DAYS=2;
function instTeams(){return (CFG.execs||[]).filter(e=>(e.kind||"sales")==="install"&&!isHelper(e.slug))}
function instPick(date,o){const T=instTeams();if(!T.length)return "";let best=null;
  for(const e of T){const st=((ROUTES[date+"-"+e.slug]||{}).stops||[]).filter(x=>x&&!x.cancelled&&!x.movedTo);let near=null;
    if(Array.isArray(o.ll))for(const x of st){if(Array.isArray(x.ll)){const k=dpKm(o.ll,x.ll);if(near==null||k<near)near=k}}
    const cost=st.length*10+(near==null?(st.length?6:0):near);if(!best||cost<best.c)best={s:e.slug,c:cost}}
  return best?best.s:""}
async function lkSchedule(fid,slug,date,why){const o=PRIV.jobs[fid];if(!o)return false;
  {const ex=((ROUTES[date+"-"+slug]||{}).stops||[]).find(x=>x&&!x.movedTo&&!x.cancelled&&o.mob&&String(x.mob||"").slice(-10)===o.mob);if(ex){await _privUpdLk("jobs/"+fid,{team:slug,date,time:ex.time||"",stopId:ex.id,status:"scheduled"});return false}}
  const s=stopBase({name:o.name,mob:o.mob,addr:o.addr,link:o.link,ll:o.ll,date,time:o.time||"Time to be confirmed"});s.product=o.product;s.work=(o.product||"Installation")+" – installation";s.items=o.items||"";const due=Math.max(0,(o.total||0)-(o.adv||0)-(o.pend||0)-(o.collected||0));if(due&&o.source==="Direct"&&!o.dealer)s.collect=due;s.src="job:"+fid;if(o.note)s.note=o.note;
  if(o.stopId&&o.team&&o.date){const r=ROUTES[o.date+"-"+o.team];if(r){await db.doc("routes/"+o.date+"-"+o.team).update({stops:(r.stops||[]).map(x=>x.id===o.stopId?Object.assign({},x,{movedTo:date,movedWhy:why}):x)})}}
  await addStop(slug,date,s);await _privUpdLk("jobs/"+fid,{team:slug,date,time:s.time,stopId:s.id,status:"scheduled"});return true}
async function lkSync(force){if(LKJ_BUSY||!isOwner||!PRIV_ON||!window.RDB)return;if(!force&&Date.now()-LKJ_LAST<25000)return;LKJ_BUSY=true;LKJ_LAST=Date.now();let auto=[];
  try{const [js,rs,ms,ic]=await Promise.all([RDB.ref("lk/jobs").get(),RDB.ref("lk/receipts").get(),RDB.ref("lkt/jobs").get(),RDB.ref("lk/config/install").get()]);const J=js.val()||{},R=rs.val()||{},M=ms.val()||{};
    LKJ_CACHE.teams=((lkDec(ic.val())||{}).teams)||[];const rows={};for(const k in R){const r=lkDec(R[k]);if(r&&r.jobId&&r.type==="order"&&!r.void)rows[r.jobId]=r}
    const F=PRIV.jobs||{};const byLk={};for(const id in F){const f=F[id];if(f&&f.lkId)byLk[f.lkId]=id}
    const tom=addDays(TODAY,1);
    for(const lid in J){const j=lkDec(J[lid]);if(!j||j.kind!=="order")continue;LKJ_CACHE.jobs[lid]=j;let fid=byLk[lid];const f=fid&&F[fid];
      if(j.status==="cancelled"||j.status==="removed"){if(f&&!["installed","cancelled"].includes(f.status))await _privUpdLk("jobs/"+fid,{status:"cancelled",lkNote:"Lekha me cancel"});continue}
      if(j.status==="done"){if(f&&f.status!=="installed")await _privUpdLk("jobs/"+fid,{status:"installed",installedAt:f.installedAt||Date.parse((j.doneAt||TODAY)+"T18:00:00")});continue}
      if(j.status!=="open")continue;
      const v=lkView(lid,j,rows[lid],(lkDec(M[lid])||{})._m);
      if(!f){fid="lk_"+lid.replace(/[.#$\[\]\/]/g,"_");await privSet("jobs/"+fid,{...v,status:"production",created:Date.now()});PRIV.jobs[fid]={...v,status:"production"}}
      else{const ch={};for(const k in v){if(JSON.stringify(f[k]??null)!==JSON.stringify(v[k]??null))ch[k]=v[k]}if(Object.keys(ch).length)await _privUpdLk("jobs/"+fid,ch)}
      // Lekha plan → route (today / tomorrow only)
      const d=j.teamDate&&j.teamDate>=TODAY?j.teamDate:j.dueDate;const tm=typeof j.team==="number"?LKJ_CACHE.teams[j.team]:null;let slug=tm?lkSlugOfTeam(tm.name):"";const cur=PRIV.jobs[fid]||{};const win2=addDays(TODAY,INST_DAYS);
      /* no team in Lekha → best installation team for that day (least loaded, nearest to its other sites); only if not scheduled yet, never moves a manual choice */
      let autoTeam=false;if(!slug&&d&&d>=TODAY&&d<=win2&&!cur.stopId&&!["installed","cancelled"].includes(cur.status)){slug=instPick(d,cur);autoTeam=!!slug}
      if(slug&&d&&d>=TODAY&&d<=win2&&!["installed","cancelled"].includes(cur.status)&&!(cur.team===slug&&cur.date===d&&cur.stopId)&&(!autoTeam||!cur.stopId)){try{if(await lkSchedule(fid,slug,d,autoTeam?"Auto (2-day plan)":"Lekha plan"))auto.push(`${v.name} → ${(CONF.roster[slug]||{}).name||slug} · ${niceDay(d)}${autoTeam?" (auto)":""}`)}catch(e){console.warn("lk auto",e)}}}
    if(auto.length){if(!(window.SVN&&SVN.send))toast(`🗓 ${auto.length} site Lekha plan se route me: `+auto.slice(0,3).join(", "));try{window.SVN&&SVN.send(firebase.auth().currentUser.uid,{title:`🗓 ${auto.length} site route me daal di (Lekha plan)`,body:auto.slice(0,4).join(" · "),url:"./#v=jobs",kind:"job"})}catch(_){}}
    if(view==="jobs"&&!$("mask").classList.contains("on"))render()}
  catch(e){console.warn("lk⇄field",e)}finally{LKJ_BUSY=false}}
// field writes that touch an order → Lekha
const _privUpdLk=privUpd;
privUpd=async function(path,v){const m=String(path).match(/^jobs\/([^\/]+)(\/mat)?$/);const f=m&&PRIV.jobs&&PRIV.jobs[m[1]];
  if(f&&f.lkId&&m[2]){toast("Material Lekha me tick hota hai · Lekha khul raha hai");setTimeout(()=>{location.href="lekha/#job="+encodeURIComponent(f.lkId)},600);return}
  const r=await _privUpdLk(path,v);
  if(f&&f.lkId&&!m[2]&&v&&v.status==="scheduled"&&v.team&&v.date){try{const ti=lkTeamIdx(v.team);await lkJobWrite(f.lkId,{dueDate:v.date,teamDate:v.date,...(ti>=0?{team:ti,teamAuto:false}:{})},{act:"moved",to:v.date,reason:"Field app se assign · "+((CONF.roster[v.team]||{}).name||v.team)})}catch(e){console.warn("→lekha",e)}}
  return r};
const _openJobLk=openJob;
openJob=function(id){const f=id&&PRIV.jobs[id];if(!id){toast("Naya order Lekha me banta hai · wahi se yahan apne aap aayega");setTimeout(()=>{location.href="lekha/#newjob"},500);return}
  if(f&&f.lkId){location.href="lekha/#job="+encodeURIComponent(f.lkId);return}return _openJobLk(id)};
setInterval(()=>{if(!document.hidden)lkSync()},30000);setTimeout(()=>lkSync(true),6000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(()=>lkSync(true),1500)});
/* ===== 📍 Background-proof live location: on the phone app, location goes out through the phone's own (native) internet,
   which keeps working with the screen off — the Firebase web connection sleeps in background, which made points arrive late. ===== */
const GPSN={tok:"",exp:0,busy:false,q:[],last:0,sent:0,fail:0};
const GPSN_DB="https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app",GPSN_KEY="AIzaSyCWCWBiv4OyzHyZ9EhunA9YWq-P9GnLLYI";
function gpsnHttp(){try{if(!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()))return null;return (Capacitor.Plugins&&Capacitor.Plugins.CapacitorHttp)||Capacitor.registerPlugin("CapacitorHttp")}catch(_){return null}}
async function gpsnToken(H){const u=firebase.auth().currentUser;if(!u)return "";if(GPSN.tok&&Date.now()<GPSN.exp-240000)return GPSN.tok;
  try{if(!document.hidden){const r=await u.getIdTokenResult();GPSN.tok=r.token;GPSN.exp=Date.parse(r.expirationTime)||Date.now()+3e6;return GPSN.tok}}catch(_){}
  // background: refresh the sign-in token natively (no web connection needed)
  try{const rt=u.refreshToken;if(!rt)return GPSN.tok;const r=await H.request({url:"https://securetoken.googleapis.com/v1/token?key="+GPSN_KEY,method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},data:"grant_type=refresh_token&refresh_token="+encodeURIComponent(rt)});
    const d=typeof r.data==="string"?JSON.parse(r.data):r.data;if(d&&d.id_token){GPSN.tok=d.id_token;GPSN.exp=Date.now()+(Number(d.expires_in)||3600)*1000}}catch(e){console.warn("gps token",e)}return GPSN.tok}
async function gpsnSend(path,method,data){const H=gpsnHttp();if(!H)return false;try{const tok=await gpsnToken(H);if(!tok)return false;
    const r=await H.request({url:`${GPSN_DB}/${path}.json?auth=${encodeURIComponent(tok)}`,method,headers:{"Content-Type":"application/json"},data});if(r&&r.status>=200&&r.status<300){GPSN.sent++;return true}
    if(r&&r.status===401){GPSN.exp=0}GPSN.fail++;return false}catch(e){GPSN.fail++;return false}}
// keep a fresh token ready while the app is open
setInterval(()=>{const H=gpsnHttp();if(H&&!document.hidden&&firebase.auth().currentUser)gpsnToken(H)},20*60000);
if(typeof gpsPush==="function"){const _gpsPushWeb=gpsPush;
  gpsPush=function(slug,lat,lng,acc,spd){
    if(!gpsnHttp())return _gpsPushWeb(slug,lat,lng,acc,spd);
    const now=Date.now(),ll=[lat,lng];const moved=GPS.lastLL?gDist(GPS.lastLL,ll):1;GPS.state="on";
    if(now-GPS.last<15000&&moved<0.1)return;const pLL=GPS.lastLL,pT=GPS.last;GPS.last=now;GPS.lastLL=ll;
    const v={lat,lng,acc:Math.round(acc||0),spd:spd!=null?Math.round(spd*3.6):null,at:now,date:TODAY,via:"n",ver:window.SV_VER||""};
    if(GPS.fake&&now-GPS.fake<10*60000)v.fake=1;if(pLL&&pT&&now-pT<30*60000){const kmh=gDist(pLL,ll)/((now-pT)/3600000);if(kmh>180&&gDist(pLL,ll)>2)v.jump=Math.round(kmh)}
    if(v.fake||v.jump)gpsnSend("flags/gps-"+TODAY+"-"+slug,"PUT",{slug,date:TODAY,fake:v.fake||0,jump:v.jump||0,at:now});
    gpsnSend("live/"+slug,"PUT",v).then(ok=>{if(!ok)RDB.ref("live/"+slug).set(v).catch(()=>{})});
    try{geoSites(slug,ll)}catch(e){}
    if(now-GPS.lastPath>60000){GPS.lastPath=now;const pt=[+lat.toFixed(5),+lng.toFixed(5),now];gpsnSend("path/"+TODAY+"-"+slug,"POST",pt).then(ok=>{if(!ok)RDB.ref("path/"+TODAY+"-"+slug).push(pt).catch(()=>{})})}}}
if(typeof gpsPush==="function"){const _gpsPushPub=gpsPush;gpsPush=function(slug,lat,lng,acc,spd){const a=GPS.last,r=_gpsPushPub(slug,lat,lng,acc,spd);if(GPS.last!==a)try{pubLive(slug,lat,lng)}catch(e){}return r}}
/* ===== 🛂 push to owner for every new attendance approval (late IN, early OUT, away IN/OUT) – runs in the owner app and the cloud sync ===== */
let APN_BUSY=false;
async function apprNotify(){if(APN_BUSY||!isOwner||!window.SVN||typeof pendingApprovals!=="function")return;APN_BUSY=true;
  try{const u=firebase.auth().currentUser;if(!u)return;const P=pendingApprovals();if(!P.length)return;const done=(await RDB.ref("private/apprN").get()).val()||{};
    for(const x of P.slice(0,12)){const id=(x.t.date+"-"+x.t.exec+"_"+x.k).replace(/[.#$\[\]\/]/g,"_");if(done[id])continue;const E=execBy(x.t.exec)||{name:x.t.exec};
      const what=x.k==="late"?`Late IN ${dur(Math.ceil((x.min||0)/15)*15)}`:x.k==="early"?`Early OUT ${dur(Math.ceil((x.min||0)/15)*15)}`:x.k==="in"?"IN away from factory":"OUT away from factory";
      await SVN.send(u.uid,{title:`🛂 ${E.name} · ${what}`,body:`${x.ev&&(x.ev.reason||x.ev.note||(x.ev.geo&&x.ev.geo.why))||"No reason given"} · Approve or reject`,url:"./#v=owner",kind:"att"});
      await RDB.ref("private/apprN/"+id).set(Date.now())}}catch(e){console.warn("apprNotify",e)}finally{APN_BUSY=false}}
setInterval(()=>{if(typeof DATA_ON!=="undefined"&&DATA_ON)apprNotify()},60000);setTimeout(()=>{try{apprNotify()}catch(_){}},15000);
/* ================= 💵 PAYROLL TRANSPARENCY · owner edit / waive / delete-day with audit · employee "My salary" · raise request ================= */
// owner corrections live on the day itself (trips/<date-slug>/adj) so the employee sees them; full old/new history goes to private/audit
if(typeof attRows==="function"){const _attRowsAdj=attRows;
  attRows=function(slug,month){return _attRowsAdj(slug,month).map(x=>{const t=TRIPS[x.date+"-"+slug];const a=t&&t.adj;if(!a)return x;if(a.del)return null;const y={...x,adj:a};
      if(a.inM!=null){y.inM=a.inM;y.late=a.inM-shIn(slug)>GRACE?Math.round(a.inM-shIn(slug)):0}if(a.outM!=null){y.outM=a.outM;y.ao="ok"}if(y.outM!=null)y.hrs=(y.outM-y.inM)/60;
      if(a.wl)y.la="ok";if(a.we)y.ea="ok";return y}).filter(Boolean)}}
const hm2m=v=>{const m=String(v||"").match(/^(\d{1,2}):(\d{2})$/);return m?(+m[1])*60+(+m[2]):null};
const m2hm=m=>m==null?"":String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
async function notifySlug(slug,n){try{if(!window.SVN)return;const uid=await SVN.uidOfSlug(slug);if(uid)await SVN.send(uid,n)}catch(_){}}
function openDayEdit(slug,date){const E=execBy(slug)||{name:slug};const key=date+"-"+slug,t=TRIPS[key];if(!t||!t.start)return toast("No attendance on this day");
  const a=t.adj||{};const inM=a.inM!=null?a.inM:toMin(t.start.at),outM=a.outM!=null?a.outM:(t.finish?toMin(t.finish.at):null);
  $("sheet").innerHTML=`<h2>✏️ ${esc(E.name)} · ${esc(nice(date))}</h2><div class="hint">Every change is saved with your reason and sent to ${esc(E.name)} as a notification. Original time stays in history.</div>
   <div class="fld two"><div><label>IN time</label><input type="time" id="deIn" value="${m2hm(inM)}"></div><div><label>OUT time</label><input type="time" id="deOut" value="${m2hm(outM)}"></div></div>
   <div class="fld"><label class="chk"><input type="checkbox" id="deWl" ${a.wl?"checked":""}> Waive late cut for this day</label><label class="chk"><input type="checkbox" id="deWe" ${a.we?"checked":""}> Waive early OUT cut for this day</label><label class="chk" style="color:#b3261e"><input type="checkbox" id="deDel" ${a.del?"checked":""}> Remove this whole day (e.g. test entry)</label></div>
   <div class="fld"><label>Reason *</label><input id="deR" placeholder="e.g. traffic jam approved / test entry" value=""></div><div class="err" id="deE"></div>
   <button class="sbtn" id="deS">Save change</button>${t.adj?`<button class="obtn ghost" id="deU" style="width:100%;margin-top:8px">↩︎ Undo all changes for this day</button>`:""}<button class="cbtn" id="deC">Close</button>`;
  $("mask").classList.add("on");$("deC").onclick=closeSheet;
  const save=async(adj,label)=>{const reason=$("deR").value.trim();if(!reason&&adj){$("deE").textContent="Write the reason.";return}
    const old=t.adj||null;try{await RDB.ref("trips/"+key+"/adj").set(adj);await RDB.ref("private/audit").push({what:"attendance",key,slug,date,old,new:adj,reason:reason||"undo",at:((firebase.database.ServerValue||{}).TIMESTAMP||Date.now()),by:"owner"});
      const parts=[];if(adj){if(adj.del)parts.push("day removed");if(adj.inM!=null&&adj.inM!==toMin(t.start.at))parts.push(`IN ${fmt(toMin(t.start.at))} → ${fmt(adj.inM)}`);if(adj.outM!=null&&(!t.finish||adj.outM!==toMin(t.finish.at)))parts.push(`OUT ${t.finish?fmt(toMin(t.finish.at)):"–"} → ${fmt(adj.outM)}`);if(adj.wl)parts.push("late cut waived");if(adj.we)parts.push("early OUT cut waived")}
      await notifySlug(slug,{title:`✏️ Owner ${label} your attendance · ${nice(date)}`,body:`${parts.join(" · ")||"changes undone"}${reason?" · Reason: "+reason:""}`,url:"./#t=me",kind:"att"});
      closeSheet();toast("✓ Saved · "+E.name+" notified");render()}catch(e){$("deE").textContent="Could not save: "+(e&&e.code||e)}};
  $("deS").onclick=()=>{const i=hm2m($("deIn").value),o=hm2m($("deOut").value);const adj={};if(i!=null&&i!==toMin(t.start.at))adj.inM=i;if(o!=null&&(!t.finish||o!==toMin(t.finish.at)))adj.outM=o;
    if($("deWl").checked)adj.wl=1;if($("deWe").checked)adj.we=1;if($("deDel").checked)adj.del=1;if(!Object.keys(adj).length){$("deE").textContent="Nothing changed.";return}adj.reason=$("deR").value.trim();adj.at=Date.now();save(adj,"edited")};
  if($("deU"))$("deU").onclick=()=>save(null,"reset")}
// owner: ✏️ on each day row + payroll ledger CSV
if(typeof renderAtt==="function"){const _renderAttEd=renderAtt;renderAtt=function(){const r=_renderAttEd.apply(this,arguments);try{if(!isOwner||!ATT_WHO)return r;
    const card=[...document.querySelectorAll("#view .card h3")].find(h=>/daily details/.test(h.textContent));const tb=card&&card.parentElement.querySelector("tbody");if(tb){const R=attRows(ATT_WHO,ATT_MONTH);
      tb.querySelectorAll("tr").forEach((tr,i)=>{const x=R[i];if(!x)return;const td=document.createElement("td");td.innerHTML=`<button class="mini" data-dedit="${x.date}">✏️</button>${x.adj?`<div class="sub" title="${esc(x.adj.reason||"")}">edited</div>`:""}`;tr.appendChild(td)});
      const th=card.parentElement.querySelector("thead tr");if(th){const c=document.createElement("th");c.textContent="Edit";th.appendChild(c)}
      card.parentElement.querySelectorAll("[data-dedit]").forEach(b=>b.onclick=()=>openDayEdit(ATT_WHO,b.dataset.dedit));
      // removed days are listed so they can be restored
      const gone=Object.values(TRIPS).filter(t=>t.exec===ATT_WHO&&t.date&&t.date.slice(0,7)===ATT_MONTH&&t.adj&&t.adj.del);if(gone.length){const d=document.createElement("div");d.className="sub";d.style.marginTop="8px";d.innerHTML="Removed days: "+gone.map(t=>`<a style="cursor:pointer;font-weight:800" data-dedit="${t.date}">${esc(nice(t.date))} ↩︎</a>`).join(" · ");card.parentElement.appendChild(d);d.querySelectorAll("[data-dedit]").forEach(b=>b.onclick=()=>openDayEdit(ATT_WHO,b.dataset.dedit))}}
    const csvB=document.getElementById("csv");if(csvB&&!document.getElementById("payCsv")){const b=document.createElement("button");b.className="obtn ghost";b.id="payCsv";b.style.cssText="width:100%;margin-top:8px";b.textContent="⬇️ Payroll ledger (CSV / Excel)";csvB.after(b);
      b.onclick=async()=>{const L=[["Name","Role","Monthly salary","Per day","Present","Monday off","Paid leave","Holiday","Absent","Unpaid leave","Absent cut ₹","Late (min)","Late cut ₹","Early OUT (min)","Early cut ₹","OT (min)","OT added ₹","Extra duty ₹","Final payable ₹","Pending approvals"]];
        CFG.execs.filter(E=>!isBoss(E.slug)).forEach(E=>{const c=salaryCalc(E.slug,ATT_MONTH);L.push([E.name,ROLE(E.slug),c.sal,Math.round(c.perDay),c.present,c.wo||0,c.pl,c.hol,c.abs,c.ul,Math.round((c.abs+c.ul)*c.perDay),c.lateMin,Math.round(c.lateMin*c.perMin),c.earlyMin,Math.round(c.earlyMin*c.perMin),c.ot,Math.round(c.otPay||0),Math.round(c.extra||0),c.pay,c.pend])});
        const csv="﻿"+L.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");try{const dl=await claude.use("downloads");await dl.save({filename:`SV-Screens-Payroll-${ATT_MONTH}.csv`,data:csv})}catch(_){toast("Download cancelled")}}}}catch(e){console.warn("att edit",e)}return r}}
// owner decisions notify the employee
if(typeof decide==="function"){const _decideN=decide;decide=async function(key,k,v){const r=await _decideN.apply(this,arguments);try{const t=TRIPS[key];if(t){const lbl={in:"IN location",out:"OUT location",late:"Late IN",early:"Early OUT"}[k]||k;
  await notifySlug(t.exec,{title:`${v==="ok"?"✅":"❌"} ${lbl} ${v==="ok"?"approved":"rejected"} · ${nice(t.date)}`,body:v==="ok"?(k==="late"||k==="early"?"No salary cut for this.":"Counted."):(k==="late"||k==="early"?"Salary cut as per rules.":"Not counted."),url:"./#t=me",kind:"att"})}}catch(_){}return r}}
// owner keeps each person's own salary visible to that person only (users/<uid>/sal – readable by that user)
async function salMirror(){if(!isOwner||!USERS_ON||!PRIV.salary)return;for(const uid in USERS){const u=USERS[uid];if(!u||u.status!=="active"||!u.slug)continue;const v=+(PRIV.salary[u.slug]||0);if(v&&u.sal!==v){try{await RDB.ref("users/"+uid+"/sal").set(v);u.sal=v}catch(_){}}}}
setInterval(()=>{try{salMirror()}catch(_){}},60000);setTimeout(()=>{try{salMirror()}catch(_){}},20000);
// employee: My salary & attendance (own data only, read-only) + Raise request
let MYSAL=null;
async function openMySalary(slug,month){month=month||TODAY.slice(0,7);try{if(MYSAL==null){const u=firebase.auth().currentUser;MYSAL=+((await RDB.ref("users/"+u.uid+"/sal").get()).val()||0)}}catch(_){MYSAL=0}
  PRIV.salary=PRIV.salary||{};if(!isOwner)PRIV.salary[slug]=MYSAL;const c=salaryCalc(slug,month);const R=attRows(slug,month);const pm=c.perMin||0;
  const st=x=>x==="ok"?`<span class="d g">Approved</span>`:x==="rej"?`<span class="d r">Rejected</span>`:`<span class="d">Pending</span>`;
  const rows=R.map(x=>{const lb=x.late>(payRules().grace||0)?Math.ceil(x.late/15)*15:0;const eb=x.outM!=null&&x.outM<shOut(slug)?Math.ceil((shOut(slug)-x.outM)/15)*15:0;const ot=x.outM!=null&&x.outM>shOut(slug)?Math.floor((x.outM-shOut(slug))/15)*15:0;
    const cut=(lb&&x.la!=="ok"?lb:0)+(eb&&x.ea!=="ok"?eb:0);return `<tr><td>${esc(nice(x.date))}${x.adj?`<div class="sub">edited by owner</div>`:""}</td><td>${fmt(x.inM)}</td><td>${x.outM!=null?fmt(x.outM):"–"}</td><td>${lb?`${dur(lb)}<br>${st(x.la)}`:"–"}</td><td>${eb?`${dur(eb)}<br>${st(x.ea)}`:"–"}</td><td>${ot?dur(ot):"–"}</td><td class="${cut?"r":""}">${cut?"−"+rup(Math.round(cut*pm)):""}${ot?`<div class="g">+${rup(Math.round(ot*pm*payRules().ot))}</div>`:""}</td></tr>`}).join("");
  $("sheet").innerHTML=`<h2>💵 My salary · ${esc(month)}</h2><div class="hint">Only you and the owner can see this. You cannot edit it – if something is wrong, tap Raise request.</div>
   <div class="srow"><span>Monthly salary</span><b>${MYSAL?rup(MYSAL):"Not set yet"}</b></div><div class="srow"><span>Per day (÷ ${c.work} days)</span><b>${rup(Math.round(c.perDay))}</b></div>
   <div class="srow"><span>Days paid</span><b>${c.present} present + ${c.wo||0} Monday + ${c.pl} leave + ${c.hol} holiday</b></div><div class="srow"><span>Absent / unpaid leave</span><b class="${c.abs?"r":""}">${c.abs} / ${c.ul}</b></div>
   <div class="srow"><span>Late cut</span><b class="r">${c.lateMin?"− "+dur(c.lateMin)+" · −"+rup(Math.round(c.lateMin*pm)):"–"}</b></div><div class="srow"><span>Early OUT cut</span><b class="r">${c.earlyMin?"− "+dur(c.earlyMin)+" · −"+rup(Math.round(c.earlyMin*pm)):"–"}</b></div>
   <div class="srow"><span>Overtime</span><b class="g">${c.ot?"+ "+dur(c.ot)+" · +"+rup(Math.round(c.otPay||0)):"–"}</b></div><div class="srow"><span>Monday / holiday duty</span><b class="g">${c.duty?"+"+rup(Math.round(c.extra||0)):"–"}</b></div>
   ${c.pend?`<div class="banner warn">${c.pend} day(s) waiting for owner approval.</div>`:""}<div class="srow" style="font-size:18px"><span><b>Payable till today</b></span><b>${rup(c.pay)}</b></div>
   <div style="overflow-x:auto;margin-top:10px"><table><thead><tr><th>Date</th><th>IN</th><th>OUT</th><th>Late</th><th>Early</th><th>OT</th><th>₹</th></tr></thead><tbody>${rows||`<tr><td colspan="7" class="sub">No attendance yet this month.</td></tr>`}</tbody></table></div>
   <button class="obtn" id="msReq" style="width:100%;margin-top:12px">📝 Raise request (something is wrong)</button><button class="cbtn" id="msC">Close</button>`;
  $("mask").classList.add("on");$("msC").onclick=closeSheet;$("msReq").onclick=()=>openRaiseReq(slug)}
function openRaiseReq(slug){const E=execBy(slug)||{name:slug};
  $("sheet").innerHTML=`<h2>📝 Raise request</h2><div class="hint">Goes to the owner. You will get a notification with the answer.</div>
   <div class="fld"><label>Date</label><input type="date" id="rqD" value="${TODAY}" max="${TODAY}"></div><div class="fld"><label>What is wrong?</label><select id="rqW"><option>IN time</option><option>OUT time</option><option>Late cut</option><option>Early OUT cut</option><option>Overtime</option><option>Absent marked</option><option>Payment / cash</option><option>Other</option></select></div>
   <div class="fld"><label>Correct value</label><input id="rqV" placeholder="e.g. IN was 10:05 AM"></div><div class="fld"><label>Reason *</label><input id="rqR" placeholder="e.g. GPS was off at factory gate"></div><div class="err" id="rqE"></div>
   <button class="sbtn" id="rqS">Send to owner</button><button class="cbtn" id="rqC">Close</button>`;
  $("mask").classList.add("on");$("rqC").onclick=closeSheet;$("rqS").onclick=async()=>{const r=$("rqR").value.trim();if(!r){$("rqE").textContent="Write the reason.";return}
    try{const oid=window.SVN&&await SVN.ownerId();if(!oid)throw new Error("owner not found");await SVN.send(oid,{title:`📝 ${E.name} · request · ${nice($("rqD").value)}`,body:`${$("rqW").value}: ${$("rqV").value.trim()||"–"} · ${r}`,url:"./#v=att",kind:"req"});closeSheet();toast("✓ Sent to owner")}catch(e){$("rqE").textContent="Could not send: "+(e&&e.message||e)}}}
if(typeof renderTMe==="function"){const _renderTMeSal=renderTMe;renderTMe=function(slug){const r=_renderTMeSal.apply(this,arguments);try{const v=$("view");if(v&&!$("mySalB")){const c=document.createElement("div");c.className="card anim";c.innerHTML=`<h3>💵 My salary & attendance</h3><div class="sub">Daily IN/OUT, late, overtime, cuts and payable till today.</div><button class="sbtn" id="mySalB" style="margin-top:10px">Open my salary</button>`;
    const first=v.querySelector(".card:nth-of-type(2)");(first||v.firstChild)?v.insertBefore(c,first||v.firstChild.nextSibling):v.appendChild(c);$("mySalB").onclick=()=>openMySalary(slug)}}catch(_){}return r}}
/* ================= 🏭 FACTORY INCHARGE: production queue · material checklist · shortage alerts · ready photo ================= */
let FQ={},FAC={mat:{},short:{},photo:{}},FAC_ON=false;
function facSubscribe(){if(FAC_ON||!window.RDB)return;FAC_ON=true;const re=()=>{if(!$("mask").classList.contains("on"))render()};
  RDB.ref("lkt/fq").on("value",s=>{FQ=s.val()||{};re()},()=>{});RDB.ref("fac/mat").on("value",s=>{FAC.mat=s.val()||{};re()},()=>{});RDB.ref("fac/short").on("value",s=>{FAC.short=s.val()||{};re()},()=>{});
  RDB.ref("fac/ready").on("value",s=>{FAC.photo=s.val()||{};re()},()=>{})}
const facKey=id=>String(id).replace(/[.#$\[\]\/]/g,"_");
const facDone=id=>{const m=FAC.mat[facKey(id)]||{};return MAT.filter(([k])=>m[k]).length};
const facReady=id=>facDone(id)===MAT.length;
const facShorts=id=>Object.entries(FAC.short||{}).filter(([,x])=>x&&x.job===id&&x.status!=="received");
function facQueueAll(){return Object.entries(FQ).map(([id,o])=>({id,...o})).sort((a,b)=>String(a.due||"9").localeCompare(String(b.due||"9")))}
function facQueue(){const lim=addDays(TODAY,INST_DAYS);return facQueueAll().filter(o=>o.due&&o.due<=lim)}
function facLater(){const lim=addDays(TODAY,INST_DAYS);return facQueueAll().filter(o=>!o.due||o.due>lim)}
async function facTick(id,k,on){const me=(PROFILE&&PROFILE.slug)||"owner";await RDB.ref(`fac/mat/${facKey(id)}/${k}`).set(on?{by:me,at:Date.now()}:null);
  if(on&&facDone(id)+1>=MAT.length&&!FAC.photo[facKey(id)])setTimeout(()=>facReadyPhoto(id),300)}
function facShortForm(id,k){const o=FQ[id]||{};const item=(MAT.find(x=>x[0]===k)||[k,k])[1];
  $("sheet").innerHTML=`<h2>⚠️ Short · ${esc(item)}</h2><div class="hint">${esc(o.c||"")} · ${esc(o.bill||"")} · install ${esc(o.due?nice(o.due):"date not set")}</div>
   <div class="fld"><label>What is short? *</label><input id="fsN" placeholder="e.g. Brown profile 2 lengths short"></div><div class="fld two"><div><label>Quantity</label><input id="fsQ" placeholder="e.g. 2 lengths"></div><div><label>Needed by</label><input type="date" id="fsD" value="${o.due?addDays(o.due,-1):TODAY}"></div></div><div class="err" id="fsE"></div>
   <button class="sbtn" id="fsS" style="background:linear-gradient(180deg,#e0574a,#a3261b);color:#fff">Raise shortage alert</button><button class="cbtn" id="fsC">Close</button>`;
  $("mask").classList.add("on");$("fsC").onclick=closeSheet;$("fsS").onclick=async()=>{const n=$("fsN").value.trim();if(!n){$("fsE").textContent="Write what is short.";return}
    const rec={job:id,c:o.c||"",bill:o.bill||"",item:k,itemName:item,note:n,qty:$("fsQ").value.trim(),needBy:$("fsD").value,status:"short",by:(PROFILE&&PROFILE.slug)||"",byName:(execBy((PROFILE&&PROFILE.slug)||"")||{}).name||"",at:Date.now()};
    try{await RDB.ref("fac/short").push(rec);const oid=window.SVN&&await SVN.ownerId();if(oid)await SVN.send(oid,{title:`🔴 Material short · ${o.c||""}`,body:`${item}: ${n}${rec.qty?" · "+rec.qty:""} · needed by ${nice(rec.needBy)}`,url:"./#v=owner",kind:"short"});closeSheet();toast("✓ Owner alerted")}catch(e){$("fsE").textContent="Could not save: "+(e&&e.code||e)}}}
function facReadyPhoto(id){const o=FQ[id]||{};
  $("sheet").innerHTML=`<h2>📦 Material ready · ${esc(o.c||"")}</h2><div class="hint">All 6 items ticked. Take a photo of the packed material – the installer sees it.</div>
   <label class="sbtn" style="display:block;text-align:center;cursor:pointer">📸 Take photo<input type="file" accept="image/*" capture="environment" id="frP" hidden></label><div class="sub" id="frS" style="text-align:center;margin-top:8px"></div><button class="cbtn" id="frC">Later</button>`;
  $("mask").classList.add("on");$("frC").onclick=closeSheet;$("frP").onchange=async e=>{const f=e.target.files[0];if(!f)return;$("frS").textContent="Saving…";
    try{const d=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const sc=Math.min(1,900/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=im.width*sc;c.height=im.height*sc;const x=c.getContext("2d");x.drawImage(im,0,0,c.width,c.height);
      x.fillStyle="rgba(0,0,0,.55)";x.fillRect(0,c.height-28,c.width,28);x.fillStyle="#fff";x.font="bold 15px sans-serif";x.fillText(`SV Screens · ${o.bill||""} · ${new Date().toLocaleString("en-IN")}`,8,c.height-9);ok(c.toDataURL("image/jpeg",.6))};im.onerror=no;im.src=r.result};r.onerror=no;r.readAsDataURL(f)});
      await RDB.ref("fac/ready/"+facKey(id)).set({d,at:Date.now(),by:(PROFILE&&PROFILE.slug)||""});const oid=window.SVN&&await SVN.ownerId();if(oid)await SVN.send(oid,{title:`✅ Material ready · ${o.c||""}`,body:`${o.bill||""} · install ${o.due?nice(o.due):"–"}`,url:"./#v=jobs",kind:"fac"});closeSheet();toast("✓ Material ready")}catch(err){$("frS").textContent="Could not save the photo"}}}
async function facShortSet(sid,status,extra){await RDB.ref("fac/short/"+sid).update({status,...(extra||{}),[status+"At"]:Date.now()});const x=FAC.short[sid]||{};
  if(status==="ordered"&&x.by)await notifySlug(x.by,{title:`🛒 Ordered · ${x.itemName||""}`,body:`${x.c||""} · arriving ${extra&&extra.eta?nice(extra.eta):"soon"}`,url:"./#t=home",kind:"short"});
  if(status==="received"){const oid=window.SVN&&await SVN.ownerId();if(oid)await SVN.send(oid,{title:`📥 Received · ${x.itemName||""}`,body:`${x.c||""} · ${x.note||""}`,url:"./#v=owner",kind:"short"})}}
function facCardHTML(o,canEdit){const shorts=facShorts(o.id);const done=facDone(o.id);const mat=FAC.mat[facKey(o.id)]||{};const late=o.due&&o.due<=addDays(TODAY,1)&&done<MAT.length;
  return `<div class="card anim fqcard${shorts.length?" fqshort":""}"><div class="jh"><div style="flex:1;min-width:0"><div class="jname">${esc(o.c||"")}</div><div class="sub">${esc(o.bill||"")}${o.dealer?" · "+esc(o.dealer):""} · ${o.team?esc(o.team)+" · ":""}<b class="${late?"r":""}">install ${o.due?esc(nice(o.due)):"date not set"}</b></div></div><div class="fqpct ${done===MAT.length?"ok":""}">${done}/${MAT.length}</div></div>
   ${o.rows&&o.rows.length?`<div class="fqrows">${o.rows.map(r=>`<div>${esc(r)}</div>`).join("")}</div>`:o.det?`<div class="sub">${esc(o.det)}</div>`:""}
   <div class="fqmat">${MAT.map(([k,l])=>{const sh=shorts.find(([,x])=>x.item===k);return `<div class="fqi${mat[k]?" on":""}${sh?" sh":""}"><button class="fqt" ${canEdit?"":"disabled"} data-fqt="${esc(o.id)}|${k}">${mat[k]?"✓":""}</button><span>${esc(l)}${sh?`<em>${esc(sh[1].note)}${sh[1].status==="ordered"?" · ordered":""}</em>`:""}</span>${canEdit&&!mat[k]&&!sh?`<button class="mini red" data-fqs="${esc(o.id)}|${k}">Short</button>`:""}${canEdit&&sh&&sh[1].status==="ordered"?`<button class="mini" data-fqr="${sh[0]}">Received</button>`:""}</div>`}).join("")}</div>
   ${FAC.photo[facKey(o.id)]?`<div class="sub" style="margin-top:6px">📦 Ready photo saved · <a style="font-weight:800;cursor:pointer" data-fqp="${esc(o.id)}">view</a></div>`:done===MAT.length&&canEdit?`<button class="obtn ghost" style="width:100%;margin-top:8px" data-fqph="${esc(o.id)}">📸 Add ready photo</button>`:""}</div>`}
function facBind(){document.querySelectorAll("[data-fqt]").forEach(b=>b.onclick=()=>{const [id,k]=b.dataset.fqt.split("|");const on=!(FAC.mat[facKey(id)]||{})[k];facTick(id,k,on).catch(e=>toast("Could not save: "+(e&&e.code||e)))});
  document.querySelectorAll("[data-fqs]").forEach(b=>b.onclick=()=>{const [id,k]=b.dataset.fqs.split("|");facShortForm(id,k)});
  document.querySelectorAll("[data-fqr]").forEach(b=>b.onclick=()=>facShortSet(b.dataset.fqr,"received").then(()=>toast("✓ Marked received")));
  document.querySelectorAll("[data-fqph]").forEach(b=>b.onclick=()=>facReadyPhoto(b.dataset.fqph));
  document.querySelectorAll("[data-fqp]").forEach(b=>b.onclick=()=>{const x=FAC.photo[facKey(b.dataset.fqp)];if(!x)return;$("sheet").innerHTML=`<h2>📦 Ready photo</h2><img src="${x.d}" style="width:100%;border-radius:16px"><button class="cbtn" id="fpC">Close</button>`;$("mask").classList.add("on");$("fpC").onclick=closeSheet});
  document.querySelectorAll("[data-fsr]").forEach(b=>b.onclick=()=>{facShortSet(b.dataset.fsr,"received",{recAt:Date.now()}).then(()=>toast("✓ Material received"))});document.querySelectorAll("[data-fso]").forEach(b=>b.onclick=()=>{const sid=b.dataset.fso;const eta=prompt("Expected arrival date (YYYY-MM-DD)",addDays(TODAY,1));if(eta===null)return;facShortSet(sid,"ordered",{eta:eta||""}).then(()=>toast("✓ Marked ordered"))})}
function facShortCardHTML(){const S=Object.entries(FAC.short||{}).filter(([,x])=>x&&x.status!=="received").sort((a,b)=>(a[1].at||0)-(b[1].at||0));if(!S.length)return "";
  return `<div class="card anim fqalert"><h3>🔴 Material short <span class="badge">${S.length}</span></h3>${S.map(([sid,x])=>`<div class="aprow"><div style="flex:1;min-width:0"><b>${esc(x.itemName||x.item)}</b> · ${esc(x.c||"")}<div class="sub">${esc(x.note||"")}${x.qty?" · "+esc(x.qty):""} · needed by ${esc(nice(x.needBy||TODAY))} · by ${esc(x.byName||x.by||"")}${(x.needBy||TODAY)<TODAY?` <b style="color:var(--red)">⏰ ${Math.round((new Date(TODAY)-new Date(x.needBy))/864e5)} din late</b>`:""}</div>${x.status==="ordered"?`<div class="sub ${(x.eta&&x.eta<TODAY)||(x.needBy||TODAY)<TODAY?"r":"g"}">Ordered · ${x.eta&&x.eta<TODAY?"⚠️ "+esc(nice(x.eta))+" ko aana tha – abhi tak nahi aaya":"arriving "+esc(x.eta?nice(x.eta):"soon")}</div>`:""}</div>${x.status!=="ordered"?`<button class="mini" data-fso="${sid}">Ordered</button>`:`<button class="mini" data-fsr="${sid}" style="background:#16a34a;color:#fff">✓ Aa gaya</button>`}</div>`).join("")}</div>`}
// factory incharge home = production queue
if(typeof renderExec==="function"){const _renderExecFac=renderExec;renderExec=function(slug){const r=_renderExecFac.apply(this,arguments);try{if(isFactory(slug)&&(typeof TTAB==="undefined"||TTAB==="home")&&!JOPEN){facSubscribe();const v=$("view");if(v&&!v.querySelector(".fqq")){const Q=facQueue();const wrap=document.createElement("div");wrap.className="fqq";
      const LT=facLater();const byD={};Q.forEach(o=>{const k=o.due<TODAY?"late":o.due;(byD[k]=byD[k]||[]).push(o)});const dl=k=>k==="late"?"⚠️ Date nikal gayi – abhi tak install nahi":k===TODAY?"Aaj installation":k===addDays(TODAY,1)?"Kal installation":niceDay(k)+" installation";
        wrap.innerHTML=facShortCardHTML()+`<div class="sec" style="margin:14px 2px 4px">🏭 Material ready karo – agle ${INST_DAYS} din (${Q.length})</div><div class="sub" style="margin:0 2px 8px">Sirf wahi orders jinki installation agle ${INST_DAYS} din me hai. Baaki apne time pe yahan aayenge.</div>`+(Q.length?Object.keys(byD).sort().map(k=>`<div class="sec" style="margin:12px 2px 6px;font-size:12px;${k==="late"?"color:#dc2626":""}">${dl(k)} · ${byD[k].length}</div>`+byD[k].map(o=>facCardHTML(o,true)).join("")).join(""):`<div class="card"><div class="sub">Agle ${INST_DAYS} din ka koi order nahi.</div></div>`)+(LT.length?`<div class="card" style="margin-top:12px"><div class="sub">⏭️ Baad wale ${LT.length} order (${INST_DAYS} din baad) – abhi kaam nahi, time aane pe apne aap yahan aa jayenge.</div></div>`:"");v.appendChild(wrap);facBind()}}}catch(e){console.warn("fac",e)}return r}}
// owner home: shortage alerts on top
if(typeof renderOwner==="function"){const _renderOwnerFac=renderOwner;renderOwner=function(){const r=_renderOwnerFac.apply(this,arguments);try{if(isOwner){facSubscribe();const h=facShortCardHTML();if(h){const v=$("view");const d=document.createElement("div");d.innerHTML=h;const first=v.querySelector(".live");first?first.after(d.firstChild):v.prepend(d.firstChild);facBind()}}}catch(e){console.warn("fac owner",e)}return r}}
// owner field job: factory checklist counts as material ready
if(typeof lkView==="function"){const _lkViewFac=lkView;lkView=function(lid,j,rc,m){const o=_lkViewFac.apply(this,arguments);try{if(FAC_ON&&facReady(lid))o.mat=Object.fromEntries(MAT.map(([k])=>[k,true]))}catch(_){}return o}}
// readiness deadline: tomorrow's installation not ready by 5 PM → owner + factory incharge alert (once per order per day)
async function facDeadline(){if(!isOwner||!window.SVN)return;const now=new Date();if(now.getHours()<17)return;facSubscribe();const tom=addDays(TODAY,1);const L=facQueue().filter(o=>o.due===tom&&!facReady(o.id));if(!L.length)return;
  const sent=(await RDB.ref("private/facDL/"+TODAY).get()).val()||{};const oid=await SVN.ownerId();const inc=CFG.execs.filter(E=>isFactory(E.slug)&&isIncharge(E.slug));
  for(const o of L){const k=facKey(o.id);if(sent[k])continue;const msg={title:`⏰ Not ready for tomorrow · ${o.c}`,body:`${facDone(o.id)}/${MAT.length} items ready · install ${nice(tom)}${o.team?" · "+o.team:""}`,url:"./#v=owner",kind:"fac"};
    if(oid)await SVN.send(oid,msg);for(const E of inc)await notifySlug(E.slug,{...msg,url:"./#t=home"});await RDB.ref("private/facDL/"+TODAY+"/"+k).set(1)}}
setInterval(()=>{if(typeof DATA_ON!=="undefined"&&DATA_ON)facDeadline().catch(()=>{})},10*60000);setTimeout(()=>facDeadline().catch(()=>{}),25000);
(function(){const st=document.createElement("style");st.textContent=`.fqrows{margin:8px 0;padding:8px 10px;border-radius:12px;background:rgba(184,146,58,.07);font-size:12.5px;line-height:1.55;font-weight:600}
.fqmat{display:grid;gap:6px;margin-top:6px}.fqi{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:12px;border:1px solid var(--line,#e6dccb);background:#fffdf8}.fqi span{flex:1;font-size:13.5px;font-weight:600}.fqi em{display:block;font-style:normal;font-size:11.5px;color:#b3261e;font-weight:700}
.fqi.on{background:linear-gradient(180deg,#f3fbf5,#e7f6ec);border-color:#bfe5cb}.fqt{width:30px;height:30px;border-radius:9px;border:1.5px solid #c9a24a;background:#fff;font-weight:900;color:#13874b;font-size:16px;flex:none}.fqi.on .fqt{background:#13874b;color:#fff;border-color:#13874b}
.fqi.sh{border-color:#e0574a;animation:fqPulse 2.2s ease-in-out infinite}@keyframes fqPulse{0%,100%{box-shadow:0 0 0 0 rgba(224,87,74,0)}50%{box-shadow:0 0 0 5px rgba(224,87,74,.22)}}
.fqpct{min-width:48px;text-align:center;font-weight:900;font-size:15px;padding:6px 8px;border-radius:12px;background:#fbefe0;color:#8a6a24}.fqpct.ok{background:#e7f6ec;color:#13874b}
.fqshort{border-color:#e0574a!important}.fqalert{border:1.5px solid #e0574a!important;animation:fqPulse 2.2s ease-in-out infinite}`;document.head.appendChild(st)})();
/* ===== 🤖 AUTO-DISPATCH: leads → nearest free sales executive (owner approves) · call outcome → confirm / reschedule / cancel =====
   Owner: Leads → 🤖 Auto plan → pick date → plan per executive (time clash + distance + load) → change any → ✅ Approve & send.
   Team: every visit card has "Customer se baat hui?" → ✅ Aa jaao / 📅 Date-time badlo / ❌ Mana. Owner app (or server sync) applies it:
   reschedule → visit removed from that day, lead goes back to the pool with the new date/time → next Auto plan gives it to the nearest exec for that day. */
const DP={visit:60,kmh:20,road:1.35,office:[28.4942,77.149],slack:30};
function dpKm(a,b){if(!a||!b)return null;const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 2*6371*Math.asin(Math.sqrt(x))*DP.road}
function dpT(str){str=String(str||"");if(/confirm|tbc/i.test(str))return null;const m=str.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i);if(!m)return null;let h=+m[1];const mi=+(m[2]||0),ap=(m[3]||"").toLowerCase();if(ap==="pm"&&h<12)h+=12;if(ap==="am"&&h===12)h=0;if(!ap&&h<8)h+=12;if(h>23)return null;return h*60+mi}
const dpTrav=km=>km==null?25:Math.round(km/DP.kmh*60);
function dpExecs(){return (CFG.execs||[]).filter(e=>(e.kind||"sales")==="sales")}
function dpHome(slug){const r=((CONF&&CONF.roster)||{})[slug]||{};return Array.isArray(r.home)?r.home:DP.office}
function dpPool(date){return Object.entries(PRIV.leads||{}).filter(([,l])=>l&&["new","resched"].includes(l.status||"new")&&!l.stopId&&(!l.pd||l.pd<=date)).map(([id,l])=>({id,l,t:dpT(l.pt),ll:Array.isArray(l.ll)?l.ll:null}))}
function dpBooked(slug,date){const r=ROUTES[date+"-"+slug];return ((r&&r.stops)||[]).filter(s=>s&&!s.cancelled&&!s.movedTo).map(s=>({fixed:1,name:s.name,t:dpT(s.time),ll:Array.isArray(s.ll)?s.ll:null}))}
function dpCost(slug,items,L){/* where would L fit in this exec's day, and what does it cost? */
  const tl=items.filter(x=>x.t!=null).sort((a,b)=>a.t-b.t),home=dpHome(slug),load=items.length*1.5;
  if(L.t==null){const last=tl[tl.length-1];const from=last?last.ll:home;const km=dpKm(from,L.ll);return {ok:true,cost:(km==null?8:km)+load,km,t:last?last.t+DP.visit+dpTrav(km):dpT(CFG.defaultStart||"10:00")+dpTrav(km)}}
  let prev=null,next=null;for(const x of tl){if(x.t<=L.t)prev=x;else{next=x;break}}
  const a=prev?prev.ll:home,kA=dpKm(a,L.ll),kB=next?dpKm(L.ll,next.ll):0,kAB=next?dpKm(a,next.ll):0;
  let ok=true;if(prev&&prev.t+DP.visit+dpTrav(kA)>L.t+DP.slack)ok=false;if(next&&L.t+DP.visit+dpTrav(kB)>next.t+DP.slack)ok=false;
  const km=kA;const extra=(kA==null||kB==null||kAB==null)?8:Math.max(0,kA+kB-kAB);return {ok,cost:extra+load+(ok?0:500),km,t:L.t}}
function dpPlan(date,force){const ex=dpExecs();const P={};ex.forEach(e=>P[e.slug]=dpBooked(e.slug,date));const out=[];
  const pool=dpPool(date).sort((a,b)=>(a.t??9999)-(b.t??9999)||(!!b.ll)-(!!a.ll));
  for(const L of pool){let best=null;const f=force&&force[L.id];
    if(f==="skip"){out.push({...L,slug:"",why:"Skipped"});continue}
    for(const e of ex){if(f&&f!==e.slug)continue;const c=dpCost(e.slug,P[e.slug],L);if(!best||c.cost<best.c.cost)best={slug:e.slug,c}}
    if(!best){out.push({...L,slug:"",why:"No sales executive"});continue}
    const it={...L,slug:best.slug,km:best.c.km,clash:!best.c.ok,eta:best.c.t,nopin:!L.ll};P[best.slug].push({t:best.c.t,ll:L.ll,name:L.l.name});out.push(it)}
  return out}
let DPF={},DPD=null;
function openDispatch(date){DPD=date||DPD||TOMORROW;const plan=dpPlan(DPD,DPF);const ex=dpExecs();
  const by={};plan.forEach(x=>{(by[x.slug||""]=by[x.slug||""]||[]).push(x)});
  const row=x=>{const l=x.l;return `<div class="srow" style="align-items:flex-start;gap:8px"><span style="flex:1;min-width:0"><b>${x.eta!=null?fmt(x.eta)+" · ":""}${esc(l.name||"Lead")}</b>${x.clash?` <span class="stat r">⏰ time clash</span>`:""}${x.nopin?` <span class="stat y">📍 no pin</span>`:""}<br><span class="sub">${esc(l.mob||"")} · ${esc(l.area||l.addr||"")}${l.pt?" · 🕒 "+esc(l.pt):""}${x.km!=null?" · "+x.km.toFixed(1)+" km":""}</span></span>
    <select data-dpx="${esc(x.id)}" style="max-width:120px"><option value="">Auto</option>${ex.map(e=>`<option value="${e.slug}" ${DPF[x.id]===e.slug?"selected":""}>${esc(e.name)}</option>`).join("")}<option value="skip" ${DPF[x.id]==="skip"?"selected":""}>Skip</option></select></div>`};
  const n=plan.filter(x=>x.slug).length;
  $("sheet").innerHTML=`<h2>🤖 Auto plan</h2><div class="hint">Har lead sabse paas wale free sales executive ko – customer ka time, doori aur kaam ka load dekh kar. Badalna ho to dropdown se badlo.</div>
   <div class="fld"><label>Visit date</label><input type="date" id="dpD" value="${DPD}" min="${TODAY}"></div>
   ${plan.length?ex.map(e=>{const L=by[e.slug]||[];const b=dpBooked(e.slug,DPD).length;return `<div class="card" style="padding:12px;margin:8px 0"><h3 style="margin:0 0 6px;color:${e.color||"inherit"}">👔 ${esc(e.name)} <span class="sub">· ${L.length} new${b?` + ${b} already booked`:""}</span></h3>${L.length?L.map(row).join(""):`<div class="sub">No new visit</div>`}</div>`}).join("")+((by[""]||[]).length?`<div class="card" style="padding:12px"><h3 style="margin:0 0 6px">⏸️ Not assigned</h3>${by[""].map(row).join("")}</div>`:""):`<div class="card empty">Is date ke liye koi naya lead nahi. Lead me "Visit date" bharo ya status New rakho.</div>`}
   <div class="err" id="dpE"></div>${n?`<button class="sbtn" id="dpOk" style="background:#16a34a">✅ Approve & send ${n} visit${n>1?"s":""}</button>`:""}<button class="cbtn" id="dpC">Close</button>`;
  $("mask").classList.add("on");$("dpC").onclick=()=>{DPF={};closeSheet()};
  $("dpD").onchange=()=>{DPD=$("dpD").value||TOMORROW;openDispatch(DPD)};
  document.querySelectorAll("[data-dpx]").forEach(sel=>sel.onchange=()=>{if(sel.value)DPF[sel.dataset.dpx]=sel.value;else delete DPF[sel.dataset.dpx];openDispatch(DPD)});
  if($("dpOk"))$("dpOk").onclick=async()=>{$("dpOk").disabled=true;let done=0;const per={};
    try{for(const x of plan){if(!x.slug)continue;const l=x.l;
      const time=l.pt||(x.eta!=null?`${fmt(x.eta)} – ${fmt(x.eta+120)}`:"Time to be confirmed");
      const s=stopBase({name:l.name,mob:l.mob,addr:l.addr||l.area||"",link:l.link||"",ll:x.ll||undefined,date:DPD,time});
      s.product=/Honeycomb/.test(l.product||"")?"Honeycomb Partition Door":/Duet/.test(l.product||"")?"Duet System":/Mesh$/.test(l.product||"")?"Pleated Mosquito Mesh Door":(l.product||"");s.work="Site inspection + measurement + samples";s.src="lead:"+x.id;s.wa=true;s.callFirst=1;
      await addStop(x.slug,DPD,s);await privUpd("leads/"+x.id,{status:"visit",exec:x.slug,stopId:s.id,visitDate:DPD,next:DPD,updated:Date.now(),lastNote:"Auto plan → "+((execBy(x.slug)||{}).name||x.slug)+" · "+niceDay(DPD)});
      per[x.slug]=(per[x.slug]||0)+1;done++}
      for(const sl in per)notifySlug(sl,{title:`📋 ${per[sl]} new visit${per[sl]>1?"s":""} · ${niceDay(DPD)}`,body:"Customer ko call karke confirm karo – app me ✅ / 📅 / ❌ dabao.",kind:"dispatch"});
      DPF={};closeSheet();toast(`✅ ${done} visits sent`);render()}catch(e){$("dpE").textContent="Could not save: "+(e.code||e.message);$("dpOk").disabled=false}}}
/* ---- team: call outcome on each visit ---- */
function callOf(slug,date,id){return ((((TRIPS[date+"-"+slug]||{}).stops||{})[id]||{}).call)||null}
function callRowHTML(slug,date,s){if(isInst(slug)||isComp(s))return "";const c=callOf(slug,date,s.id);
  if(c)return `<div class="callrow done ${c.s}">${c.s==="ok"?"✅ Customer ne confirm kiya":c.s==="resched"?`📅 Reschedule: ${esc(niceDay(c.date))}${c.time?" · "+esc(c.time):""} – office naya plan bhejega`:`❌ Mana kiya${c.note?" · "+esc(c.note):""}`}</div>`;
  return `<div class="callrow" onclick="event.stopPropagation()"><div class="sub">📞 Customer se baat hui?</div><div class="cbs"><button data-call="${esc(date)}|${esc(s.id)}|ok">✅ Aa jaao</button><button data-call="${esc(date)}|${esc(s.id)}|resched">📅 Date/time badlo</button><button data-call="${esc(date)}|${esc(s.id)}|no">❌ Mana</button></div></div>`}
async function callSave(slug,date,id,v){v.at=Date.now();v.by=slug;try{await RDB.ref(`trips/${date}-${slug}`).update({exec:slug,date,[`stops/${safeId(id)}/call`]:v});const k=date+"-"+slug;TRIPS[k]=TRIPS[k]||{exec:slug,date};TRIPS[k].stops=TRIPS[k].stops||{};TRIPS[k].stops[safeId(id)]=Object.assign(TRIPS[k].stops[safeId(id)]||{},{call:v});
  try{if(window.SVN&&SVN.ownerId){const ou=await SVN.ownerId();if(ou)SVN.send(ou,{title:v.s==="ok"?"✅ Visit confirmed":v.s==="resched"?"📅 Visit rescheduled":"❌ Visit cancelled",body:`${(execBy(slug)||{}).name||slug}: ${v.s==="resched"?"Nayi date "+(P0.okDate(v.date)?new Date(v.date+"T00:00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"}):v.date)+(v.time?" · "+v.time:""):v.note||""}`,kind:"call"})}}catch(_){}
  toast(v.s==="ok"?"✅ Confirmed":v.s==="resched"?"📅 Reschedule saved – office ko pata chal gaya":"❌ Saved");render()}catch(e){toast("Could not save – internet check karo")}}
function callAsk(slug,date,id,kind){const r=ROUTES[date+"-"+slug],s=((r&&r.stops)||[]).find(x=>x&&x.id===id)||{};
  if(kind==="ok"){callSave(slug,date,id,{s:"ok"});return}
  if(kind==="no"){$("sheet").innerHTML=`<h2>❌ Visit cancel</h2><div class="hint">${esc(s.name||"")}</div><div class="fld"><label>Reason</label><select id="cnR">${["Not interested","Rate zyada laga","Kahin aur se le liya","Baad me khud call karenge","Number band / no answer"].map(x=>`<option>${x}</option>`).join("")}</select></div><div class="fld"><label>Note</label><input id="cnN"></div><button class="sbtn" id="cnOk" style="background:#dc2626">Save</button><button class="cbtn" id="cnC">Back</button>`;
    $("mask").classList.add("on");$("cnC").onclick=closeSheet;$("cnOk").onclick=()=>{const n=[$("cnR").value,$("cnN").value.trim()].filter(Boolean).join(" · ");closeSheet();callSave(slug,date,id,{s:"no",note:n})};return}
  $("sheet").innerHTML=`<h2>📅 Reschedule</h2><div class="hint">${esc(s.name||"")} · customer ne naya time diya</div><div class="fld two"><div><label>New date *</label><input type="date" id="rsD" min="${TODAY}" value="${addDays(date,1)}"></div><div><label>New time</label><input id="rsT" placeholder="e.g. 4 PM – 6 PM"></div></div><div class="fld"><label>Note</label><input id="rsN"></div><div class="err" id="rsE"></div><button class="sbtn" id="rsOk">Save</button><button class="cbtn" id="rsC">Back</button>`;
  $("mask").classList.add("on");$("rsC").onclick=closeSheet;$("rsOk").onclick=()=>{const d=$("rsD").value;if(!d||d<TODAY){$("rsE").textContent="Date chuno";return}closeSheet();callSave(slug,date,id,{s:"resched",date:d,time:$("rsT").value.trim(),note:$("rsN").value.trim()})}}
if(typeof bindJobCards==="function"){const _bjc=bindJobCards;bindJobCards=function(slug){_bjc.apply(this,arguments);document.querySelectorAll("[data-call]").forEach(b=>b.onclick=e=>{e.stopPropagation();const [d,id,k]=b.dataset.call.split("|");callAsk(slug,d,id,k)})}}
(function(){const c=document.createElement("style");c.textContent=`.callrow{margin:10px 0 4px;padding:10px;border-radius:14px;background:linear-gradient(180deg,#fffdf7,#f7f0df);border:1px solid #eadfc6}.callrow .cbs{display:grid;grid-template-columns:1fr 1.25fr .8fr;gap:6px;margin-top:6px}.callrow .cbs button{border:1px solid #e3d7bd;background:#fff;border-radius:11px;padding:9px 4px;font:700 12.5px inherit;cursor:pointer}.callrow.done{font-weight:700;font-size:13px}.callrow.done.ok{background:#ecfdf3;border-color:#bbf7d0;color:#166534}.callrow.done.resched{background:#fff8e6;border-color:#f5dfa0;color:#7a5a0a}.callrow.done.no{background:#fef2f2;border-color:#fecaca;color:#991b1b}`;document.head.appendChild(c)})();
/* ---- owner: apply call outcomes to leads + routes (also runs in the 10-min server sync) ---- */
/* A visit that was put straight on a route (WhatsApp booking) can point to a lead nobody ever filled in: the lead list then had a nameless "Lead" without a number,
   and Auto plan could have booked the same customer twice. The list now takes name, number, address and product from that visit – on screen only. Saving them is the owner's tap ("Purana data theek karo"). */
const LGH=new Map(),LGH_ON=new WeakSet();
const leadProd=s=>({"Pleated Mosquito Mesh Door":"Pleated Mosquito Mesh","Honeycomb Partition Door":"Honeycomb Partition"})[prodOf(s)]||prodOf(s);
function leadFill(){try{if(!Object.keys(ROUTES).length)return;/* visits not loaded yet */const L=(typeof PRIV==="object"&&PRIV&&PRIV.leads)||{},d10=x=>{const m=String(x||"").replace(/\D/g,"").slice(-10);return m.length===10?m:""};let ix=null;
  for(const id in L){const l=L[id];if(!l)continue;if(LGH_ON.has(l))continue;if(l.name&&l.mob){LGH.delete(id);continue}
    if(!ix){ix={};for(const k in ROUTES){const r=ROUTES[k];for(const s of (r&&r.stops)||[])if(s){const v={s,date:r.date,slug:r.exec},m=d10(s.mob),q=String(s.src||"");if(s.id)ix[s.id]=v;if(q.startsWith("lead:"))ix[q]=v;if(m&&(!ix["m"+m]||ix["m"+m].date<r.date))ix["m"+m]=v}}}
    const m=(String(id).match(/(\d{10})$/)||[])[1]||"",v=ix[l.stopId]||ix["lead:"+id]||(m&&ix["m"+m])||null,s=(v&&v.s)||{};if(!v&&!m)continue;
    LGH.set(id,v?{...v,was:{name:l.name||"",mob:l.mob||"",status:l.status||""}}:null);LGH_ON.add(l);
    if(!l.mob)l.mob=d10(s.mob)||m;if(!l.name)l.name=String(s.name||"").trim()||("Customer "+l.mob.slice(0,5)+" "+l.mob.slice(5));if(!l.addr&&s.addr)l.addr=s.addr;if(v&&!l.product)l.product=leadProd(s);if(v&&!l.status)l.status="visit";if(v&&!l.visitDate)l.visitDate=v.date}}catch(e){console.warn("leadFill",e)}}
/* what such a lead needs to be a complete record of its own */
function leadBase(id,s,r){const l=((typeof PRIV==="object"&&PRIV&&PRIV.leads)||{})[id];if(!s||(l&&l.name&&l.mob&&!LGH.has(id)))return {};const x=l||{};
  return {name:x.name||s.name||"",mob:x.mob||String(s.mob||"").replace(/\D/g,"").slice(-10),addr:x.addr||s.addr||"",product:x.product||leadProd(s),status:x.status||"visit",stopId:x.stopId||s.id,exec:x.exec||(r&&r.exec)||"",visitDate:x.visitDate||(r&&r.date)||"",created:x.created||Date.parse(((r&&r.date)||TODAY)+"T09:00:00")}}
if(typeof renderLeads==="function"){const _rlF=renderLeads;renderLeads=function(){leadFill();return _rlF.apply(this,arguments)}}
if(typeof dpPool==="function"){const _dpF=dpPool;dpPool=function(){leadFill();return _dpF.apply(this,arguments)}}
let DP_BUSY=false;
async function dpApply(){if(DP_BUSY||!isOwner||typeof PRIV_ON==="undefined"||!PRIV_ON)return;DP_BUSY=true;
  try{for(const k in TRIPS){const T=TRIPS[k];if(!T||!T.stops||!T.exec||!T.date)continue;
    for(const sid in T.stops){const c=(T.stops[sid]||{}).call;if(!c||c.done)continue;
      const r=ROUTES[k],st=((r&&r.stops)||[]);const s=st.find(x=>x&&safeId(x.id)===sid);const lid=s&&String(s.src||"").startsWith("lead:")?s.src.slice(5):Object.keys(PRIV.leads||{}).find(i=>(PRIV.leads[i]||{}).stopId===(s&&s.id));
      if(c.s==="resched"&&s){if(!P0.okDate(c.date)||c.date<TODAY){console.warn("resched: bad date",c.date);try{toast(`⚠️ ${s.name||"Customer"}: nayi date galat thi (${c.date||"khaali"}) – visit jahan thi wahin hai, date phir se daalo`)}catch(_){}await RDB.ref(`trips/${k}/stops/${sid}/call/done`).set(Date.now()).catch(()=>{});continue}if(lid)await db.doc("routes/"+k).update({stops:st.map(x=>x&&x.id===s.id?Object.assign({},x,{movedTo:c.date,movedWhy:"Customer ne nayi date di · lead dispatch me"}):x)});else await P0.move(s.id,c.date,r.exec,"Customer ne call pe date badli",{time:c.time||""});
        if(lid)await privUpd("leads/"+lid,{...leadBase(lid,s,r),status:"resched",pd:c.date,pt:c.time||"",stopId:null,exec:null,next:c.date,lastNote:`📅 Customer ne ${niceDay(c.date)}${c.time?" "+c.time:""} diya${c.note?" · "+c.note:""}`,updated:Date.now()})}
      else if(c.s==="no"&&s){await db.doc("routes/"+k).update({stops:st.map(x=>x&&x.id===s.id?Object.assign({},x,{cancelled:true,cancelWhy:c.note||""}):x)});
        if(lid)await privUpd("leads/"+lid,{...leadBase(lid,s,r),status:"lost",lostWhy:c.note||"",lastNote:"❌ Call pe mana · "+(c.note||""),updated:Date.now()})}
      else if(c.s==="ok"&&lid&&(s||(PRIV.leads||{})[lid]))await privUpd("leads/"+lid,{...leadBase(lid,s,r),lastNote:"✅ Call pe confirm",updated:Date.now()});
      await RDB.ref(`trips/${k}/stops/${sid}/call/done`).set(Date.now()).catch(()=>{});c.done=Date.now()}}}
  catch(e){console.warn("dispatch apply",e)}finally{DP_BUSY=false}}
setInterval(()=>{try{dpApply()}catch(_){}},30000);
if(typeof LST==="object"){LST.resched=["Rescheduled","y"]}
if(typeof ownerAlerts==="function"){const _oa=ownerAlerts;ownerAlerts=function(){const A=_oa.apply(this,arguments);try{const n=dpPool(TOMORROW).length,nt=dpPool(TODAY).filter(x=>x.l.pd===TODAY).length;if(n)A.unshift({c:"b",t:`🤖 ${n} lead(s) ready for tomorrow's Auto plan`,go:"leads"});if(nt)A.unshift({c:"r",t:`🤖 ${nt} lead(s) for TODAY not assigned yet`,go:"leads"})}catch(_){}return A}}
/* ===== 🛰️ LIVE 3D — owner Team Live Map (MapLibre + OpenFreeMap, free, no key) =====
   Tilted 3D city with extruded buildings, gold factory tower, glowing trails, smooth gliding avatars,
   honest status (🟢 live ≤3 min · 🟡 ≤15 min · ⚪ older), what each person is doing right now, cinematic tour.
   Falls back to the old flat map if WebGL / MapLibre is not available. */
const L3={map:null,on:false,ready:false,mk:{},pos:{},trails:{},tour:null,spin:null,sel:null,fs:false,lib:null,anim:null};
const L3CSS=`#l3wrap{position:relative;height:68vh;border-radius:22px;overflow:hidden;border:1px solid rgba(216,180,92,.55);box-shadow:0 24px 50px -24px rgba(40,30,10,.55),0 0 0 4px rgba(216,180,92,.08);margin-bottom:12px;background:radial-gradient(800px 500px at 60% 20%,#f7f0e1,#e6dcc8)}
#l3wrap.fs{position:fixed;inset:0;height:auto;border-radius:0;z-index:60;margin:0}
#l3map{position:absolute;inset:0}
.l3top{position:absolute;left:10px;right:10px;top:10px;z-index:3;display:flex;gap:6px;flex-wrap:wrap;pointer-events:none}
.l3k{pointer-events:auto;display:flex;align-items:center;gap:5px;padding:6px 9px;border-radius:999px;background:rgba(18,16,12,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#f3e3b5;font:800 11.5px Manrope,system-ui;border:1px solid rgba(216,180,92,.45);box-shadow:0 8px 18px -10px rgba(0,0,0,.6)}
.l3k b{font-size:13px;color:#fff;font-variant-numeric:tabular-nums}.l3k i{width:9px;height:9px;border-radius:50%;display:inline-block}
.l3btns{position:absolute;right:10px;bottom:12px;z-index:3;display:flex;flex-direction:column;gap:8px}
.l3b{width:46px;height:46px;border-radius:15px;border:1px solid rgba(216,180,92,.6);background:linear-gradient(145deg,#211d16,#0e0d0a);color:#f3e3b5;font-size:19px;display:grid;place-items:center;box-shadow:0 4px 0 #000,0 10px 20px -8px rgba(0,0,0,.7);cursor:pointer;transition:transform .15s}
.l3b:active{transform:translateY(3px);box-shadow:0 1px 0 #000}.l3b.on{background:linear-gradient(145deg,#f6e7b8,#b8923a);color:#1d1608}
.l3live{position:absolute;left:12px;bottom:14px;z-index:3;font:800 10.5px Manrope;letter-spacing:2px;color:#fff;background:#dc2626;border-radius:6px;padding:4px 8px;display:flex;gap:6px;align-items:center;box-shadow:0 6px 16px -6px rgba(220,38,38,.8)}
.l3live i{width:7px;height:7px;border-radius:50%;background:#fff;animation:l3blink 1.2s infinite}@keyframes l3blink{50%{opacity:.2}}
.l3av{position:relative;width:46px;height:46px;transform:translateY(-6px);cursor:pointer}
.l3av .rg{position:absolute;inset:0;border-radius:50%;background:var(--c);box-shadow:0 0 0 3px #fff,0 10px 18px -4px rgba(0,0,0,.55),0 0 22px var(--c);display:grid;place-items:center;color:#fff;font:900 17px Manrope;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.l3av .tail{position:absolute;left:50%;bottom:-9px;width:0;height:0;margin-left:-7px;border:7px solid transparent;border-top:9px solid #fff}
.l3av .pl{position:absolute;inset:-10px;border-radius:50%;border:3px solid var(--c);opacity:0;animation:l3p 2s infinite}.l3av .pl.b{animation-delay:1s}
@keyframes l3p{0%{transform:scale(.55);opacity:.9}100%{transform:scale(1.6);opacity:0}}
.l3av.amber .rg{filter:saturate(.6)}.l3av.amber .pl{display:none}.l3av.old .rg{filter:grayscale(1) opacity(.7)}.l3av.old .pl{display:none}
.l3av .nm{position:absolute;top:52px;left:50%;transform:translateX(-50%);white-space:nowrap;font:800 11.5px Manrope;color:#17140f;background:rgba(255,253,248,.94);border:1.5px solid var(--c);padding:2px 8px;border-radius:8px;box-shadow:0 4px 10px -4px rgba(0,0,0,.4)}
.l3av.sel .rg{box-shadow:0 0 0 3px #fff,0 0 0 6px #d9b35c,0 0 30px #d9b35c}
.l3av .mv{position:absolute;right:-6px;top:-6px;background:#16a34a;color:#fff;font:900 9px Manrope;border-radius:8px;padding:2px 4px;border:2px solid #fff}
.l3fac{font:900 11px Manrope;letter-spacing:1.6px;color:#1d1608;background:linear-gradient(135deg,#f6e7b8,#d9b35c 50%,#b8923a);padding:5px 10px;border-radius:9px;border:1.5px solid #fff;box-shadow:0 8px 18px -6px rgba(120,88,20,.7);white-space:nowrap;transform:translateY(-70px)}
.l3list{display:grid;gap:8px}
.l3c{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:18px;background:linear-gradient(180deg,#fffefb,#f8f1e3);border:1px solid var(--line,#e6dccb);box-shadow:0 1px 0 #fff inset,0 10px 22px -16px rgba(60,44,12,.5);cursor:pointer;transition:transform .15s}
.l3c:active{transform:scale(.98)}.l3c .a{width:42px;height:42px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff;font:900 16px Manrope;background:var(--c);box-shadow:0 0 0 3px #fff,0 0 0 4.5px var(--c)}
.l3c .a.old{filter:grayscale(1) opacity(.6)}.l3c .t{flex:1;min-width:0}.l3c .t b{font-size:15px}.l3c .t div{font-size:12.5px;color:#7a7264;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.l3c .s{text-align:right;font:800 11px Manrope;white-space:nowrap}.l3c .s em{display:block;font-style:normal;font-size:16px;color:#17140f;font-variant-numeric:tabular-nums}
.l3dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px}
.l3sec{font:800 11px Manrope;letter-spacing:1.8px;text-transform:uppercase;color:#8a6a24;margin:14px 2px 6px}`;
function l3State(slug){const lv=LIVE[slug];if(!lv||lv.date!==TODAY||!lv.at)return {k:"off",age:null};const age=Math.min((Date.now()-lv.at)/60000,lv.hb?(Date.now()-lv.hb)/60000:1e9);return {k:age<=3?"live":age<=15?"amber":"old",age,lv,still:lv.hb&&(Date.now()-lv.at)/60000>5}}
function l3Ago(m){return m<1?"abhi":m<60?Math.round(m)+" min":Math.floor(m/60)+"h "+Math.round(m%60)+"m"}
function l3Doing(E){const slug=E.slug,st=l3State(slug),T=tripToday(slug)||{},ev=eventsOf(slug)||{};const list=todayList(slug)||[];
  if(T.finish)return {t:"🏁 Day closed",c:"#64748b"};
  const here=list.find(s=>(ev[s.id]||{}).arr&&!(ev[s.id]||{}).dep);if(here)return {t:`📍 At site · ${here.name}`,c:"#0b6b5c",site:here};
  if(st.lv&&dpKm([st.lv.lat,st.lv.lng],FACT.ll)!=null&&dpKm([st.lv.lat,st.lv.lng],FACT.ll)<0.3)return {t:"🏭 At factory",c:"#8a6a24",fac:1};
  const nx=list.find(s=>!(ev[s.id]||{}).dep&&!s.cancelled&&!s.movedTo);
  if(nx&&st.lv&&nx.ll){const km=dpKm([st.lv.lat,st.lv.lng],nx.ll);return {t:`🚗 To ${nx.name} · ${km.toFixed(1)} km · ~${Math.max(3,dpTrav(km))} min`,c:"#1d4ed8",next:nx}}
  if(!T.start)return {t:isFactory(slug)?"🏭 Not checked in":"⏳ Not started",c:"#94a3b8"};
  if(!list.length)return {t:"🛣️ On duty · no site today",c:"#64748b"};
  return {t:nx?`➡️ Next: ${nx.name}`:"✅ All sites done",c:"#16a34a",next:nx}}
function l3Load(){if(window.maplibregl)return Promise.resolve(true);if(L3.lib)return L3.lib;
  L3.lib=new Promise(res=>{const c=document.createElement("link");c.rel="stylesheet";c.href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css";document.head.appendChild(c);
    const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js";s.onload=()=>res(!!window.maplibregl);s.onerror=()=>res(false);document.head.appendChild(s);setTimeout(()=>res(!!window.maplibregl),12000)});return L3.lib}
function l3WebGL(){try{const c=document.createElement("canvas");return !!(c.getContext("webgl2")||c.getContext("webgl"))}catch(_){return false}}
function l3Kill(){try{clearInterval(L3.tour);clearInterval(L3.spin);cancelAnimationFrame(L3.anim)}catch(_){}L3.tour=L3.spin=null;if(L3.map){try{L3.map.remove()}catch(_){}}L3.map=null;L3.on=false;L3.ready=false;L3.mk={};L3.pos={};L3.trails={};L3.sel=null}
if(typeof renderMap==="function"&&typeof mapUpdate==="function"&&typeof mapKill==="function"){
  const _rmFlat=renderMap,_muFlat=mapUpdate,_mkFlat=mapKill;
  mapKill=function(){l3Kill();return _mkFlat.apply(this,arguments)};
  mapUpdate=function(){if(L3.on)return l3Update();return _muFlat.apply(this,arguments)};
  renderMap=function(){if(!isOwner){view="login";return render()}
    if(L3.on&&$("l3map")){l3Update();return}
    if(window.SV_FLATMAP||!l3WebGL())return _rmFlat.apply(this,arguments);
    _mkFlat();l3Kill();L3.on=true;
    $("view").innerHTML=`<div class="live anim"><div class="who"><span>LIVE · COMMAND CENTRE</span><button id="back">← Back</button></div><div class="nx" id="mapSum">Loading 3D city…</div></div>
      <div id="l3wrap"><div id="l3map"></div><div class="l3top" id="l3kpi"></div><div class="l3live"><i></i>LIVE</div>
      <div class="l3btns"><button class="l3b" id="l3tour" title="Cinematic tour">🎬</button><button class="l3b" id="l3all" title="Show everyone">🌐</button><button class="l3b" id="l3tilt" title="2D / 3D">3D</button><button class="l3b" id="l3fs" title="Full screen">⛶</button></div></div>
      <div id="l3list" class="l3list"></div><style>${L3CSS}</style>`;
    $("back").onclick=()=>{l3Kill();view="owner";render()};
    $("l3fs").onclick=()=>{L3.fs=!L3.fs;$("l3wrap").classList.toggle("fs",L3.fs);$("l3fs").classList.toggle("on",L3.fs);setTimeout(()=>L3.map&&L3.map.resize(),60)};
    $("l3tilt").onclick=()=>{if(!L3.map)return;const flat=L3.map.getPitch()<10;L3.map.easeTo({pitch:flat?60:0,bearing:flat?-20:0,duration:1200});$("l3tilt").textContent=flat?"3D":"2D"};
    $("l3all").onclick=()=>{l3StopTour();L3.sel=null;l3Fit(true)};
    $("l3tour").onclick=()=>{if(L3.tour)l3StopTour();else l3StartTour()};
    l3Load().then(ok=>{if(!ok||!L3.on||!$("l3map")){L3.on=false;return _rmFlat.apply(this,arguments)}l3Init()});
    l3List()}}
function l3Init(){const m=new maplibregl.Map({container:"l3map",style:"https://tiles.openfreemap.org/styles/positron",center:[FACT.ll[1],FACT.ll[0]],zoom:11.2,pitch:58,bearing:-20,antialias:true,attributionControl:{compact:true},maxPitch:75});L3.map=m;
  let loaded=false;setTimeout(()=>{if(!loaded&&L3.map===m&&!L3.ready){$("mapSum").textContent="3D map slow – showing live list";}},10000);
  m.on("load",()=>{loaded=true;L3.ready=true;try{l3Style(m)}catch(e){console.warn("l3 style",e)}l3Update();l3Fit(false);l3Trails();
    m.on("dragstart",l3StopTour);m.on("click",e=>{const f=m.queryRenderedFeatures(e.point,{layers:["l3-stops"]})[0];if(f)new maplibregl.Popup({offset:12}).setLngLat(f.geometry.coordinates).setHTML(`<b>${esc(f.properties.n)}</b><br>${esc(f.properties.w)} · ${f.properties.d==="1"?"✅ Done":"⏳ "+esc(f.properties.t)}`).addTo(m)})});
  m.on("error",e=>console.warn("l3",e&&e.error&&e.error.message))}
function l3Style(m){/* luxe warm palette + 3D buildings + gold factory tower */
  const set=(id,p,v)=>{try{if(m.getLayer(id))m.setPaintProperty(id,p,v)}catch(_){}};
  set("background","background-color","#f4eee2");set("water","fill-color","#cfe0e6");set("park","fill-color","#e2ead2");set("landcover_wood","fill-color","#dfe7cc");set("landuse_residential","fill-color","#efe7d8");
  ["highway_major_inner","highway_motorway_inner"].forEach(id=>set(id,"line-color","#ffffff"));["highway_major_casing","highway_motorway_casing"].forEach(id=>set(id,"line-color","#e2d3b2"));
  if(m.getLayer("building"))m.setLayoutProperty("building","visibility","none");
  const lab=(m.getStyle().layers.find(l=>l.type==="symbol")||{}).id;
  m.addLayer({id:"l3-bld",type:"fill-extrusion",source:"openmaptiles","source-layer":"building",minzoom:12.5,paint:{"fill-extrusion-color":["interpolate",["linear"],["coalesce",["get","render_height"],8],0,"#efe6d4",20,"#e6d6b5",60,"#d9bf8a",120,"#c9a24a"],"fill-extrusion-height":["interpolate",["linear"],["zoom"],12.5,0,14,["coalesce",["get","render_height"],8]],"fill-extrusion-base":["coalesce",["get","render_min_height"],0],"fill-extrusion-opacity":.9}},lab);
  const [la,lo]=FACT.ll,d=.00028,ring=[[lo-d,la-d],[lo+d,la-d],[lo+d,la+d],[lo-d,la+d],[lo-d,la-d]];
  m.addSource("l3-fac",{type:"geojson",data:{type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[ring]}}});
  m.addLayer({id:"l3-fac",type:"fill-extrusion",source:"l3-fac",paint:{"fill-extrusion-color":"#c9a24a","fill-extrusion-height":160,"fill-extrusion-opacity":.92}});
  const fe=document.createElement("div");fe.className="l3fac";fe.textContent="🏭 SV SCREENS";L3.facMk=new maplibregl.Marker({element:fe,anchor:"bottom"}).setLngLat([lo,la]).addTo(m);
  m.addSource("l3-trails",{type:"geojson",data:{type:"FeatureCollection",features:[]},lineMetrics:true});
  m.addLayer({id:"l3-trail-glow",type:"line",source:"l3-trails",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":12,"line-opacity":.16,"line-blur":6}});
  m.addLayer({id:"l3-trail",type:"line",source:"l3-trails",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":4,"line-opacity":.85}});
  m.addSource("l3-next",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
  m.addLayer({id:"l3-next",type:"line",source:"l3-next",paint:{"line-color":["get","c"],"line-width":2.5,"line-dasharray":[1.5,1.5],"line-opacity":.9}});
  m.addSource("l3-stops",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
  m.addLayer({id:"l3-stops",type:"circle",source:"l3-stops",paint:{"circle-radius":["interpolate",["linear"],["zoom"],10,4,16,9],"circle-color":["case",["==",["get","d"],"1"],"#94a3b8","#ffffff"],"circle-stroke-color":["get","c"],"circle-stroke-width":3,"circle-pitch-alignment":"map"}});
  m.addLayer({id:"l3-stops-lbl",type:"symbol",source:"l3-stops",minzoom:13,layout:{"text-field":["get","n"],"text-font":["Noto Sans Bold"],"text-size":11,"text-offset":[0,1.3],"text-anchor":"top"},paint:{"text-color":"#3a3122","text-halo-color":"#fffdf8","text-halo-width":1.6}})}
function l3Trails(){if(!L3.map)return;(CFG.execs||[]).forEach(E=>{if(isFactory(E.slug))return;RDB.ref("path/"+TODAY+"-"+E.slug).once("value").then(s=>{const pts=[];s.forEach(c=>{const v=c.val();if(v)pts.push([v[1],v[0]])});L3.trails[E.slug]=pts;l3Update()}).catch(()=>{})})}
function l3Glide(slug,to){/* smooth glide between GPS fixes */const mk=L3.mk[slug];if(!mk)return;const from=L3.pos[slug]||to;L3.pos[slug]=to;const t0=performance.now(),dur=1600;
  const step=t=>{const k=Math.min(1,(t-t0)/dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;mk.setLngLat([from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e]);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function l3Update(){l3List();const m=L3.map;if(!m||!L3.ready)return;const ex=CFG.execs||[];let K={live:0,amber:0,old:0,off:0,move:0,site:0};const stops=[],nexts=[],trails=[];const atFac=[];
  ex.forEach(E=>{if(isFactory(E.slug)){if(tripToday(E.slug).start&&!tripToday(E.slug).finish)atFac.push(E.name);if(L3.mk[E.slug]){L3.mk[E.slug].remove();delete L3.mk[E.slug]}return}const st=l3State(E.slug);K[st.k]++;const D=l3Doing(E);if(D.site)K.site++;const moving=st.lv&&st.lv.spd!=null&&st.lv.spd>=5&&st.k==="live";if(moving)K.move++;
    (todayList(E.slug)||[]).forEach(s=>{if(!s.ll)return;const e=(eventsOf(E.slug)||{})[s.id]||{};stops.push({type:"Feature",properties:{n:s.name||"",w:E.name,c:E.color,d:e.dep?"1":"0",t:s.time||""},geometry:{type:"Point",coordinates:[s.ll[1],s.ll[0]]}})});
    const tr=L3.trails[E.slug]||[];const tail=st.lv?[...tr,[st.lv.lng,st.lv.lat]]:tr;if(tail.length>1)trails.push({type:"Feature",properties:{c:E.color},geometry:{type:"LineString",coordinates:tail}});
    if(st.k==="off"||(D.fac&&isFactory(E.slug))){if(D.fac)atFac.push(E.name);if(L3.mk[E.slug]){L3.mk[E.slug].remove();delete L3.mk[E.slug];delete L3.pos[E.slug]}return}
    if(D.next&&D.next.ll&&st.k!=="old")nexts.push({type:"Feature",properties:{c:E.color},geometry:{type:"LineString",coordinates:[[st.lv.lng,st.lv.lat],[D.next.ll[1],D.next.ll[0]]]}});
    const nm=E.name.replace(/^Team /,"").split(" ")[0];const cls=`l3av ${st.k==="live"?"":st.k} ${L3.sel===E.slug?"sel":""}`;
    const html=`<div class="rg">${esc(nm[0]||"?")}</div><div class="tail"></div><span class="pl"></span><span class="pl b"></span>${moving?`<span class="mv">${st.lv.spd} km/h</span>`:""}<div class="nm">${esc(nm)}${st.k!=="live"?" · "+l3Ago(st.age):""}</div>`;
    let mk=L3.mk[E.slug];const to=[st.lv.lng,st.lv.lat];
    if(!mk){const el=document.createElement("div");el.className=cls;el.style.setProperty("--c",E.color);el.innerHTML=html;el.onclick=ev=>{ev.stopPropagation();l3Focus(E.slug)};mk=new maplibregl.Marker({element:el,anchor:"bottom"}).setLngLat(to).addTo(m);L3.mk[E.slug]=mk;L3.pos[E.slug]=to}
    else{const el=mk.getElement();el.className=cls;el.innerHTML=html;const p=L3.pos[E.slug];if(!p||p[0]!==to[0]||p[1]!==to[1])l3Glide(E.slug,to)}});
  try{m.getSource("l3-stops").setData({type:"FeatureCollection",features:stops});m.getSource("l3-next").setData({type:"FeatureCollection",features:nexts});m.getSource("l3-trails").setData({type:"FeatureCollection",features:trails})}catch(_){}
  if(L3.facMk)L3.facMk.getElement().textContent=atFac.length?`🏭 SV SCREENS · ${atFac.length} inside`:"🏭 SV SCREENS";
  const k=$("l3kpi");if(k)k.innerHTML=`<span class="l3k"><i style="background:#22c55e;box-shadow:0 0 8px #22c55e"></i>Live <b>${K.live}</b></span><span class="l3k">🚗 Moving <b>${K.move}</b></span><span class="l3k">📍 At site <b>${K.site}</b></span>${K.amber?`<span class="l3k"><i style="background:#f59e0b"></i>Weak <b>${K.amber}</b></span>`:""}<span class="l3k"><i style="background:#9ca3af"></i>Offline <b>${K.old+K.off}</b></span>`;
  const sm=$("mapSum");if(sm)sm.textContent=`${K.live} live right now · ${K.amber} weak signal · ${K.old+K.off} offline — sach wala count`}
function l3List(){const el=$("l3list");if(!el)return;const ex=(CFG.execs||[]).filter(E=>!isFactory(E.slug)).map(E=>({E,st:l3State(E.slug),D:l3Doing(E),S:status(E.slug)}));const ord={live:0,amber:1,old:2,off:3};ex.sort((a,b)=>ord[a.st.k]-ord[b.st.k]);
  const card=({E,st,D,S})=>`<div class="l3c" data-l3="${E.slug}" style="--c:${E.color}"><div class="a ${st.k==="old"||st.k==="off"?"old":""}">${esc((E.name.replace(/^Team /,"")[0]||"?"))}</div><div class="t"><b>${esc(E.name)}</b><div><span class="l3dot" style="background:${st.k==="live"?"#22c55e":st.k==="amber"?"#f59e0b":"#9ca3af"}"></span>${esc(D.t)}</div></div><div class="s" style="color:${st.k==="live"?"#16a34a":st.k==="amber"?"#b45309":"#6b7280"}">${st.k==="off"?"—":st.k==="live"?"LIVE":l3Ago(st.age)}<em>${S.n?S.done+"/"+S.n:""}</em></div></div>`;
  const on=ex.filter(x=>x.st.k!=="off"),off=ex.filter(x=>x.st.k==="off");
  el.innerHTML=`${on.length?`<div class="l3sec">On the field · ${on.length}</div>${on.map(card).join("")}`:""}${off.length?`<div class="l3sec">Not sharing location today · ${off.length}</div>${off.map(card).join("")}`:""}`;
  el.querySelectorAll("[data-l3]").forEach(c=>c.onclick=()=>{const s=c.dataset.l3;if(L3.mk[s]){l3Focus(s);window.scrollTo({top:0,behavior:"smooth"})}else openTimeline(s)});
  el.querySelectorAll("[data-l3]").forEach(c=>c.addEventListener("contextmenu",e=>{e.preventDefault();openTimeline(c.dataset.l3)}))}
function l3Focus(slug){const m=L3.map,p=L3.pos[slug];if(!m||!p)return;L3.sel=slug;l3Update();m.flyTo({center:p,zoom:16.3,pitch:65,bearing:m.getBearing()-35,speed:.9,curve:1.6,essential:true});
  const E=execBy(slug)||{name:slug},D=l3Doing(E),st=l3State(slug);
  new maplibregl.Popup({offset:[0,-58],closeButton:true,className:"l3pop"}).setLngLat(p).setHTML(`<b>${esc(E.name)}</b><br>${esc(D.t)}<br><span style="color:#7a7264">Updated ${l3Ago(st.age||0)} ago · ±${(st.lv||{}).acc||"?"} m</span><br><a href="#" onclick="openTimeline('${slug}');return false">🕒 Today's timeline</a> · <a href="https://www.google.com/maps/dir/?api=1&destination=${p[1]},${p[0]}" target="_blank">Maps</a>`).addTo(m)}
function l3Fit(anim){const m=L3.map;if(!m)return;const pts=Object.values(L3.pos);pts.push([FACT.ll[1],FACT.ll[0]]);if(pts.length<2){m.easeTo({center:pts[0],zoom:13,pitch:58,duration:anim?1200:0});return}
  const b=pts.reduce((bb,p)=>bb.extend(p),new maplibregl.LngLatBounds(pts[0],pts[0]));m.fitBounds(b,{padding:{top:70,bottom:40,left:40,right:70},pitch:55,bearing:-20,maxZoom:15,duration:anim?1400:0})}
function l3StartTour(){const order=()=>Object.keys(L3.mk).filter(s=>l3State(s).k==="live");let i=0;$("l3tour").classList.add("on");
  const next=()=>{const o=order();if(!o.length){l3Fit(true);return}l3Focus(o[i%o.length]);i++};next();L3.tour=setInterval(next,7000);
  L3.spin=setInterval(()=>{if(L3.map&&!L3.map.isMoving())L3.map.easeTo({bearing:L3.map.getBearing()+8,duration:2000,easing:t=>t})},2100)}
function l3StopTour(){clearInterval(L3.tour);clearInterval(L3.spin);L3.tour=L3.spin=null;const b=$("l3tour");if(b)b.classList.remove("on")}
setInterval(()=>{if(L3.on&&view==="map")l3Update()},20000);
/* ===== ☀️ MORNING BRIEF · 🛡️ CHOWKIDAR · 🌙 NIGHT PLAN ALERT — zero cost, rule-based, runs in owner app + 10-min server sync =====
   08:30 IST → owner push "☀️ Aaj ka brief"  ·  21:30 IST → "🌙 Kal ke X leads – Auto plan approve karo"  ·  every run → new chowkidar alerts pushed once. */
function istNow(){const d=new Date(Date.now()+5.5*3600e3);return {h:d.getUTCHours(),m:d.getUTCMinutes(),day:d.toISOString().slice(0,10)}}
function chowkidar(){const A=[];const ex=CFG.execs||[];const nowM=(()=>{const t=istNow();return t.h*60+t.m})();
  ex.forEach(E=>{const sl=E.slug,T=TRIPS[TODAY+"-"+sl]||{},r=ROUTES[TODAY+"-"+sl],stops=((r&&r.stops)||[]).filter(s=>s&&!s.cancelled&&!s.movedTo);
    const fg=(typeof FLAGS==="object"&&FLAGS)?FLAGS["gps-"+TODAY+"-"+sl]:null;if(fg&&(fg.fake||fg.jump))A.push({id:"gps-"+sl,c:"r",t:`🛰️ ${E.name}: GPS me gadbad (${fg.fake?"fake location app":"location jump"})`});
    if(stops.length&&!T.start&&nowM>=10*60+30&&!isFactory(sl))A.push({id:"noin-"+sl,c:"y",t:`⏰ ${E.name}: ${stops.length} visit aaj, abhi tak check-in nahi`});
    stops.forEach(s=>{const e=((T.stops||{})[safeId(s.id)])||((T.stops||{})[s.id])||{};
      if(e.arr&&s.ll&&Array.isArray(e.arr.gps)){const d=dpKm([e.arr.gps[0],e.arr.gps[1]],s.ll)/DP.road;if(d>0.5)A.push({id:"far-"+s.id,c:"r",t:`📍 ${E.name}: "${s.name}" pe Reached ${d.toFixed(1)} km door se dabaya`})}
      if(e.dep&&!e.arr)A.push({id:"noarr-"+s.id,c:"y",t:`🚩 ${E.name}: "${s.name}" bina Reached ke close kiya`});
      if(s.callFirst&&!e.call&&nowM>=11*60&&!e.arr)A.push({id:"nocall-"+s.id,c:"y",t:`📞 ${E.name}: "${s.name}" ko abhi tak call/confirm nahi kiya`})})});
  try{const P=pendingApprovals().filter(x=>Date.now()-((x.ev||{}).at||Date.now())>12*3600e3);if(P.length)A.push({id:"appr12",c:"y",t:`🛂 ${P.length} approval 12 ghante se pending`})}catch(_){}
  return A}
function briefData(){const Y=addDays(TODAY,-1),ex=CFG.execs||[];let vis=0,done=0,ord=0,quo=0;const per=[];
  ex.forEach(E=>{const r=ROUTES[Y+"-"+E.slug],T=TRIPS[Y+"-"+E.slug]||{};const st=((r&&r.stops)||[]).filter(s=>s&&!s.cancelled&&!s.movedTo);let d=0;
    st.forEach(s=>{const e=((T.stops||{})[safeId(s.id)])||{};if(e.dep){d++;const o=e.dep.outcome;if(o==="order")ord++;if(["qsend","quote"].includes(o))quo++}});vis+=st.length;done+=d;
    const rt=ROUTES[TODAY+"-"+E.slug];const n=((rt&&rt.stops)||[]).filter(s=>s&&!s.cancelled&&!s.movedTo).length;if(n)per.push(`${E.name.replace(/^Team /,"")} ${n}`)});
  const L=Object.values(PRIV.leads||{});const won=L.filter(l=>l.status==="won"&&l.updated&&dkey(new Date(l.updated))===Y).length;
  let cash=0;try{cash=Object.values(collOutstanding()).reduce((a,x)=>a+x,0)}catch(_){}
  const pool=dpPool(TODAY).length,alerts=(()=>{try{return ownerAlerts().length}catch(_){return 0}})(),ch=chowkidar();
  return {Y,vis,done,ord,quo,won,per,cash,pool,alerts,ch}}
function briefText(b){return [`Kal: ${b.done}/${b.vis} visit · ${b.ord} order · ${b.quo} quotation${b.won?` · ${b.won} lead won`:""}`,`Aaj: ${b.per.length?b.per.join(", "):"koi visit nahi"}`,b.pool?`🤖 ${b.pool} lead bina executive ke`:"",b.cash>0?`💰 ${rup(b.cash)} cash jama hona baaki`:"",b.ch.length?`🛡️ ${b.ch.length} chowkidar alert`:""].filter(Boolean).join("\n")}
function openBrief(){const b=briefData();$("sheet").innerHTML=`<h2>☀️ Aaj ka brief</h2><div class="hint">${esc(niceDay(TODAY))}</div>
  <div class="card" style="padding:12px"><h3 style="margin:0 0 6px">Kal (${esc(nice(b.Y))})</h3><div class="kv"><span>Visits</span><b>${b.done}/${b.vis} done</b></div><div class="kv"><span>Orders</span><b>${b.ord}</b></div><div class="kv"><span>Quotations</span><b>${b.quo}</b></div>${b.won?`<div class="kv"><span>Leads won</span><b>${b.won}</b></div>`:""}</div>
  <div class="card" style="padding:12px"><h3 style="margin:0 0 6px">Aaj</h3>${b.per.length?b.per.map(x=>`<div class="kv"><span>👔</span><b>${esc(x)} visit</b></div>`).join(""):`<div class="sub">Koi visit nahi</div>`}${b.pool?`<div class="kv"><span>🤖 Bina executive</span><b class="r">${b.pool} lead</b></div>`:""}${b.cash>0?`<div class="kv"><span>💰 Cash baaki</span><b class="r">${rup(b.cash)}</b></div>`:""}</div>
  <div class="card" style="padding:12px"><h3 style="margin:0 0 6px">🛡️ Chowkidar</h3>${b.ch.length?b.ch.map(a=>`<div class="sub" style="padding:5px 0;border-bottom:1px solid var(--line)">${esc(a.t)}</div>`).join(""):`<div class="sub">✅ Sab theek – koi gadbad nahi mili</div>`}</div>
  ${b.pool?`<button class="sbtn" id="brPlan">🤖 Auto plan kholo</button>`:""}<button class="cbtn" id="brC">Close</button>`;
  $("mask").classList.add("on");$("brC").onclick=closeSheet;if($("brPlan"))$("brPlan").onclick=()=>{closeSheet();openDispatch(TODAY)}}
async function ownerCron(){if(!isOwner||typeof PRIV_ON==="undefined"||!PRIV_ON||!window.SVN)return "not owner";const t=istNow(),out=[];if(t.day!==TODAY)return "date mismatch "+t.day+" "+TODAY;
  const ou=await SVN.ownerId();if(!ou)return "no owner uid";const once=async(k,fn)=>{const r=RDB.ref("private/cron/"+k);const v=(await r.get()).val();if(v)return;await r.set(Date.now());await fn();out.push(k)};
  if(t.h*60+t.m>=8*60+30&&t.h<13)await once("brief/"+TODAY,async()=>{const b=briefData();await SVN.send(ou,{title:"☀️ Aaj ka brief",body:briefText(b),url:"#brief",kind:"brief"})});
  if(t.h*60+t.m>=21*60+30){const n=dpPool(TOMORROW).length;if(n)await once("plan/"+TOMORROW,async()=>{await SVN.send(ou,{title:`🌙 Kal ke ${n} lead ready`,body:"Auto plan kholo → check karo → Approve & send",url:"#plan",kind:"plan"})})}
  for(const a of chowkidar()){await once("ch/"+TODAY+"/"+safeId(a.id),async()=>{await SVN.send(ou,{title:"🛡️ Chowkidar alert",body:a.t,url:"#brief",kind:"chowkidar"})})}
  return out}
setInterval(()=>{try{if(isOwner)ownerCron()}catch(_){}},5*60000);
if(typeof ownerAlerts==="function"){const _oa2=ownerAlerts;ownerAlerts=function(){const A=_oa2.apply(this,arguments);try{const ch=chowkidar();A.unshift({c:ch.length?"r":"b",t:ch.length?`🛡️ Chowkidar: ${ch.length} gadbad – brief dekho`:"☀️ Aaj ka brief dekho",go:"brief"})}catch(_){}return A}}
if(typeof bindAlerts==="function"){const _ba=bindAlerts;bindAlerts=function(){_ba.apply(this,arguments);document.querySelectorAll('[data-go="brief"]').forEach(b=>b.onclick=e=>{e.preventDefault();openBrief()})}}
window.addEventListener("hashchange",()=>{if(!isOwner)return;if(location.hash==="#brief")setTimeout(openBrief,400);if(location.hash==="#plan")setTimeout(()=>openDispatch(TOMORROW),400)});
setTimeout(()=>{if(isOwner&&location.hash==="#brief")openBrief();if(isOwner&&location.hash==="#plan")openDispatch(TOMORROW)},6000);
/* ===== ⚡ LIVE ACTIVITY FEED (owner home) · 🔍 CUSTOMER 360 · ⚠️ duplicate lead · 📊 lead funnel · 🧰 installation steps ===== */
const OUTL={order:"✅ Order",qsend:"📝 Quotation bhejni",quote:"📄 Quotation di",later:"⏳ Baad me",notmet:"🚪 Customer nahi mila",no:"❌ Mana",svc:"🛠️ Service done",idone:"✅ Installation complete",ipend:"🔧 Kaam baaki – rework"};
function feedEvents(){const E=[],d0=Date.parse(TODAY+"T00:00:00");const nm=s=>((execBy(s)||{}).name||s).replace(/^Team /,"");
  for(const k in TRIPS){const T=TRIPS[k];if(!T||T.date!==TODAY||!T.exec)continue;const sl=T.exec,r=ROUTES[k],st=(r&&r.stops)||[];const sn=id=>((st.find(x=>x&&safeId(x.id)===id)||{}).name)||"site";
    if(T.start&&T.start.at)E.push({at:T.start.at,ic:"🟢",t:`${nm(sl)} ne din shuru kiya`,c:"g"});if(T.finish&&T.finish.at)E.push({at:T.finish.at,ic:"🏁",t:`${nm(sl)} ka din khatam`,c:"n"});
    for(const id in (T.stops||{})){const e=T.stops[id]||{};
      if(e.arr&&e.arr.at)E.push({at:e.arr.at,ic:"📍",t:`${nm(sl)} pahuncha · ${sn(id)}`,c:"b"});
      if(e.dep&&e.dep.at)E.push({at:e.dep.at,ic:"🚪",t:`${nm(sl)} nikla · ${sn(id)} · ${OUTL[e.dep.outcome]||"done"}${e.dep.col?" · ₹"+Number(e.dep.col).toLocaleString("en-IN")+" liya":""}`,c:e.dep.outcome==="order"||e.dep.outcome==="idone"?"g":e.dep.outcome==="no"?"r":"b"});
      if(e.call&&e.call.at)E.push({at:e.call.at,ic:"📞",t:`${sn(id)}: ${e.call.s==="ok"?"customer ne visit confirm ki":e.call.s==="resched"?"date badli → "+niceDay(e.call.date):"visit cancel"}`,c:e.call.s==="ok"?"g":e.call.s==="no"?"r":"y"})}}
  for(const [id,l] of Object.entries(PRIV.leads||{})){if(!l)continue;if(l.created>=d0)E.push({at:l.created,ic:"🆕",t:`Naya lead · ${l.name||l.mob||""}${l.product?" · "+l.product:""}`,c:"b"});if(l.status==="won"&&l.updated>=d0)E.push({at:l.updated,ic:"🎉",t:`Lead jeeti · ${l.name||""}`,c:"g"})}
  try{for(const [id,o] of Object.entries((FAC&&FAC.photo)||{})){if(o&&o.at>=d0)E.push({at:o.at,ic:"🏭",t:`Material ready · ${((FQ||{})[id]||{}).c||"order"}`,c:"g"})}}catch(_){}
  return E.filter(x=>x.at&&x.at<=Date.now()+6e4).sort((a,b)=>b.at-a.at)}
let FEED_SEEN=0;
function feedHTML(){const E=feedEvents();const top=E.slice(0,14);const fresh=top.filter(x=>x.at>FEED_SEEN).length;const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?"abhi":m<60?m+" min":fmt(toMin(t))};
  const h=`<div class="card anim lfeed"><div class="lfh"><b><span class="lfdot"></span>Abhi kya ho raha hai</b><span class="sub">${E.length} aaj</span></div>${top.length?top.map((x,i)=>`<div class="lfr ${x.c} ${x.at>FEED_SEEN&&FEED_SEEN?"new":""}" style="animation-delay:${i*40}ms"><span class="lfi">${x.ic}</span><span class="lft">${esc(x.t)}</span><span class="lfa">${ago(x.at)}</span></div>`).join(""):`<div class="sub">Aaj abhi tak koi activity nahi.</div>`}</div>`;
  FEED_SEEN=Math.max(FEED_SEEN,top[0]?top[0].at:0)||Date.now();return h}
(function(){const c=document.createElement("style");c.textContent=`.lfeed{padding:14px}.lfh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.lfh b{font-size:15.5px;display:flex;align-items:center;gap:8px}.lfdot{width:9px;height:9px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 0 #ef444488;animation:lfp 1.4s infinite}@keyframes lfp{70%{box-shadow:0 0 0 9px #ef444400}100%{box-shadow:0 0 0 0 #ef444400}}
.lfr{display:flex;align-items:flex-start;gap:10px;padding:8px 6px;border-bottom:1px dashed #eadfc6;animation:lfin .45s cubic-bezier(.2,.8,.2,1) both}.lfr:last-child{border-bottom:0}@keyframes lfin{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
.lfr.new{background:linear-gradient(90deg,#fff6d8,transparent);border-radius:10px}.lfi{width:30px;height:30px;flex:none;border-radius:50%;display:grid;place-items:center;background:#fffaf0;border:1.5px solid #e6d3a4;font-size:14px}.lfr.g .lfi{border-color:#86efac;background:#f0fdf4}.lfr.r .lfi{border-color:#fca5a5;background:#fef2f2}.lfr.y .lfi{border-color:#fcd34d}
.lft{flex:1;font-size:13.5px;line-height:1.35;padding-top:5px}.lfa{font-size:11px;color:#8a7d63;white-space:nowrap;padding-top:6px;font-weight:700}
.c3btn{display:flex;align-items:center;gap:10px;width:100%;padding:13px 14px;border-radius:16px;border:1px solid #e3d5b5;background:linear-gradient(180deg,#fffefb,#f8f1e3);font:700 14.5px inherit;color:#5b4a26;cursor:pointer;box-shadow:0 10px 22px -16px rgba(60,44,12,.5);margin-bottom:10px}
.c3t{position:relative;padding-left:20px}.c3t::before{content:"";position:absolute;left:7px;top:6px;bottom:6px;border-left:2px dashed #e0cfa6}.c3e{position:relative;padding:8px 0 8px 6px}.c3e::before{content:"";position:absolute;left:-17px;top:13px;width:10px;height:10px;border-radius:50%;background:#c9a24a;box-shadow:0 0 0 3px #fff8e6}.c3e b{font-size:13.5px}.c3e .sub{font-size:12px}
.fun{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:8px 0}.fun div{text-align:center;padding:8px 2px;border-radius:12px;background:#fffaf0;border:1px solid #eadfc6}.fun b{display:block;font-size:19px}.fun span{font-size:10.5px;color:#7a7264;font-weight:700}
.istep{display:flex;gap:4px;margin:8px 0 2px}.istep i{flex:1;height:6px;border-radius:6px;background:#e8dfcd}.istep i.on{background:#16a34a}.istep i.bad{background:#ef4444}.istepl{display:flex;justify-content:space-between;font-size:10.5px;font-weight:700;color:#8a7d63}.matno{margin-top:6px;font-size:12.5px;font-weight:800;color:#b91c1c}`;document.head.appendChild(c)})();
if(typeof renderOwner==="function"){const _roFeed=renderOwner;renderOwner=function(){const r=_roFeed.apply(this,arguments);try{if(isOwner){const v=$("view");if(v&&!v.querySelector(".lfeed")){const d=document.createElement("div");d.innerHTML=`<button class="c3btn anim" id="c3go">🔍 Customer dhundo – naam ya mobile</button>`+feedHTML();const lv=v.querySelector(".live"),anc=lv&&lv.nextElementSibling;if(anc)anc.after(...d.children);else v.prepend(...d.children);$("c3go").onclick=()=>openC360("")}}}catch(e){console.warn("feed",e)}return r}}
setInterval(()=>{try{if(isOwner&&view==="owner"&&!$("mask").classList.contains("on")){const f=document.querySelector(".lfeed");if(f){const d=document.createElement("div");d.innerHTML=feedHTML();f.replaceWith(d.firstChild)}}}catch(_){}},15000);
/* ---- Customer 360 ---- */
function c360Find(q){q=String(q||"").trim();const mob=q.replace(/\D/g,"").slice(-10),txt=q.toLowerCase();const hit=(name,m)=>mob.length>=5?String(m||"").replace(/\D/g,"").includes(mob):txt.length>=3&&String(name||"").toLowerCase().includes(txt);const T=[];
  for(const [id,l] of Object.entries(PRIV.leads||{}))if(l&&hit(l.name,l.mob))T.push({at:l.created||l.updated||0,ic:"🆕",t:`Lead · ${l.product||""}`,s:`Status: ${(LST[l.status]||[l.status])[0]}${l.lastNote?" · "+l.lastNote:""}${l.lostWhy?" · Lost: "+l.lostWhy:""}`,key:l.mob,name:l.name});
  for(const k in ROUTES){const r=ROUTES[k];if(!r)continue;for(const s of (r.stops||[])){if(!s||!hit(s.name,s.mob))continue;const e=(((TRIPS[k]||{}).stops||{})[safeId(s.id)])||{};const who=(execBy(r.exec)||{}).name||r.exec;
    T.push({at:Date.parse(r.date+"T10:00:00"),ic:isInst(r.exec)?"🔧":"📏",t:`${isInst(r.exec)?"Installation":"Visit"} · ${niceDay(r.date)} · ${who}`,s:`${s.cancelled?"❌ Cancelled":s.movedTo?"📅 Moved":e.dep?OUTL[e.dep.outcome]||"Done":e.arr?"📍 Site pe":"⏳ Pending"}${e.call?" · call: "+(e.call.s==="ok"?"confirmed":e.call.s==="resched"?"date badli":"mana"):""}`,key:s.mob,name:s.name})}}
  for(const [id,j] of Object.entries(PRIV.jobs||{}))if(j&&hit(j.name,j.mob))T.push({at:Date.parse((j.orderDate||TODAY)+"T09:00:00"),ic:"🧾",t:`Order · ${j.product||""}${j.dealer?" · Dealer":""}`,s:`${(JST[j.status]||[j.status])[0]} · Total ${rup(j.total||0)} · Mila ${rup(j.adv||0)}${j.due?" · Install "+niceDay(j.due):""}`,key:j.mob,name:j.name});
  for(const [id,c] of Object.entries(PRIV.complaints||{}))if(c&&hit(c.name,c.mob))T.push({at:c.created||0,ic:"🛠️",t:"Complaint",s:`${c.status==="resolved"?"✅ Resolved":"⏳ Open"}${c.note?" · "+c.note:""}`,key:c.mob,name:c.name});
  return T.sort((a,b)=>b.at-a.at)}
function openC360(q){const T=q?c360Find(q):[];const name=(T.find(x=>x.name)||{}).name||"";const mob=(T.find(x=>x.key)||{}).key||"";
  $("sheet").innerHTML=`<h2>🔍 Customer 360</h2><div class="fld"><input id="c3q" placeholder="Mobile number ya naam" value="${esc(q||"")}" autocomplete="off"></div>
   ${q?(T.length?`<div class="card" style="padding:12px"><b style="font-size:17px">${esc(name||"Customer")}</b>${mob?`<div class="sub">📞 ${esc(mob)}</div><div class="btns" style="margin-top:8px"><a class="call" href="tel:+91${esc(String(mob).slice(-10))}">📞 Call</a><a class="wa" target="_blank" href="${wa(mob,"")}">💬 WhatsApp</a></div>`:""}<div class="sub" style="margin-top:6px">${T.length} record · ${T.filter(x=>x.ic==="🧾").length} order · ${T.filter(x=>x.ic==="📏"||x.ic==="🔧").length} visit</div></div><div class="c3t">${T.map(x=>`<div class="c3e"><b>${x.ic} ${esc(x.t)}</b><div class="sub">${x.at?esc(nice(dkey(new Date(x.at))))+" · ":""}${esc(x.s)}</div></div>`).join("")}</div>`:`<div class="sub">Kuch nahi mila. Poora mobile number try karo.</div>`):`<div class="sub">Customer ka mobile (kam se kam 5 digit) ya naam (3 akshar) likho – lead, visit, call, quotation, order, installation, complaint sab ek jagah.</div>`}
   <button class="cbtn" id="c3c">Close</button>`;
  $("mask").classList.add("on");$("c3c").onclick=closeSheet;const i=$("c3q");let tm;i.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{const v=i.value;openC360(v);const j=$("c3q");j.focus();j.setSelectionRange(v.length,v.length)},450)};if(!q)setTimeout(()=>i.focus(),100)}
/* ---- duplicate lead warning (same mobile) ---- */
function dupLead(mob,selfId){mob=String(mob||"").replace(/\D/g,"").slice(-10);if(mob.length<10)return null;const m10=x=>String(x||"").replace(/\D/g,"").slice(-10);const L=Object.entries(PRIV.leads||{}).find(([id,l])=>id!==selfId&&l&&m10(l.mob)===mob);const J=Object.values(PRIV.jobs||{}).find(j=>j&&m10(j.mob)===mob);return L?{k:"lead",n:L[1].name,st:(LST[L[1].status]||[L[1].status])[0]}:J?{k:"order",n:J.name,st:(JST[J.status]||[J.status])[0]}:null}
/* ---- lost reasons + funnel ---- */
const LOST_WHY=["Rate zyada","Competitor","Jawab nahi","Interest nahi","Location door","Other"];
function openLost(id){const l=PRIV.leads[id]||{};$("sheet").innerHTML=`<h2>❌ Lead lost</h2><div class="hint">${esc(l.name||"")} · ${esc(l.mob||"")}</div><div class="fld"><label>Kaaran *</label><div class="chips">${LOST_WHY.map(w=>`<button class="chip" data-lw="${w}">${w}</button>`).join("")}</div></div><div class="fld"><label>Note</label><input id="lwN"></div><div class="err" id="lwE"></div><button class="sbtn" id="lwOk" style="background:#dc2626">Save</button><button class="cbtn" id="lwC">Cancel</button>`;
  $("mask").classList.add("on");let why="";document.querySelectorAll("[data-lw]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-lw]").forEach(x=>x.classList.remove("on"));b.classList.add("on");why=b.dataset.lw});$("lwC").onclick=closeSheet;
  $("lwOk").onclick=async()=>{if(!why){$("lwE").textContent="Kaaran chuno";return}const n=$("lwN").value.trim();try{await privUpd("leads/"+id,{status:"lost",lostWhy:why+(n?" – "+n:""),lostCat:why,lastNote:"Lost – "+why+(n?" – "+n:""),updated:Date.now()});closeSheet();render()}catch(e){$("lwE").textContent="Could not save"}}}
function funnelHTML(){const since=Date.now()-30*864e5;const L=Object.values(PRIV.leads||{}).filter(l=>l&&(l.created||l.updated||0)>=since);const n=L.length;if(!n)return "";
  const vis=L.filter(l=>l.stopId||l.visitDate||["visit","quote","won"].includes(l.status)).length,quo=L.filter(l=>["quote","won"].includes(l.status)).length,won=L.filter(l=>l.status==="won").length,lost=L.filter(l=>l.status==="lost");
  const why={};lost.forEach(l=>{const w=l.lostCat||(LOST_WHY.find(x=>String(l.lostWhy||"").startsWith(x)))||"Other";why[w]=(why[w]||0)+1});const pc=x=>n?Math.round(x*100/n)+"%":"–";
  return `<div class="card anim" style="padding:12px"><h3 style="margin:0 0 4px">📊 Lead funnel · 30 din</h3><div class="fun"><div><b>${n}</b><span>Leads</span></div><div><b>${vis}</b><span>Visit ${pc(vis)}</span></div><div><b>${quo}</b><span>Quote ${pc(quo)}</span></div><div><b>${won}</b><span>Won ${pc(won)}</span></div><div><b>${lost.length}</b><span>Lost</span></div></div>${lost.length?`<div class="sub">Haarne ke kaaran: ${Object.entries(why).sort((a,b)=>b[1]-a[1]).map(([w,c])=>`<b>${esc(w)}</b> ${c}`).join(" · ")}</div>`:""}</div>`}
if(typeof renderLeads==="function"){const _rlF=renderLeads;renderLeads=function(){const r=_rlF.apply(this,arguments);try{const v=$("view"),seg=v&&v.querySelector(".seg");if(seg&&!v.querySelector(".fun")){const d=document.createElement("div");d.innerHTML=funnelHTML();if(d.firstChild)seg.before(d.firstChild)}
  document.querySelectorAll("[data-llost]").forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();openLost(b.dataset.llost)})}catch(e){console.warn("funnel",e)}return r}}
/* ---- installation steps on the installer's card ---- */
function instLid(s){const m=String(s&&s.src||"").match(/^job:lk_(.+)$/);return m?m[1]:null}
function instMatReady(s){const lid=instLid(s);if(!lid)return null;try{return facReady(lid)||!!((FAC.photo||{})[facKey(lid)])}catch(_){return null}}
if(typeof jobCard2==="function"){const _jc2=jobCard2;jobCard2=function(slug,s,i,x,win,big){let h=_jc2.apply(this,arguments);try{if(isInst(slug)&&!isComp(s)){try{facSubscribe()}catch(_){}const T=tripToday(slug)||{},rd=instMatReady(s),dep=x&&x.dep,o=dep&&dep.outcome;
    const st=[["Material",rd===true||!!dep,rd===false&&!dep],["Nikle",!!T.start||!!(x&&x.arr)||!!dep,false],["Site pe",!!(x&&x.arr)||!!dep,false],[o==="ipend"?"Rework":"Complete",!!dep&&o!=="ipend",o==="ipend"]];
    const bar=`<div class="istep">${st.map(([l,on,bad])=>`<i class="${bad?"bad":on?"on":""}"></i>`).join("")}</div><div class="istepl">${st.map(([l])=>`<span>${l}</span>`).join("")}</div>${rd===false&&!dep?`<div class="matno">🧰 Material abhi ready nahi – factory se confirm karo</div>`:""}`;
    h=h.replace(/<div class="steps">[\s\S]*?<\/div><div class="stepl">[\s\S]*?<\/div>/,bar)}}catch(e){console.warn("istep",e)}return h}}

/* ===== TRACK+ : check-in → check-out live, dwell timer per stop, off-plan alerts, photo pins on map ===== */
const TRK={raw:{},subs:{},alerted:{},photoMk:{},log:[]};const TRK_R=0.15,TRK_OFF_MIN=10,TRK_AWAY_KM=2;
{const _s=l3State;l3State=function(slug){const T=tripToday(slug)||{};if(!T.start||T.finish)return {k:"off",age:null,done:!!T.finish};return _s(slug)}}
function trkSub(){if(!isOwner||typeof RDB==="undefined")return;(CFG.execs||[]).forEach(E=>{if(isFactory(E.slug))return;const k=TODAY+"-"+E.slug;if(TRK.subs[E.slug]===k)return;
  try{if(TRK.subs[E.slug])RDB.ref("path/"+TRK.subs[E.slug]).off()}catch(_){}TRK.subs[E.slug]=k;TRK.raw[E.slug]=[];
  RDB.ref("path/"+k).on("child_added",c=>{const v=c.val();if(Array.isArray(v)&&v.length>=3)TRK.raw[E.slug].push(v)})})}
function trkSiteLL(slug,s){if(s.ll)return s.ll;const x=(eventsOf(slug)||{})[s.id]||{};const g=(x.arr&&x.arr.gps)||(x.dep&&x.dep.gps);return g&&g.length?[g[0],g[1]]:null}
function trkDwell(slug){const lv=LIVE[slug];if(!lv||lv.date!==TODAY||lv.lat==null)return null;const cur=[lv.lat,lv.lng];let since=lv.at;const pts=TRK.raw[slug]||[];
  for(let i=pts.length-1;i>=0;i--){const p=pts[i];if(p[2]>lv.at)continue;if(gDist([p[0],p[1]],cur)<=TRK_R)since=Math.min(since,p[2]);else break}
  return {since,min:(Date.now()-since)/60000,cur,moving:lv.spd!=null&&lv.spd>=5}}
function trkPlace(slug,ll){let best=null;(todayList(slug)||[]).forEach(s=>{const p=trkSiteLL(slug,s);if(!p)return;const d=gDist(p,ll);if(d<0.3&&(!best||d<best.d))best={d,n:s.name,site:1}});
  if(best)return best;if(FACT.ll&&gDist(FACT.ll,ll)<0.3)return {n:"Factory",fac:1};return null}
function trkInfo(slug){const st=l3State(slug);if(st.k==="off")return null;const d=trkDwell(slug);if(!d)return null;const pl=trkPlace(slug,d.cur);
  const noPin=(todayList(slug)||[]).some(s=>!trkSiteLL(slug,s)&&!((eventsOf(slug)||{})[s.id]||{}).dep);
  let away=null;const D=l3Doing(execBy(slug)||{slug});const nx=D&&D.next;if(nx&&nx.ll&&d.moving){const pts=TRK.raw[slug]||[];const old=pts.filter(p=>p[2]<=Date.now()-10*60000).pop();
    if(old){const a=gDist([old[0],old[1]],nx.ll),b=gDist(d.cur,nx.ll);if(b-a>=TRK_AWAY_KM)away={from:a,to:b,n:nx.name}}}
  const off=!pl&&!d.moving&&d.min>=TRK_OFF_MIN;return {d,pl,off,noPin,away}}
function trkFmt(ms){const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}h ${String(m).padStart(2,"0")}m`:`${m}:${String(x).padStart(2,"0")}`}
function trkAlert(slug,key,title,body){if(TRK.alerted[key])return;TRK.alerted[key]=1;const E=execBy(slug)||{name:slug};const t=`${E.name}: ${title}`;TRK.log.unshift({t,body,at:Date.now(),slug});TRK.log=TRK.log.slice(0,30);
  try{toast("🚨 "+t)}catch(_){}try{notify("🚨 "+t,body)}catch(_){}try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(_){}
  try{RDB.ref("flags/trk-"+TODAY+"-"+slug+"-"+key.replace(/[.#$\[\]\/]/g,"_")).set({slug,date:TODAY,kind:title,body,at:Date.now()}).catch(()=>{})}catch(_){}}
function trkCheck(){if(!isOwner)return;trkSub();(CFG.execs||[]).forEach(E=>{if(isFactory(E.slug))return;const I=trkInfo(E.slug);if(!I)return;
  if(I.off){const k="off-"+I.d.cur[0].toFixed(3)+","+I.d.cur[1].toFixed(3);trkAlert(E.slug,k,`plan ke bahar ${Math.round(I.d.min)} min se ruka hai`,(I.noPin?"(Kuch sites ka pin nahi hai – ho sakta hai site ho) ":"")+`Location: https://maps.google.com/?q=${I.d.cur[0]},${I.d.cur[1]}`)}
  if(I.away)trkAlert(E.slug,"away-"+Math.floor(Date.now()/1800000),`agli site (${I.away.n}) se door ja raha hai`,`10 min me ${I.away.from.toFixed(1)} km se ${I.away.to.toFixed(1)} km`)})}
function trkDecorate(){(CFG.execs||[]).forEach(E=>{if(isFactory(E.slug))return;const I=trkInfo(E.slug);const mk=L3.mk[E.slug];
  const lbl=I&&I.d.min>=1?`<div class="trkdw ${I.off?"off":I.pl&&I.pl.site?"site":""}">⏱ <b data-dws="${I.d.since}">${trkFmt(Date.now()-I.d.since)}</b> · ${esc(I.pl?I.pl.n:I.d.moving?"chal raha hai":I.off?"❗ PLAN KE BAHAR":"ruka hai")}</div>`:"";
  if(mk){const el=mk.getElement();const o=el.querySelector(".trkdw");if(o)o.remove();if(lbl)el.insertAdjacentHTML("afterbegin",lbl)}
  const c=document.querySelector(`[data-l3="${E.slug}"] .t`);if(c){const o=c.querySelector(".trkdw");if(o)o.remove();if(lbl)c.insertAdjacentHTML("beforeend",lbl)}
  const st=tripToday(E.slug)||{};if(st.finish&&c&&!c.querySelector(".trkco"))c.insertAdjacentHTML("beforeend",`<div class="trkco">🏁 Checked out ${fmt(toMin(st.finish.at))}</div>`)});
  trkPhotos()}
function trkPhotos(){const m=L3.map;if(!m||!L3.ready)return;(CFG.execs||[]).forEach(E=>{const ev=eventsOf(E.slug)||{},T=tripToday(E.slug)||{};const all=[];
  Object.values(ev).forEach(x=>["arr","dep"].forEach(k=>{if(x&&x[k]&&x[k].shot&&x[k].gps)all.push(x[k])}));["start","finish"].forEach(k=>{if(T[k]&&T[k].shot&&T[k].gps)all.push(T[k])});
  all.forEach(e=>{const id=E.slug+"|"+e.shot;if(TRK.photoMk[id])return;const el=document.createElement("div");el.className="trkph";el.style.setProperty("--c",E.color);
    el.innerHTML=`<img src="/_blob/${safeId(e.shot)}" alt=""><span>${esc(E.name.split(" ")[0])} · ${fmt(toMin(e.at))}</span>`;el.onclick=ev2=>{ev2.stopPropagation();window.open(`/_blob/${safeId(e.shot)}`,"_blank")};
    TRK.photoMk[id]=new maplibregl.Marker({element:el,anchor:"bottom"}).setLngLat([e.gps[1],e.gps[0]]).addTo(m)})})}
{const _u=l3Update;l3Update=function(){_u.apply(this,arguments);try{trkDecorate()}catch(e){console.warn("trk",e)}}}
setInterval(()=>{document.querySelectorAll("[data-dws]").forEach(b=>{b.textContent=trkFmt(Date.now()-Number(b.dataset.dws))})},1000);
setInterval(()=>{try{trkCheck()}catch(e){console.warn("trkCheck",e)}},30000);
{const st=document.createElement("style");st.textContent=`.trkdw{display:inline-flex;gap:4px;align-items:center;margin-top:3px;padding:2px 8px;border-radius:999px;background:#1c1917;color:#f5e7c6;font:600 11px/1.5 Manrope,system-ui;white-space:nowrap}
.trkdw b{font-variant-numeric:tabular-nums;color:#ffd977}.trkdw.site{background:#0b6b5c;color:#e7fff8}.trkdw.site b{color:#fff}.trkdw.off{background:#b91c1c;color:#fff;animation:trkp 1.2s infinite}.trkdw.off b{color:#fff}
@keyframes trkp{50%{box-shadow:0 0 0 6px rgba(185,28,28,.25)}}.trkco{font-size:11px;color:#64748b;margin-top:2px}
.trkph{display:flex;flex-direction:column;align-items:center;cursor:pointer}.trkph img{width:38px;height:38px;object-fit:cover;border-radius:10px;border:2.5px solid var(--c);box-shadow:0 4px 10px rgba(0,0,0,.3);background:#eee}
.trkph span{font:700 9.5px Manrope,system-ui;background:#fffdf8;color:#3a3122;padding:0 5px;border-radius:6px;margin-top:2px;white-space:nowrap}`;document.head.appendChild(st)}

/* ===== SAATHI : bolne wala guide – har bande ko batata hai ab kya karna hai (zero cost, phone ki apni awaaz) ===== */
const SAA={last:{},voice:null};
const saaOn=()=>{try{return localStorage.getItem("svs-saathi")!=="off"}catch(_){return true}};
const saaVoiceOn=()=>{try{return localStorage.getItem("svs-saathi-voice")!=="off"}catch(_){return true}};
function saaSpeak(t){if(!saaOn()||!saaVoiceOn()||!t)return;try{const ss=window.speechSynthesis;if(!ss)return;ss.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="hi-IN";u.rate=0.95;
  const v=(ss.getVoices()||[]).find(v=>/hi[-_]IN/i.test(v.lang));if(v)u.voice=v;ss.speak(u)}catch(_){}}
function saaNext(slug){const E=execBy(slug);if(!E)return null;const T=tripToday(slug)||{},list=todayList(slug)||[],ev=eventsOf(slug)||{},inst=isInst(slug),fac=isFactory(slug);
  if(T.finish)return {k:"fin",t:"Shabaash! Aaj ka kaam poora. Kal milte hain 👋",s:"शाबाश! आज का काम पूरा हुआ। कल मिलते हैं।"};
  if(!T.start)return fac?{k:"in",t:"Good morning! Pehla kaam: neeche 'Check in' dabaiye aur selfie lijiye.",s:"गुड मॉर्निंग! सबसे पहले चेक इन दबाइए और सेल्फी लीजिए।",go:"tIn",b:"✅ Check in"}
    :{k:"in"+list.length,t:list.length?`Aaj ${list.length} kaam hain. Pehle 'Check in' dabaiye – usi se live tracking chalu hogi.`:"Aaj abhi koi kaam assign nahi hai. Check in kar lijiye, naya kaam aate hi yahan dikhega.",s:list.length?`आज ${list.length} काम हैं। पहले चेक इन दबाइए, उसी से लाइव ट्रैकिंग चालू होगी।`:"अभी कोई काम नहीं है। चेक इन कर लीजिए।",go:"tIn",b:"✅ Check in"};
  if(fac){let n=0;try{n=facQueue().filter(o=>!facReady(o.id)).length}catch(_){}
    return n?{k:"fac"+n,t:`${n} order ka material ready karna hai. List neeche hai: jo saman ready ho use tick kijiye, installation team ko turant pata chalega.`,s:`${n} ऑर्डर का मटीरियल तैयार करना है। लिस्ट नीचे है। जो सामान तैयार हो उसे टिक कीजिए।`,fn:()=>{const e=document.querySelector(".fqq");e&&e.scrollIntoView({behavior:"smooth",block:"start"})},b:"📦 Material ki list"}
      :{k:"fac0",t:"Agle 2 din ka saara material ready hai. Naya order aate hi yahan dikhega.",s:"अगले दो दिन का सारा मटीरियल तैयार है। नया ऑर्डर आते ही यहाँ दिखेगा।"}}
  const lv=LIVE[slug];const gpsOk=GPS.state==="on"||(lv&&Date.now()-Math.max(lv.at||0,lv.hb||0)<5*60000);
  if(!gpsOk)return {k:"gps",t:"Location band lag rahi hai! Phone ki location ON kijiye aur 'Allow all the time' chuniye – warna owner ko aap offline dikhenge.",s:"लोकेशन बंद लग रही है। फ़ोन की लोकेशन ऑन कीजिए, वरना आप ऑफ़लाइन दिखेंगे।",fn:()=>{try{gpsSettings()}catch(_){}},b:"📍 Location settings"};
  const i=list.findIndex(s=>!(ev[s.id]&&ev[s.id].dep));
  if(i<0)return list.length?{k:"done",t:"Saare kaam ho gaye 🎉 Wapas pahunch kar 'Check out' dabaiye.",s:"सारे काम हो गए। वापस पहुँच कर चेक आउट दबाइए।",go:"tOut",b:"🏁 Check out"}:{k:"none",t:"Abhi koi kaam nahi. Naya kaam aate hi main bataunga.",s:"अभी कोई काम नहीं है। नया काम आते ही मैं बताऊँगा।"};
  const s=list[i],x=ev[s.id]||{};const nm=s.name||"customer";
  if(x.arr){const m=(Date.now()-x.arr.at)/60000;
    if(inst)return m>150?{k:"long"+s.id,t:`${nm} par ${Math.round(m)} min ho gaye. Kaam khatam karke photo lijiye aur 'Complete job' dabaiye.`,s:`${Math.round(m)} मिनट हो गए। काम ख़त्म करके फ़ोटो लीजिए और कम्प्लीट जॉब दबाइए।`,open:s.id,b:"Job kholo"}
      :{k:"onsite"+s.id,t:`Kaam chalu hai – ${nm}. Khatam hote hi pehle customer ko demo dijiye, photo lijiye, phir 'Complete job' dabaiye.`,s:"काम चालू है। ख़त्म होते ही कस्टमर को डेमो दीजिए, फ़ोटो लीजिए, फिर कम्प्लीट जॉब दबाइए।",open:s.id,b:"Job kholo"};
    return {k:"onsite"+s.id,t:`Aap ${nm} ke yahan hain. Samples dikhaiye, size lijiye, quotation dijiye – phir 'Complete visit' dabaiye aur result chuniye.`,s:"सैंपल दिखाइए, साइज़ लीजिए, कोटेशन दीजिए, फिर कम्प्लीट विज़िट दबाकर रिज़ल्ट चुनिए।",open:s.id,b:"Job kholo"}}
  const near=lv&&s.ll&&gDist([lv.lat,lv.lng],s.ll)<0.25;
  if(near)return {k:"near"+s.id,t:`Aap ${nm} ke paas pahunch gaye 📍 Job kholiye aur 'I have reached' dabaiye.`,s:"आप कस्टमर के पास पहुँच गए। जॉब खोलिए और आई हैव रीच्ड दबाइए।",open:s.id,b:"Job kholo"};
  const nav="https://www.google.com/maps/dir/?api=1&travelmode=driving&destination="+encodeURIComponent(s.ll?s.ll.join(","):s.addr||"");
  return {k:"go"+s.id,t:`Agla kaam: ${nm}${s.addr?" – "+s.addr:""}${s.time?" ("+s.time+")":""}. Navigation kholiye aur nikaliye. Customer ko call karke bata dijiye.`,s:`अगला काम ${nm}। नेविगेशन खोलिए और निकलिए। कस्टमर को कॉल करके बता दीजिए।`,url:nav,b:"🧭 Navigation",tel:s.tel}}
function saaCard(slug){if(!saaOn())return `<button class="saaoff" id="saaOn">🤖 SV AI guide chalu karo</button>`;const n=saaNext(slug);if(!n)return "";
  return `<div class="saa anim"><div class="saah"><span class="saai">🤖</span><b>SV AI</b><span class="saal">LIVE GUIDE</span><button id="saaRep" title="Dobara suno">🔊</button><button id="saaMute">${saaVoiceOn()?"🔈 Awaaz band":"🔇 Awaaz chalu"}</button></div>
  <div class="saat">${esc(n.t)}</div><div class="saab">${n.b?`<button id="saaGo">${esc(n.b)}</button>`:""}${n.tel?`<a href="tel:${esc(n.tel)}">📞 Call</a>`:""}</div>
  <div class="saaf"><span>Seekh gaye? </span><button id="saaOff">Guide band karo</button></div></div>`}
function saaBind(slug){const n=saaNext(slug);const on=$("saaOn");if(on)on.onclick=()=>{try{localStorage.setItem("svs-saathi","on")}catch(_){}SAA.last={};render()};if(!n||!saaOn())return;
  if($("saaRep"))$("saaRep").onclick=()=>{const v=saaVoiceOn();if(!v)try{localStorage.setItem("svs-saathi-voice","on")}catch(_){}saaSpeak(n.s);if(!v)render()};
  if($("saaMute"))$("saaMute").onclick=()=>{try{localStorage.setItem("svs-saathi-voice",saaVoiceOn()?"off":"on")}catch(_){}try{speechSynthesis.cancel()}catch(_){}render()};
  if($("saaOff"))$("saaOff").onclick=()=>{if(!confirm("SV AI guide band karein? More/Me se kabhi bhi wapas chalu kar sakte ho."))return;try{localStorage.setItem("svs-saathi","off");speechSynthesis.cancel()}catch(_){}render()};
  if($("saaGo"))$("saaGo").onclick=()=>{if(n.go&&$(n.go))return $(n.go).click();if(n.open){JOPEN=n.open;render();window.scrollTo(0,0);return}if(n.url)return window.open(n.url,"_blank");if(n.fn)n.fn()};
  if(SAA.last[slug]!==n.k){SAA.last[slug]=n.k;setTimeout(()=>saaSpeak(n.s),600)}}
{const _re=renderExec;renderExec=function(slug){_re.apply(this,arguments);try{if(JOPEN||TTAB==="jobs"||TTAB==="att"||TTAB==="me"||(simpleOn()&&isInst(slug)))return;const v=$("view");if(!v||!execBy(slug))return;
  svAiSet("team",slug)}catch(e){console.warn("saathi",e)}}}
/* owner: Saathi bolke batata hai poore business ka haal */
function saaOwnerSay(){const ex=(CFG.execs||[]).filter(E=>!isFactory(E.slug));let live=0,off=0,offPlan=0,notIn=0;ex.forEach(E=>{const T=tripToday(E.slug)||{};const n=(todayList(E.slug)||[]).length;if(!T.start){if(n)notIn++;return}const st=l3State(E.slug);if(st.k==="live")live++;else if(st.k!=="off")off++;try{const I=trkInfo(E.slug);if(I&&I.off)offPlan++}catch(_){}});
  let appr=0;try{appr=pendingApprovals().length}catch(_){}const al=(typeof ownerAlerts==="function"?ownerAlerts():[]).length;
  const t=`${live} log live hain${off?`, ${off} ka signal nahi aa raha`:""}${offPlan?`, ${offPlan} plan ke bahar ruke hain`:""}${notIn?`, ${notIn} ne abhi tak din shuru nahi kiya`:""}. ${appr?appr+" attendance approval baaki. ":""}${al?al+" zaroori alert dekhiye.":""}`;
  const s=`${live} लोग लाइव हैं${off?`, ${off} का सिग्नल नहीं आ रहा`:""}${offPlan?`, ${offPlan} प्लान के बाहर रुके हैं`:""}${notIn?`, ${notIn} ने अभी तक दिन शुरू नहीं किया`:""}। ${appr?appr+" अटेंडेंस अप्रूवल बाकी। ":""}${al?al+" ज़रूरी अलर्ट देखिए।":""}`;return {t,s}}
{const _ro=renderOwner;renderOwner=function(){_ro.apply(this,arguments);try{if(!isOwner)return;const v=$("view");if(view!=="owner")return;svAiSet("owner")}catch(e){console.warn("saathi owner",e)}}}
{const _ta=trkAlert;trkAlert=function(slug,key,title,body){const fresh=!TRK.alerted[key];_ta.apply(this,arguments);if(fresh){const E=execBy(slug)||{name:slug};saaSpeak(`ध्यान दीजिए। ${E.name} ${/door/.test(title)?"अगली साइट से दूर जा रहे हैं":"प्लान के बाहर रुके हैं"}।`)}}}
try{speechSynthesis&&speechSynthesis.getVoices()}catch(_){}
{const st=document.createElement("style");st.textContent=`.saa{margin:10px 0 12px;padding:14px;border-radius:18px;background:linear-gradient(135deg,#17130d,#2a2216);color:#f6ecd6;box-shadow:0 10px 26px rgba(40,28,10,.28);border:1px solid #6b5426}
.saa.own{background:linear-gradient(135deg,#0f1f1b,#18302a);border-color:#2f5d50}.saah{display:flex;align-items:center;gap:8px;font-size:13px}.saah b{font-size:14px;color:#f4d58d}.saai{font-size:20px}
.saal{font:800 9.5px/1 Manrope,system-ui;letter-spacing:.12em;padding:4px 7px;border-radius:999px;background:#16a34a;color:#fff;animation:pulse 1.8s infinite}
.saah button{margin-left:auto;background:#3b3020;color:#f6ecd6;border:1px solid #6b5426;border-radius:999px;padding:5px 10px;font:600 11.5px Manrope,system-ui}.saah button+button{margin-left:6px}
.saat{font:600 15.5px/1.45 Manrope,system-ui;margin:10px 0}.saab{display:flex;gap:8px}.saab button,.saab a{flex:1;text-align:center;padding:13px;border-radius:14px;border:0;font:800 15px Manrope,system-ui;text-decoration:none;background:linear-gradient(180deg,#f1d184,#c9a14f);color:#1c1408}
.saab a{flex:0 0 auto;padding:13px 16px;background:#fffaf0}.saaf{margin-top:10px;font-size:11.5px;color:#bfae8a;display:flex;gap:6px;align-items:center}.saaf button{background:none;border:0;color:#f4d58d;text-decoration:underline;font:600 11.5px Manrope,system-ui}
.saaoff{display:block;width:100%;margin:8px 0 12px;padding:10px;border-radius:14px;border:1px dashed #c9a14f;background:#fffaf0;color:#6b5426;font:700 13px Manrope,system-ui}`;document.head.appendChild(st)}
setInterval(()=>{try{if(view==="exec"&&typeof session!=="undefined"&&session&&!JOPEN&&TTAB==="home"&&saaOn()&&!$("mask").classList.contains("on")&&!document.hidden){const n=saaNext(session.slug);if(n&&SAA.last[session.slug]!==n.k)render()}}catch(_){}},20000);

/* ===== SAATHI AI : Claude se baat (Max plan ke monthly API credits, Cloudflare worker ke through – key app me kabhi nahi) ===== */
const SAI={msgs:[],busy:false};
function saiArea(a){try{return landName(a)}catch(_){return ""}}
function saiCtx(){const now=new Date();const L=[];const me=!isOwner&&typeof session!=="undefined"&&session?session.slug:null;
  L.push(`Aaj: ${now.toLocaleString("en-IN",{weekday:"long",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})} (IST).`);
  const ex=(CFG.execs||[]).filter(E=>!me||E.slug===me);
  ex.forEach(E=>{const T=tripToday(E.slug)||{},list=todayList(E.slug)||[],ev=eventsOf(E.slug)||{};let st={};try{st=status(E.slug)}catch(_){}
    let tr="";try{const I=trkInfo(E.slug);if(I)tr=` · ${Math.round(I.d.min)} min se ${I.pl?I.pl.n+" par":I.off?"PLAN KE BAHAR":"ek jagah"}${I.d.moving?" (chal raha)":""}`}catch(_){}
    L.push(`\n[${E.name} · ${ROLE?ROLE(E.slug):E.kind}] ${T.finish?"checked out":T.start?"on duty since "+fmt(toMin(T.start.at)):"not checked in"} · ${st.txt||""}${tr} · done ${list.filter(s=>(ev[s.id]||{}).dep).length}/${list.length}`);
    list.forEach((s,i)=>{const x=ev[s.id]||{};L.push(`  ${i+1}. ${s.name} (${saiArea(s.addr)}) ${s.time||""} – ${x.dep?"DONE"+(x.dep.outcome?" ("+x.dep.outcome+")":""):x.arr?"on site":"pending"}${s.ll?"":" [pin nahi]"}${s.product?" · "+s.product:""}`)})});
  if(isOwner){try{L.push("\nAlerts: "+ownerAlerts().map(a=>a.t).join(" | "))}catch(_){}try{L.push("Attendance approvals pending: "+pendingApprovals().length)}catch(_){}
    try{const J=Object.values(PRIV.jobs||{}).filter(j=>!["installed","cancelled"].includes(j.status));L.push(`\nOpen jobs ${J.length}:`);J.slice(0,40).forEach(j=>L.push(`  ${j.name} · ${j.status}${j.date?" · install "+j.date:""}${j.date?(MAT.every(([k])=>(j.mat||{})[k])?" · material ready":" · material NOT ready"):""}`))}catch(_){}
    try{const Ld=Object.values(PRIV.leads||{});const c={};Ld.forEach(l=>c[l.status]=(c[l.status]||0)+1);L.push("\nLeads by status: "+JSON.stringify(c))}catch(_){}
    try{L.push("Recent alerts: "+TRK.log.slice(0,8).map(x=>x.t).join(" | "))}catch(_){}}
  try{L.push("\nRates (per sq.ft, customer): "+rates().map(r=>`${r.n} ₹${r.r}${r.min?" (min "+r.min+" sqft)":""}`).join("; "))}catch(_){}
  return L.join("\n").slice(0,24000)}
function saiSystem(){const who=isOwner?"OWNER (Sagar) – poore business ka data dekh sakta hai":`TEAM MEMBER ${(execBy((session||{}).slug)||{}).name||""} – sirf apna kaam`;
  return `Tum "SV AI" ho – SV Screens (Delhi NCR, pleated mosquito mesh, honeycomb partition, Duet, crystal/frosted/security doors, invisible grill; factory Ghitorni) ki field app ke andar ka AI assistant.
Baat karne wala: ${who}.
Niyam: Hinglish (Roman) me chhote, saaf jawab – 2 se 6 line. Pehle seedha jawab, phir agar zaroori ho to agla step. Sirf neeche diye LIVE DATA se facts batao; data me nahi hai to saaf bolo "app me ye data nahi hai". Kabhi number/naam ghadna nahi.
Rate: sirf rates list se; koi discount ya kam rate ka vaada nahi (discount owner approve karta hai). Customer se baat ke liye line sujhao to premium, chhoti, bina "ji" ke.
Tum khud app me koi button nahi daba sakte – user ko batao kahan dabana hai (Check in, Reached, Done, Check out, Jobs, Leads, Live tab, Quotation).
App guide: Check in se din aur live tracking shuru; site par 'Reached'; kaam ke baad photo + 'Done'; din khatam 'Check out'. Quotation 'My quotations' me. Owner: Live tab me map, timer, plan-ke-bahar alert; Jobs me material/installation; Leads me follow-up.

LIVE DATA:
${saiCtx()}`}
async function saiAsk(q){if(SAI.busy||!q)return;const url=(CONF&&CONF.aiUrl)||"";if(!url){saiAdd("assistant",isOwner?"AI abhi juda nahi hai. Neeche apna SV AI link daalo (setup ke baad milega).":"AI abhi setup nahi hua – owner se bolo.");return}
  SAI.busy=true;saiAdd("user",q);saiAdd("assistant","…");try{const tok=await firebase.auth().currentUser.getIdToken();
    const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+tok},body:JSON.stringify({system:saiSystem(),messages:SAI.msgs.filter(m=>m.content!=="…").slice(-10)})});
    const j=await r.json().catch(()=>({}));SAI.msgs.pop();saiAdd("assistant",j.text||("⚠️ "+(j.error||"AI se jawab nahi aaya")));if(j.text)saaSpeak(j.text.replace(/[*#_`>]/g,"").slice(0,400))}
  catch(e){SAI.msgs.pop();saiAdd("assistant","⚠️ Net ya AI connection me dikkat – dobara try karo.")}SAI.busy=false;saiDraw()}
function saiAdd(role,content){SAI.msgs.push({role,content});saiDraw()}
function saiDraw(){const b=$("saiMsgs");if(!b)return;b.innerHTML=SAI.msgs.length?SAI.msgs.map(m=>`<div class="sai-m ${m.role}">${esc(m.content).replace(/\n/g,"<br>")}</div>`).join(""):`<div class="sai-hint">Kuch bhi poochho – bol kar 🎤 ya likh kar.<br>${isOwner?"\"Govind abhi kahan hai?\" · \"Kal ke material me kya baaki hai?\" · \"Aaj kaun late hai?\"":"\"Agla kaam kya hai?\" · \"Customer bol raha rate zyada hai, kya bolun?\" · \"Duet aur Honeycomb me farak?\""}</div>`;b.scrollTop=b.scrollHeight}
function saiOpen(){let o=$("saiBox");if(!o){o=document.createElement("div");o.id="saiBox";document.body.appendChild(o)}
  const needUrl=isOwner&&!(CONF&&CONF.aiUrl);
  o.innerHTML=`<div class="sai-in"><div class="sai-h"><span>🤖</span><b>SV AI</b><small>Claude</small><button id="saiX">✕</button></div>${needUrl?`<div class="sai-set">SV AI link (Cloudflare worker): <input id="saiUrl" placeholder="https://saathi….workers.dev"><button id="saiSave">Save</button></div>`:""}<div id="saiMsgs" class="sai-msgs"></div>
  <div class="sai-bar"><button id="saiMic" title="Bol kar poochho">🎤</button><input id="saiQ" placeholder="SV AI se poochho…" autocomplete="off"><button id="saiSend">➤</button></div></div>`;o.classList.add("on");saiDraw();
  $("saiX").onclick=()=>{o.classList.remove("on");try{speechSynthesis.cancel()}catch(_){}};
  const send=()=>{const q=$("saiQ").value.trim();$("saiQ").value="";saiAsk(q)};$("saiSend").onclick=send;$("saiQ").onkeydown=e=>{if(e.key==="Enter")send()};
  if($("saiSave"))$("saiSave").onclick=async()=>{const u=$("saiUrl").value.trim();if(!/^https:\/\/[^ ]+$/.test(u))return toast("Sahi https link daalo");try{await RDB.ref("config/app/aiUrl").set(u);CONF.aiUrl=u;toast("✅ SV AI jud gaya");saiOpen()}catch(e){toast("Save nahi hua")}};
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const mic=$("saiMic");if(!SR){mic.style.display="none"}else mic.onclick=()=>{try{const r=new SR();r.lang="hi-IN";r.interimResults=false;mic.classList.add("rec");r.onresult=e=>{const t=e.results[0][0].transcript;$("saiQ").value=t;send()};r.onend=()=>mic.classList.remove("rec");r.start()}catch(_){mic.classList.remove("rec")}}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sai]");if(b){e.preventDefault();saiOpen()}});
{const _sc=saaCard;saaCard=function(slug){const h=_sc(slug);return h.replace('<div class="saaf">','<button class="saiask" data-sai="1">💬 SV AI se kuch bhi poochho · 🎤</button><div class="saaf">')}}
{const _ro2=renderOwner;renderOwner=function(){_ro2.apply(this,arguments);try{const c=document.querySelector(".saa.own");if(c&&!c.querySelector(".saiask"))c.insertAdjacentHTML("beforeend",'<button class="saiask" data-sai="1">💬 SV AI se poochho · 🎤</button>')}catch(_){}}}
{const st=document.createElement("style");st.textContent=`.saiask{display:block;width:100%;margin-top:10px;padding:12px;border-radius:14px;border:1px solid #c9a14f;background:rgba(255,255,255,.06);color:#f4d58d;font:800 14px Manrope,system-ui}
#saiBox{position:fixed;inset:0;z-index:9999;background:rgba(10,8,4,.55);display:none;align-items:flex-end;justify-content:center}#saiBox.on{display:flex}
.sai-in{width:100%;max-width:560px;height:86vh;background:#fffaf0;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -10px 40px rgba(0,0,0,.35)}
.sai-h{display:flex;align-items:center;gap:8px;padding:14px 16px;background:linear-gradient(135deg,#17130d,#2a2216);color:#f4d58d;font-size:20px}.sai-h b{font-size:16px}.sai-h small{font:700 10px Manrope;letter-spacing:.1em;color:#bfae8a}.sai-h button{margin-left:auto;background:none;border:0;color:#f6ecd6;font-size:20px}
.sai-set{padding:10px 14px;background:#fff3d6;font-size:12.5px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}.sai-set input{flex:1;min-width:180px;padding:8px;border:1px solid #d8c08a;border-radius:10px}.sai-set button{padding:8px 12px;border-radius:10px;border:0;background:#1c1408;color:#f4d58d;font-weight:800}
.sai-msgs{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px}.sai-m{max-width:86%;padding:10px 13px;border-radius:16px;font:500 14.5px/1.45 Manrope,system-ui;white-space:normal}
.sai-m.user{align-self:flex-end;background:#1c1408;color:#f6ecd6;border-bottom-right-radius:4px}.sai-m.assistant{align-self:flex-start;background:#fff;border:1px solid #eadfc6;color:#2a2216;border-bottom-left-radius:4px}
.sai-hint{margin:auto;text-align:center;color:#8a7b5e;font-size:13.5px;line-height:1.6;padding:20px}
.sai-bar{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #eadfc6;background:#fff}.sai-bar input{flex:1;padding:13px 14px;border-radius:14px;border:1px solid #e2d3ae;font-size:15px}
.sai-bar button{width:48px;border-radius:14px;border:0;font-size:20px;background:linear-gradient(180deg,#f1d184,#c9a14f)}#saiMic.rec{background:#dc2626;color:#fff;animation:pulse 1s infinite}`;document.head.appendChild(st)}

/* ===== CREW: installer + helper / do installer saath – owner chunta hai, helper ke phone me wahi jobs aa jaate hain ===== */
function crewOf(slug,date){const r=ROUTES[(date||TODAY)+"-"+slug];return (r&&r.crew)||[]}
function crewLeadOf(slug,date){date=date||TODAY;for(const [k,r] of Object.entries(ROUTES||{})){if(k.startsWith(date+"-")&&r&&(r.crew||[]).includes(slug))return r.exec}return null}
function openCrew(slug,D){D=D||TODAY;const E=execBy(slug)||{name:slug};const cur=new Set(crewOf(slug,D));const busy={};(CFG.execs||[]).forEach(x=>{const l=crewLeadOf(x.slug,D);if(l&&l!==slug)busy[x.slug]=l});
  const opts=(CFG.execs||[]).filter(x=>x.kind==="install"&&x.slug!==slug).sort((a,b)=>(isHelper(b.slug)?1:0)-(isHelper(a.slug)?1:0));
  $("sheet").innerHTML=`<h2>👥 ${esc(E.name)} ke saath ${D===TODAY?"aaj":niceDay(D)} kaun?</h2><div class="hint">Helper chuno – ya doosra installer bhi chun sakte ho. Chune gaye logon ke phone me ${esc(E.name)} ke saare aaj ke jobs apne-aap aa jaayenge.</div>
  <div class="crewl">${opts.map(x=>`<label class="crewi"><input type="checkbox" value="${x.slug}" ${cur.has(x.slug)?"checked":""}><b>${esc(x.name)}</b><span>${isHelper(x.slug)?"🧰 Helper":"🔧 Installer"}${busy[x.slug]?` · abhi ${esc((execBy(busy[x.slug])||{}).name||busy[x.slug])} ke saath`:""}</span></label>`).join("")||'<div class="sub">Koi helper/installer nahi mila – Team access me role "Helper" set karo.</div>'}</div>
  <button class="sbtn" id="crOk">✓ Save</button><button class="sbtn ghost" id="crC">Cancel</button>`;$("mask").classList.add("on");$("crC").onclick=closeSheet;
  $("crOk").onclick=async()=>{const sel=[...document.querySelectorAll(".crewl input:checked")].map(i=>i.value);try{
      for(const m of sel){const l=crewLeadOf(m,D);if(l&&l!==slug){const r=ROUTES[D+"-"+l];await RDB.ref("routes/"+D+"-"+l+"/crew").set(((r&&r.crew)||[]).filter(x=>x!==m))}}
      await RDB.ref("routes/"+D+"-"+slug).update({exec:slug,date:D,crew:sel.length?sel:null});closeSheet();toast("✅ Team set – "+(sel.map(x=>(execBy(x)||{}).name||x).join(", ")||"koi nahi"));setTimeout(crewMirror,1200)}catch(e){toast("Save nahi hua")}}}
async function crewMirror(){if(!isOwner||typeof RDB==="undefined")return;const D=TODAY;const want={};
  Object.entries(ROUTES||{}).forEach(([k,r])=>{if(!k.startsWith(D+"-")||!r||!(r.crew||[]).length)return;const lead=r.exec;const st=(r.stops||[]).filter(s=>!s.mirror).map(s=>Object.assign({},s,{mirror:lead}));(r.crew||[]).forEach(m=>{want[m]=(want[m]||[]).concat(st)})});
  for(const E of (CFG.execs||[])){const k=D+"-"+E.slug,r=ROUTES[k]||{};const own=(r.stops||[]).filter(s=>!s.mirror);const next=own.concat(want[E.slug]||[]);const had=(r.stops||[]).some(s=>s.mirror);
    if(!had&&!(want[E.slug]||[]).length)continue;if(JSON.stringify(r.stops||[])===JSON.stringify(next))continue;
    try{await RDB.ref("routes/"+k).update({exec:E.slug,date:D,stops:next.length?next:null,with:(want[E.slug]||[]).length?want[E.slug][0].mirror:null})}catch(e){console.warn("crew mirror",e)}}}
setInterval(()=>{try{crewMirror()}catch(_){}},30000);
{const _ro3=renderOwner;renderOwner=function(){_ro3.apply(this,arguments);try{document.querySelectorAll("[data-ex]").forEach(c=>{const sl=c.dataset.ex;if(!isInst(sl))return;
    if(!isHelper(sl)){const cr=crewOf(sl);c.insertAdjacentHTML("beforeend",`<button class="crewb" data-crew="${sl}">👥 Saath mein: <b>${cr.length?cr.map(x=>esc((execBy(x)||{}).name||x)).join(", "):"koi nahi chuna"}</b> · badlo</button>`)}
    else{const l=crewLeadOf(sl);c.insertAdjacentHTML("beforeend",`<div class="crewb h">🤝 ${l?"Aaj "+esc((execBy(l)||{}).name||l)+" ke saath":"Aaj kisi installer ke saath nahi lagaya"}</div>`)}});
  document.querySelectorAll("[data-crew]").forEach(b=>b.onclick=()=>openCrew(b.dataset.crew))}catch(e){console.warn("crew ui",e)}}}
{const _re2=renderExec;renderExec=function(slug){_re2.apply(this,arguments);try{if(JOPEN||TTAB!=="home"||(simpleOn()&&isInst(slug)))return;const l=crewLeadOf(slug);const v=$("view");const th=v&&v.querySelector(".thead");if(l&&th)th.insertAdjacentHTML("afterend",`<div class="crewb h">🤝 Aaj aap <b>${esc((execBy(l)||{}).name||l)}</b> ke saath ho – unke saare jobs neeche hain</div>`)}catch(_){}}}
{const st=document.createElement("style");st.textContent=`.crewb{display:block;width:100%;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px dashed #c9a14f;background:#fffaf0;color:#5b4520;font:600 13px Manrope,system-ui;text-align:left}.crewb.h{border-style:solid;background:#eef7f3;border-color:#9ccbb8;color:#0b5a4a}
.crewl{display:flex;flex-direction:column;gap:8px;margin:12px 0}.crewi{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid #eadfc6;border-radius:12px;background:#fff}.crewi input{width:20px;height:20px}.crewi span{margin-left:auto;font-size:12px;color:#7a6a4a}`;document.head.appendChild(st)}

/* ===== AI OFFICE : har department ka AI employee – khud dekhta hai, kaam taiyar karta hai, owner ✓ kare tabhi hota hai ===== */
const AIO={props:{},runs:{},busy:false,sub:false};
const AIO_AG={manager:{n:"AI Manager",i:"🧠",d:"poore business ka manager – sab departments par nazar, team discipline, aaj ki priority"},
  sales:{n:"AI Sales Head",i:"📞",d:"leads, follow-ups, visits, quotation se order tak"},
  install:{n:"AI Installation Head",i:"🔧",d:"installation jobs, material, installer+helper team, delay"},
  accounts:{n:"AI Accounts",i:"💰",d:"payment baaki, advance, collection, kharche ki approvals"}};
const AIO_WIN=[["am",585,720],["pm",810,960],["eve",1110,1260]];
function aioSub(){if(AIO.sub||!isOwner||typeof privRef!=="function")return;AIO.sub=true;privRef("ai/props").orderByChild("at").startAt(Date.now()-3*864e5).on("value",s=>{AIO.props=s.val()||{};if(view==="owner"&&!$("mask").classList.contains("on"))render()});privRef("ai/runs").on("value",s=>{AIO.runs=s.val()||{}})}
function aioCtx(dep){const L=[];const nm=s=>(execBy(s)||{}).name||s;L.push(`Aaj ${TODAY}, abhi ${fmt(nowMin())} IST.`);
  const team=()=>{L.push("\nTEAM (slug · naam · role · status):");(CFG.execs||[]).forEach(E=>{const T=tripToday(E.slug)||{},list=todayList(E.slug)||[],ev=eventsOf(E.slug)||{};let st="";try{st=status(E.slug).txt||""}catch(_){}
    L.push(`- ${E.slug} · ${E.name} · ${ROLE(E.slug)} · ${T.finish?"checked out":T.start?"on duty":"not checked in"} · ${st}${crewOf(E.slug).length?" · crew: "+crewOf(E.slug).map(nm).join("+"):""}`);
    list.forEach(s=>{const x=ev[s.id]||{};L.push(`    stop ${s.id} · ${s.name} (${saiArea(s.addr)}) ${s.time||""} · ${x.dep?"DONE":x.arr?"ON SITE":"pending"}${s.mirror?" (helper copy)":""}`)})})};
  const jobs=()=>{const J=Object.entries(PRIV.jobs||{}).filter(([,j])=>j&&!["cancelled"].includes(j.status));L.push(`\nJOBS (${J.length}):`);J.slice(0,60).forEach(([id,j])=>L.push(`- job ${id} · ${j.name} · ${j.status||""}${j.date?" · install "+j.date:""}${j.team?" · team "+j.team:""}${j.date?(MAT.every(([k])=>(j.mat||{})[k])?" · material ready":" · material NOT ready"):""}${dep==="accounts"?` · total ₹${j.total||0} · adv ₹${j.adv||0} · due ₹${j.due||0}${j.dueDate?" by "+j.dueDate:""}`:""}`))};
  const leads=()=>{const Ld=Object.entries(PRIV.leads||{}).filter(([,l])=>l&&!["won","lost"].includes(l.status));L.push(`\nOPEN LEADS (${Ld.length}):`);Ld.slice(0,60).forEach(([id,l])=>L.push(`- lead ${id} · ${l.name||"?"} · ${saiArea(l.addr||l.area||"")} · ${l.product||""} · ${l.status||""}${l.next?" · next "+l.next:""}${l.lastNote?" · "+String(l.lastNote).slice(0,80):""}`))};
  if(dep==="manager"){team();jobs();leads();try{L.push("\nALERTS: "+ownerAlerts().map(a=>a.t).join(" | "))}catch(_){}try{L.push("Attendance approvals pending: "+pendingApprovals().length)}catch(_){}try{L.push("Tracking alerts: "+TRK.log.slice(0,8).map(x=>x.t).join(" | "))}catch(_){}}
  if(dep==="sales"){leads();L.push("");(CFG.execs||[]).filter(E=>E.kind==="sales").forEach(E=>{L.push(`- ${E.slug} · ${E.name} · visits aaj ${(todayList(E.slug)||[]).length}`)})}
  if(dep==="install"){team();jobs()}
  if(dep==="accounts"){jobs();try{L.push("\nPending kharcha/payment approvals (Lekha): "+(typeof TX_N!=="undefined"?TX_N:"?"))}catch(_){}}
  return L.join("\n").slice(0,22000)}
function aioSys(dep){const a=AIO_AG[dep];return `Tum SV Screens (Delhi NCR – mosquito mesh, honeycomb, duet, crystal/security doors) ke "${a.n}" ho – ek AI employee. Kaam: ${a.d}.
Neeche ka LIVE DATA padho aur owner ke liye kaam taiyar karo. Tum khud kuch nahi karte – har action owner ✓ karega tabhi chalega.
Sirf JSON lautao (koi aur text nahi): {"summary":"2-3 line Hinglish – abhi ka haal aur sabse bada khatra","tasks":[...max 6]}
Har task: {"title":"chhota kaam","why":"kyon – data se","action":ACTION}
ACTION sirf inme se:
{"type":"notify","to":"<team slug>","msg":"team member ko app me message (Hinglish, 1-2 line, izzat se)"}
{"type":"move_stop","slug":"<team slug>","stop":"<stop id>","to":"YYYY-MM-DD","why":"..."}
{"type":"crew","lead":"<installer slug>","crew":["<helper/installer slug>"]}
{"type":"lead_next","lead":"<lead id>","date":"YYYY-MM-DD","note":"..."}
{"type":"owner","note":"owner ko khud karna hai – jaise customer ko call, payment lena"}
Niyam: sirf data me jo slug/id hain wahi use karo; kuch ghadna nahi. Customer ko message bhejne ka action kabhi nahi. Rate/discount ka vaada nahi. Paisa aur customer wali baat hamesha "owner" type. Agar sab theek hai to tasks khaali rakho.
LIVE DATA:
${aioCtx(dep)}`}
async function aioAsk(sys,q){const url=(CONF&&CONF.aiUrl)||"";if(!url)throw new Error("AI link nahi");const tok=await firebase.auth().currentUser.getIdToken();
  const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+tok},body:JSON.stringify({system:sys,messages:[{role:"user",content:q}]})});const j=await r.json().catch(()=>({}));if(!j.text)throw new Error(j.error||"AI error");return j.text}
async function aioRun(deps,win){if(AIO.busy||!isOwner)return;AIO.busy=true;const done=[];try{for(const dep of deps){try{const t=await aioAsk(aioSys(dep),"Abhi ka review do – JSON.");const m=t.match(/\{[\s\S]*\}/);const o=m?JSON.parse(m[0]):{summary:t,tasks:[]};
      await privUpd("ai/last/"+dep,{summary:String(o.summary||"").slice(0,600),at:Date.now()});
      for(const tk of (o.tasks||[]).slice(0,6)){if(!tk||!tk.action||!aioValid(tk.action))continue;const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
        await privUpd("ai/props/"+id,{dep,title:String(tk.title||"").slice(0,140),why:String(tk.why||"").slice(0,300),action:tk.action,status:"pending",at:Date.now()})}done.push(dep);AIO.err=""}catch(e){console.warn("aio",dep,e);AIO.err=String(e&&e.message||e).slice(0,120)}}
    if(win)await privUpd("ai/runs/"+TODAY+"-"+win,{at:Date.now(),done})}finally{AIO.busy=false;try{render()}catch(_){}}return done}
function aioValid(a){const ex=s=>!!execBy(s);const dt=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||"")&&d>=TODAY;
  if(a.type==="notify")return ex(a.to)&&!!a.msg;if(a.type==="move_stop")return ex(a.slug)&&dt(a.to)&&(todayList(a.slug)||[]).some(s=>s.id===a.stop);
  if(a.type==="crew")return ex(a.lead)&&Array.isArray(a.crew)&&a.crew.every(ex);if(a.type==="lead_next")return !!(PRIV.leads||{})[a.lead]&&dt(a.date);if(a.type==="owner")return !!a.note;return false}
function aioDesc(a){const nm=s=>(execBy(s)||{}).name||s;if(a.type==="notify")return `📲 ${nm(a.to)} ko message: "${a.msg}"`;if(a.type==="move_stop"){const s=(todayList(a.slug)||[]).find(x=>x.id===a.stop)||{};return `📅 ${nm(a.slug)} ka "${s.name||a.stop}" → ${niceDay(a.to)}`}
  if(a.type==="crew")return `👥 ${nm(a.lead)} ke saath: ${a.crew.map(nm).join(", ")||"koi nahi"}`;if(a.type==="lead_next")return `📞 Lead "${((PRIV.leads||{})[a.lead]||{}).name||a.lead}" follow-up ${niceDay(a.date)}${a.note?" – "+a.note:""}`;return `📝 Aapke liye: ${a.note}`}
async function aioExec(id){const p=AIO.props[id];if(!p||p.status!=="pending")return;const a=p.action;if(!aioValid(a)){await privUpd("ai/props/"+id,{status:"invalid",by:Date.now()});return toast("Ye kaam ab valid nahi (data badal gaya)")}
  try{if(a.type==="notify"&&window.SVN)await SVN.toSlug(a.to,{title:"🧠 SV AI · Owner approved",body:a.msg,kind:"ai"});
    if(a.type==="move_stop"){const k=TODAY+"-"+a.slug,r=ROUTES[k]||{};const s=(r.stops||[]).find(x=>x.id===a.stop);const nid=s.id+"_m"+Date.now().toString(36).slice(-3);
      await RDB.ref("routes/"+k).update({stops:(r.stops||[]).map(x=>x.id===a.stop?Object.assign({},x,{movedTo:a.to,movedWhy:"AI · "+(a.why||"")}):x)});
      const tk=a.to+"-"+a.slug,tr=(await RDB.ref("routes/"+tk).get()).val()||{};await RDB.ref("routes/"+tk).update({exec:a.slug,date:a.to,stops:(tr.stops||[]).concat([Object.assign({},s,{id:nid,movedTo:null,movedWhy:null,from:TODAY})])})}
    if(a.type==="crew")await RDB.ref("routes/"+TODAY+"-"+a.lead).update({exec:a.lead,date:TODAY,crew:a.crew.length?a.crew:null});
    if(a.type==="lead_next")await privUpd("leads/"+a.lead,{next:a.date,lastNote:("AI: "+(a.note||"")).slice(0,140),updated:Date.now()});
    await privUpd("ai/props/"+id,{status:"done",by:Date.now()});toast("✅ Ho gaya");try{await privUpd("audit/"+Date.now().toString(36),{what:"ai",id,type:a.type,at:Date.now()})}catch(_){}}catch(e){toast("Nahi hua – "+(e.message||e))}}
function aioCard(){const P=Object.entries(AIO.props||{}).filter(([,p])=>p&&p.status==="pending").sort((a,b)=>b[1].at-a[1].at);const last=(PRIV.ai&&PRIV.ai.last)||AIO.last||{};
  return `<div class="card aio anim"><div class="aioh"><b>🏢 AI Office</b><span>${P.length?P.length+" approval baaki":AIO.err?"⚠️ chal nahi raha":Object.keys(last).length?"sab clear ✓":"⏳ pehli report baaki"}</span><button id="aioRun">${AIO.busy?"⏳ kaam chal raha…":"▶ Abhi review karo"}</button></div>
  <div class="aioag">${Object.entries(AIO_AG).map(([k,a])=>{const l=last[k]||{};return `<div class="aiop"><div class="aion">${a.i} <b>${a.n}</b><small>${l.at?ago2(l.at):"abhi tak nahi"}</small></div><div class="aios">${esc(l.summary||"Pehli report ka intezaar…")}</div></div>`}).join("")}</div>
  ${P.length?`<div class="aioq">${P.slice(0,12).map(([id,p])=>`<div class="aiot"><div><b>${AIO_AG[p.dep]?AIO_AG[p.dep].i:"🤖"} ${esc(p.title)}</b><div class="aiod">${esc(aioDesc(p.action))}</div><div class="aiow">${esc(p.why||"")}</div></div><div class="aiob"><button data-aiok="${id}">✓</button><button data-aino="${id}">✕</button></div></div>`).join("")}</div>`:""}
  ${AIO.err?`<div class="banner warn" style="margin:8px 0">⚠️ AI team kaam nahi kar rahi: <b>${esc(AIO.err)}</b>${/link nahi/i.test(AIO.err)?" – More → Settings me AI link (worker URL) daalna baaki hai.":""}</div>`:""}<div class="aiof">Har report din me 3 baar apne-aap (≈10 AM, 1:30 PM, 6:30 PM jab owner app khula ho). Koi bhi kaam aapke ✓ ke bina nahi hota.</div></div>`}
const ago2=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?"abhi":m<60?m+" min pehle":m<1440?Math.round(m/60)+" ghante pehle":Math.round(m/1440)+" din pehle"};
{const _ro4=renderOwner;renderOwner=function(){_ro4.apply(this,arguments);try{if(!isOwner)return;aioSub();try{privRef("ai/last").once("value").then(s=>{const v=s.val()||{};if(JSON.stringify(v)!==JSON.stringify(AIO.last||{})){AIO.last=v;if(view==="owner"&&!$("mask").classList.contains("on"))render()}})}catch(_){}
  const anc=document.querySelector(".saa.own")||document.querySelector(".kpis");if(!anc)return;anc.insertAdjacentHTML("afterend",aioCard());
  $("aioRun").onclick=async()=>{if(AIO.busy)return;if(!confirm("Chaaron AI employees abhi review karein? (thode API credits lagenge)"))return;toast("🧠 AI team kaam par…");render();const d=await aioRun(Object.keys(AIO_AG));toast(d.length?"✅ "+d.length+" reports aa gayi":"⚠️ AI se jawab nahi aaya")};
  document.querySelectorAll("[data-aiok]").forEach(b=>b.onclick=()=>aioExec(b.dataset.aiok));document.querySelectorAll("[data-aino]").forEach(b=>b.onclick=()=>privUpd("ai/props/"+b.dataset.aino,{status:"rejected",by:Date.now()}))}catch(e){console.warn("aio ui",e)}}}
setInterval(()=>{try{if(!isOwner||!CONF||!CONF.aiUrl||AIO.busy||document.hidden&&!navigator.webdriver)return;const m=nowMin();const w=AIO_WIN.find(([,a,b])=>m>=a&&m<b);if(!w)return;if((AIO.runs||{})[TODAY+"-"+w[0]])return;AIO.runs[TODAY+"-"+w[0]]={at:Date.now()};aioRun(Object.keys(AIO_AG),w[0])}catch(_){}},120000);
{const st=document.createElement("style");st.textContent=`.aio{background:linear-gradient(160deg,#fffdf7,#f6efe0);border:1px solid #e6d6ae}.aioh{display:flex;align-items:center;gap:8px}.aioh b{font-size:16px}.aioh span{font-size:12px;color:#7a6a4a}.aioh button{margin-left:auto;padding:8px 12px;border-radius:12px;border:0;background:#1c1408;color:#f4d58d;font:800 12.5px Manrope,system-ui}
.aioag{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.aiop{background:#fff;border:1px solid #eadfc6;border-radius:12px;padding:9px}.aion{font-size:13px;display:flex;gap:4px;align-items:baseline;flex-wrap:wrap}.aion small{margin-left:auto;color:#9a8a68;font-size:10.5px}.aios{font-size:12.3px;line-height:1.4;color:#3a3122;margin-top:4px}
.aioq{margin-top:10px;display:flex;flex-direction:column;gap:8px}.aiot{display:flex;gap:8px;background:#fff;border:1px solid #e2cf9f;border-left:4px solid #c9a14f;border-radius:12px;padding:10px}.aiot b{font-size:13.5px}.aiod{font-size:12.5px;margin-top:3px;color:#1c1408}.aiow{font-size:11.5px;color:#7a6a4a;margin-top:2px}
.aiob{display:flex;flex-direction:column;gap:6px;margin-left:auto}.aiob button{width:42px;height:36px;border-radius:10px;border:0;font-size:17px;font-weight:800}.aiob button:first-child{background:#16a34a;color:#fff}.aiob button:last-child{background:#f1e8d6;color:#7a2a2a}
.aiof{margin-top:8px;font-size:11px;color:#8a7b5e}@media(max-width:420px){.aioag{grid-template-columns:1fr}}`;document.head.appendChild(st)}

/* ===== OUT LOOPHOLE FIX : ghar pahunch kar check-out se overtime nahi banega; check-out bhoolne par auto check-out ===== */
const OUT_RULE_FROM="2026-12-11";const outAllow=()=>{const v=(CONF||{}).outAllow;return v==null?0:+v||0};
function outEffective(t){if(!t||!t.start||!t.date||t.date<OUT_RULE_FROM)return null;const deps=Object.values(t.stops||{}).map(x=>x&&x.dep&&x.dep.at).filter(Boolean);const lastDep=deps.length?Math.max(...deps):null;const f=t.finish;
  if(f&&!f.auto){if(f.ownerOk)return null;const g=f.gps;const atFac=g&&FACT.ll&&gDist([g[0],g[1]],FACT.ll)*1000<=factR()+150;if(atFac)return null;if(!lastDep)return {eff:shOut(t.exec),why:"OUT factory se door aur aaj koi site Done nahi – overtime nahi"};
    if(f.at>lastDep+outAllow()*60000)return {eff:toMin(lastDep)+outAllow(),why:`OUT factory se door (${g?gDist([g[0],g[1]],FACT.ll).toFixed(1)+" km":"location nahi"}) – duty last site Done time tak`};return null}
  if(f&&f.auto)return {eff:lastDep?toMin(lastDep)+outAllow():null,why:"Check-out nahi kiya – auto close",auto:true};return null}
{const _ar=attRows;attRows=function(slug,month){return _ar(slug,month).map(x=>{const t=TRIPS[x.date+"-"+slug];if(t&&t.adj&&t.adj.outM!=null)return x;/* owner ne OUT khud set kiya – wahi final */const e=outEffective(t);if(!e)return x;const y=Object.assign({},x,{outActual:x.outM,outFix:e.why});
  const SO=shOut(slug);if(x.outM!=null&&e.eff!=null&&x.outM>SO){y.outM=Math.max(SO,Math.min(x.outM,e.eff))}else if(e.auto){y.outM=e.eff!=null&&e.eff>=SO?e.eff:(e.eff!=null?SO:null);y.ao=y.outM!=null?"ok":x.ao}
  if(y.outM!=null)y.hrs=(y.outM-x.inM)/60;return y})}}
/* 9 PM ke baad jo check-out bhool gaye – unka din auto band (last site Done + allowance par); 7:30 PM reminder */
async function outAuto(){if(!isOwner||typeof RDB==="undefined")return;if(navigator.webdriver&&!window.__SVS_SERVER&&!window.__OUTAUTO_TEST)return;const m=nowMin();
  for(const E of (CFG.execs||[])){const k=TODAY+"-"+E.slug,T=TRIPS[k];if(!T||!T.start||T.finish)continue;const list=todayList(E.slug)||[],ev=eventsOf(E.slug)||{};const allDone=list.length&&list.every(s=>(ev[s.id]||{}).dep||s.movedTo||s.cancelled);
    if(m>=shOut(E.slug)+15&&(allDone||isFactory(E.slug))&&window.SVN){try{const r=RDB.ref("private/cron/outrem/"+k);if(!(await r.get()).val()){await r.set(Date.now());await Promise.race([SVN.toSlug(E.slug,{title:"🏁 Check-out baaki hai",body:"Aaj ka kaam ho gaya – app me 'Check out' dabaiye. Bina check-out din aakhri site Done ke time par band hoga.",kind:"out"}),new Promise(z=>setTimeout(z,8000))])}}catch(_){}}
    const lastDone=Object.values(T.stops||{}).map(x=>x&&x.dep&&x.dep.at).filter(Boolean);const onSite=(()=>{try{const I=trkInfo(E.slug);return I&&I.pl&&I.pl.site&&!I.d.moving}catch(_){return false}})();if(m>=23*60+45&&!onSite){const deps=lastDone;const at=deps.length?Math.max(...deps):Date.now();
      try{await RDB.ref("trips/"+k+"/finish").set({at,auto:true,reason:"Auto check-out – OUT nahi dabaya",loc:null});await privUpd("audit/"+Date.now().toString(36),{what:"auto-out",slug:E.slug,at:Date.now()})}catch(e){console.warn("auto out",e)}}}}
setInterval(()=>{try{outAuto()}catch(_){}},5*60000);
{const _cr=ownerCron;ownerCron=async function(){const r=await _cr.apply(this,arguments);try{await Promise.race([outAuto(),new Promise(z=>setTimeout(z,20000))])}catch(_){}return r}}

/* ===== BACKUP WATCH : owner ko turant pata chale agar backup 30 ghante se purana ho ===== */
const BKW={at:null,sub:false};
function bkwSub(){if(BKW.sub||!isOwner||typeof RDB==="undefined")return;BKW.sub=true;RDB.ref("lkt/config/db/at").on("value",s=>{BKW.at=s.val()||0},()=>{})}
{const _oa=ownerAlerts;ownerAlerts=function(){const A=_oa.apply(this,arguments)||[];try{bkwSub();if(BKW.at!==null){const h=(Date.now()-BKW.at)/36e5;if(h>30)A.unshift({c:"r",t:`💾 Data backup ${BKW.at?Math.round(h)+" ghante purana":"nahi mila"} – GitHub Actions me "Nightly backup" check karo`,go:"more"})}}catch(_){}return A}}

/* ===== SHIFTS + EARLY-OUT LOCK + KAL KE JOBS ===== */
{const _re3=renderExec;renderExec=function(slug){_re3.apply(this,arguments);try{const b=$("tOut");if(!b)return;const T=tripToday(slug)||{};if(!T.start||T.finish)return;const so=shOut(slug),m=nowMin();
  const card=b.closest(".attc")||b.parentElement;if(card&&!card.querySelector(".shtag"))card.insertAdjacentHTML("beforeend",`<div class="shtag">⏱ ${SHIFTS[shiftKey(slug)].label} · ${m<so?"OUT "+fmt(so)+" ke baad":"shift poori ✓"}</div>`);
  if(m<so){const orig=b.onclick;b.textContent="⏳ Early OUT – owner approval";b.onclick=()=>{if(!confirm(`Aapki shift ${fmt(so)} baje khatam hoti hai.\n\nAbhi OUT karna = EARLY OUT request. Owner approve karenge to theek, warna jitne minute pehle gaye utne ka paisa katega.\n\nRequest bhejein?`))return;orig&&orig()}}}catch(e){console.warn("shift lock",e)}}}
{const _or=openRole;openRole=function(uid){_or.apply(this,arguments);try{const u=USERS[uid];if(!u||!u.slug)return;const sl=u.slug;const f=$("roVn")&&$("roVn").closest(".fld");if(!f)return;
  f.insertAdjacentHTML("beforebegin",`<div class="fld"><label>Shift (9 ghante)</label><select id="roSh"><option value="A" ${shiftKey(sl)==="A"?"selected":""}>${SHIFTS.A.label}</option><option value="B" ${shiftKey(sl)==="B"?"selected":""}>${SHIFTS.B.label}</option></select></div>`);
  const ok=$("roOk");const prev=ok.onclick;ok.onclick=async()=>{try{await RDB.ref("config/app/roster/"+sl+"/shift").set($("roSh").value)}catch(_){}return prev&&prev()}}catch(e){console.warn("shift role",e)}}}
function kalCard(){const D=addDays(TODAY,1);const T=(CFG.execs||[]).filter(e=>isInst(e.slug)&&!isHelper(e.slug)).map(E=>{const r=ROUTES[D+"-"+E.slug]||{};const st=(r.stops||[]).filter(s=>!s.cancelled&&!s.movedTo&&!s.mirror);return {E,st,crew:r.crew||[]}}).filter(x=>x.st.length);
  if(!T.length)return `<div class="card kal anim"><b>📅 Kal (${niceDay(D)}) ke installation jobs</b><div class="sub">Kal ke liye abhi koi job scheduled nahi.</div></div>`;
  return `<div class="card kal anim"><b>📅 Kal (${niceDay(D)}) ke installation jobs</b>${T.map(({E,st,crew})=>`<div class="kalr"><div class="kalh"><b style="color:${E.color}">🔧 ${esc(E.name)}</b><span>${st.length} job</span></div>${st.map(s=>`<div class="kals">• ${esc(s.name)}${s.addr?` <small>(${esc(saiArea(s.addr))})</small>`:""}${s.time?` · ${esc(s.time)}`:""}</div>`).join("")}<button class="crewb" data-kcrew="${E.slug}">👥 Saath mein: <b>${crew.length?crew.map(x=>esc((execBy(x)||{}).name||x)).join(", "):"koi nahi chuna"}</b> · badlo</button></div>`).join("")}</div>`}
{const _ro5=renderOwner;renderOwner=function(){_ro5.apply(this,arguments);try{if(!isOwner)return;const anc=document.querySelector(".aio")||document.querySelector(".kpis");if(!anc)return;anc.insertAdjacentHTML("afterend",kalCard());
  document.querySelectorAll("[data-kcrew]").forEach(b=>b.onclick=()=>openCrew(b.dataset.kcrew,addDays(TODAY,1)))}catch(e){console.warn("kal",e)}}}
{const st=document.createElement("style");st.textContent=`.shtag{margin-top:8px;font:600 12px Manrope,system-ui;color:#5b4520;background:#fff6e0;border-radius:10px;padding:6px 10px}.kal b{font-size:15px}.kalr{margin-top:10px;padding:10px;border:1px solid #eadfc6;border-radius:12px;background:#fff}.kalh{display:flex;justify-content:space-between;align-items:center}.kalh span{font-size:12px;color:#7a6a4a}.kals{font-size:13px;margin-top:4px}.kals small{color:#7a6a4a}`;document.head.appendChild(st)}

/* ===== OWNER TIME EDIT : galat jagah OUT / IN bhool gaye / phone band – owner exact IN-OUT time set kare; salary usi se. Original data kabhi delete nahi ===== */
const ATE={};let ATE_SUB=false;
function ateSub(){if(ATE_SUB||!isOwner||typeof RDB==="undefined")return;ATE_SUB=true;RDB.ref("private/attEdit").on("value",s=>{const v=s.val()||{};for(const k in ATE)delete ATE[k];Object.assign(ATE,v);try{if(["att","owner","pay","salary"].includes(view)&&!$("mask").classList.contains("on"))render()}catch(_){}},()=>{})}
{const _ps=privSubscribe;privSubscribe=function(){const r=_ps.apply(this,arguments);try{ateSub()}catch(_){}return r}}
function ateOf(k){if(isOwner)return ATE[k]||null;const t=TRIPS[k];return t&&t.oe||null}
const hhmm=m=>{m=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(m/60))+":"+pad(m%60)};
{const _ar=attRows;attRows=function(slug,month){const R=_ar(slug,month),have={};
  const out=R.map(x=>{have[x.date]=1;const e=ateOf(x.date+"-"+slug);if(!e||e.off)return x;const y=Object.assign({},x,{edited:true,editWhy:e.why||""});
    if(e.inM!=null){y.inActual=x.inM;y.inM=+e.inM;const l=y.inM-shIn(slug);y.late=l>GRACE?Math.round(l):0;y.ai="ok"}
    if(e.outM!=null){y.outActual=x.outActual!=null?x.outActual:x.outM;y.outM=+e.outM;y.ao="ok";y.outFix="✏️ Owner edit"+(e.why?" – "+e.why:"")}
    if(y.outM!=null)y.hrs=(y.outM-y.inM)/60;return y});
  const src=isOwner?ATE:{};for(const k in src){const e=src[k];if(!e||e.off||!k.endsWith("-"+slug))continue;const d=k.slice(0,10);if(d.slice(0,7)!==month||have[d]||e.inM==null)continue;
    const l=+e.inM-shIn(slug);out.push({date:d,inM:+e.inM,outM:e.outM!=null?+e.outM:null,hrs:e.outM!=null?(e.outM-e.inM)/60:null,late:l>GRACE?Math.round(l):0,reason:"",km:0,sites:0,ord:0,loc:"",ai:"ok",ao:e.outM!=null?"ok":"none",la:"none",ea:"none",edited:true,editWhy:e.why||"",outFix:"✏️ Owner ne din joda"+(e.why?" – "+e.why:"")})}
  return out.sort((a,b)=>a.date<b.date?-1:1)}}
function ateInfo(slug,d){const t=TRIPS[d+"-"+slug]||{};const deps=Object.values(t.stops||{}).map(x=>x&&x.dep&&x.dep.at).filter(Boolean);const last=deps.length?Math.max(...deps):null;
  const f=t.finish||{},g=f.gps;const km=g&&FACT.ll?gDist([g[0],g[1]],FACT.ll):null;
  return {inRaw:t.start?toMin(t.start.at):null,outRaw:f.at?toMin(f.at):null,last:last?toMin(last):null,outKm:km,outMap:g?`https://maps.google.com/?q=${g[0]},${g[1]}`:null,auto:!!f.auto}}
function ateList(slug,month){const R=attRows(slug,month),by={};R.forEach(x=>by[x.date]=x);const [y,m]=month.split("-").map(Number),dim=new Date(y,m,0).getDate();let h="";
  for(let d=dim;d>=1;d--){const k=`${month}-${pad(d)}`;if(k>TODAY)continue;const x=by[k],I=ateInfo(slug,k);
    h+=`<div class="ateR${x&&x.edited?" ed":""}"><div><b>${esc(nice(k))}</b> <span class="sub">${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][new Date(k+"T00:00:00").getDay()]}</span><br>
     ${x?`IN <b>${fmt(x.inM)}</b> · OUT <b>${x.outM!=null?fmt(x.outM):"<span class='r'>nahi</span>"}</b>`:`<span class="sub">Koi entry nahi</span>`}
     ${I.last!=null?`<div class="sub">✅ Last site Done ${fmt(I.last)}</div>`:""}${I.outRaw!=null?`<div class="sub">${I.auto?"🤖 Auto":"📍"} OUT dabaya ${fmt(I.outRaw)}${I.outKm!=null?` · factory se ${I.outKm.toFixed(1)} km`:""}${I.outMap?` · <a href="${esc(I.outMap)}" target="_blank" rel="noopener">map</a>`:""}</div>`:""}
     ${x&&x.edited?`<div class="sub" style="color:#b45309">✏️ Edited${x.editWhy?" – "+esc(x.editWhy):""}</div>`:""}</div><button class="mini" data-ate="${k}">✏️</button></div>`}
  return `<div class="ateBox"><h3 style="margin:14px 0 4px">🕒 Daily IN / OUT – edit</h3><div class="hint">Galat jagah se OUT, OUT bhool gaye ya phone band – yahan exact time daalo. Salary isi se banegi. Asli punch hamesha saath dikhta rahega.</div>${h}</div>`}
function ateEdit(slug,month,k){const x=attRows(slug,month).find(r=>r.date===k),I=ateInfo(slug,k),E=execBy(slug)||{name:slug},cur=ATE[k+"-"+slug]||{};
  const inV=x?hhmm(x.inM):hhmm(shIn(slug)),outV=x&&x.outM!=null?hhmm(x.outM):"";
  const box=document.createElement("div");box.className="ateEd";box.innerHTML=`<h3 style="margin:0 0 6px">✏️ ${esc(E.name)} · ${esc(nice(k))}</h3>
   <div class="sub">Shift ${fmt(shIn(slug))} – ${fmt(shOut(slug))}${I.inRaw!=null?` · Asli IN ${fmt(I.inRaw)}`:""}${I.outRaw!=null?` · Asli OUT ${fmt(I.outRaw)}`:""}</div>
   <div class="fld two"><div><label>IN time</label><input type="time" id="aeIn" value="${inV}"></div><div><label>OUT time</label><input type="time" id="aeOut" value="${outV}"></div></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0">${I.last!=null?`<button class="mini" id="aeLast">OUT = last site Done ${fmt(I.last)}</button>`:""}<button class="mini" id="aeShift">OUT = shift end ${fmt(shOut(slug))}</button><label class="sub" style="display:flex;align-items:center;gap:4px"><input type="checkbox" id="aeNext"> OUT agle din (raat 12 ke baad)</label></div>
   <div class="fld"><label>Wajah (zaroori)</label><input id="aeWhy" placeholder="Jaise: ghar se OUT kiya, last site 7:40 par complete" value="${esc(cur.why||"")}"></div>
   <button class="sbtn" id="aeSave">Save time</button>${cur.inM!=null||cur.outM!=null?`<button class="cbtn" id="aeUndo">Edit hatao (asli time wapas)</button>`:""}<button class="cbtn" id="aeX">Cancel</button>`;
  const old=$("sheet").querySelector(".ateEd");if(old)old.remove();$("sheet").querySelector(".ateBox").before(box);box.scrollIntoView({behavior:"smooth",block:"start"});
  const tm=v=>{if(!v)return null;const [a,b]=v.split(":").map(Number);return a*60+b};
  if($("aeLast"))$("aeLast").onclick=()=>{$("aeOut").value=hhmm(I.last);if(!$("aeWhy").value)$("aeWhy").value="OUT = last site Done time"};
  $("aeShift").onclick=()=>{$("aeOut").value=hhmm(shOut(slug))};$("aeX").onclick=()=>box.remove();
  const save=async rec=>{const key=k+"-"+slug;try{await RDB.ref("private/attEdit/"+key).set(rec);await privUpd("audit/"+Date.now().toString(36),{what:"att-edit",key,rec:JSON.stringify(rec),at:Date.now()});
      if(TRIPS[key]&&TRIPS[key].start)await RDB.ref("trips/"+key+"/oe").set(rec.off?null:{inM:rec.inM,outM:rec.outM,why:rec.why}).catch(()=>{});
      ATE[key]=rec;toast(rec.off?"Asli time wapas":"✅ Time save – salary update");openSlip(slug,month)}catch(e){toast("Save nahi hua: "+(e.message||e))}};
  $("aeSave").onclick=()=>{const i=tm($("aeIn").value);let o=tm($("aeOut").value);const why=$("aeWhy").value.trim();
    if(i==null){toast("IN time daalo");return}if(!why){toast("Wajah likho – staff ko bhi dikhegi");return}
    if(o!=null&&($("aeNext").checked||o<i))o+=1440;if(o!=null&&o-i>20*60){toast("OUT time check karo");return}
    save({inM:i,outM:o,why,at:Date.now(),prev:cur.inM!=null||cur.outM!=null?{inM:cur.inM??null,outM:cur.outM??null,why:cur.why||""}:null})};
  if($("aeUndo"))$("aeUndo").onclick=()=>save({off:true,at:Date.now(),prev:{inM:cur.inM??null,outM:cur.outM??null,why:cur.why||""}})}
{const _os=openSlip;openSlip=function(slug,month){const r=_os.apply(this,arguments);try{if(isOwner){ateSub();const s=$("sheet"),c=$("slC");const w=document.createElement("div");w.innerHTML=ateList(slug,month);c?c.before(w.firstChild):s.appendChild(w.firstChild);
  s.querySelectorAll("[data-ate]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();ateEdit(slug,month,b.dataset.ate)})}}catch(e){console.warn("ate",e)}return r}}
(()=>{const st=document.createElement("style");st.textContent=`.ateR{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #eee;font-size:13px}.ateR.ed{background:#fffbeb}.ateEd{border:1.5px solid #e8cf8a;border-radius:12px;padding:12px;margin:12px 0;background:#fffdf6}.ateR .r{color:#dc2626}`;document.head.appendChild(st)})();

/* ===== SHIFT REMINDERS (IN-5, IN, OUT-5, OUT) + LIVE OVERTIME COUNTER – 13 Dec 2026 ===== */
const REM={key:"",said:{}};
function remTimes(slug){const i=shIn(slug),o=shOut(slug),ins=isInst(slug);return [
  {k:"in5",m:i-5,t:"⏰ 5 min me shift shuru",b:"Pahunchte hi Check-in dabana – late ka paisa katta hai",v:"Paanch minute mein shift shuru hogi. Check-in karna mat bhoolna."},
  {k:"in",m:i,t:"🚀 Check-in ka time ho gaya",b:"Abhi app kholo aur Check-in karo",v:"Shift shuru ho gayi hai. Abhi check-in karo."},
  {k:"out5",m:o-5,t:"🕔 5 min me shift khatam",b:ins?"Kaam chal raha hai to chalne do – overtime judega":"Kaam samet lo – 5 min baad Check-out karna",v:ins?"Paanch minute mein shift khatam. Kaam chal raha hai to overtime judega.":"Paanch minute mein shift khatam hogi. Check-out ki taiyaari karo."},
  {k:"out",m:o,t:"🏁 Check-out ka time",b:ins?"Kaam khatam? Check-out karo. Kaam chal raha hai to overtime shuru – baad me Check-out zaroor karna":"Abhi Check-out karo – bina Check-out ke din poora nahi judta",v:ins?"Shift khatam. Kaam khatam ho gaya to check-out karo. Kaam chal raha hai to overtime shuru ho gaya hai.":"Shift khatam ho gayi. Abhi check-out karo."}]}
function remSkip(r,T,now){if(r.k.startsWith("in"))return !!T.start;return !!T.finish||!T.start}
async function remSync(slug){if(!slug||typeof isNative!=="function"||!isNative())return;const T=tripToday(slug)||{};const key=[slug,TODAY,shiftKey(slug),!!T.start,!!T.finish].join("|");if(REM.key===key)return;REM.key=key;
  try{const LN=Capacitor.registerPlugin("LocalNotifications");let p=await LN.checkPermissions().catch(()=>({}));if(p.display!=="granted"){p=await LN.requestPermissions().catch(()=>({}));if(p.display!=="granted")return}
    const ids=[];for(let w=1;w<=7;w++)for(let j=0;j<4;j++)ids.push(9100+w*10+j);await LN.cancel({notifications:ids.map(id=>({id}))}).catch(()=>{});
    const wd=new Date().getDay()+1,now=nowMin(),N=[];remTimes(slug).forEach((r,j)=>{for(let w=1;w<=7;w++){if(w===2)continue;/* Monday weekly off */if(w===wd&&now<r.m&&remSkip(r,T,now))continue;
      N.push({id:9100+w*10+j,title:r.t,body:r.b,schedule:{on:{weekday:w,hour:Math.floor(r.m/60),minute:r.m%60},allowWhileIdle:true}})}});
    if(N.length)await LN.schedule({notifications:N})}catch(e){console.warn("rem",e)}}
function remSay(t){try{const ss=window.speechSynthesis;if(!ss||!t)return;ss.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="hi-IN";u.rate=0.95;const v=(ss.getVoices()||[]).find(v=>/hi[-_]IN/i.test(v.lang));if(v)u.voice=v;ss.speak(u)}catch(_){}}
function remTick(){try{if(typeof session==="undefined"||!session||!session.slug||view!=="exec")return;const slug=session.slug;if(new Date().getDay()===1)return;const T=tripToday(slug)||{},now=nowMin();
  remTimes(slug).forEach(r=>{const k=TODAY+r.k;if(REM.said[k]||now<r.m||now>r.m+2||remSkip(r,T,now))return;REM.said[k]=1;remSay(r.v);try{toast(r.t)}catch(_){}})}catch(e){}}
setInterval(remTick,20000);
/* overtime counter on the attendance card (Installer & Helper only) */
function otNow(slug){const T=tripToday(slug)||{};if(!isInst(slug)||!T.start||T.finish)return null;const m=nowMin()-shOut(slug);return m>0?m:null}
function otPaint(){try{const el=document.getElementById("otLive");if(!el||typeof session==="undefined"||!session)return;const m=otNow(session.slug);if(m==null){el.remove();return}
  el.innerHTML=`⏱ <b>Overtime chal raha hai: ${dur(m)}</b><div class="sub">Pakka judega: ${dur(Math.floor(m/15)*15)} · kaam khatam hote hi Check-out karna</div>`}catch(_){}}
setInterval(otPaint,20000);
{const _reR=renderExec;renderExec=function(slug){_reR.apply(this,arguments);try{remSync(slug);if(JOPEN||TTAB!=="home")return;const m=otNow(slug);const card=document.querySelector(".attc");
  if(m!=null&&card&&!document.getElementById("otLive")){card.insertAdjacentHTML("beforeend",`<div id="otLive" class="otlive"></div>`);otPaint()}}catch(e){console.warn("rem/ot",e)}}}
{const st=document.createElement("style");st.textContent=`.otlive{margin-top:10px;padding:10px 12px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}`;document.head.appendChild(st)}

/* ===== SV AI floating assistant – smiling icon + popup (replaces the inline cards, no more duplicates) ===== */
const SVAI={mode:null,slug:null,peekK:"",open:false};
const SVAI_FACE=`<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="svaig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc95"/><stop offset="1" stop-color="#c79a3c"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#svaig)"/><circle cx="32" cy="32" r="24" fill="#16120c"/><g class="svai-eyes" fill="#f6dc95"><ellipse cx="23.5" cy="28" rx="3.6" ry="4.4"/><ellipse cx="40.5" cy="28" rx="3.6" ry="4.4"/></g><path d="M21 37.5c3 5 7 7.2 11 7.2s8-2.2 11-7.2" fill="none" stroke="#f6dc95" stroke-width="3.4" stroke-linecap="round"/><circle cx="17.5" cy="37" r="2.6" fill="#e9799a" opacity=".55"/><circle cx="46.5" cy="37" r="2.6" fill="#e9799a" opacity=".55"/></svg>`;
function svAiEl(){let b=document.getElementById("svAiFab");if(!b){b=document.createElement("button");b.id="svAiFab";b.type="button";b.setAttribute("aria-label","SV AI");b.innerHTML=`<span class="svai-face">${SVAI_FACE}</span><span class="svai-dot"></span>`;document.body.appendChild(b);b.onclick=()=>svAiToggle()}return b}
function svAiInfo(){if(SVAI.mode==="owner"){const o=saaOwnerSay();return {k:o.t,t:o.t}}if(SVAI.mode==="team"&&SVAI.slug){if(!saaOn())return {k:"off",t:"SV AI guide band hai – chalu karne ke liye tap karo"};const n=saaNext(SVAI.slug);return n?{k:n.k,t:n.t}:null}return null}
function svAiSet(mode,slug){SVAI.mode=mode;SVAI.slug=slug||null;const b=svAiEl();b.style.display="";const inf=svAiInfo();
  if(mode==="team"&&slug&&saaOn()){try{const n=saaNext(slug);if(n&&SAA.last[slug]!==n.k){SAA.last[slug]=n.k;setTimeout(()=>saaSpeak(n.s),600)}}catch(_){}}
  if(inf&&inf.k!==SVAI.peekK){const first=!SVAI.peekK;SVAI.peekK=inf.k;b.classList.add("new");if(!SVAI.open){const t=inf.t;setTimeout(()=>{if(!SVAI.open)svAiPeek(t,first?7000:5000)},first?1500:300)}}
  if(SVAI.open)svAiDraw()}
function svAiPeek(t,ms){let p=document.getElementById("svAiPeek");if(!p){p=document.createElement("div");p.id="svAiPeek";document.body.appendChild(p);p.onclick=()=>{p.classList.remove("on");svAiToggle(true)}}
  p.textContent=t.length>110?t.slice(0,107)+"…":t;p.classList.add("on");clearTimeout(p._t);p._t=setTimeout(()=>p.classList.remove("on"),ms||5000)}
function svAiToggle(force){SVAI.open=force!=null?force:!SVAI.open;let o=document.getElementById("svAiPop");const pk=document.getElementById("svAiPeek");if(pk)pk.classList.remove("on");
  if(!SVAI.open){if(o)o.classList.remove("on");return}
  if(!o){o=document.createElement("div");o.id="svAiPop";document.body.appendChild(o)}svAiEl().classList.remove("new");svAiDraw();requestAnimationFrame(()=>o.classList.add("on"))}
function svAiDraw(){const o=document.getElementById("svAiPop");if(!o)return;let body="";
  if(SVAI.mode==="owner"){const s=saaOwnerSay();body=`<div class="svai-msg">${esc(s.t)}</div><div class="svai-act"><button id="svaiSay">🔊 Suno</button><button data-sai="1">💬 Kuch bhi poochho · 🎤</button></div>`}
  else if(SVAI.mode==="team"&&SVAI.slug){body=saaCard(SVAI.slug).replace(/class="saa anim"/,'class="saa inpop"')}
  o.innerHTML=`<div class="svai-card"><div class="svai-h"><span class="svai-mini">${SVAI_FACE}</span><div><b>SV AI</b><small>${SVAI.mode==="owner"?"Business ka haal – live":"Aapka live guide"}</small></div><button id="svaiX" aria-label="Close">✕</button></div>${body}</div>`;
  o.onclick=e=>{if(e.target===o)svAiToggle(false)};const x=document.getElementById("svaiX");if(x)x.onclick=()=>svAiToggle(false);
  const sy=document.getElementById("svaiSay");if(sy)sy.onclick=()=>{try{localStorage.setItem("svs-saathi-voice","on")}catch(_){}saaSpeak(saaOwnerSay().s)};
  o.querySelectorAll("[data-sai]").forEach(b=>b.addEventListener("click",()=>setTimeout(()=>svAiToggle(false),0)));
  if(SVAI.mode==="team"&&SVAI.slug){try{saaBind(SVAI.slug)}catch(_){}const go=document.getElementById("saaGo");if(go)go.addEventListener("click",()=>svAiToggle(false))}}
/* hide the bubble where it does not belong (login screen, job detail, other owner pages) */
setInterval(()=>{try{const b=document.getElementById("svAiFab");if(!b)return;const mk=document.getElementById("mask"),sh=!!(mk&&mk.classList.contains("on"));const ok=!sh&&((isOwner&&view==="owner")||(typeof session!=="undefined"&&session&&view==="exec"&&!JOPEN&&TTAB==="home"&&!(simpleOn()&&isInst(session.slug))));b.style.display=ok?"":"none";if(!ok){const p=document.getElementById("svAiPeek");if(p)p.classList.remove("on");if(SVAI.open)svAiToggle(false)}}catch(_){}},700);
{const st=document.createElement("style");st.textContent=`
body:has(#mask.on) #svAiFab,body:has(#mask.on) #svAiPeek{display:none!important}
#svAiFab{position:fixed;right:16px;bottom:calc(98px + env(safe-area-inset-bottom));z-index:9000;width:62px;height:62px;border-radius:50%;border:0;padding:0;background:transparent;cursor:pointer;box-shadow:0 10px 28px rgba(80,56,12,.45),0 0 0 4px rgba(246,220,149,.35);animation:svaiFloat 3.2s ease-in-out infinite;-webkit-tap-highlight-color:transparent}
#svAiFab .svai-face{display:block;width:100%;height:100%;border-radius:50%;overflow:hidden}
#svAiFab .svai-dot{position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#16a34a;border:2px solid #fff;display:none}
#svAiFab.new .svai-dot{display:block;animation:pulse 1.6s infinite}
#svAiFab:active{transform:scale(.92)}
.svai-eyes{transform-origin:32px 28px;animation:svaiBlink 4.2s infinite}
@keyframes svaiBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes svaiFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
#svAiPeek{position:fixed;right:88px;bottom:calc(112px + env(safe-area-inset-bottom));z-index:9000;max-width:min(260px,calc(100vw - 110px));padding:10px 13px;border-radius:16px 16px 4px 16px;background:#16120c;color:#f6ecd6;font:600 13px/1.4 Manrope,system-ui,sans-serif;box-shadow:0 10px 24px rgba(0,0,0,.25);border:1px solid #6b5426;opacity:0;transform:translateY(8px) scale(.96);pointer-events:none;transition:.25s}
#svAiPeek.on{opacity:1;transform:none;pointer-events:auto}
#svAiPop{position:fixed;inset:0;z-index:9500;background:rgba(14,13,11,.0);display:flex;align-items:flex-end;justify-content:flex-end;padding:0 12px calc(170px + env(safe-area-inset-bottom));pointer-events:none;transition:background .2s}
#svAiPop.on{background:rgba(14,13,11,.35);pointer-events:auto}
#svAiPop .svai-card{width:min(380px,100%);max-height:70vh;overflow:auto;padding:14px;border-radius:22px;background:linear-gradient(160deg,#17130d,#2a2216);color:#f6ecd6;border:1px solid #6b5426;box-shadow:0 20px 50px rgba(0,0,0,.4);transform:translateY(20px) scale(.95);opacity:0;transition:.25s;transform-origin:bottom right}
#svAiPop.on .svai-card{transform:none;opacity:1}
.svai-h{display:flex;align-items:center;gap:10px;margin-bottom:10px}.svai-h b{display:block;color:#f4d58d;font-size:16px}.svai-h small{color:#c9b98f;font-size:12px}
.svai-mini{width:40px;height:40px;flex:none;display:block}.svai-h button{margin-left:auto;width:34px;height:34px;border-radius:50%;border:1px solid #6b5426;background:transparent;color:#f6ecd6;font-size:15px}
.svai-msg{font-size:14.5px;line-height:1.5;padding:12px;border-radius:14px;background:rgba(255,255,255,.06)}
.svai-act{display:flex;flex-direction:column;gap:8px;margin-top:10px}.svai-act button{padding:12px;border-radius:14px;border:1px solid #6b5426;background:rgba(246,220,149,.12);color:#f6dc95;font-weight:700;font-size:14px}
#svAiPop .saa.inpop{margin:0;box-shadow:none;border:0;padding:0;background:transparent}
#svAiPop .saiask{margin-top:10px}
#svAiPop .saa.inpop .saai,#svAiPop .saa.inpop .saah>b,#svAiPop .saa.inpop .saal{display:none}#svAiPop .saa.inpop .saah{justify-content:flex-end;margin-bottom:6px}
`;document.head.appendChild(st)}

/* ===== OUTSTATION: no "plan ke bahar" alerts + label in team strip ===== */
{const _ta2=trkAlert;trkAlert=function(slug){if(typeof outOf==="function"&&outOf(slug))return;return _ta2.apply(this,arguments)}}
{const st=document.createElement("style");st.textContent=`.outtag{display:inline-block;padding:4px 9px;border-radius:999px;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;font:700 12px/1.2 Manrope,system-ui,sans-serif}`;document.head.appendChild(st)}

/* ===== NOTIFICATIONS AUTO-RESOLVE: approvals vanish once decided, duplicates count once, info alerts clear after 24 h ===== */
const NRES={busy:false,last:0};
function nresAppr(n){try{const m=String(n.title||"").match(/^🛂\s*(.+?)\s*·\s*(.+)$/);if(!m)return null;const E=(CFG.execs||[]).find(e=>String(e.name).trim().toLowerCase()===m[1].trim().toLowerCase());if(!E)return null;
  const typ=/Late IN/i.test(m[2])?"late":/Early OUT/i.test(m[2])?"early":/^IN/i.test(m[2])?"in":/^OUT/i.test(m[2])?"out":null;if(!typ)return null;
  const d=new Date(n.at),date=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;const t=TRIPS[date+"-"+E.slug];if(!t)return null;
  const st=typ==="late"||typ==="early"?timeAppr(t,typ):apprState(t,typ);return st&&st!=="pending"}catch(e){return null}}
async function notifResolve(){if(NRES.busy||Date.now()-NRES.last<45000)return;const u=firebase.auth&&firebase.auth().currentUser;if(!u||typeof RDB==="undefined")return;NRES.busy=true;NRES.last=Date.now();
  try{const s=await RDB.ref("notif/"+u.uid).orderByChild("at").startAt(Date.now()-14*864e5).get();const L=[];s.forEach(c=>{const v=c.val();if(v&&!v.read)L.push([c.key,v])});if(!L.length)return;
    const upd={},now=Date.now(),seen={};L.sort((a,b)=>b[1].at-a[1].at);
    L.forEach(([id,n])=>{let done=false;if(n.kind==="att"&&isOwner){const r=nresAppr(n);if(r===true)done=true}
      if(!done&&now-n.at>24*3600e3)done=true;
      if(!done){const k=(n.kind||"")+"|"+String(n.title||"").replace(/[0-9₹,.:]+/g,"#");if(seen[k])done=true;else seen[k]=1}
      if(done)upd[id+"/read"]=1});
    if(Object.keys(upd).length)await RDB.ref("notif/"+u.uid).update(upd)}catch(e){console.warn("notifResolve",e)}finally{NRES.busy=false}}
setInterval(()=>{try{notifResolve()}catch(_){}},60000);setTimeout(()=>{try{notifResolve()}catch(_){}},8000);
/* resolve right after the owner decides an approval */
{const _d=decide;decide=async function(){const r=await _d.apply(this,arguments);NRES.last=0;setTimeout(()=>{try{notifResolve()}catch(_){}},1200);return r}}
