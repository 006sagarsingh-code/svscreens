/* ===== SV SCREENS · customer details + address auto-fill (India Post) · shared by owner Lekha and team quotation =====
   Fields on the record: title, customer, phone, waSame, wa, hno, street, area, city, state, pin  →  d.addr is composed from them (old screens keep working). */
const SV_TITLES=["MR.","MRS.","MS.","DR.","M/S"];
const SV_LOCS=["MAIN ENTRANCE","BALCONY","KITCHEN","BEDROOM 1","BEDROOM 2","BEDROOM 3","LIVING ROOM","TERRACE DOOR","BATHROOM WINDOW","WINDOW","SIDE OPENING"];
const SV_UNITS=[["PCS","PCS"],["RFT","RFT (running feet)"],["MTR","MTR"],["SET","SET"]];
const SV_NCR=[["MADANPUR KHADAR","NEW DELHI","DELHI","110076"],["SARITA VIHAR","NEW DELHI","DELHI","110076"],["JASOLA","NEW DELHI","DELHI","110025"],["GHITORNI","NEW DELHI","DELHI","110030"],["CHHATARPUR","NEW DELHI","DELHI","110074"],["SAKET","NEW DELHI","DELHI","110017"],["MEHRAULI","NEW DELHI","DELHI","110030"],["VASANT KUNJ","NEW DELHI","DELHI","110070"],["DWARKA","NEW DELHI","DELHI","110075"],["JANAKPURI","NEW DELHI","DELHI","110058"],["VIKASPURI","NEW DELHI","DELHI","110018"],["ROHINI","NEW DELHI","DELHI","110085"],["PITAMPURA","NEW DELHI","DELHI","110034"],["ASHOK VIHAR","NEW DELHI","DELHI","110052"],["MAYUR VIHAR","NEW DELHI","DELHI","110091"],["LAJPAT NAGAR","NEW DELHI","DELHI","110024"],["GREATER KAILASH","NEW DELHI","DELHI","110048"],["KALKAJI","NEW DELHI","DELHI","110019"],["TAGORE GARDEN","NEW DELHI","DELHI","110027"],["RAJOURI GARDEN","NEW DELHI","DELHI","110027"],["DLF PHASE 1","GURUGRAM","HARYANA","122002"],["DLF PHASE 4","GURUGRAM","HARYANA","122009"],["SOHNA ROAD","GURUGRAM","HARYANA","122018"],["SECTOR 56 GURUGRAM","GURUGRAM","HARYANA","122011"],["GOLF COURSE ROAD","GURUGRAM","HARYANA","122002"],["SECTOR 62 NOIDA","GAUTAM BUDDHA NAGAR","UTTAR PRADESH","201309"],["SECTOR 18 NOIDA","GAUTAM BUDDHA NAGAR","UTTAR PRADESH","201301"],["INDIRAPURAM","GHAZIABAD","UTTAR PRADESH","201014"],["FARIDABAD SECTOR 15","FARIDABAD","HARYANA","121007"],["AYA NAGAR","NEW DELHI","DELHI","110047"]];
function svPh10(v){let s=String(v||"").replace(/\D/g,"");if(s.length===12&&s.startsWith("91"))s=s.slice(2);if(s.length===11&&s.startsWith("0"))s=s.slice(1);return s}
function svPhFmt(v){const s=svPh10(v);return s.length===10?`+91 ${s.slice(0,5)} ${s.slice(5)}`:String(v||"")}
function svAddrCompose(d){const l1=[d.hno,d.street,d.area].map(x=>String(x||"").trim()).filter(Boolean).join(", ");const l2=[d.city,d.state].map(x=>String(x||"").trim()).filter(Boolean).join(", ")+(d.pin?" - "+String(d.pin).trim():"");return [l1,l2].filter(Boolean).join(", ").toUpperCase()}
function svHasStruct(d){return ["hno","street","area","city","state","pin"].some(k=>String(d[k]||"").trim())}
/* a written address → the form's own boxes. What is not certain stays where it was written, nothing is dropped. */
const SV_CITY=[[/^(NEW DELHI|DELHI|(SOUTH|NORTH|EAST|WEST|CENTRAL|SOUTH WEST|NORTH WEST|SOUTH EAST|NORTH EAST) DELHI)$/,"NEW DELHI","DELHI"],[/^(GURUGRAM|GURGAON)$/,"GURUGRAM","HARYANA"],[/^FARIDABAD$/,"FARIDABAD","HARYANA"],[/^SONIPAT$/,"SONIPAT","HARYANA"],[/^BAHADURGARH$/,"BAHADURGARH","HARYANA"],[/^NOIDA$/,"NOIDA","UTTAR PRADESH"],[/^GREATER NOIDA$/,"GREATER NOIDA","UTTAR PRADESH"],[/^GHAZIABAD$/,"GHAZIABAD","UTTAR PRADESH"],[/^JHANSI$/,"JHANSI","UTTAR PRADESH"]];
function svAddrSplit(a){const o={hno:"",street:"",area:"",city:"",state:"",pin:""};let t=String(a||"").replace(/[\r\n]+/g,", ").replace(/\s+/g," ").trim().toUpperCase();if(!t)return o;
  const p=t.match(/(?:^|[^\d])([1-9]\d{5})(?!\d)/);if(p){o.pin=p[1];t=t.replace(p[1],"").replace(/\bPIN(?: ?CODE)?\b[ :.-]*/,"")}
  const L=t.split(/\s*,\s*/).map(x=>x.replace(/^[\s\-–.]+|[\s\-–.]+$/g,"")).filter(Boolean);const last=()=>L[L.length-1]||"";
  if(/^(INDIA|NCR|DELHI NCR)$/.test(last())&&L.length>1)L.pop();
  if(/^(DELHI|HARYANA|UTTAR PRADESH|U\.?P|PUNJAB|RAJASTHAN|MADHYA PRADESH)$/.test(last())&&L.length>1&&(last()!=="DELHI"||SV_CITY.some(c=>c[0].test(L[L.length-2])))){o.state=last().replace(/^U\.?P$/,"UTTAR PRADESH");L.pop()}
  if(L.length>1){const c=SV_CITY.find(c=>c[0].test(last()));if(c){o.city=c[1];o.state=o.state||c[2];L.pop()}}
  if(L.length)o.area=L.pop();if(L.length)o.hno=L.shift();o.street=L.join(", ");return o}
function svNameSplit(n){const m=String(n||"").trim().match(/^(MRS|MR|MS|DR|M\/S)\b\.?\s*(.+)$/i);return m?{title:m[1].toUpperCase()==="M/S"?"M/S":m[1].toUpperCase()+".",customer:m[2].toUpperCase().trim()}:{title:"",customer:String(n||"").toUpperCase().trim()}}
/* attr: "data-rc" (owner) or "data-tmq" (team) */
function svCustHTML(d,attr,o={}){const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const f=(k,label,input,cls)=>`<div class="svf ${cls||""}"><label>${label}</label><div class="svi"><span class="svic" aria-hidden="true">${SVIC[k]||""}</span>${input}</div></div>`;
  const legacy=!svHasStruct(d)&&String(d.addr||"").trim();
  const only=o.only==="addr";
  return `<div class="svcust">${only?"":`
   <div class="svrow2">${f("user","Title",`<select ${attr}="title"><option value="">—</option>${SV_TITLES.map(t=>`<option ${String(d.title||"").toUpperCase()===t?"selected":""}>${t}</option>`).join("")}</select>`,"svt")}${f("user","Customer name *",`<input ${attr}="customer" value="${e(d.customer)}" autocomplete="off" placeholder="Naam">`,"svn")}</div>
   ${f("phone","Mobile *",`<input ${attr}="phone" inputmode="tel" value="${e(d.phone)}" placeholder="98XXX XXXXX" data-svph="1">`)}
   <label class="svchk"><input type="checkbox" data-svwa="1" ${d.waSame===false?"":"checked"}> WhatsApp same as mobile</label>
   ${d.waSame===false?f("wa","WhatsApp number",`<input ${attr}="wa" inputmode="tel" value="${e(d.wa)}" placeholder="+91 98xxx xxxxx" data-svph="1">`):""}`}
   ${f("home","House / Flat / Plot no.",`<input ${attr}="hno" value="${e(d.hno)}" placeholder="H.No. 12-B, 2nd floor">`)}
   ${f("street","Street / Society / Landmark",`<input ${attr}="street" value="${e(d.street)}" placeholder="Near Shiv Mandir">`)}
   <div class="svac">${f("pin","Area / Locality * (type 3+ letters)",`<input ${attr}="area" value="${e(d.area)}" autocomplete="off" data-svarea="1" placeholder="Madanpur Khadar">`)}<div class="svdd" hidden></div></div>
   <div class="svrow3">${f("city","City",`<input ${attr}="city" value="${e(d.city)}">`)}${f("map","State",`<input ${attr}="state" value="${e(d.state)}">`)}${f("hash","PIN code",`<input ${attr}="pin" inputmode="numeric" maxlength="6" value="${e(d.pin)}" data-svpin="1">`)}</div>
   ${legacy?`<div class="svold">Purana address: <b>${e(d.addr)}</b> · upar ke fields bharo to naya address use hoga.</div>`:""}
   <div class="svmsg" aria-live="polite"></div></div>`}
const SVIC={user:'<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',phone:'<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  wa:'<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',home:'<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>',
  street:'<svg viewBox="0 0 24 24"><path d="M4 22V2M20 22V2M12 4v3M12 10.5v3M12 17v3"/></svg>',pin:'<svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  city:'<svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01"/></svg>',map:'<svg viewBox="0 0 24 24"><path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4z"/><path d="M8 2v16M16 6v16"/></svg>',hash:'<svg viewBox="0 0 24 24"><path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg>'};
const SV_ADDR_CSS=`.svcust{display:grid;gap:10px}.svf label{display:block;font-size:12px;font-weight:700;color:var(--muted,#7b705f);margin:0 0 4px}.svi{position:relative}.svi .svic{position:absolute;left:11px;top:50%;transform:translateY(-50%);width:17px;height:17px;color:#b8913d;pointer-events:none}
.svi .svic svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.svi input,.svi select{width:100%;padding-left:36px!important;min-height:46px;font-size:16px}
.svrow2{display:grid;grid-template-columns:110px 1fr;gap:8px}.svrow3{display:grid;grid-template-columns:1fr 1fr 110px;gap:8px}@media(max-width:420px){.svrow3{grid-template-columns:1fr 1fr}.svrow3 .svf:last-child{grid-column:1/-1}}
.svchk{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600}.svchk input{width:20px;height:20px}.svac{position:relative}
.svdd{position:absolute;left:0;right:0;top:100%;z-index:50;background:#fffdf8;border:1px solid #e7dcc4;border-radius:12px;box-shadow:0 10px 30px rgba(22,18,13,.18);max-height:260px;overflow:auto;margin-top:4px}
.svdd button{display:block;width:100%;text-align:left;padding:11px 14px;border:0;border-bottom:1px solid #efe6d3;background:none;font-size:14.5px;color:#2a241b;cursor:pointer}.svdd button:last-child{border-bottom:0}.svdd button b{font-weight:700}.svdd button span{color:#7b705f}
.svdd button:hover,.svdd button:focus{background:#fbf7ee}.svmsg{font-size:12.5px;color:#7b705f;min-height:0}.svold{font-size:12.5px;background:#fdf1d8;border:1px solid #efd39b;border-radius:10px;padding:8px 10px;color:#6b4e10}
.svloc{display:grid;grid-template-columns:1fr;gap:6px}.svloc select,.svloc input{min-height:46px;font-size:16px;width:100%}`;
(()=>{try{const s=document.createElement("style");s.textContent=SV_ADDR_CSS;document.head.appendChild(s)}catch(_){}})();
const SV_PC={};function svCache(k,v){try{if(v!==undefined){localStorage.setItem("svpc_"+k,JSON.stringify({t:Date.now(),v}));return v}const x=JSON.parse(localStorage.getItem("svpc_"+k)||"null");return x&&Date.now()-x.t<30*864e5?x.v:null}catch(_){return null}}
async function svPost(kind,q){const key=kind+":"+q.toUpperCase();if(SV_PC[key])return SV_PC[key];const c=svCache(key);if(c)return SV_PC[key]=c;
  const urls=[`https://api.postalpincode.in/${kind}/${encodeURIComponent(q)}`];try{const via=(window.SV_CFG&&SV_CFG.postProxy)||"";if(via)urls.push(via+"?"+kind+"="+encodeURIComponent(q))}catch(_){}
  for(const u of urls){try{const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),6000);const r=await fetch(u,{signal:ac.signal});clearTimeout(tm);if(!r.ok)continue;const j=await r.json();const L=((j&&j[0]&&j[0].PostOffice)||[]).map(p=>({n:String(p.Name||"").toUpperCase(),c:String(p.District||"").toUpperCase(),s:String(p.State||"").toUpperCase(),p:String(p.Pincode||"")}));SV_PC[key]=L;svCache(key,L);return L}catch(_){}}
  const qq=q.toUpperCase();return SV_NCR.filter(x=>kind==="pincode"?x[3]===qq:x[0].includes(qq)).map(x=>({n:x[0],c:x[1],s:x[2],p:x[3],local:1}))}
/* one global listener for every .svcust block · owner Lekha edits `rc`, team quotation edits `TM.qEdit.d` */
function svRec(el){try{if(el.closest("[data-svteam]"))return TM.qEdit&&TM.qEdit.d}catch(_){}try{return rc}catch(_){return null}}
(()=>{let tm=null,seq=0;const R=el=>el&&el.closest&&el.closest(".svcust");
  const ctx=el=>{const root=R(el);if(!root)return null;const d=svRec(root);if(!d)return null;const fld=k=>root.querySelector(`[data-rc="${k}"],[data-tmq="${k}"]`);
    return {root,d,dd:root.querySelector(".svdd"),msg:t=>{const m=root.querySelector(".svmsg");if(m)m.textContent=t||""},setF:(k,v)=>{d[k]=v;const e=fld(k);if(e)e.value=v},sync:()=>{if(svHasStruct(d))d.addr=svAddrCompose(d)}}};
  const show=(c,L,q)=>{const b=c.dd;if(!b)return;if(!L.length){b.hidden=true;c.msg(q.length>=3?"Koi match nahi · city / PIN khud likh do":"");return}
    b.innerHTML=L.slice(0,12).map((x,i)=>`<button type="button" data-svp="${i}"><b>${x.n}</b> <span>· ${x.c} · ${x.s} · ${x.p}</span></button>`).join("");b.hidden=false;b.__L=L;c.msg(L[0].local?"Internet nahi mila · common NCR list se":"")};
  document.addEventListener("input",ev=>{const t=ev.target;const c=ctx(t);if(!c)return;
    if(t.dataset.svarea){clearTimeout(tm);const q=t.value.trim();const my=++seq;setTimeout(c.sync,0);if(q.length<3){show(c,[],q);return}tm=setTimeout(async()=>{const L=await svPost("postoffice",q);if(my===seq)show(c,L,q)},400);return}
    if(t.dataset.svpin){const v=t.value.replace(/\D/g,"").slice(0,6);if(v!==t.value)t.value=v;c.d.pin=v;setTimeout(c.sync,0);if(v.length===6)svPost("pincode",v).then(L=>{if(!L.length){c.msg("Ye PIN nahi mila · check karo");return}c.setF("city",L[0].c);c.setF("state",L[0].s);if(!String(c.d.area||"").trim()&&L.length===1)c.setF("area",L[0].n);show(c,L,v);c.msg("✓ City aur state bhar gaye · area list se chuno");c.sync()});return}
    setTimeout(c.sync,0)},true);
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-svp]");if(b){const c=ctx(b);if(!c)return;const x=(c.dd.__L||[])[+b.dataset.svp];if(!x)return;ev.preventDefault();ev.stopPropagation();
      c.setF("area",x.n);c.setF("city",x.c);c.setF("state",x.s);c.setF("pin",x.p);c.dd.hidden=true;c.dd.innerHTML="";c.msg("✓ City, state aur PIN apne aap bhar gaye · zarurat ho to badal sakte ho");c.sync();return}
    document.querySelectorAll(".svdd").forEach(dd=>{if(!dd.parentElement.contains(ev.target))dd.hidden=true})},true);
  document.addEventListener("change",ev=>{const t=ev.target;const c=ctx(t);if(!c)return;
    if(t.dataset.svph){const f=svPhFmt(t.value);if(f!==t.value){t.value=f;const k=t.dataset.rc||t.dataset.tmq;if(k)c.d[k]=f}const n=svPh10(t.value);c.msg(n.length&&n.length!==10?"Mobile 10 digit ka hona chahiye":"")}
    if(t.dataset.svwa!=null){c.d.waSame=t.checked;try{if(c.root.closest("[data-svteam]"))tmQForm()}catch(_){}}},true)})();
/* location picker for a piece row (preset dropdown + custom text) */
function svLocHTML(r,attrPrefix){const v=String(r.loc||"").toUpperCase();const custom=r._locO||(v&&!SV_LOCS.includes(v));
  return `<div class="svloc"><select ${attrPrefix}|locsel" aria-label="Location"><option value="" ${!v&&!custom?"selected":""}>📍 Location chuno *</option>${SV_LOCS.map(l=>`<option ${l===v?"selected":""}>${l}</option>`).join("")}<option value="__O" ${custom?"selected":""}>Other (likho)…</option></select>${custom?`<input ${attrPrefix}|loc" value="${String(r.loc||"").replace(/"/g,"&quot;")}" placeholder="Location likho (e.g. STUDY ROOM)">`:""}</div>`}
