/* ===== SV SCREENS · PRODUCT CATALOGUE (Sagar, 15 Dec 2026) =====
   One place that reads a quotation row the same way everywhere (team form, owner form, quotation PDF, production sheet).
   Row fields (all optional, old records keep working from their text):
     d    product name ("PP / PET PLEATED MESH DOOR", "FIXED MESH", "DUET SYSTEM DOOR" …)
     mt   mesh type key: poly | pet | ss | ger   (for duet, fixed mesh, 4-panel mesh part, or to override the name)
     op   opening: LR RL C TW 4P HL HR          var: SLEEK | FROSTED | CLEAR
     p4s  4-panel side panels (from the jambs): H honeycomb | M mesh      p4m  4-panel middle panel: M | H
     cP cM cF   profile / mesh / fabric colour (col = "P / M / F" is kept in step for old readers)
     fl   floor (GROUND FLOOR, 1ST FLOOR …) → quotation / receipt grouped floor-wise
   Quotation level: cmp = ["poly","pet",…] (2–4 mesh options for the customer to choose) · cmpR = {poly:"200",…} rates.
   Nothing here touches money rules: rcCalc / rcRowCalc stay exactly as they were. */
const SV_MK=[
  {k:"poly",n:"POLYESTER FIBRE",mesh:"POLYESTER FIBRE MESH",gsm:"65 GSM",brx:/^POLYESTER/,wc:"poly"},
  {k:"pet",n:"PP / PET",mesh:"PET MESH",gsm:"85 GSM",brx:/PET MESH/,wc:"ppf"},
  {k:"ss",n:"SS (STAINLESS STEEL)",mesh:"SS-304 MESH",gsm:"SS-304",brx:/^SS-304/,wc:"ss"},
  {k:"ger",n:"GERMAN",mesh:"GERMAN MESH 95 GSM",gsm:"95 GSM",brx:/^GERMAN/,wc:"ger"}];
function svMk(k){return SV_MK.find(m=>m.k===k)||null}
function svMeshRate(k){const m=svMk(k);if(!m)return 0;const b=(typeof RC_BANDS!=="undefined"?RC_BANDS:[]).find(b=>m.brx.test(b[0]));return b?Number(b[1]):0}
/* which mesh a piece of text talks about ("" = not said) */
function svMeshOf(t){t=String(t||"");if(/german/i.test(t))return "ger";if(/ss[\s-]*304|sts\s*304|stain?less|steel\s*mesh|\bss\s*\(|^\s*ss\b/i.test(t))return "ss";
  if(/poly\s*e?st[eo]?r|pol[iy]e?ster|\bpoly\s*fib(re|er)|\bpfm\b/i.test(t))return "poly";if(/pp\s*\/?\s*pet|\bpet\b|ppf|polypropylene/i.test(t))return "pet";return ""}
const SV_PROD=[
  ...SV_MK.map(m=>({n:m.n+" PLEATED MESH DOOR",k:"door",m:m.k})),
  ...SV_MK.map(m=>({n:m.n+" PLEATED MESH WINDOW",k:"window",m:m.k})),
  {n:"FIXED MESH",k:"fixed"},{n:"HONEYCOMB PARTITION DOOR",k:"honey"},{n:"DUET SYSTEM DOOR",k:"duet"},
  {n:"SECURITY METAL MESH DOOR",k:"sec"},{n:"CRYSTAL FOLDING DOOR",k:"cry"},{n:"SECURITY MESH + CRYSTAL FOLDING DOOR",k:"sec"}];
const SV_FLOORS=["GROUND FLOOR","1ST FLOOR","2ND FLOOR","3RD FLOOR","4TH FLOOR","5TH FLOOR","BASEMENT","TERRACE"];
const SV_PCOL=["WHITE","BLACK","BROWN","GREY","WOODEN","CHAMPAGNE","IVORY"],SV_MCOL=["BLACK","GREY"],SV_FCOL=["WHITE","IVORY","BEIGE","CREAM","GREY","BROWN","BLACK"],SV_NCOL=["CLEAR","FROSTED","TINTED GREY","BRONZE"];
/* main add-ons (Sagar, 15 Dec 2026): subframe & baker rod by section size in RFT, tilt & turn lock per piece */
const SV_ADDONS=(()=>{const q=v=>`${v}"`;const L=[];const sub=[["0.50","0.50"],["0.75","0.75"],["1.00","1.00"]];for(let b=1.5;b<=10.001;b+=0.5)sub.push(["1.00",b.toFixed(2)]);
  sub.forEach(([a,b])=>L.push({n:`SUBFRAME ${q(a)} X ${q(b)}`,u:"RFT"}));[["0.50","0.50"],["0.75","0.75"],["1.00","1.00"],["1.00","1.50"],["1.00","2.00"]].forEach(([a,b])=>L.push({n:`BAKER ROD ${q(a)} X ${q(b)}`,u:"RFT"}));
  L.push({n:"TILT & TURN LOCK",u:"PCS"});return L})();
const svU=t=>String(t==null?"":t).toUpperCase();
/* what kind of piece is this row */
function svKind(r){const t=svU(r&&r.d);if(!t.trim())return "";if(/FIXED\s*-?\s*(MESH|JAALI|JALI|NET)/.test(t))return "fixed";if(/SECURITY/.test(t))return "sec";if(/CRYSTAL|FOLDING|FROST|ACRYLIC/.test(t))return "cry";
  if(/DUET/.test(t))return "duet";if(/INVISIBLE|GRILL/.test(t))return "grill";if(/ZEBRA|BLIND/.test(t))return "zebra";
  if(/SUB\s*-?\s*FRAME|BEADING|HANDLE|\bLOCK\b|MAGNET|CHANNEL|\bTAPE\b/.test(t)&&!/DOOR|WINDOW/.test(t))return "acc";
  if(/H[A-Z]{0,2}N[A-Z]{0,2}Y\s*-?\s*COMB|HONEY/.test(t)&&!/MESH/.test(t.replace(/HONEYCOMB/g,"")))return "honey";if(/WINDOW/.test(t))return "window";return "door"}
function svIs4P(r){return svU(r&&r.op)==="4P"||/\b(4|FOUR)\s*-?\s*PANEL/.test(svU([r&&r.d,r&&r.loc].join(" ")))}
/* 4-panel layers: s = side panels from the jambs, m = the middle panel. H = honeycomb, M = mesh */
function svP4(r){const S=svU(r.p4s),Mi=svU(r.p4m);if(/^[HM]$/.test(S)&&/^[HM]$/.test(Mi))return {s:S,m:Mi};
  const t=svU(r.d).replace(/H[A-Z]{0,2}N[A-Z]{0,2}Y\s*-?\s*COMB/g,"HONEYCOMB");const L=x=>/HONEY/.test(x)?"H":"M";let s="",m="";
  const parts=t.replace(/^[^-(]*\bPANEL\b\s*-?\s*/,"").replace(/[()]/g," ").split(/\s*\+\s*/).filter(x=>x.trim());
  if(parts.length>1)parts.forEach(p=>{if(/DOUBLE|SIDE|JAMB|OUTER/.test(p))s=L(p);else if(/TWO\s*-?\s*WAY|FREEDOM|MIDDLE|CENT|BEECH|INNER/.test(p))m=L(p)});
  /* no layers written: text decides; an old "4P" row (made when 4P meant "HC sides · mesh middle") keeps that meaning */
  if(!s&&!m){const h=/HONEY/.test(t),me=/MESH/.test(t.replace(/HONEYCOMB/g,""));if(h&&me){s="H";m="M"}else if(h&&!me){s="H";m="H"}else if(svU(r.op)==="4P"){s="H";m="M"}else{s="M";m="M"}}
  return {s:/^[HM]$/.test(S)?S:(s||"M"),m:/^[HM]$/.test(Mi)?Mi:(m||"M")}}
/* layers that need a colour: mesh? fabric? */
function svLayers(r){const k=svKind(r);if(svIs4P(r)&&(k==="door"||k==="honey")){const p=svP4(r);return {m:p.s==="M"||p.m==="M",f:p.s==="H"||p.m==="H",n:false}}
  return {m:["door","window","fixed","duet"].includes(k),f:["honey","duet"].includes(k),n:k==="cry"||(k==="sec"&&/CRYSTAL/.test(svU(r&&r.d)))}}
/* mesh key of the row: explicit field, else its own name, else the band */
function svRowMesh(r,band){if(svMk(svU(r.mt).toLowerCase()))return String(r.mt).toLowerCase();const own=svMeshOf([r.d,r.loc].join(" "));if(own)return own;return svMeshOf(band||"")}
function svMeshNamed(r){return !!svMeshOf(r&&r.d)}
/* colours: explicit fields first, else the "P / M / F" text */
function svCols(r){const L=svLayers(r);const has=k=>r[k]!=null&&String(r[k]).trim()!=="";
  if(has("cP")||has("cM")||has("cF")||has("cN"))return {p:svU(r.cP).trim(),m:L.m?svU(r.cM).trim():"",f:L.f?svU(r.cF).trim():"",n:L.n?svU(r.cN).trim():""};
  const p=svU(r.col).split("/").map(x=>x.trim()).filter(Boolean);const out={p:p[0]||"",m:"",f:"",n:""};if(L.n&&!L.m&&!L.f){out.n=p.slice(1).join(" / ");return out}
  if(L.m&&L.f){const rest=p.slice(1);if(rest.length>=2){out.m=rest[0];out.f=rest[1]}else if(rest.length===1){if(/BLACK|GR[AE]Y/.test(rest[0]))out.m=rest[0];else out.f=rest[0]}}
  else if(L.f)out.f=p.slice(1).join(" / ");else if(L.m)out.m=p.slice(1).join(" / ");return out}
function svColCompose(r){const c={p:svU(r.cP).trim(),m:svU(r.cM).trim(),f:svU(r.cF).trim(),n:svU(r.cN).trim()};const L=svLayers(r);return [c.p,L.m?c.m:"",L.f?c.f:"",L.n?c.n:""].filter(Boolean).join(" / ")}
function svColInit(r){if(r._ci)return;const c=svCols(r);if(r.cP==null)r.cP=c.p;if(r.cM==null)r.cM=c.m;if(r.cF==null)r.cF=c.f;if(r.cN==null)r.cN=c.n||"";r._ci=1}
/* default rate for the row's product (owner, 16 Dec 2026: Duet 475 / 500 / 585 by mesh; Invisible Grill from ₹130/sq ft; Fixed mesh no fixed rate) */
const SV_DUET_RATE={poly:475,pet:500,ss:585};const SV_GRILL_RATE=130;
function svDefRate(r,band){const k=svKind(r);const B=typeof TM_BANDS!=="undefined"?TM_BANDS:(typeof RC_BANDS!=="undefined"?RC_BANDS:[]);const f=rx=>{const b=B.find(b=>rx.test(b[0]));return b?Number(b[1]):0};
  if(k==="fixed")return 0;/* fixed mesh: rate tay nahi – har baar haath se */if(k==="door"||k==="window")return svMeshRate(svRowMesh(r,band)||"poly");if(k==="honey")return f(/^HONEYCOMB CELLULAR FABRIC  /);if(k==="duet"){const dm=SV_DUET_RATE[svRowMesh(r,band)||""];return dm||f(/^DUET/)}if(k==="grill")return SV_GRILL_RATE;
  if(k==="sec")return /CRYSTAL/.test(svU(r.d))?f(/^SECURITY MESH \+ CRYSTAL/)||1000:f(/^SECURITY METAL/);if(k==="cry")return f(/^CRYSTAL/);return 0}
/* openings that make sense for the product */
function svOpenings(r){const k=svKind(r);const S=[["LR","Single door · L → R"],["RL","Single door · R → L"]],Cc=["C","Double door · centre opening"],TW=["TW","Freedom · two-way"],P4=["4P","4-panel (no centre bar)"];
  if(k==="door"||k==="honey")return [...S,Cc,TW,P4];if(k==="duet")return [...S,Cc];if(k==="window")return [["LR","Single window · L → R"],["RL","Single window · R → L"],["C","Double window · centre opening"]];
  if(k==="cry")return [["LR","Folding · opens L → R"],["RL","Folding · opens R → L"],["C","Folding · centre opening"]];if(k==="sec")return [["HL","Hinge left"],["HR","Hinge right"]];return []}
function svCanSleek(r){return ["door","honey","duet"].includes(svKind(r))}
/* floors */
function svFloorRank(f){const i=SV_FLOORS.indexOf(svU(f).trim());return i<0?(String(f||"").trim()?40:99):i}
function svFloorSort(rows){if(!rows.some(r=>String(r.fl||"").trim()))return rows.slice();const firstSeen=new Map();rows.forEach((r,i)=>{const k=svU(r.fl).trim();if(!firstSeen.has(k))firstSeen.set(k,i)});
  return rows.map((r,i)=>({r,i})).sort((a,b)=>{const fa=svU(a.r.fl).trim(),fb=svU(b.r.fl).trim();return (svFloorRank(fa)-svFloorRank(fb))||(firstSeen.get(fa)-firstSeen.get(fb))||(a.i-b.i)}).map(x=>x.r)}
/* ---- mesh options (one quotation, the customer chooses by budget) ---- */
function svSwapable(r){if(!r||r.acc)return false;const k=svKind(r);if(k==="window"||k==="fixed")return true;if(k!=="door")return false;if(svIs4P(r)){const p=svP4(r);return p.s==="M"&&p.m==="M"}return true}
function svMeshBand(k){const m=svMk(k);const b=m&&(typeof RC_BANDS!=="undefined"?RC_BANDS:[]).find(b=>m.brx.test(b[0]));return b?b[0]:""}
function svApplyOpt(d,k){const o=JSON.parse(JSON.stringify(d));const m=svMk(k);if(!m)return o;const rate=String((o.cmpR&&Number(o.cmpR[k])>0)?o.cmpR[k]:svMeshRate(k));
  o.rows=o.rows.map(r=>{if(!svSwapable(r))return r;const k0=svKind(r),t=svU(r.d);
    if(!r.op){if(svIs4P(r)){r.op="4P";r.p4s="M";r.p4m="M"}else if(/TWO\s*-?\s*WAY|FREEDOM/.test(t))r.op="TW";else if(/DOUBLE|CENT(RE|ER)\s*OPEN/.test(t))r.op="C"}
    if(k0!=="fixed")r.d=m.n+" PLEATED MESH "+(k0==="window"?"WINDOW":"DOOR");r.mt=k;r.r=rate;delete r.min;return r});
  if(svMeshOf(o.band))o.band=svMeshBand(k)||o.band;delete o.cmp;delete o.cmpR;return o}
function svOpts(d){if(!d||d.type!=="quote"||!Array.isArray(d.cmp))return null;const ks=d.cmp.filter(k=>svMk(k));if(ks.length<2||!(d.rows||[]).some(svSwapable))return null;
  return ks.map((k,i)=>{const d2=svApplyOpt(d,k);let C=null;try{C=rcCalc(d2)}catch(_){}return {k,L:"ABCD"[i],m:svMk(k),d:d2,C}})}
/* the warranty products of a quotation, read row by row (a PET row on an SS band stays PET) */
function rcProds(d){const out=[];const band=String(d.band||"");for(const r of d.rows||[]){if(!(Number(r.w)>0&&Number(r.h)>0))continue;const kd=svKind(r);let k="";
    if(kd==="door"||kd==="window"||kd==="fixed"){const mk=svRowMesh(r,band);k=mk?(svMk(mk).wc):wcKeyOf(String(r.d||"")+" "+band)}else k=wcKeyOf(String(r.d||"")+" "+band);
    if(k&&!out.includes(k))out.push(k)}
  return out}

/* owner Lekha form: separate profile / mesh / fabric / panel boxes keep the old "col" text in step; an add-on name sets its unit */
document.addEventListener("input",e=>{const rr=e.target&&e.target.dataset&&e.target.dataset.rr;if(!rr||typeof rc==="undefined"||!rc||!rc.rows)return;const [i,f]=rr.split("|");const row=rc.rows[+i];if(!row)return;
  if(/^c[PMFN]$/.test(f)){const v=row[f];delete row[f];row._ci=0;svColInit(row);row[f]=svU(v);row.col=svColCompose(row)}
  if(f==="d"){const a=SV_ADDONS.find(x=>x.n===svU(row.d).trim());if(a&&row.u!==a.u){row.u=a.u;const us=document.querySelector(`[data-rr="${i}|u"]`);if(us)us.value=a.u}}});
