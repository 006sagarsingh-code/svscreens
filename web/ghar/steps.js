/* Ghar · steps. A long form becomes three or four short screens, and a finished piece of a quotation folds into one line.
   Only shows and hides the app's own fields: nothing is calculated or saved here, saving stays on the app's own button. */
(()=>{const G=window.GH,H=document.documentElement;if(!G||!H.classList.contains("gh"))return;
const {ic,esc}=G,$$=(r,q)=>[...r.querySelectorAll(q)],txt=e=>(e?e.textContent:"").replace(/\s+/g," ").trim(),val=(r,q)=>{const e=r.querySelector(q);return e?String(e.value||"").trim():""},num=v=>+String(v||"").replace(/[^\d.]/g,"")||0;
const say=t=>{const f=(window.LKX&&LKX.toast)||(window.TMX&&TMX.toast)||window.toast;if(f)f(t,true)};
/* the head line of every stepped form: one short length of mesh per step, drawn across as the step is done */
const bar=(L,n,ok)=>`<nav class="gx-wzb" style="--n:${L.length}" aria-label="Form ke hisse">${L.map((x,i)=>`<button type="button" data-wzp="${i}" class="${i===n?"on":""}${ok[i]?" ok":""}"${i===n?' aria-current="step"':""}><i></i><span>${esc(x)}</span></button>`).join("")}</nav>`;
/* what was drawn is remembered as text: the browser writes markup back differently, comparing that would redraw for ever */
const make=h=>{const t=document.createElement("template");t.innerHTML=h;const e=t.content.firstChild;e._h=h;return e},put=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const flash=f=>{if(!f)return;f.classList.remove("gx-need");void f.offsetWidth;f.classList.add("gx-need");f.scrollIntoView({block:"center",behavior:"smooth"});const i=f.querySelector("input:not([type=checkbox]):not([type=file]):not(.gx-vh),textarea");if(i&&!/date|time/.test(i.type))try{i.focus({preventScroll:true})}catch(e){}};

/* ================= order and complaint (Lekha) ================= */
const F={
 order:{L:["Customer","Kaam","Date","Paisa"],W:[["#j_customer","#j_phone",'[data-jset="source"]',"#j_dealer","#j_address","#j_mapLink",'[data-jset="account"]'],['[data-jset="product"]',"#j_details","[data-jmat]","[data-qdel]"],["#j_dueDate","#j_orderDate"],[]],
  need:[s=>!val(s,"#j_customer")?["#j_customer","Customer ka naam likho"]:s.querySelector("#j_dealer")&&!val(s,"#j_dealer")?["#j_dealer","Dealer ka naam likho"]:0,()=>0,s=>!val(s,"#j_dueDate")?["#j_dueDate","Installation ki date chuno"]:0,()=>0],
  ok:[s=>!!val(s,"#j_customer"),s=>!!val(s,"#j_details")||S.max>1,s=>!!val(s,"#j_dueDate"),s=>num(val(s,"#j_value"))>0]},
 comp:{L:["Kiski","Dikkat","Date"],W:[["#j_customer","#j_phone",'[data-jset="account"]',"#j_address","#j_mapLink"],['[data-jset="issue"]',"#j_details",'[data-jset="warranty"]',"[data-jmat]"],[]],
  need:[s=>!val(s,"#j_customer")?["#j_customer","Customer ka naam likho"]:0,s=>!s.querySelector('[data-jset="issue"][aria-pressed="true"]')?['[data-jset="issue"]',"Dikkat chuno"]:0,s=>!val(s,"#j_dueDate")?["#j_dueDate","Visit ki date chuno"]:0],
  ok:[s=>!!val(s,"#j_customer"),s=>!!s.querySelector('[data-jset="issue"][aria-pressed="true"]'),s=>!!val(s,"#j_dueDate")]}};
const S={k:"",n:0,max:0,ed:false};
const kind=s=>s.querySelector("#jSave")?s.querySelector("#j_value")?"order":"comp":"";
function sheet(s){const k=kind(s);if(!k){S.k="";paper(s);return}P.on=false;const D=F[k],last=D.L.length-1,sv=s.querySelector("#jSave");
  if(S.k!==k){S.k=k;S.n=0;S.max=0;S.ed=/badlav/i.test(txt(sv))}
  const g=s.querySelector(".sbody>.fgrid"),b=s.querySelector(".sbody");if(!g||!b)return;
  /* which step a block belongs to: the first one whose field it holds; anything unknown stays on the last step, so nothing can get lost */
  if(!g._st){g._st=1;[...g.children].forEach(c=>{let i=D.W.findIndex(w=>w.some(q=>c.matches(q)||c.querySelector(q)));c.dataset.wz=i<0?last:i});
    [...b.children].forEach(c=>{if(c!==g)c.dataset.wz=c.id==="jdup"?last:c.querySelector("[data-qdel]")?1:0})}
  s.classList.add("gx-wz");s.dataset.wzn=S.n;
  const ok=D.ok.map(f=>f(s)),h=bar(D.L,S.n,ok);let p=s.querySelector(":scope>.gx-wzb");if(!p||p._h!==h){const e=make(h);p?p.replaceWith(e):b.before(e)}
  const f=s.querySelector(".sfoot");let a=f.querySelector(".gx-wzf");if(!S.ed){if(!a){a=document.createElement("div");a.className="gx-wzf";a.innerHTML=`<button type="button" class="gx-b gx-sq q" data-wzv aria-label="Pichhla hissa">${ic("arrow-left")}</button><button type="button" class="btn gx-wzx" data-wzx></button>`;sv.before(a)}
    const nx=a.querySelector(".gx-wzx"),t=S.n<last?`Aage: ${D.L[S.n+1]}`:"";if(txt(nx)!==t)nx.textContent=t;a.classList.toggle("first",!S.n);a.classList.toggle("last",S.n===last);sv.classList.toggle("gx-hid",S.n<last)}
  const du=s.querySelector("#jdup");if(du&&du.childElementCount&&!du._seen){du._seen=1;du.scrollIntoView({block:"end",behavior:"smooth"})}
  offer(s)}
const cur=()=>document.querySelector("#sheetRoot .sheet");

/* ================= receipt and quotation in Lekha: four parts, every finished piece folded into one line =================
   The app's own fields are only moved into place and named; what is typed goes where it always went. */
const P={on:false,r:null,n:0,o:0,c:0,want:-1},PL=["Customer","Naap","Paisa","PDF"];
const RL={d:"Item",loc:"Location",fl:"Floor",op:"Opening",var:"Bottom",mt:"Mesh type",p4s:"Side panel",p4m:"Beech ka panel",cP:"Profile",cM:"Mesh",cF:"Fabric",cN:"Panel",w:"Width cm",h:"Height cm",q:"Qty",r:"Rate \u20B9",nt:"Factory ke liye note (customer ko nahi dikhega)",u:"Unit",a:"Sq.ft khud likho"},RO=["d","loc","fl","op","var","mt","p4s","p4m","cP","cM","cF","cN","w","h","q","r","nt"],RW={d:"w",nt:"w",w:"q",h:"q",q:"q",r:"q"};
const RT={"Opening: auto":"Naam se","Mesh: naam / series se":"Series se","Bottom: standard":"Standard","10 mm sleek bottom":"10 mm sleek","4-panel side: auto":"Chuno","4-panel beech: auto":"Chuno","Side: honeycomb":"Honeycomb","Side: mesh":"Mesh","Beech: mesh":"Mesh","Beech: honeycomb":"Honeycomb","Single \u00B7 L \u2192 R":"Single, L se R","Single \u00B7 R \u2192 L":"Single, R se L","Double \u00B7 centre opening":"Double, centre","Freedom \u00B7 two-way":"Two-way","4-panel (no centre bar)":"4-panel"};
/* a piece: names over the boxes, only the boxes that this product has */
function slip(c,r,i,ask,X){
  if(!c._dx){c._dx=1;const F={};$$(c,"[data-rr]").forEach(e=>{F[e.dataset.rr.split("|")[1]]=e});const g=document.createElement("div");g.className="gx-rf";
    const box=k=>{const e=F[k];if(!e)return null;const l=document.createElement("label"),t=document.createElement("span");l.className="gx-rl "+(RW[k]||"");l.dataset.k=k;t.textContent=RL[k];l.append(t,e);if(k==="nt")e.placeholder="Jaise: pipe aage hai, handle left";if(e.tagName==="INPUT"&&!/^(d|nt)$/.test(k))e.placeholder=k==="loc"?"Kahan lagega":/^c/.test(k)?"Colour":k==="fl"?"Chaho to":"";if(e.tagName==="SELECT")[...e.options].forEach(o=>{if(RT[o.text])o.text=RT[o.text]});return l};
    RO.forEach(k=>{const l=box(k);if(l)g.append(l)});const more=document.createElement("details");more.className="gx-rm";more.innerHTML="<summary>Unit, sq.ft, PDF ka rang</summary>";const mg=document.createElement("div");mg.className="gx-rf";["u","a"].forEach(k=>{const l=box(k);if(l)mg.append(l)});more.append(mg);const hl=c.querySelector(".rchl");if(hl){const s=hl.querySelector(".sub");if(s)s.textContent="PDF par is line ka rang";more.append(hl)}if(r.u&&!X.rowAcc(r)||r.a||r.hl)more.open=true;
    const h=c.querySelector(".rch"),x=h.querySelector(".xbtn"),p=document.createElement("button");p.type="button";p.className="gx-pcs";p.dataset.rp=i;h.replaceChildren(p,x);$$(c,".rcg,.rcg4").forEach(e=>e.remove());h.after(g);const cl=c.querySelector(".rcl");(cl||g).after(more)}
  const acc=X.rowAcc(r),K=X.svKind(r),L=X.svLayers(r),p4=X.svIs4P(r),on={loc:!acc||r.loc,fl:!acc||r.fl,op:!acc&&(X.svOpenings(r).length||K==="sec"||r.op),var:!acc&&(X.svCanSleek(r)||K==="cry"||r.var),mt:!acc&&(r.mt||(L.m&&!X.svMeshNamed(r))),p4s:p4||r.p4s,p4m:p4||r.p4m,cM:!acc&&(L.m||!K||r.cM),cF:L.f||r.cF,cN:L.n||r.cN,w:!acc||r.w,h:!acc||r.h};
  $$(c,".gx-rl").forEach(l=>{const k=l.dataset.k,sh=!(k in on)||!!on[k];l.classList.toggle("gx-hid",!sh);l.classList.toggle("ask",ask.some(a=>AK[a.k]&&AK[a.k].includes(k)))});
  const C=X.rcRowCalc(r),shut=i!==P.o,sz=Number(r.w)>0&&Number(r.h)>0?`${r.w} \u00D7 ${r.h} cm`:acc?`${r.q||1} ${String(r.u||"pcs").toLowerCase()}`:"",nm=G.tc(String(r.d||"Item chuno").replace(/ PLEATED MESH/i,"").replace(/\s+-\s+/g,", ")),q=ask[0],h=`<span class="a"><b>${i+1}. ${esc(nm)}</b><small>${esc([r.loc?G.tc(r.loc):"",sz].filter(Boolean).join(", "))}</small></span><span class="b">${q?`<em>${esc(AT[q.k]||"Dekho")}</em>`:`<b>${esc(X.fmt(C.amt))}</b>`}</span>`;
  put(c.querySelector(".gx-pcs"),h);c.querySelector(".gx-pcs").setAttribute("aria-expanded",String(!shut));c.classList.toggle("gx-shut",shut);c.classList.toggle("gx-pend",!!q);
  let w=c.querySelector(".gx-ra");const t=ask.map(a=>a.t).join(". ");if(!shut&&t){if(!w){w=document.createElement("p");w.className="gx-ra";c.querySelector(".rch").after(w)}put(w,`${ic("warning")}<span>${esc(t)}</span>`)}else if(w)w.remove()}
const LN={"Measurement taken by":"Naap kisne li","Measurement date":"Naap ki date","Measurement notes":"Naap ka note","Contact no.":"Mobile","Customer GSTIN (optional)":"GSTIN (company ho to)","Date issued":"Date","Installation date":"Installation ki date","Site address":"Site ka address","Executive name":"Executive ka naam","Executive contact":"Executive ka number","Payment term":"Payment ki shart","Ref / UTR / Cheque no.":"UTR ya cheque number","Payment date":"Payment ki date","Discount (\u2212)":"Discount","Series (table ki pehli patti)":"Series","PDF me kaunsa bank chhape":"PDF me kaunsa bank","Ya final amount (discount apne aap)":"Ya final amount likho, discount apne aap","Total amount received":"Total kitna mila"};
const AK={op:["op"],size:["w","h"],prof:["cP"],mesh:["cM"],fab:["cF"],pan:["cN"],mk:["mt"],p4:["p4s","p4m"],qty:["q"]},AT={op:"Single ya double?",size:"Size dekho",prof:"Colour pakka nahi",mesh:"Mesh colour?",fab:"Fabric colour?",pan:"Panel colour?",mk:"Mesh kaunsi?",p4:"4-panel me kya?",qty:"Qty daalo"};
function paper(s){const X=window.LKX,R=s.querySelector("#rcRows"),d=X&&X.rc;if(!R||!d||!d.rows){P.on=false;return}P.on=true;const b=s.querySelector(".sbody");
  if(P.r!==d){P.r=d;P.n=d.id?1:0;P.o=d.rows.length===1?0:d.id?-1:0;P.c=d.rows.length;if(P.want>=0){P.n=1;P.o=P.want;P.want=-1}}
  /* which part a block belongs to; what is not known stays in sight everywhere, so nothing can get lost */
  if(!b._st){b._st=1;let n=0;[...b.children].forEach(c=>{if(c.classList.contains("rcjump")){c.classList.add("gx-hid");return}if(c.id==="rcs_items")n=1;else if(c.id==="rcs_pay")n=2;else if(/^rcs_(xtra|rem|p2)$/.test(c.id))n=3;if(c.id==="rcPrev"||c.id==="rcAfter"||c.tagName==="DATALIST")return;
      if(n===0&&c.classList.contains("fgrid")){c.dataset.wzg="1";[...c.children].forEach(f=>{const has=q=>f.matches(q)||f.querySelector(q);f.dataset.wz=has('[data-rcp^="mBy"],[data-rc="mDate"],[data-rc="notes"],[data-rcb]')?1:has('[data-rc="term"]')?2:0})}else c.dataset.wz=n});
    $$(b,".flabel").forEach(l=>{const n=[...l.childNodes].find(x=>x.nodeType===3&&x.nodeValue.trim()),v=n&&LN[n.nodeValue.trim()];if(v)n.nodeValue=v});
    const h=b.querySelector("#rcs_items");if(h)h.classList.add("gx-hid");const e=b.querySelector(".svold"),v=b.querySelector(".svcust");/* an address written in one line stays one line, the separate boxes come on request */if(e&&v){v.classList.add("gx-hid");const t=v.parentNode.querySelector("textarea"),k=document.createElement("button");k.type="button";k.className="gx-rlink";k.dataset.svopen="1";k.textContent="House no., area, PIN alag-alag likho";(t||v).after(k)}}
  s.classList.add("gx-wz","gx-ppr");s.dataset.wzn=P.n;
  const C=[...R.children].filter(c=>c.classList.contains("rcrow"));if(C.length>P.c){P.o=C.length-1;requestAnimationFrame(()=>{const c=$$(document,"#rcRows .rcrow")[P.o];if(c)c.scrollIntoView({block:"start",behavior:"smooth"})})}else if(P.o>=C.length)P.o=C.length-1;P.c=C.length;
  let A=new Map();try{A=X.icDraft(d)}catch(e){}C.forEach((c,i)=>{if(d.rows[i])slip(c,d.rows[i],i,A.get(i)||[],X)});
  let T={grand:0,due:0,units:0};const full=d.rows.some(r=>String(r.d||"").trim()||r.w||r.h);if(full)try{T=X.rcCalc(d)}catch(e){}const bad=[...A.values()].some(L=>L.some(x=>x.hard))||!d.rows.every(r=>X.rowAcc(r)||r.u||Number(r.w)>0&&Number(r.h)>0),ok=[!!String(d.customer||"").trim(),full&&C.length>0&&!bad&&T.goods>0,full&&T.grand>0,false],h=bar(PL,P.n,ok);let p=s.querySelector(":scope>.gx-wzb");if(!p||p._h!==h){const e=make(h);p?p.replaceWith(e):b.before(e)}
  if(!d.id){const t=s.querySelector(".shead h2>span"),n=t&&t.firstChild,v={quote:"Nayi quotation",order:"Nayi order receipt",final:"Nayi final receipt"}[d.type];if(n&&n.nodeType===3&&v&&n.nodeValue!==v)n.nodeValue=v}
  const sb=s.querySelector(".shead h2 small"),who=[d.customer?G.nm(G.tc(d.customer)).n:"",d.id?txt(b.querySelector("#rc_no"))||(b.querySelector("#rc_no")||{}).value||"":""].filter(Boolean).join(", ");if(sb&&who&&sb.textContent!==who)sb.textContent=who;
  const f=s.querySelector(".sfoot");if(f){let q=f.querySelector(".gx-par");if(!q){q=document.createElement("div");q.className="gx-par";f.prepend(q)}put(q,`<b>${esc(X.fmt(T.grand))}</b><span>${esc([full?`${T.units} item`:"Abhi koi item nahi",T.disc?`${X.fmt(T.disc)} discount`:"",T.recv?(T.due>0?`${X.fmt(T.due)} baaki`:"poora mil gaya"):"",Number(d.gstPct)?"GST ke saath":""].filter(Boolean).join(", "))}</span>`)}}
function goP(n){const s=cur();if(!s||!P.on)return;n=Math.max(0,Math.min(3,n));const fw=n>P.n;P.n=n;paper(s);const b=s.querySelector(".sbody");b.scrollTop=0;b.classList.remove("gx-in1","gx-in2");void b.offsetWidth;b.classList.add(fw?"gx-in1":"gx-in2")}
const paperAt=i=>{if(P.on&&cur()&&P.r===(window.LKX||{}).rc){P.o=i;goP(1)}else P.want=i};
document.addEventListener("click",e=>{const t=e.target;if(!P.on||!t.closest||!t.closest("#sheetRoot .gx-ppr"))return;let b;
  if(b=t.closest("[data-wzp]")){goP(+b.dataset.wzp);return}
  if(b=t.closest("[data-rp]")){const i=+b.dataset.rp;P.o=P.o===i?-1:i;paper(cur());return}
  if(b=t.closest("[data-svopen]")){const v=b.parentNode.querySelector(".svcust");if(v)v.classList.remove("gx-hid");b.remove();return}
  if(b=t.closest("[data-rrx]")){const i=+b.dataset.rrx;if(i<P.o)P.o--;return}
  /* something missing: go to the part where it is, the app says what it is */
  if(t.closest("#rcSave,#rcDl")){let m="";try{m=window.LKX.rcValidate()}catch(x){}if(m){const n=/naam daalo|number daalo/i.test(m)&&!/ki qty|ka rate/.test(m)?0:/item|qty|rate|width/i.test(m)?1:2;if(n!==P.n)goP(n)}}
},true);
function go(n,focus){const s=cur();if(!s||!S.k)return;n=Math.max(0,Math.min(F[S.k].L.length-1,n));const fw=n>S.n;S.n=n;S.max=Math.max(S.max,n);sheet(s);const b=s.querySelector(".sbody");b.scrollTop=0;b.classList.remove("gx-in1","gx-in2");void b.offsetWidth;b.classList.add(fw?"gx-in1":"gx-in2");
  if(focus){const i=S.k==="order"&&n===3?b.querySelector("#j_value"):null;if(i&&!i.value)i.focus({preventScroll:true})}}
const miss=(s,from,to)=>{for(let i=from;i<=to;i++){const m=F[S.k].need[i](s);if(m)return [i,...m]}return null};
const stop=(s,m)=>{if(m[0]!==S.n)go(m[0]);say(m[2]);const e=s.querySelector(m[1]);flash(e&&(e.closest("[data-wz]>.fgrid>.field,.fgrid>.field,[data-wz]")||e))};
/* a form left halfway is kept on this phone until the app is closed, and offered next time */
const DK="gxOrd";let gone="";
const keep=()=>{const X=window.LKX,j=X&&X.jdraft;if(!j||j.id||S.ed||j.kind!=="order")return;try{if(!String(j.customer+j.phone+j.details).trim())return;const {qfile,_parts,...d}=j;sessionStorage.setItem(DK,JSON.stringify({at:Date.now(),d}))}catch(e){}};
const kept=()=>{try{const x=JSON.parse(sessionStorage.getItem(DK)||"null");return x&&Date.now()-x.at<864e5?x.d:null}catch(e){return null}},drop=()=>{try{sessionStorage.removeItem(DK)}catch(e){}};
function offer(s){if(S.k!=="order"||S.ed||S.n||s.querySelector(".gx-kept"))return;const d=kept(),X=window.LKX;if(!d||!X||!X.openDraft||gone===d.customer+d.phone)return;const j=X.jdraft||{};if(String((j.customer||"")+(j.phone||"")).trim())return;
  const e=document.createElement("div");e.className="gx-kept";e.dataset.wz=0;e.innerHTML=`<span class="gx-ibx">${ic("note-pencil")}</span><div><b>${esc(G.nm(d.customer||"Adhoora order").n)}</b><span>Ye order adhoora chhoota tha</span></div><button type="button" class="gx-b p" data-kept="1">Jaari rakho</button><button type="button" class="gx-ib" data-kept="0" aria-label="Hatao">${ic("x")}</button>`;s.querySelector(".sbody").prepend(e)}

document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const s=t.closest("#sheetRoot .sheet"),o=t.closest("#sheetRoot [data-close]");
  if(o&&S.k&&!S.ed){keep()}
  if(!s||!S.k||!s.contains(t))return;let b;
  if(b=t.closest("[data-wzp]")){go(+b.dataset.wzp,1);return}
  if(t.closest("[data-wzv]")){go(S.n-1);return}
  if(t.closest("[data-wzx]")){const m=miss(s,S.n,S.n);if(m)stop(s,m);else go(S.n+1,1);return}
  if(b=t.closest("[data-kept]")){const d=kept();if(b.dataset.kept==="1"&&d){drop();S.n=0;window.LKX.openDraft(d)}else{gone=d?d.customer+d.phone:"";drop();b.closest(".gx-kept").remove()}return}
  if(t.closest("#jSave")){const m=miss(s,0,F[S.k].L.length-1);if(m){e.preventDefault();e.stopImmediatePropagation();stop(s,m);return}
    if(S.k==="order"){const v=num(val(s,"#j_value")),a=num(val(s,"#j_advance"));if(a&&a>v&&S.n!==3)go(3)}
    /* only the draft of the order just saved goes; one started a second later stays */const was=sessionStorage.getItem(DK),w=()=>{if(!document.querySelector("#sheetRoot .sheet #jSave")&&sessionStorage.getItem(DK)===was)drop()};setTimeout(w,1500);setTimeout(w,4000)}
},true);
/* Enter goes to the next field, and from the last one to the next step */
document.addEventListener("keydown",e=>{if(e.key!=="Enter"||!e.target.matches||!e.target.matches("#sheetRoot .gx-wz input"))return;const s=cur(),L=$$(s,".sbody input:not([type=checkbox]):not([type=file]):not([type=date]):not([type=time]),.sbody textarea").filter(x=>x.offsetParent&&!x.readOnly),i=L.indexOf(e.target);if(i<0)return;e.preventDefault();if(L[i+1])L[i+1].focus();else{e.target.blur();const n=s.querySelector(".gx-wzf:not(.last) [data-wzx]");if(n)n.click()}});

/* ================= quotation page ================= */
const Q=window.TMX||null,Z={k:null,n:0,o:0,c:0},QL=["Customer","Naap","Paisa"],m=Q&&Q.main;let qb=null;
const rows=()=>Q.TM.qEdit?Q.TM.qEdit.d.rows:[];
const pend=(c,r)=>{/* what is still missing in a piece, in the words of the form */
  if(r.acc)return !String(r.d||"").trim()?"Item chuno":!(num(r.q)>0)?"Qty daalo":!(num(r.r)>0)?"Rate daalo":"";
  if(!(num(r._uw)>0&&num(r._uh)>0))return "Size daalo";if(!String(r.loc||"").trim())return "Location chuno";const op=c.querySelector('[data-tmr$="|op"]');if(op&&!op.value)return "Opening chuno";const mt=c.querySelector('[data-tmr$="|mt"]');if(mt&&!mt.value)return "Mesh chuno";if(!(num(r.r)>0))return "Rate daalo";return ""};
const need1=d=>String(d.customer||"").trim().length<2?["customer","Customer ka naam likho"]:String(d.phone||"").replace(/\D/g,"").length<10?["phone","10 number ka mobile likho"]:m.querySelector('[data-tmq="area"]')&&!String(d.area||"").trim()?["area","Area likho"]:0;
function pieces(){const R=rows(),C=$$(m,":scope>.tmpc");if(Z.c!==C.length){const more=Z.c&&C.length>Z.c;Z.o=C.length>Z.c||Z.o>=C.length?C.length-1:Z.o;Z.c=C.length;if(more)requestAnimationFrame(()=>{const c=$$(m,":scope>.tmpc")[Z.o];if(c)c.scrollIntoView({block:"start",behavior:"smooth"})})}
  C.forEach((c,i)=>{const r=R[i];if(!r)return;c.dataset.i=i;const p=pend(c,r),shut=i!==Z.o,hd=c.querySelector(":scope>.tmrow");c.classList.toggle("gx-shut",shut);c.classList.toggle("gx-pend",!!p);if(!hd)return;
    let s=hd.querySelector(".gx-pcs");if(!s){s=document.createElement("button");s.type="button";s.className="gx-pcs";s.dataset.pc=i;hd.insertBefore(s,hd.querySelector(".xbtn"))}
    const u=Q.TM.qEdit.d._unit,cl=c.querySelector(".tmcalc"),am=cl?(txt(cl).match(/₹[\d,]+(?:\.\d+)?(?!.*₹)/)||[""])[0]:"",sz=r.acc?`${esc(r.q||"")} ${esc(String(r.u||"PCS").toLowerCase())}`:num(r._uw)&&num(r._uh)?`${esc(r._uw)} × ${esc(r._uh)} ${esc(u)}`:"";
    const nm=r.acc?G.tc(r.d||"Accessory"):G.tc(String(r.d||"").replace(/ PLEATED MESH/i,"")),h=`<span class="a"><b>${shut?`${i+1}. ${esc(nm)}`:`${r.acc?"Accessory":"Piece"} ${i+1}`}</b><small>${esc([r.loc?G.tc(r.loc):"",r.fl?G.tc(r.fl):""].filter(Boolean).join(", "))}${sz?(r.loc||r.fl?", ":"")+sz:""}</small></span><span class="b">${p?`<em>${esc(p)}</em>`:`<b>${esc(am)}</b>`}</span>`;
    put(s,h);s.setAttribute("aria-expanded",String(!shut))})}
function quote(){if(!m)return;const E=Q.TM.qEdit;if(!E||!m.querySelector("[data-tmqsave]")){if(Z.k){Z.k=null;m.removeAttribute("data-wzn");m.classList.remove("gx-wz")}if(qb){qb.remove();qb=null;G.sheets()}offerQ();return}
  if(Z.k!==E){Z.k=E;Z.n=E.id?1:0;Z.o=0;Z.c=0}
  let last=0;[...m.children].forEach(c=>{const st=c.classList.contains("gx-hero2")||c.classList.contains("tmhd")||c.classList.contains("gx-wzb")?"":c.dataset.qs!=null?+c.dataset.qs:c.querySelector('[data-tmq="customer"]')?0:c.querySelector('[data-tmq="band"]')||c.classList.contains("tmpc")||c.querySelector("[data-tmqadd]")?1:c.id==="tmsum"||c.querySelector("[data-tmcmp],[data-tmch]")||c.matches("[data-tmqsave]")?2:last;if(st!==""){c.dataset.wz=st;last=st}});
  m.classList.add("gx-wz");m.dataset.wzn=Z.n;pieces();const R=rows(),C=$$(m,":scope>.tmpc"),bad=C.findIndex((c,i)=>R[i]&&pend(c,R[i])),n1=need1(E.d),ok=[!n1,C.length>0&&bad<0,false],h=bar(QL,Z.n,ok);
  let p=m.querySelector(":scope>.gx-wzb");if(!p||p._h!==h){const e=make(h);if(p)p.replaceWith(e);else{const a=m.querySelector(":scope>.tmhd")||m.querySelector(":scope>.gx-hero2");a?a.after(e):m.prepend(e)}}
  /* the total stays in sight on every step, with one button to go on */
  if(!qb){qb=document.createElement("div");qb.className="gx-qb";document.body.appendChild(qb);G.sheets()}
  const tt=$$(m,"#tmsum .tmtot b"),un=(txt(m.querySelector("#tmsum .tmrow b")).split(" · ")[1]||"").replace(" pcs"," piece"),half=R.filter(r=>!r.acc&&!(num(r._uw)>0&&num(r._uh)>0)).length,T=tt.length&&half<R.length?txt(tt[0]):"₹0",sv=m.querySelector("[data-tmqsave]"),q=`<div class="t"><b>${esc(T)}</b><span>${half?`${half} piece ka size baaki`:tt.length>1?`${tt.length} option me sabse pehla`:esc(un||"")+(m.querySelector("#tmsum .tmoff")?", discount ke baad":/GST ke saath/.test(txt(m.querySelector("#tmsum .tmtot")))?", GST ke saath":", GST alag")}</span></div>${Z.n?`<button type="button" class="gx-b gx-sq q" data-qv aria-label="Pichhla hissa">${ic("arrow-left")}</button>`:""}<button type="button" class="gx-b p" data-qx>${Z.n<2?`Aage: ${QL[Z.n+1]}`:sv&&sv.disabled?"Save ho raha hai":"Save karo"}</button>`;
  put(qb,q);qb.classList.toggle("busy",!!(sv&&sv.disabled));if(m.querySelector(".tmwho:not([data-sc])")){$$(m,".tmwho").forEach(w=>{w.dataset.sc=1});whoSeen()}}
function goq(n){n=Math.max(0,Math.min(2,n));const c=n>Z.n?"gx-in1":"gx-in2";Z.n=n;quote();m.classList.remove("gx-in1","gx-in2");void m.offsetWidth;m.classList.add(c);clearTimeout(goq.t);goq.t=setTimeout(()=>m.classList.remove(c),420);const h=m.querySelector(":scope>.gx-wzb");window.scrollTo(0,h?Math.max(0,h.getBoundingClientRect().top+scrollY-(document.querySelector(".gx-bar")?70:12)):0);whoSeen()}
/* the chosen name is in sight even when it sits far right (only possible once the step is on screen) */
const whoSeen=()=>requestAnimationFrame(()=>$$(m,".tmwho").forEach(w=>{const c=w.querySelector("[aria-pressed=true]");if(c&&w.clientWidth&&(c.offsetLeft+c.offsetWidth>w.scrollLeft+w.clientWidth-8||c.offsetLeft<w.scrollLeft))w.scrollLeft=Math.max(0,c.offsetLeft-w.clientWidth/2+c.offsetWidth/2)}));
const openPc=i=>{Z.o=i;pieces()};
const fail=(sel,msg)=>{say(msg);const e=m.querySelector(sel);flash(e&&(e.closest(".svf,.svloc,label,.field")||e))};
/* first gap of the whole quotation: 0 = all fine */
const gap=upto=>{const E=Q.TM.qEdit;if(!E)return 0;const a=need1(E.d);if(a){if(Z.n!==0)goq(0);fail(`[data-tmq="${a[0]}"]`,a[1]);return 1}if(upto<1)return 0;if(!String(E.d.mBy||"").trim()){if(Z.n!==1)goq(1);fail(".tmwho","Naap kisne li, chuno");return 1}const R=rows(),C=$$(m,":scope>.tmpc");if(!C.length){if(Z.n!==1)goq(1);say("Kam se kam ek piece jodo");return 1}
  const i=C.findIndex((c,k)=>R[k]&&pend(c,R[k]));if(i>=0){if(Z.n!==1)goq(1);openPc(i);const w=pend(C[i],R[i]);say(`Piece ${i+1}: ${w}`);const c=$$(m,":scope>.tmpc")[i],q={"Size daalo":'[data-tmr$="|uw"]',"Location chuno":'[data-tmr$="|locsel"]',"Opening chuno":'[data-tmr$="|op"]',"Mesh chuno":'[data-tmr$="|mt"]',"Rate daalo":'[data-tmr$="|r"]',"Item chuno":'[data-tmr$="|accsel"]',"Qty daalo":'[data-tmr$="|q"]'}[w],e=c.querySelector(q);flash(e&&(e.closest(".svloc,label")||e));return 1}return 0};
const QK="gxQt",keepQ=()=>{const E=Q&&Q.TM.qEdit;if(!E||E.id)return;const d=E.d;if(!String((d.customer||"")+(d.phone||"")).trim()&&!d.rows.some(r=>num(r._uw)||num(r._uh)))return;try{sessionStorage.setItem(QK,JSON.stringify({at:Date.now(),d}))}catch(e){}},keptQ=()=>{try{const x=JSON.parse(sessionStorage.getItem(QK)||"null");return x&&Date.now()-x.at<864e5?x.d:null}catch(e){return null}};
function offerQ(){const b=m.querySelector("[data-tmqnew]");if(!b||m.querySelector(".gx-kept"))return;const d=keptQ();if(!d||!Q.openDraft)return;const e=document.createElement("div");e.className="gx-kept";e.innerHTML=`<span class="gx-ibx">${ic("note-pencil")}</span><div><b>${esc(d.customer?G.nm(d.customer).n:"Adhoori quotation")}</b><span>${d.rows.length} piece, save nahi hui thi</span></div><button type="button" class="gx-b p" data-keptq="1">Jaari rakho</button><button type="button" class="gx-ib" data-keptq="0" aria-label="Hatao">${ic("x")}</button>`;b.before(e)}
if(m){document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;let b;
    if(t.closest("[data-qv]")){goq(Z.n-1);return}
    if(t.closest("[data-qx]")){if(gap(Z.n))return;if(Z.n<2)goq(Z.n+1);else{const s=m.querySelector("[data-tmqsave]");if(s){s.click();const was=sessionStorage.getItem(QK),w=()=>{if(!Q.TM.qEdit&&sessionStorage.getItem(QK)===was)try{sessionStorage.removeItem(QK)}catch(x){}quote()};setTimeout(w,60);setTimeout(w,1500);setTimeout(w,4000)}}return}
    if(b=t.closest("[data-keptq]")){const d=keptQ();try{sessionStorage.removeItem(QK)}catch(x){}if(b.dataset.keptq==="1"&&d)Q.openDraft(d);else b.closest(".gx-kept").remove();return}
    if(!m.contains(t))return;
    if(b=t.closest("[data-wzp]")){goq(+b.dataset.wzp);return}
    if(b=t.closest("[data-pc]")){const i=+b.dataset.pc;openPc(Z.o===i?-1:i);return}
    if(t.closest("[data-tmqcancel]"))keepQ();
    if(b=t.closest("[data-tmqx]")){const i=+b.dataset.tmqx;if(i<Z.o)Z.o--;else if(i===Z.o)Z.o=Math.max(0,i-1)}
  },true);
  document.addEventListener("input",()=>{if(Q.TM.qEdit)setTimeout(quote,0)});document.addEventListener("change",()=>{if(Q.TM.qEdit)setTimeout(quote,0)});
  new MutationObserver(()=>queueMicrotask(quote)).observe(m,{childList:true,subtree:true,attributes:true,attributeFilter:["disabled"]});
  document.addEventListener("keydown",e=>{if(e.key!=="Enter"||!e.target.matches||!e.target.matches("#main.gx-wz input"))return;const L=$$(m,"input:not([type=checkbox]):not([type=file])").filter(x=>x.offsetParent&&!x.readOnly),i=L.indexOf(e.target);if(i<0)return;e.preventDefault();if(L[i+1]&&L[i+1].closest(".tmpc,.card")===e.target.closest(".tmpc,.card"))L[i+1].focus();else e.target.blur()});quote()}

/* the phone's back button: one step back first, then the form closes (and is kept) */
const back=()=>{if(P.on&&cur()&&P.n>0){goP(P.n-1);return true}if(S.k&&cur()&&!S.ed&&S.n>0){go(S.n-1);return true}if(m&&Q.TM.qEdit&&Z.n>0&&!Q.TM.qEdit.id){goq(Z.n-1);return true}if(S.k&&cur())keep();if(m&&Q.TM.qEdit)keepQ();return false};
{const L=window.GHL;if(L&&L.back){const b=L.back;L.back=function(){return back()||b.apply(this,arguments)}}const g=G.onBack;if(g)G.onBack=function(){return back()||g.apply(this,arguments)};const v=window.svBackHandler;if(v)window.svBackHandler=function(){return back()||v.apply(this,arguments)}}
const root=document.getElementById("sheetRoot");if(root){const run=()=>{try{const s=cur();if(!s){S.k="";P.on=false;P.r=null;return}sheet(s)}catch(e){(window.__svErr||[]).push("ghar steps: "+e.message)}};new MutationObserver(()=>queueMicrotask(run)).observe(root,{childList:true,subtree:true});root.addEventListener("input",()=>setTimeout(run,0));root.addEventListener("change",()=>setTimeout(run,0));run()}
G.steps={go,goq,goP,paperAt,keepQ,S,Z,P}})();
