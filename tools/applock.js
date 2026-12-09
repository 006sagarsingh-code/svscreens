/* ===== SV Screens · fingerprint lock + professional Android back button (shared by the app, Lekha and the team page) ===== */
(function(){
  const C=window.Capacitor,native=!!(C&&C.isNativePlatform&&C.isNativePlatform()),inFrame=window.top!==window;
  const plug=n=>{try{return (C.Plugins&&C.Plugins[n])||C.registerPlugin(n)}catch(e){return null}};
  const BIO=native?plug("BiometricAuthNative"):null,APP=native?plug("App"):null;
  const K_ON="svs-lock-on",K_LOGIN="svs-has-login",K_OK="svs-unlocked",K_PAUSE="svs-paused",GRACE=60000;
  const ls={g:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},s:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
  const ss={g:k=>{try{return Number(sessionStorage.getItem(k)||0)}catch(e){return 0}},s:(k,v)=>{try{sessionStorage.setItem(k,String(v))}catch(e){}}};
  let avail=null,busy=null,ov=null;
  async function available(){if(!BIO)return false;if(avail!=null)return avail;try{const r=await BIO.checkBiometry();avail=!!(r&&(r.isAvailable||r.deviceIsSecure))}catch(e){avail=false}return avail}
  const enabled=()=>ls.g(K_ON,"1")!=="0";
  const fresh=()=>{const t=ss.g(K_OK);return t&&Date.now()-t<12*3600e3&&!ss.g(K_PAUSE)};
  async function auth(){if(busy)return busy;busy=(async()=>{try{await BIO.internalAuthenticate({reason:"Unlock SV Screens",androidTitle:"SV Screens",androidSubtitle:"Fingerprint se kholo",cancelTitle:"Cancel",allowDeviceCredential:true,androidConfirmationRequired:false});ss.s(K_OK,Date.now());try{sessionStorage.removeItem(K_PAUSE)}catch(e){}return true}catch(e){return false}finally{setTimeout(()=>busy=null,0)}})();return busy}
  function showLock(){if(ov||inFrame)return;ov=document.createElement("div");ov.id="svLock";
    ov.innerHTML=`<div class="svl"><img src="${location.pathname.includes("/lekha/")?"../":""}logo.png" alt=""><b>SV Screens</b><span>App locked</span><button type="button" id="svlGo">🔒 Unlock with fingerprint</button><em id="svlMsg"></em></div>`;
    const st=document.createElement("style");st.textContent="#svLock{position:fixed;inset:0;z-index:2147483646;background:radial-gradient(circle at 50% 30%,#2a2416,#0e0d0b 70%);display:flex;align-items:center;justify-content:center;font-family:-apple-system,Segoe UI,Roboto,sans-serif}#svLock .svl{display:flex;flex-direction:column;align-items:center;gap:8px;color:#e8cf8a;text-align:center;padding:24px}#svLock img{width:110px;height:110px;object-fit:contain;margin-bottom:6px}#svLock b{font-size:22px;letter-spacing:3px}#svLock span{color:#bfb08a;font-size:14px}#svLock button{margin-top:22px;border:0;border-radius:16px;padding:16px 26px;font:800 16px inherit;background:#c9a227;color:#0e0d0b;min-width:260px}#svLock em{font-style:normal;color:#f59e9e;font-size:13px;min-height:18px}";
    ov.appendChild(st);(document.body||document.documentElement).appendChild(ov);
    const go=async()=>{const m=ov&&ov.querySelector("#svlMsg");if(m)m.textContent="";const ok=await auth();if(ok){if(ov){ov.remove();ov=null}}else if(ov)ov.querySelector("#svlMsg").textContent="Unlock nahi hua · dobara try karo"};
    ov.querySelector("#svlGo").onclick=go;go()}
  async function guard(){if(!native||inFrame||!enabled()||ls.g(K_LOGIN,"0")!=="1")return;if(fresh())return;if(!(await available()))return;showLock()}
  window.SVLock={native,available,enabled,
    set:async v=>{if(v&&!(await available())){alert0("Is phone me fingerprint / screen lock set nahi hai");return false}if(v&&!(await auth()))return false;ls.s(K_ON,v?"1":"0");return true},
    login:v=>{const was=ls.g(K_LOGIN,"0")==="1";ls.s(K_LOGIN,v?"1":"0");if(v&&!was)ss.s(K_OK,Date.now());if(v&&was)guard()},
    /* Lekha: fingerprint can stand in for the 6-digit PIN */
    passed:async()=>{if(!native||!enabled()||!(await available()))return false;if(fresh())return true;return await auth()}};
  function alert0(t){try{(window.toast||console.log)(t)}catch(e){}}
  /* ---- back button: close what is open → go to home → back to app → double press to exit ---- */
  let lastBack=0;
  function onBack(){if(ov){try{APP.minimizeApp()}catch(e){}return}
    try{if(typeof window.svBackHandler==="function"&&window.svBackHandler())return}catch(e){console.warn(e)}
    if(window.svBackUp){window.svBackUp();return}
    const now=Date.now();if(now-lastBack<2200){try{APP.exitApp()}catch(e){}return}lastBack=now;
    const t=document.createElement("div");t.textContent="Exit karne ke liye phir se back dabao";t.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483647;background:#0e0d0b;color:#e8cf8a;padding:10px 16px;border-radius:999px;font:700 14px -apple-system,Segoe UI,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.35)";document.body.appendChild(t);setTimeout(()=>t.remove(),2000)}
  if(native&&APP&&!inFrame){Promise.resolve(APP.removeAllListeners&&APP.removeAllListeners()).catch(()=>{}).then(()=>{APP.addListener("backButton",onBack);
      APP.addListener("appStateChange",s=>{if(!s.isActive)ss.s(K_PAUSE,Date.now());else{const p=ss.g(K_PAUSE);if(p&&Date.now()-p>GRACE){try{sessionStorage.removeItem(K_OK)}catch(e){}}try{sessionStorage.removeItem(K_PAUSE)}catch(e){}guard()}})})}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",guard);else guard();
})();
