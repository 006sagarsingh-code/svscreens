/* ===== SV//OS 2026 — theme switch (Dark 2126 / Light Royal), living mesh background, owner Command Centre ===== */
(function(){
const H=document.documentElement;const KEY="svOS";
const get=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
const set=v=>{try{localStorage.setItem(KEY,v)}catch(e){}};
function apply(t){const was=H.dataset.os;H.dataset.os=t;if(document.body){if(t==="dark"){requestAnimationFrame(()=>darkFix(document.body))}else if(was==="dark")darkUndo()}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==="dark"?"#05070c":"#ffffff";const b=document.getElementById("osThm");if(b)b.innerHTML=t==="dark"?SUN:MOON;if(t==="dark")startBg();}
const SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>';
window.svTheme=function(t){if(t!=="dark"&&t!=="light")t=H.dataset.os==="dark"?"light":"dark";H.classList.add("os-swap");apply(t);set(t);setTimeout(()=>H.classList.remove("os-swap"),600);try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}return t};

/* living pleated-mesh background (dark only, ~30 fps, stops when hidden) */
let BG=null;
function startBg(){if(BG||matchMedia("(prefers-reduced-motion: reduce)").matches)return;const c=document.createElement("canvas");c.id="osBg";document.body.prepend(c);const x=c.getContext("2d");BG={c,x};
  let W,Hh;const D=Math.min(devicePixelRatio||1,1.5);const rs=()=>{W=c.width=innerWidth*D;Hh=c.height=innerHeight*D};rs();addEventListener("resize",rs);
  let last=0;const t0=performance.now();
  (function f(now){requestAnimationFrame(f);if(H.dataset.os!=="dark"||document.hidden)return;if(now-last<33)return;last=now;const t=(now-t0)/1000;x.clearRect(0,0,W,Hh);
    const hz=Hh*.42,rows=18,cols=22;
    for(let r=0;r<rows;r++){const p=r/rows,y=hz+(Hh-hz)*Math.pow(p,1.8);x.beginPath();
      for(let i=0;i<=cols*3;i++){const u=i/(cols*3),X=(u-.5)*W*(.6+p*2.2)+W/2;const Y=y+Math.sin(u*cols*Math.PI*2)*(2+p*7)*D+Math.sin(u*6+t*.7+r*.35)*5*D*p;i?x.lineTo(X,Y):x.moveTo(X,Y)}
      x.strokeStyle=`rgba(41,240,255,${.025+p*.12})`;x.lineWidth=D*(.6+p*.5);x.stroke()}
    const g=x.createLinearGradient(0,hz-50*D,0,hz+30*D);g.addColorStop(0,"rgba(41,240,255,0)");g.addColorStop(.6,"rgba(41,240,255,.07)");g.addColorStop(1,"rgba(41,240,255,0)");x.fillStyle=g;x.fillRect(0,hz-50*D,W,80*D);
  })(t0)}

/* auto-dark: any surface still painted light by older screen code becomes dark glass, and dark text on dark becomes light */
const SKIP="IMG,CANVAS,SVG,PATH,VIDEO,IFRAME,svg,path,circle,g,line,rect,text,defs,stop,linearGradient,radialGradient,polygon,polyline,use,image".split(",");
const lumOf=c=>{c=String(c);let m=c.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/);if(m)m=[0,m[1]*255,m[2]*255,m[3]*255,m[4]];else m=c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);if(!m)return null;const a=m[4]==null?1:+m[4];const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return {l:.2126*f(+m[1])+.7152*f(+m[2])+.0722*f(+m[3]),a}};
function gradLum(img){const cs=img.match(/rgba?\([^)]+\)|color\(srgb[^)]+\)/g);if(!cs)return null;let s=0,n=0;cs.forEach(c=>{const L=lumOf(c);if(L&&L.a>.3){s+=L.l;n++}});return n?s/n:null}
function bgLum(el){for(let e=el,i=0;e&&e.nodeType===1&&i<40;e=e.parentElement,i++){const cs=getComputedStyle(e);if(cs.backgroundImage&&cs.backgroundImage.includes("gradient")){const g=gradLum(cs.backgroundImage);if(g!=null)return g}const L=lumOf(cs.backgroundColor);if(L&&L.a>.5)return L.l}return 0}
function isLightSurface(e,cs){if(cs.webkitBackgroundClip==="text"||cs.backgroundClip==="text")return false;if(e.closest(".os-hero,.leaflet-container,#osBg,.lx-ico,.sbtn,.bigbtn,.gbtn,.gbtn2,.plus,#lktBar,.call,.toast,canvas"))return false;
  const L=lumOf(cs.backgroundColor);if(L&&L.a>.5&&L.l>.62)return true;
  if(cs.backgroundImage&&cs.backgroundImage.includes("gradient")){const g=gradLum(cs.backgroundImage);if(g!=null&&g>.62)return true}return false}
function darkFix(root){if(H.dataset.os!=="dark"||!root||root.nodeType!==1)return;const list=[root,...root.querySelectorAll("*")].slice(0,5000);
  for(const e of list){if(SKIP.includes(e.tagName)||e.classList.contains("os-lt"))continue;const cs=getComputedStyle(e);if(cs.display==="none")continue;if(isLightSurface(e,cs))e.classList.add("os-lt")}
  for(const e of list){if(SKIP.includes(e.tagName)||e.classList.contains("os-tx"))continue;if(!e.childNodes.length)continue;let hasTxt=false;for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){hasTxt=true;break}
    if(!hasTxt&&!/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.tagName))continue;if(e.closest(".os-hero"))continue;const cs=getComputedStyle(e);const C=lumOf(cs.color);if(!C||C.l>.35)continue;if(bgLum(e)<.25)e.classList.add("os-tx")}}
function darkUndo(){document.querySelectorAll(".os-lt,.os-tx").forEach(e=>e.classList.remove("os-lt","os-tx"))}
let PEND=new Set(),RAF=0;
const MO=new MutationObserver(ms=>{if(H.dataset.os!=="dark")return;for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)PEND.add(n);if(!RAF)RAF=requestAnimationFrame(()=>{RAF=0;const P=[...PEND];PEND.clear();P.forEach(n=>{if(n.isConnected)darkFix(n)})})});
window.osDarkFix=()=>darkFix(document.body);
function boot(){
  if(!document.getElementById("osThm")){const b=document.createElement("button");b.id="osThm";b.type="button";b.setAttribute("aria-label","Dark / Light");b.title="Dark / Light";b.onclick=e=>{e.stopPropagation();const t=svTheme();try{typeof toast==="function"&&toast(t==="dark"?"☾ Dark · 2126":"☀ Light · Royal")}catch(_){}};
    const gear=document.getElementById("btnSettings"),brand=document.querySelector(".wrap .brand"),hdr=document.querySelector("header.top .wrap");
    if(gear&&gear.offsetParent!==null){b.className="iconbtn os-in";gear.parentNode.insertBefore(b,gear)}
    else if(brand){b.className="os-in os-br";const sm=brand.querySelector(":scope > small");brand.insertBefore(b,sm||null)}
    else if(hdr){b.className="os-in os-hd";hdr.appendChild(b)}
    else document.body.appendChild(b)}
  apply(get()||"dark");
  try{MO.observe(document.body,{childList:true,subtree:true})}catch(e){}
  setTimeout(()=>{if(H.dataset.os==="dark")darkFix(document.body)},400);
}
apply(get()||"dark");
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();

/* ---------- owner Command Centre (field app only) ---------- */
if(typeof renderOwner==="function"&&typeof CFG!=="undefined"){
  const esc2=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  window.osStats=function(){let done=0,tot=0,live=0,weak=0,off=0,started=0,staff=0;
    for(const E of (CFG.execs||[])){if(typeof isFactory==="function"&&isFactory(E.slug))continue;if(typeof isBoss==="function"&&isBoss(E.slug))continue;staff++;
      let L=[];try{L=todayList(E.slug)}catch(e){}const ev=eventsOf(E.slug)||{};tot+=L.length;done+=L.filter(s=>ev[s.id]&&ev[s.id].dep).length;
      let k="off";try{k=l3State(E.slug).k}catch(e){}if(k==="live")live++;else if(k==="amber")weak++;else off++;
      try{if(tripToday(E.slug).start)started++}catch(e){}}
    let back=0;try{back=window.P0?P0.backlog().length:0}catch(e){}
    let appr=0;try{appr=document.querySelectorAll("#view .apcard .aprow, #view .apcard [data-ap]").length}catch(e){}
    return {done,tot,live,weak,off,started,staff,back,appr}};
  window.osHeroHTML=function(){const S=osStats();const pct=S.tot?Math.round(S.done/S.tot*100):0;const C=2*Math.PI*58;const h=new Date().getHours();
    const hi=h<5?"Good night":h<12?"Good morning":h<17?"Good afternoon":"Good evening";
    const nm=(()=>{try{const u=(typeof USER!=="undefined"&&USER)||{};return String(u.name||u.displayName||"Sagar").split(" ")[0]}catch(e){return "Sagar"}})();
    const say=[];if(S.staff-S.started>0&&h>=10)say.push(`${S.staff-S.started} ne din shuru nahi kiya`);if(S.back)say.push(`${S.back} purane kaam Backlog me`);if(S.tot&&S.done<S.tot)say.push(`${S.tot-S.done} sites baaki`);
    return `<div class="os-top"><b>${hi}, <em>${esc2(nm)}</em></b><span>SV//OS · ${new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}</span></div>
    <div class="os-say">${say.length?"› "+esc2(say.join(" · ")):"› Sab control me hai"}</div>
    <div class="os-hero"><div class="os-ring"><svg viewBox="0 0 132 132"><defs><linearGradient id="osg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#29f0ff"/><stop offset="1" stop-color="#b6ff3b"/></linearGradient></defs>
      <circle cx="66" cy="66" r="58" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="9"/>
      <circle class="os-arc" cx="66" cy="66" r="58" fill="none" stroke="url(#osg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-pct/100)).toFixed(1)}" transform="rotate(-90 66 66)" style="filter:drop-shadow(0 0 6px rgba(41,240,255,.7))"/>
      <g class="os-spin"><circle cx="66" cy="66" r="47" fill="none" stroke="rgba(41,240,255,.35)" stroke-width="1" stroke-dasharray="2 6"/></g></svg>
      <div class="rc"><b>${S.done}<small style="font-size:14px;opacity:.55">/${S.tot}</small></b><span>SITES DONE</span></div></div>
      <div class="os-st"><div><span>TEAM LIVE</span><b class="os-g">${S.live}<small style="font-size:12px;opacity:.6">/${S.staff}</small></b></div>
      <div><span>WEAK / OFF</span><b>${S.weak}<small style="opacity:.5"> · </small><span class="os-r" style="opacity:1">${S.off}</span></b></div>
      <div><span>BACKLOG</span><b class="${S.back?"os-a":""}">${S.back}</b></div>
      <div><span>DIN SHURU</span><b class="os-c">${S.started}<small style="font-size:12px;opacity:.6">/${S.staff}</small></b></div></div></div>`};
  const _ro=renderOwner;
  renderOwner=function(){const r=_ro.apply(this,arguments);try{if(!(typeof isOwner!=="undefined"&&isOwner)||view!=="owner")return r;const v=document.getElementById("view");if(!v||v.querySelector(".os-hero"))return r;
      const w=document.createElement("div");w.className="os-cc";w.innerHTML=osHeroHTML();v.prepend(w)}catch(e){console.warn("os hero",e)}return r};
}
})();
