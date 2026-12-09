/* ===== SV Screens · LUXE motion: tap ripple, staggered card entrance, soft haptic ===== */
(function(){if(window.SVLux)return;window.SVLux=1;document.documentElement.classList.add("lux");
  {const base=/\/lekha\//.test(location.pathname)?"../fonts/":"fonts/";const f=(n,file,w)=>`@font-face{font-family:"${n}";src:url(${base}${file}) format("woff2");font-weight:${w};font-display:swap}`;
   const st=document.createElement("style");st.textContent=[f("Cormorant Garamond","cormorant-garamond-latin-600-normal.woff2",600),f("Cormorant Garamond","cormorant-garamond-latin-700-normal.woff2",700),
     f("Manrope","manrope-latin-400-normal.woff2","300 500"),f("Manrope","manrope-latin-600-normal.woff2","600 700"),f("Manrope","manrope-latin-800-normal.woff2","800 900")].join("");document.head.appendChild(st)}
  const SEL=".sbtn,.bigbtn,.gbtn,.obtn,.btn,.chip,.tile,.person,.jcard";
  document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest(SEL);if(!b)return;const r=b.getBoundingClientRect();const d=Math.max(r.width,r.height);
    const s=document.createElement("span");s.className="lx-rip";s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
    if(getComputedStyle(b).position==="static")b.style.position="relative";b.style.overflow="hidden";b.appendChild(s);setTimeout(()=>s.remove(),650);
    try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}},{passive:true});
  const IN=".card,.jcard,.stop,.kpi,.tile,.pstep,.al,.vhi";let seen=new WeakSet();
  /* animate only right after opening a screen (not on every background refresh) */
  let armed=Date.now()+1800;document.addEventListener("click",()=>{armed=Date.now()+900},true);window.addEventListener("hashchange",()=>{armed=Date.now()+900});
  function mark(){let i=0;const on=Date.now()<armed;document.querySelectorAll(IN).forEach(el=>{if(seen.has(el))return;seen.add(el);if(!on)return;el.classList.add("lx-in");el.style.animationDelay=Math.min(i++,8)*45+"ms"})}
  new MutationObserver(()=>requestAnimationFrame(mark)).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState!=="loading")mark();else document.addEventListener("DOMContentLoaded",mark);

  /* ---- live 3D tilt on touch ---- */
  const TILT=".jcard,.stop,.tile,.person,.kpi,.al,.ex,.eta>div";let tk=null;
  const tiltMove=(el,x,y)=>{const r=el.getBoundingClientRect();const px=(x-r.left)/r.width,py=(y-r.top)/r.height;el.style.setProperty("--ry",((px-.5)*7).toFixed(2)+"deg");el.style.setProperty("--rx",((.5-py)*7).toFixed(2)+"deg");el.style.setProperty("--mx",(px*100).toFixed(0)+"%");el.style.setProperty("--my",(py*100).toFixed(0)+"%")};
  document.addEventListener("pointerdown",e=>{const el=e.target.closest&&e.target.closest(TILT);if(!el)return;tk=el;if(getComputedStyle(el).position==="static")el.style.position="relative";el.classList.add("lx-tilt");tiltMove(el,e.clientX,e.clientY)},{passive:true});
  document.addEventListener("pointermove",e=>{if(tk)tiltMove(tk,e.clientX,e.clientY)},{passive:true});
  const tiltEnd=()=>{if(!tk)return;const el=tk;tk=null;el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg");setTimeout(()=>el.classList.remove("lx-tilt"),160)};
  ["pointerup","pointercancel","pointerleave","scroll"].forEach(t=>document.addEventListener(t,tiltEnd,{passive:true,capture:true}));
  /* ---- emoji → gold medallion icons ---- */
  const ICO_IN=".al,.card h3,.tile,.sec,.infobox>b:first-child,.st,.vhic,.jcard .jn";const EMO=/^\s*((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍(?:\p{Extended_Pictographic}))*)\s*/u;
  function ico(root){(root||document).querySelectorAll(ICO_IN).forEach(el=>{if(el.dataset.lxi)return;el.dataset.lxi=1;const n=el.firstChild;if(!n||n.nodeType!==3)return;const m=n.nodeValue.match(EMO);if(!m)return;
    const sp=document.createElement("span");sp.className="lx-ico"+(el.closest(".live,.otp,.brand,.bnav")?" dk":"");sp.textContent=m[1];n.nodeValue=n.nodeValue.slice(m[0].length);el.insertBefore(sp,n)})}
  /* ---- counters bump when value changes ---- */
  const NUM=".kpi b,.clkx,.eta b,.amt.big,.hstat b";const last=new WeakMap();
  function bump(){document.querySelectorAll(NUM).forEach(el=>{const v=el.textContent;const p=last.get(el);if(p!==undefined&&p!==v){el.classList.remove("lx-bump");void el.offsetWidth;el.classList.add("lx-bump")}last.set(el,v)})}
  new MutationObserver(()=>requestAnimationFrame(()=>{ico();bump()})).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  setTimeout(()=>{ico();bump()},300);
})();