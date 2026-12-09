async function svNativeShare(blob,filename,text){const C=window.Capacitor;if(!(C&&C.isNativePlatform&&C.isNativePlatform()))return false;
  const FS=(C.Plugins&&C.Plugins.Filesystem)||C.registerPlugin("Filesystem"),SH=(C.Plugins&&C.Plugins.Share)||C.registerPlugin("Share");
  const b64=await new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(",")[1]);f.onerror=j;f.readAsDataURL(blob)});
  const w=await FS.writeFile({path:filename,data:b64,directory:"CACHE"});await SH.share({title:filename,text:text||"",files:[w.uri],dialogTitle:"Send"});return true}
window.svNativeShare=svNativeShare;
