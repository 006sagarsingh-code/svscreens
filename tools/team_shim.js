async function svNativeShare(blob,filename,text){const C=window.Capacitor;if(!(C&&C.isNativePlatform&&C.isNativePlatform()))return false;
  const FS=(C.Plugins&&C.Plugins.Filesystem)||C.registerPlugin("Filesystem"),SH=(C.Plugins&&C.Plugins.Share)||C.registerPlugin("Share");
  const b64=await new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(",")[1]);f.onerror=j;f.readAsDataURL(blob)});
  const w=await FS.writeFile({path:filename,data:b64,directory:"CACHE"});await SH.share({title:filename,text:text||"",files:[w.uri],dialogTitle:"Send"});return true}
window.svNativeShare=svNativeShare;
// ===== Team page: no access to "lk/" at all. Only downloads; data comes from the team mirror "lkt/" in the boot code. =====
(function(){
  if(!firebase.apps.length)firebase.initializeApp(window.FB_CONFIG);
  window.LK_AUTH=new Promise(res=>{const un=firebase.auth().onAuthStateChanged(u=>{un();res(u)})});
  const dlApi={save:async({filename,data,text})=>{const b=data instanceof Blob?data:new Blob([data]);
    try{if(await svNativeShare(b,filename,text))return "native"}catch(e){console.warn("native share",e)}
    try{if(navigator.canShare){const f=new File([b],filename,{type:b.type||"application/octet-stream"});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:filename,text:text||undefined});return "share"}}}catch(e){if(e&&e.name==="AbortError")throw e}
    const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return "download"}};
  window.claude={use:async n=>n==="downloads"?dlApi:null};
})();
