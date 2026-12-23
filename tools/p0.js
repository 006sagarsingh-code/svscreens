/* ===== P0 fixes (16 Dec 2026 audit) =====
   B1 Backlog: purane pending stops aaj ke route me nahi ghuste – owner ke Backlog box me jaate hain
   B2 Ek order = ek stop: move/assign hamesha same customer ka ek hi active stop rakhta hai, job record naye stop se juda rehta hai
   B3 Lekha Complete = OS Done (aur team ka "Installation Complete" = Lekha Complete)
   B4 Customer ka time = plan time; route customer time ke order me; har bande ka start time
   B5 Customer ne nayi date di → visit sahi date pe banti hai (Invalid Date nahi)
   B6 Owner ka "✓ Done" (date + kisne lagaya)
   B7 ✓/✕ faislon pe 10 sec Undo + aaj ke faislon me Revert
*/
(function(){
const P0=window.P0={};
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
const okDate=d=>DATE_RE.test(String(d||""))&&!isNaN(Date.parse(d+"T00:00:00"));
P0.okDate=okDate;
const m10=v=>String(v||"").replace(/\D/g,"").slice(-10);
const srcOf=s=>String((s&&s.src)||"");
/* same customer / same order? src (job:/comp:/lead:) wins, else 10-digit mobile */
function sameCust(a,b){const sa=srcOf(a),sb=srcOf(b);if(sa&&sb)return sa===sb;const ma=m10(a.mob),mb=m10(b.mob);return ma.length===10&&ma===mb}
P0.sameCust=sameCust;

/* ---------- B4: customer time parser ---------- */
/* "11:00", "9:00 AM", "9 am", "3:30 PM", "14:30" → minutes. "after 4 PM", "4 baje ke baad", "Time to be confirmed" → null (not a fixed time) */
function fixT(s){const t=String((s&&s.time)||"").trim();if(!t)return null;
  if(/after|baad|before|pehle|confirm|tbc|anytime|kabhi|between|se\s*\d/i.test(t))return null;
  const m=t.match(/^(?:at\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?\s*(?:baje)?$/i);if(!m)return null;
  let h=+m[1],mi=m[2]!=null?+m[2]:0;if(mi>59||h>23)return null;const ap=(m[3]||"").toLowerCase().replace(/\./g,"");
  if(ap==="pm"&&h<12)h+=12;else if(ap==="am"&&h===12)h=0;else if(!ap&&h>=1&&h<=7)h+=12;
  const v=h*60+mi;return v>=7*60&&v<=21*60?v:null}
P0.fixT=fixT;
const hhmm=v=>String(Math.floor(v/60)).padStart(2,"0")+":"+String(v%60).padStart(2,"0");
P0.hhmm=hhmm;
const withFix=s=>{const f=fixT(s);if(f==null)return s;const a=s.after?hm(s.after):null;return Object.assign({},s,{after:hhmm(a!=null&&a>f?a:f),_fix:f})};

/* ---------- B6/B3: done marker on the route stop shows up as a completed event ---------- */
const _eventsOf=eventsOf;
eventsOf=function(slug){const ev=_eventsOf(slug);
  for(const r of allRoutesOf(slug))for(const s of (r.stops||[])){if(!s||!s.done||s.cancelled||s.movedTo)continue;const x=ev[s.id]||{};if(x.dep)continue;
    ev[s.id]=Object.assign({},x,{dep:{at:s.done.at,ownerDone:1,outcome:isInst(slug)?"idone":"",note:"✓ Done · "+(s.done.by||"Owner")+(s.done.date?" · "+nice(s.done.date):"")}})}
  return ev};

/* ---------- B1: today's list = today's route only (+ older stops actually worked on today) ---------- */
todayList=function(slug){
  const ev=eventsOf(slug);const out=[];const td=x=>!!(x&&x.at&&dkey(new Date(x.at))===TODAY);
  allRoutesOf(slug).filter(r=>r.date<TODAY).sort((a,b)=>a.date<b.date?-1:1).forEach(r=>(r.stops||[]).forEach(s=>{
    if(!s||s.cancelled||s.movedTo)return;const x=ev[s.id]||{};
    if(td(x.dep)||(!x.dep&&td(x.arr)))out.push(Object.assign({},s,{carry:r.date}))}));
  const r=ROUTES[TODAY+"-"+slug];
  (r&&r.stops||[]).forEach(s=>{if(!s||s.cancelled||s.movedTo)return;out.push(Object.assign({},s))});
  const isD=s=>ev[s.id]&&ev[s.id].dep,isA=s=>ev[s.id]&&ev[s.id].arr&&!ev[s.id].dep;
  const done=out.filter(isD).sort((a,b)=>ev[a.id].dep.at-ev[b.id].dep.at),here=out.filter(isA),todo=out.filter(s=>!isD(s)&&!isA(s));
  let tl;
  if(todo.some(s=>s.ord!=null)){const pri=todo.filter(s=>s.priority),rest=todo.filter(s=>!s.priority);tl=pri.concat(rest);const pos=new Map(tl.map((s,i)=>[s.id,i]));tl.sort((a,b)=>(a.ord!=null?a.ord:1000+pos.get(a.id))-(b.ord!=null?b.ord:1000+pos.get(b.id)))}
  else{const pos=new Map(todo.map((s,i)=>[s.id,i]));const key=s=>{const f=fixT(s);return f!=null?f:(s.after?hm(s.after):1e5)};
    tl=todo.slice().sort((a,b)=>(b.priority?1:0)-(a.priority?1:0)||key(a)-key(b)||pos.get(a.id)-pos.get(b.id))}
  return done.concat(here,tl)};

/* ---------- B4: plan uses customer time; per-person start ---------- */
const _plan=plan;
plan=function(slug,list){const P=_plan(slug,list.map(withFix));
  list.forEach((s,i)=>{const f=fixT(s),p=P.stops[i];if(f==null||!p)return;if(p.arr>f+5)p.tight=p.arr;p.arr=f});return P};
planDate=function(slug,date){const r=ROUTES[date+"-"+slug];const list=(r&&r.stops||[]).filter(s=>s&&!s.cancelled&&!s.movedTo);
  const key=s=>{const f=fixT(s);return f!=null?f:1e5};const pos=new Map(list.map((s,i)=>[s.id,i]));
  const ord=list.slice().sort((a,b)=>(b.priority?1:0)-(a.priority?1:0)||key(a)-key(b)||pos.get(a.id)-pos.get(b.id)).map(withFix);
  let t=hm(r&&r.start||CFG.defaultStart);const L=legsFor(ord),m={};
  ord.forEach((s,i)=>{t+=L[i].min;if(s.after&&t<hm(s.after))t=hm(s.after);m[s.id]=s._fix!=null?s._fix:t;t+=vDur(slug,s)});return m};

/* ---------- route helpers ---------- */
async function routePatch(date,slug,id,patch){const k=date+"-"+slug,ref=db.doc("routes/"+k),sn=await ref.get();if(!sn.exists)throw new Error("Route nahi mila");
  const stops=(sn.data().stops||[]).map(x=>x&&x.id===id?Object.assign({},x,patch):x);await ref.update({stops});if(ROUTES[k])ROUTES[k].stops=stops;return stops}
P0.routePatch=routePatch;
const activeStop=x=>x&&!x.cancelled&&!x.movedTo&&!x.done;
/* all active stops of the same customer/order on any route (not yet done by the team) */
function twins(s,skipId){const out=[];for(const r of Object.values(ROUTES))for(const x of (r.stops||[])){if(!activeStop(x)||x.id===skipId||!sameCust(x,s))continue;const e=(eventsOf(r.exec)||{})[x.id]||{};if(e.dep)continue;out.push({s:x,date:r.date,slug:r.exec})}return out}
P0.twins=twins;
async function linkJob(s,slug,date,stopId){if(!(typeof isOwner!=="undefined"&&isOwner&&typeof PRIV_ON!=="undefined"&&PRIV_ON))return;const src=srcOf(s);
  try{if(src.startsWith("job:")){const fid=src.slice(4);if(PRIV.jobs&&PRIV.jobs[fid]&&!["installed","cancelled"].includes(PRIV.jobs[fid].status))await privUpd("jobs/"+fid,{team:slug,date,stopId,status:"scheduled"})}
    else if(src.startsWith("comp:")){const cid=src.slice(5);if(PRIV.complaints&&PRIV.complaints[cid])await privUpd("complaints/"+cid,{team:slug,date,stopId})}
    else if(src.startsWith("lead:")){const lid=src.slice(5);if(PRIV.leads&&PRIV.leads[lid])await privUpd("leads/"+lid,{stopId,exec:slug})}}catch(e){console.warn("p0 link",e)}}
P0.linkJob=linkJob;

/* ---------- B2/B5: one move function for postpone / backlog / customer call / reassign ---------- */
P0.move=async function(id,nd,ns,why,opt){opt=opt||{};
  if(!okDate(nd))throw new Error("Date sahi nahi hai");if(nd<TODAY)throw new Error("Purani date pe nahi bhej sakte");
  const o=stopById(id);if(!o)throw new Error("Stop nahi mila");const {s,date,slug}=o;ns=ns||slug;
  if(!execBy(ns))throw new Error("Team/bande ka naam galat");
  if(nd===date&&ns===slug&&!opt.time)return id;
  const tk=nd+"-"+ns;const ex=((ROUTES[tk]||{}).stops||[]).find(x=>x&&x.id!==s.id&&activeStop(x)&&sameCust(x,s));
  let nid;
  if(ex){nid=ex.id;if(opt.time&&opt.time!==ex.time)await routePatch(nd,ns,ex.id,{time:opt.time})}
  else{const n=Object.assign({},s,{id:nd+"_"+uid6(),added:nd===TODAY,resch:{from:date,reason:why||""}});if(opt.time)n.time=opt.time;
    ["carry","movedTo","movedWhy","ord","cancelled","cancel","cancelWhy","done","_fix"].forEach(k=>delete n[k]);await addStop(ns,nd,n);nid=n.id}
  await routePatch(date,slug,id,{movedTo:nd,movedWhy:why||""});
  /* any other active copy of the same order (old duplicates) → merged into this one */
  for(const t of twins(s,nid)){if(t.s.id===id)continue;try{await routePatch(t.date,t.slug,t.s.id,{movedTo:nd,movedWhy:"Merged (duplicate)"})}catch(e){}}
  await linkJob(s,ns,nd,nid);return nid};

/* addStop: an order/complaint never gets a second active stop */
const _addStop=addStop;
addStop=async function(slug,date,s){const src=srcOf(s);
  if(src&&/^(job|comp):/.test(src)){
    const same=((ROUTES[date+"-"+slug]||{}).stops||[]).find(x=>activeStop(x)&&srcOf(x)===src);
    if(same){s.id=same.id;return}
    for(const t of twins(s)){if(t.date===date&&t.slug===slug)continue;try{await routePatch(t.date,t.slug,t.s.id,{movedTo:date,movedWhy:t.date<TODAY?"Backlog → "+nice(date):"Re-scheduled"})}catch(e){console.warn("p0 twin",e)}}}
  return _addStop(slug,date,s)};

/* ---------- B6: owner Done ---------- */
P0.done=async function(id,date,by,note){const o=stopById(id);if(!o)throw new Error("Stop nahi mila");if(!okDate(date))throw new Error("Date sahi nahi hai");
  const {s,slug}=o;const d={at:Date.now(),by:by||"Owner",date,team:slug};if(note)d.note=String(note).slice(0,140);
  await routePatch(o.date,slug,id,{done:d});
  for(const t of twins(s,id)){try{await routePatch(t.date,t.slug,t.s.id,{movedTo:o.date,movedWhy:"Merged (duplicate)"})}catch(e){}}
  await lekhaDone(s,slug,date,by||"Owner");return d};
async function lekhaDone(s,slug,date,by){const src=srcOf(s);if(!src.startsWith("job:"))return;const fid=src.slice(4);const f=PRIV.jobs&&PRIV.jobs[fid];if(!f||f.status==="cancelled")return;
  /* Lekha first (fresh read inside lkJobWrite), then the OS job record */
  if(f.lkId&&typeof lkJobWrite==="function"){try{const ref=RDB.ref("lk/jobs/"+f.lkId),cur=lkDec((await ref.get()).val());
    if(cur&&cur.kind==="order"&&cur.status==="open"){const nm=(execBy(slug)||{}).name||slug;await lkJobWrite(f.lkId,{status:"done",doneAt:date,installers:[nm],instStage:"done"},{act:"done",to:date,reason:"OS · "+nm+" · "+by})}}catch(e){console.warn("p0 →lekha done",e)}}
  try{if(f.status!=="installed")await privUpd("jobs/"+fid,{status:"installed",installedAt:Date.parse(date+"T18:00:00")||Date.now(),osDone:by})}catch(e){console.warn("p0 job",e)}}
P0.lekhaDone=lekhaDone;

/* ---------- B3: keep both sides the same (runs with the owner's sync) ---------- */
let SYNC_BUSY=false,SYNC_LAST=0;const AUTO_SINCE=Date.parse("2026-12-16T00:00:00+05:30");
P0.sync=async function(force){if(SYNC_BUSY||!(typeof isOwner!=="undefined"&&isOwner)||!(typeof PRIV_ON!=="undefined"&&PRIV_ON))return;if(!force&&Date.now()-SYNC_LAST<30000)return;SYNC_BUSY=true;SYNC_LAST=Date.now();
  try{const J=PRIV.jobs||{};
    for(const r of Object.values(ROUTES))for(const s of (r.stops||[])){if(!activeStop(s))continue;const src=srcOf(s);if(!src.startsWith("job:"))continue;const fid=src.slice(4),f=J[fid];if(!f)continue;
      const e=(_eventsOf(r.exec)||{})[s.id]||{};
      /* team pressed "Installation Complete" → Lekha Complete (retries until Lekha shows done) */
      if(e.dep&&e.dep.outcome==="idone"&&e.dep.at>=AUTO_SINCE){const lj=f.lkId&&typeof LKJ_CACHE!=="undefined"&&LKJ_CACHE.jobs[f.lkId];if(f.status!=="installed"||(lj&&lj.status==="open"))await lekhaDone(s,r.exec,dkey(new Date(e.dep.at)),"Team");continue}
      /* Lekha / job says installed → stop Done */
      if(f.status==="installed"&&!e.dep){const dd=f.installedAt?dkey(new Date(f.installedAt)):r.date;await routePatch(r.date,r.exec,s.id,{done:{at:Date.now(),by:"Lekha",date:dd,team:r.exec}});continue}
      /* Lekha cancelled → stop cancelled (soft) */
      if(f.status==="cancelled"&&!e.dep&&!e.arr){await routePatch(r.date,r.exec,s.id,{cancelled:true,cancel:{reason:"Lekha me order cancel",at:Date.now(),by:"Lekha"}});continue}
      /* job points to an old copy → point it to the live stop */
      if(f.stopId!==s.id&&r.date>=TODAY){const cur=f.stopId&&stopById(f.stopId);if(!cur||!activeStop(cur.s))await privUpd("jobs/"+fid,{stopId:s.id,team:r.exec,date:r.date})}}
  }catch(e){console.warn("p0 sync",e)}finally{SYNC_BUSY=false}};
setInterval(()=>{if(!document.hidden)P0.sync()},30000);setTimeout(()=>P0.sync(true),9000);

/* ---------- B1: backlog ---------- */
P0.backlog=function(){const out=[];
  for(const r of Object.values(ROUTES)){if(!r||r.date>=TODAY||!r.exec||!execBy(r.exec))continue;const ev=eventsOf(r.exec);
    for(const s of (r.stops||[])){if(!activeStop(s)||/^test\s*claude/i.test(String(s.name||"")))continue;const x=ev[s.id]||{};if(x.dep)continue;if(x.arr&&dkey(new Date(x.arr.at))===TODAY)continue;
      /* already re-planned for today/later → not backlog (the old copy is a duplicate) */
      if(Object.values(ROUTES).some(q=>q.date>=TODAY&&(q.stops||[]).some(y=>activeStop(y)&&y.id!==s.id&&sameCust(y,s))))continue;
      out.push({s,date:r.date,slug:r.exec})}}
  /* one row per customer (latest copy) */
  const seen=new Map();out.sort((a,b)=>a.date<b.date?1:-1).forEach(o=>{const k=srcOf(o.s)||m10(o.s.mob)||o.s.id;if(!seen.has(k))seen.set(k,o)});
  return [...seen.values()].sort((a,b)=>a.date<b.date?-1:1)};

const BL_OPEN={v:false};
P0.backlogHTML=function(){const B=P0.backlog();if(!B.length)return "";
  const row=o=>{const E=execBy(o.slug)||{name:o.slug,color:"#666"};const s=o.s;const lj=srcOf(s).startsWith("job:")&&PRIV.jobs&&PRIV.jobs[srcOf(s).slice(4)];
    return `<div class="blrow"><div class="blm"><b>${esc(s.name||"")}</b> <span class="sub">${esc(s.mob||"")}</span><div class="sub">${esc(E.name)} · ${esc(niceDay(o.date))}${s.time?" · "+esc(s.time):""}${lj&&lj.date&&lj.date>=TODAY?` · <b>Lekha: ${esc(niceDay(lj.date))}</b>`:""}</div><div class="sub">${esc(String(s.addr||"").slice(0,70))}</div></div>
    <div class="blb"><button class="mini" data-bl="today|${esc(s.id)}">Aaj</button><button class="mini" data-bl="tom|${esc(s.id)}">Kal</button><button class="mini" data-bl="pick|${esc(s.id)}">📅</button><button class="mini" data-bl="done|${esc(s.id)}" style="background:#16a34a;color:#fff;border-color:#16a34a">✓ Done</button><button class="mini red" data-bl="cx|${esc(s.id)}">✕</button></div></div>`};
  return `<div class="card anim blcard"><h3 data-blt style="cursor:pointer">⏪ Backlog – purane pending kaam <span class="badge">${B.length}</span><span class="sub" style="float:right">${BL_OPEN.v?"band karo ▲":"dekho ▼"}</span></h3>
  <div class="sub">Ye kaam apne din nahi hue. Ab ye kisi route me apne aap nahi aate – aap decide karo: Aaj / Kal / nayi date / Done / Cancel.</div>
  ${BL_OPEN.v?`<div class="bll">${B.map(row).join("")}</div>`:""}</div>`};

/* sheets */
P0.openDone=function(id){const o=stopById(id);if(!o)return;const {s,date,slug}=o;const E=execBy(slug)||{name:slug};
  $("sheet").innerHTML=`<h2>✓ Done – ${esc(s.name||"")}</h2><div class="hint">${esc(E.name)} · ${esc(niceDay(date))}${srcOf(s).startsWith("job:")?" · Lekha me bhi Complete ho jayega":""}</div>
  <div class="fld two"><div><label>Kis din hua *</label><input id="p0dd" type="date" value="${date}" max="${TODAY}"></div><div><label>Kisne kiya</label><select id="p0dt">${CFG.execs.filter(e=>(e.kind||"sales")===(E.kind||"sales")).map(e=>`<option value="${e.slug}" ${e.slug===slug?"selected":""}>${esc(e.name)}</option>`).join("")}</select></div></div>
  <div class="fld"><label>Note (optional)</label><input id="p0dn" placeholder="Jaise: Lekha me complete tha"></div>
  <div class="err" id="p0de"></div><button class="sbtn" id="p0ds" style="background:#16a34a">✓ Done save karo</button><button class="cbtn" id="p0dc">Cancel</button>`;
  $("mask").classList.add("on");$("p0dc").onclick=closeSheet;
  $("p0ds").onclick=async()=>{const d=$("p0dd").value,t=$("p0dt").value;if(!okDate(d)||d>TODAY){$("p0de").textContent="Sahi date chuno (aaj ya pehle ki)";return}
    $("p0ds").disabled=true;try{if(t!==slug){/* done by another team: note it */}
      await P0.done(id,d,"Owner",(t!==slug?"Kiya: "+((execBy(t)||{}).name||t)+". ":"")+$("p0dn").value.trim());closeSheet();toast("✅ Done – route aur Lekha dono me");render()}
    catch(e){$("p0ds").disabled=false;$("p0de").textContent=e.message||"Save nahi hua"}}};

async function quickMove(id,nd){const o=stopById(id);if(!o)return;try{const nid=await P0.move(id,nd,o.slug,"Backlog → "+niceDay(nd));toast(`✅ ${o.s.name||"Site"} → ${niceDay(nd)} (${(execBy(o.slug)||{}).name||o.slug})`);render();return nid}catch(e){toast("❌ "+(e.message||"Save nahi hua"))}}

document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-bl],[data-blt],[data-odone],[data-ost]");if(!t)return;
  if(t.hasAttribute("data-blt")){BL_OPEN.v=!BL_OPEN.v;render();return}
  if(t.hasAttribute("data-odone")){ev.stopPropagation();P0.openDone(t.dataset.odone);return}
  if(t.hasAttribute("data-ost")){ev.stopPropagation();P0.openStart(t.dataset.ost);return}
  ev.stopPropagation();const [a,id]=t.dataset.bl.split("|");
  if(a==="today")quickMove(id,TODAY);else if(a==="tom")quickMove(id,addDays(TODAY,1));else if(a==="pick")openResch(id);else if(a==="done")P0.openDone(id);else if(a==="cx")openCancel(id)},true);

/* ---------- B4: per-person start time ---------- */
P0.openStart=function(slug){const E=execBy(slug);if(!E)return;const r=ROUTES[TODAY+"-"+slug];const cur=(r&&r.start)||CFG.defaultStart;
  $("sheet").innerHTML=`<h2>⏰ Start time – ${esc(E.name)}</h2><div class="hint">Aaj ka route isi time se banega. Jin sites pe customer ka time diya hai, wahi time rahega.</div>
  <div class="fld"><label>Start time *</label><input id="p0st" type="time" value="${esc(cur)}"></div><div class="err" id="p0se"></div>
  <button class="sbtn" id="p0ss">Save ✓</button><button class="cbtn" id="p0sc">Cancel</button>`;
  $("mask").classList.add("on");$("p0sc").onclick=closeSheet;
  $("p0ss").onclick=async()=>{const v=$("p0st").value;if(!/^\d{2}:\d{2}$/.test(v)){$("p0se").textContent="Time chuno";return}$("p0ss").disabled=true;
    try{const k=TODAY+"-"+slug,ref=db.doc("routes/"+k),sn=await ref.get();if(sn.exists)await ref.update({start:v});else await ref.set({exec:slug,date:TODAY,start:v,stops:[]});ROUTES[k]=Object.assign(ROUTES[k]||{exec:slug,date:TODAY,stops:[]},{start:v});closeSheet();toast("⏰ Start "+v+" set");render()}
    catch(e){$("p0ss").disabled=false;$("p0se").textContent="Save nahi hua"}}};

/* ---------- B7: Undo (10 sec) before an approval decision is saved + Revert today's decisions ---------- */
let UNDO=null;
function undoBar(text,run){if(UNDO){clearTimeout(UNDO.t);const prev=UNDO;UNDO=null;prev.run()}
  let el=document.getElementById("p0undo");if(!el){el=document.createElement("div");el.id="p0undo";document.body.appendChild(el)}
  let left=10;const paint=()=>{el.innerHTML=`<span>${esc(text)} · <b>${left}s</b></span><button id="p0ub">↩ Undo</button>`;el.classList.add("on");document.getElementById("p0ub").onclick=()=>{if(!UNDO)return;clearInterval(UNDO.i);clearTimeout(UNDO.t);UNDO=null;el.classList.remove("on");toast("↩ Undo – kuch save nahi hua")}};
  paint();const i=setInterval(()=>{left--;if(left>0&&UNDO)paint()},1000);
  UNDO={run,i,t:setTimeout(()=>{clearInterval(i);el.classList.remove("on");const u=UNDO;UNDO=null;u&&u.run()},10000)};UNDO.run=run}
P0.undoBar=undoBar;
addEventListener("pagehide",()=>{if(UNDO){clearTimeout(UNDO.t);clearInterval(UNDO.i);const u=UNDO;UNDO=null;u.run()}});
if(typeof decide==="function"){const _decide=decide;decide=function(key,k,v){undoBar(v==="ok"?"✅ Approve":"❌ Reject",()=>_decide(key,k,v))};P0._decide=_decide}
if(typeof pinDecide==="function"){const _pin=pinDecide;pinDecide=function(key,sid,v){undoBar(v==="ok"?"✅ Pin theek":"❌ Fake check-in",()=>_pin(key,sid,v))};P0._pin=_pin}

/* today's decisions with Revert */
P0.decisions=function(){const out=[];const t0=new Date(TODAY+"T00:00:00").getTime();
  for(const [key,t] of Object.entries(TRIPS||{}))for(const [sid,st] of Object.entries((t&&t.stops)||{})){const a=st&&st.arr;if(!a)continue;const at=a.pinOk||a.pinRej;if(at&&at>=t0){const o=stopById(sid);out.push({kind:"pin",key,sid,v:a.pinOk?"ok":"rej",at,who:(execBy(t.exec)||{}).name||t.exec,what:o?o.s.name:sid})}}
  const A=(typeof APPR!=="undefined"&&APPR)||{};for(const [key,x] of Object.entries(A))for(const k in (x||{})){if(/At$/.test(k))continue;const at=x[k+"At"];if(at&&at>=t0&&(x[k]==="ok"||x[k]==="rej")){const ex=key.split("-").slice(3).join("-");out.push({kind:"appr",key,k,v:x[k],at,who:(execBy(ex)||{}).name||ex,what:k})}}
  return out.sort((a,b)=>b.at-a.at)};
P0.revert=async function(d){try{if(d.kind==="pin"){const t=TRIPS[d.key];const a=t&&t.stops&&t.stops[d.sid]&&t.stops[d.sid].arr;if(!a)return;const na=Object.assign({},a);delete na.pinOk;delete na.pinRej;
      await db.doc("trips/"+d.key).update({stops:{[d.sid]:{arr:na}}});t.stops[d.sid].arr=na}
    else{await privUpd("appr/"+d.key,{[d.k]:null,[d.k+"At"]:null});try{await RDB.ref("trips/"+d.key+"/apprPub/"+d.k).remove()}catch(_){}}
    toast("↩ Revert ho gaya – phir se faisla karo");render()}catch(e){toast("Revert nahi hua – owner login chahiye")}};
const DEC_OPEN={v:false};
P0.decisionsHTML=function(){const D=P0.decisions();if(!D.length)return "";
  return `<div class="card anim" style="padding:12px 14px"><h3 data-dect style="cursor:pointer;margin:0">🗂 Aaj ke faisle <span class="badge" style="background:#64748b">${D.length}</span><span class="sub" style="float:right">${DEC_OPEN.v?"▲":"▼ Revert"}</span></h3>
  ${DEC_OPEN.v?D.map((d,i)=>`<div class="blrow"><div class="blm"><b>${d.v==="ok"?"✅":"❌"} ${esc(d.who)}</b> · ${esc(d.kind==="pin"?"Site check – "+d.what:"Attendance – "+({in:"IN",out:"OUT"}[d.what]||d.what))}<div class="sub">${fmt(toMin(d.at))}</div></div><div class="blb"><button class="mini" data-rev="${i}">↩ Revert</button></div></div>`).join(""):""}</div>`};
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-dect],[data-rev]");if(!t)return;ev.stopPropagation();
  if(t.hasAttribute("data-dect")){DEC_OPEN.v=!DEC_OPEN.v;render();return}
  const d=P0.decisions()[+t.dataset.rev];if(d&&confirm("Ye faisla wapas lein? Item phir se approval list me aa jayega."))P0.revert(d)},true);

/* ---------- owner home: Backlog + decisions + Done/Start buttons on team cards ---------- */
const _roP0=renderOwner;
renderOwner=function(){const r=_roP0.apply(this,arguments);try{if(!isOwner||view!=="owner")return r;const v=$("view");if(!v)return r;
    const k=v.querySelector(".kpis");const html=P0.backlogHTML()+P0.decisionsHTML();
    if(k&&html&&!v.querySelector(".blcard,[data-dect]"))k.insertAdjacentHTML("afterend",`<div class="p0wrap">${html}</div>`);
    v.querySelectorAll("[data-ex]").forEach(c=>{const sl=c.dataset.ex;if(isFactory(sl))return;
      const now=c.querySelector(".now");if(now&&!c.querySelector("[data-ost]")){const r0=ROUTES[TODAY+"-"+sl];now.insertAdjacentHTML("afterend",`<button class="mini" data-ost="${sl}" style="margin:4px 0">⏰ Start ${esc((r0&&r0.start)||CFG.defaultStart)}</button>`)}
      const ev=eventsOf(sl);todayList(sl).forEach(s=>{if(ev[s.id]&&ev[s.id].dep)return;
        c.querySelectorAll(`[data-rs="${CSS.escape(s.id)}"]`).forEach(b=>{if(b.previousElementSibling&&b.previousElementSibling.hasAttribute("data-odone"))return;b.insertAdjacentHTML("beforebegin",`<button class="mini" data-odone="${esc(s.id)}" title="Owner Done" style="background:#16a34a;color:#fff;border-color:#16a34a">✓</button>`)})})});
  }catch(e){console.warn("p0 owner",e)}return r};

/* styles */
(function(){const c=document.createElement("style");c.textContent=`.blcard{border:2px solid #fed7aa;background:linear-gradient(180deg,#fff7ed,#fff)}.blrow{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid #f1e7d6}.blrow:first-child{border-top:0}.blm{flex:1;min-width:0}.blb{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;max-width:56%}.blb .mini{min-height:36px;min-width:40px}
#p0undo{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));transform:translate(-50%,30px);opacity:0;pointer-events:none;z-index:9999;display:flex;gap:14px;align-items:center;background:#0f0f10;color:#fff;padding:12px 14px 12px 18px;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.35);font:600 14px Manrope,system-ui,sans-serif;transition:.25s;white-space:nowrap}
#p0undo.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}#p0undo button{background:#B8913A;color:#fff;border:0;border-radius:11px;padding:10px 14px;font:800 14px inherit;cursor:pointer;min-height:40px}`;document.head.appendChild(c)})();
})();

/* ===== Team master (owner, 16 Dec 2026): Abhishek + Neeraj · Rohit + Shivansh · Manoj + Bobby · Siddharth + Kuldeep =====
   Lekha me team ka naam lead ya saathi kisi ka bhi ho – OS me hamesha lead ke route pe jaata hai (Bobby, Kuldeep ka login nahi hai). */
(function(){
const PAIRS=[[/abhishek/i,/neeraj|niraj/i],[/rohit/i,/shivansh/i],[/manoj/i,/bobby/i],[/siddharth|sidharth/i,/kuldeep/i]];
const R=()=>((typeof CONF!=="undefined"&&CONF&&CONF.roster)||{});
function leadSlug(rx){const r=R();for(const sl in r){const e=r[sl]||{};if(e.helper||e.removed)continue;if(rx.test(String(e.name||""))||rx.test(sl))return sl}return ""}
P0.teamPairs=PAIRS;
P0.leadOf=function(name){const t=String(name||"");for(const [L,M] of PAIRS)if(L.test(t)||M.test(t)){const s=leadSlug(L);if(s)return s}return ""};
if(typeof lkSlugOfTeam==="function"){const _ls=lkSlugOfTeam;lkSlugOfTeam=function(name){return P0.leadOf(name)||_ls(name)}}
if(typeof lkTeamIdx==="function"){const _li=lkTeamIdx;lkTeamIdx=function(slug){const nm=String((R()[slug]||{}).name||slug);
  for(const [L,M] of PAIRS)if(L.test(nm)||L.test(slug)){const T=(typeof LKJ_CACHE!=="undefined"&&LKJ_CACHE.teams)||[];const i=T.findIndex(t=>L.test(String(t.name||"")));if(i>=0)return i;const j=T.findIndex(t=>M.test(String(t.name||"")));if(j>=0)return j}
  return _li(slug)}}
})();

/* ===== One-time data repair (owner dekhe, phir ek tap) – kuch delete nahi hota ===== */
(function(){
P0.repairs=function(){const out=[];const all=[];for(const r of Object.values(ROUTES))for(const s of (r.stops||[]))if(s)all.push({s,date:r.date,slug:r.exec});
  /* 1) "resched:" date (Invalid Date) */
  all.forEach(o=>{const m=String(o.s.movedTo||"").match(/^resched:(.*)$/);if(!m)return;const d=m[1];
    out.push({k:"rs",o,d,txt:`📅 ${o.s.name||""} (${o.s.mob||"-"}) – "Invalid Date". ${P0.okDate(d)?(d>=TODAY?`${(execBy(o.slug)||{}).name||o.slug} ke ${niceDay(d)} route me daalenge`:`date ${nice(d)} nikal gayi – Backlog me aayega`):"date nahi mili – Backlog me aayega"}`})});
  /* 2) same order ki 2+ active copies */
  const by={};all.forEach(o=>{const src=String(o.s.src||"");if(!/^(job|comp):/.test(src)||o.s.cancelled||o.s.movedTo||o.s.done)return;const e=(eventsOf(o.slug)||{})[o.s.id]||{};if(e.dep)return;(by[src]=by[src]||[]).push(o)});
  for(const src in by){const L=by[src];if(L.length<2)continue;const f=src.startsWith("job:")&&PRIV.jobs&&PRIV.jobs[src.slice(4)];
    const keep=L.find(o=>f&&o.s.id===f.stopId)||L.slice().sort((a,b)=>a.date<b.date?1:-1)[0];
    L.filter(o=>o!==keep).forEach(o=>out.push({k:"dup",o,keep,txt:`🔁 ${o.s.name||""} – ${(execBy(o.slug)||{}).name||o.slug} ${nice(o.date)} wali copy hategi, ${(execBy(keep.slug)||{}).name||keep.slug} ${nice(keep.date)} wali rahegi`}))}
  /* 3) test entries */
  all.forEach(o=>{if(/^test\s*claude/i.test(String(o.s.name||""))&&!o.s.cancelled&&!o.s.movedTo)out.push({k:"test",o,txt:`🧪 ${o.s.name} (${o.s.mob||"-"}) – test visit, cancel hogi`})});
  /* 4) lead jiska naam / number khali hai, par uski visit route pe hai */
  try{leadFill();LGH.forEach((v,id)=>{if(!v||!((PRIV.leads||{})[id]))return;out.push({k:"lead",o:{s:v.s,date:v.date,slug:v.slug},id,was:v.was,txt:`👤 ${v.s.name||""} (${v.s.mob||"-"}) – lead me naam ya number khali hai, ${nice(v.date)} ki visit se bharenge`})})}catch(e){console.warn("p0 lead",e)}
  return out};
P0.applyRepairs=async function(){const L=P0.repairs();let n=0;
  for(const x of L){const {s,date,slug}=x.o;try{
    if(x.k==="rs"){const d=x.d;if(P0.okDate(d)&&d>=TODAY){const src=String(s.src||"");if(src.startsWith("lead:"))await P0.routePatch(date,slug,s.id,{movedTo:d,movedWhy:"Customer ne nayi date di · lead dispatch me"});
        else{const tk=d+"-"+slug;const ex=((ROUTES[tk]||{}).stops||[]).find(y=>y&&!y.cancelled&&!y.movedTo&&P0.sameCust(y,s));
          if(!ex){const n2=Object.assign({},s,{id:d+"_"+uid6(),added:d===TODAY,resch:{from:date,reason:"Customer ne date badli"}});["movedTo","movedWhy","carry","ord","done"].forEach(k=>delete n2[k]);await addStop(slug,d,n2);await P0.linkJob(s,slug,d,n2.id)}
          await P0.routePatch(date,slug,s.id,{movedTo:d,movedWhy:"Customer ne date badli"})}}
      else await P0.routePatch(date,slug,s.id,{movedTo:null,movedWhy:null,fixNote:"Invalid date theek – backlog"})}
    else if(x.k==="dup")await P0.routePatch(date,slug,s.id,{movedTo:x.keep.date,movedWhy:"Merged (duplicate)"});
    else if(x.k==="lead"){const b=leadBase(x.id,s,{exec:slug,date});if(!b.mob)continue;await privUpd("leads/"+x.id,{...b,status:x.was.status||"visit",updated:Date.now()});LGH.delete(x.id)}
    else if(x.k==="test")await P0.routePatch(date,slug,s.id,{cancelled:true,cancel:{reason:"Test entry (Claude audit)",at:Date.now(),by:"Owner"}});
    n++}catch(e){console.warn("repair",e)}}
  try{await privUpd("audit/"+Date.now().toString(36),{what:"p0-repair",n,at:Date.now()})}catch(_){}
  return n};
P0.repairHTML=function(){const L=P0.repairs();if(!L.length)return "";
  return `<div class="card anim" style="border:2px solid #c7d2fe;background:linear-gradient(180deg,#eef2ff,#fff)"><h3 style="margin:0 0 6px">🧹 Purana data theek karo <span class="badge" style="background:#4f46e5">${L.length}</span></h3>
  <div class="sub" style="margin-bottom:6px">Ek baar ka kaam. Kuch delete nahi hoga – sirf nishaan lagega (merged / cancelled / sahi date) ya khali naam-number bharega.</div>
  ${L.map(x=>`<div class="sub" style="padding:5px 0;border-top:1px solid #e0e7ff;color:#1e1b4b">${esc(x.txt)}</div>`).join("")}
  <button class="obtn" data-p0fix style="width:100%;margin-top:8px;padding:12px">✓ Ye sab theek karo</button></div>`};
document.addEventListener("click",async ev=>{const t=ev.target.closest&&ev.target.closest("[data-p0fix]");if(!t)return;ev.stopPropagation();
  if(!confirm(`${P0.repairs().length} cheezein theek hongi. Kuch delete nahi hoga. Karein?`))return;t.disabled=true;const n=await P0.applyRepairs();toast(`✅ ${n} cheezein theek ho gayi`);render()},true);
const _ro=renderOwner;renderOwner=function(){const r=_ro.apply(this,arguments);try{if(!isOwner||view!=="owner")return r;const v=$("view");if(!v||v.querySelector("[data-p0fix]"))return r;const h=P0.repairHTML();if(!h)return r;
  const w=v.querySelector(".p0wrap");if(w)w.insertAdjacentHTML("afterbegin",h);else{const k=v.querySelector(".kpis");if(k)k.insertAdjacentHTML("afterend",`<div class="p0wrap">${h}</div>`)}}catch(e){console.warn("p0 repair",e)}return r};
})();

/* ===== Galti se OUT (16 Dec 2026 – Kamini: IN ke 16 sec baad OUT) =====
   IN ke baad usi jagah OUT button aata hai – log IN ka "next step" samajh ke OUT kar dete hain.
   Rule: IN ke 30 min tak OUT nahi hoga. Shift khatam hone se 2 ghante pehle tak OUT pe saaf confirm. */
(function(){
if(typeof openForm!=="function")return;
const MIN_GAP=30,EARLY=120;
const _of=openForm;
openForm=function(slug,type){try{if(type==="finish"&&!window.__outOk){const T=tripToday(slug)||{};if(T.start&&!T.finish){
      const mins=Math.floor((Date.now()-T.start.at)/60000);const so=shOut(slug),now=nowMin();
      if(mins<MIN_GAP){$("sheet").innerHTML=`<h2>✅ Aapka IN lag chuka hai</h2><div class="hint" style="font-size:15px;line-height:1.5">IN: <b>${fmt(toMin(T.start.at))}</b> · ${mins<1?"abhi":mins+" min"} pehle.<br>Ab kuch aur nahi dabana – aap on duty ho.<br><br><b>OUT shift khatam hone pe (${fmt(so)})</b> karna hai.</div>
          <button class="sbtn" id="p0okin">Theek hai</button><div class="sub" style="text-align:center;margin-top:10px">Jaldi jaana hai? Owner ko batao – wo app se theek kar denge.</div>`;
        $("mask").classList.add("on");$("p0okin").onclick=closeSheet;return}
      if(now<so-EARLY){$("sheet").innerHTML=`<h2>⚠️ Shift abhi khatam nahi hui</h2><div class="hint" style="font-size:15px;line-height:1.5">Shift ${fmt(so)} tak hai. Abhi OUT karoge to aaj ka din <b>${fmt(now)}</b> pe band ho jayega.</div>
          <button class="sbtn" id="p0nout">Nahi, duty chalu rakho</button><button class="cbtn" id="p0yout" style="margin-top:10px">Haan, aaj jaldi ja raha/rahi hoon – OUT karo</button>`;
        $("mask").classList.add("on");$("p0nout").onclick=closeSheet;$("p0yout").onclick=()=>{closeSheet();window.__outOk=1;try{_of(slug,type)}finally{window.__outOk=0}};return}}}}catch(e){console.warn("p0 out guard",e)}
  return _of.apply(this,arguments)};
})();
