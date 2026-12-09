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
})();
