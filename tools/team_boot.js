/* ================= TEAM BOOT (team.html only – built by tools/build_team.py) ================= */
/* The team page runs the original Lekha code (same warranty certificate + same quotation PDF),
   but only on the team mirror "lkt/". No ledger, khata, cash, salary or reports are ever loaded. */
const TM={u:null,prof:null,slug:"",kind:"",name:"",phone:"",tab:"",q:{},qEdit:null,pref:null,ready:{jobs:false,rc:false},search:"",rdb:firebase.database()};
const TM_BANDS=[...RC_BANDS,["CRYSTAL FOLDING DOOR  -  JINDAL ALUMINIUM SECTIONS",650],["FROSTED PANEL DOOR  -  JINDAL ALUMINIUM SECTIONS",650],["SECURITY MESH + CRYSTAL FOLDING DOOR",1000],["HONEYCOMB CELLULAR FABRIC (PRINTED)  -  JINDAL ALUMINIUM SECTIONS",400]];
const TM_UNITS=[["cm","cm",1],["in","inch",2.54],["ft","feet",30.48],["mm","mm",0.1]];
function renderNav(){}
function jobMoney(j){const m=j._m||{};return {value:0,gross:0,kata:0,adv:0,later:0,got:m.got||0,refund:0,forfeit:0,due:m.due||0,held:0}}
function renderMain(){tmRender()}
function setSync(){}
function tmDec(v){if(v&&typeof v.j==="string"){try{return JSON.parse(v.j)}catch(_){return null}}return v||null}
function tmCanWc(){return TM.kind==="install"||TM.kind==="owner"}
function tmCanQ(){return TM.kind==="sales"||TM.kind==="owner"}
function tmCm(v,u){const f=(TM_UNITS.find(x=>x[0]===u)||TM_UNITS[0])[2];const n=Number(String(v).replace(/,/g,"."));return n>0?Math.round(n*f*100)/100:0}
/* ---------- data (mirror only) ---------- */
db={collection:c=>({doc:id=>({update:async u=>{if(c!=="jobs"||Object.keys(u).some(k=>k!=="wc"))throw Object.assign(new Error("not allowed"),{code:"PERMISSION_DENIED"});
      const wc={...(u.wc||{}),by:TM.slug,byName:TM.name,byAt:new Date().toISOString()};await TM.rdb.ref("lkt/wc/"+id).set({j:JSON.stringify(wc),t:Date.now()});const j=jobs.get(id);if(j)jobs.set(id,{...j,wc})},
    set:async()=>{throw Object.assign(new Error("not allowed"),{code:"PERMISSION_DENIED"})},get:async()=>({exists:false,data:()=>undefined})})}),
  doc:()=>({set:async()=>{throw Object.assign(new Error("not allowed"),{code:"PERMISSION_DENIED"})},get:async()=>({exists:false,data:()=>undefined}),update:async()=>{throw Object.assign(new Error("not allowed"),{code:"PERMISSION_DENIED"})}})};
function tmSubscribe(){let rawJ={},rawWc={};const merge=()=>{jobs.clear();for(const id in rawJ){const j=tmDec(rawJ[id]);if(!j)continue;const w=rawWc[id]?tmDec(rawWc[id]):null;jobs.set(id,{...j,id,...(w?{wc:w}:{})})}jobsChanged();jobsReady=true;TM.ready.jobs=true;tmRender()};
  const err=e=>{TM.err=(e&&e.code)||"error";tmRender()};
  if(tmCanWc()){TM.rdb.ref("lkt/jobs").on("value",s=>{rawJ=s.val()||{};merge()},err);TM.rdb.ref("lkt/wc").on("value",s=>{rawWc=s.val()||{};merge()},()=>{});
    TM.rdb.ref("lkt/receipts").on("value",s=>{rcRecs.clear();const v=s.val()||{};for(const id in v){const r=tmDec(v[id]);if(r)rcRecs.set(id,{...r,id})}TM.ready.rc=true;tmRender()},()=>{});
    TM.rdb.ref("lkt/config/warranty").on("value",s=>{const w=tmDec(s.val());if(w)wcCfg={...wcCfg,...w}},()=>{})}
  if(tmCanQ()){const ref=TM.kind==="owner"?TM.rdb.ref("lkt/qreq"):TM.rdb.ref("lkt/qreq/"+TM.u.uid);
    ref.on("value",s=>{const v=s.val()||{};TM.q={};if(TM.kind==="owner"){for(const uid in v)for(const id in v[uid])TM.q[id]={...v[uid][id],uid}}else for(const id in v)TM.q[id]={...v[id],uid:TM.u.uid};TM.ready.q=true;if(!sheetOpen&&!TM.qEdit)tmRender()},err)}}
/* ---------- shell ---------- */
function tmHead(){const tabs=[];if(tmCanWc())tabs.push(["wc","🛡 Warranty"]);if(tmCanQ())tabs.push(["q","🧮 Quotations"]);
  return `<div class="tmhd"><a class="tmback" href="../">‹ App</a><div><b>${esc(TM.name||"SV Screens")}</b><span>${TM.kind==="install"?"Installation team":TM.kind==="sales"?"Sales & measurement":"Owner"}</span></div></div>
  ${tabs.length>1?`<div class="tmtabs">${tabs.map(([k,l])=>`<button type="button" data-tmtab="${k}" aria-pressed="${TM.tab===k}">${l}</button>`).join("")}</div>`:""}`}
function tmRender(){if(!TM.u)return;if(TM.qEdit)return tmQForm();let h=tmHead();
  if(TM.err&&/PERMISSION/i.test(TM.err))h+=`<div class="warnbox">Access is not switched on for your account yet. Ask the owner to approve you in the app (More → Team access).</div>`;
  if(TM.tab==="wc")h+=tmWcList();else if(TM.tab==="q")h+=tmQList();else h+=`<div class="card"><p>Nothing to show for your team here.</p></div>`;
  main.innerHTML=h}
/* ---------- warranty ---------- */
const tmPh=p=>String(p||"").replace(/\D/g,"").slice(-10);
function tmMine(j){const me=key(TM.name).replace(/^team\s+/,"");const tn=key(j._tn||"").replace(/^team\s+/,"");return !!(me&&tn&&(tn.includes(me)||me.includes(tn)))||(j.installers||[]).some(n=>key(n).includes(me.split(" ")[0]||"#"))}
function tmWcCard(j){const st=j.wc&&j.wc.joinedTo?`<span class="tmpill">In card of ${esc((jobs.get(j.wc.joinedTo)||{}).bill||"")}</span>`:j.wc&&j.wc.no?`<span class="tmpill ok">✓ Certificate ${esc(j.wc.no)}${j.wc.sent?" · sent":""}</span>`:`<span class="tmpill no">Certificate not made</span>`;
  const dt=j.status==="done"?"Installed "+dLabel(j.doneAt||""):"Installation "+dLabel(j.dueDate||"");
  return `<div class="tmcard"><div class="tmrow"><div><b>${esc(j.customer)}</b><div class="sub">${esc(j.bill||"")} · ${esc(dt)}${j._tn?" · "+esc(j._tn):""}</div></div>${st}</div>
   <div class="sub" style="margin:6px 0">📍 ${esc(String(j.address||"").slice(0,120))}<br>🧾 ${esc(j.product||j.details||"")}${j._m&&j._m.due>0?` · <b class="neg">Balance ${fmt(j._m.due)} to collect</b>`:""}</div>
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
function tmQBlank(p){p=p||{};return {type:"quote",no:"",date:today(),customer:String(p.name||"").toUpperCase(),phone:p.mob||"",addr:String(p.addr||"").toUpperCase(),mBy:String(TM.name).toUpperCase(),mDate:today(),iDate:"",notes:"",
  band:TM_BANDS[1][0],rows:[],inst:"FREE",trans:"FREE",disc:"",recv:"",modes:[],ref:"",payDate:"",rem1:"",rem2:"",term:"",exec:String(TM.name).toUpperCase(),execPhone:TM.phone||"",stamp:true,jobId:"",visit:"",vMode:"Cash",_unit:LS.get("tmUnit","in"),_stop:p.stop||""}}
function tmQState(q){return q.status==="approved"?`<span class="tmpill ok">✓ Approved · ${esc(q.no||"")}</span>`:q.status==="rejected"?`<span class="tmpill no">Rejected</span>`:`<span class="tmpill wait">⏳ Waiting for owner</span>`}
function tmQList(){const L=Object.entries(TM.q).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
  let h=`<button type="button" class="btn tmnew" data-tmqnew="1">＋ New quotation</button><div class="tminfo">You make the quotation · owner checks and approves it · the quotation number and PDF come after approval.</div>`;
  if(!TM.ready.q)return h+`<div class="sub">Loading…</div>`;
  if(!L.length)return h+`<div class="card"><div class="sub">No quotations yet.</div></div>`;
  return h+L.map(([id,q])=>{let C={grand:0,area:0};try{C=rcCalc(q.status==="approved"&&q.fin?JSON.parse(q.fin):q.d)}catch(_){}
    return `<div class="tmcard"><div class="tmrow"><div><b>${esc(q.d.customer)}</b><div class="sub">${esc(fmtPhone(q.d.phone))} · ${esc(dLabel(q.d.date))}${TM.kind==="owner"?" · "+esc(q.byName||""):""}</div></div>${tmQState(q)}</div>
     <div class="sub" style="margin:6px 0">${esc(String(q.d.band||"").split("  -")[0])} · ${C.area.toFixed(2)} sq.ft · <b>${fmt(C.grand)}</b>${q.status==="rejected"&&q.why?`<br><b class="neg">Reason: ${esc(q.why)}</b>`:""}</div>
     <div class="row" style="gap:8px;flex-wrap:wrap">${q.status==="approved"?`<button type="button" class="btn sm" data-tmqpdf="${id}">⬇ PDF / Share</button><button type="button" class="btn sm ghost" data-tmqwa="${id}">💬 WhatsApp</button>`:`<button type="button" class="btn sm ghost" data-tmqed="${id}">${q.status==="rejected"?"✎ Fix & send again":"✎ Edit"}</button>${q.status==="pending"?`<button type="button" class="btn sm ghost" data-tmqdel="${id}">Withdraw</button>`:""}`}</div></div>`}).join("")}
function tmQForm(){const E=TM.qEdit,d=E.d;const C=rcCalc(d);const worth=rcInstWorth(d);const items=RC_ITEMS.filter(x=>x[2]);const u=d._unit;
  const rowH=(r,i)=>{const c=rcRowCalc(r);return `<div class="tmpc"><div class="tmrow"><b>Piece ${i+1}</b><button type="button" class="xbtn" data-tmqx="${i}" aria-label="Remove">✕</button></div>
    <select data-tmr="${i}|d">${items.map(x=>`<option ${x[0]===r.d?"selected":""}>${esc(x[0])}</option>`).join("")}</select>
    <div class="tmg2"><input data-tmr="${i}|loc" value="${esc(r.loc)}" placeholder="Location (e.g. Balcony)"><select data-tmr="${i}|col">${RC_COLS.map(x=>`<option ${x===r.col?"selected":""}>${x}</option>`).join("")}</select></div>
    <div class="tmg3"><label>Width (${u})<input data-tmr="${i}|uw" inputmode="decimal" value="${esc(r._uw||"")}"></label><label>Height (${u})<input data-tmr="${i}|uh" inputmode="decimal" value="${esc(r._uh||"")}"></label><label>Rate ₹/sq.ft<input data-tmr="${i}|r" inputmode="decimal" value="${esc(r.r)}"></label></div>
    <div class="tmcalc" id="tmc${i}">${c.w>0&&c.h>0?`${c.w} × ${c.h} cm → slab ${rcSlab(c.w)}" × ${rcSlab(c.h)}" = <b>${c.area.toFixed(2)} sq.ft</b> · ${fmt(c.amt)}`:"Enter width and height"}</div></div>`};
  main.innerHTML=`<div class="tmhd"><button type="button" class="tmback" data-tmqcancel="1">‹ Back</button><div><b>${E.id?"Edit quotation":"New quotation"}</b><span>Saved for owner approval</span></div></div>
  <div class="card tmform">${fld("Customer name",`<input data-tmq="customer" value="${esc(d.customer)}" autocomplete="off">`,"full")}${fld("Mobile",`<input data-tmq="phone" inputmode="tel" value="${esc(d.phone)}">`,"full")}${fld("Site address",`<textarea data-tmq="addr" rows="2">${esc(d.addr)}</textarea>`,"full")}
   ${fld("Product / series",`<select data-tmq="band">${TM_BANDS.map(b=>`<option value="${esc(b[0])}" ${b[0]===d.band?"selected":""}>${esc(b[0].split("  -")[0])} · ₹${b[1]}</option>`).join("")}</select>`,"full")}
   ${fld("I measured in",`<div class="chips">${TM_UNITS.map(x=>`<button type="button" class="chip" data-tmunit="${x[0]}" aria-pressed="${u===x[0]}">${x[1]}</button>`).join("")}</div>`,"full","Sizes go into the quotation in CM automatically.")}</div>
  ${d.rows.map(rowH).join("")}<button type="button" class="btn ghost" style="width:100%;margin-bottom:12px" data-tmqadd="1">＋ Add piece</button>
  <div class="card tmform">${fld("Installation",`<div class="chips"><button type="button" class="chip" data-tminst="free" aria-pressed="${d.inst==="FREE"}">FREE${worth?` (worth ${fmt(worth)})`:""}</button><button type="button" class="chip" data-tminst="chg" aria-pressed="${d.inst!=="FREE"}">Charge ${fmt(worth)}</button></div>`,"full","Rule: mesh/honeycomb ₹500 up to 2 pcs, ₹200 per pc for 3+ · security/crystal ₹1,000 single, ₹500 per pc for 2+")}
   <div class="fgrid">${fld("Visit charge paid (₹)",`<input data-tmq="visit" inputmode="numeric" value="${esc(d.visit)}" placeholder="0">`)}${fld("Advance received (₹)",`<input data-tmq="recv" inputmode="numeric" value="${esc(d.recv)}" placeholder="0">`)}
   ${fld("Paid by",`<div class="chips">${["Cash","UPI"].map(m=>`<button type="button" class="chip" data-tmmode="${m}" aria-pressed="${(d.vMode||"Cash")===m}">${m}</button>`).join("")}</div>`,"full")}</div>
   ${fld("Note for owner (optional)",`<input data-tmq="_note" value="${esc(d._note||"")}" placeholder="e.g. customer wants Saturday installation">`,"full")}</div>
  <div class="card tmsum" id="tmsum">${tmSumH(C)}</div>
  <button type="button" class="btn tmsave" data-tmqsave="1">Send to owner for approval</button>`;
}
function tmSumH(C){return `<div class="tmrow"><span>Chargeable area</span><b>${C.area.toFixed(2)} sq.ft · ${C.units} pcs</b></div><div class="tmrow"><span>Goods</span><b>${fmt(C.goods)}</b></div><div class="tmrow"><span>Installation</span><b>${C.inst?fmt(C.inst):"FREE"}</b></div>${C.visit?`<div class="tmrow"><span>Visit charge paid (–)</span><b>${fmt(C.visit)}</b></div>`:""}<div class="tmrow tmtot"><span>Total (excl. GST)</span><b>${fmt(C.grand)}</b></div>${C.recv?`<div class="tmrow"><span>Advance received</span><b>${fmt(C.recv)}</b></div>`:""}`}
function tmQRow(d){const band=TM_BANDS.find(b=>b[0]===d.band)||TM_BANDS[0];const last=d.rows[d.rows.length-1];const it=/SECURITY|CRYSTAL/.test(band[0])?(/\+/.test(band[0])?"SECURITY MESH + CRYSTAL FOLDING DOOR":/CRYSTAL/.test(band[0])?"CRYSTAL FOLDING DOOR":"SECURITY METAL MESH DOOR"):/HONEYCOMB/.test(band[0])?"HONEYCOMB PARTITION DOOR":/DUET/.test(band[0])?"DUET SYSTEM DOOR":"PLEATED MESH DOOR  -  SINGLE DOOR";
  return {d:last?last.d:it,loc:"",col:last?last.col:"WHITE / BLACK",w:"",h:"",q:"1",r:String(band[1]),_uw:"",_uh:""}}
function tmQOpen(id,pref){if(id){const q=TM.q[id];TM.qEdit={id,uid:q.uid,d:JSON.parse(JSON.stringify(q.d))}}else{const d=tmQBlank(pref);d.rows=[tmQRow(d)];TM.qEdit={id:"",d}}
  TM.qEdit.d.rows.forEach(r=>{if(r._uw==null){r._uw=r.w;r._uh=r.h}});tmQForm();window.scrollTo(0,0)}
function tmQRecalc(){const d=TM.qEdit.d;d.rows.forEach((r,i)=>{r.w=String(tmCm(r._uw,d._unit)||"");r.h=String(tmCm(r._uh,d._unit)||"");r.min=rcMin(r.d);const el=document.getElementById("tmc"+i);if(el){const c=rcRowCalc(r);el.innerHTML=c.w>0&&c.h>0?`${c.w} × ${c.h} cm → slab ${rcSlab(c.w)}" × ${rcSlab(c.h)}" = <b>${c.area.toFixed(2)} sq.ft</b> · ${fmt(c.amt)}`:"Enter width and height"}});
  if(d.inst!=="FREE")d.inst=String(rcInstWorth(d)/100);const s=document.getElementById("tmsum");if(s)s.innerHTML=tmSumH(rcCalc(d))}
async function tmQSave(btn){const E=TM.qEdit,d=E.d;tmQRecalc();
  if(String(d.customer).trim().length<2)return toast("Enter customer name",true);if(tmPh(d.phone).length<10)return toast("Enter 10-digit mobile",true);
  const C=rcCalc(d);if(!C.rows.length)return toast("Add at least one piece",true);if(C.rows.length>14)return toast("Max 14 pieces in one quotation",true);
  for(const [i,r] of C.rows.entries()){if(!(r.w>0&&r.h>0))return toast(`Piece ${i+1}: enter width and height`,true);if(!(r.rateP>0))return toast(`Piece ${i+1}: enter rate`,true)}
  if(C.recv>C.grand)return toast("Advance is more than the total",true);
  d.phone=fmtPhone(d.phone);d.customer=String(d.customer).toUpperCase().trim();d.addr=String(d.addr).toUpperCase().trim();d.modes=Number(d.recv)>0?[d.vMode||"Cash"]:[];if(d._note)d.notes="";LS.set("tmUnit",d._unit);
  const clean=JSON.parse(JSON.stringify(d));clean.rows=clean.rows.map(r=>{const o={...r};delete o._uw;delete o._uh;delete o.min;return o});
  btn.disabled=true;btn.textContent="Sending…";
  try{const uid=E.uid||TM.u.uid;const ref=E.id?TM.rdb.ref(`lkt/qreq/${uid}/${E.id}`):TM.rdb.ref(`lkt/qreq/${uid}`).push();
    await ref.set({status:"pending",d:clean,raw:JSON.stringify(d.rows.map(r=>({w:r._uw,h:r._uh}))),unit:d._unit,by:TM.slug,byName:TM.name,uid,at:Date.now(),stop:d._stop||"",note:d._note||""});
    TM.qEdit=null;try{sessionStorage.removeItem("svs-tpref")}catch(_){}toast("✓ Sent to owner for approval");tmRender();window.scrollTo(0,0)}
  catch(e){btn.disabled=false;btn.textContent="Send to owner for approval";toast("Could not save: "+(e&&e.code||e),true)}}
async function tmQPdf(id,btn){const q=TM.q[id];if(!q||!q.fin)return;const d=JSON.parse(q.fin);const t=btn.textContent;btn.disabled=true;btn.textContent="Making PDF…";
  try{const bytes=await rcPdf(d);const D=await window.claude.use("downloads");await D.save({filename:`SV_Screens_Quotation_${String(q.no||"").replace(/[^A-Za-z0-9]+/g,"-")}_${String(d.customer).replace(/[^A-Za-z0-9]+/g,"_")}.pdf`,data:new Blob([bytes],{type:"application/pdf"})});toast("PDF ready ✓")}
  catch(e){if(!(e&&e.name==="AbortError"))toast("PDF error: "+(e&&e.message||e),true)}finally{btn.disabled=false;btn.textContent=t}}
function tmQWa(id){const q=TM.q[id];if(!q||!q.fin)return;const d=JSON.parse(q.fin);const C=rcCalc(d);const nm=String(d.customer).replace(/\b\w+/g,w=>w[0]+w.slice(1).toLowerCase());
  const txt=`Hello ${nm}, your SV Screens quotation is ready.\nQuotation no: ${q.no}\nTotal: ${fmt(C.grand)} · valid till ${rcDate(addDay(d.date,30))}\nPDF attached – reply here to book your installation slot.`;
  window.open(`https://wa.me/${waNum(d.phone)}?text=${encodeURIComponent(txt)}`,"_blank")}
/* ---------- events ---------- */
main.addEventListener("click",async e=>{const g=s=>e.target.closest(s);let b;
  if(b=g("[data-tmtab]")){TM.tab=b.dataset.tmtab;tmRender();return}
  if(b=g("[data-tmwc]")){openWarranty(b.dataset.tmwc);return}
  if(b=g("[data-tmqnew]")){tmQOpen("",null);return}
  if(b=g("[data-tmqed]")){tmQOpen(b.dataset.tmqed);return}
  if(b=g("[data-tmqdel]")){const q=TM.q[b.dataset.tmqdel];if(!q||q.status!=="pending")return;if(b.dataset.arm!=="1"){b.dataset.arm="1";b.textContent="Tap again to withdraw";return}try{await TM.rdb.ref(`lkt/qreq/${q.uid}/${b.dataset.tmqdel}`).remove();toast("Withdrawn")}catch(er){toast("Could not withdraw: "+(er&&er.code||er),true)}return}
  if(b=g("[data-tmqpdf]")){tmQPdf(b.dataset.tmqpdf,b);return}
  if(b=g("[data-tmqwa]")){tmQWa(b.dataset.tmqwa);return}
  if(!TM.qEdit)return;const d=TM.qEdit.d;
  if(g("[data-tmqcancel]")){TM.qEdit=null;tmRender();return}
  if(g("[data-tmqadd]")){d.rows.push(tmQRow(d));tmQForm();return}
  if(b=g("[data-tmqx]")){d.rows.splice(+b.dataset.tmqx,1);tmQForm();return}
  if(b=g("[data-tmunit]")){d._unit=b.dataset.tmunit;tmQForm();tmQRecalc();return}
  if(b=g("[data-tminst]")){d.inst=b.dataset.tminst==="free"?"FREE":String(rcInstWorth(d)/100);tmQForm();return}
  if(b=g("[data-tmmode]")){d.vMode=b.dataset.tmmode;tmQForm();return}
  if(b=g("[data-tmqsave]")){tmQSave(b);return}});
main.addEventListener("input",e=>{const t=e.target;if(t.dataset.tmsearch!=null){TM.search=t.value;const p=t.selectionStart;tmRender();const n=main.querySelector("[data-tmsearch]");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(_){}}return}
  if(!TM.qEdit)return;const d=TM.qEdit.d;
  if(t.dataset.tmq){d[t.dataset.tmq]=t.value;if(t.dataset.tmq==="visit"||t.dataset.tmq==="recv")tmQRecalc();return}
  if(t.dataset.tmr){const [i,f]=t.dataset.tmr.split("|");const r=d.rows[+i];if(!r)return;if(f==="uw")r._uw=t.value;else if(f==="uh")r._uh=t.value;else r[f]=t.value;tmQRecalc()}});
main.addEventListener("change",e=>{const t=e.target;if(!TM.qEdit)return;const d=TM.qEdit.d;
  if(t.dataset.tmq==="band"){d.band=t.value;const br=TM_BANDS.find(b=>b[0]===t.value);if(br)d.rows.forEach(r=>r.r=String(br[1]));tmQForm();tmQRecalc();return}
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
  if(TM.kind==="factory"){main.innerHTML=`<div class="card"><h3>Not available</h3><p class="sub">Warranty and quotation tools are for the installation and sales teams.</p><a class="btn" href="../">Back to app</a></div>`;return}
  try{TM.pref=JSON.parse(sessionStorage.getItem("svs-tpref")||"null")}catch(_){}
  const want=(location.hash.match(/#(wc|q)/)||[])[1]||(TM.pref&&TM.pref.mode);TM.tab=want==="q"&&tmCanQ()?"q":want==="wc"&&tmCanWc()?"wc":tmCanWc()?"wc":"q";
  tmSubscribe();tmRender();
  if(TM.pref&&TM.pref.mode==="q"&&tmCanQ()){tmQOpen("",TM.pref)}
  if(TM.pref&&TM.pref.mode==="wc"&&tmCanWc()){const tryOpen=()=>{if(!TM.ready.jobs||!TM.ready.rc)return setTimeout(tryOpen,300);const m=[...jobs.values()].filter(j=>tmPh(j.phone)&&tmPh(j.phone)===tmPh(TM.pref.mob));if(m.length===1){TM.prefDone=true;openWarranty(m[0].id)}else{TM.search=m.length?tmPh(TM.pref.mob):"";tmRender()}try{sessionStorage.removeItem("svs-tpref")}catch(_){}};tryOpen()}
})();
