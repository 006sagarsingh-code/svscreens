/* ===== SV SCREENS · SIGNATURE DOCUMENT v3 (quotation / advance receipt / final receipt) =====
   Visual layer only. Every number comes from Lekha's own rcCalc(d) / rcAdvPlan(d); nothing is recalculated here.
   Pages: Cover · Commercial sheet (+ continuation) · Terms, warranty & payment · Technical drawings (3 per page) · Back cover (Sanskrit blessing) — on every document: quotation, advance receipt and final receipt (Sagar, 27 Dec 2026).
   Design brief: SV_Screens_Quotation_Redesign_Prompt (Dec 2026). Falls back to the classic template PDF if anything fails (build_team.py hook). */
async function rcPdfLux(d){
  const P=await loadPdfLib();const C=rcCalc(d);const isQ=d.type==="quote",isF=d.type==="final";
  const doc=await P.PDFDocument.create();doc.setTitle(`SV Screens ${isQ?"Quotation":isF?"Final Payment Receipt":"Advance Receipt"} ${rcLabel(d)}`);doc.setAuthor("SV SCREENS");doc.setCreator("SV Screens OS");
  const ff=async n=>{const r=await fetch("rcpt/"+n);if(!r.ok)throw new Error("font "+n);return new Uint8Array(await r.arrayBuffer())};
  let R,S,B,I,C6,C7,CI;
  {const fk=await loadFontkit();doc.registerFontkit(fk);
    const [a,b,c,e,f,g,h]=await Promise.all(["inter-400.ttf","inter-600.ttf","inter-700.ttf","inter-400i.ttf","cormorant-600.ttf","cormorant-700.ttf","cormorant-500i.ttf"].map(ff));
    [R,S,B,I,C6,C7,CI]=await Promise.all([a,b,c,e,f,g,h].map(x=>doc.embedFont(x,{subset:true})))}
  let LOGO=null;try{const r=await fetch("../logo.png");if(r.ok)LOGO=await doc.embedPng(new Uint8Array(await r.arrayBuffer()))}catch(_){}
  try{await loadQrLib()}catch(_){}
  /* ---------- units, colours, primitives ---------- */
  const mm=v=>v*2.834646;const W=595.28,H=841.89,MX=mm(12),CW=W-2*MX;
  const hex=h=>{const n=parseInt(h.slice(1),16);return P.rgb((n>>16&255)/255,(n>>8&255)/255,(n&255)/255)};
  const mix=(a,b,t)=>{const A=parseInt(a.slice(1),16),Bn=parseInt(b.slice(1),16);const c=k=>Math.round(((A>>k)&255)*(1-t)+((Bn>>k)&255)*t);return P.rgb(c(16)/255,c(8)/255,c(0)/255)};
  const K={ink:hex("#16120d"),ink2:hex("#221c14"),gold:hex("#b8913d"),gold2:hex("#d9b768"),gold3:hex("#8a6a2a"),cream:hex("#f6efe0"),cream2:hex("#fbf7ee"),paper:hex("#fffdf8"),line:hex("#e7dcc4"),line2:hex("#efe6d3"),text:hex("#2a241b"),muted:hex("#7b705f"),
    white:P.rgb(1,1,1),wa:hex("#25D366"),green:hex("#1f8f5f"),red:hex("#b4503c"),amberBg:hex("#fdf1d8"),amberTx:hex("#9a6b12"),amberBd:hex("#efd39b"),svcBg:hex("#fdf6e6"),svcTx:hex("#6b4e10"),
    d1:hex("#efe6d2"),d2:hex("#d8cdb6"),d3:hex("#9d927c"),d4:hex("#a49a86"),d5:hex("#b3a891"),d6:hex("#cfc4ad"),d7:hex("#8c826f"),kpi1:hex("#2a2218"),kpi2:hex("#1d1811"),why:hex("#231d15")};
  const clean=s=>String(s??"").replace(/[{}]/g,"").replace(/[^\x20-\x7E -ſ‐-⁄₹←-↓★✓•…×−]/g,"").replace(/\s+/g," ").trim();
  const U=s=>clean(String(s||"").toUpperCase());
  const N2f=n=>N2.format(n);const money=p=>"₹ "+N2f((p||0)/100);const money0=p=>"₹ "+N2f((p||0)/100).replace(/\.00$/,"");const amt=p=>N2f((p||0)/100);
  const num=v=>{const n=Number(v)||0;return Number.isInteger(n)?String(n):String(Math.round(n*100)/100)};
  const wOf=(s,f,sz,ls)=>{s=clean(s);return f.widthOfTextAtSize(s,sz)+(ls||0)*Math.max(0,s.length-1)};
  /* text: a=l|c|r, ls=letter-spacing in pt (PDF Tc, keeps words copyable), max=shrink to fit then ellipsis */
  const T=(pg,s,x,y,sz,f,o={})=>{s=clean(s);if(!s)return 0;f=f||R;let size=sz,ls=o.ls||0;
    if(o.max){while(size>(o.min||5)&&wOf(s,f,size,ls*size/sz)>o.max)size-=0.1;ls=ls*size/sz;while(s.length>1&&wOf(s,f,size,ls)>o.max)s=s.slice(0,-2).trim()+"…"}
    const w=wOf(s,f,size,ls);const x0=o.a==="r"?x-w:o.a==="c"?x-w/2:x;
    if(ls)pg.pushOperators(P.setCharacterSpacing(ls));
    pg.drawText(s,{x:x0,y,size,font:f,color:o.c||K.text,opacity:o.op,rotate:o.rot?P.degrees(o.rot):undefined});
    if(ls)pg.pushOperators(P.setCharacterSpacing(0));return w};
  const wrap=(s,f,sz,max,ls)=>{const words=clean(s).split(" ").filter(Boolean),L=[];let cur="";for(const w of words){const n=cur?cur+" "+w:w;if(wOf(n,f,sz,ls)>max&&cur){L.push(cur);cur=w}else cur=n}if(cur)L.push(cur);return L};
  const rect=(pg,x,y,w,h,o={})=>pg.drawRectangle({x,y,width:w,height:h,...o});
  const ln=(pg,x1,y1,x2,y2,th,c,o={})=>pg.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},thickness:th||0.5,color:c||K.line,dashArray:o.dash,opacity:o.op});
  const circ=(pg,x,y,r,o={})=>pg.drawCircle({x,y,size:r,...o});
  /* rounded rect (x,y = bottom-left) */
  const rr=(pg,x,y,w,h,r,o={})=>{r=Math.min(r,w/2,h/2);if(r<=0.01)return rect(pg,x,y,w,h,o);
    const p=`M ${r} 0 H ${w-r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h-r} A ${r} ${r} 0 0 1 ${w-r} ${h} H ${r} A ${r} ${r} 0 0 1 0 ${h-r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;
    pg.drawSvgPath(p,{x,y:y+h,color:o.color,borderColor:o.borderColor,borderWidth:o.borderWidth||0,opacity:o.opacity,borderOpacity:o.borderOpacity})};
  /* polygon in page coordinates */
  const poly=(pg,pts,o={})=>{const p=pts.map((q,i)=>`${i?"L":"M"} ${q[0].toFixed(2)} ${(-q[1]).toFixed(2)}`).join(" ")+" Z";pg.drawSvgPath(p,{x:0,y:0,color:o.color,borderColor:o.borderColor,borderWidth:o.borderWidth||0,opacity:o.opacity})};
  /* horizontal gradient by strips */
  const grad=(pg,x,y,w,h,stops,n)=>{n=n||48;for(let i=0;i<n;i++){const t=(i+0.5)/n;let k=0;while(k<stops.length-2&&t>stops[k+1][0])k++;const [t0,c0]=stops[k],[t1,c1]=stops[k+1];rect(pg,x+w*i/n,y,w/n+0.4,h,{color:mix(c0,c1,Math.min(1,Math.max(0,(t-t0)/(t1-t0))))})}};
  /* clickable link */
  const link=(pg,x,y,w,h,url)=>{try{const ctx=doc.context;const a=ctx.obj({Type:"Annot",Subtype:"Link",Rect:[x,y,x+w,y+h],Border:[0,0,0],A:{Type:"Action",S:"URI",URI:P.PDFString.of(url)}});pg.node.addAnnot(ctx.register(a))}catch(_){}};
  /* ---------- line icons (Lucide style, 24 grid) ---------- */
  const IC={phone:["M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"],
    wa:["M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z","M9.2 8.6c.3 1.9 2.2 4 4.3 4.6l.9-.9 1.6.7-.3 1.2c-3.3.2-6.4-2.8-6.6-6.1l1.2-.4.8 1.5z"],
    mail:[["r",2,4,20,16,2],"M22 6 12 13 2 6"],globe:[["c",12,12,10],"M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"],
    pin:["M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z",["c",12,10,3]],cal:[["r",3,4,18,18,2],"M16 2v4M8 2v4M3 10h18"],
    ruler:["M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z","M14.5 12.5l2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"],
    truck:["M1 3h15v13H1zM16 8h4l3 3v5h-7z",["c",5.5,18.5,2.5],["c",18.5,18.5,2.5]],
    tool:["M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"],
    drop:["M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"],box:["M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z","M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"],
    shield:["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z","M9 12l2 2 4-4"],x:[["c",12,12,10],"M15 9l-6 6M9 9l6 6"],clock:[["c",12,12,10],"M12 6v6l4 2"],
    check:["M22 11.08V12a10 10 0 1 1-5.93-9.14","M22 4 12 14.01l-3-3"],bank:["M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7z"],rupee:["M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10"],
    hammer:["M15 12l-8.5 8.5a2.12 2.12 0 1 1-3-3L12 9","M17.64 15 22 10.64M20.91 11.7l-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"],
    team:["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2",["c",9,7,4],"M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"],award:[["c",12,8,6],"M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"],
    factory:["M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z","M17 18h1M12 18h1M7 18h1"],
    headset:["M3 18v-6a9 9 0 0 1 18 0v6","M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"],
    info:[["c",12,12,10],"M12 16v-4M12 8h.01"],file:["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6M16 13H8M16 17H8"],layers:["M12 2l10 5-10 5L2 7z","M2 17l10 5 10-5M2 12l10 5 10-5"],
    user:["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2",["c",12,7,4]],sparkle:["M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"]};
  const icPath=e=>{if(typeof e==="string")return e;if(e[0]==="c"){const [,cx,cy,r]=e;return `M ${cx-r} ${cy} a ${r} ${r} 0 1 0 ${2*r} 0 a ${r} ${r} 0 1 0 ${-2*r} 0`}
    const [,x,y,w,h,r]=e;return `M ${x+r} ${y} H ${x+w-r} A ${r} ${r} 0 0 1 ${x+w} ${y+r} V ${y+h-r} A ${r} ${r} 0 0 1 ${x+w-r} ${y+h} H ${x+r} A ${r} ${r} 0 0 1 ${x} ${y+h-r} V ${y+r} A ${r} ${r} 0 0 1 ${x+r} ${y} Z`};
  /* icon centred at (cx,cy), size in pt */
  const icon=(pg,n,cx,cy,size,c,sw,op)=>{const L=IC[n];if(!L)return;const s=size/24;for(const e of L)pg.drawSvgPath(icPath(e),{x:cx-size/2,y:cy+size/2,scale:s,borderColor:c||K.gold,borderWidth:sw||2,borderLineCap:P.LineCapStyle.Round,borderOpacity:op})};
  /* 3D badge: soft drop shadow, spherical shading, rim and glossy highlight, then the line icon */
  const toHex=c=>typeof c==="string"?c:"#"+[c.red,c.green,c.blue].map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join("");
  const badge=(pg,n,cx,cy,r,bg,fg,isz,o={})=>{const h=toHex(bg);const dark=parseInt(h.slice(1,3),16)+parseInt(h.slice(3,5),16)+parseInt(h.slice(5,7),16)<240;
    circ(pg,cx+r*0.04,cy-r*0.2,r*1.06,{color:P.rgb(0,0,0),opacity:o.onDark?0.35:0.12});circ(pg,cx,cy-r*0.09,r*1.01,{color:P.rgb(0,0,0),opacity:o.onDark?0.3:0.12});
    circ(pg,cx,cy,r,{color:mix(h,"#000000",dark?0.35:0.16)});const N=14;for(let k=0;k<=N;k++){const t=k/N;circ(pg,cx-r*0.26*t,cy+r*0.28*t,r*(0.95-0.78*t),{color:mix(h,dark?"#8a7552":"#ffffff",(dark?0.55:0.5)*t*t+0.08*t)})}
    if(o.ring)circ(pg,cx,cy,r-o.ring/2,{borderColor:K.gold,borderWidth:o.ring});else circ(pg,cx,cy,r-0.2,{borderColor:P.rgb(1,1,1),borderWidth:0.4,borderOpacity:dark?0.18:0.5});
    pg.drawEllipse({x:cx-r*0.18,y:cy+r*0.46,xScale:r*0.52,yScale:r*0.24,color:P.rgb(1,1,1),opacity:dark?0.14:0.42});
    icon(pg,n,cx+r*0.04,cy-r*0.07,isz||r*1.15,P.rgb(0,0,0),2.4,0.22);icon(pg,n,cx,cy,isz||r*1.15,fg,2.2)};
  const pill=(pg,s,x,y,o={})=>{const sz=o.sz||5.6,f=o.f||B,ls=o.ls??0.34;const w=wOf(s,f,sz,ls)+(o.icon?sz*1.6:0)+mm(3.6),h=o.h||sz+mm(1.7);const x0=o.a==="r"?x-w:o.a==="c"?x-w/2:x;
    rr(pg,x0,y,w,h,h/2,{color:o.bg||K.amberBg,borderColor:o.bd,borderWidth:o.bd?0.55:0,opacity:o.op});let tx=x0+mm(1.8);if(o.icon){icon(pg,o.icon,tx+sz*0.55,y+h/2,sz*1.2,o.ic||o.c,2.4);tx+=sz*1.6}
    T(pg,s,tx,y+h/2-sz*0.36,sz,f,{c:o.c||K.amberTx,ls});return w};
  /* small caps label + icon + line to the right (section title) */
  const secT=(pg,s,x,y,ic,w)=>{let tx=x;if(ic){icon(pg,ic,x+mm(1.7),y+2.4,mm(3.4),K.gold);tx+=mm(5.9)}const tw=T(pg,U(s),tx,y,7,B,{c:K.gold3,ls:7*0.26});ln(pg,tx+tw+mm(2.5),y+2.4,x+w,y+2.4,0.57,K.line)};
  /* ---------- document data ---------- */
  const label=rcLabel(d);const dateS=rcDate(d.date);const validTill=rcDate(addDay(d.date||today(),30));const adv=rcAdvPlan(d);
  const band=String(d.band||"").split(/\s+-\s+/).map(s=>s.trim()).filter(Boolean);const bandName=band[0]||"";
  const exec=d.exec||d.mBy||"";const title=k=>String(k||"").toLowerCase().replace(/\b([a-z])/g,m=>m.toUpperCase());
  const phoneS=p=>{const f=fmtPhone(p||"");return f.replace(/\+91-/g,"+91 ")};
  const cust=(()=>{let n=String(d.customer||"").trim();const t=String(d.title||"").trim();if(t&&n&&!new RegExp("^"+t.replace(".","\\.?")+"\\b","i").test(n))n=t+" "+n;return U(n)})();
  const addr=(()=>{const l1=[d.hno,d.street,d.area].map(x=>clean(x)).filter(Boolean),l2=[d.city,d.state].map(x=>clean(x)).filter(Boolean);
    if(l1.length||l2.length){const a=l1.join(", "),b=l2.join(", ")+(d.pin?(l2.length?" – ":"")+clean(d.pin):"");return {lines:[a&&b?a+",":a,b].filter(Boolean),short:[d.area,d.city].map(clean).filter(Boolean).join(", ")+(d.pin?" – "+clean(d.pin):"")}}
    const a=String(d.addr||"").split(/\n+/).map(clean).filter(Boolean).join(", ");return {lines:a?[a]:[],short:a}})();
  const docTitle=isQ?"QUOTATION":isF?"FINAL PAYMENT RECEIPT":"ORDER CONFIRMATION";const docSub=isQ?(d.optOf?`(OPTION ${d.optOf.L} · ${U(d.optOf.n)} MESH)`:""):isF?"":"(ADVANCE RECEIPT)";
  const metaL=[[isQ?"QUOTATION NO.":d.os?"ORDER NO.":"RECEIPT NO.",label],["DATE",dateS],isQ?["VALID TILL",validTill]:["INSTALLATION",d.iDate?rcDate(d.iDate):(isF?dateS:"WITHIN 7 DAYS")]];
  const rows=C.rows,main=svFloorSort(rows.filter(r=>r.isA)),acc=rows.filter(r=>!r.isA);
  /* one quotation · 2–4 mesh options (customer chooses by budget). Every option total is Lekha's own rcCalc on that option. */
  const OPT=isQ?svOpts(d):null;const optRow=(r,o)=>o.C?o.C.rows[C.rows.indexOf(r)]:null;const optMin=OPT?Math.min(...OPT.map(o=>o.C?o.C.grand:Infinity)):0;
  const FLW=main.some(r=>String(r.fl||"").trim());
  const CAP=(()=>{if(OPT)return "MESH OPTIONS · JINDAL ALUMINIUM SECTIONS";const fam=r=>{const k=svKind(r);return k==="door"||k==="window"||k==="fixed"?"M:"+svRowMesh(r,d.band):k};const F=[...new Set(main.map(fam))];
    if(F.length>1)return "MIXED SYSTEMS · JINDAL ALUMINIUM SECTIONS";if(F.length===1&&/^M:./.test(F[0])){const k=F[0].slice(2);if(svMeshOf(d.band)!==k&&svMeshBand(k))return svMeshBand(k).split(/\s+-\s+/).map(U).join(" · ")}return band.length?band.map(U).join(" · "):""})();
  const nPcs=main.reduce((a,r)=>a+(Number(r.q)||1),0);
  const unitOf=r=>{const u=String(r.u||"").toUpperCase().replace(/\s/g,"");if(r.isA)return "SQ.FT";if(/^(RFT|MTR|SET|PC|PCS)$/.test(u))return u==="PCS"?"PC":u;return "PC"};
  const qtyUnit=(q,u)=>u==="PC"||u==="SQ.FT"?(Number(q)>1?"PCS":"PC"):u;
  const minOf=r=>r.min??rcMin(r.d);const minApplied=r=>r.isA&&!r.ov&&r.w>0&&r.h>0&&rcSlabFt(r.w)*rcSlabFt(r.h)<minOf(r)-1e-9;
  const inch=cm=>(cm/2.54).toFixed(1)+"″";
  const descOf=r=>U(String(r.d||"").replace(/\s+-\s+/g," · "));
  const sil=C.sil||0;
  const prods=(()=>{try{return rcProds(d)}catch(_){return []}})();
  const WP=prods.map(k=>{try{return {k,...wcProd(k)}}catch(_){return null}}).filter(Boolean);
  const wy=WP.reduce((a,p)=>Math.max(a,Number(p.fy)||0),0),myy=WP.reduce((a,p)=>Math.max(a,Number(p.my)||0),0)||wy;
  const fabricP=WP.some(p=>p.k==="hc"||p.k==="duet"),onlyRigid=WP.length&&WP.every(p=>p.k==="cry"||p.k==="sec");
  const pages=[];const newPage=()=>{const pg=doc.addPage([W,H]);pages.push(pg);return pg};
  const logo=(pg,cx,cy,w)=>{if(!LOGO)return 0;const sc=w/LOGO.width;const h=LOGO.height*sc;pg.drawImage(LOGO,{x:cx-w/2,y:cy-h/2,width:w,height:h});return h};
  const logoH=w=>LOGO?LOGO.height*w/LOGO.width:0;
  /* ---------- shared pieces ---------- */
  const frame=pg=>{const i=mm(7);rect(pg,i,i,W-2*i,H-2*i,{borderColor:K.gold,borderWidth:1});const j=i+mm(1.6);rect(pg,j,j,W-2*j,H-2*j,{borderColor:K.gold,borderWidth:0.42,borderOpacity:0.55});
    [[i,i],[W-i,i],[i,H-i],[W-i,H-i]].forEach(([x,y])=>circ(pg,x,y,mm(1.1),{color:K.gold}))};
  const orn=(pg,cx,y)=>{const L=mm(28);for(let k=0;k<20;k++){const t=k/20;ln(pg,cx-mm(2)-L+L*t,y,cx-mm(2)-L+L*(t+0.05)+0.2,y,0.57,K.gold,{op:t});ln(pg,cx+mm(2)+L*t,y,cx+mm(2)+L*(t+0.05)+0.2,y,0.57,K.gold,{op:1-t})}
    const r=mm(1.15);poly(pg,[[cx,y+r],[cx+r,y],[cx,y-r],[cx-r,y]],{color:K.gold})};
  const phoneRow=(pg,cx,y,o)=>{/* centred: [wa][phone] +91 76786 16311    [phone] +91 82871 43448 */
    const sz=o.sz||8.4,sz2=o.sz2||sz,isz=sz*1.25,gap=mm(1.6);const p1="+91 76786 16311",p2="+91 82871 43448";
    const w1=isz*2+gap*2+wOf(p1,B,sz),w2=isz+gap+wOf(p2,S,sz2);const tot=w1+mm(6)+w2;let x=cx-tot/2;
    icon(pg,"wa",x+isz/2,y+sz*0.34,isz,K.wa,2.2);link(pg,x,y-2,isz,isz+2,"https://wa.me/917678616311");x+=isz+gap*0.6;icon(pg,"phone",x+isz/2,y+sz*0.34,isz,K.gold2,2.2);x+=isz+gap;
    T(pg,p1,x,y,sz,B,{c:o.c1||K.d1});link(pg,x,y-2,wOf(p1,B,sz),sz+3,"tel:+917678616311");x+=wOf(p1,B,sz)+mm(6);
    icon(pg,"phone",x+isz/2,y+sz2*0.34,isz,K.gold2,2.2);x+=isz+gap;T(pg,p2,x,y,sz2,S,{c:o.c2||K.d1});link(pg,x,y-2,wOf(p2,S,sz2),sz2+3,"tel:+918287143448")};
  const ADDR="Plot No. 288, Road No. 2, Silver Oak Farms, Link Road, Mehrauli–Gurgaon Road, Ghitorni, New Delhi – 110030";
  /* ---------- 1 · COVER (quotation, advance receipt, final receipt) ---------- */
  {const pg=newPage();rect(pg,0,0,W,H,{color:K.ink});frame(pg);let y=H-mm(24);
    if(LOGO){const lw=mm(44),lh=logoH(lw);logo(pg,W/2,y-lh/2,lw);y-=lh}else{T(pg,"SV SCREENS",W/2,y-30,30,C6,{a:"c",c:K.gold2,ls:6});y-=40}
    y-=mm(3)+7.6;T(pg,"LUXURY CRAFTED PROTECTION",W/2,y,7.6,R,{a:"c",c:K.gold2,ls:7.6*0.42});
    y-=mm(6);orn(pg,W/2,y);y-=mm(5)+34;{const ct=isQ?"QUOTATION":isF?"PAYMENT RECEIPT":"ORDER CONFIRMED";T(pg,ct,W/2+40*0.16,y,40,C6,{a:"c",c:K.white,ls:40*0.32,max:W-mm(36),min:22})}
    const fam=(()=>{const f=[...new Set(main.map(r=>U(String(r.d||"").split(/\s+-\s+|\(/)[0])).filter(Boolean))];if(f.length===1){const x=f[0];return /S$/.test(x)?x:x+"S"}return f.length?"BESPOKE HOME PROTECTION":""})();
    y-=mm(4)+8.6;T(pg,[isQ?null:(isF?"FINAL · FULL SETTLEMENT":"ADVANCE RECEIPT"),fam,OPT?`${OPT.length} MESH OPTIONS`:(CAP.split(" · ")[0]||bandName)].filter(Boolean).join(" · ")||"BESPOKE HOME PROTECTION SYSTEMS",W/2,y,8.6,S,{a:"c",c:K.gold2,ls:8.6*0.24,max:W-mm(50)});
    y-=mm(1.5)+8;T(pg,isQ?"Custom-made to your home · Measured on site · Installed by our own team":`${nPcs||C.units} custom-made units · ${num(C.area)} sq.ft · Measured on site · Installed by our own team`,W/2,y,8,I,{a:"c",c:K.d4,max:W-mm(40)});
    y-=mm(14);T(pg,isQ?"PREPARED EXCLUSIVELY FOR":"ISSUED TO",W/2,y,7,R,{a:"c",c:K.gold,ls:7*0.4});y-=mm(2)+22;T(pg,cust||"VALUED CUSTOMER",W/2,y,25,C6,{a:"c",c:K.white,ls:1,max:W-mm(50),min:14});
    {y-=mm(2.5)+8.2;const sz=8.2,isz=sz*1.25;const ph=d.phone?phoneS(d.phone):"",ad=addr.short;let parts=[];if(ph)parts.push(["phone",ph]);if(ad)parts.push(["pin",ad]);
      const ws=parts.map(([,s])=>isz+mm(1.5)+Math.min(wOf(s,R,sz),mm(110)));const tot=ws.reduce((a,b)=>a+b,0)+mm(5)*(parts.length-1);let x=W/2-tot/2;
      parts.forEach(([ic,s],i)=>{icon(pg,ic,x+isz/2,y+sz*0.34,isz,K.gold2,2);T(pg,s,x+isz+mm(1.5),y,sz,R,{c:K.d2,max:mm(110)});x+=ws[i]+mm(5)})}
    {y-=mm(13);const kw=(W-mm(44)-mm(10))/3,kh=mm(25);const tiles=!isQ?[["PROJECT VALUE",money0(C.grand),C.gstPct?`INCL. GST @ ${C.gstPct}%`:"AS PER QUOTATION"],[isF?"TOTAL RECEIVED":"ADVANCE RECEIVED",money0(C.recv),"THANK YOU"],(C.due<0?["EXTRA RECEIVED",money0(-C.due),"KEPT AS ADVANCE"]:["BALANCE DUE",C.due>0?money0(C.due):"NIL",C.due>0?(isF?"PAYABLE NOW":"ON INSTALLATION DAY"):"NO DUES"])]:[["PIECES",String(nPcs||C.units),"CUSTOM UNITS"],["TOTAL AREA",num(C.area)+" SQ.FT","CHARGEABLE"],(OPT?["OPTIONS FROM",money0(optMin),`${OPT.length} MESH OPTIONS · + GST`]:["PROJECT VALUE",money0(C.grand),C.gstPct?`INCL. GST @ ${C.gstPct}%`:"+ GST @ 18% EXTRA"])];
      tiles.forEach(([a,b,c],i)=>{const x=mm(22)+i*(kw+mm(5)),yb=y-kh;for(let k=0;k<12;k++)rect(pg,x,yb+kh*k/12,kw,kh/12+0.3,{color:mix("#1d1811","#2a2218",k/11)});
        rect(pg,x,yb,kw,kh,{borderColor:K.gold,borderWidth:0.7,borderOpacity:0.7});rect(pg,x,yb+kh-mm(0.8),kw,mm(0.8),{color:K.gold});
        T(pg,a,x+kw/2,y-mm(5)-6.6,6.6,R,{a:"c",c:K.gold2,ls:6.6*0.3});T(pg,b,x+kw/2,y-mm(5)-6.6-mm(2.5)-14,15,S,{a:"c",c:(isQ?i===2:i===1)?K.gold2:K.white,max:kw-10});T(pg,c,x+kw/2,yb+mm(4.4),6.6,R,{a:"c",c:K.d3,ls:0.4})});y-=kh}
    {y-=mm(11);const cw=(W-mm(44))/3;metaL.forEach(([a,b],i)=>{const cx=mm(22)+cw*i+cw/2;T(pg,a,cx,y-6.4,6.4,R,{a:"c",c:K.gold,ls:6.4*0.3});T(pg,b,cx,y-6.4-mm(1.4)-10,10,S,{a:"c",c:K.white,max:cw-mm(4)})})}
    if(!isQ){/* payment progress */const pct=C.grand>0?Math.max(0,Math.min(1,C.recv/C.grand)):1,bx=mm(22),bw=W-mm(44),bh=mm(2.6);let py=y-mm(15)-mm(6);
      T(pg,`PAYMENT PROGRESS · ${Math.round(pct*100)}% RECEIVED`,W/2,py+mm(4),6.4,R,{a:"c",c:K.gold,ls:6.4*0.3});
      rr(pg,bx,py-bh,bw,bh,bh/2,{color:K.why,borderColor:K.gold3,borderWidth:0.5});if(pct>0)grad(pg,bx,py-bh,Math.max(bh,bw*pct),bh,[[0,"#8a6a2a"],[0.5,"#d9b768"],[1,"#f2d98f"]],30);
      T(pg,`RECEIVED ${money0(C.recv)}`,bx,py-bh-mm(3.2)-6,6.8,S,{c:K.d1});T(pg,C.due>0?`BALANCE ${money0(C.due)}`:C.due<0?`EXTRA ${money0(-C.due)} · KEPT AS ADVANCE`:"NO DUES",bx+bw,py-bh-mm(3.2)-6,6.8,S,{a:"r",c:C.due>0?K.gold2:K.d1});
      if(isF&&C.due<=0){const ss=0.78,sr=59.5*ss,sy=py-bh-mm(9)-sr;paidSeal(pg,W/2,sy,ss,dateS);T(pg,d.iDate?`Installed on ${rcDate(d.iDate)} · Your warranty is active from this date`:"Your warranty is active from the date of installation",W/2,sy-sr-mm(5),7.4,I,{a:"c",c:K.d4})}
      else{const ny=py-bh-mm(16);T(pg,isF?"Kindly clear the balance to complete your order.":"Balance is payable on the day of installation, after you see the finished work.",W/2,ny,7.6,I,{a:"c",c:K.d4,max:W-mm(50)})}}
    {const fy=mm(15)+mm(5)+7.2+mm(2.2)+8.4+mm(5);ln(pg,mm(22),fy,W-mm(22),fy,0.57,K.gold,{op:0.6});phoneRow(pg,W/2,fy-mm(5)-8.4,{sz:8.4,sz2:8.4});
      const yy=fy-mm(5)-8.4-mm(2.2)-7.2,sz=7.2,isz=sz*1.3;const parts=[["mail","info@svscreens.in"],["globe","www.svscreens.in"],["pin","Ghitorni, New Delhi – 110030"]];const ws=parts.map(([,s])=>isz+mm(1.3)+wOf(s,R,sz));let x=W/2-(ws.reduce((a,b)=>a+b,0)+mm(5)*2)/2;
      parts.forEach(([ic,s],i)=>{icon(pg,ic,x+isz/2,yy+sz*0.34,isz,K.d3,2);T(pg,s,x+isz+mm(1.3),yy,sz,R,{c:K.d3});x+=ws[i]+mm(5)})}}
  /* ---------- shared header / band / footer for paper pages ---------- */
  const header=(pg,full,cont)=>{const hh=full?mm(28):mm(25);rect(pg,0,0,W,H,{color:K.paper});rect(pg,0,H-hh,W,hh,{color:K.ink});
    grad(pg,0,H-hh,W,mm(1.2),[[0,"#8a6a2a"],[0.5,"#d9b768"],[1,"#8a6a2a"]],40);
    const lw=full?mm(19):mm(13);const cy=H-hh/2+mm(0.6);let x=MX;if(LOGO){logo(pg,x+lw/2,cy,lw);x+=lw+(full?mm(5):mm(4))}
    const bs=full?21:16;const blockH=full?bs+mm(1.8)+6.6+mm(2)+6.5*2.4:bs+mm(1.8)+6.6;let ty=cy+blockH/2-bs*0.78;
    T(pg,"SV SCREENS",x,ty,bs,C6,{c:K.gold2,ls:bs*0.2});ty-=mm(1.8)+6.6;T(pg,"LUXURY CRAFTED PROTECTION",x,ty,6.6,R,{c:K.d2,ls:6.6*0.38});
    if(full){ty-=mm(2)+6.5;icon(pg,"pin",x+mm(1.4),ty+2.6,mm(2.8),K.gold,2);const L=wrap(ADDR,R,6.5,mm(92));L.slice(0,2).forEach((l,i)=>T(pg,l,x+mm(4.1),ty-i*9.1,6.5,R,{c:K.d3}))}
    /* right contact block */
    const rx=W-MX;const s1=full?11.5:10;const lines=full?[s1,8.6,6.8,6.6]:[s1,8.6,6.6];const gap=mm(1.4);const bh=lines.reduce((a,b)=>a+b,0)+gap*(lines.length-1);let yy=cy+bh/2-s1*0.8;
    {const p="+91 76786 16311";const w=wOf(p,B,s1);T(pg,p,rx,yy,s1,B,{a:"r",c:K.white,ls:0.2});link(pg,rx-w,yy-2,w,s1+3,"tel:+917678616311");const r=mm(2.5);
      const c2=rx-w-mm(1.8)-r,c1=c2-2*r-mm(1);badge(pg,"phone",c2,yy+s1*0.34,r,K.gold,K.ink,r*1.1,{onDark:1});badge(pg,"wa",c1,yy+s1*0.34,r,K.wa,K.white,r*1.2,{onDark:1});link(pg,c1-r,yy+s1*0.34-r,2*r,2*r,"https://wa.me/917678616311");
      var bl=c1-r-mm(5)}
    yy-=gap+8.6;{const p="+91 82871 43448";const w=wOf(p,R,8.6);T(pg,p,rx,yy,8.6,R,{a:"r",c:hex("#e6dcc6")});icon(pg,"phone",rx-w-mm(1.5)-mm(1.5),yy+3,mm(3),K.gold2,2);link(pg,rx-w,yy-2,w,11,"tel:+918287143448")}
    if(full){yy-=gap+6.8;const a="www.svscreens.in",b="info@svscreens.in";const wa_=wOf(a,R,6.8);T(pg,a,rx,yy,6.8,R,{a:"r",c:hex("#c9bda4")});icon(pg,"globe",rx-wa_-mm(1.1)-mm(1.35),yy+2.4,mm(2.7),K.gold2,2);
      const x2=rx-wa_-mm(1.1)-mm(2.7)-mm(3);const wb=wOf(b,R,6.8);T(pg,b,x2,yy,6.8,R,{a:"r",c:hex("#c9bda4")});icon(pg,"mail",x2-wb-mm(1.1)-mm(1.35),yy+2.4,mm(2.7),K.gold2,2);link(pg,rx-wa_,yy-2,wa_,9,"https://www.svscreens.in");link(pg,x2-wb,yy-2,wb,9,"mailto:info@svscreens.in")}
    yy-=gap+6.6;T(pg,"GSTIN 07GPLPK6774P1ZR",rx,yy,6.6,S,{a:"r",c:K.gold2,ls:6.6*0.12});
    ln(pg,Math.min(bl,rx-mm(62)),cy-bh/2-2,Math.min(bl,rx-mm(62)),cy+bh/2+2,0.85,K.gold);
    /* band */
    const by=H-hh-mm(15);rect(pg,0,by,W,mm(15),{color:K.cream});ln(pg,0,by,W,by,0.57,K.line);const tcy=by+mm(7.5);
    const metaW=metaL.reduce((a,[k,v])=>a+Math.max(wOf(v,B,9.6),wOf(k,S,5.8,5.8*0.22))+mm(8),0);const room=W-2*MX-metaW-mm(2);const sub=cont?"(CONTINUED)":docSub;
    let ts=15;while(ts>10&&wOf(docTitle,C6,ts,ts*0.32)+(sub?wOf(sub,C6,ts*0.66,ts*0.66*0.22)+mm(2):0)>room)ts-=0.25;const showSub=sub&&wOf(docTitle,C6,ts,ts*0.32)+wOf(sub,C6,ts*0.66,ts*0.66*0.22)+mm(2)<=room;
    const tw=T(pg,docTitle,MX,tcy-ts/3,ts,C6,{c:K.ink,ls:ts*0.32,max:room});if(showSub)T(pg,sub,MX+tw+mm(2),tcy-ts/3+0.6,ts*0.66,C6,{c:K.muted,ls:ts*0.66*0.22});
    let mx=W-MX;for(let i=metaL.length-1;i>=0;i--){const [k,v]=metaL[i];const w=Math.max(wOf(v,B,9.6),wOf(k,S,5.8,5.8*0.22));T(pg,k,mx,tcy+3,5.8,S,{a:"r",c:K.muted,ls:5.8*0.22});T(pg,v,mx,tcy-8.5,9.6,B,{a:"r",c:K.ink});mx-=w+mm(8)}
    return by-mm(5)};
  const FOOT=mm(11);const footer=(pg,n,tot)=>{ln(pg,MX,FOOT,W-MX,FOOT,0.57,K.line);const y=FOOT/2-2.4;T(pg,"SV SCREENS · Luxury Crafted Protection · Delhi NCR",MX,y,6.6,R,{c:K.muted,ls:0.4});
    const t2=` · Page ${n} of ${tot}`;const w2=T(pg,t2,W-MX,y,6.6,R,{a:"r",c:K.muted,ls:0.4});T(pg,label,W-MX-w2,y,6.6,B,{a:"r",c:K.gold3,ls:0.4})};
  const BOT=FOOT+mm(4);
  /* ---------- 2 · COMMERCIAL SHEET ---------- */
  let pg=newPage();let y=header(pg,true,false);
  /* customer card */
  {const lw=CW*1.15/2.15,rw=CW-lw;const refs=[["ruler","MEASURED BY",U(d.mBy||exec)],["cal","MEASUREMENT DATE",rcDate(d.mDate)],["hammer","INSTALLATION",d.iDate?rcDate(d.iDate):"WITHIN 7 DAYS OF ADVANCE"],["rupee","PAYMENT TERM",U(d.term||rcAutoTerm(d))],...(d.qRef&&d.qRef.no?[["file","QUOTATION REF.",String(d.qRef.no)+(d.qRef.date?" · "+rcDate(d.qRef.date):"")]]:[])].filter(r=>r[2]);
    const vw=rw-mm(10)-mm(36);const rH=refs.map(r=>{const L=wrap(r[2],B,8,vw);return Math.max(1,Math.min(2,L.length))});const rightH=mm(7)+rH.reduce((a,n)=>a+mm(3.5)+8+(n-1)*9.6,0);
    const al=addr.lines.flatMap(l=>wrap(l,R,8.2,lw-mm(10)-mm(1)-mm(7))).slice(0,3);const leftH=mm(3.8)*2+6.4+mm(1)+17+mm(2)+(d.phone?mm(6.3):0)+al.length*11+(d.gstin?mm(5):0);
    const ch=Math.max(leftH,rightH,mm(30));const yb=y-ch;
    rr(pg,MX,yb,CW,ch,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});rect(pg,MX+lw,yb+0.35,rw-0.35,ch-0.7,{color:K.cream2});rect(pg,MX,yb+0.35,mm(1),ch-0.7,{color:K.gold});
    let ly=y-mm(3.8)-6.4;const lx=MX+mm(6);T(pg,isQ?"PREPARED FOR":"CUSTOMER",lx,ly,6.4,B,{c:K.gold3,ls:6.4*0.28});ly-=mm(1)+15;T(pg,cust||"—",lx,ly,17,C7,{c:K.ink,ls:0.5,max:lw-mm(12),min:11});ly-=mm(2)+3;
    if(d.phone){ly-=mm(4);badge(pg,"phone",lx+mm(2.5),ly+3,mm(2.5),K.cream,K.gold3,mm(2.8));T(pg,phoneS(d.phone),lx+mm(7),ly,8.2,S,{c:K.text});ly-=mm(2.3)}
    if(al.length){ly-=mm(4);badge(pg,"pin",lx+mm(2.5),ly+3,mm(2.5),K.cream,K.gold3,mm(2.8));al.forEach((l,i)=>T(pg,l,lx+mm(7),ly-i*11,8.2,R,{c:K.text}));ly-=al.length*11}
    if(d.gstin)T(pg,"GSTIN  "+U(d.gstin).replace(/\s+/g,""),lx,yb+mm(3.5),7.4,S,{c:K.gold3,ls:0.4});
    let ry=yb+ch/2+(rightH-mm(7))/2;const rx0=MX+lw+mm(5),rx1=MX+CW-mm(5);
    refs.forEach(([ic,k,v],i)=>{const n=rH[i],rowH=mm(3.5)+8+(n-1)*9.6;const top=ry;const cyy=top-rowH/2;badge(pg,ic,rx0+mm(1.9),cyy,mm(2.1),"#efe3c8",K.gold3,mm(2.5));T(pg,k,rx0+mm(5.4),cyy-2.3,6.6,S,{c:K.muted,ls:6.6*0.14,max:mm(32)});
      const L=wrap(v,B,8,vw).slice(0,2);L.forEach((l,j)=>T(pg,l,rx1,cyy+(L.length-1)*4.8-j*9.6-2.8,8,B,{a:"r",c:K.ink,max:vw}));if(i<refs.length-1)ln(pg,rx0,top-rowH,rx1,top-rowH,0.57,K.line,{dash:[1.6,1.6]});ry-=rowH});
    y=yb-mm(4)}
  /* size note */
  {const nt=U(d.notes).replace(/\s*\|?\s*MEASURED\s+BY\b[^|]*/g,"").trim()||("ALL SIZES IN CM (W × H) · CUSTOM-MADE TO SITE MEASUREMENTS · 6-INCH SLAB · MIN. "+(main.some(r=>minOf(r)>=21)?(main.some(r=>minOf(r)<21)?"11 / 21":"21"):"11")+" SQ.FT PER UNIT");
    const L=wrap(nt,R,6.9,CW-mm(14),0.4).slice(0,2);const h=mm(4.4)+L.length*9;rect(pg,MX,y-h,CW,h,{color:K.cream2});rect(pg,MX,y-h,mm(0.8),h,{color:K.gold});icon(pg,"info",MX+mm(5.6),y-h/2,mm(3.2),K.gold3,2);
    L.forEach((l,i)=>T(pg,l,MX+mm(9),y-h/2+(L.length-1)*4.5-i*9-2.4,6.9,R,{c:K.text,ls:0.4}));y-=h+mm(3.5)}
  /* items table */
  const CL=[8,0,36,24,14,10,15,21].map(mm);CL[1]=CW-CL.reduce((a,b)=>a+b,0);const CX=[];{let x=MX;CL.forEach(w=>{CX.push(x);x+=w})}
  const cap=CAP;
  const thead=()=>{if(cap){const h=mm(7.4);rect(pg,MX,y-h,CW,h,{color:K.ink2});T(pg,cap,W/2,y-h/2-2.5,7,B,{a:"c",c:K.gold2,ls:7*0.26,max:CW-20});y-=h}
    const h=mm(9.6);rect(pg,MX,y-h,CW,h,{color:K.ink});const HD=[["#"],["DESCRIPTION & LOCATION"],["COLOUR"],["SIZE (CM)","W × H"],["AREA","SQ.FT"],["QTY"],["RATE"],["AMOUNT ₹"]];
    HD.forEach((L,i)=>{const a=i===1?"l":i===7?"r":"c";const x=a==="l"?CX[i]+mm(2):a==="r"?CX[i]+CL[i]-mm(3.5):CX[i]+CL[i]/2;L.forEach((s,j)=>T(pg,s,x,y-h/2+(L.length-1)*3.9-j*7.8-2.2,6.2,S,{a,c:hex("#e9dfca"),ls:6.2*0.14}))});y-=h};
  const brk=need=>{if(y-need<BOT){pg=newPage();y=header(pg,false,true);thead();return true}return false};
  const descW=CL[1]-mm(3.2);
  /* product name only · location · configuration chips (sizes & slab live in the drawings) */
  const prodName=r=>{let t=U(String(r.d||"").replace(/\(\s*STAINLESS STEEL\s*\)/i,"#SS#").replace(/\(\s*(GERMAN|POLYESTER[^)]*|PP\s*\/\s*PET|PET|SS-?304)\s*\)/gi,"$1").replace(/\(.*?\)/g," ").split(/\s+-\s+/)[0]).replace("#SS#","(STAINLESS STEEL)");t=t.replace(/\b(SINGLE|DOUBLE)\s+DOOR\b/,"").replace(/\s{2,}/g," ").trim();if(/^PLEATED MESH$/.test(t))t="PLEATED MESH DOOR";return t||descOf(r)};
  const confOf=r=>{if(!r.isA)return [];const I=info(r),t=U([r.d,r.var].join(" "));const c=[];
    if(I.kind==="security")c.push("SLIDING FOLDING · WITH LOCK");
    else if(I.kind==="fold")c.push(I.op==="C"?"FOLDING · CENTRE OPENING":I.op==="RL"?"FOLDING · OPENS R → L":"FOLDING · OPENS L → R");
    else if(I.kind==="combo"){const p=I.p4;c.push("4-PANEL · NO CENTRE BAR");c.push(`SIDES: ${p.s==="H"?"HONEYCOMB":"MESH"} · MIDDLE: ${p.m==="H"?"HONEYCOMB":"MESH"}`)}
    else if(I.kind==="fixed")c.push("FIXED MESH · NON-OPENING");
    else if(I.kind==="grill")c.push("FIXED · SS WIRE");else if(I.kind==="zebra")c.push("ROLLER BLIND");
    else{const win=I.kind==="window";if(I.op==="TW")c.push("FREEDOM · TWO-WAY");else if(I.op==="C")c.push((I.panels>2?I.panels+"-PANEL":win?"DOUBLE WINDOW":"DOUBLE DOOR")+" · CENTRE OPENING");else c.push((win?"SINGLE WINDOW":"SINGLE DOOR")+(I.op==="RL"?" · OPENS R → L":" · OPENS L → R"))}
    if(I.sleek)c.push("10 MM SLEEK BOTTOM");if(I.kind==="duet")c.push("DUAL LAYER · HONEYCOMB + MESH");
    /* products whose name does not say the mesh: tell it (duet, fixed mesh, 4-panel with mesh, honeycomb + mesh) */
    if(I.mk&&I.lay.m&&!svMeshNamed(r)&&!(OPT&&svSwapable(r))&&(!["pleat","window"].includes(I.kind)||/^MIXED/.test(CAP)))c.push(svMk(I.mk).n+" MESH"+(I.mk==="ger"?" · 95 GSM":""));return c};
  const chipLines=chips=>{const out=[];let cur=[],x=0;const lim=CL[1]-mm(3.2);chips.forEach(c=>{const w=wOf(c,S,6,0.3)+mm(3.6);if(cur.length&&x+w>lim){out.push(cur);cur=[];x=0}cur.push([c,Math.min(w,lim)]);x+=w+mm(1.4)});if(cur.length)out.push(cur);return out};
  const rowLayout=r=>{const t=r.isA?prodName(r):descOf(r);let L=wrap(t,B,8.4,descW,0.17);if(L.length>2)L=[L[0],L.slice(1).join(" ")];const chips=chipLines(confOf(r));
    const nO=OPT&&svSwapable(r)?OPT.length:0;const h=mm(3.4)*2+L.length*10.4+(r.loc?mm(1.5)+10.6:0)+chips.length*(mm(1.4)+10.2);
    return {L,chips,nO,h:Math.max(h,nO?nO*8.6+mm(4):0)}};
  const colLines=r=>{const I=info(r);if(!U(r.col)&&!I.pc)return null;const pc=U(I.pc),L=[["PROFILE",pc,pc]];
    if(I.kind==="fold"){const n=U(I.cn);L.push(["PANEL",n||(I.frosted?"FROSTED":"CLEAR"),/FROST/.test(n)||(!n&&I.frosted)?"WHITE":/^CLEAR|^$/.test(n)?"CLEAR":n])}
    else if(I.kind==="security"){L.push(["JAALI","BLACK SECURITY MESH","BLACK"]);if(I.lay.n&&I.cn)L.push(["PANEL",U(I.cn),/^CLEAR/.test(U(I.cn))?"CLEAR":U(I.cn)])}
    else if(I.kind==="grill")L.push(["WIRE","SS-316 STEEL","GREY"]);else if(I.kind==="zebra")L.push(["FABRIC",U(I.cf||I.cm),U(I.cf||I.cm)]);
    else{if(I.lay.m)L.push(["MESH",U(I.cm),U(I.cm)]);if(I.lay.f)L.push(["FABRIC",U(I.cf),U(I.cf)])}
    return L.filter(x=>x[1])};
  const colCell=(r,cx,cy,maxW)=>{if(r.isA){const L=colLines(r);if(L){const lh=10.5,x0=cx-maxW/2+mm(0.6);let yy=cy+(L.length-1)*lh/2;L.forEach(([k,v,sw])=>{circ(pg,x0+mm(1.1),yy,mm(1.1),{color:/CLEAR/.test(sw)?hex("#dfeaf1"):tone(sw),borderColor:hex("#cbbf a5".replace(" ","")),borderWidth:0.5});
        T(pg,k,x0+mm(3.2),yy-1.7,4.7,S,{c:K.muted,ls:0.3});T(pg,v,x0+mm(12.6),yy-2.2,6.2,B,{c:K.ink,max:maxW-mm(13.2)});yy-=lh});return}}const c=U(r.col);if(!c&&!r.isA){T(pg,"—",cx,cy-3,8.4,R,{a:"c",c:K.muted});return}if(!c){pill(pg,"TO CONFIRM",cx,cy-4.3,{a:"c",bd:K.amberBd});return}
    const parts=c.split(/\s*\/\s*/).filter(Boolean).slice(0,3);const sw=mm(2.2);const tw=Math.min(wOf(c,S,6.6),maxW-parts.length*(sw+1)-2);const tot=parts.length*(sw+1.2)+1.5+tw;let x=cx-tot/2;
    parts.forEach(p=>{circ(pg,x+sw/2,cy,sw/2,{color:tone(p),borderColor:K.line,borderWidth:0.5});x+=sw+1.2});T(pg,c,x+1.5,cy-2.3,6.6,S,{c:K.text,max:tw})};
  let zebra=0;
  const drawRow=(r,idx,lay)=>{const h=lay.h;brk(h);const yb=y-h;const hl=isQ?null:RC_HL[r.hl];rect(pg,MX,yb,CW,h,{color:hl?P.rgb(...hl.rgb):(zebra%2?K.cream2:K.white)});ln(pg,MX,yb,MX+CW,yb,0.57,K.line2);zebra++;
    const cy=yb+h/2;T(pg,String(idx).padStart(2,"0"),CX[0]+CL[0]/2,cy-3,9,B,{a:"c",c:K.gold});
    let yc=y-mm(3.4);lay.L.forEach((l,k)=>T(pg,l,CX[1]+mm(1.6),yc-8.2-k*10.4,8.4,B,{c:K.ink,ls:0.17,max:descW}));yc-=lay.L.length*10.4;
    if(r.loc){yc-=mm(1.5)+10.6;pill(pg,U(r.loc),CX[1]+mm(1.6),yc,{bg:K.ink,c:K.gold2,sz:5.8,ls:5.8*0.16,icon:"pin",ic:K.gold2,h:10.6})}
    lay.chips.forEach(line=>{yc-=mm(1.4)+10.2;let x=CX[1]+mm(1.6);line.forEach(([c,w])=>{rr(pg,x,yc,w,10.2,5.1,{color:K.cream,borderColor:K.line,borderWidth:0.57});T(pg,c,x+mm(1.8),yc+3.2,6,S,{c:K.text,ls:0.3,max:w-mm(3.4)});x+=w+mm(1.4)})});
    colCell(r,CX[2]+CL[2]/2,cy,CL[2]-4);
    const u=unitOf(r);
    if(r.isA){T(pg,r.w>0&&r.h>0?`${r.w.toFixed(1)} × ${r.h.toFixed(1)}`:"—",CX[3]+CL[3]/2,cy-3,8.8,B,{a:"c",c:K.ink,max:CL[3]-4});
      const mA=minApplied(r);T(pg,r.area.toFixed(2),CX[4]+CL[4]/2,cy-(mA?0:3),8.4,S,{a:"c",c:K.text});if(mA)T(pg,"MIN. APPLIED",CX[4]+CL[4]/2,cy-8.4,5.4,S,{a:"c",c:K.amberTx,ls:0.3})}
    else{T(pg,"—",CX[3]+CL[3]/2,cy-3,8.4,R,{a:"c",c:K.muted});T(pg,"—",CX[4]+CL[4]/2,cy-3,8.4,R,{a:"c",c:K.muted})}
    T(pg,num(r.q),CX[5]+CL[5]/2,cy,8.4,S,{a:"c",c:K.text});T(pg,qtyUnit(r.q,u),CX[5]+CL[5]/2,cy-7.8,5.8,S,{a:"c",c:K.muted,ls:0.46});
    if(lay.nO){const n=lay.nO,lh=8.6;let yy=cy+(n-1)*lh/2-2.6;OPT.forEach(o=>{const z=optRow(r,o)||r;T(pg,o.L,CX[6]+mm(1.3),yy,6,B,{c:K.gold3});T(pg,"₹"+num(z.rateP/100),CX[6]+CL[6]-mm(1.2),yy,7.4,S,{a:"r",c:K.text,max:CL[6]-mm(4)});
        T(pg,amt(z.amt),CX[7]+CL[7]-mm(3.5),yy,8,B,{a:"r",c:K.ink,max:CL[7]-mm(4)});yy-=lh});y=yb;return}
    T(pg,"₹"+num(r.rateP/100),CX[6]+CL[6]/2,cy,8.4,S,{a:"c",c:K.text,max:CL[6]-3});T(pg,"/ "+u,CX[6]+CL[6]/2,cy-7.8,5.8,S,{a:"c",c:K.muted,ls:0.46});
    T(pg,amt(r.amt),CX[7]+CL[7]-mm(3.5),cy-3,9,B,{a:"r",c:K.ink,max:CL[7]-mm(4)});y=yb};
  thead();let idx=0;
  if(FLW){const G=[];main.forEach(r=>{const f=U(r.fl).trim()||"OTHER";if(!G.length||G[G.length-1].f!==f)G.push({f,R:[]});G[G.length-1].R.push(r)});
    G.forEach(g=>{const h=mm(7);const l0=rowLayout(g.R[0]);brk(h+l0.h);rect(pg,MX,y-h,CW,h,{color:K.ink2});rect(pg,MX,y-h,mm(1),h,{color:K.gold});icon(pg,"layers",MX+mm(5),y-h/2,mm(3.2),K.gold2,2);
      T(pg,g.f,MX+mm(8.5),y-h/2-2.5,7.4,B,{c:K.gold2,ls:7.4*0.24});const pcs=g.R.reduce((a,r)=>a+(Number(r.q)||1),0),ar=g.R.reduce((a,r)=>a+(r.area||0),0),am=g.R.reduce((a,r)=>a+(r.amt||0),0);
      T(pg,`${pcs} ${pcs>1?"PCS":"PC"} · ${num(Math.round(ar*100)/100)} SQ.FT`+(OPT?"":`  ·  ${money(am)}`),MX+CW-mm(3.5),y-h/2-2.4,6.8,S,{a:"r",c:hex("#e9dfca"),ls:0.4});y-=h;zebra=0;
      g.R.forEach(r=>drawRow(r,++idx,rowLayout(r)))})}
  else main.forEach(r=>drawRow(r,++idx,rowLayout(r)));
  if(acc.length){const h=mm(7);brk(h+mm(14));rect(pg,MX,y-h,CW,h,{color:K.cream});ln(pg,MX,y-h,MX+CW,y-h,0.57,K.line);icon(pg,"box",MX+mm(4),y-h/2,mm(3),K.gold3,2);T(pg,"ACCESSORIES & ADD-ONS",MX+mm(7.5),y-h/2-2.3,6.6,B,{c:K.gold3,ls:6.6*0.22});y-=h;zebra=0;
    acc.forEach(r=>drawRow(r,++idx,rowLayout(r)))}
  {const h=OPT?Math.max(mm(8),OPT.length*9+mm(3)):mm(8);brk(h);rect(pg,MX,y-h,CW,h,{color:K.cream});ln(pg,MX,y,MX+CW,y,1.13,K.ink);const cy=y-h/2-3;T(pg,OPT?"TOTAL · GOODS VALUE PER OPTION":"TOTAL",MX+mm(4),cy+0.5,7,B,{c:K.ink,ls:7*0.24});
    if(main.length){T(pg,`${nPcs} ${nPcs>1?"PCS":"PC"}`,CX[3]+CL[3]/2,cy,8.6,B,{a:"c",c:K.ink});T(pg,num(C.area),CX[4]+CL[4]/2,cy,8.6,B,{a:"c",c:K.ink})}
    if(OPT){let yy=cy+3+(OPT.length-1)*4.5;OPT.forEach(o=>{T(pg,o.L,CX[6]+mm(1.3),yy,6.4,B,{c:K.gold3});T(pg,amt(o.C?o.C.goods:0),CX[7]+CL[7]-mm(3.5),yy,8.6,B,{a:"r",c:K.ink});yy-=9})}else T(pg,amt(C.goods),CX[7]+CL[7]-mm(3.5),cy,9.4,B,{a:"r",c:K.ink});y-=h}
  if(OPT)optCards();
  /* mesh options: one card per option · same sizes, only the mesh (and its rate) changes · the customer ticks one */
  function optCards(){const n=OPT.length,gap=mm(3),cw=(CW-gap*(n-1))/n;const wyOf=o=>{try{return Number(wcProd(o.m.wc).fy)||0}catch(_){return 0}};
    const lines=o=>{const c=o.C||{};const L=[["GOODS",c.goods],["INSTALLATION",c.inst],["TRANSPORT",c.trans],["SILICONE",c.sil]];if(c.disc)L.push(["DISCOUNT (−)",-c.disc]);if(c.visit)L.push(["VISIT PAID (−)",-c.visit]);if(c.gstPct)L.push([`GST @ ${c.gstPct}%`,c.gst]);return L};
    const nl=Math.max(...OPT.map(o=>lines(o).length));const lh=mm(5.4),headH=mm(19),infoH=mm(11),gtH=mm(15),footH=mm(12.5);const ch=headH+infoH+nl*lh+mm(2)+gtH+footH;
    const notes=[`Same sizes in every option — only the mesh and its rate change. Items without mesh cost the same in every option.`,`Tick your option and share it with us on WhatsApp. ${adv.chq?"A cancelled cheque":adv.pct+"% advance of the chosen option"} confirms the order; balance on the day of installation.`];
    if(main.some(r=>!U(r.col)))notes.push("Profile & mesh colour to be confirmed before fabrication.");
    const NL=notes.map(t=>wrap(t,R,7.2,CW-mm(8)));const notesH=mm(3)+NL.reduce((a,L)=>a+L.length*9.6+2,0);
    if(y-(mm(5)+8+mm(4)+ch+notesH)<BOT){pg=newPage();y=header(pg,false,true)}
    y-=mm(5);secT(pg,`YOUR MESH OPTIONS · ${n} CHOICES · ONE QUOTATION`,MX,y,"layers",CW);y-=mm(6);const top=y;
    const best=OPT.reduce((a,o)=>o.C&&(!a||o.C.grand<a.C.grand)?o:a,null);const wmax=Math.max(...OPT.map(wyOf));const longW=OPT.filter(o=>wyOf(o)===wmax);
    OPT.forEach((o,i)=>{const x=MX+i*(cw+gap),c=o.C||{grand:0},rate=Number((d.cmpR&&d.cmpR[o.k])||svMeshRate(o.k))*100;
      rr(pg,x,top-ch,cw,ch,mm(1.6),{color:K.white,borderColor:K.line,borderWidth:0.8});rr(pg,x,top-headH,cw,headH,mm(1.6),{color:K.ink});rect(pg,x,top-headH,cw,mm(2),{color:K.ink});rect(pg,x,top-headH,cw,mm(0.7),{color:K.gold});
      T(pg,"OPTION "+o.L,x+mm(3.5),top-mm(5.4),6.6,B,{c:K.gold2,ls:6.6*0.3});
      const tag=n>1&&o===best?"BEST PRICE":longW.length===1&&longW[0]===o?"LONGEST WARRANTY":"";if(tag)pill(pg,tag,x+cw/2,top-mm(1.8),{a:"c",bg:K.gold2,c:K.ink,sz:5,h:mm(3.6)});
      T(pg,o.m.n,x+mm(3.5),top-mm(11.2),10,B,{c:K.white,max:cw-mm(7)});T(pg,(o.m.k==="ss"?"SS-304 GRADE":o.m.gsm)+" · PLEATED MESH",x+mm(3.5),top-mm(15.6),6,S,{c:K.d2,ls:0.4,max:cw-mm(7)});
      let yy=top-headH;rect(pg,x+0.4,yy-infoH,cw-0.8,infoH,{color:K.cream2});
      T(pg,"₹"+num(rate/100),x+mm(3.5),yy-mm(4.6),10,B,{c:K.ink});T(pg,"/ SQ.FT",x+mm(3.5)+wOf("₹"+num(rate/100),B,10)+mm(0.8),yy-mm(4.6),5.6,S,{c:K.muted,ls:0.3});
      {const wy=wyOf(o);if(wy){const t=`${wy} YEARS WARRANTY`;icon(pg,"shield",x+mm(4.9),yy-mm(8.1)+1.7,mm(2.8),K.gold3,2);T(pg,t,x+mm(7.2),yy-mm(8.1),5.6,S,{c:K.gold3,ls:0.3,max:cw-mm(10)})}}
      yy-=infoH+mm(1);lines(o).forEach(([k,v],q)=>{const cy=yy-lh/2;T(pg,k,x+mm(3.5),cy-2.4,6.4,S,{c:K.muted,ls:0.4});T(pg,v?(v<0?"− ":"")+money(Math.abs(v)):"—",x+cw-mm(3.5),cy-2.8,8,v?B:R,{a:"r",c:v?K.ink:K.muted});if(q<nl-1)ln(pg,x+mm(3),yy-lh,x+cw-mm(3),yy-lh,0.5,K.line,{dash:[1.4,1.4]});yy-=lh});
      yy=top-headH-infoH-mm(1)-nl*lh-mm(1);grad(pg,x+mm(1.5),yy-gtH,cw-mm(3),gtH,[[0,"#a07a2f"],[0.55,"#d4b162"],[1,"#b48a3a"]],30);
      T(pg,"GRAND TOTAL",x+mm(3.5),yy-mm(4.6),6.4,B,{c:K.ink,ls:6.4*0.24});T(pg,c.gstPct?`INCL. GST @ ${c.gstPct}%`:"+ GST @ 18% EXTRA",x+mm(3.5),yy-mm(7.7),5.4,S,{c:K.ink,ls:0.3});
      T(pg,money(c.grand),x+cw-mm(3.5),yy-gtH+mm(3.2),Math.min(14,cw/7.6),B,{a:"r",c:K.ink,max:cw-mm(7)});yy-=gtH;
      const ad=(()=>{try{return rcAdvPlan(o.d)}catch(_){return {amt:0,pct:0}}})();if(!ad.chq&&ad.amt)T(pg,`TO BOOK · ${ad.pct}%: ${money0(ad.amt)}`,x+mm(3.5),yy-mm(4.2),6,S,{c:K.gold3,ls:0.3,max:cw-mm(7)});
      rect(pg,x+mm(3.5),top-ch+mm(2.6),mm(3.6),mm(3.6),{borderColor:K.ink,borderWidth:0.8});T(pg,"I CHOOSE OPTION "+o.L,x+mm(8.4),top-ch+mm(3.4),6.4,B,{c:K.ink,ls:0.4,max:cw-mm(10)})});
    y=top-ch-mm(3);NL.forEach(L=>{L.forEach(l=>{T(pg,l,MX+mm(2),y-7.2,7.2,R,{c:K.text});y-=9.6});y-=2});y-=mm(1)}
  /* summary: words + schedule (left) · charges (right) · with mesh options the option cards stand in its place */
  if(!OPT){const rw=mm(78),gap=mm(6),lw=CW-rw-gap;const ch=[["box","GOODS VALUE",C.goods],["tool","INSTALLATION",C.inst],["truck","TRANSPORTATION",C.trans],["drop","SILICONE / SEALANT",sil]];
    const extra=[];if(C.disc)extra.push(["rupee","DISCOUNT (−)",-C.disc]);if(C.visit)extra.push(["check","VISIT CHARGE ADJUSTED (−)",-C.visit]);if(C.gstPct){extra.push(["file","TAXABLE VALUE",C.taxable]);extra.push(["bank",`GST @ ${C.gstPct}%`,C.gst])}
    const trH=mm(6.6),gtH=mm(15);const recvRows=!isQ||C.recv?2:0;const totH=(ch.length+extra.length)*trH+gtH+recvRows*trH;
    const words=(C.grand>0?"Rupees "+title(inWords(Math.round(C.grand/100)))+" Only":"Zero");const WL=wrap(words,CI,11,lw-mm(9));const wordsH=mm(3.2)*2+6.3+mm(1)+WL.length*12.5;
    const sched=isQ&&!adv.chq?[["check",`TO BOOK · ${adv.pct}%`,money0(adv.amt),"Advance on confirmation"],["hammer","ON INSTALLATION",money0(Math.max(C.grand-adv.amt,0)),`Balance · ${100-adv.pct}%`],["clock","VALID TILL",validTill,"30 days from issue"]]
      :!isQ?[["check",isF?"TOTAL RECEIVED":"ADVANCE RECEIVED",money0(C.recv),dateS],["hammer",isF?"BALANCE":"ON INSTALLATION",C.due>0?money0(C.due):"NIL",C.due>0?"Due at installation":"No dues"],["clock","INSTALLATION",d.iDate?rcDate(d.iDate):(isF?dateS:"7 DAYS"),isF?"Completed":"From advance date"]]:null;
    const schH=sched?mm(3.5)+mm(3.2)*2+5.9+mm(1.8)+12+mm(0.6)+6:0;
    let R0=[d.rem1,d.rem2].filter(Boolean);if(!R0.length){try{R0=rcAutoRem(d).filter(Boolean)}catch(_){R0=[]}}R0=R0.filter(s=>!/COMPLIMENTARY/i.test(s));
    if(!R0.length&&isQ)R0=[`${adv.chq?"Cancelled cheque":adv.pct+"% advance ("+money0(adv.amt)+")"} confirms the order. Balance on the day of installation.`];
    if(isQ&&main.some(r=>!U(r.col)))R0.push("Profile & mesh colour to be confirmed before fabrication.");
    const RL=R0.slice(0,3).map(s=>{const t=/[a-z]/.test(s)?clean(s):clean(s).toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\brs\.?\s?/g,"₹").replace(/\bgst\b/g,"GST");return wrap(t,R,7.4,CW-mm(4)).slice(0,2)});
    const remH=RL.length?mm(4)+6.3+RL.reduce((a,L)=>a+L.length*10+1.7,0)+2:0;
    const need=mm(4.5)+Math.max(wordsH+schH,totH)+remH;if(y-need<BOT){pg=newPage();y=header(pg,false,true)}y-=mm(4.5);const top=y;
    /* words */
    {const h=wordsH;rect(pg,MX,top-h,lw,h,{color:K.cream2,borderColor:K.line,borderWidth:0.57});rect(pg,MX,top-h,mm(0.9),h,{color:K.gold});T(pg,"AMOUNT IN WORDS",MX+mm(4.5),top-mm(3.2)-6.3,6.3,B,{c:K.gold3,ls:6.3*0.26});
      WL.forEach((l,i)=>T(pg,l,MX+mm(4.5),top-mm(3.2)-6.3-mm(1)-11-i*12.5,11,CI,{c:K.ink}))}
    if(sched){const sy=top-wordsH-mm(3.5),sh=schH-mm(3.5),cw=lw/3;rr(pg,MX,sy-sh,lw,sh,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});rect(pg,MX+2*cw,sy-sh+0.4,cw-0.4,sh-0.8,{color:K.cream2});
      sched.forEach(([ic,a,b,c],i)=>{const cx=MX+cw*i+cw/2;if(i)ln(pg,MX+cw*i,sy-sh,MX+cw*i,sy,0.7,K.line);const ty=sy-mm(3.2)-5.9;const tw=wOf(a,B,5.9,5.9*0.16);icon(pg,ic,cx-tw/2-mm(1.6),ty+2.1,mm(2.8),K.gold3,2);T(pg,a,cx+mm(1.6),ty,5.9,B,{a:"c",c:K.gold3,ls:5.9*0.16,max:cw-mm(8)});
        T(pg,b,cx,ty-mm(1.8)-11,12,B,{a:"c",c:K.ink,max:cw-mm(4)});T(pg,c,cx,sy-sh+mm(3.4),6,R,{a:"c",c:K.muted,max:cw-mm(3)})})}
    /* charges box */
    {const x=MX+lw+gap;rr(pg,x,top-totH,rw,totH,mm(1.5),{color:K.ink});let yy=top;
      [...ch,...extra].forEach(([ic,k,v])=>{const cy=yy-trH/2;badge(pg,ic,x+mm(4.5)+mm(2),cy,mm(2.3),"#c9a24c",K.ink,mm(2.7),{onDark:1});T(pg,k,x+mm(10.5),cy-2.6,7.6,R,{c:K.d6,ls:0.6,max:rw-mm(38)});
        if(v)T(pg,(v<0?"− ":"")+money(Math.abs(v)),x+rw-mm(4.5),cy-3,8.8,S,{a:"r",c:K.white});else T(pg,"—",x+rw-mm(4.5),cy-3,8.8,R,{a:"r",c:K.d7});ln(pg,x,yy-trH,x+rw,yy-trH,0.57,K.white,{op:0.07});yy-=trH});
      grad(pg,x,yy-gtH,rw,gtH,[[0,"#a07a2f"],[0.55,"#d4b162"],[1,"#b48a3a"]],40);const cy=yy-gtH/2;T(pg,"GRAND TOTAL",x+mm(4.5),cy+1,7.2,B,{c:K.ink,ls:7.2*0.24});
      T(pg,C.gstPct?`INCL. GST @ ${C.gstPct}%`:"+ GST @ 18% EXTRA",x+mm(4.5),cy-mm(0.6)-7,6.2,S,{c:K.ink,ls:0.37});T(pg,money(C.grand),x+rw-mm(4.5),cy-5.5,17,B,{a:"r",c:K.ink,max:rw-mm(36)});yy-=gtH;
      if(recvRows){[[isF?"TOTAL RECEIVED":"ADVANCE RECEIVED",C.recv,K.white],["BALANCE DUE",Math.max(C.due,0),K.gold2]].forEach(([k,v,c])=>{const cy=yy-trH/2;T(pg,k,x+mm(4.5),cy-2.6,7.6,S,{c:k==="BALANCE DUE"?K.gold2:K.d6,ls:0.6});T(pg,v?money(v):"NIL",x+rw-mm(4.5),cy-3,9,B,{a:"r",c});yy-=trH})}}
    y=top-Math.max(wordsH+schH,totH);
    if(RL.length){y-=mm(4)+6.3;T(pg,"REMARKS",MX,y,6.3,B,{c:K.gold3,ls:6.3*0.26});y-=mm(1.2)+2;RL.forEach(L=>{L.forEach((l,i)=>{y-=10;if(!i){const r=mm(0.65);poly(pg,[[MX+r,y+2.6+r],[MX+2*r,y+2.6],[MX+r,y+2.6-r],[MX,y+2.6]],{color:K.gold})}T(pg,l,MX+mm(3.5),y,7.4,R,{c:K.text})});y-=1.7})}}
  /* trust strip, pinned above the footer */
  {const th=mm(11);if(y-mm(4)-th>=BOT){const ty=BOT;const tr=[["ruler","CUSTOM","Made to your exact size"],["layers","JINDAL","Aluminium sections"],["award","WRITTEN","Warranty certificate"],["team","OWN TEAM","Factory-trained installers"]];const cw=(CW-mm(9))/4;
    tr.forEach(([ic,a,b],i)=>{const x=MX+i*(cw+mm(3));rr(pg,x,ty-mm(0.4),cw,th,mm(1.5),{color:K.line});rr(pg,x,ty,cw,th,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.57});
      badge(pg,ic,x+mm(2.5)+mm(3.5),ty+th/2,mm(3.5),K.ink,K.gold2,mm(4));T(pg,a,x+mm(11.5),ty+th/2+0.5,10,C7,{c:K.ink,ls:10*0.14,max:cw-mm(13)});T(pg,b,x+mm(11.5),ty+th/2-7.5,6.4,R,{c:K.muted,max:cw-mm(13)})})}}
  let careDone=false;if(pages.length>(isQ?2:1)){const top=y-mm(4);const left=top-BOT-mm(15);if(left>(H-mm(25)-mm(20)-BOT)*0.25&&left>mm(45)){careCard(pg,top,Math.min(left,mm(95)));careDone=true}}
  if(!isQ)T(pg,"This is not a Tax Invoice — a GST invoice is issued separately.",W/2,BOT-mm(2.2),6.4,I,{a:"c",c:K.muted});
  /* ---------- 3 · TERMS, WARRANTY & PAYMENT ---------- */
  pg=newPage();y=header(pg,false,true);
  const rigid=prods.some(k=>k==="cry"||k==="sec")||/CRYSTAL|ACRYLIC|SECURITY|BLACKOUT/i.test(d.band||"");
  const TT=rigid?["All products are custom-made to the confirmed sizes & colours; made-to-order items cannot be resold, returned or exchanged.","Security Metal Mesh / Crystal (Acrylic) Folding door — minimum chargeable area is 21 sq.ft per door; pleated mesh 11 sq.ft per unit.","Final billing is on actual site measurement. Sizes once confirmed cannot be changed after production begins.",isQ?"Order is confirmed only against advance / token payment. This quotation is an estimate, not a confirmed booking.":"Order is confirmed against the advance received; the advance is non-refundable once production begins.","Acrylic is a premium rigid material — minor expansion / contraction with temperature, light flex & natural grain are normal, not defects.","Customer must be available on the installation date; re-visit due to unavailability or site not ready attracts extra visit charges.","Warranty covers manufacturing defects only — not physical damage, scratches, mishandling, forced bending or misuse after installation.",(C.gstPct?`Grand total includes GST @ ${C.gstPct}%.`:"Prices are exclusive of GST; GST extra as applicable.")+" Balance payment is due on the day of installation, before handover.",isQ?`This quotation is valid for 30 days from the date of issue (up to ${validTill}); prices are subject to revision thereafter.`:"Civil, electrical & carpentry work is not in our scope. All disputes are subject to Delhi jurisdiction only."]
    :["Minimum chargeable area is 11 sq.ft per unit for the pleated mesh system.","Chargeable size is taken in half-foot (6-inch) slabs.","All measurements are taken and confirmed by the customer before fabrication begins.","Installation within 7 days of receiving the advance; timelines may vary by 2–3 days depending on site readiness.","Orders once confirmed will not be cancelled, and the advance becomes non-refundable once material is cut.","Installation: ₹500 for up to 2 units, ₹200 per unit for 3+ units — unless shown as “—” above.","Balance payment is due on the date of installation, before the site is handed over.","Goods once sold will not be taken back or exchanged.","Civil, electrical and carpentry work at the site is not part of our scope.",isQ?`This quotation is valid for 30 days (up to ${validTill}). All disputes are subject to Delhi jurisdiction only.`:"All disputes are subject to Delhi jurisdiction only."];
  /* warranty content */
  const yrs=n=>`${n} year${n>1?"s":""}`;
  const cov=[];WP.slice(0,2).forEach(p=>{const fy=Number(p.fy)||0,my=Number(p.my)||fy;const mn=clean(p.mname||"mesh");cov.push(fy===my?`${yrs(fy)} on aluminium profile, powder coating & ${mn} against manufacturing defects.`:`${yrs(fy)} on aluminium profile & powder coating; ${yrs(my)} on the ${mn}, against manufacturing defects.`)});
  if(!cov.length)cov.push("Warranty as per the product, against manufacturing defects, from the date of installation.");
  if(WP.some(p=>!["cry","sec"].includes(p.k)))cov.push("Threads, brushes & rollers covered for 1 year, provided the bottom track is kept clean of dust, concrete & cement.");
  cov.push("Aluminium sections & components: Jindal.");if(d.storm&&prods.some(k=>k==="cry"||k==="sec"))cov.push("Storm assurance: seasonal storm / high-wind damage covered when doors are kept closed & locked.");
  const ncov=["Damage by pets or rodents, sharp objects, tearing, mishandling or forced use.","Storm / mesh coming out of the track, or any external impact.",onlyRigid?"Scratches, cracks or dents from impact after installation.":"Pet scratching on polyester / PP mesh (Pet Screen & SS-304 excluded from this clause)."];
  const vcl=["Starts from installation date; valid with original order / payment receipt.","Any tampering or self-repair voids the warranty.",`Claims: WhatsApp +91 76786 16311 with ${isQ?"quotation":"order"} no. & photos.`];
  const bankK=rcBank(d);const due=isQ?(OPT?0:adv.amt):Math.max(C.due,0);
  const BK=bankK==="cur"?[["ACCOUNT NAME",RC_BANKS.cur.name],["ACCOUNT NO.",RC_BANKS.cur.no],["BANK",RC_BANKS.cur.bank],["BRANCH",RC_BANKS.cur.branch],["IFSC",RC_BANKS.cur.ifsc],["MODE","NEFT · IMPS · RTGS"]]:[["ACCOUNT NAME","SAGAR"],["ACCOUNT NO.","2501 2548 7484 3212"],["BANK","AU SMALL FINANCE BANK"],["BRANCH","SECTOR 31, GURUGRAM"],["IFSC","AUBL0002548"],["UPI ID",RC_UPI.pa]];
  const p2=(tsz,showSteps,draw)=>{let yy=y;const colW=(CW-mm(8))/2;const tcL=TT.map((t,i)=>({i,L:wrap(t,R,tsz,colW-mm(7))}));const itH=it=>it.L.length*tsz*1.4+mm(1.8);
    const half=Math.ceil(TT.length/2);const colH=k=>tcL.slice(k?half:0,k?TT.length:half).reduce((a,it)=>a+itH(it),0);const tcH=Math.max(colH(0),colH(1));
    const wgW=CW/3,bsz=6.7;const listH=L=>L.reduce((a,s)=>a+wrap(s,R,bsz,wgW-mm(8)-mm(3)).length*bsz*1.36+mm(0.8),0);const wgH=mm(3)+mm(5)+mm(2)+Math.max(listH(cov),listH(ncov),listH(vcl))+mm(2.6);
    const svcL=wrap("Annual paid service of threads & moving components is required every year to keep the warranty valid. Service charges as applicable at the time of service.",R,7.2,CW-mm(17));const svcH=mm(4)+svcL.length*9.6;
    const whH=mm(31);const warH=whH+wgH+svcH;const payH=Math.max(BK.length*mm(5.7),mm(32));const sigH=mm(27);const stepH=showSteps?mm(19):0;
    const total=6+mm(3)+tcH+mm(4)+warH+mm(4)+6+mm(2.5)+payH+mm(4)+sigH+(showSteps?mm(2)+stepH:0);if(!draw)return total;
    /* T&C */
    secT(pg,"Terms & Conditions",MX,yy-6,"file",CW);yy-=6+mm(3);
    [0,1].forEach(k=>{let cy=yy;const x=MX+k*(colW+mm(8));tcL.slice(k?half:0,k?TT.length:half).forEach(it=>{const h=itH(it);T(pg,String(it.i+1).padStart(2,"0"),x,cy-tsz-0.6,7.2,B,{c:K.gold});it.L.forEach((l,j)=>T(pg,l,x+mm(7),cy-tsz-0.6-j*tsz*1.4,tsz,R,{c:K.text}));cy-=h;ln(pg,x,cy+mm(0.5),x+colW,cy+mm(0.5),0.57,K.line2,{dash:[1.6,1.6]})})});
    yy-=tcH+mm(4);
    /* warranty */
    {const top=yy;rr(pg,MX,top-warH,CW,warH,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});rect(pg,MX,top-whH,CW,whH,{color:K.ink});
      const sc=mm(25)/120,scx=MX+mm(5)+mm(12.5),scy=top-whH/2;if(wy)seal(pg,scx,scy,sc,wy);
      const tx=MX+mm(5)+(wy?mm(25)+mm(5):0);T(pg,"WARRANTY INFORMATION",tx,scy+mm(5.6),6.4,B,{c:K.gold2,ls:6.4*0.32});T(pg,wy?`${wy}-Year Written Warranty`:"Written Warranty",tx,scy-mm(1.4),17,C6,{c:K.white,ls:0.6});
      T(pg,"Certificate issued after installation",tx,scy-mm(1.4)-mm(0.6)-9,6.8,I,{c:K.d5});
      if(wy){const st=[["PROFILE & COATING",wy],[fabricP?"MESH / FABRIC":onlyRigid?"PANEL":"MESH",myy]];let sx=MX+CW-mm(4);for(let i=st.length-1;i>=0;i--){const [a,v]=st[i];const w=Math.max(wOf(a,R,5.6,5.6*0.16),wOf(v+" YRS",C7,14))+mm(8);const cx=sx-w/2;
        ln(pg,sx-w,scy-mm(5.5),sx-w,scy+mm(5.5),0.57,K.gold,{op:0.45});T(pg,a,cx,scy+mm(2.4),5.6,R,{a:"c",c:hex("#a79c86"),ls:5.6*0.16});T(pg,v+" YRS",cx,scy-mm(4.2),14,C7,{a:"c",c:K.gold2});sx-=w}}
      let gy=top-whH;[[cov,"shield",K.green,"COVERAGE",K.gold],[ncov,"x",K.red,"NOT COVERED",K.red],[vcl,"headset",K.ink,"VALIDITY & CLAIMS",K.gold]].forEach(([L,ic,bg,h,dot],i)=>{const x=MX+i*wgW;if(i)ln(pg,x,gy-wgH,x,gy,0.57,K.line);
        let ly=gy-mm(3);badge(pg,ic,x+mm(4)+mm(2.5),ly-mm(2.5),mm(2.5),bg,i===2?K.gold2:K.white,mm(2.8));T(pg,h,x+mm(4)+mm(6.6),ly-mm(2.5)-2.3,6.6,B,{c:K.ink,ls:6.6*0.18});ly-=mm(5)+mm(2);
        L.forEach(s=>{const LL=wrap(s,R,bsz,wgW-mm(8)-mm(3));circ(pg,x+mm(4)+mm(0.6),ly-bsz*0.7+0.4,mm(0.6),{color:dot});LL.forEach((l,j)=>T(pg,l,x+mm(4)+mm(3),ly-bsz-j*bsz*1.36+0.6,bsz,R,{c:K.text}));ly-=LL.length*bsz*1.36+mm(0.8)})});
      const sy=top-whH-wgH;rect(pg,MX+0.35,sy-svcH+0.35,CW-0.7,svcH,{color:K.svcBg});ln(pg,MX,sy,MX+CW,sy,0.57,K.line);icon(pg,"tool",MX+mm(5)+mm(1.7),sy-svcH/2,mm(3.4),K.amberTx,2);
      svcL.forEach((l,j)=>{const ly=sy-mm(2)-7.2-j*9.6;if(!j&&l.startsWith("Annual paid service")){const w=T(pg,"Annual paid service",MX+mm(10),ly,7.2,B,{c:K.svcTx});T(pg,l.slice(19),MX+mm(10)+w+R.widthOfTextAtSize(" ",7.2),ly,7.2,R,{c:K.svcTx})}else T(pg,l,MX+mm(10),ly,7.2,R,{c:K.svcTx})});
      yy=top-warH-mm(4)}
    /* payment */
    secT(pg,"Payment Details",MX,yy-6,"bank",CW);yy-=6+mm(2.5);{const rw=mm(78),lw=CW-rw-mm(6),top=yy;const rh=payH/BK.length;rr(pg,MX,top-payH,lw,payH,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});
      BK.forEach(([k,v],i)=>{const yb=top-(i+1)*rh;if(i%2===0)rect(pg,MX+0.4,yb+0.2,lw-0.8,rh-0.4,{color:K.cream2});T(pg,k,MX+mm(4.5),yb+rh/2-2.3,6.6,S,{c:K.muted,ls:6.6*0.14});T(pg,v,MX+lw-mm(4.5),yb+rh/2-2.8,8,B,{a:"r",c:K.ink,max:lw-mm(40)})});
      const x=MX+lw+mm(6);rr(pg,x,top-payH,rw,payH,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});rect(pg,x,top-payH+0.4,mm(1),payH-0.8,{color:K.gold});
      if(bankK!=="cur"&&window.qrcode){try{const note=(label+" "+String(d.customer||"").replace(/^(MR|MS|MRS|DR)\.?\s*/i,"")).replace(/[^A-Za-z0-9 \/-]/g,"").slice(0,40);
        const url=`upi://pay?pa=${RC_UPI.pa}&pn=${encodeURIComponent(RC_UPI.pn)}${due>0?"&am="+(due/100).toFixed(2):""}&cu=INR&tn=${encodeURIComponent(note)}`;const qs=mm(25);qr(pg,url,x+mm(4.5),top-payH/2-qs/2,qs,true)}catch(_){}
        const cx=x+mm(4.5)+mm(25)+(rw-mm(4.5)-mm(25))/2;T(pg,"SCAN & PAY",cx,top-payH/2+mm(8),6.6,B,{a:"c",c:K.ink,ls:6.6*0.24});T(pg,"Any UPI app",cx,top-payH/2+mm(8)-9,6.2,R,{a:"c",c:K.muted});
        if(due>0){T(pg,money0(due),cx,top-payH/2-mm(3),15,B,{a:"c",c:K.gold3,max:rw-mm(36)});T(pg,isQ?"ADVANCE TO BOOK":isF?"BALANCE DUE":"BALANCE ON INSTALLATION",cx,top-payH/2-mm(3)-mm(4),6,S,{a:"c",c:K.muted,ls:6*0.18,max:rw-mm(34)})}}
      else{const cx=x+rw/2;T(pg,"BANK TRANSFER",cx,top-mm(9),7.4,B,{a:"c",c:K.ink,ls:7.4*0.24});T(pg,"NEFT · IMPS · RTGS · Cheque in favour of SV SCREENS",cx,top-mm(9)-10,6.2,R,{a:"c",c:K.muted,max:rw-mm(8)});
        if(due>0){T(pg,money0(due),cx,top-payH/2-mm(4),15,B,{a:"c",c:K.gold3});T(pg,isQ?"ADVANCE TO BOOK":isF?"BALANCE DUE":"BALANCE ON INSTALLATION",cx,top-payH/2-mm(8),6,S,{a:"c",c:K.muted,ls:6*0.18})}}
      yy=top-payH-mm(4)}
    /* signature + acceptance */
    {const bw=(CW-mm(6))/2,top=yy;rr(pg,MX,top-sigH,bw,sigH,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});const lx=MX+mm(5);
      T(pg,isQ?"QUOTATION PREPARED BY":"BOOKED & VERIFIED BY",lx,top-mm(3.2)-6.3,6.3,B,{c:K.gold3,ls:6.3*0.26});const nm=title(exec||"SV Screens");T(pg,nm,lx,top-mm(3.2)-6.3-mm(3)-15,19,CI,{c:K.ink,max:bw-mm(36)});
      const ly=top-mm(3.2)-6.3-mm(3)-15-mm(2.2);ln(pg,lx,ly,lx+mm(44),ly,0.7,K.ink);T(pg,U(exec||"SV SCREENS"),lx,ly-mm(1.6)-8,8.4,B,{c:K.ink,ls:0.5,max:bw-mm(36)});
      const ep=fmtPhone(d.execPhone||(exec?rcPhoneOf(exec):""));T(pg,`Authorised Signatory · ${dateS}${ep?" · "+ep.replace("+91-","+91 "):""}`,lx,ly-mm(1.6)-8-9,6.6,R,{c:K.muted,ls:0.4,max:bw-mm(32)});
      if(d.stamp!==false)stamp(pg,MX+bw-mm(3)-mm(12.5),top-mm(2)-mm(12.5),mm(25)/120,dateS);
      const cx=MX+bw+mm(6);rr(pg,cx,top-sigH,bw,sigH,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});T(pg,isQ?"QUOTATION ACCEPTANCE":"CUSTOMER CONFIRMATION",cx+mm(5),top-mm(3.2)-6.3,6.3,B,{c:K.gold3,ls:6.3*0.26});
      wrap(isQ?"I accept the sizes, colours, quantities, rates and terms mentioned in this quotation.":"I confirm the measurements, specifications, colours and amounts are correct and approved by me.",I,7.2,bw-mm(10)).slice(0,2).forEach((l,i)=>T(pg,l,cx+mm(5),top-mm(3.2)-6.3-mm(2)-8-i*10,7.2,I,{c:K.muted}));
      const by=top-sigH+mm(5.6);const w1=(bw-mm(10)-mm(5))*1.3/2.3;ln(pg,cx+mm(5),by,cx+mm(5)+w1,by,0.7,K.ink);ln(pg,cx+mm(5)+w1+mm(5),by,cx+bw-mm(5),by,0.7,K.ink);
      T(pg,"SIGNATURE",cx+mm(5),by-mm(1.2)-6,6,B,{c:K.muted,ls:6*0.2});T(pg,"DATE",cx+mm(5)+w1+mm(5),by-mm(1.2)-6,6,B,{c:K.muted,ls:6*0.2});yy=top-sigH}
    /* process steps, pinned to the bottom */
    if(showSteps){const st=isQ?[["check","APPROVE","Confirm sizes, colours & rates"],["rupee","BOOK",adv.chq?"Cancelled cheque to book":OPT?`Pay ${adv.pct}% of your chosen option`:`Pay ${money0(adv.amt)} advance`],["factory","CRAFT","Made at our factory to your size"],["hammer","INSTALL",d.iDate?"On or before "+rcDate(d.iDate):"Within 7 days of advance"]]
        :[["check","CONFIRMED","Order & sizes approved"],["factory","CRAFT","Made at our factory to your size"],["hammer","INSTALL",d.iDate?"On "+rcDate(d.iDate):"Within 7 days of advance"],["shield","WARRANTY","Certificate after installation"]];
      const cw=CW/4,cyy=BOT+mm(2)+mm(15);for(let k=0;k<30;k++){const t=k/30;ln(pg,MX+cw/2+(CW-cw)*t,cyy,MX+cw/2+(CW-cw)*(t+1/30)+0.2,cyy,0.85,mix("#b8913d",t<0.5?"#d9b768":"#b8913d",t<0.5?t*2:(1-t)*2))}
      st.forEach(([ic,a,b],i)=>{const cx=MX+cw*i+cw/2;badge(pg,ic,cx,cyy,mm(3.9),K.ink,K.gold2,mm(3.8),{ring:1.4});T(pg,a,cx,cyy-mm(3.75)-mm(1.6)-7,7,B,{a:"c",c:K.ink,ls:7*0.24});T(pg,b,cx,cyy-mm(3.75)-mm(1.6)-7-9,6.4,R,{a:"c",c:K.muted,max:cw-mm(3)})})}
    return total};
  {const avail=y-BOT;let tsz=7.1,steps=true;if(p2(tsz,true,false)>avail)steps=false;while(p2(tsz,steps,false)>avail&&tsz>6.2)tsz-=0.1;p2(tsz,steps,true)}
  /* ---------- 4 · TECHNICAL DRAWINGS (3 per page, cards share the page height) ---------- */
  const draws=[];main.forEach((r,i)=>{if(r.w>0&&r.h>0)draws.push({r,i})});
  for(let j=0;j<draws.length;j+=3){pg=newPage();const top=header(pg,false,false);/* band title overridden below */
    const bandY=top+mm(5);rect(pg,0,bandY,W,mm(15),{color:K.cream});ln(pg,0,bandY,W,bandY,0.57,K.line);T(pg,"TECHNICAL DRAWINGS",MX,bandY+mm(7.5)-5,15,C6,{c:K.ink,ls:15*0.32});
    {let mx=W-MX;for(let i=metaL.length-1;i>=0;i--){const [k,v]=metaL[i];const w=Math.max(wOf(v,B,9.6),wOf(k,S,5.8,5.8*0.22));T(pg,k,mx,bandY+mm(7.5)+3,5.8,S,{a:"r",c:K.muted,ls:5.8*0.22});T(pg,v,mx,bandY+mm(7.5)-8.5,9.6,B,{a:"r",c:K.ink});mx-=w+mm(8)}}
    const grp=draws.slice(j,j+3);const avail=top-(BOT);const gap=mm(3.5);let ch=(avail-gap*2)/3;if(grp.length<3)ch=Math.min((avail-gap*(grp.length-1))/grp.length,mm(120));
    let yy=top;grp.forEach(g=>{drawCard(pg,g,yy,ch);yy-=ch+gap});
    const left=yy+gap-BOT;if(left>avail*0.25&&!careDone)careCard(pg,yy,Math.min(left,mm(95)))}
  /* ---------- 5 · BACK COVER with the Sanskrit blessing (every document) ---------- */
  {pg=newPage();rect(pg,0,0,W,H,{color:K.ink});frame(pg);let yy=H-mm(24)-7.4;T(pg,"WHY HOMEOWNERS CHOOSE",W/2+1.5,yy,7.4,R,{a:"c",c:K.d2,ls:7.4*0.42});yy-=mm(2)+28;T(pg,"SV SCREENS",W/2+4.5,yy,30,C6,{a:"c",c:K.gold2,ls:30*0.3});
    yy-=mm(7);orn(pg,W/2,yy);yy-=mm(8);
    const why=[["factory","Direct manufacturer","Factory pricing, no middlemen"],["layers","Jindal aluminium","Premium sections & accessories"],["ruler","Made to measure","Every piece custom-built to your opening"],["award",wy?`Up to ${wy}-year warranty`:"Written warranty","Certificate issued after installation"],["team","Own installation team","Trained, uniformed, on time"],["headset","Service & support","One call, we are there"]];
    const cw=(W-mm(44)-mm(6))/2,chh=mm(19);why.forEach(([ic,a,b],i)=>{const x=mm(22)+(i%2)*(cw+mm(6)),yt=yy-Math.floor(i/2)*(chh+mm(6));rect(pg,x,yt-chh,cw,chh,{color:K.why,borderColor:K.gold,borderWidth:0.7,borderOpacity:0.6});rect(pg,x,yt-chh,mm(1),chh,{color:K.gold});
      badge(pg,ic,x+mm(5)+mm(4.5),yt-chh/2,mm(4.5),"#c9a24c",K.ink,mm(4.4),{onDark:1});T(pg,a,x+mm(18),yt-chh/2+1.5,12.5,C7,{c:K.white,max:cw-mm(22)});T(pg,b,x+mm(18),yt-chh/2-9,7,R,{c:K.d5,max:cw-mm(22)})});
    yy-=3*chh+2*mm(6);
    try{yy-=mm(18);const sc=4,cv=document.createElement("canvas");cv.width=1100*sc;cv.height=64*sc;const g=cv.getContext("2d");g.scale(sc,sc);g.fillStyle="#d9b768";g.textAlign="center";g.textBaseline="middle";
      try{const fnt=new FontFace("SvDeva","url(rcpt/deva-600.ttf)",{weight:"600"});await fnt.load();document.fonts.add(fnt)}catch(_){}
      g.font="600 30px 'SvDeva','Noto Serif Devanagari','Noto Sans Devanagari','Mangal','Nirmala UI',serif";g.fillText("सर्वे भवन्तु सुखिनः · सर्वे सन्तु निरामयाः",550,32);
      const im=await doc.embedPng(cv.toDataURL("image/png"));const iw=mm(150),ih=iw*64/1100;pg.drawImage(im,{x:W/2-iw/2,y:yy-ih/2,width:iw,height:ih});yy-=ih/2+mm(1)+7.2;T(pg,"May every home be happy, may every family be well.",W/2,yy,7.2,I,{a:"c",c:K.d3})}catch(_){}
    yy-=mm(9)+15;T(pg,isQ?"Thank you for considering SV Screens.":isF?"Thank you for trusting SV Screens.":"Thank you for choosing SV Screens.",W/2,yy,19,C6,{a:"c",c:K.white});yy-=mm(2.6)+9;T(pg,isQ?"We look forward to protecting your home with craftsmanship that lasts.":isF?"Your home is now protected with craftsmanship that lasts.":"Your order is confirmed – our team will be with you on the installation day.",W/2,yy,8,I,{a:"c",c:K.gold2});
    /* footer block */
    const fb=mm(22);{const qs=mm(24)-mm(3.2),qx=mm(22),qy=fb+mm(4.6);rr(pg,qx,qy,mm(24),mm(24),mm(1),{color:K.white});if(window.qrcode){try{qr(pg,`https://wa.me/917678616311?text=${encodeURIComponent("Hello SV Screens, "+(isQ?"quotation ":isF?"receipt ":"order ")+label)}`,qx+mm(1.6),qy+mm(1.6),qs,false)}catch(_){}}
      link(pg,qx,qy,mm(24),mm(24),`https://wa.me/917678616311?text=${encodeURIComponent("Hello SV Screens, "+(isQ?"quotation ":isF?"receipt ":"order ")+label)}`);icon(pg,"wa",qx+mm(1.5),fb+mm(1.4),mm(3),K.wa,2.2);T(pg,"CHAT WITH US",qx+mm(3.6),fb+mm(1.4)-2.2,6,B,{c:K.d2,ls:6*0.16})}
    {const lw=mm(24),lh=logoH(lw);const cy0=fb+mm(1.6)*2+6.4+7.4+9+lh/2+mm(4);if(LOGO)logo(pg,W/2,cy0+mm(2),lw);phoneRow(pg,W/2,fb+mm(1.6)*2+6.4+7.4+mm(1.4),{sz:9,sz2:9,c1:K.gold2,c2:K.gold2});
      const ey=fb+mm(1.6)+6.4+mm(1);const parts=[["mail","info@svscreens.in"],["globe","www.svscreens.in"]];const ws=parts.map(([,s])=>mm(3)+mm(1.2)+wOf(s,R,7.4));let x=W/2-(ws[0]+ws[1]+mm(4))/2;
      parts.forEach(([ic,s],i)=>{icon(pg,ic,x+mm(1.5),ey+2.6,mm(3),K.gold2,2);T(pg,s,x+mm(4.2),ey,7.4,R,{c:K.d2});x+=ws[i]+mm(4)});
      wrap(ADDR,R,6.4,mm(100)).forEach((l,i)=>T(pg,l,W/2,fb+mm(1.4)-i*8.4,6.4,R,{a:"c",c:hex("#8f8571")}))}
    {const rx=W-mm(22);T(pg,"DOCUMENT ID",rx,fb+mm(13),5.8,R,{a:"r",c:K.gold,ls:5.8*0.28});T(pg,label,rx,fb+mm(13)-mm(0.8)-9,8.6,S,{a:"r",c:K.white});T(pg,dateS,rx,fb+mm(13)-mm(0.8)-9-9,6.4,R,{a:"r",c:K.d3})}
    {const yr=new Date().getFullYear();T(pg,`© ${yr} SV SCREENS · ALL RIGHTS RESERVED`,W/2+0.7,mm(10.5)+8,5.8,B,{a:"c",c:K.gold,ls:5.8*0.24});T(pg,"Document design, technical drawings, layout & content are the intellectual property of SV Screens. Reproduction or reuse without written permission is prohibited.",W/2,mm(10.5),5.8,R,{a:"c",c:hex("#7d7362"),ls:0.3,max:W-mm(30)})}}
  const paper=pages.filter((p,i)=>!(i===0||i===pages.length-1));paper.forEach((p,i)=>footer(p,i+1,paper.length));
  return await doc.save();

  /* ================= helpers needing page context ================= */
  function qr(pg,url,x,y,size,border){const q=qrcode(0,"M");q.addData(url);q.make();const n=q.getModuleCount(),cell=size/n;if(border)rect(pg,x-mm(1.5),y-mm(1.5),size+mm(3),size+mm(3),{color:K.white,borderColor:K.line,borderWidth:0.57});
    for(let r=0;r<n;r++){let c=0;while(c<n){if(q.isDark(r,c)){let e=c;while(e+1<n&&q.isDark(r,e+1))e++;rect(pg,x+c*cell,y+size-(r+1)*cell,(e-c+1)*cell+0.04,cell+0.04,{color:K.ink});c=e+1}else c++}}}
  function arcText(pg,s,cx,cy,r,f,sz,ls,c,top,rot0){s=clean(s);const ws=[...s].map(ch=>f.widthOfTextAtSize(ch,sz));const L=ws.reduce((a,b)=>a+b,0)+ls*(s.length-1);let a=top?Math.PI/2+L/r/2+rot0:3*Math.PI/2-L/r/2+rot0;
    [...s].forEach((ch,i)=>{const w=ws[i],dl=w/r;const th=top?a-dl/2:a+dl/2;const px=cx+r*Math.cos(th),py=cy+r*Math.sin(th);const phi=top?th-Math.PI/2:th+Math.PI/2;
      if(ch!==" ")pg.drawText(ch,{x:px-(w/2)*Math.cos(phi),y:py-(w/2)*Math.sin(phi),size:sz,font:f,color:c,rotate:P.radians(phi)});a+=top?-(w+ls)/r:(w+ls)/r})}
  function seal(pg,cx,cy,s,n){/* gold rosette: 72-point star, dark disc, curved text, dynamic number */
    [[1.4,0.16],[0.8,0.12],[0.3,0.1]].forEach(([o,a])=>circ(pg,cx,cy-o*mm(1),59.5*s+o,{color:P.rgb(0,0,0),opacity:a}));
    const pt=k=>{const rad=k%2?55:59.5,an=Math.PI*k/36-Math.PI/2;return [60+rad*Math.cos(an),60+rad*Math.sin(an)]};const toP=([u,v])=>[cx+(u-60)*s,cy-(v-60)*s];
    const stops=[[0,"#f2d98f"],[0.45,"#c49a43"],[0.7,"#e8c977"],[1,"#8a6a2a"]];const gc=t=>{let k=0;while(k<stops.length-2&&t>stops[k+1][0])k++;return mix(stops[k][1],stops[k+1][1],Math.min(1,Math.max(0,(t-stops[k][0])/(stops[k+1][0]-stops[k][0]))))};
    for(let k=0;k<72;k++){const a=pt(k),b=pt(k+1);const t=((a[0]+b[0])/2+(a[1]+b[1])/2)/240;poly(pg,[toP([60,60]),toP(a),toP(b)],{color:gc(t),borderColor:gc(t),borderWidth:0.3})}
    circ(pg,cx,cy,50*s,{color:K.ink});circ(pg,cx,cy,47*s,{borderColor:hex("#d4b066"),borderWidth:1.6*s});circ(pg,cx,cy,27*s,{borderColor:hex("#c9a24c"),borderWidth:0.7*s});
    arcText(pg,"CERTIFIED WARRANTY",cx,cy,37*s,B,6.6*s,1.6*s,K.gold2,true,0);arcText(pg,"★ SV SCREENS ★",cx,cy,41.5*s+6*s*0.72,S,6*s,2.2*s,K.gold,false,0);
    const ns=String(n);T(pg,ns,cx,cy-9*s,34*s*(ns.length>1?0.82:1),C7,{a:"c",c:hex("#e3c673")});T(pg,"YEARS",cx+1.2*s,cy-19.5*s,6.4*s,B,{a:"c",c:K.d1,ls:2.4*s})}
  function paidSeal(pg,cx,cy,s,date){/* gold rosette "PAID IN FULL" – final receipt cover */
    [[1.4,0.16],[0.8,0.12],[0.3,0.1]].forEach(([o,a])=>circ(pg,cx,cy-o*mm(1),59.5*s+o,{color:P.rgb(0,0,0),opacity:a}));
    const pt=k=>{const rad=k%2?55:59.5,an=Math.PI*k/36-Math.PI/2;return [60+rad*Math.cos(an),60+rad*Math.sin(an)]};const toP=([u,v])=>[cx+(u-60)*s,cy-(v-60)*s];
    const stops=[[0,"#f2d98f"],[0.45,"#c49a43"],[0.7,"#e8c977"],[1,"#8a6a2a"]];const gc=t=>{let k=0;while(k<stops.length-2&&t>stops[k+1][0])k++;return mix(stops[k][1],stops[k+1][1],Math.min(1,Math.max(0,(t-stops[k][0])/(stops[k+1][0]-stops[k][0]))))};
    for(let k=0;k<72;k++){const a=pt(k),b=pt(k+1);const t=((a[0]+b[0])/2+(a[1]+b[1])/2)/240;poly(pg,[toP([60,60]),toP(a),toP(b)],{color:gc(t),borderColor:gc(t),borderWidth:0.3})}
    circ(pg,cx,cy,50*s,{color:K.ink});circ(pg,cx,cy,47*s,{borderColor:hex("#d4b066"),borderWidth:1.6*s});circ(pg,cx,cy,27*s,{borderColor:hex("#c9a24c"),borderWidth:0.7*s});
    arcText(pg,"FULL & FINAL",cx,cy,37*s,B,6.6*s,1.8*s,K.gold2,true,0);arcText(pg,"★ SV SCREENS ★",cx,cy,41.5*s+6*s*0.72,S,6*s,2.2*s,K.gold,false,0);
    T(pg,"PAID",cx+1*s,cy-4*s,19*s,C7,{a:"c",c:hex("#e3c673"),ls:1.5*s});T(pg,"IN FULL",cx+1*s,cy-14*s,6*s,B,{a:"c",c:K.d1,ls:2*s});if(date)T(pg,date,cx,cy-21.5*s,5*s,R,{a:"c",c:K.d3})}
  function stamp(pg,cx,cy,s,date){/* bronze round seal, rotated −12°, single ink */
    const ink=K.gold3,rot=12*Math.PI/180,op=0.92;const tp=(u,v)=>{const x=(u-60)*s,y=-(v-60)*s;return [cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)]};
    [[57,2.4],[53.5,0.8],[34,1.4],[31.5,0.6]].forEach(([r,w])=>circ(pg,cx,cy,r*s,{borderColor:ink,borderWidth:w*s,borderOpacity:op}));
    const ctext=(t,u,v,f,sz,ls,c)=>{t=clean(t);const w=wOf(t,f,sz*s,ls*s);const [px,py]=tp(u,v);pg.pushOperators(P.setCharacterSpacing(ls*s));pg.drawText(t,{x:px-(w/2)*Math.cos(rot),y:py-(w/2)*Math.sin(rot),size:sz*s,font:f,color:c||ink,opacity:op,rotate:P.radians(rot)});pg.pushOperators(P.setCharacterSpacing(0))};
    const arc=(t,r,f,sz,ls,top)=>{t=clean(t);const ws=[...t].map(ch=>f.widthOfTextAtSize(ch,sz*s));const L=ws.reduce((a,b)=>a+b,0)+ls*s*(t.length-1);let a=top?Math.PI/2+L/(r*s)/2+rot:3*Math.PI/2-L/(r*s)/2+rot;
      [...t].forEach((ch,i)=>{const w=ws[i],dl=w/(r*s);const th=top?a-dl/2:a+dl/2;const px=cx+r*s*Math.cos(th),py=cy+r*s*Math.sin(th);const phi=top?th-Math.PI/2:th+Math.PI/2;if(ch!==" ")pg.drawText(ch,{x:px-(w/2)*Math.cos(phi),y:py-(w/2)*Math.sin(phi),size:sz*s,font:f,color:ink,opacity:op,rotate:P.radians(phi)});a+=top?-(w+ls*s)/(r*s):(w+ls*s)/(r*s)})};
    arc("SV SCREENS",43,B,9.4,2.4,true);arc("GHITORNI · NEW DELHI",49.5-6.2*0.72,S,6.2,1.9,false);
    ctext("★",14,62.5,B,8,0);ctext("★",106,62.5,B,8,0);ctext("AUTHORISED",60,54,B,7,1.2);
    poly(pg,[tp(31,57),tp(89,57),tp(89,66),tp(31,66)],{color:ink,opacity:op});ctext("SIGNATORY",60,64,B,6.2,1.4,K.white);ctext(date,60,74,S,5.6,1)}
  function tone(n){n=String(n||"").toUpperCase();return /WHITE|SAFED/.test(n)?hex("#ece9e2"):/BLACK|KAALA|KALA/.test(n)?hex("#24211c"):/CHAMPAGNE/.test(n)?hex("#cdbf9c"):/WOOD/.test(n)?hex("#8b4f2a"):/BROWN|COFFEE/.test(n)?hex("#7a5236"):/GR[AE]Y|SILVER|CHARCOAL/.test(n)?hex("#8d9093"):/IVORY|CREAM|BEIGE|OFF/.test(n)?hex("#e8dcc0"):/BLUE/.test(n)?hex("#5577a0"):hex("#3a342a")}
  /* product reading of a row (kept from v2, extended with the website configurator's products) */
  function info(r){const JX={details:[d.notes,d.band].join(" "),product:d.band||""};const t=[r.d,r.loc,r.var,r.op,d.band].join(" ").toUpperCase();let f={};try{f=icRowFlags(r,JX)}catch(_){}const combo=(()=>{try{return icCombo(r)}catch(_){return false}})();
    const sk=svKind(r),p4r=svIs4P(r)&&(sk==="door"||sk==="honey");
    const kind=sk==="sec"?"security":sk==="cry"?"fold":sk==="duet"?"duet":sk==="grill"?"grill":sk==="zebra"?"zebra":sk==="fixed"?"fixed":p4r||(combo&&sk!=="honey")?"combo":sk==="honey"?"honey":sk==="window"?"window":/FROST|FRUST/.test(t)&&/PANEL|FOLD/.test(t)?"fold":"pleat";
    const p4=kind==="combo"?svP4(r):null;
    const pm=t.match(/\b(\d|TWO|THREE|FOUR|FIVE|SIX)\s*-?\s*PANEL/);let panels=pm?({TWO:2,THREE:3,FOUR:4,FIVE:5,SIX:6}[pm[1]]||+pm[1]):f.dbl||/DOUBLE/.test(t)?2:1;if(kind==="fold")panels=pm?panels:Math.max(2,Math.round(r.w/75));
    let op=String(r.op||"").toUpperCase();if(!op)op=/TWO\s*-?\s*WAY|FREEDOM/.test(t)?"TW":/CENT(RE|ER)|MIDDLE|BEECH/.test(t)?"C":/R\s*-?\s*TO\s*-?\s*L|RIGHT\s*TO\s*LEFT|\bRTL\b/.test(t)?"RL":/L\s*-?\s*TO\s*-?\s*R|LEFT\s*TO\s*RIGHT|\bLTR\b/.test(t)?"LR":"";
    const opAuto=!op;if(kind==="security"&&/^H/.test(op||""))op=op==="HR"?"RL":"LR";if(!op)op=kind==="security"?"LR":kind==="grill"||kind==="zebra"?"FIX":panels>=2&&kind!=="fold"?"C":"LR";if(op==="C"&&panels<2&&!["security","fold"].includes(kind))panels=2;if(kind==="combo"){op="4P";panels=4}if(kind==="fixed"){op="FIX";panels=1}
    const sleek=!!f.sleek||/SLEEK/.test(String(r.var||"").toUpperCase());const frosted=/FROST|FRUST/.test(t)||String(r.var||"").toUpperCase()==="FROSTED"||/FROST/.test(svU(r.cN));
    const lay=kind==="combo"?{m:p4.s==="M"||p4.m==="M",f:p4.s==="H"||p4.m==="H"}:svLayers(r);const CC=svCols(r);const cm=CC.m||(lay.m&&lay.f?"BLACK":""),cf=CC.f;
    let pc=CC.p,mc=lay.m&&lay.f?`MESH ${cm}\nFABRIC ${cf||"?"}`:lay.f?cf:cm;if(!pc&&!mc){try{[pc,mc]=icSplitCol(r.col,r,JX)}catch(_){const p=String(r.col||"").split("/");pc=p[0]||"";mc=p[1]||""}}
    const mk=svRowMesh(r,[d.band,d.notes].join(" "));
    let mt="";try{mt=icMeshType(r,JX)}catch(_){}if(/BAHAR|KAATO/i.test(mt))mt="";
    if(!mt||["fold","security","grill","zebra"].includes(kind))mt=kind==="fold"?(frosted?"FROSTED ACRYLIC PANEL":"CRYSTAL ACRYLIC FOLDING"):kind==="security"?"SECURITY METAL MESH":kind==="grill"?"SS-316 INVISIBLE GRILL":kind==="zebra"?"ZEBRA BLIND FABRIC":bandName;
    const meshT=mk==="ss"||(!mk&&/SS-?304|STAINLESS|STEEL/.test(t+mt))?"ss":/CHARCOAL|GR[AE]Y/.test(svU(cm||mc))?"grey":"black";
    return {kind,panels,op,opAuto,sleek,frosted,tw:!!f.tw||op==="TW",pc:String(pc).trim(),mc:String(mc).trim(),cm:svU(cm).trim(),cf:svU(cf).trim(),cn:svU(CC.n).trim(),lay,mk,p4,mt,combo,meshT}}
  function arrow(pg,x,y,dir,c,s){s=s||4;let p;if(dir==="l")p=[[x,y],[x+s,y+s/2],[x+s,y-s/2]];else if(dir==="r")p=[[x,y],[x-s,y+s/2],[x-s,y-s/2]];else if(dir==="u")p=[[x,y],[x-s/2,y-s],[x+s/2,y-s]];else p=[[x,y],[x-s/2,y+s],[x+s/2,y+s]];poly(pg,p,{color:c})}
  /* the door itself, fitted into box (ax,ay,aw,ah) with dimension lines */
  function door(pg,r,I,ax,ay,aw,ah){const padL=26,padB=22,padT=I.kind==="combo"?24:16,padR=8;const bw=aw-padL-padR,bh=ah-padB-padT;const sc=Math.min(bw/r.w,bh/r.h);const fw=r.w*sc,fh=r.h*sc;const fx=ax+padL+(bw-fw)/2,fy=ay+padB+(bh-fh)/2;
    const PC=tone(I.pc),pf=Math.max(2.6,Math.min(6,Math.min(fw,fh)*0.035)),botH=I.sleek?Math.max(1.6,pf*0.4):pf*1.2;
    /* 3D: extruded profile (top + side faces), cast shadow on the floor */
    const PH=toHex(PC),dd=Math.max(4,Math.min(11,Math.min(fw,fh)*0.055)),ex=dd*0.85,ey=dd*0.6;
    for(let k=0;k<6;k++)poly(pg,[[fx+k*0.6,fy-0.5],[fx+fw,fy-0.5],[fx+fw+ex*1.8-k,fy-4-k*0.9],[fx+ex*1.8+k*2,fy-4-k*0.9]],{color:P.rgb(0,0,0),opacity:0.035});
    poly(pg,[[fx,fy+fh],[fx+fw,fy+fh],[fx+fw+ex,fy+fh+ey],[fx+ex,fy+fh+ey]],{color:mix(PH,"#ffffff",0.28),borderColor:K.ink,borderWidth:0.3});
    poly(pg,[[fx+fw,fy],[fx+fw+ex,fy+ey],[fx+fw+ex,fy+fh+ey],[fx+fw,fy+fh]],{color:mix(PH,"#000000",0.32),borderColor:K.ink,borderWidth:0.3});
    rect(pg,fx,fy,fw,fh,{color:PC,borderColor:K.ink,borderWidth:0.5});const ix=fx+pf,iy=fy+botH,iw=fw-2*pf,ih=fh-pf-botH;
    const glassView=(x,y,w,h,frost)=>{for(let k=0;k<10;k++){const t=k/9;rect(pg,x,y+h*k/10,w,h/10+0.3,{color:frost?mix("#e4e6e8","#f1f2f3",t):mix("#eef1f3","#f7f8f9",t)})}};
    const meshPanel=(x,y,w,h,stack,handle)=>{glassView(x,y,w,h);const mc=I.meshT==="ss"?hex("#2c3035"):I.meshT==="grey"?hex("#8a9097"):hex("#3d4248");rect(pg,x,y,w,h,{color:mc,opacity:I.meshT==="ss"?0.34:I.meshT==="grey"?0.08:0.14});
      const pitch=Math.max(1.4,Math.min(2.4,w/55));let k=0;for(let xx=x+pitch;xx<x+w-0.4;xx+=pitch,k++)ln(pg,xx,y,xx,y+h,k%2?0.12:0.2,mc,{op:k%2?0.25:0.45});const cg=Math.max(14,h/7);for(let yy=y+cg;yy<y+h-5;yy+=cg)ln(pg,x,yy,x+w,yy,0.2,mc,{op:0.5});
      if(stack)rect(pg,stack==="l"?x:x+w-3,y,3,h,{color:PC,borderColor:K.ink,borderWidth:0.25});if(handle){const hx=handle==="l"?x:x+w-4;rect(pg,hx,y,4,h,{color:PC,borderColor:K.ink,borderWidth:0.3});rect(pg,hx+1.2,y+h*0.45,1.6,h*0.12,{color:K.gold})}};
    const fabPanel=(x,y,w,h,stack,handle)=>{const fn=String(I.mc||"").split(/\n|\//).map(s=>s.replace(/^\s*(FABRIC|MESH)\s*/i,"").trim()).filter(Boolean).pop()||"";const fc=/WHITE|BLACK|BROWN|COFFEE|WOOD|GR[AE]Y|SILVER|IVORY|CREAM|BEIGE|BLUE/i.test(fn)?tone(fn):hex("#e8dcc0");
      rect(pg,x,y,w,h,{color:fc});const pitch=Math.max(1.6,Math.min(2.8,w/42));for(let xx=x;xx<x+w-0.4;xx+=pitch){rect(pg,xx,y,pitch*0.5,h,{color:P.rgb(0,0,0),opacity:0.05});ln(pg,xx,y,xx,y+h,0.22,P.rgb(0,0,0),{op:0.2})}rect(pg,x,y+h-2.5,w,2.5,{color:P.rgb(1,1,1),opacity:0.18});
      if(stack)rect(pg,stack==="l"?x:x+w-3,y,3,h,{color:PC,borderColor:K.ink,borderWidth:0.25});if(handle){const hx=handle==="l"?x:x+w-4;rect(pg,hx,y,4,h,{color:PC,borderColor:K.ink,borderWidth:0.3});rect(pg,hx+1.2,y+h*0.45,1.6,h*0.12,{color:K.gold})}};
    const n=Math.max(1,I.panels);let label="";
    if(I.kind==="security"){glassView(ix,iy,iw,ih);const bar=hex("#1f2226"),st=Math.max(2.6,Math.min(4.2,iw/42));for(let xx=ix+st/2;xx<ix+iw-0.5;xx+=st)rect(pg,xx-0.65,iy,1.3,ih,{color:bar});[0.06,0.5,0.94].forEach(f=>rect(pg,ix,iy+ih*f-0.8,iw,1.6,{color:bar,opacity:0.9}));
      const rl=I.op==="RL";const hx=rl?ix+2:ix+iw-6;rect(pg,hx,iy,4,ih,{color:K.ink2});rect(pg,hx+0.8,iy+ih*0.5-7,2.4,14,{color:K.gold});circ(pg,hx+2,iy+ih*0.5-10,1.4,{color:K.gold});label="SLIDING FOLDING · LOCK"}
    else if(I.kind==="fold"){glassView(ix,iy,iw,ih,I.frosted);const sw=Math.max(2.6,Math.min(5.5,iw/Math.max(12,Math.round(r.w/9))));let k=0;for(let xx=ix;xx<ix+iw-0.4;xx+=sw,k++){if(I.frosted)rect(pg,xx+0.5,iy,sw-1,ih,{color:P.rgb(1,1,1),opacity:0.55});else if(k%2)rect(pg,xx,iy,sw,ih,{color:hex("#8fb3c9"),opacity:0.1});
        rect(pg,xx-0.45,iy,0.9,ih,{color:hex("#2a2d31")});ln(pg,xx+0.9,iy,xx+0.9,iy+ih,0.2,K.white,{op:0.9})}
      if(!I.frosted){ln(pg,ix+iw*0.12,iy+ih*0.7,ix+iw*0.28,iy+ih*0.88,0.7,K.white,{op:0.8});ln(pg,ix+iw*0.16,iy+ih*0.58,ix+iw*0.38,iy+ih*0.84,0.45,K.white,{op:0.7})}
      const hs=I.op==="C"&&n>=2?[ix+iw/2-2.3,ix+iw/2+0.3]:[I.op==="RL"?ix+0.6:ix+iw-2.6];hs.forEach(h0=>{rect(pg,h0,iy,2,ih,{color:K.ink2});rect(pg,h0+0.4,iy+ih*0.5-8,1.2,16,{color:K.gold})});
      const py=fy+fh+5,m=Math.min(24,Math.max(6,Math.round(iw/sw/2)));for(let q=0;q<m;q++)ln(pg,fx+fw*q/m,py+(q%2?3:0),fx+fw*(q+1)/m,py+((q+1)%2?3:0),0.6,K.ink2);label=I.frosted?"FROSTED ACRYLIC · FOLDING":"CLEAR ACRYLIC · FOLDING"}
    else if(I.kind==="grill"){glassView(ix,iy,iw,ih);const st=Math.max(3,Math.min(6,iw/24));for(let xx=ix+st;xx<ix+iw-1;xx+=st)ln(pg,xx,iy,xx,iy+ih,0.5,hex("#9aa0a6"));label="SS WIRE @ 2\" C/C"}
    else if(I.kind==="zebra"){const fc=tone(I.mc||"BEIGE");const cas=Math.max(5,ih*0.06);const bh_=Math.max(3,ih/34);let k=0;for(let yy=iy;yy<iy+ih-cas;yy+=bh_,k++)rect(pg,ix,yy,iw,Math.min(bh_,iy+ih-cas-yy),{color:fc,opacity:k%2?0.55:1});rect(pg,ix,iy+ih-cas,iw,cas,{color:PC,borderColor:K.ink,borderWidth:0.3});label="ROLLER · DUAL FABRIC BANDS"}
    else if(I.kind==="duet"){fabPanel(ix,iy,iw/2,ih,"l",null);meshPanel(ix+iw/2,iy,iw/2,ih,null,null);ln(pg,ix+iw/2,iy,ix+iw/2,iy+ih,1.2,PC);rect(pg,ix+iw/2-2,iy,4,ih,{color:PC,borderColor:K.ink,borderWidth:0.3});rect(pg,ix+iw/2-0.8,iy+ih*0.45,1.6,ih*0.12,{color:K.gold});label="FABRIC + MESH · DUAL LAYER"}
    else if(I.kind==="fixed"){meshPanel(ix,iy,iw,ih,null,null);label="FIXED MESH · NON-OPENING"}
    else if(I.kind==="combo"){/* site video: ONE track. Side panels come from each jamb with their own handle bar; the middle panel hangs between those two handle bars, moves either way, NO bar in the centre.
        Side / middle can each be honeycomb or mesh (Sagar, 15 Dec 2026). */
      const p4=I.p4||{s:"H",m:"M"},SP=p4.s==="H"?fabPanel:meshPanel,MP=p4.m==="H"?fabPanel:meshPanel;
      const q=iw/4,hb=4,cb=4,bar=(x,w,c)=>{rect(pg,x,iy,w,ih,{color:c,borderColor:K.ink,borderWidth:0.3});rect(pg,x+w/2-0.9,iy+ih*0.44,1.8,ih*0.12,{color:K.gold})};
      SP(ix,iy,q,ih,"l",null);SP(ix+3*q,iy,q,ih,"r",null);MP(ix+q+hb,iy,2*q-2*hb,ih,null,null);
      /* each joint = honeycomb handle bar + mesh end bar, stuck together */
      const MB=mix(toHex(PC),"#000000",0.22);bar(ix+q-hb,hb,PC);bar(ix+q,hb,MB);bar(ix+3*q-hb,hb,MB);bar(ix+3*q,hb,PC);
      [ix+q,ix+3*q].forEach(x=>ln(pg,x,iy+0.5,x,iy+ih-0.5,0.5,hex("#1f2226")));
      label=`4-PANEL · SIDES ${p4.s==="H"?"HONEYCOMB":"MESH"} · MIDDLE ${p4.m==="H"?"HONEYCOMB":"MESH"} · NO CENTRE BAR`}
    else{const P_=I.kind==="honey"?fabPanel:meshPanel;if(I.op==="TW")P_(ix,iy,iw,ih,null,null),[ix,ix+iw-4].forEach(hx=>{rect(pg,hx,iy,4,ih,{color:PC,borderColor:K.ink,borderWidth:0.3});rect(pg,hx+1.2,iy+ih*0.45,1.6,ih*0.12,{color:K.gold})});
      else if(I.op==="C"&&n>=2){const pw=iw/n;for(let k=0;k<n;k++){const left=k<n/2;P_(ix+k*pw,iy,pw,ih,left?(k===0?"l":null):(k===n-1?"r":null),left&&k===Math.floor(n/2)-1?"r":!left&&k===Math.floor(n/2)?"l":null)}}
      else P_(ix,iy,iw,ih,I.op==="RL"?"r":"l",I.op==="RL"?"l":"r");if(I.op==="TW")label="FREEDOM TWO-WAY"}
    /* 3D: inner reveal shadow, glass sheen, profile bevel */
    for(let k=0;k<4;k++){rect(pg,ix,iy+ih-(k+1)*1.1,iw,1.1,{color:P.rgb(0,0,0),opacity:0.07*(4-k)/4});rect(pg,ix+k*1.1,iy,1.1,ih,{color:P.rgb(0,0,0),opacity:0.05*(4-k)/4})}
    if(!["zebra"].includes(I.kind)&&!(I.kind==="honey")){poly(pg,[[ix+iw*0.55,iy+ih],[ix+iw*0.72,iy+ih],[ix+iw*0.38,iy],[ix+iw*0.21,iy]],{color:P.rgb(1,1,1),opacity:0.16});poly(pg,[[ix+iw*0.76,iy+ih],[ix+iw*0.8,iy+ih],[ix+iw*0.46,iy],[ix+iw*0.42,iy]],{color:P.rgb(1,1,1),opacity:0.14})}
    ln(pg,fx+0.4,fy+fh-0.4,fx+fw-0.4,fy+fh-0.4,0.8,mix(PH,"#ffffff",0.55));ln(pg,fx+0.4,fy+0.4,fx+0.4,fy+fh-0.4,0.8,mix(PH,"#ffffff",0.45));ln(pg,fx+fw-0.4,fy+0.4,fx+fw-0.4,fy+fh-0.4,0.8,mix(PH,"#000000",0.35));
    ln(pg,ix,iy+ih,ix+iw,iy+ih,0.6,mix(PH,"#000000",0.45));ln(pg,ix+iw,iy,ix+iw,iy+ih,0.6,mix(PH,"#ffffff",0.5));
    if(!["security","fold","grill","zebra"].includes(I.kind)){rect(pg,fx,fy,fw,botH,{color:I.sleek?K.gold:PC});if(I.sleek)label=label?label+" · 10 MM SLEEK BOTTOM":"10 MM SLEEK BOTTOM"}
    rect(pg,fx-1.5,fy-1.4,fw+3,1.4,{color:K.gold3});
    /* opening arrows */
    {const oy=fy+fh+(I.kind==="fold"?11:I.kind==="combo"?11:6),c=K.gold3;const A=(x1,x2)=>{ln(pg,x1,oy,x2,oy,1,c);arrow(pg,x2,oy,x2>x1?"r":"l",c,3.6)};
      if(I.kind==="grill"||I.kind==="zebra"||I.kind==="fixed"){}else if(I.kind==="combo"){/* top view: one track · outer panels from the jambs, centre bar free both ways */
        const ty=oy,seg=(a,b,col)=>ln(pg,fx+fw*a,ty,fx+fw*b,ty,1.8,col);const p4=I.p4||{s:"H",m:"M"},LC=x=>x==="H"?hex("#8a5e3c"):hex("#26292d");seg(0.005,0.25,LC(p4.s));seg(0.25,0.75,LC(p4.m));seg(0.75,0.995,LC(p4.s));
        [0.25,0.75].forEach(f=>{rect(pg,fx+fw*f-2.4,ty-2.6,2.4,5.2,{color:PC,borderColor:K.ink,borderWidth:0.3});rect(pg,fx+fw*f,ty-2.6,2.4,5.2,{color:mix(toHex(PC),"#000000",0.22),borderColor:K.ink,borderWidth:0.3})});
        A(fx+fw*0.06,fx+fw*0.2);A(fx+fw*0.94,fx+fw*0.8);ln(pg,fx+fw*0.38,ty+6,fx+fw*0.62,ty+6,0.8,c);arrow(pg,fx+fw*0.37,ty+6,"l",c,3.2);arrow(pg,fx+fw*0.63,ty+6,"r",c,3.2)}
      else if(I.op==="C"){A(fx+fw*0.1,fx+fw*0.44);A(fx+fw*0.9,fx+fw*0.56)}else if(I.op==="TW"){A(fx+fw*0.5,fx+fw*0.12);A(fx+fw*0.5,fx+fw*0.88)}else if(I.op==="RL")A(fx+fw*0.9,fx+fw*0.1);else A(fx+fw*0.1,fx+fw*0.9)}
    if(label)T(pg,label,fx+fw/2,fy-mm(6.4)-12,5.4,B,{a:"c",c:K.gold3,ls:0.5,max:fw+padL});
    /* dimensions */
    const dc=K.gold3,dy=fy-mm(3.6);ln(pg,fx,fy-2,fx,dy-3,0.4,dc);ln(pg,fx+fw,fy-2,fx+fw,dy-3,0.4,dc);ln(pg,fx+4,dy,fx+fw-4,dy,0.6,dc);arrow(pg,fx,dy,"l",dc,4);arrow(pg,fx+fw,dy,"r",dc,4);
    const wl=`${r.w.toFixed(1)} cm · ${inch(r.w)}`;const ww=wOf(wl,B,7.4)+8;rect(pg,fx+fw/2-ww/2,dy-5.5,ww,11,{color:hex("#fdfbf6")});T(pg,wl,fx+fw/2,dy-2.6,7.4,B,{a:"c",c:K.ink});
    const dx=fx-mm(3.6);ln(pg,fx-2,fy,dx-3,fy,0.4,dc);ln(pg,fx-2,fy+fh,dx-3,fy+fh,0.4,dc);ln(pg,dx,fy+4,dx,fy+fh-4,0.6,dc);arrow(pg,dx,fy,"d",dc,4);arrow(pg,dx,fy+fh,"u",dc,4);
    const hl=`${r.h.toFixed(1)} cm · ${inch(r.h)}`;const hw=wOf(hl,B,7.4)+8;rect(pg,dx-5.5,fy+fh/2-hw/2,11,hw,{color:hex("#fdfbf6")});pg.drawText(clean(hl),{x:dx+2.6,y:fy+fh/2-hw/2+4,size:7.4,font:B,color:K.ink,rotate:P.degrees(90)})}
  function drawCard(pg,{r,i},top,ch){const x=MX,w=CW,hh=mm(8.5),code=`PC-${String(i+1).padStart(2,"0")}`;const I=info(r);
    rr(pg,x,top-ch,w,ch,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});rect(pg,x,top-hh,w,hh,{color:K.ink});rect(pg,x+mm(0.3),top-hh,w-mm(0.6),2,{color:K.ink});
    const cw_=wOf(code,B,7.4,7.4*0.14)+mm(4.4);rr(pg,x+mm(4),top-hh/2-mm(2.4),cw_,mm(4.8),mm(0.8),{color:K.gold2});T(pg,code,x+mm(4)+mm(2.2),top-hh/2-2.6,7.4,B,{c:K.ink,ls:7.4*0.14});
    T(pg,descOf(r),x+mm(4)+cw_+mm(3),top-hh/2-2.8,8,S,{c:K.white,ls:8*0.12,max:w-cw_-mm(52)});if(r.loc||r.fl)pill(pg,[U(r.loc),U(r.fl)].filter(Boolean).join(" · "),x+w-mm(4),top-hh/2-mm(2.1),{a:"r",bg:hex("#3a3123"),c:K.gold2,sz:5.8,ls:5.8*0.16,icon:"pin",ic:K.gold2,h:mm(4.2)});
    const spW=mm(72),cvW=w-spW,by=top-ch,bh=ch-hh;/* canvas with 5 mm grid */
    rect(pg,x+0.35,by+0.35,cvW-0.35,bh-0.35,{color:hex("#fdfbf6")});for(let gx=x+mm(5);gx<x+cvW;gx+=mm(5))ln(pg,gx,by+0.4,gx,by+bh,0.42,K.line2);for(let gy=by+mm(5);gy<by+bh;gy+=mm(5))ln(pg,x+0.4,gy,x+cvW,gy,0.42,K.line2);ln(pg,x+cvW,by,x+cvW,by+bh,0.57,K.line);
    const opT={C:"CENTRE OPENING",LR:"OPENS L → R",RL:"OPENS R → L",TW:"FREEDOM TWO-WAY",FIX:I.kind==="fixed"?"FIXED MESH · NON-OPENING":"FIXED","4P":"4-PANEL · NO CENTRE BAR"}[I.op]||"OPENS L → R";const tags=[I.kind==="security"?"SLIDING FOLDING":I.kind==="fold"?(I.op==="C"?"CENTRE OPENING":opT):opT,"3D VIEW · NOT TO SCALE"];let tx=x+mm(3);
    tags.forEach(t=>{const tw=wOf(t,B,5.8,5.8*0.12)+mm(3.2);rr(pg,tx,top-hh-mm(2.5)-mm(4.2),tw,mm(4.2),mm(0.8),{color:K.white,borderColor:K.gold,borderWidth:0.57});T(pg,t,tx+mm(1.6),top-hh-mm(2.5)-mm(2.1)-2.1,5.8,B,{c:K.gold3,ls:5.8*0.12});tx+=tw+mm(1.2)});
    door(pg,r,I,x+mm(2),by+mm(2),cvW-mm(4),bh-mm(9.5));
    /* spec column */
    const sx=x+cvW+mm(4),sw=spW-mm(8);const tbH=mm(9.6);const unitA=Math.round(rcUnitArea(r.w,r.h,minOf(r))*100)/100;
    const spec=[["WIDTH",`${r.w.toFixed(1)} cm · ${inch(r.w)}`],["HEIGHT",`${r.h.toFixed(1)} cm · ${inch(r.h)}`],["CHARGEABLE SLAB",`${rcSlab(r.w)}″ × ${rcSlab(r.h)}″`],["AREA · QTY",`${(r.isA?r.area:unitA).toFixed(2)} sq.ft · ${num(r.q)} ${Number(r.q)>1?"PCS":"PC"}`],["PROFILE · MESH COLOUR",U(r.col)],["SYSTEM",U(I.mt)||"—"],["BOTTOM",I.kind==="security"||I.kind==="fold"?"FOLDING TRACK":I.kind==="grill"||I.kind==="zebra"||I.kind==="fixed"?"—":I.sleek?"10 MM SLEEK BOTTOM":"STANDARD TRACK"]];spec.splice(4,0,["TYPE",(confOf(r)[0]||"").replace(/\s·\s/," · ")]);
    const avail=bh-mm(4.8)-tbH-mm(2);const rh=Math.min(avail/spec.length,mm(7.4));let sy=top-hh-mm(2.4)-(avail-rh*spec.length)/2;
    spec.forEach(([a,b],k)=>{const cy=sy-rh/2;T(pg,a,sx,cy-2,5.9,S,{c:K.muted,ls:5.9*0.14,max:mm(30)});if(a==="PROFILE · MESH COLOUR"&&!b)pill(pg,"TO CONFIRM",sx+sw,cy-4.2,{a:"r",bd:K.amberBd});else T(pg,b||"—",sx+sw,cy-2.5,7.2,B,{a:"r",c:K.ink,max:sw-mm(30)});
      if(k<spec.length-1)ln(pg,sx,sy-rh,sx+sw,sy-rh,0.57,K.line,{dash:[1.6,1.6]});sy-=rh});
    rr(pg,sx,by+mm(2.4),sw,tbH,mm(0.8),{color:K.ink});T(pg,"SV SCREENS",sx+mm(3),by+mm(2.4)+tbH-mm(1.6)-6.4,7.6,C7,{c:K.gold2,ls:7.6*0.24});T(pg,`DWG ${label}/${code} · ${dateS}`,sx+mm(3),by+mm(2.4)+mm(1.8),5.8,R,{c:K.d2,ls:0.46,max:sw-mm(6)})}
  function careCard(pg,top,ch){const x=MX,w=CW,hh=mm(8.5);rr(pg,x,top-ch,w,ch,mm(1.5),{color:K.white,borderColor:K.line,borderWidth:0.7});rect(pg,x,top-hh,w,hh,{color:K.ink});
    icon(pg,"sparkle",x+mm(4)+mm(1.7),top-hh/2,mm(3.4),K.gold2,2);T(pg,"INSTALLATION & CARE",x+mm(9),top-hh/2-2.8,8,S,{c:K.white,ls:8*0.12});T(pg,"For a perfect fit on day one and smooth operation for years",x+w-mm(4),top-hh/2-2.4,6.4,I,{a:"r",c:K.d3});
    const cols=[["check","SITE READINESS",["Opening clear of grills, curtains & furniture on installation day.","Wall / frame surface finished & painted — no wet paint or plaster.","Power point not needed — our team brings its own tools.","Keep the bottom track area free of cement, tile work & debris.","Someone available at site to approve the final fit."]],
      ["shield","CARE TIPS",["Clean the bottom track weekly with a dry brush or vacuum.","Wipe the profile with a soft damp cloth; no acid or solvent cleaners.","Slide gently using the handle — never pull the mesh or fabric.","Keep pets from scratching the mesh / fabric.","Book the annual service of threads & moving parts on time."]]];
    const cw=(w-mm(12))/2;cols.forEach(([ic,h,L],k)=>{const cx=x+mm(4)+k*(cw+mm(4));let yy=top-hh-mm(4);badge(pg,ic,cx+mm(2.5),yy-mm(2.5),mm(2.5),k?K.ink:K.green,k?K.gold2:K.white,mm(2.8));T(pg,h,cx+mm(6.6),yy-mm(2.5)-2.3,6.6,B,{c:K.ink,ls:6.6*0.18});yy-=mm(5)+mm(2.5);
      const lh=Math.min(12.5,(ch-hh-mm(14))/L.length);L.forEach(s=>{if(yy-lh<top-ch+mm(2))return;circ(pg,cx+mm(0.8),yy-4.6,mm(0.65),{color:K.gold});T(pg,s,cx+mm(3.2),yy-7,7,R,{c:K.text,max:cw-mm(4)});ln(pg,cx,yy-lh+1.5,cx+cw,yy-lh+1.5,0.5,K.line2,{dash:[1.6,1.6]});yy-=lh})})}
}
