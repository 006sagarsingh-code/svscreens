/* ===== SV SCREENS · SIGNATURE DOCUMENT (quotation / order receipt / final receipt) =====
   Visual layer only — every number comes from Lekha's own rcCalc(d) / rcAdvPlan(d); nothing is recalculated here.
   Pages: [Cover – quotation only] · Commercial sheet(s) · Terms, warranty & payment · Technical drawing per piece (2 per page) · Back cover (quotation).
   Falls back to the classic template PDF if anything fails (see build_team.py hook). */
async function rcPdfLux(d){
  const P=await loadPdfLib();const C=rcCalc(d);const T=RC_TYPES.find(x=>x.k===d.type)||RC_TYPES[1];const isQ=d.type==="quote",isF=d.type==="final";
  const doc=await P.PDFDocument.create();doc.setTitle(`SV Screens ${isQ?"Quotation":isF?"Final Receipt":"Order Receipt"} ${rcLabel(d)}`);doc.setAuthor("SV SCREENS");doc.setCreator("SV Screens OS");
  let H,B,IT,SER=null,uni=false;
  try{const [fk,fb]=await Promise.all([loadFontkit(),loadInter()]);doc.registerFontkit(fk);[H,B,IT]=await Promise.all(fb.map(x=>doc.embedFont(new Uint8Array(x))));uni=true;
    try{const r=await fetch("rcpt/cormorant-700.ttf");if(r.ok)SER=await doc.embedFont(new Uint8Array(await r.arrayBuffer()))}catch(_){SER=null}}
  catch(e){H=await doc.embedFont(P.StandardFonts.Helvetica);B=await doc.embedFont(P.StandardFonts.HelveticaBold);IT=await doc.embedFont(P.StandardFonts.HelveticaOblique)}
  const SF=SER||B;
  let LOGO=null,STAMP=null;try{const r=await fetch("../logo.png");if(r.ok)LOGO=await doc.embedPng(new Uint8Array(await r.arrayBuffer()))}catch(_){}
  try{const r=await fetch("rcpt/stamp.png");if(r.ok)STAMP=await doc.embedPng(new Uint8Array(await r.arrayBuffer()))}catch(_){}
  try{await loadQrLib()}catch(_){}
  const san=s=>uni?String(s??"").replace(/[^\x20-\x7E -ÿ–—‘’“”•…₹×→·]/g,""):winAnsi(s);
  const RS=uni?"₹":"Rs.";const U=s=>san(String(s||"").toUpperCase());const money=p=>RS+" "+N2.format((p||0)/100);const money0=p=>RS+" "+N2.format((p||0)/100).replace(/\.00$/,"");
  const rgb=h=>{const n=parseInt(h.slice(1),16);return P.rgb((n>>16&255)/255,(n>>8&255)/255,(n&255)/255)};
  const K={ink:rgb("#17140f"),char:rgb("#1d1913"),char2:rgb("#2a2419"),gold:rgb("#b8923a"),goldL:rgb("#d9b35c"),goldD:rgb("#8a6a24"),ivory:rgb("#fbf8f0"),cream:rgb("#f5efe1"),paper:rgb("#fffdf8"),mute:rgb("#7a7264"),line:rgb("#e6dccb"),white:P.rgb(1,1,1),red:rgb("#b42318"),soft:rgb("#cdbb8e"),green:rgb("#1a7d3c")};
  const W=595.28,Hh=841.89,M=36;
  const fit=(s,f,sz,max,min)=>{while(sz>(min||5)&&f.widthOfTextAtSize(s,sz)>max)sz-=0.1;return sz};
  const tx=(pg,s,x,y,sz,f,o={})=>{s=san(s);if(!s)return 0;f=f||H;let size=o.max?fit(s,f,sz,o.max,o.min):sz;let str=s;if(o.max)while(str.length>1&&f.widthOfTextAtSize(str,size)>o.max)str=str.slice(0,-2)+"…";const w=f.widthOfTextAtSize(str,size);
    pg.drawText(str,{x:o.a==="r"?x-w:o.a==="c"?x-w/2:x,y,size,font:f,color:o.c||K.ink,opacity:o.op});return w};
  const spW=(s,f,sz,sp)=>[...san(s)].reduce((a,c)=>a+f.widthOfTextAtSize(c,sz)+sp,0)-sp;
  const sp=(pg,s,x,y,sz,o={})=>{const f=o.f||B,g=o.sp??1.2;s=san(s);let xx=o.a==="c"?x-spW(s,f,sz,g)/2:o.a==="r"?x-spW(s,f,sz,g):x;for(const c of s){pg.drawText(c,{x:xx,y,size:sz,font:f,color:o.c||K.ink});xx+=f.widthOfTextAtSize(c,sz)+g}};
  const rect=(pg,x,y,w,h,o={})=>{if(o.sh){const dk=o.shDark;[[3.2,0.05],[2.2,0.07],[1.2,0.09]].forEach(([d,a])=>pg.drawRectangle({x:x+d*0.7,y:y-d,width:w,height:h,color:dk?P.rgb(0,0,0):P.rgb(0.35,0.27,0.12),opacity:dk?a*3:a}))}const {sh,shDark,...q}=o;pg.drawRectangle({x,y,width:w,height:h,...q});if(sh&&!shDark&&q.color)pg.drawRectangle({x,y:y+h-1,width:w,height:1,color:P.rgb(1,1,1),opacity:0.8})};
  const ln=(pg,x1,y1,x2,y2,th,c,o={})=>pg.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},thickness:th||0.6,color:c||K.line,dashArray:o.dash,opacity:o.op});
  const wrap=(s,f,sz,max)=>{const words=san(s).split(/\s+/).filter(Boolean),L=[];let cur="";for(const w of words){const n=cur?cur+" "+w:w;if(f.widthOfTextAtSize(n,sz)>max&&cur){L.push(cur);cur=w}else cur=n}if(cur)L.push(cur);return L};
  const label=rcLabel(d);const validTill=rcDate(addDay(d.date||today(),30));const adv=rcAdvPlan(d);const bandName=String(d.band||"").split(/\s+-\s+/)[0];
  const exec=d.exec||d.mBy||"";const execPh=fmtPhone(d.execPhone||(exec?rcPhoneOf(exec):""));
  const docTitle=isQ?"QUOTATION":isF?"FINAL PAYMENT RECEIPT":"ORDER CONFIRMATION";
  const pages=[];const newPage=()=>{const pg=doc.addPage([W,Hh]);pages.push(pg);return pg};
  const logo=(pg,cx,cy,s)=>{if(LOGO){const sc=s/Math.max(LOGO.width,LOGO.height);pg.drawImage(LOGO,{x:cx-LOGO.width*sc/2,y:cy-LOGO.height*sc/2,width:LOGO.width*sc,height:LOGO.height*sc})}};
  const pieces=C.rows.filter(r=>r.w>0&&r.h>0);const nPcs=pieces.reduce((a,r)=>a+(Number(r.q)||1),0);
  /* ---------- 1 · COVER (quotation) ---------- */
  if(isQ){const pg=newPage();rect(pg,0,0,W,Hh,{color:K.ink});
    for(let i=0;i<14;i++)rect(pg,0,Hh-60*i-60,W,60,{color:K.char,opacity:0.018*(14-i)});
    rect(pg,22,22,W-44,Hh-44,{borderColor:K.gold,borderWidth:1.2});rect(pg,28,28,W-56,Hh-56,{borderColor:K.goldD,borderWidth:0.4});
    [[22,22],[W-22,22],[22,Hh-22],[W-22,Hh-22]].forEach(([x,y])=>{pg.drawCircle({x,y,size:3.2,color:K.goldL})});
    if(LOGO)logo(pg,W/2,Hh-165,150);else sp(pg,"SV SCREENS",W/2,Hh-232,30,{f:SF,c:K.goldL,sp:6,a:"c"});sp(pg,"LUXURY CRAFTED PROTECTION",W/2,Hh-262,8.2,{c:K.soft,sp:3.2,a:"c"});
    ln(pg,W/2-90,Hh-284,W/2+90,Hh-284,0.8,K.gold);pg.drawCircle({x:W/2,y:Hh-284,size:2.6,color:K.goldL});
    sp(pg,"QUOTATION",W/2,Hh-340,36,{f:SF,c:K.ivory,sp:9,a:"c"});
    sp(pg,bandName?bandName.replace(/\s+/g," "):"BESPOKE HOME PROTECTION SYSTEMS",W/2,Hh-368,8.6,{c:K.soft,sp:1.6,a:"c"});tx(pg,"Custom-made to your home · Measured on site · Installed by our own team",W/2,Hh-384,9,IT,{a:"c",c:K.mute,max:440});
    sp(pg,"PREPARED EXCLUSIVELY FOR",W/2,Hh-430,7.6,{c:K.gold,sp:2.6,a:"c"});
    tx(pg,String(d.customer||"").toUpperCase(),W/2,Hh-462,25,SF,{a:"c",c:K.ivory,max:470,min:14});
    const al=wrap(U(d.addr).replace(/\n+/g,", "),H,9,400).slice(0,2);al.forEach((l,i)=>tx(pg,l,W/2,Hh-486-13*i,9,H,{a:"c",c:K.soft}));
    if(d.phone)tx(pg,fmtPhone(d.phone),W/2,Hh-486-13*al.length-4,9.5,B,{a:"c",c:K.goldL});
    const tiles=[["PIECES",String(nPcs||C.units)],["TOTAL AREA",C.area.toFixed(2)+" SQ.FT"],["PROJECT VALUE",money0(C.grand)]];const tw=150,tg=14,tx0=W/2-(tw*3+tg*2)/2;
    tiles.forEach(([k,v],i)=>{const x=tx0+i*(tw+tg),y=Hh-632;rect(pg,x,y,tw,70,{color:K.char2,borderColor:K.goldD,borderWidth:0.8,sh:1,shDark:1});rect(pg,x,y+35,tw,35,{color:P.rgb(1,1,1),opacity:0.035});rect(pg,x,y+68,tw,2,{color:K.gold});
      sp(pg,k,x+tw/2,y+46,7,{c:K.soft,sp:1.8,a:"c"});tx(pg,v,x+tw/2,y+20,i===2?16:14,B,{a:"c",c:i===2?K.goldL:K.ivory,max:tw-16})});
    const meta=[["QUOTATION NO.",label],["DATE",rcDate(d.date)],["VALID TILL",validTill]];meta.forEach(([k,v],i)=>{const x=W/2+(i-1)*160;sp(pg,k,x,Hh-688,6.6,{c:K.gold,sp:1.8,a:"c"});tx(pg,v,x,Hh-704,10.5,B,{a:"c",c:K.ivory})});
    ln(pg,60,96,W-60,96,0.5,K.goldD);
    tx(pg,exec?`Prepared by ${exec}${execPh?"  ·  "+execPh:""}`:"Prepared by SV Screens",W/2,76,9,H,{a:"c",c:K.soft});
    tx(pg,"+91-81787 20842  ·  +91-76786 16311  ·  info@svscreens.in  ·  www.svscreens.in",W/2,60,8,H,{a:"c",c:K.mute});
    tx(pg,"Ghitorni, New Delhi – 110030  ·  Custom-made · Measured on site · Installed by our own team",W/2,47,7.4,H,{a:"c",c:K.mute})}
  /* ---------- shared header / footer for paper pages ---------- */
  const header=(pg,cont)=>{rect(pg,0,0,W,Hh,{color:K.paper});rect(pg,0,Hh-92,W,92,{color:K.ink});rect(pg,0,Hh-95,W,3,{color:K.gold});
    logo(pg,M+30,Hh-46,58);sp(pg,"SV SCREENS",M+70,Hh-42,18,{f:SF,c:K.goldL,sp:3});sp(pg,"LUXURY CRAFTED PROTECTION",M+70,Hh-58,6.6,{c:K.soft,sp:2.2});
    tx(pg,"Plot No. 288, Road No. 2, Silver Oak Farms, Link Road, Ghitorni, New Delhi – 110030",M+70,Hh-74,6.6,H,{c:K.mute,max:300});
    rect(pg,W-M-150,Hh-80,1.5,64,{color:K.gold});const rx=W-M;tx(pg,"+91-81787 20842",rx,Hh-32,10.5,B,{a:"r",c:K.white});tx(pg,"+91-76786 16311",rx,Hh-46,9,H,{a:"r",c:K.white});
    tx(pg,"info@svscreens.in  ·  www.svscreens.in",rx,Hh-61,7.4,H,{a:"r",c:K.soft});tx(pg,"GSTIN 07GPLPK6774P1ZR",rx,Hh-74,7,B,{a:"r",c:K.goldL});
    rect(pg,0,Hh-125,W,30,{color:K.cream});ln(pg,0,Hh-125,W,Hh-125,0.6);
    sp(pg,cont?docTitle+"  (CONTINUED)":docTitle,M,Hh-114,cont?10:12.5,{f:SF,sp:cont?2.4:4,c:K.ink});
    const meta=[[isQ?"QUOTATION NO.":d.os?"ORDER NO.":"RECEIPT NO.",label],["DATE",rcDate(d.date)],isQ?["VALID TILL",validTill]:["INSTALLATION",d.iDate?rcDate(d.iDate):(isF?rcDate(d.date):"WITHIN 7 DAYS")]];
    let mx=W-M;for(let i=meta.length-1;i>=0;i--){const [k,v]=meta[i];const w=Math.max(B.widthOfTextAtSize(san(v),9.6),B.widthOfTextAtSize(k,6))+4;tx(pg,k,mx,Hh-107,6,B,{a:"r",c:K.mute});tx(pg,v,mx,Hh-119,9.6,B,{a:"r"});mx-=w+18}};
  const footer=(pg,n,tot)=>{tx(pg,`© ${new Date().getFullYear()} SV Screens · Document design, technical drawings & format are proprietary. Copying or reuse without written permission is prohibited.`,W/2,16,5.4,H,{a:"c",c:K.soft,max:W-2*M});ln(pg,M,40,W-M,40,0.5);tx(pg,"SV SCREENS  ·  Luxury Crafted Protection  ·  Delhi NCR",M,28,7,H,{c:K.mute});tx(pg,`${label}  ·  Page ${n} of ${tot}`,W-M,28,7,B,{a:"r",c:K.goldD})};
  /* ---------- 2 · COMMERCIAL SHEET ---------- */
  let pg=newPage();header(pg,false);let y=Hh-140;
  {const bh=96;rect(pg,M,y-bh,W-2*M,bh,{color:K.white,borderColor:K.line,borderWidth:0.8});const lw=(W-2*M)*0.56;rect(pg,M+lw,y-bh,W-2*M-lw,bh,{color:K.cream});ln(pg,M+lw,y,M+lw,y-bh,0.8);
    sp(pg,isQ?"PREPARED FOR":"CUSTOMER",M+14,y-16,6.6,{c:K.goldD,sp:1.8});tx(pg,String(d.customer||"").toUpperCase(),M+14,y-34,15,SF,{max:lw-28});
    let ay=y-50;if(d.phone){tx(pg,fmtPhone(d.phone),M+14,ay,9,B);ay-=12}const al=U(d.addr).split(/\n+/).flatMap(x=>wrap(x,H,8,lw-28)).slice(0,3);al.forEach(l=>{tx(pg,l,M+14,ay,8,H,{c:K.mute});ay-=10.5});
    if(d.gstin)tx(pg,"GSTIN  "+U(d.gstin).replace(/\s+/g,""),M+14,y-bh+8,7.4,B,{c:K.goldD});
    const refs=[["MEASURED BY",U(d.mBy||exec)],["MEASUREMENT DATE",rcDate(d.mDate)],["INSTALLATION",d.iDate?rcDate(d.iDate):"WITHIN 7 DAYS OF ADVANCE"],["PAYMENT TERM",U(d.term||rcAutoTerm(d))],...(d.qRef&&d.qRef.no?[["QUOTATION REF.",String(d.qRef.no)]]:[])].filter(r=>r[1]);
    const rx0=M+lw+12,rw=W-M-12-rx0;refs.slice(0,5).forEach(([k,v],i)=>{const yy=y-17-i*17;tx(pg,k,rx0,yy,6.4,B,{c:K.mute});tx(pg,v,rx0+rw,yy,8,B,{a:"r",max:rw-80});if(i<refs.length-1)ln(pg,rx0,yy-5,rx0+rw,yy-5,0.4,K.line,{dash:[1.5,1.5]})});
    y-=bh+12}
  {const nt=U(d.notes).replace(/[{}]/g,"").replace(/\s*\|?\s*MEASURED\s+BY\b[^|]*/g,"").trim()||("ALL SIZES IN CM (W × H) · CUSTOM-MADE TO SITE MEASUREMENTS · CHARGEABLE AREA AS PER 6-INCH SLAB, MIN. "+(/CRYSTAL|ACRYLIC|SECURITY/i.test((d.band||"")+(d.rows||[]).map(r=>r.d).join(" "))?"21":"11")+" SQ.FT PER UNIT");
    const L=wrap(nt,H,7,W-2*M-24).slice(0,2);rect(pg,M,y-10-L.length*9,W-2*M,10+L.length*9,{color:K.ivory});rect(pg,M,y-10-L.length*9,2.5,10+L.length*9,{color:K.gold});L.forEach((l,i)=>tx(pg,l,M+10,y-11-i*9,7,H,{c:K.char2}));y-=18+L.length*9}
  if(d.band){rect(pg,M,y-18,W-2*M,18,{color:K.char2});sp(pg,U(d.band),W/2,y-12.4,7.4,{c:K.goldL,sp:1.1,a:"c"});y-=18}
  const COL=[[M,22,"#","c"],[M+22,186,"DESCRIPTION & LOCATION","l"],[M+208,64,"COLOUR","c"],[M+272,74,"SIZE (CM)\nW × H","c"],[M+346,48,"AREA\nSQ.FT","r"],[M+394,28,"QTY","c"],[M+422,48,"RATE","r"],[M+470,53.28,"AMOUNT","r"]];
  const thead=()=>{rect(pg,M,y-24,W-2*M,24,{color:K.ink});COL.forEach(([x,w,t,a])=>{const L=t.split("\n");L.forEach((l,i)=>{const yy=L.length>1?y-10-i*8:y-14.5;const xx=a==="c"?x+w/2:a==="r"?x+w-6:x+6;sp(pg,l,xx,yy,6,{c:K.goldL,sp:0.7,a:a==="l"?undefined:a})})});y-=24};
  thead();let pno=1;const ROWH=30;
  C.rows.forEach((r,i)=>{if(y-ROWH<150){pg=newPage();header(pg,true);y=Hh-140;thead()}
    const hl=isQ?null:RC_HL[r.hl];rect(pg,M,y-ROWH,W-2*M,ROWH,{color:hl?P.rgb(...hl.rgb):(i%2?K.ivory:K.white)});ln(pg,M,y-ROWH,W-M,y-ROWH,0.5);
    const by=y-13;tx(pg,String(i+1).padStart(2,"0"),M+11,by-3,7.6,B,{a:"c",c:K.goldD});
    const desc=String(r.d||"").toUpperCase().replace(/[{}]/g,"");tx(pg,desc,M+28,by,7.6,B,{max:178});
    const sub=[r.loc?U(r.loc):"",r.w>0&&r.h>0?`${(r.w/2.54).toFixed(1)}" × ${(r.h/2.54).toFixed(1)}"  ·  SLAB ${rcSlab(r.w)}" × ${rcSlab(r.h)}"`:""].filter(Boolean).join("   ·   ");if(sub)tx(pg,sub,M+28,by-11,6.3,H,{c:K.mute,max:178});
    if(r.loc){const lw=Math.min(B.widthOfTextAtSize(U(r.loc),6)+8,90);}
    tx(pg,U(r.col),M+240,by-3,6.6,H,{a:"c",max:60,min:5});tx(pg,r.w>0&&r.h>0?`${r.w.toFixed(1)} × ${r.h.toFixed(1)}`:"–",M+309,by-3,8,B,{a:"c"});
    tx(pg,r.isA?r.area.toFixed(2):"–",M+388,by-3,8,H,{a:"r"});tx(pg,String(r.q||""),M+408,by-3,8,H,{a:"c"});tx(pg,N2.format(r.rateP/100).replace(/\.00$/,"")+(r.isA?"":"/pc"),M+464,by-3,7.8,H,{a:"r",max:44});tx(pg,N2.format(r.amt/100),W-M-6,by-3,8.4,B,{a:"r"});y-=ROWH});
  rect(pg,M,y-20,W-2*M,20,{color:K.cream});ln(pg,M,y,W-M,y,1.2,K.ink);sp(pg,"TOTAL",M+28,y-13.6,7,{sp:1.4});tx(pg,`${nPcs||C.units} pcs`,M+309,y-13.6,8,B,{a:"c"});tx(pg,C.area.toFixed(2),M+388,y-13.6,8.4,B,{a:"r"});tx(pg,N2.format(C.goods/100),W-M-6,y-13.6,8.6,B,{a:"r"});y-=34;
  if(y<330){pg=newPage();header(pg,true);y=Hh-150}
  {const pw=232,px=W-M-pw;const rows=[["GOODS VALUE",money(C.goods)],["INSTALLATION",String(d.inst).toUpperCase()==="FREE"||!C.inst?"COMPLIMENTARY":money(C.inst)],["TRANSPORTATION",String(d.trans).toUpperCase()==="FREE"||!C.trans?"COMPLIMENTARY":money(C.trans)]];
    if(C.disc)rows.push(["DISCOUNT (–)","– "+money(C.disc)]);if(C.visit)rows.push(["VISIT CHARGE ADJUSTED (–)","– "+money(C.visit)]);if(C.gstPct){rows.push(["TAXABLE VALUE",money(C.taxable)]);rows.push([`GST @ ${C.gstPct}%`,money(C.gst)])}
    const ph=rows.length*19+40+(C.recv||!isQ?50:0);rect(pg,px,y-ph,pw,ph,{color:K.ink});let yy=y-15;
    rows.forEach(([k,v])=>{tx(pg,k,px+14,yy,7.2,B,{c:K.soft});tx(pg,v,px+pw-14,yy,8.6,v==="COMPLIMENTARY"?IT:B,{a:"r",c:v==="COMPLIMENTARY"?K.goldL:K.white});ln(pg,px+10,yy-6,px+pw-10,yy-6,0.3,K.char2);yy-=19});
    rect(pg,px,yy-24,pw,34,{color:K.gold});sp(pg,"GRAND TOTAL",px+14,yy-10,8,{c:K.ink,sp:1.4});tx(pg,money(C.grand),px+pw-14,yy-12,13.5,B,{a:"r",c:K.ink});
    if(!C.gstPct)tx(pg,"+ GST @ 18% EXTRA",px+14,yy-20,6,B,{c:K.char2});yy-=34;
    if(C.recv||!isQ){tx(pg,isF?"TOTAL RECEIVED":"ADVANCE RECEIVED",px+14,yy-12,7.2,B,{c:K.soft});tx(pg,money(C.recv),px+pw-14,yy-12,9,B,{a:"r",c:K.white});tx(pg,"BALANCE DUE",px+14,yy-28,7.6,B,{c:K.goldL});tx(pg,money(Math.max(C.due,0)),px+pw-14,yy-29,12,B,{a:"r",c:C.due>0?K.goldL:K.white})}
    const lw=px-M-16;let ly=y;rect(pg,M,ly-46,lw,46,{color:K.cream});rect(pg,M,ly-46,2.5,46,{color:K.gold});sp(pg,"AMOUNT IN WORDS",M+12,ly-13,6.2,{c:K.goldD,sp:1.4});
    const words=(C.grand>0?inWords(Math.round(C.grand/100))+" RUPEES ONLY":"ZERO");wrap(words,IT,8.4,lw-24).slice(0,2).forEach((l,i)=>tx(pg,l,M+12,ly-27-i*10.5,8.4,IT,{c:K.ink}));ly-=58;
    if(isQ&&!adv.chq){const cells=[["TO BOOK · "+adv.pct+"% ADVANCE",money0(adv.amt)],["ON INSTALLATION",money0(Math.max(C.grand-adv.amt,0))],["VALID TILL",validTill]];const cw=lw/3;
      cells.forEach(([k,v],i)=>{rect(pg,M+cw*i,ly-42,cw,42,{color:i===2?K.ivory:K.white,borderColor:K.line,borderWidth:0.6});sp(pg,k,M+cw*i+cw/2,ly-14,5.6,{c:K.goldD,sp:0.8,a:"c"});tx(pg,v,M+cw*i+cw/2,ly-31,10.5,B,{a:"c",max:cw-10})});ly-=54}
    const rem=[d.rem1,d.rem2].filter(Boolean);let R=rem;if(!R.length){try{R=rcAutoRem(d).filter(Boolean)}catch(_){R=[]}}
    if(R.length){sp(pg,"REMARKS",M,ly-8,6.2,{c:K.goldD,sp:1.4});ly-=20;R.slice(0,3).forEach(r=>{wrap(U(r),H,7,lw).slice(0,2).forEach(l=>{tx(pg,l,M,ly,7,H,{c:K.char2});ly-=9.5});ly-=2})}
    y=Math.min(ly,y-ph)-14}
  if(y>120){const trust=[["CUSTOM","Made to your exact size"],["JINDAL","Aluminium sections"],["WRITTEN","Warranty certificate"],["OWN TEAM","Factory-trained installers"]];const cw=(W-2*M)/4;
    trust.forEach(([a,b],i)=>{const x=M+cw*i;rect(pg,x+2,y-40,cw-4,40,{color:K.ivory,borderColor:K.line,borderWidth:0.5,sh:1});tx(pg,a,x+cw/2,y-18,11,SF,{a:"c",c:K.goldD});tx(pg,b,x+cw/2,y-31,6.6,H,{a:"c",c:K.mute})});y-=50}
  if(!isQ)tx(pg,"This is not a Tax Invoice — a GST invoice is issued separately.",W/2,y-6,7,IT,{a:"c",c:K.mute});
  /* ---------- 3 · TERMS, WARRANTY & PAYMENT ---------- */
  pg=newPage();header(pg,true);y=Hh-142;
  const secHead=(t)=>{rect(pg,M,y-18,W-2*M,18,{color:K.ink});sp(pg,t,M+10,y-12.4,7.4,{c:K.goldL,sp:1.8});y-=26};
  {const pk=rcProds(d);const rigid=pk.some(k=>k==="cry"||k==="sec")||/CRYSTAL|ACRYLIC|SECURITY|BLACKOUT/i.test(d.band||"");
    const TT=rigid?["All products are custom-made to the confirmed sizes & colours; made-to-order items cannot be resold, returned or exchanged.","Security Metal Mesh / Crystal (Acrylic) Folding door — minimum chargeable area is 21 sq.ft per door; pleated mesh 11 sq.ft per unit.","Final billing is on actual site measurement. Sizes once confirmed cannot be changed after production begins.",isQ?"Order is confirmed only against advance / token payment. This quotation is an estimate, not a confirmed booking.":"Order is confirmed against the advance received; the advance is non-refundable once production begins.","Acrylic is a premium rigid material — minor expansion / contraction with temperature, light flex & natural grain are normal, not defects.","Customer must be available on the installation date; re-visit due to unavailability or site not ready attracts extra visit charges.","Warranty covers manufacturing defects only — not physical damage, scratches, mishandling, forced bending or misuse after installation.",(C.gstPct?`Grand total includes GST @ ${C.gstPct}%.`:"Prices are exclusive of GST; GST extra as applicable.")+" Balance payment is due on the day of installation, before handover.",isQ?`This quotation is valid for 30 days from the date of issue (up to ${validTill}); prices are subject to revision thereafter.`:"Civil, electrical & carpentry work is not in our scope. All disputes are subject to Delhi jurisdiction only."]
      :["Minimum chargeable area is 11 sq.ft per unit for the pleated mesh system.","Chargeable size is taken in half-foot (6-inch) slabs.","All measurements are taken and confirmed by the customer before fabrication begins.","Installation within 7 days of receiving the advance; timelines may vary by 2–3 days depending on site readiness.","Orders once confirmed will not be cancelled, and the advance becomes non-refundable once material is cut.",`Installation: ${RS}500 for up to 2 units, ${RS}200 per unit for 3+ units — unless marked COMPLIMENTARY above.`,"Balance payment is due on the date of installation, before the site is handed over.","Goods once sold will not be taken back or exchanged.","Civil, electrical and carpentry work at the site is not part of our scope.",isQ?`This quotation is valid for 30 days (up to ${validTill}). All disputes are subject to Delhi jurisdiction only.`:"All disputes are subject to Delhi jurisdiction only."];
    secHead("TERMS & CONDITIONS");TT.forEach((t,i)=>{const L=wrap(t,H,7.6,W-2*M-34);tx(pg,String(i+1).padStart(2,"0"),M+10,y,7,B,{c:K.goldD});L.forEach((l,k)=>tx(pg,l,M+30,y-k*10,7.6,H,{c:K.char2}));y-=L.length*10+4})}
  y-=6;secHead("WARRANTY");{const wy=(()=>{try{return Math.max(0,...rcProds(d).map(k=>Number(wcProd(k).fy)||0))}catch(_){return 0}})();if(wy){const cx=W-M-26,cy=y+17;pg.drawCircle({x:cx,y:cy,size:11.5,color:K.gold,borderColor:K.goldL,borderWidth:1});tx(pg,"UP TO "+wy+" YRS",cx-16,cy-2.6,7,B,{a:"r",c:K.goldL})}}{let items=[];try{items=rcWarrantyLines(d)}catch(_){}items.forEach(it=>{const s=(it.b?san(it.b)+" ":"")+san(it.t);const L=wrap(s,H,7.4,W-2*M-30);rect(pg,M+12,y+1,4,4,{color:K.gold});L.forEach((l,k)=>tx(pg,l,M+24,y-k*9.6,7.4,k===0&&it.b?H:H,{c:K.char2}));y-=L.length*9.6+3})}
  y-=8;{const bankK=rcBank(d);const due=isQ?adv.amt:Math.max(C.due,0);secHead("PAYMENT");const bx=M,bw=300;
    const BK=bankK==="cur"?[["ACCOUNT NAME",RC_BANKS.cur.name],["ACCOUNT NO.",RC_BANKS.cur.no],["BANK",RC_BANKS.cur.bank],["BRANCH",RC_BANKS.cur.branch],["IFSC",RC_BANKS.cur.ifsc],["MODE","NEFT · IMPS · RTGS"]]:[["ACCOUNT NAME","SAGAR"],["ACCOUNT NO.","2501254874843212"],["BANK","AU SMALL FINANCE BANK"],["BRANCH","SECTOR 31, GURUGRAM"],["IFSC","AUBL0002548"],["UPI ID",RC_UPI.pa]];
    BK.forEach(([k,v],i)=>{const yy=y-i*14;tx(pg,k,bx+6,yy,6.6,B,{c:K.mute});tx(pg,v,bx+bw,yy,8.4,B,{a:"r"});ln(pg,bx+6,yy-4,bx+bw,yy-4,0.4,K.line,{dash:[1.5,1.5]})});
    const qx=W-M-200;rect(pg,qx,y-86,200,90,{color:K.ivory,borderColor:K.line,borderWidth:0.6,sh:1});rect(pg,qx,y-86,3,90,{color:K.gold});
    if(bankK!=="cur"&&window.qrcode){try{const note=(label+" "+String(d.customer||"").replace(/^(MR|MS|MRS|DR)\.?\s*/i,"")).replace(/[^A-Za-z0-9 \/-]/g,"").slice(0,40);const url=`upi://pay?pa=${RC_UPI.pa}&pn=${encodeURIComponent(RC_UPI.pn)}${due>0?"&am="+(due/100).toFixed(2):""}&cu=INR&tn=${encodeURIComponent(note)}`;
      const q=qrcode(0,"M");q.addData(url);q.make();const n=q.getModuleCount(),size=76,cell=size/n,x0=qx+9,y0=y-83;rect(pg,x0-3,y0-3,size+6,size+6,{color:K.white,borderColor:K.line,borderWidth:0.4});for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))rect(pg,x0+c*cell,y0+size-(r+1)*cell,cell+0.05,cell+0.05,{color:K.ink})}catch(_){}
      sp(pg,"SCAN & PAY",qx+144,y-14,7,{sp:1,a:"c"});tx(pg,"ANY UPI APP",qx+144,y-25,6.4,H,{a:"c",c:K.mute});tx(pg,RC_UPI.pa,qx+144,y-76,5.8,H,{a:"c",c:K.mute,max:104})}
    else{sp(pg,"BANK TRANSFER",qx+100,y-14,8,{sp:1,a:"c"});tx(pg,"Cheque in favour of SV SCREENS",qx+100,y-26,6.8,H,{a:"c",c:K.mute})}
    if(due>0){tx(pg,money0(due),qx+(bankK!=="cur"?144:100),y-46,12,B,{a:"c",c:K.goldD});sp(pg,isQ?"ADVANCE TO BOOK":isF?"BALANCE DUE":"BALANCE ON INSTALLATION",qx+(bankK!=="cur"?144:100),y-58,5.4,{c:K.mute,sp:0.6,a:"c"})}
    y-=100}
  {const bw=(W-2*M-16)/2;rect(pg,M,y-74,bw,74,{color:K.white,borderColor:K.line,borderWidth:0.6,sh:1});sp(pg,isQ?"QUOTATION PREPARED BY":"BOOKED & VERIFIED AT SITE",M+12,y-14,6.4,{c:K.goldD,sp:1.4});
    tx(pg,U(exec)||"SV SCREENS",M+12,y-32,11,SF);if(execPh)tx(pg,execPh,M+12,y-46,8.4,B,{c:K.char2});tx(pg,rcDate(d.date),M+12,y-60,7.6,H,{c:K.mute});
    if(STAMP&&d.stamp!==false){const s=62/Math.max(STAMP.width,STAMP.height);pg.drawImage(STAMP,{x:M+bw-72,y:y-70,width:STAMP.width*s,height:STAMP.height*s,opacity:0.92})}
    const cx=M+bw+16;rect(pg,cx,y-74,bw,74,{color:K.ivory,borderColor:K.line,borderWidth:0.6,sh:1});sp(pg,isQ?"QUOTATION ACCEPTANCE":"CUSTOMER CONFIRMATION",cx+12,y-14,6.4,{c:K.goldD,sp:1.4});
    wrap(isQ?"I accept the sizes, colours, quantities, rates and terms mentioned in this quotation.":"I confirm the measurements, specifications, colours and amounts are correct and approved by me.",IT,7,bw-24).slice(0,2).forEach((l,i)=>tx(pg,l,cx+12,y-27-i*9,7,IT,{c:K.mute}));
    ln(pg,cx+12,y-60,cx+bw/2-6,y-60,0.6,K.ink);ln(pg,cx+bw/2+6,y-60,cx+bw-12,y-60,0.6,K.ink);sp(pg,"SIGNATURE",cx+12,y-69,5.4,{c:K.mute,sp:0.8});sp(pg,"DATE",cx+bw/2+6,y-69,5.4,{c:K.mute,sp:0.8});y-=88}
  if(isQ&&y>130){const steps=[["APPROVE","Confirm sizes, colours & rates"],["BOOK",adv.chq?"Cancelled cheque to book":`Pay ${money0(adv.amt)} advance`],["CRAFT","Made at our factory to your size"],["INSTALL",d.iDate?"On or before "+rcDate(d.iDate):"Within 7 days of advance"]];const cw=(W-2*M)/4;
    ln(pg,M+cw/2,y-14,W-M-cw/2,y-14,0.8,K.gold);steps.forEach(([a,b],i)=>{const x=M+cw*i+cw/2;pg.drawCircle({x,y:y-14,size:9,color:K.ink,borderColor:K.gold,borderWidth:1});tx(pg,String(i+1),x,y-17.2,8.5,B,{a:"c",c:K.goldL});sp(pg,a,x,y-36,7,{sp:1.2,a:"c"});tx(pg,b,x,y-47,6.6,H,{a:"c",c:K.mute,max:cw-8})})}
  /* ---------- 4 · TECHNICAL DRAWINGS (2 per page) ---------- */
  const draws=[];C.rows.forEach((r,i)=>{if(r.w>0&&r.h>0)draws.push({r,i})});
  const JX={details:[d.notes,d.band].join(" "),product:d.band||""};
  const tone=n=>{n=String(n||"").toUpperCase();return /WHITE|SAFED/.test(n)?rgb("#e9e6df"):/BLACK|KAALA|KALA/.test(n)?rgb("#24211c"):/BROWN|COFFEE/.test(n)?rgb("#6b4a2f"):/WOOD/.test(n)?rgb("#8a5a34"):/GR[AE]Y|SILVER/.test(n)?rgb("#8d9297"):/IVORY|CREAM|BEIGE|OFF/.test(n)?rgb("#e8dcc0"):/BLUE/.test(n)?rgb("#5577a0"):rgb("#3a342a")};
  const info=r=>{const t=[r.d,r.loc,r.var,r.op].join(" ").toUpperCase();let f={};try{f=icRowFlags(r,JX)}catch(_){}const combo=(()=>{try{return icCombo(r)}catch(_){return false}})();
    const kind=/SECURITY/.test(t)?"security":/CRYSTAL|ACRYLIC|FOLDING|FROST|FRUST/.test(t)?"fold":/DUET/.test(t)?"duet":combo?"combo":f.honey?"honey":/WINDOW/.test(t)?"window":"pleat";
    const pm=t.match(/\b(\d|TWO|THREE|FOUR|FIVE|SIX)\s*-?\s*PANEL/);let panels=pm?({TWO:2,THREE:3,FOUR:4,FIVE:5,SIX:6}[pm[1]]||+pm[1]):f.dbl?2:1;if(kind==="fold")panels=pm?panels:Math.max(2,Math.round(r.w/75));
    let op=String(r.op||"").toUpperCase();if(!op)op=/CENT(RE|ER)|MIDDLE|BEECH/.test(t)?"C":/R\s*-?\s*TO\s*-?\s*L|RIGHT\s*TO\s*LEFT|\bRTL\b/.test(t)?"RL":/L\s*-?\s*TO\s*-?\s*R|LEFT\s*TO\s*RIGHT|\bLTR\b/.test(t)?"LR":"";
    const opAuto=!op;if(kind==="security"&&/^H/.test(op||""))op=op==="HR"?"RL":"LR";if(!op)op=kind==="security"?"LR":panels>=2&&kind!=="fold"?"C":"LR";if(op==="C"&&panels<2&&kind!=="security"&&kind!=="fold")panels=2;
    const sleek=!!f.sleek||/SLEEK/.test(String(r.var||"").toUpperCase());const frosted=/FROST|FRUST/.test(t)||String(r.var||"").toUpperCase()==="FROSTED";
    let pc="",mc="";try{[pc,mc]=icSplitCol(r.col,r,JX)}catch(_){const p=String(r.col||"").split("/");pc=p[0]||"";mc=p[1]||""}
    let mt="";try{mt=icMeshType(r,JX)}catch(_){}if(/BAHAR|KAATO/i.test(mt))mt=kind==="fold"?"CRYSTAL FOLDING · ACRYLIC":kind==="security"?"SECURITY METAL MESH":"";
    return {kind,panels,op,opAuto,sleek,frosted,tw:!!f.tw,dbl:!!f.dbl,pc:String(pc).trim(),mc:String(mc).trim(),mt,combo}};
  const svgArrow=(pg,x,y,dir,c)=>{const s=4.2;let p;if(dir==="l")p=[[x,y],[x+s,y+s/2],[x+s,y-s/2]];else if(dir==="r")p=[[x,y],[x-s,y+s/2],[x-s,y-s/2]];else if(dir==="u")p=[[x,y],[x-s/2,y-s],[x+s/2,y-s]];else p=[[x,y],[x-s/2,y+s],[x+s/2,y+s]];
    pg.drawSvgPath(`M ${p[0][0]} ${-p[0][1]} L ${p[1][0]} ${-p[1][1]} L ${p[2][0]} ${-p[2][1]} Z`,{x:0,y:0,color:c||K.ink,borderWidth:0})};
  const bigArrow=(pg,x1,x2,y,c)=>{ln(pg,x1,y,x2,y,1.4,c);svgArrow(pg,x2,y,x2>x1?"r":"l",c)};
  /* one pleated / honeycomb sliding panel, drawn closed. stack = side where it folds (l/r), handle on the other side */
  const fabName=I=>String(I.mc||"").split(/\n|\//).map(x=>x.replace(/^\s*(FABRIC|MESH)\s*/i,"").trim()).filter(Boolean).pop()||"";const view=(pg,x,y,w,h,frost)=>{const N=14;for(let k=0;k<N;k++){const t=k/(N-1);const c=frost?[0.89-0.02*t,0.9-0.02*t,0.91-0.02*t]:[0.95-0.05*t,0.96-0.03*t,0.97-0.0*t];pg.drawRectangle({x,y:y+h*k/N,width:w,height:h/N+0.3,color:P.rgb(c[0],c[1],c[2])})}};
  /* real pleated mesh: see-through, fine vertical pleat folds, a few horizontal cords; honeycomb: opaque fabric with fine vertical cells */
  const pleatPanel=(pg,x,y,w,h,stack,I,fab)=>{const grey=/GR[AE]Y/i.test(I.mc);const meshC=grey?rgb("#7d848b"):rgb("#3a3f45");
    if(fab){const fnm=fabName(I);const fc=/WHITE|SAFED|BLACK|KAALA|KALA|BROWN|COFFEE|WOOD|GR[AE]Y|SILVER|IVORY|CREAM|BEIGE|OFF|BLUE/i.test(fnm)?tone(fnm):rgb("#e8dcc0");rect(pg,x,y,w,h,{color:fc});const pitch=Math.max(1.8,Math.min(3,w/40));let k=0;for(let xx=x;xx<x+w-0.5;xx+=pitch,k++){rect(pg,xx,y,pitch*0.5,h,{color:P.rgb(0,0,0),opacity:0.05});ln(pg,xx,y,xx,y+h,0.25,P.rgb(0,0,0),{op:0.22})}
      rect(pg,x,y+h-3,w,3,{color:P.rgb(1,1,1),opacity:0.18})}
    else{view(pg,x,y,w,h);const pitch=Math.max(1.6,Math.min(2.6,w/60));let k=0;for(let xx=x+pitch;xx<x+w-0.5;xx+=pitch,k++)ln(pg,xx,y,xx,y+h,k%2?0.16:0.26,meshC,{op:k%2?0.35:0.6});
      const cg=Math.max(16,h/7);for(let yy=y+cg;yy<y+h-6;yy+=cg)ln(pg,x,yy,x+w,yy,0.22,meshC,{op:0.55})}
    const PCc=tone(I.pc);const sx=stack==="l"?x:x+w-3.5;rect(pg,sx,y,3.5,h,{color:PCc,borderColor:K.ink,borderWidth:0.25});
    const hx=stack==="l"?x+w-4.5:x;rect(pg,hx,y,4.5,h,{color:PCc,borderColor:K.ink,borderWidth:0.3});rect(pg,hx+1.4,y+h*0.47,1.7,h*0.12,{color:K.gold})};
  const drawPiece=(pg,top,{r,i})=>{const bh=314,x0=M,bw=W-2*M;const I=info(r);rect(pg,x0,top-bh,bw,bh,{color:K.white,borderColor:K.line,borderWidth:0.8});
    rect(pg,x0,top-24,bw,24,{color:K.ink});sp(pg,`PC-${String(i+1).padStart(2,"0")}`,x0+12,top-16,9,{f:SF,c:K.goldL,sp:1.6});tx(pg,String(r.d||"").toUpperCase().replace(/[{}]/g,""),x0+62,top-16,8,B,{c:K.white,max:300});if(r.loc)tx(pg,U(r.loc),x0+bw-12,top-16,8,B,{a:"r",c:K.goldL,max:150});
    const badges=[I.kind==="duet"?"DUET · DUAL LAYER":"",I.combo?"HONEYCOMB + MESH":"",I.dbl&&I.kind!=="fold"?"DOUBLE DOOR":I.panels>2&&I.kind!=="fold"?I.panels+"-PANEL":"",I.sleek?"SLEEK BOTTOM":"",I.tw?"TWO-WAY":"",I.kind==="fold"?(I.frosted?"FROSTED ACRYLIC":"CLEAR ACRYLIC"):"",I.op==="C"&&I.kind!=="security"?"CENTRE OPENING":I.op==="LR"?"OPENS L → R":I.op==="RL"?"OPENS R → L":I.op==="HL"?"HINGED LEFT":I.op==="HR"?"HINGED RIGHT":""].filter(Boolean);
    let bx=x0+12;badges.forEach(b=>{const w=B.widthOfTextAtSize(b,6.4)+12;rect(pg,bx,top-42,w,13,{color:K.cream,borderColor:K.gold,borderWidth:0.6});tx(pg,b,bx+6,top-38.2,6.4,B,{c:K.goldD});bx+=w+5});
    const areaW=250,areaH=212,ax=x0+48,ay=top-bh+40;const sc=Math.min(areaW/r.w,areaH/r.h);const fw=r.w*sc,fh=r.h*sc;const fx=ax+(areaW-fw)/2,fy=ay+(areaH-fh)/2;
    for(let g=0;g<=10;g++){ln(pg,ax+areaW*g/10,ay,ax+areaW*g/10,ay+areaH,0.2,K.cream);ln(pg,ax,ay+areaH*g/10,ax+areaW,ay+areaH*g/10,0.2,K.cream)}
    const PC=tone(I.pc),prof=Math.max(4,Math.min(8,Math.min(fw,fh)*0.04));const botH=I.sleek?Math.max(2,prof*0.35):prof*1.25;
    rect(pg,fx,fy,fw,fh,{color:PC,borderColor:K.ink,borderWidth:0.6});const ix=fx+prof,iy=fy+botH,iw=fw-2*prof,ih=fh-prof-botH;rect(pg,ix,iy,iw,ih,{color:K.white});
    const n=Math.max(1,I.panels);
    if(I.kind==="security"){view(pg,ix,iy,iw,ih);const bar=rgb("#1f2226"),st=Math.max(3,Math.min(5,iw/40));for(let xx=ix+st;xx<ix+iw-1;xx+=st)rect(pg,xx-0.6,iy,1.2,ih,{color:bar});[0.08,0.36,0.64,0.92].forEach(f=>rect(pg,ix,iy+ih*f-1,iw,2,{color:bar}));
      const rl=I.op==="RL"||I.op==="HR";const hx=rl?ix+3:ix+iw-7;rect(pg,hx,iy,4,ih,{color:K.char2});rect(pg,hx+0.8,iy+ih*0.5-8,2.4,16,{color:K.gold});pg.drawCircle({x:hx+2,y:iy+ih*0.5-12,size:1.6,color:K.gold});
      rect(pg,fx,fy+fh-prof*0.9,fw,prof*0.9,{color:K.char2});tx(pg,"SLIDING FOLDING · LOCK",fx+fw/2,fy+fh+6,6.2,B,{a:"c",c:K.goldD})}
    else if(I.kind==="fold"){view(pg,ix,iy,iw,ih,I.frosted);if(I.frosted)rect(pg,ix,iy,iw,ih,{color:P.rgb(1,1,1),opacity:0.45});
      const sw=Math.max(3,Math.min(6,5*sc));let k=0;for(let xx=ix;xx<ix+iw-0.5;xx+=sw,k++){if(k%2)rect(pg,xx,iy,sw,ih,{color:P.rgb(0.55,0.7,0.8),opacity:I.frosted?0.05:0.08});ln(pg,xx,iy,xx,iy+ih,0.3,rgb("#5c6b75"),{op:0.55});ln(pg,xx+0.7,iy,xx+0.7,iy+ih,0.2,K.white,{op:0.9})}
      if(!I.frosted){ln(pg,ix+iw*0.12,iy+ih*0.72,ix+iw*0.3,iy+ih*0.9,0.8,K.white,{op:0.8});ln(pg,ix+iw*0.16,iy+ih*0.6,ix+iw*0.42,iy+ih*0.86,0.5,K.white,{op:0.7})}
      const hs=I.op==="C"&&n>=2?[ix+iw/2-2.5,ix+iw/2+0.5]:[I.op==="RL"?ix+1:ix+iw-3];hs.forEach(h0=>{rect(pg,h0,iy,2.2,ih,{color:K.char2});rect(pg,h0+0.4,iy+ih*0.5-9,1.4,18,{color:K.gold})});
      rect(pg,fx,fy+fh-prof*0.8,fw,prof*0.8,{color:K.char2});rect(pg,fx,fy,fw,botH*0.8,{color:K.char2});
      const py=fy+fh+8,m=Math.min(24,Math.round(iw/sw));const zz=[];for(let q=0;q<=m;q++)zz.push([fx+fw*q/m,py+(q%2?4:0)]);for(let q=0;q<m;q++)ln(pg,zz[q][0],zz[q][1],zz[q+1][0],zz[q+1][1],0.7,K.char2);tx(pg,"PLAN · ACRYLIC FOLDS",fx+fw/2,py+8,5.2,B,{a:"c",c:K.mute})}
    else if(I.kind==="duet"||I.combo){const half=I.kind==="duet"?null:iw/2;
      if(I.kind==="duet"){pleatPanel(pg,ix,iy,iw,ih,I.op==="RL"?"r":"l",I,true);tx(pg,"FRONT: HONEYCOMB FABRIC  ·  BACK: PLEATED MESH",fx+fw/2,fy+fh+6,6.2,B,{a:"c",c:K.goldD,max:fw+60})}
      else{pleatPanel(pg,ix,iy,half,ih,"l",I,true);pleatPanel(pg,ix+half,iy,half,ih,"r",I,false);tx(pg,"HONEYCOMB",ix+half/2,fy+fh+6,6.2,B,{a:"c",c:K.goldD});tx(pg,"MESH",ix+half*1.5,fy+fh+6,6.2,B,{a:"c",c:K.goldD})}}
    else{const fab=I.kind==="honey";if(I.op==="C"&&n>=2){const pw=iw/n;for(let k=0;k<n;k++){const stack=n===2?(k===0?"l":"r"):(k%2===0?"l":"r");pleatPanel(pg,ix+k*pw,iy,pw,ih,stack,I,fab)}}
      else pleatPanel(pg,ix,iy,iw,ih,I.op==="RL"?"r":"l",I,fab)}
    if(I.kind!=="security"&&I.kind!=="fold"){rect(pg,fx,fy,fw,botH,{color:I.sleek?K.gold:PC});if(I.sleek)tx(pg,"SLEEK BOTTOM TRACK",fx+fw/2,fy+botH+3,5.6,B,{a:"c",c:K.goldD})}
    {const ay2=fy+fh+16,c=K.goldD;if(I.kind==="security"||I.kind==="fold"){}else if(I.op==="C"||I.kind==="fold"&&I.op==="C"){bigArrow(pg,fx+8,fx+fw/2-6,ay2,c);bigArrow(pg,fx+fw-8,fx+fw/2+6,ay2,c)}else if(I.op==="RL")bigArrow(pg,fx+fw-8,fx+16,ay2,c);else bigArrow(pg,fx+8,fx+fw-16,ay2,c)}
    const dc=K.goldD;const dy=fy-16;ln(pg,fx,fy-4,fx,dy-4,0.4,dc);ln(pg,fx+fw,fy-4,fx+fw,dy-4,0.4,dc);ln(pg,fx+5,dy,fx+fw-5,dy,0.7,dc);svgArrow(pg,fx+0.5,dy,"l",dc);svgArrow(pg,fx+fw-0.5,dy,"r",dc);
    const wl=`${r.w.toFixed(1)} cm  (${(r.w/2.54).toFixed(1)}")`;const ww=B.widthOfTextAtSize(wl,8)+8;rect(pg,fx+fw/2-ww/2,dy-6,ww,12,{color:K.white});tx(pg,wl,fx+fw/2,dy-3,8,B,{a:"c",c:K.ink});
    const dx=fx-16;ln(pg,fx-4,fy,dx-4,fy,0.4,dc);ln(pg,fx-4,fy+fh,dx-4,fy+fh,0.4,dc);ln(pg,dx,fy+5,dx,fy+fh-5,0.7,dc);svgArrow(pg,dx,fy+0.5,"d",dc);svgArrow(pg,dx,fy+fh-0.5,"u",dc);
    const hl=`${r.h.toFixed(1)} cm  (${(r.h/2.54).toFixed(1)}")`;const hw=B.widthOfTextAtSize(hl,8)+8;rect(pg,dx-6,fy+fh/2-hw/2,12,hw,{color:K.white});pg.drawText(san(hl),{x:dx+3,y:fy+fh/2-hw/2+4,size:8,font:B,color:K.ink,rotate:P.degrees(90)});
    const sx=x0+bw-190,sw=176;let sy=top-56;const unitA=Math.round(rcUnitArea(r.w,r.h,r.min??rcMin(r.d))*100)/100;const fabric=/honey|duet|combo/.test(I.kind)||I.combo;
    const opTxt={C:"Centre opening",LR:"Left → right",RL:"Right → left",HL:"Hinged · left",HR:"Hinged · right"}[I.op]+(I.opAuto?" (confirm on site)":"");
    const spec=[["WIDTH",`${r.w.toFixed(1)} cm · ${(r.w/2.54).toFixed(1)}"`],["HEIGHT",`${r.h.toFixed(1)} cm · ${(r.h/2.54).toFixed(1)}"`],["CHARGEABLE SLAB",`${rcSlab(r.w)}" × ${rcSlab(r.h)}"`],["AREA / UNIT",unitA.toFixed(2)+" sq.ft"],["QTY · TOTAL AREA",`${r.q||1} · ${(r.isA?r.area:0).toFixed(2)} sq.ft`],["PROFILE COLOUR",U(I.pc)||"—"],[I.kind==="fold"?"PANEL":fabric?"MESH / FABRIC":"MESH COLOUR",I.kind==="fold"?(I.frosted?"FROSTED":"CLEAR"):U(I.mc.replace(/\n/g," · "))||"—"],["SYSTEM",U(I.mt)||U(bandName)||"—"],["OPENING",opTxt],["BOTTOM",I.kind==="security"||I.kind==="fold"?"Standard":I.sleek?"Sleek bottom track":"Standard track"]];
    sp(pg,"SPECIFICATION",sx,sy,6.6,{c:K.goldD,sp:1.6});sy-=12;spec.forEach(([a,b])=>{tx(pg,a,sx,sy,6.2,B,{c:K.mute});tx(pg,b,sx+sw,sy,7.4,B,{a:"r",max:112});ln(pg,sx,sy-4,sx+sw,sy-4,0.35,K.line,{dash:[1.4,1.4]});sy-=13.2});
    sy-=4;rect(pg,sx,sy-34,sw,34,{color:K.ivory,borderColor:K.line,borderWidth:0.5});tx(pg,"Dimensions in cm (W × H) · NTS.",sx+8,sy-12,6.4,H,{c:K.char2});tx(pg,"Fabricated on site-verified size.",sx+8,sy-23,6.4,IT,{c:K.mute});
    const tb=top-bh;rect(pg,sx,tb+10,sw,44,{color:K.ink});sp(pg,"SV SCREENS",sx+10,tb+40,8,{f:SF,c:K.goldL,sp:1.6});tx(pg,`DWG ${label}/PC-${String(i+1).padStart(2,"0")}`,sx+10,tb+28,6.8,B,{c:K.white,max:sw-20});tx(pg,`${rcDate(d.date)}  ·  ${U(d.customer).slice(0,22)}`,sx+10,tb+17,6.4,H,{c:K.soft,max:sw-20})};
  for(let j=0;j<draws.length;j+=2){pg=newPage();header(pg,true);sp(pg,"TECHNICAL DRAWINGS  ·  MANUFACTURING SPECIFICATION",W/2,Hh-142,7,{c:K.goldD,sp:1.6,a:"c"});drawPiece(pg,Hh-152,draws[j]);if(draws[j+1])drawPiece(pg,Hh-152-326,draws[j+1])}
  /* ---------- 5 · BACK COVER (quotation) ---------- */
  if(isQ){pg=newPage();rect(pg,0,0,W,Hh,{color:K.ink});rect(pg,22,22,W-44,Hh-44,{borderColor:K.gold,borderWidth:1.2});
    sp(pg,"WHY HOMEOWNERS CHOOSE",W/2,Hh-130,9,{c:K.soft,sp:3,a:"c"});sp(pg,"SV SCREENS",W/2,Hh-166,30,{f:SF,c:K.goldL,sp:6,a:"c"});ln(pg,W/2-80,Hh-186,W/2+80,Hh-186,0.8,K.gold);
    const mx=(()=>{try{return Math.max(0,...rcProds(d).map(k=>Number(wcProd(k).fy)||0))}catch(_){return 0}})();
    const why=[["Direct manufacturer","Factory pricing, no middlemen"],["Jindal aluminium","Premium sections & accessories"],["Made to measure","Every piece custom-built to your opening"],[mx?`Up to ${mx}-year warranty`:"Written warranty","Certificate issued after installation"],["Own installation team","Trained, uniformed, on time"],["Service & support","One call, we are there"]];
    why.forEach(([a,b],i)=>{const col=i%2,row=Math.floor(i/2);const x=70+col*240,yy=Hh-240-row*92;rect(pg,x,yy-64,215,70,{color:K.char2,borderColor:K.goldD,borderWidth:0.6,sh:1,shDark:1});rect(pg,x,yy-64,3,70,{color:K.gold});tx(pg,a,x+16,yy-22,14,SF,{c:K.ivory,max:190});tx(pg,b,x+16,yy-40,8,H,{c:K.soft,max:190})});
    tx(pg,"Thank you for considering SV Screens.",W/2,250,16,SF,{a:"c",c:K.ivory});tx(pg,"We look forward to protecting your home with craftsmanship that lasts.",W/2,230,9,IT,{a:"c",c:K.soft});
    try{const cv=document.createElement("canvas");const sc=3;cv.width=900*sc;cv.height=60*sc;const g=cv.getContext("2d");g.scale(sc,sc);g.fillStyle="#d9b35c";g.textAlign="center";g.textBaseline="middle";g.font="600 26px 'Noto Sans Devanagari','Mangal','Nirmala UI',sans-serif";g.fillText("सर्वे भवन्तु सुखिनः  ·  सर्वे सन्तु निरामयाः",450,30);const im=await doc.embedPng(cv.toDataURL("image/png"));pg.drawImage(im,{x:W/2-180,y:292,width:360,height:24});tx(pg,"May every home be happy, may every family be well.",W/2,280,7.4,IT,{a:"c",c:K.mute})}catch(_){}
    if(window.qrcode){try{const q=qrcode(0,"M");q.addData(`https://wa.me/917678616311?text=${encodeURIComponent("VERIFY DOCUMENT "+label)}`);q.make();const n=q.getModuleCount(),size=48,cell=size/n,x0=48,y0=104;rect(pg,x0-4,y0-4,size+8,size+8,{color:K.ivory});for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))rect(pg,x0+c*cell,y0+size-(r+1)*cell,cell+0.05,cell+0.05,{color:K.ink});sp(pg,"SCAN TO VERIFY",x0+size/2,90,5.2,{c:K.goldL,sp:0.8,a:"c"})}catch(_){}}
    sp(pg,"DOCUMENT ID",W-72,140,5.2,{c:K.gold,sp:0.8,a:"c"});tx(pg,label,W-72,127,8,B,{a:"c",c:K.ivory,max:90});tx(pg,rcDate(d.date),W-72,115,6.4,H,{a:"c",c:K.soft});
    sp(pg,`© ${new Date().getFullYear()} SV SCREENS  ·  ALL RIGHTS RESERVED`,W/2,50,6,{c:K.gold,sp:1.2,a:"c"});tx(pg,"Document design, technical drawings, layout & content are the intellectual property of SV Screens. Reproduction or reuse in any form without written permission is prohibited.",W/2,39,5.6,H,{a:"c",c:K.mute,max:W-90});
    logo(pg,W/2,160,70);tx(pg,"+91-81787 20842  ·  +91-76786 16311",W/2,104,10,B,{a:"c",c:K.goldL});tx(pg,"info@svscreens.in  ·  www.svscreens.in",W/2,88,8.4,H,{a:"c",c:K.soft});tx(pg,"Plot No. 288, Road No. 2, Silver Oak Farms, Link Road, Mehrauli–Gurgaon Road, Ghitorni, New Delhi – 110030",W/2,72,7,H,{a:"c",c:K.mute})}
  const paper=pages.filter((p,i)=>!(isQ&&(i===0||i===pages.length-1)));paper.forEach((p,i)=>footer(p,i+1,paper.length));
  return await doc.save()}
