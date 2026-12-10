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
      const d=j.teamDate&&j.teamDate>=TODAY?j.teamDate:j.dueDate;const tm=typeof j.team==="number"?LKJ_CACHE.teams[j.team]:null;const slug=tm?lkSlugOfTeam(tm.name):"";const cur=PRIV.jobs[fid]||{};
      if(slug&&d&&d>=TODAY&&d<=tom&&!["installed","cancelled"].includes(cur.status)&&!(cur.team===slug&&cur.date===d&&cur.stopId)){try{if(await lkSchedule(fid,slug,d,"Lekha plan"))auto.push(`${v.name} → ${(CONF.roster[slug]||{}).name||slug} · ${d===TODAY?"aaj":"kal"}`)}catch(e){console.warn("lk auto",e)}}}
    if(auto.length){toast(`🗓 ${auto.length} site Lekha plan se route me: `+auto.slice(0,3).join(", "));try{window.SVN&&SVN.send(firebase.auth().currentUser.uid,{title:`🗓 ${auto.length} site route me daal di (Lekha plan)`,body:auto.slice(0,4).join(" · "),url:"./#v=jobs",kind:"job"})}catch(_){}}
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
    const v={lat,lng,acc:Math.round(acc||0),spd:spd!=null?Math.round(spd*3.6):null,at:now,date:TODAY,via:"n"};
    if(GPS.fake&&now-GPS.fake<10*60000)v.fake=1;if(pLL&&pT&&now-pT<30*60000){const kmh=gDist(pLL,ll)/((now-pT)/3600000);if(kmh>180&&gDist(pLL,ll)>2)v.jump=Math.round(kmh)}
    if(v.fake||v.jump)gpsnSend("flags/gps-"+TODAY+"-"+slug,"PUT",{slug,date:TODAY,fake:v.fake||0,jump:v.jump||0,at:now});
    gpsnSend("live/"+slug,"PUT",v).then(ok=>{if(!ok)RDB.ref("live/"+slug).set(v).catch(()=>{})});
    try{geoSites(slug,ll)}catch(e){}
    if(now-GPS.lastPath>60000){GPS.lastPath=now;const pt=[+lat.toFixed(5),+lng.toFixed(5),now];gpsnSend("path/"+TODAY+"-"+slug,"POST",pt).then(ok=>{if(!ok)RDB.ref("path/"+TODAY+"-"+slug).push(pt).catch(()=>{})})}}}
/* ===== 🛂 push to owner for every new attendance approval (late IN, early OUT, away IN/OUT) – runs in the owner app and the cloud sync ===== */
let APN_BUSY=false;
async function apprNotify(){if(APN_BUSY||!isOwner||!window.SVN||typeof pendingApprovals!=="function")return;APN_BUSY=true;
  try{const u=firebase.auth().currentUser;if(!u)return;const P=pendingApprovals();if(!P.length)return;const done=(await RDB.ref("private/apprN").get()).val()||{};
    for(const x of P.slice(0,12)){const id=(x.t.date+"-"+x.t.exec+"_"+x.k).replace(/[.#$\[\]\/]/g,"_");if(done[id])continue;const E=execBy(x.t.exec)||{name:x.t.exec};
      const what=x.k==="late"?`Late IN ${dur(Math.ceil((x.min||0)/15)*15)}`:x.k==="early"?`Early OUT ${dur(Math.ceil((x.min||0)/15)*15)}`:x.k==="in"?"IN away from factory":"OUT away from factory";
      await SVN.send(u.uid,{title:`🛂 ${E.name} · ${what}`,body:`${x.ev&&(x.ev.reason||x.ev.note||(x.ev.geo&&x.ev.geo.why))||"No reason given"} · Approve or reject`,url:"./#v=owner",kind:"att"});
      await RDB.ref("private/apprN/"+id).set(Date.now())}}catch(e){console.warn("apprNotify",e)}finally{APN_BUSY=false}}
setInterval(()=>{if(typeof DATA_ON!=="undefined"&&DATA_ON)apprNotify()},60000);setTimeout(()=>{try{apprNotify()}catch(_){}},15000);
