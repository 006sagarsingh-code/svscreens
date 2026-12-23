/* ===== PRODUCTION SHEET v4 (factory copy) — Sagar, 15 Dec 2026 =====
   Har main cheez alag rang me: DOUBLE DOOR · TWO-WAY · 4-PANEL (side / beech kya hai) · SLEEK · HONEYCOMB · MESH · GERMAN (naya) · FIXED MESH (poori line) · MULTI-COLOUR · FLOOR.
   B/W printer pe bhi padha jaye: rang sirf text / patli patti me, fixed mesh ki line halki shade me. Rows are read through tools/catalog.js. */
function icMeshOf(t){const k=svMeshOf(t);return k?svMk(k).mesh:""}
/* THE ONE RECORD THE FACTORY WORKS FROM (23 Dec 2026). The order's own receipt first: every later change (size, colour, mesh, a merged quotation) lands there.
   Without a receipt: the quotation that became this order and was touched last. Then the one the order was made from. */
let _icS={at:-1,m:null};
function icSrcMap(){const n=typeof performance!=="undefined"?performance.now():Date.now();if(_icS.m&&n-_icS.at<60)return _icS.m;const m=new Map();const has=x=>(x.rows||[]).some(r=>r&&(r.d||r.w||r.h));
  const put=(id,x,rank,t)=>{const o=m.get(id);if(!o||rank>o.rank||(rank===o.rank&&t>o.t))m.set(id,{x,rank,t})};
  for(const x of rcRecs.values()){if(!x||x.voided||!has(x))continue;const u=String(x.updatedAt||x.createdAt||"");if(x.jobId&&x.type==="order")put(x.jobId,x,3,u);else if(x.type==="quote"&&x.convertedJobId){const c=String(x.convertedAt||"");put(x.convertedJobId,x,2,c>u?c:u)}}
  _icS={at:n,m};return m}
function icSrc(j){if(!j)return null;if(j._rec)return j._rec;const o=icSrcMap().get(j.id);if(o)return o.x;const q=j.rcQuoteId&&rcRecs.get(j.rcQuoteId);return q&&!q.voided?q:null}
/* mesh of a row: its own field or name, then the series of that same record, then what the order card says */
function icMk(r,j){const a=svRowMesh(r,"");if(a)return a;const q=icSrc(j);return svMeshOf(q&&q.band)||svMeshOf(j&&j.details)||svMeshOf(j&&j.product)||""}
function icRows(j){const r=icSrc(j);const rows=(r&&r.rows||[]).filter(x=>x.d||x.w||x.h);
  if(rows.length)return rows.map(x=>{const o={d:String(x.d||"").trim(),loc:String(x.loc||"").trim(),col:String(x.col||"").trim(),w:String(x.w||"").trim(),h:String(x.h||"").trim(),q:Number(x.q)||1,a:rcRowCalc?rcRowCalc(x).area:0};
    for(const k of ["hl","op","var","mt","p4s","p4m","cP","cM","cF","cN","fl","u","acc","nt"])if(x[k]!=null&&x[k]!=="")o[k]=x[k];return o});
  return (j.items||[]).map(it=>{const m=String(it.size||"").match(/([\d.]+)\s*[x×]\s*([\d.]+)/);return {d:String(it.desc||"").trim(),loc:"",col:"",w:m?m[1]:"",h:m?m[2]:"",q:Number(it.qty)||1,a:Number(it.area)||0}})}
function icCtx(j){return [j&&j.details,j&&j.product].join(" ")}
function icRowFlags(r,j){const t=[r.d,r.loc,r.var].join(" ");const k=svKind(r);const p4=svIs4P(r)&&(k==="door"||k==="honey");const P=p4?svP4(r):null;const op=svU(r.op),vr=svU(r.var);const out=icOut(t);
  const duet=k==="duet";const honey=k==="honey"||duet||(p4&&(P.s==="H"||P.m==="H"))||(!p4&&IC_HONEY.test(t));
  const combo=duet||(p4&&P.s!==P.m)||(!p4&&k!=="honey"&&IC_HONEY.test(t)&&/mesh|jaali|jali/i.test(t.replace(/h[a-z]{0,2}n[a-z]{0,2}y\s*-?\s*comb/ig,"")));
  const L=svLayers(r);const mk=icMk(r,j);/* sleek is chosen piece by piece; a word in the notes counts only when no piece says it itself */const own=j&&j.id?(icSrc(j)&&icSrc(j).rows||[]).some(x=>svU(x&&x.var)==="SLEEK"):false;
  return {k,p4,P,duet,out,honey,combo,fixed:k==="fixed",mk,ger:mk==="ger"&&L.m&&!out,fl:svU(r.fl).trim(),
    dbl:!p4&&!out&&(op==="C"||(!op&&/double|dbl\b|2\s*shutter|two\s*door|cent(re|er)\s*open/i.test(t))),
    tw:!p4&&(op==="TW"||(!op&&/two\s*-?\s*way|2\s*-?\s*way|freedom/i.test(t))),
    sleek:vr==="SLEEK"||/sleek|low\s*bottom|10\s*mm\s*bottom/i.test(t)||(!own&&/sleek|low\s*bottom|10\s*mm\s*\)?\s*bottom|bottom\s*\(?10\s*mm/i.test((j&&j.details)||"")&&/door|pleat/i.test(r.d||""))}}
function icCombo(r){const f=icRowFlags(r,{});return f.combo}
/* ================= BEFORE PRINT: what is not certain (23 Dec 2026) =================
   hard = the piece could be made wrong → the print asks first, and the sheet itself says "??". soft = only worth a look. */
const IC_UNSURE=/not\s*conf|to\s*(be\s*)?conf|^confirm$|confirm\s*(kar|baak|hon|lat|nahi)|pending|\?|\btbd\b|\bbaad\b|pata\s*nahi|nahi\s*pata|decide|\blater\b/i;
const IC_WIDE=130;/* cm: asked only where nothing says single or double */
function icCheck(j){const out=[];const add=(i,k,t,hard)=>out.push({i,k,t,hard:!!hard});const q=icSrc(j);const R=icRows(j);const n2=v=>Math.round((Number(v)||0)*100)/100;
  if(q&&typeof svOpts==="function"&&svOpts(q))add(-1,"opt","Customer ne mesh nahi chuna, quotation me abhi bhi 2-4 option hain",true);
  const main=R.filter(r=>!icSvc(r)&&!(r.acc||icAcc(r)));if(!main.length&&!R.some(r=>r.acc||icAcc(r)))add(-1,"none","Koi item ya size nahi likha",true);
  R.forEach((r,i)=>{if(icSvc(r))return;if(r.acc||icAcc(r)){if(!(Number(r.q)>0))add(i,"qty","Add-on ki qty nahi likhi",true);return}
    const f=icRowFlags(r,j),L=svLayers(r),C=svCols(r),w=Number(r.w)||0,h=Number(r.h)||0;const unsure=v=>!String(v||"").trim()?"nahi likha":IC_UNSURE.test(v)?"pakka nahi":"";
    if(!(w>0&&h>0))add(i,"size","Size nahi likha",true);
    else if(w<20||h<20||w>800||h>500)add(i,"size",`Size ajeeb hai: ${r.w} x ${r.h} cm`,true);
    /* low, wide pieces are everyday work here (upper part of a balcony): only a size that reads as a normal single door the other way round is worth a look */
    else if(["door","honey","duet"].includes(f.k)&&!f.dbl&&!f.p4&&w>=180&&w<=260&&h>=60&&h<=125)add(i,"size",`${r.w} x ${r.h} cm: chaudai aur oonchai ulti to nahi likhi?`,false);
    if(icOnlyMesh(r)){const m=icSplitCol(r.col,r,j)[1];if(unsure(m))add(i,"mesh",`Mesh ka colour ${unsure(m)}`,true)}
    else{if(unsure(C.p))add(i,"prof",`Profile ka colour ${unsure(C.p)}`,true);if(L.m&&unsure(C.m))add(i,"mesh",`Mesh ka colour ${unsure(C.m)}`,true);if(L.f&&unsure(C.f))add(i,"fab",`Fabric ka colour ${unsure(C.f)}`,true);if(L.n&&unsure(C.n))add(i,"pan",`Panel ka colour ${unsure(C.n)}`,true)}
    if(L.m&&!f.mk&&!f.out)add(i,"mk","Mesh kaunsi hai, nahi likha",true);
    if(f.p4&&!(/^[HM]$/.test(svU(r.p4s))&&/^[HM]$/.test(svU(r.p4m)))&&!/HONEY|MESH/.test(svU(r.d).replace(/^[^+(-]*PANEL/,"")))add(i,"p4","4-panel: side aur beech me mesh hai ya honeycomb, chuno",true);
    if(!f.out&&["door","window","honey","duet"].includes(f.k)&&!r.op&&!f.dbl&&!f.tw&&!f.p4&&!/single/i.test(r.d)&&w>=IC_WIDE)add(i,"op",`${r.w} cm chauda hai: single hai ya double, chuno`,true)});
  /* small pieces are common too; a whole order of them, with one that reads as a door in inches, is asked about once */
  {const Dr=R.map((r,i)=>[r,i]).filter(([r])=>!icSvc(r)&&!(r.acc||icAcc(r))&&["door","honey","duet"].includes(icRowFlags(r,j).k)&&Number(r.w)>0&&Number(r.h)>0);const x=Dr.length&&Dr.every(([r])=>Number(r.w)<95&&Number(r.h)<100)?Dr.find(([r])=>Number(r.h)>=78&&Number(r.w)>=24&&Number.isInteger(Number(r.h)*4)&&Number.isInteger(Number(r.w)*4)):null;
    if(x)add(x[1],"size",`Sab piece chhote hain (${x[0].w} x ${x[0].h} cm): inch me to nahi likha?`,false)}
  /* a word in the notes that no piece carries: the factory reads the piece line first */
  {const N=[q&&q.notes,j.note,j.details].filter(Boolean).join(" "),F=main.map(r=>icRowFlags(r,j));
    if(F.some(f=>["door","honey","duet"].includes(f.k)&&!f.out)&&!/\b(no|not|without|bina)\s+(10\s*mm\s*)?(sleek|double|two)|(sleek|double\s*door|two\s*-?\s*way)\s*(nahi|nhi|no\b|cancel)/i.test(N)){
      if(/sleek|low\s*bottom|10\s*mm\s*\)?\s*bottom|bottom\s*\(?\s*10\s*mm/i.test(N)&&!F.some(f=>f.sleek))add(-1,"note","Note me 10 mm sleek likha hai, par kisi piece pe nahi laga",false);
      if(/double\s*(door|shutter)|cent(re|er)\s*open/i.test(N)&&!F.some(f=>f.dbl||f.p4))add(-1,"note","Note me double door likha hai, par kisi piece pe nahi",false);
      if(/two\s*-?\s*way|freedom/i.test(N)&&!F.some(f=>f.tw||f.p4))add(-1,"note","Note me two-way likha hai, par kisi piece pe nahi",false)}}
  /* the order card keeps its own copy of the sizes: both must say the same */
  if(q&&Array.isArray(j.items)&&j.items.length){const A=(q.rows||[]).filter(x=>Number(x.w)>0&&Number(x.h)>0).map(x=>[n2(x.w),n2(x.h),Number(x.q)||1].join("x")).sort().join("|");const B=j.items.filter(x=>x.size).map(x=>{const m=String(x.size).match(/([\d.]+)\s*[x×]\s*([\d.]+)/);return m?[n2(m[1]),n2(m[2]),Number(x.qty)||1].join("x"):""}).filter(Boolean).sort().join("|");
    if(B&&A!==B)add(-1,"diff","Order card aur receipt ke size alag hain. Receipt kholkar dekho aur save karo",true)}
  return out}
const icHard=j=>icCheck(j).filter(x=>x.hard);
/* pieces that are made, add-ons counted apart (24 lengths of subframe are not 24 pieces) */
function icPieces(j){let n=0,a=0;for(const r of icRows(j)){if(icSvc(r))continue;if(r.acc||icAcc(r))a++;else n+=Number(r.q)||1}return {n,a}}
/* the paper that is open on screen, before it is saved: row number → what is not certain in it */
function icDraft(d){const j=(d&&d.jobId&&jobs.get(d.jobId))||{},at=(d.rows||[]).map((r,n)=>r.d||r.w||r.h?n:-1).filter(n=>n>=0),m=new Map();for(const x of icCheck({...j,_rec:d,items:null}))if(x.i>=0){const k=at[x.i],L=m.get(k)||[];L.push(x);m.set(k,L)}return m}
/* ---- what exactly was printed: kept on the order, so a second print can show what changed ---- */
function icSnap(j){return {r:icSnapR(j),due:j.dueDate||"",rem:[j.note,(icSrc(j)||{}).notes].filter(Boolean).join(" · ").toUpperCase(),mat:(j.materials||[]).map(m=>String(m.n).toUpperCase())}}
function icSnapR(j){return icRows(j).filter(r=>!icSvc(r)).map(r=>{const [p,m]=(r.acc||icAcc(r))?[r.col||"",""]:icSplitCol(r.col,r,j);const f=icRowFlags(r,j);return [icFixTxt(r.d).toUpperCase(),svU(r.loc),String(r.w||""),String(r.h||""),String(r.q||1)+(r.u&&r.acc?" "+svU(r.u):""),svU(p),svU(m).replace(/\n/g," "),(r.acc||icAcc(r))?"":icMeshType(r,j),f.p4?"4P "+f.P.s+f.P.m:f.dbl?"DOUBLE":f.tw?"TWO-WAY":"",f.sleek?"SLEEK":"",svU(r.fl),svU(r.nt)]})}
/* old list → new list: {ch:Map(index → text), gone:[text]} */
function icDiff(old,now){const N=["ITEM","JAGAH","","","QTY","PROFILE","COLOUR","MESH","OPENING","BOTTOM","FLOOR","NOTE"];const used=new Set(),ch=new Map(),gone=[];const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const left=[];
  now.forEach((r,i)=>{const k=old.findIndex((o,x)=>!used.has(x)&&same(o,r));if(k>=0)used.add(k);else left.push(i)});
  for(const i of left){const r=now[i];let k=old[i]&&!used.has(i)?i:-1;if(k<0)k=old.findIndex((o,x)=>!used.has(x)&&o[0]===r[0]&&o[1]===r[1]);if(k<0){ch.set(i,"NAYA PIECE");continue}used.add(k);const o=old[k],t=[];
    if(o[2]!==r[2]||o[3]!==r[3])t.push(`SIZE PEHLE ${o[2]||"-"} x ${o[3]||"-"}`);for(const q of [0,1,4,5,6,7,8,9,10,11])if((o[q]||"")!==(r[q]||""))t.push(`${N[q]} PEHLE ${o[q]||"-"}`);ch.set(i,"BADLA: "+t.join(", "))}
  old.forEach((o,x)=>{if(!used.has(x))gone.push([o[0],o[1],o[2]&&o[3]?`${o[2]} x ${o[3]}`:""].filter(Boolean).join(" "))});return {ch,gone}}
function icComboParts(r){const t=icFixTxt(r.d).replace(/^[^-]*\bpanel\b\s*-\s*/i,"").replace(/[()]/g,"");return t.split(/\s*\+\s*/).map(x=>x.replace(/\btwo\s*-?\s*way\b/i,"TWO-WAY").trim().toUpperCase()).filter(Boolean)}
function icMeshType(r,j){const t=[r.d,r.loc].join(" ");if(icOut(t))return "BAHAR SE · MAT KAATO";if(/subframe|sub\s*frame|profile only|channel|track only/i.test(r.d||""))return "";
  const f=icRowFlags(r,j);const mk=f.mk;const M=mk?svMk(mk).mesh:"MESH";
  if(f.duet)return "DUET · HONEYCOMB + "+M;
  if(f.p4){const s=f.P.s,m=f.P.m;return (s==="M"&&m==="M"?M:s==="H"&&m==="H"?"HONEYCOMB":"HONEYCOMB + "+M)+" · 4 PANEL"}
  if(f.k==="honey")return "HONEYCOMB";if(f.fixed)return "FIXED · "+M;
  if(f.combo){const pn=(t.match(/\b(\d|two|three|four|five|six)\s*[- ]?\s*panel/i)||[])[1];const Pn=pn?({two:2,three:3,four:4,five:5,six:6}[pn.toLowerCase()]||pn)+" PANEL":"";return ["HONEYCOMB + "+M,Pn].filter(Boolean).join(" · ")}
  return mk?M:(/door|mesh|pleat|window/i.test(r.d||"")?"MESH ?":"")}
function icSplitCol(c,r,j){if(r&&icOnlyMesh(r)){const p=String(c||"").split("/").map(x=>x.trim()).filter(Boolean);return ["",p.length>1?p.slice(1).join(" / "):(p[0]||"")]}
  if(r){const L=svLayers(r);const C=svCols(r.col===c?r:{...r,col:c});if(L.m&&L.f){let m=C.m,f=C.f;const D=String((j&&j.details)||"");
      if(!m){const x=D.match(/mesh\s*colou?r\s*[:\-]?\s*(black|grey|gray)/i);m=x?x[1]:"BLACK"}if(!f){const x=D.match(/(?:honey\s*comb|fabric)\s*(?:colou?r)?\s*[:\-]?\s*([a-z]+)/i);f=x&&!/fabric|colou?r|plus|\+/i.test(x[1])?x[1]:""}
      return [C.p,`MESH ${svU(m)}\nFABRIC ${svU(f||"?")}`]}
    if(L.f)return [C.p,C.f];if(L.m)return [C.p,C.m];if(L.n)return [C.p,C.n]}
  const p=String(c||"").split("/").map(x=>x.trim()).filter(Boolean);return p.length>1?[p[0],p.slice(1).join(" / ")]:[p[0]||"",""]}
/* Production sheet: ek page pe kai orders (paper bachao) */
async function icProdPdf(L){const J=await loadJsPDF();const doc=new J({unit:"mm",format:"a4",orientation:"landscape"});const W=297,H=210,M=8,CW=W-2*M;
  const K=[0,0,0],G1=[85,85,85],G2=[160,160,160],Z1=[243,243,243];
  const CL={tw:{t:[0,115,105]},dbl:{t:[0,60,170]},sleek:{t:[190,80,0]},multi:{t:[160,0,0]},honey:{t:[110,25,150]},mesh:{t:[0,120,55]},p4:{t:[0,0,0]},ger:{t:[160,95,0],f:[255,240,205]},fixed:{t:[175,0,0],f:[255,244,196]},fl:{t:[40,40,40]},inst:[150,0,0]};
  const cl=t=>String(t==null?"":t).replace(/₹/g,"Rs.").replace(/[−–—]/g,"-").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/×/g,"x").replace(/→/g,"->").replace(/[^\x00-\xFF·]/g,"").replace(/\s+/g," ").trim().toUpperCase();
  const T=(t,x,y,o)=>doc.text(Array.isArray(t)?t.map(cl):cl(t),x,y,o||{});const F=(st,sz,c)=>{doc.setFont("helvetica",st);doc.setFontSize(sz);doc.setTextColor(...(c||K))};
  const lab=(t,x,y,c,sz)=>{F("bold",sz||6.8,c);T(t,x,y);return doc.getTextWidth(cl(t))};
  /* nothing is cut away silently: the letters get smaller first, then the line count grows with the row */
  const fitL=(t,w,fs,max)=>{const v=cl(t);let z=fs;for(;;){F("bold",z);const l=doc.splitTextToSize(v,w);if((l.length<=max&&v.split(" ").every(x=>doc.getTextWidth(x)<=w))||z<=6)return {fs:z,L:l};z-=0.3}};
  const fit1=(t,w,fs,min)=>{const v=cl(t);let z=fs;F("bold",z);while(z>min&&doc.getTextWidth(v)>w){z-=0.3;F("bold",z)}if(doc.getTextWidth(v)<=w)return v;let u=v;while(u&&doc.getTextWidth(u+"..")>w)u=u.slice(0,-1);return u+".."};
  const RED=[190,0,0];
  const tick=(x,y)=>{doc.setDrawColor(...K);doc.setLineWidth(0.3);doc.rect(x,y,4.4,4.4)};
  const decT=(v,mx,yy)=>{const t=String(v==null?"":v).trim();if(!t){T("-",mx,yy,{align:"center"});return}const m=t.match(/^(\d+)(?:\.(\d+))?$/);if(!m){T(t,mx,yy,{align:"center"});return}const n=Number(m[1]+(m[2]?"."+m[2]:""));const f=m[2]&&m[2].length>1?n.toFixed(m[2].length):n.toFixed(1);T(f,mx,yy,{align:"center"})};
  const cols=[["Pc #",10],["Item / Jagah",62],["MESH TYPE",38],["Profile colour",23],["Mesh/Fabric/Panel",27],["Width",20],["Height",20],["Mesh cut",14],["Profile cut",16],["Dhage · naam",26],["Assembly · naam",CW-256]];
  const stamp=new Date().toLocaleString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
  /* tag line layout: segments [[text,colour]] wrapped to the item column */
  const TAGSZ=6.9;const tagW=cols[1][1]-3;
  const tagLines=segs=>{F("bold",TAGSZ);const out=[[]];let w=0;for(const g of segs){if(g==="|"){if(out[out.length-1].length){out.push([]);w=0}continue}const [t,c]=g;const sw=doc.getTextWidth(cl(t))+2.2;
      if(w&&w+sw>tagW){out.push([]);w=0}out[out.length-1].push([t,c]);w+=sw}return out.filter(l=>l.length)};
  /* a long remark becomes as many tag lines as it needs */
  const wrapT=(t,c)=>{F("bold",TAGSZ);return doc.splitTextToSize(cl(t),tagW-1).flatMap(l=>[[l,c],"|"])};
  const rowSegs=(r,f,j,mix,MTi)=>{const S=[];const H_=CL.honey.t,M_=CL.mesh.t;const lay=x=>x==="H"?["HONEYCOMB",H_]:["MESH",M_];
    for(const t of r._ck||[])S.push(...wrapT("?? "+t.replace(/, chuno$/,"")+" - POOCHHO",RED));if(r._rv)S.push(...wrapT("* "+r._rv,RED));if(r.nt)S.push(...wrapT("» NOTE: "+r.nt,[20,60,120]));
    if(f.fixed)S.push(["» FIXED MESH · PLEATED NAHI",CL.fixed.t],"|");
    if(f.p4){S.push(["» 4-PANEL ·",CL.p4.t],[" SIDE:",K],lay(f.P.s),[" · BEECH:",K],lay(f.P.m),[" · NO CENTRE BAR",K],"|")}
    else if(f.duet){S.push(["» DUET:",K],["HONEYCOMB FABRIC",H_],[" + ",K],[(f.mk?svMk(f.mk).mesh:"MESH"),M_],"|")}
    else if(f.combo){icComboParts(r).forEach(pt=>S.push(["» "+pt,IC_HONEY.test(pt)?H_:M_],"|"))}
    if(f.ger)S.push(["» GERMAN MESH 95 GSM",CL.ger.t]);
    if(f.dbl)S.push([f.k==="window"?"» DOUBLE WINDOW · CENTRE OPENING":"» DOUBLE DOOR · CENTRE OPENING",CL.dbl.t]);if(f.tw)S.push(["» FREEDOM TWO-WAY",CL.tw.t]);
    if(f.sleek)S.push(["» 10 MM SLEEK BOTTOM",CL.sleek.t]);if(f.honey&&mix&&!f.combo&&!f.p4&&!f.duet)S.push(["» HONEYCOMB",H_]);
    if(f.out)S.push(["» BAHAR SE AATA HAI",[150,0,0]]);
    {const HLC={gold:[150,105,0],blue:[0,60,160],green:[0,110,40],pink:[170,0,80],grey:[70,70,70]}[r.hl];if(HLC&&typeof RC_HL!=="undefined"&&RC_HL[r.hl])S.push(["» "+RC_HL[r.hl].n.toUpperCase()+" MARK",HLC])}
    if(f.fl)S.push(["» "+f.fl,CL.fl.t]);
    if(r.loc&&!(icMeshOf(r.loc)&&MTi.includes(icMeshOf(r.loc))&&r.loc.length<30))S.push([r.loc,G1]);
    return S};
  let y=0,page=0;
  const LEG=[["DOUBLE DOOR",CL.dbl.t],["TWO-WAY",CL.tw.t],["4-PANEL",CL.p4.t],["SLEEK BOTTOM",CL.sleek.t],["HONEYCOMB",CL.honey.t],["MESH",CL.mesh.t],["GERMAN MESH",CL.ger.t],["FIXED MESH",CL.fixed.t],["MULTI-COLOUR",CL.multi.t],["ADD-ON",[20,95,60]]];
  const pageHead=()=>{page++;y=M;F("bold",11);T("PRODUCTION SHEET",M,y+3.5);F("normal",6.6,G1);T(`Factory copy · ${stamp}`,M+41,y+3.5);
    {let lx=W-M;F("bold",6.3);for(let i=LEG.length-1;i>=0;i--){const [t,c]=LEG[i];F("bold",6.3,c);const w=doc.getTextWidth(t);lx-=w;if(t==="FIXED MESH"){doc.setFillColor(...CL.fixed.f);doc.rect(lx-0.8,y+0.6,w+1.6,4,"F");F("bold",6.3,c)}T(t,lx,y+3.5);lx-=3.2}F("normal",6.3,G1);T("Dhyaan:",lx,y+3.5,{align:"right"})}
    doc.setDrawColor(...K);doc.setLineWidth(0.6);doc.line(M,y+5.5,W-M,y+5.5);y+=9};
  const head=()=>{doc.setFillColor(...Z1);doc.rect(M,y,CW,6.6,"F");doc.setDrawColor(...K);doc.setLineWidth(0.45);doc.rect(M,y,CW,6.6);F("bold",6.5);let x=M;cols.forEach(([t,w],i)=>{if(i)doc.line(x,y,x,y+6.6);const r=i===5||i===6,c=i>=7&&i<9;const cc=c||r||i===0;T(r?t+" (CM)":t,cc?x+w/2:x+1.5,y+4.4,cc?{align:"center"}:{});x+=w});y+=6.6};
  /* MESH TYPE text: one line if it can fit (shrink), else two */
  const mtFit=(t)=>{const s=cl(t);let fs=9.2;F("bold",fs);while(fs>6.8&&doc.getTextWidth(s)>cols[2][1]-3.4){fs-=0.2;F("bold",fs)}if(doc.getTextWidth(s)<=cols[2][1]-3.4)return {fs,L:[s]};fs=7.6;F("bold",fs);return {fs,L:doc.splitTextToSize(s,cols[2][1]-3.4).slice(0,3)}};
  const rowH=(r)=>{const n=r._nm.length;const tl=r._tl.length;const m=r._mf?r._mf.L.length:1;return Math.max(7.6,2.6+n*3.4+tl*3.25,2.4+m*3.4,r._f.combo||r._f.duet?11:0,1.6+(r._pc?r._pc.L.length:1)*3.6,1.6+(r._mc?r._mc.L.length:1)*3.6)};
  pageHead();
  L.forEach((j,oi)=>{const CK=icCheck(j).filter(x=>x.hard),src=icSrc(j);const isRev=!!j.prodPrintedAt&&icPrintState(j)==="changed";const SN=icSnap(j),OS=isRev&&j.prodSnap&&Array.isArray(j.prodSnap.r)?j.prodSnap:null,DF=OS?icDiff(OS.r,SN.r):null;
    const R0=icRows(j).map((r,i)=>({...r,_i:i,_ck:CK.filter(x=>x.i===i).map(x=>x.t)})).filter(r=>!icSvc(r));if(DF)R0.forEach((r,i)=>{if(DF.ch.has(i))r._rv=DF.ch.get(i)});const ACC=R0.filter(r=>r.acc||icAcc(r));const R=R0.filter(r=>!(r.acc||icAcc(r))).map(r=>({...r}));const fl=R.map(r=>icRowFlags(r,j));
    const mix=fl.some(f=>f.honey)&&fl.some((f,i)=>!f.honey&&!/subframe/i.test(R[i].d||""));const MT=R.map(r=>icMeshType(r,j));
    const mtCnt={};R.forEach((r,i)=>{if(MT[i]&&!fl[i].out)mtCnt[MT[i]]=(mtCnt[MT[i]]||0)+r.q});const mtMain=Object.entries(mtCnt).sort((a,b)=>b[1]-a[1])[0];const oddMT=t=>t&&Object.keys(mtCnt).length>1&&mtMain&&t!==mtMain[0];
    R.forEach((r,i)=>{r._f=fl[i];r._mt=MT[i];F("bold",8.2);r._nm=doc.splitTextToSize(cl(icFixTxt(r.d)||"-"),cols[1][1]-3).slice(0,4);{const [a,b]=icSplitCol(r.col,r,j);r._pc=fitL(a||"-",cols[3][1]-4,9,2);r._mc=/\n/.test(b)?null:fitL(b||"-",cols[4][1]-13,9,2)}r._tl=tagLines(rowSegs(r,fl[i],j,mix,MT[i]));r._mf=MT[i]?mtFit((oddMT(MT[i])||fl[i].out?"» ":"")+MT[i]):null});
    const P=[];R.forEach((r,i)=>{const n=Math.max(1,Math.round(r.q)||1);for(let k=1;k<=n;k++)P.push({r,i,lab:n>1?`${i+1}.${k}`:String(i+1),of:n>1?`${k}/${n}`:""})});
    const profs=[...new Set(R.map(r=>key(icSplitCol(r.col,r,j)[0])).filter(Boolean))];const multi=profs.length>1||R.some(r=>/multi|dual|two.?tone/i.test(r.col)||(svU(r.col).split("/").length>3));
    const honey=IC_HONEY.test(j.product||"")||fl.some(f=>f.honey);const cnt=fn=>fl.reduce((a,f,i)=>a+(fn(f)?(Math.max(1,Math.round(R[i].q)||1)):0),0);
    const nD=cnt(f=>f.dbl&&!f.combo),nS=cnt(f=>f.sleek),nT=cnt(f=>f.tw&&!f.combo),nC=cnt(f=>f.combo&&!f.duet&&!f.p4),nP=cnt(f=>f.p4),nG=cnt(f=>f.ger),nF=cnt(f=>f.fixed),nDu=cnt(f=>f.duet);
    const floors=[...new Set(fl.map(f=>f.fl).filter(Boolean))];
    const mats=icMats(j);const rems=[j.note,(src||{}).notes].filter(Boolean).join(" · ");
    /* warnings strip (wraps to a 2nd line if long) */
    const warns=[];if(CK.length)warns.push([`?? ${CK.length} CHEEZ PAKKI NAHI - PEHLE POOCHHO`,RED]);if(nF)warns.push([`!! ${nF} FIXED MESH (PLEATED NAHI)`,CL.fixed.t]);if(nG)warns.push([`!! ${nG} GERMAN MESH 95 GSM`,CL.ger.t]);if(nP)warns.push([`!! ${nP} 4-PANEL`,CL.p4.t]);
    if(nDu)warns.push([`!! ${nDu} DUET: HONEYCOMB + MESH`,CL.honey.t]);if(nC)warns.push([`!! ${nC} COMBO: HONEYCOMB + MESH EK SAATH`,CL.honey.t]);if(multi)warns.push([`!! MULTI-COLOUR: ${profs.map(p=>p.toUpperCase()).join(" + ")}`,CL.multi.t]);
    if(honey&&mix)warns.push(["!! MIX: HONEYCOMB + MESH",CL.honey.t]);if(nT)warns.push([`!! ${nT} TWO-WAY`,CL.tw.t]);if(nD)warns.push([`!! ${nD} DOUBLE DOOR`,CL.dbl.t]);if(nS)warns.push([`!! ${nS} 10 MM SLEEK BOTTOM`,CL.sleek.t]);
    if(ACC.length)warns.push([`!! ${ACC.length} ADD-ON SAATH ME BHEJNA`,[20,95,60]]);if(floors.length>1)warns.push([`FLOOR-WISE: ${floors.join(" · ")}`,CL.fl.t]);
    const ms=[...new Set(MT.filter(Boolean))];F("bold",ms.join(" | ").length>60?9:10.5);const ml=doc.splitTextToSize(cl(ms.length?ms.join("  |  "):"-"),110)[0];
    const wLines=(()=>{const out=[[]];let x=M+22+doc.getTextWidth(cl(ml))+6;const lim=W-M-30;F("bold",7.6);for(const w of warns){const ww=doc.getTextWidth(cl(w[0]))+6;if(x+ww>lim&&out[out.length-1].length){out.push([]);x=M+20}out[out.length-1].push(w);x+=ww}return out})();
    /* the strips under the order header: checks for the whole order, a revised sheet, pieces taken out */
    const NOTE=[];CK.filter(x=>x.i<0).forEach(x=>NOTE.push(["?? "+x.t,RED]));if(isRev)NOTE.push([`* REVISED SHEET - PURANI SHEET (${new Date(j.prodPrintedAt).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}) HATA DO.${DF&&DF.ch.size?" JO BADLA USPE * LAGA HAI.":""}`,RED]);
    if(DF&&DF.gone.length)NOTE.push(["* YE PIECE AB NAHI BANANA: "+DF.gone.join("  |  "),RED]);if(OS){const X=[];if(OS.due!==SN.due)X.push(`LAGANE KI DATE PEHLE ${OS.due?pdDate(OS.due):"NAHI THI"}`);if(OS.rem!==SN.rem)X.push("REMARKS BADLE HAIN");if(JSON.stringify(OS.mat)!==JSON.stringify(SN.mat))X.push("EXTRA SAMAN BADLA HAI");if(X.length)NOTE.push(["* "+X.join("  |  "),RED])}F("bold",9);const nLines=NOTE.flatMap(([t,c])=>doc.splitTextToSize(cl(t),CW-6).map(l=>[l,c]));const hNote=nLines.length?nLines.length*4.2+4.3:0;
    F("bold",7.4);const rLines=rems?doc.splitTextToSize(cl(rems),CW-20):[];F("bold",7.6);const mLines=(()=>{const o=[[]];let x=21;for(const m of mats){const w=doc.getTextWidth(cl(m.n))+8;if(x+w>CW&&o[o.length-1].length){o.push([]);x=21}o[o.length-1].push([m.n,x]);x+=w}return o.filter(l=>l.length)})();
    const accL=(()=>{F("bold",8);const x0=3+doc.getTextWidth("ADD-ONS / ACCESSORIES · SAATH ME BHEJNA:")+4;let x=x0,n=1;F("bold",8.2);for(const a of ACC){const w=doc.getTextWidth(cl(String(a.d||"").replace(/[{}]/g,""))+"  x  "+(a.q||1)+(a.u&&!/^PCS?$/i.test(a.u)?" "+svU(a.u):""))+11;if(x+w>CW-2&&x>x0){x=x0;n++}x+=w}return n})();
    const hHead=13+5.6+(wLines.length-1)*4.4+(fl.some(f=>f.out)?8.5:0)+hNote;const hFoot=(mLines.length?1+mLines.length*5.4:0)+(rLines.length?rLines.length*3.4+2.8:0)+16+(ACC.length?5.5+accL*5.4:0);
    const need=hHead+6.6+(P.length<=2?P.reduce((a,p)=>a+rowH(p.r),0)+hFoot:P.slice(0,2).reduce((a,p)=>a+rowH(p.r),0));if(y+need>H-8&&y>M+12){doc.addPage();pageHead()}
    const y0=y;let segY=y0;const brk=()=>{doc.setDrawColor(...K);doc.setLineWidth(0.5);doc.rect(M-1,segY-1,CW+2,y-segY+2);doc.addPage();pageHead();segY=y;F("bold",9);T(`${ss} · ${j.customer} (aage)`,M+1,y+3.6);y+=5.5};
    // --- order header ---
    const ss=icSsOf(j)||j.ssNo||"SS-?";const mq=[...rcRecs.values()].filter(x=>x.type==="quote"&&!x.voided&&x.convertedJobId===j.id).sort((a,b)=>String(b.convertedAt||"").localeCompare(String(a.convertedAt||"")))[0];F("bold",14);const sw=Math.max(23,doc.getTextWidth(ss)+8);doc.setFillColor(...K);doc.rect(M,y,sw,11.5,"F");F("bold",14,[255,255,255]);T(ss,M+sw/2,y+7.4,{align:"center"});F("bold",5.2,[220,220,220]);T("PRODUCTION NO.",M+sw/2,y+10.4,{align:"center"});
    let x=M+sw+3;{const c1=fit1(j.customer,W-M-120-x,12,8.4);T(c1,x,y+4.8)}F("bold",8.4);T(j.phone||"",x,y+9.6);{const pw=doc.getTextWidth(cl(j.phone||""))+4;F("normal",7.6,G1);{const ad=cl(`${billNo(j.id)||""} · ${j.address||icArea(j)}`),al=doc.splitTextToSize(ad,W-M-122-x-pw);T((al[0]||"")+(al.length>1?"..":""),x+pw,y+9.6)}}
    const bx=(xx,w,l,v,hl)=>{doc.setDrawColor(...K);doc.setLineWidth(hl?0.8:0.25);doc.rect(xx,y,w,11.5);F("bold",5.6,hl?CL.inst:G1);T(l,xx+2,y+3.4);F("bold",hl?10.5:9.5,hl?CL.inst:K);T(v,xx+2,y+8.9)};
    bx(W-M-118,30,"ORDER DATE",j.orderDate?pdDate(j.orderDate):"-");bx(W-M-86,46,"INSTALLATION DATE",j.dueDate?pdDate(j.dueDate)+(j.dueTime?" "+slotLabel(j.dueTime):""):"FIX NAHI",true);bx(W-M-38,38,"QUOTATION",(mq?rcLabel(mq):j.quoteNo)||"-");
    y+=13;{F("bold",6.4,G1);T("MESH / SYSTEM:",M,y+3.6);F("bold",ms.join(" | ").length>60?9:10.5,nG&&nG===P.length?CL.ger.t:K);T(ml,M+20,y+3.8);
      wLines.forEach((ln_,li)=>{let wx=li?M+20:M+22+(()=>{F("bold",ms.join(" | ").length>60?9:10.5);return doc.getTextWidth(cl(ml))})()+6;ln_.forEach(([t,c])=>{wx+=lab(t,wx,y+3.6+li*4.4,c,7.6)+6})});
      F("bold",8.2);T(`${R.length} item · ${P.length} piece`,W-M,y+3.6,{align:"right"});y+=5.6+(wLines.length-1)*4.4}
    const nO=fl.filter(f=>f.out).length;if(nO){F("bold",10.5,[150,0,0]);const tt=`!! ${nO===R.length?"YE POORA ORDER":nO+" ITEM"} BAHAR SE BANTA HAI (SECURITY MESH / CRYSTAL / FROSTED) - FACTORY ME MAT KAATO`;doc.setDrawColor(0,0,0);doc.setLineWidth(0.9);doc.rect(M,y,CW,7);T(tt,M+3,y+5);y+=8.5}
    if(nLines.length){const bh=nLines.length*4.2+2.8;doc.setDrawColor(...RED);doc.setLineWidth(0.9);doc.rect(M,y,CW,bh);nLines.forEach(([t,c],k)=>{F("bold",9,c);doc.text(t,M+3,y+4.6+k*4.2)});y+=bh+1.5}
    // --- table ---
    head();
    P.forEach((pp,pi2)=>{const r=pp.r,i=pp.i,f=fl[i];const [pc,mc]=icSplitCol(r.col,r,j);const rh=rowH(r);const isLast=pi2===P.length-1;if(y+rh+(isLast?hFoot:0)>H-8){brk();head()}
      /* row background: fixed mesh = poori line shaded; zebra otherwise */
      if(f.fixed){doc.setFillColor(...CL.fixed.f);doc.rect(M,y,CW,rh,"F")}else if(f.ger){doc.setFillColor(...CL.ger.f);doc.rect(M,y,cols[0][1],rh,"F")}else if(i%2){doc.setFillColor(...Z1);doc.rect(M,y,CW,rh,"F")}
      /* left stripe: what kind of piece */
      {const sc=f.fixed?CL.fixed.t:(f.duet||f.combo||(f.p4&&f.P.s!==f.P.m))?CL.honey.t:f.ger?CL.ger.t:f.p4?K:({gold:[150,105,0],blue:[0,60,160],green:[0,110,40],pink:[170,0,80],grey:[70,70,70]}[r.hl]||null);if(sc){doc.setFillColor(...sc);doc.rect(M,y,f.fixed?2.2:1.6,rh,"F")}}
      const mid=y+rh/2+1.5;let x=M;F("bold",10);T(pp.lab,x+cols[0][1]/2+0.6,pp.of?mid-1:mid,{align:"center"});if(pp.of){F("normal",5.8,G1);T(pp.of,x+cols[0][1]/2+0.6,mid+2.8,{align:"center"})}x+=cols[0][1];
      const nm=r._nm,tl=r._tl;const blockH=nm.length*3.4+tl.length*3.25;const by=y+(rh-blockH)/2+2.9;F("bold",8.2,f.fixed?CL.fixed.t:K);if(f.p4||f.combo||f.duet){/* 4-panel / combo / duet: HONEYCOMB aur MESH naam me hi rang se */nm.forEach((ln_,q)=>{let tx=x+1.5;F("bold",8.2);const sp=Math.max(0.9,doc.getTextWidth("A A")-doc.getTextWidth("AA"));String(ln_).split(" ").filter(Boolean).forEach(wd=>{wd.split(/(HONEYCOMB|MESH)/).forEach(pt=>{if(!pt)return;F("bold",8.2,pt==="HONEYCOMB"?CL.honey.t:pt==="MESH"?CL.mesh.t:K);doc.text(pt,tx,by+q*3.4);tx+=doc.getTextWidth(pt)});tx+=sp})})}else T(nm,x+1.5,by);
      tl.forEach((ln_,q)=>{let tx=x+1.5;const ty=by+nm.length*3.4-0.2+q*3.25;ln_.forEach(([t,c],q2)=>{const nx=ln_[q2+1];tx+=lab(t,tx,ty,c,TAGSZ)+(nx&&!/^»/.test(nx[0])?1.3:2.4)})});x+=cols[1][1];
      {const odd=oddMT(MT[i])||f.out;const mf=r._mf;const c=f.out?CL.multi.t:f.fixed?CL.fixed.t:f.ger?CL.ger.t:(f.duet||f.combo||f.k==="honey"||(f.p4&&f.P.s==="H"))?CL.honey.t:odd?CL.multi.t:K;
        if(mf){F("bold",mf.fs,c);T(mf.L,x+1.5,y+(rh-mf.L.length*3.4)/2+2.7)}else{F("bold",9,G1);T("-",x+1.5,y+rh/2+1.4)}}x+=cols[2][1];
      {const L2=r._pc.L;F("bold",r._pc.fs);const sy=y+(rh-L2.length*3.6)/2+2.8;L2.forEach((ln_,q)=>icColTxt(doc,ln_,x+2,sy+q*3.6))}x+=cols[3][1];
      if(/\n/.test(mc)){const [l1,l2]=String(mc).split("\n");const pr=[["MESH",l1.replace(/^MESH\s*/,""),CL.mesh.t],["FABRIC",(l2||"").replace(/^FABRIC\s*/,""),CL.honey.t]];const sy=y+rh/2-1.4;
        pr.forEach(([a,v,c],q)=>{F("bold",6,c);T(a,x+1.6,sy+q*4.4);const lw=doc.getTextWidth(cl(a));let fs=8.6;F("bold",fs);while(fs>6&&doc.getTextWidth(cl(v))>cols[4][1]-lw-4.4){fs-=0.4;F("bold",fs)}icColTxt(doc,v,x+1.6+lw+1.4,sy+q*4.4)})}
      else{const lay=svLayers(r);const tag=lay.f&&!lay.m?["FABRIC",CL.honey.t]:lay.m&&!lay.f?["MESH",CL.mesh.t]:lay.n?["PANEL",[0,90,150]]:null;let x2=x+2;if(tag&&mc){F("bold",5.8,tag[1]);T(tag[0],x+1.6,y+rh/2+1.2);x2=x+1.6+doc.getTextWidth(cl(tag[0]))+1.4}
        const L2=r._mc?r._mc.L:[cl(mc||"-")];F("bold",r._mc?r._mc.fs:9);const sy=y+(rh-L2.length*3.6)/2+2.8;L2.forEach((ln_,q)=>icColTxt(doc,ln_,x2,sy+q*3.6))}x+=cols[4][1];
      if(f.out){F("bold",11,G1);T("-",x+cols[5][1]/2,y+rh/2+1.4,{align:"center"})}else{F("bold",12.5);decT(r.w,x+cols[5][1]/2,y+rh/2+1.6)}x+=cols[5][1];
      if(f.out){F("bold",11,G1);T("-",x+cols[6][1]/2,y+rh/2+1.4,{align:"center"})}else{F("bold",12.5);decT(r.h,x+cols[6][1]/2,y+rh/2+1.6)}x+=cols[6][1];
      if(f.out){F("bold",8.5,[150,0,0]);const spn=cols[7][1]+cols[8][1]+cols[9][1]+cols[10][1];T("MAT KAATO - bahar se aayega",x+spn/2,y+rh/2+1.4,{align:"center"});x+=spn}else{
      for(let k=7;k<9;k++){if(k===8&&icOnlyMesh(r)){F("bold",7,G1);T("NAHI",x+cols[k][1]/2,y+rh/2+0.4,{align:"center"});F("normal",5.6,G1);T("(ONLY MESH)",x+cols[k][1]/2,y+rh/2+3.2,{align:"center"})}
        else tick(x+cols[k][1]/2-2.2,y+rh/2-2.2);x+=cols[k][1]}
      for(const k of [9,10]){tick(x+2,y+rh/2-2.2);doc.setDrawColor(...G2);doc.setLineWidth(0.25);doc.line(x+8,y+rh-2.2,x+cols[k][1]-2,y+rh-2.2);x+=cols[k][1]}}
      doc.setDrawColor(...K);doc.setLineWidth(0.25);let gx=M;cols.forEach(([t,w],k)=>{if(k&&!(f.out&&k>=8))doc.line(gx,y,gx,y+rh);gx+=w});doc.line(M,y,M,y+rh);doc.line(W-M,y,W-M,y+rh);
      if(f.fixed){doc.setDrawColor(...CL.fixed.t);doc.setLineWidth(0.7);doc.rect(M+0.35,y+0.35,CW-0.7,rh-0.7)}if(r._ck.length||r._rv){doc.setDrawColor(...RED);doc.setLineWidth(0.9);doc.setLineDashPattern(r._ck.length?[2.2,1.1]:[],0);doc.rect(M+0.5,y+0.5,CW-1,rh-1);doc.setLineDashPattern([],0)}
      const last=pi2===P.length-1||P[pi2+1].i!==i;doc.setLineWidth(last?0.45:0.15);doc.setDrawColor(...(last?K:G2));doc.line(M,y+rh,W-M,y+rh);y+=rh});
    if(!R.length){F("normal",8.5,G1);T("Item / size nahi likhe — quotation / receipt me size daalo.",M+2,y+5);y+=8}
    // --- extra + remarks + sign (one strip) ---
    if(ACC.length){/* ADD-ONS: alag shaded box, har item ka tick — packing me chhoote nahi */const AC=[20,95,60];F("bold",8);const lab0="ADD-ONS / ACCESSORIES · SAATH ME BHEJNA:";const x0=M+3+doc.getTextWidth(lab0)+4;
      let x=x0,lines=1;for(const a of ACC){const lb=cl(String(a.d||"").replace(/[{}]/g,""))+"  x  "+(a.q||1)+(a.u&&!/^PCS?$/i.test(a.u)?" "+svU(a.u):"");F("bold",8.2);const w=doc.getTextWidth(lb)+11;if(x+w>W-M-2){x=x0;lines++}x+=w}
      const bh=3+lines*5.4;y+=1.5;if(y+bh+16>H-6)brk();doc.setFillColor(232,246,238);doc.setDrawColor(...AC);doc.setLineWidth(0.6);doc.rect(M,y,CW,bh,"FD");doc.setFillColor(...AC);doc.rect(M,y,2,bh,"F");
      F("bold",8,AC);T(lab0,M+3,y+4.9);x=x0;let yy=y;for(const a of ACC){const lb=cl(String(a.d||"").replace(/[{}]/g,""))+"  x  "+(a.q||1)+(a.u&&!/^PCS?$/i.test(a.u)?" "+svU(a.u):"");F("bold",8.2);const w=doc.getTextWidth(lb)+11;if(x+w>W-M-2){x=x0;yy+=5.4}tick(x,yy+1.4);F("bold",8.2,K);T(lb,x+5.8,yy+4.9);x+=w}y+=bh+1}
    if(mLines.length){y+=1;mLines.forEach((l,k)=>{if(!k){F("bold",7.6);T("EXTRA SAMAN:",M,y+3.6)}for(const [n,x] of l){F("bold",7.6);tick(M+x,y+0.4);T(n,M+x+5.6,y+3.6)}y+=5.4})}
    if(rLines.length){y+=0.8;F("bold",7.2,G1);T("REMARKS:",M,y+3.4);F("bold",7.4,K);rLines.forEach((l,k)=>doc.text(l,M+17,y+3.4+k*3.4));y+=rLines.length*3.4+2}
    if(y+15.5>H-6)brk();y+=1;doc.setDrawColor(...K);doc.setLineWidth(0.3);doc.rect(M,y,CW,7);const sc=CW/3;[["Mesh kisne kaati"],["Profile kisne kaati / banayi"],["Check & pack"]].forEach(([a],k)=>{const xx=M+k*sc;if(k)doc.line(xx,y,xx,y+7);F("bold",7);T(a+":",xx+2,y+4.6);const aw=doc.getTextWidth(cl(a+":"));F("normal",7,G2);const room=sc-aw-8;let u=18;while(u>4&&doc.getTextWidth(cl("naam "+"_".repeat(u)+"  date "+"_".repeat(Math.round(u/2))))>room)u--;T("naam "+"_".repeat(u)+"  date "+"_".repeat(Math.round(u/2)),xx+2+aw+3,y+4.6)});y+=7;
    {doc.setDrawColor(...K);doc.setLineWidth(0.3);doc.rect(M,y,CW,7);const cells=[["MATERIAL READY",0.22],["MATERIAL PACKED",0.22],["INSTALLATION HUI (DATE)",0.36],["INSTALLATION DONE",0.20]];let xx=M;cells.forEach(([a,w],k)=>{const cw=CW*w;if(k)doc.line(xx,y,xx,y+7);F("bold",7);if(k===2){T(a+":",xx+2,y+4.6);F("normal",7,G2);T("____ / ____ / 20____",xx+4+doc.getTextWidth(cl(a+":")),y+4.6)}else{tick(xx+2,y+1.3);T(a,xx+8,y+4.6)}xx+=cw});y+=7}
    doc.setDrawColor(...K);doc.setLineWidth(0.5);doc.rect(M-1,segY-1,CW+2,y-segY+2);y+=12;
    if(oi<L.length-1&&y<H-20){doc.setDrawColor(...G2);doc.setLineDashPattern([1.2,1.2],0);doc.setLineWidth(0.2);doc.line(M,y-6,W-M,y-6);doc.setLineDashPattern([],0)}});
  const n=doc.getNumberOfPages();for(let p=1;p<=n;p++){doc.setPage(p);F("italic",6.4,G1);T("Dhage / Assembly: har piece ki line pe jisne dhage daale / assemble kiya wo apna naam likhe aur tick kare.",M,H-3.5);F("normal",6.4,G1);T(`Page ${p} / ${n}`,W-M,H-3.5,{align:"right"})}
  return doc.output("blob")}
/* ---- DHYAAN: har order ki khaas baatein (production + schedule + team file me same) ---- */
const IC_FLAGC={dbl:[0,60,170],tw:[0,115,105],p4:[30,30,30],sleek:[190,80,0],honey:[110,25,150],ger:[160,95,0],fixed:[175,0,0],multi:[160,0,0],acc:[20,95,60],out:[150,0,0]};
function icFlagsOf(j){const R0=icRows(j).filter(r=>!icSvc(r));const ACC=R0.filter(r=>r.acc||icAcc(r));const R=R0.filter(r=>!(r.acc||icAcc(r)));const fl=R.map(r=>icRowFlags(r,j));
  const n=fn=>fl.reduce((a,f,i)=>a+(fn(f)?Math.max(1,Math.round(R[i].q)||1):0),0);const L=[];const add=(c,t,k)=>{if(c)L.push([t,IC_FLAGC[k],k])};
  add(n(f=>f.fixed),`${n(f=>f.fixed)} FIXED MESH`,"fixed");add(n(f=>f.ger),`${n(f=>f.ger)} GERMAN MESH`,"ger");
  fl.forEach((f,i)=>{if(f.p4)add(1,`4-PANEL: SIDE ${f.P.s==="H"?"HONEYCOMB":"MESH"} · BEECH ${f.P.m==="H"?"HONEYCOMB":"MESH"}`,"p4")});
  add(n(f=>f.duet),`${n(f=>f.duet)} DUET (HONEYCOMB + MESH)`,"honey");add(n(f=>f.dbl),`${n(f=>f.dbl)} DOUBLE DOOR`,"dbl");add(n(f=>f.tw),`${n(f=>f.tw)} TWO-WAY`,"tw");add(n(f=>f.sleek),`${n(f=>f.sleek)} SLEEK BOTTOM`,"sleek");
  add(n(f=>f.out),`${n(f=>f.out)} BAHAR SE AATA HAI`,"out");
  {const P=[...new Set(R.map(r=>key(icSplitCol(r.col,r,j)[0])).filter(Boolean))];if(P.length>1)add(1,"MULTI-COLOUR: "+P.map(p=>p.toUpperCase()).join(" + "),"multi")}
  const acc=ACC.map(a=>({n:String(a.d||"").replace(/[{}]/g,"").trim().toUpperCase(),q:a.q||1,u:a.u&&!/^PCS?$/i.test(a.u)?String(a.u).toUpperCase():""})).filter(a=>a.n);
  return {list:L.filter((x,i)=>L.findIndex(y=>y[0]===x[0])===i),acc}}
/* 3D glowing pill for jsPDF (soft glow + drop shadow + top shine) · returns its width */
function icPill3d(doc,x,y,t,rgb,sz){sz=sz||7.2;doc.setFont("helvetica","bold");doc.setFontSize(sz);const s=String(t).replace(/[^\x00-\xFF·]/g,"");const w=doc.getTextWidth(s)+5,h=sz*0.36+2.6,r=h/2;
  const op=o=>{try{doc.setGState(new doc.GState({opacity:o}))}catch(_){}};
  doc.setFillColor(...rgb);for(let k=3;k>=1;k--){op(0.07);doc.roundedRect(x-k*0.55,y-k*0.55,w+k*1.1,h+k*1.1,r+k*0.5,r+k*0.5,"F")}
  op(0.35);doc.setFillColor(0,0,0);doc.roundedRect(x+0.45,y+0.65,w,h,r,r,"F");op(1);
  doc.setFillColor(...rgb);doc.roundedRect(x,y,w,h,r,r,"F");op(0.28);doc.setFillColor(255,255,255);doc.roundedRect(x+0.6,y+0.35,w-1.2,h*0.42,r*0.8,r*0.8,"F");op(1);
  doc.setTextColor(255,255,255);doc.text(s,x+2.5,y+h/2+sz*0.13);return w}
/* lays pills out in lines; returns the height used (draw=false only measures) */
function icPills(doc,x,y,maxW,items,sz,draw){let cx=x,cy=y;const h=(sz||7.2)*0.36+2.6;doc.setFont("helvetica","bold");doc.setFontSize(sz||7.2);
  for(const [t,c] of items){const w=doc.getTextWidth(String(t).replace(/[^\x00-\xFF·]/g,""))+5;if(cx>x&&cx+w>x+maxW){cx=x;cy+=h+2.2}if(draw)icPill3d(doc,cx,cy,t,c,sz);cx+=w+2.4}return cy-y+h}
/* same look for the app (HTML) */
function icFlagsHTML(j){let F;try{F=icFlagsOf(j)}catch(_){return ""}if(!F.list.length&&!F.acc.length)return "";const c=a=>`rgb(${a.join(",")})`;
  return `<div class="svflags">${F.list.map(([t,a])=>`<span style="--c:${c(a)}">${esc(t)}</span>`).join("")}${F.acc.map(a=>`<span class="acc" style="--c:${c(IC_FLAGC.acc)}">＋ ${esc(a.n)} × ${esc(String(a.q))}${a.u?" "+esc(a.u):""}</span>`).join("")}</div>`}
/* Kaam card / schedule: glowing flags + add-ons from the quotation as tap-to-tick chips (job.accOk keeps which add-on is packed) */
function icAccState(j){let F={list:[],acc:[]};try{F=icFlagsOf(j)}catch(_){}const ok=(j&&j.accOk)||{};return {F,ok,pend:F.acc.filter((a,i)=>!ok[i]).length}}
function icJobFlagsHTML(j,can){const {F,ok}=icAccState(j);if(!F.list.length&&!F.acc.length)return "";const c=a=>`rgb(${a.join(",")})`;
  return `<div class="svflags">${F.list.map(([t,a])=>`<span style="--c:${c(a)}">${esc(t)}</span>`).join("")}${F.acc.length?`<em class="svacl">Add-ons ${F.acc.filter((a,i)=>ok[i]).length}/${F.acc.length}:</em>`:""}${F.acc.map((a,i)=>`<button type="button" class="svacc ${ok[i]?"ok":""}" data-jacc="${esc(j.id)}|${i}" aria-pressed="${!!ok[i]}" ${can?"":"disabled"}>${ok[i]?"✓":"＋"} ${esc(a.n)} × ${esc(String(a.q))}${a.u?" "+esc(a.u):""}</button>`).join("")}</div>`}
/* after a material / add-on tick: say what is left, celebrate when everything for the site is ready */
function icReadyNote(id,label,ok){const j=jobs.get(id);if(!j)return;const mp=(j.materials||[]).filter(m=>!m.ok).length;const {F,pend}=icAccState(j);const left=mp+pend;
  if(!ok){toast(`${label} wapas pending`);return}
  if(!left){try{celebrate("✅",`${String(j.customer||"").replace(/\s+-\s+.*$/,"")}: sab saman poora`,`Material${F.acc.length?" + "+F.acc.length+" add-on":""} ready · ab team ko bhej sakte ho`)}catch(_){toast("✅ Sab saman poora · ready")}
    try{if(typeof notify==="function")notify("✅ Sab saman poora",`${j.customer} · ${billNo(j.id)}`)}catch(_){}}
  else toast(`✓ ${label} ready · ${left} aur baaki`)}
document.addEventListener("click",async e=>{const b=e.target.closest("[data-jacc]");if(!b||b.disabled)return;const [id,i]=b.dataset.jacc.split("|");const j=jobs.get(id);if(!j)return;
  const ok={...(j.accOk||{})};ok[i]=!ok[i];if(!ok[i])delete ok[i];b.disabled=true;const F=icAccState(j).F;if(await jobUpdate(id,{accOk:ok},null))icReadyNote(id,(F.acc[+i]||{n:"Add-on"}).n,!!ok[i]);renderMain()});
