// ===== Team page: no access to "lk/" at all. Only downloads; data comes from the team mirror "lkt/" in the boot code. =====
(function(){
  if(!firebase.apps.length)firebase.initializeApp(window.FB_CONFIG);
  window.LK_AUTH=new Promise(res=>{const un=firebase.auth().onAuthStateChanged(u=>{un();res(u)})});
  const dlApi={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);
    try{if(navigator.canShare){const f=new File([b],filename,{type:b.type||"application/octet-stream"});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:filename});return}}}catch(e){if(e&&e.name==="AbortError")throw e}
    const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}};
  window.claude={use:async n=>n==="downloads"?dlApi:null};
})();
