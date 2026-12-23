/* ===== The newest app by itself: the page looks at a tiny file (ver.json). When a newer version is live and nobody is in the middle of something, it opens again once.
   Never while a form, camera, drawer or quotation is open, never in the background, never twice for the same version within 20 minutes. ===== */
(function(){const ME=window.SV_VER="%VER%",U="%B%ver.json",T0=Date.now();
if(window.__SVS_SERVER||window.top!==window||/[?&]sync=1/.test(location.search)||!/^https?:/.test(location.protocol))return;
let nv="",act=0,hid=0,back=0;["pointerdown","keydown","input","touchmove","wheel"].forEach(t=>addEventListener(t,()=>{act=Date.now()},{passive:true,capture:true}));
const open=d=>!!d.querySelector("#mask.on,.mask.on,#sheetRoot>*,.gx-dw,[data-tmq],video,.camov,dialog[open]")||/^(INPUT|TEXTAREA|SELECT)$/.test((d.activeElement||{}).tagName||"");
const busy=()=>{try{if(open(document))return true;for(const f of document.querySelectorAll("iframe.gx-frame"))if(f.contentDocument&&open(f.contentDocument))return true}catch(e){return true}return false};
const calm=()=>{const n=Date.now();return n-back<8000||(!act&&n-T0<60000)||n-Math.max(act,T0)>8*60000};
function go(){if(!nv||document.hidden||navigator.onLine===false||!calm()||busy())return;try{const k="svFresh",d=JSON.parse(sessionStorage.getItem(k)||"{}");if(d.v===nv&&Date.now()-d.at<20*60000)return;sessionStorage.setItem(k,JSON.stringify({v:nv,at:Date.now()}))}catch(e){return}location.reload()}
async function look(){if(document.hidden)return;try{const r=await fetch(U+"?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const v=String((await r.json()).v||"");nv=v&&v!==ME?v:"";go()}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.hidden){hid=Date.now();return}if(hid&&Date.now()-hid>180000)back=Date.now();look()});
setTimeout(look,12000);setInterval(look,15*60000);setInterval(go,60000);window.SVFresh={look,busy,get next(){return nv}}})();
