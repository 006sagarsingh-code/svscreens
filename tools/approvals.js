/* ===== 🕐 APPROVAL: bol ke ki gayi entries pehle yahan rukti hain (Sagar, 15 Dec 2026) =====
   status "pending" = hisaab me nahi gini jaati (active() sirf "active" ginta hai). Raat ko Home → Approval: dekho, amount / date sudhaaro,
   ✓ Approve = hisaab me (status active) · ✕ Hatao = status "rejected" (record rehta hai, kuch delete nahi hota). */
function svPend(){return [...entries.values()].filter(e=>e.status==="pending").sort((a,b)=>String(a.createdAt||"").localeCompare(String(b.createdAt||"")))}
function svApprCard(){if(!canWrite)return "";const P=svPend();if(!P.length)return "";const tot=P.reduce((a,e)=>a+(e.amount||0),0);
  return `<button type="button" class="svapcard" data-svappr="1"><span class="i">🕐</span><span><b>Approval ke liye ${P.length} entry · ${fmt(tot)}</b><span class="sub">Bol ke ki gayi entries · dekh ke approve karo, tabhi hisaab me judengi</span></span><span>→</span></button>`}
function svApWhat(e){const t=(TYPES[e.type]||{pill:e.type}).pill;
  if(e.type==="expense")return [t,e.category,e.detail,e.site].filter(Boolean).join(" · ")+` · ${e.mode||""} · ${e.holder||""}`;
  if(e.type==="transfer")return `${t} · ${e.fromH||""} → ${e.toH||""}`;
  return [t,e.party,e.site&&e.site!==e.party?e.site:"",e.ref].filter(Boolean).join(" · ")+` · ${e.mode||""} · ${e.holder||""} ke paas`}
function openApprovals(){const body=()=>{const P=svPend();if(!P.length)return `<div class="empty"><b>Sab ho gaya ✓</b>Approval ke liye koi entry nahi bachi.</div>`;
    return `<p class="sub" style="margin-top:0">Har entry dekho. Amount ya date galat ho to yahin sudhaaro, phir ✓ Approve. Galat entry ✕ Hatao (record rehta hai, hisaab me nahi judta).</p>`+P.map(e=>`<div class="svaprow" data-apid="${e.id}">
      <div class="svaptop"><span class="pill p-${e.type}">${esc((TYPES[e.type]||{pill:e.type}).pill)}</span><span class="svapw">${esc(svApWhat(e))}</span></div>
      <div class="svapin"><label>₹<input data-apamt="${e.id}" inputmode="decimal" value="${(e.amount||0)/100}"></label><label>Date<input type="date" data-apdate="${e.id}" value="${esc(e.date||"")}"></label></div>
      ${e.note?`<div class="sub">${esc(e.note)}</div>`:""}
      <div class="row"><button type="button" class="btn sm" data-apok="${e.id}">✓ Approve</button><button type="button" class="btn sm ghost dangertxt" data-apno="${e.id}">✕ Hatao</button></div></div>`).join("")};
  openSheet({title:"🕐 Approval",body:body(),foot:`<button class="btn ghost" type="button" data-close>Baad me</button><button class="btn" type="button" id="apAll">✓ Sab approve karo (${svPend().length})</button>`,
    onMount(r){const sb=r.querySelector("#sbody")||r;const redraw=()=>{const b=r.querySelector("#sbody");if(b)b.innerHTML=body();const a=r.querySelector("#apAll");if(a){const n=svPend().length;a.textContent=`✓ Sab approve karo (${n})`;a.disabled=!n}};
      const act=async(ids,ok,btn)=>{if(btn)btn.disabled=true;let n=0;try{for(const id of ids){const e=entries.get(id);if(!e||e.status!=="pending")continue;const u=ok?{status:"active",approvedAt:new Date().toISOString(),approvedBy:myId||""}:{status:"rejected",rejectedAt:new Date().toISOString()};
          if(ok){const ai=r.querySelector(`[data-apamt="${id}"]`),di=r.querySelector(`[data-apdate="${id}"]`);const a=ai?toPaise(ai.value):e.amount;if(!(a>0)){toast("Amount sahi daalo",true);if(btn)btn.disabled=false;return}if(a!==e.amount)u.amount=a;const dt=di&&/^\d{4}-\d{2}-\d{2}$/.test(di.value)?di.value:e.date;if(dt!==e.date){u.date=dt;u.month=dt.slice(0,7)}}
          await db.collection("entries").doc(id).update(u);entries.set(id,{...e,...u});if(u.month)ensureMonth(u.month);n++}
        toast(ok?`✓ ${n} entry hisaab me jud gayi`:`${n} entry hata di (hisaab me nahi judi)`);redraw();renderMain()}catch(_){if(btn)btn.disabled=false;toast("Save nahi hua. Net check karke dobara dabao.",true)}};
      r.addEventListener("click",e=>{const ok=e.target.closest("[data-apok]"),no=e.target.closest("[data-apno]");if(ok)act([ok.dataset.apok],true,ok);else if(no)act([no.dataset.apno],false,no)});
      const all=r.querySelector("#apAll");if(all)all.onclick=()=>act(svPend().map(e=>e.id),true,all)}})}
document.addEventListener("click",e=>{if(e.target.closest("[data-svappr]"))openApprovals();if(e.target.closest("[data-bulk]"))window.__svQ=false},true);
