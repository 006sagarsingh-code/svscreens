/* SV Screens · "Ghar" UI core — shell, icons, rooms, navigation, drawers. Design only: never writes data, never calculates money.
   Classic design stays available: localStorage svUI = "classic". */
(function(){
"use strict";
const H=document.documentElement;
if(!H.classList.contains("gh")){/* classic design is on: the owner always finds the door to the new one. First time = picture card on top, later = one button (home, bottom / More, top) */
  let top0=true;try{top0=window.top===window}catch(e){}if(!top0||/[?&]sync=1/.test(location.search))return;const src=(document.currentScript&&document.currentScript.src||"").replace(/[^/]*$/,"")||"ghar/";let ch=null;try{ch=localStorage.getItem("svUI")}catch(e){}
  const can=()=>{try{return CSS.supports("selector(:has(a))")&&CSS.supports("color","color-mix(in srgb,red,blue)")}catch(e){return false}};
  /* the owner sent the team back to the classic design and has now switched it on again */
  const back=()=>{try{if(localStorage.getItem("svUIby")!=="owner"||typeof CONF==="undefined"||!CONF||!(CONF.roster||CONF.phones)||CONF.teamUi==="classic")return false;localStorage.removeItem("svUIby");localStorage.removeItem("svUI");location.reload();return true}catch(e){return false}};
  const go=()=>{try{localStorage.removeItem("svUIby")}catch(e){}location.href=location.pathname+"?ui=ghar"+(/^#(q|kaam|khata)/.test(location.hash)?location.hash:"")};let el=null,at="";
  /* the owner's own phone opens the new design by itself, once (menu → "Purana design wapas" is remembered). Never a computer, never the cloud sync, never while something is open or being typed */
  const phone=()=>{try{return !ch&&!window.__SVS_SERVER&&!navigator.webdriver&&matchMedia("(pointer:coarse)").matches&&Math.min(screen.width,screen.height)<=600&&performance.now()<20000&&!document.querySelector("#mask.on")&&!(document.getElementById("sheetRoot")||{}).childElementCount&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")}catch(e){return false}};
  const tick=()=>{try{const fv=document.getElementById("view"),lk=!fv&&!/team\.html/.test(location.pathname)&&document.getElementById("main");let where="";if(fv){if(typeof isOwner!=="undefined"&&isOwner&&typeof view!=="undefined"){if(view==="owner")where=ch?"end":"top";else if(view==="more")where="top"}else if(back())return;/* a team member who went back to the classic design by himself finds the way to the new one below his home */else if(ch==="classic"&&can()&&localStorage.getItem("svUIby")!=="owner"&&typeof view!=="undefined"&&view==="exec"&&typeof TTAB!=="undefined"&&TTAB==="home"&&!JOPEN)where="end"}else if(lk&&lk.childElementCount)where=ch?"end":"top";
      if(where&&phone()){try{localStorage.setItem("svUI","ghar");sessionStorage.setItem("ghHi","1")}catch(e){return}ch="ghar";go();return}if(where!==at){el&&el.remove();el=null;at=where}if(!where||el)return;const host=fv||lk;el=document.createElement("button");el.type="button";el.id="ghBack";el.onclick=go;
      if(where==="top"&&!ch){el.style.cssText="display:block;width:calc(100% - 28px);max-width:732px;margin:14px auto;padding:0;border:0;border-radius:22px;overflow:hidden;position:relative;height:190px;cursor:pointer;text-align:left;background:#1b1814;box-shadow:0 18px 40px -18px rgba(0,0,0,.55)";el.innerHTML='<img alt="" src="'+src+'img/living-day.webp" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%"><span style="position:absolute;inset:0;background:linear-gradient(rgba(20,15,8,.05) 20%,rgba(20,15,8,.78))"></span><span style="position:absolute;left:18px;right:18px;bottom:16px;display:flex;align-items:flex-end;gap:12px;color:#fff;font-family:system-ui,sans-serif"><span style="flex:1"><b style="display:block;font-size:20px;line-height:1.2;color:#fff">Naya design tayyar hai</b><span style="font-size:14px;color:#efe7d8">Data aur hisaab wahi, ghar naya.</span></span><span style="background:#fbf7ee;color:#191611;font-weight:700;font-size:15px;padding:11px 20px;border-radius:13px">Kholo</span></span>'}
      else{el.textContent="Naya design kholo";el.style.cssText="display:block;width:calc(100% - 28px);max-width:732px;min-height:48px;margin:14px auto;border:0;border-radius:14px;background:#1b1814;color:#fbf7ee;font:600 15.5px system-ui,sans-serif;cursor:pointer"+(where==="end"?";margin-bottom:110px":"")}
      where==="top"?host.before(el):host.after(el)}catch(e){}};setInterval(tick,1200);return}
/* a design file that arrived cut off (weak network) would leave a half-drawn page: every file ends with its own mark, and without all four the classic design opens */
{const S=getComputedStyle(H);if(["A","B","C","D"].some(k=>S.getPropertyValue("--ok"+k).trim()!=="1")&&window.ghFail){window.ghFail("css");return}}
/* phones with little memory: no glass blur, no opening door */
try{if((navigator.deviceMemory||8)<=4)H.classList.add("gh-lite")}catch(e){}
const BASE=(document.currentScript&&document.currentScript.src||"").replace(/[^/]*$/,"")||"ghar/";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const G=window.GH={BASE,esc,room:"ghar"};
const EMB=(()=>{try{return window.parent!==window&&window.parent.GH&&window.parent.GH.host?window.parent.GH:null}catch(e){return null}})();G.emb=EMB;
if(EMB)H.classList.add("gh-embed");
/* ---------- icons ---------- */
function sprite(){if(document.getElementById("ghSprite")||!document.body)return;document.body.insertAdjacentHTML("afterbegin",window.GH_SPRITE||"")}
const ic=G.ic=(n,c)=>`<svg class="gi i-${n}${c?" "+c:""}" aria-hidden="true"><use href="#g-${n}"/></svg>`;
const du=G.du=(n,c)=>`<svg class="gi i-${n}${c?" "+c:""}" aria-hidden="true"><use href="#d-${n}"/></svg>`;
/* every emoji on screen becomes a line icon; the character itself stays in the DOM (font-size 0) so copy, tests and code that reads text keep working */
const EMO=window.GH_EMO||{},DOT=window.GH_DOT||{};const keys=[...Object.keys(EMO),...Object.keys(DOT)].sort((a,b)=>b.length-a.length);
const RX=keys.length?new RegExp("("+keys.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")\\uFE0F?","g"):null;const QT=/[\u2190-\u2BFF\u{1F000}-\u{1FAFF}]/u;
const NO="SCRIPT,STYLE,TEXTAREA,INPUT,OPTION,SELECT,PRE,CODE,SVG,NOSCRIPT,CANVAS,TITLE".split(",");
function swap(n){const v=n.nodeValue;if(!v||!QT.test(v))return;const p=n.parentNode;if(!p||p.nodeType!==1||NO.includes(p.tagName.toUpperCase())||p.closest(".ge,.no-ic,[contenteditable=true],svg"))return;
  RX.lastIndex=0;let m,i=0,f=null;while((m=RX.exec(v))){f=f||document.createDocumentFragment();if(m.index>i)f.append(v.slice(i,m.index));const s=document.createElement("gh-i");s.className="ge";const d=DOT[m[1]];
    s.innerHTML=(d?`<span class="gdot ${d}"></span>`:ic(EMO[m[1]]))+"<gh-t></gh-t>";s.lastChild.textContent=m[0];f.append(s);i=m.index+m[0].length}
  if(f){if(i<v.length)f.append(v.slice(i));p.replaceChild(f,n)}}
/* long ALL-CAPS names become readable names, on screen only, inside the older blocks */
const CAPS=/[A-Z][A-Z.'&]+(?:[\s,()–-]+[A-Z][A-Z.'&]+)+/;function calm(n){const v=n.nodeValue;if(!v||!CAPS.test(v))return;const p=n.parentElement;if(!p||NO.includes(p.tagName.toUpperCase())||!p.closest(".gx-old,.gx-leg,.sbody,#sheet,.gx-dwb,.svnP,.svnB,.jrem,#toast,.toast")||p.closest(".no-ic,[contenteditable],[class^=wc],code,.gx"))return;const c=G.clean(v);if(c!==v)n.nodeValue=c}
function walk(r){if(!RX||!r)return;if(r.nodeType===3){calm(r);swap(r);return}if(r.nodeType!==1||NO.includes(r.tagName.toUpperCase()))return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode()){const x=w.currentNode;if(CAPS.test(x.nodeValue))calm(x);if(QT.test(x.nodeValue))L.push(x)}L.forEach(swap)}
G.icons=walk;
const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")swap(m.target);else for(const n of m.addedNodes)walk(n)}});
/* ---------- theme: light = din, dark = raat, auto = by clock ---------- */
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};G.ls=LS;
G.mode=()=>LS("svOS")||"auto";
const isDay=()=>{const h=new Date().getHours()+new Date().getMinutes()/60;return h>=6.3&&h<18.3};
G.theme=()=>{const m=G.mode();return m==="auto"?(isDay()?"light":"dark"):m};
G.applyTheme=function(){const t=G.theme();const was=H.dataset.os;H.dataset.os=t;H.dataset.theme=t;const mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=t==="dark"?"#131210":"#f3f1ec";if(was&&was!==t)document.querySelectorAll(".gx-pic img,.gx-room img").forEach(i=>{i.src=i.src.replace(/-(day|night)\.webp/,"-"+(t==="dark"?"night":"day")+".webp")})};
G.setMode=m=>{LS("svOS",m);G.applyTheme();try{document.querySelectorAll("iframe.gx-frame").forEach(f=>f.contentWindow.GH&&f.contentWindow.GH.applyTheme())}catch(e){}};
G.applyTheme();setInterval(()=>{if(G.mode()==="auto")G.applyTheme()},60000);window.addEventListener("storage",e=>{if(e.key==="svOS")G.applyTheme()});
window.svTheme=window.svTheme||(()=>{const n=G.theme()==="dark"?"light":"dark";G.setMode(n);return n});
/* ---------- names, products, numbers ---------- */
const DEAL=[[/^AEROVA HOME SYSTEMS?\s*[-–]?\s*(\(?\s*PUNJAB\s*\)?)?/i,m=>m[1]?"Aerova Punjab":"Aerova"],[/^NEXORA( HOME)?( INNOVATIONS)?/i,()=>"Nexora"],[/^LIVING WONDER/i,()=>"Living Wonder"]];
const SM=/^(and|of|the|se|ke|ki|ka|wali|wala)$/i,KEEP=/^(DLF|GK|NRI|II|III|IV|SS|SV|GST|UP|NCR|CR|PVC|LLP|HNO|IP|RWA|BPTP|M3M|ATS|JP|CGHS|DDA|C\/O|S\/O|W\/O|PPF\+?|PP|PET|UPI|AU)$/i;
const tc=s=>String(s||"").replace(/[{}]/g,"").split(/(\s+|[-–/(),.]+)/).map(w=>!/[A-Z]{2}/.test(w)?w:KEEP.test(w)||/\d/.test(w)?w:SM.test(w)?w.toLowerCase():w[0]+w.slice(1).toLowerCase()).join("");
G.tc=tc;
/* display name only: "AEROVA HOME SYSTEMS - (MR. RANJIT SINGH)" → {n:"Mr. Ranjit Singh", t:"Aerova"} */
G.nm=function(raw,dealer){let s=String(raw||"").trim(),t="";for(const [rx,f] of DEAL){const m=s.match(rx);if(m){t=f(m);s=s.slice(m[0].length);break}}
  s=s.replace(/^[\s\-–:·]+/,"").replace(/^\((.*)\)$/,"$1").replace(/^\((.*)$/,"$1").trim();if(!s)s=t||String(raw||"");if(!t&&dealer)for(const [rx,f] of DEAL){const m=String(dealer).match(rx);if(m){t=f(m);break}}
  return {n:tc(s)||"Customer",t:t===tc(s)?"":t}};
/* same cleaning inside a longer sentence */
G.clean=t=>String(t||"").replace(/(AEROVA HOME SYSTEMS?|NEXORA HOME INNOVATIONS|LIVING WONDER)\s*[-–]?\s*\(([^)]+)\)/gi,(m,a,b)=>tc(b)).replace(/[A-Z][A-Z.'&]+(?:[\s,()–-]+[A-Z][A-Z.'&]+)+/g,m=>tc(m));
G.area=function(a){const p=String(a||"").split(/[,\n]/).map(x=>x.trim()).filter(Boolean);if(!p.length)return "";const junk=/^(new )?delhi$|^india$|^haryana$|^uttar pradesh$|^u\.?p\.?$|^\d{6}$|^delhi[ -]*\d{6}$/i;const q=p.filter(x=>!junk.test(x)&&!/^(ground|1st|2nd|3rd|\d+th|first|second|third|tower|flat|h\.? ?no|house|plot|floor|block|gali|near|opp)\b/i.test(x)&&!/^[A-Z]?-?\d+[A-Z]?(\/\d+)?$/i.test(x));return tc((q.length?q:p).slice(-2).join(", "))};
G.prod=function(t){t=String(t||"").toLowerCase();return /complaint|service|repair/.test(t)?"service":/duet/.test(t)?"duet":/crystal|acrylic/.test(t)?"crystal":/frost/.test(t)?"frosted":/security/.test(t)?"security":/grill/.test(t)?"grill":/honeycomb/.test(t)?"honey":/german/.test(t)?"german":/blind|curtain/.test(t)?"blinds":/window/.test(t)?"window":"mesh"};
G.pn=t=>String(t||"").replace(/pleated mosquito mesh/i,"Pleated Mesh").replace(/\bdoors?\b/ig,"").replace(/\bpartition\b/ig,"").replace(/\bsystem\b/ig,"").replace(/\s+/g," ").trim()||"Product";
G.img=(t,c)=>`<span class="gx-th ${c||""}"><img src="${BASE}img/p-${G.prod(t)}.webp" alt="" loading="lazy" decoding="async"></span>`;
G.L=r=>{r=Math.round(r);const a=Math.abs(r);return (r<0?"−":"")+"₹"+(a>=1e7?(a/1e7).toFixed(2).replace(/\.?0+$/,"")+" Cr":a>=1e5?(a/1e5).toFixed(2).replace(/\.?0+$/,"")+" L":a.toLocaleString("en-IN"))};
G.inr=r=>(r<0?"−":"")+"₹"+Math.abs(Math.round(r)).toLocaleString("en-IN");
G.base=BASE;G.hue=s=>{let h=0;for(const c of String(s||""))h=(h*31+c.charCodeAt(0))>>>0;return ["#7a5a34","#54684c","#2f5a78","#94553e","#28594b","#6a4f77","#8a6a1f","#44606b","#7d4452","#4e5a2f"][h%10]};
G.ini=s=>{const w=String(s||"?").replace(/^(mr|mrs|ms|dr|m\/s|team)\.?\s+/i,"").trim();return (w[0]||"?").toUpperCase()};
G.hi=()=>{const h=new Date().getHours();return h<5?"Shubh ratri":h<12?"Suprabhat":h<17?"Namaste":h<21?"Shubh sandhya":"Shubh ratri"};
G.day=d=>{d=d||new Date();return ["Ravivar","Somvar","Mangalvar","Budhvar","Guruvar","Shukravar","Shanivar"][d.getDay()]+", "+d.getDate()+" "+["January","February","March","April","May","June","July","August","September","October","November","December"][d.getMonth()]};
/* ---------- building blocks ---------- */
const nt=()=>G.theme()==="dark"?"night":"day";
const RM={ghar:"living",sales:"sales",kaam:"site",team:"team",lekha:"study",factory:"factory"};
let last="",lastAt=0;const calmHero=h=>String(h||"").replace(' play" ','" ');
G.setRoom=r=>{G.room=r;H.dataset.room=r;if(EMB)EMB.childRoom(r)};
G.badge=n=>n?`<span class="gx-n">${n>99?"99+":n}</span>`:"";
G.tools=["search","ai","bell","menu"];const TOOLS={search:["magnifying-glass","Customer dhundo"],ai:["sparkle","SV AI"],bell:["bell","Notifications"],menu:["list","Menu"]};
G.acts=()=>G.tools.map(k=>`<button class="gx-ib" data-gh="${k}" aria-label="${TOOLS[k][1]}">${k==="ai"?du(TOOLS[k][0]):ic(TOOLS[k][0])}${k==="bell"?"<span data-ghbell></span>":""}</button>`).join("");
G.hero=function({room,title,kick,sub,tall,pic,tb,back,prod,note}){const k=RM[pic||room]||"living";const id=(pic||room)+title.slice(0,4),now=Date.now();if(last!==id){last=id;lastAt=now}const play=now-lastAt<1500;/* a second paint in the first moments must not cut the opening door */
  return `<header class="gx-hero${tall?" tall":""}${play?" play":""}" ${tb?`style="--tb:${tb}px"`:""}><div class="gx-pic"><img src="${BASE}img/${k}-${nt()}.webp" alt="" fetchpriority="high" decoding="async"></div><i class="gx-leaf l"></i><i class="gx-leaf r"></i>
  ${prod?`<img class="gx-hp" src="${BASE}img/p-${G.prod(prod)}.webp" alt="">`:""}<div class="gx-top">${back?`<button class="gx-ib" data-gh="${back}" aria-label="Wapas">${ic("arrow-left")}</button><span class="gx-tn">${note||""}</span>`:`<button class="gx-mark" data-gh="home" aria-label="SV Screens"><i></i><b>SV SCREENS</b></button>`}${G.acts()}</div><div class="gx-ttl">${kick?`<small>${kick}</small>`:""}<h1>${title}</h1>${sub?`<p>${sub}</p>`:""}</div></header>`};
G.bar=t=>{let b=document.getElementById("ghBar");if(!t){b&&b.remove();return}if(!b){b=document.createElement("div");b.id="ghBar";b.className="gx-bar";document.body.appendChild(b)}if(b.dataset.t!==t+G.tools){b.dataset.t=t+G.tools;b.innerHTML=`<b>${t}</b>${G.acts()}`;bell()}};
G.track=(p,c)=>{p=Math.max(0,Math.min(1,+p||0));return `<div class="gx-track ${c||""}${p?"":" z"}" style="--p:${p.toFixed(4)}"><i></i></div>`};
const kp=x=>x==null?x:String(x).replace(/\u2212\u20B9/g,"\u2212\u2060\u20B9").replace(/(\d) (AM|PM)\b/g,"$1\u00A0$2");G.keep=kp;
G.row=({ic:i,cls,t,s,v,vs,vc,cnt,cc,at,href,img})=>`<${href?"a":"button type=\"button\""} class="gx-row" ${at||""} ${href?`href="${href}"`:""}>${img||(i?`<span class="ic ${cls||""}">${du(i)}</span>`:"")}<span class="tx"><b>${kp(t)}</b>${s?`<span>${kp(s)}</span>`:""}</span>${v!=null?`<span class="v ${vc||""}">${v}${vs?`<small>${vs}</small>`:""}</span>`:""}${cnt!=null?`<span class="gx-cnt ${cc||""}">${cnt}</span>`:""}<i class="pull"></i></${href?"a":"button"}>`;
G.sec=(t,n,act)=>`<div class="gx-sh"><h2>${t}${n!=null?`<span class="n">${n}</span>`:""}</h2>${act||""}</div>`;
G.empty=(i,t,s)=>`<div class="gx-c gx-emp">${du(i)}<b>${t}</b>${s||""}</div>`;
/* ---------- painter: only the section that really changed is touched, so live updates never blink ---------- */
G.put=function(v,key,room,secs){if(!v)return;let r=v.firstElementChild;const fresh=!r||r.dataset.pg!==key;
  if(fresh){v.innerHTML=`<main class="gx" data-pg="${key}"></main>`;r=v.firstElementChild;r._s={};G.setRoom(room);H.classList.remove("gh-scrolled")}
  const have=new Set();secs=secs.filter(Boolean);secs.forEach(([id,h],i)=>{have.add(id);let d=r.querySelector(`:scope>[data-s="${id}"]`);if(!d){d=document.createElement("section");d.dataset.s=id;if(fresh&&id!=="hero"){d.className="gx-in";d.style.animationDelay=Math.min(i*55,330)+"ms"}const nx=secs.slice(i+1).map(x=>r.querySelector(`:scope>[data-s="${x[0]}"]`)).find(Boolean);r.insertBefore(d,nx||null)}
    if(r._s[id]!==h&&!(id==="hero"&&calmHero(r._s[id])===calmHero(h))){d.innerHTML=h;r._s[id]=h}});
  [...r.children].forEach(d=>{if(!have.has(d.dataset.s)){delete r._s[d.dataset.s];d.remove()}});v.querySelectorAll(".gx-tabs,.gx-fl").forEach(t=>{const o=t.querySelector(".on");if(o&&t.scrollWidth>t.clientWidth){const x=o.offsetLeft-t.offsetLeft;if(x<t.scrollLeft+12||x+o.offsetWidth>t.scrollLeft+t.clientWidth-30)t.scrollLeft=x-52}});G.fit(v);G.ready();return fresh};
/* large system text: the cells of one row share the width by need, so no label is cut */
G.fit=r=>r.querySelectorAll(".gx-fit.c4,.gx-fit.c3").forEach(f=>{if(!f.style.gridTemplateColumns&&[...f.querySelectorAll(".gx-k>span")].some(s=>s.clientWidth&&s.scrollWidth>s.clientWidth))f.style.gridTemplateColumns=`repeat(${f.classList.contains("c4")?4:3},auto)`});
/* ---------- own drawer (sits below the app's own forms, so any form can open on top) ---------- */
let dst=[];
G.drawer=function({title,sub,html,foot,on,id,refresh}){let d=id&&document.getElementById("ghd-"+id);const fresh=!d;if(!d){d=document.createElement("div");d.className="gx-dw";d.id=id?"ghd-"+id:"";document.body.appendChild(d);dst.push(d)}
  const sc=d.querySelector(".gx-dwb"),y=sc?sc.scrollTop:0;
  d.innerHTML=`<div class="gx-dws" data-ghx></div><section class="gx-dwp${fresh?"":" still"}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><button class="gx-dwh" data-ghx aria-label="Band karo"><i></i></button><header><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:""}</div><button class="gx-ib" data-ghx aria-label="Band karo">${ic("x")}</button></header><div class="gx-dwb">${html}</div>${foot?`<footer>${foot}</footer>`:""}</section>`;
  d._re=refresh;if(!fresh)d.querySelector(".gx-dwb").scrollTop=y;d.querySelectorAll("[data-ghx]").forEach(b=>b.onclick=()=>G.close(d));drag(d);G.sheets();if(G.hindi)G.hindi(d);G.fit(d);if(on)on(d.querySelector(".gx-dwp"),d);return d};
G.close=function(d){d=d||dst[dst.length-1];if(!d)return false;dst=dst.filter(x=>x!==d);d.classList.add("bye");setTimeout(()=>{d.remove();G.sheets()},260);return true};
G.closeAll=()=>{while(dst.length)G.close()};
G.refresh=()=>dst.forEach(d=>{if(d._re)try{d._re()}catch(e){}});
function drag(d){const p=d.querySelector(".gx-dwp"),h=d.querySelectorAll(".gx-dwh,.gx-dwp>header");let y0=null,dy=0;h.forEach(x=>{x.addEventListener("touchstart",e=>{y0=e.touches[0].clientY;p.style.transition="none"},{passive:true});x.addEventListener("touchmove",e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);p.style.transform=`translateY(${dy}px)`},{passive:true});x.addEventListener("touchend",()=>{p.style.transition="";p.style.transform="";if(dy>110)G.close(d);y0=null;dy=0})})}
/* hide the bottom bar while any sheet or form is open */
G.sheets=function(){const m=document.getElementById("mask"),s=document.getElementById("sheetRoot");const own=dst.length>0||!!(m&&m.classList.contains("on"))||!!(s&&s.childElementCount)||!!document.querySelector("#saiPop.on,#svnPanel,.svn-open");const bar=!!document.querySelector(".gx-qb");/* the quotation total sits where the department bar is */H.classList.toggle("gh-nonav",own||bar||(!EMB&&!!G._childSheet));document.body.classList.toggle("gh-lock",own);if(EMB)EMB.childSheet(own||bar)};
/* ---------- navigation ---------- */
const NAVS=[["ghar","house-line","Ghar"],["sales","storefront","Sales"],["kaam","wrench","Kaam"],["team","users-three","Team"],["lekha","notebook","Lekha"]];G.NAVS=NAVS;G.counts={};
G.nav=function(cur){if(EMB)return;let n=document.getElementById("ghNav");if(!n){n=document.createElement("nav");n.id="ghNav";n.className="gx-nav";n.setAttribute("aria-label","Departments");document.body.appendChild(n);
    n.innerHTML=`<div>${NAVS.map(([k,i,l])=>`<button type="button" data-ghnav="${k}">${du(i)}<span>${l}</span></button>`).join("")}</div><button type="button" class="gx-plus" data-gh="plus" aria-label="Naya jodo">${ic("plus")}</button>`}
  n.querySelectorAll("[data-ghnav]").forEach(b=>{const k=b.dataset.ghnav;b.classList.toggle("on",k===cur);const c=G.counts[k];let e=b.querySelector("em");if(c){if(!e){e=document.createElement("em");b.appendChild(e)}e.textContent=c>99?"99+":c}else if(e)e.remove()})};
G.count=(k,n)=>{if(EMB){EMB.count(k,n);return}if(G.counts[k]!==n){G.counts[k]=n;const n0=document.getElementById("ghNav");if(n0)G.nav((n0.querySelector(".on")||{dataset:{}}).dataset.ghnav)}};
function bell(){let n=0;try{n=G.bellCount?G.bellCount():0}catch(e){}document.querySelectorAll("[data-ghbell]").forEach(x=>x.innerHTML=G.badge(n))}G.bell=bell;setInterval(bell,4000);
/* connection: the screen says it plainly when the numbers are not live, and that saved work is safe on the phone */
let nd=null,nOff=false,nT=0,nP=0,nTx="";const nPend=()=>{try{return window.SVOutbox?SVOutbox.pending():0}catch(e){return 0}};
function netDraw(){const p=nPend();nP=p?nP+1:0;const show=nOff||nP>1;if(!show){if(nd&&!nd.classList.contains("ok")){const d=nd;nd=null;d.className="gx-net ok no-ic";d.innerHTML=`${ic("check")}<span>Sab save hai, net chal raha hai</span>`;setTimeout(()=>{d.classList.add("bye");setTimeout(()=>d.remove(),400)},1900)}return}
  if(!nd){nd=document.createElement("div");nd.className="gx-net no-ic";nd.setAttribute("role","status");document.body.appendChild(nd)}const h=`${ic(nOff?"wifi-slash":"cloud-arrow-up")}<span>${nOff?esc(nTx||"Internet nahi hai"):`${p} entry bhej raha hoon`}${nOff&&p?`, ${p} entry phone me safe`:""}</span>`;if(nd._h!==h){nd._h=h;nd.innerHTML=h}}
G.net=function(ok,tx){if(EMB){EMB.net(ok,tx);return}clearTimeout(nT);if(ok){if(nOff){nOff=false;nTx="";netDraw()}return}nT=setTimeout(()=>{nOff=true;nTx=tx||"";netDraw()},tx?0:6000)};
if(!EMB){setInterval(netDraw,3000);window.addEventListener("offline",()=>G.net(false));window.addEventListener("online",()=>G.net(true));if(navigator.onLine===false)G.net(false);
  const con=()=>{try{firebase.database().ref(".info/connected").on("value",x=>{const v=x&&x.val();if(v===true)G.net(true);else if(v===false)G.net(false)})}catch(e){}};setTimeout(con,2500)}
/* one tap router: pages add handlers to GH.on */
G.on={};document.addEventListener("click",e=>{const n=e.target.closest("[data-ghnav]");if(n){hap();(EMB||G).go(n.dataset.ghnav);return}const b=e.target.closest("[data-gh]");if(!b)return;const [k,...a]=b.dataset.gh.split(":");const f=G.on[k]||(EMB&&EMB.on[k]);if(f){e.preventDefault();hap();f(a.join(":"),b,e)}});
const hap=()=>{try{navigator.vibrate&&navigator.vibrate(7)}catch(e){}};G.hap=hap;
/* scroll: compact bar + slow parallax */
let tick=0;const onS=()=>{if(tick)return;tick=requestAnimationFrame(()=>{tick=0;const y=window.scrollY,h=document.querySelector(".gx-hero");H.classList.toggle("gh-scrolled",!!h&&y>h.offsetHeight-88);if(h&&y<h.offsetHeight){const p=h.querySelector(".gx-pic");p&&p.style.setProperty("--py",Math.round(y*.22)+"px")}})};window.addEventListener("scroll",onS,{passive:true});
/* phone back button closes drawers first */
const NAT=(()=>{try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}})();
{const b0=window.svBackHandler;window.svBackHandler=function(){if(dst.length){G.close();return true}return b0?b0.apply(this,arguments):false}}
let bk=false;const push=()=>{if(NAT||EMB)return;if(!bk){bk=true;try{history.pushState({gh:1},"")}catch(e){}}};G.onBack=null;
window.addEventListener("popstate",()=>{bk=false;const m=document.getElementById("mask");if(m&&m.classList.contains("on")){try{closeSheet()}catch(e){}push();return}if(dst.length){G.close();push();return}if(G.onBack&&G.onBack())push()});
/* ---------- splash ---------- */
G.ready=()=>{};G.splash=function(){const s=document.getElementById("ghSplash");if(!s)return;if(EMB||!H.classList.contains("gh-sp")){s.remove();return}try{sessionStorage.setItem("ghS","1")}catch(e){}const t0=performance.now();let dn=0;G.ready=()=>{if(dn)return;dn=1;setTimeout(()=>{s.classList.add("go");setTimeout(()=>{s.remove();H.classList.remove("gh-sp")},1300)},Math.max(0,700-(performance.now()-t0)))};setTimeout(()=>G.ready(),6000)};
{const vw=()=>H.style.setProperty("--vw",H.clientWidth+"px");vw();window.addEventListener("resize",vw);try{new ResizeObserver(vw).observe(H)}catch(e){}}
function boot(){sprite();walk(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true});G.splash();const m=document.getElementById("mask");if(m)new MutationObserver(()=>{G.sheets();if(m.classList.contains("on"))push()}).observe(m,{attributes:true,attributeFilter:["class"]});const s=document.getElementById("sheetRoot");if(s)new MutationObserver(G.sheets).observe(s,{childList:true});if(G.boot)G.boot();
  try{if(!EMB&&sessionStorage.getItem("ghHi")){sessionStorage.removeItem("ghHi");setTimeout(()=>{const t=window.toast||window.LKX&&window.LKX.toast;t&&t("Ye aapka naya design hai. Purana chahiye to Menu me sabse neeche.")},2800)}}catch(e){}}
if(document.body)boot();else document.addEventListener("DOMContentLoaded",boot);
G.push=push;
})();
