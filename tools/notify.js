/* ===== SV Screens · notifications: 🔔 centre, phone alerts that open the exact screen, WhatsApp 1-tap =====
   notif/<uid>/<id> = {title, body, url, wa, kind, at, by, sent, read}
   - written by the app when something happens (team → owner, owner → team)
   - shown instantly while the app is running (in-app banner / phone notification)
   - when the app is closed: GitHub Action (tools/push_sender.js) sends a phone push to ptok/<uid>/* */
(function(){
  if(window.SVN)return;const C=window.Capacitor,native=!!(C&&C.isNativePlatform&&C.isNativePlatform()),inFrame=window.top!==window;
  const plug=n=>{try{return (C.Plugins&&C.Plugins[n])||C.registerPlugin(n)}catch(e){return null}};
  const LN=native?plug("LocalNotifications"):null;
  const BASE=(()=>{const h=location.href.replace(/[#?].*$/,"");const i=h.indexOf("/lekha/");return i>=0?h.slice(0,i+1):h.replace(/[^/]*$/,"")})();
  const db=()=>firebase.database();let me=null,items={},started=0,bell=null,pushReady=false,ownerUid=null,phones={};
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?"abhi":m<60?m+" min":m<1440?Math.round(m/60)+" ghante":Math.round(m/1440)+" din"};
  function open(url){if(!url)return;const u=/^https?:/.test(url)?url:BASE+url.replace(/^\.?\//,"");if(u.replace(/#.*/,"")===location.href.replace(/#.*/,"")){location.hash=u.split("#")[1]||"";window.dispatchEvent(new HashChangeEvent("hashchange"))}else location.href=u}
  async function ownerId(){if(ownerUid)return ownerUid;try{ownerUid=(await db().ref("config/app/ownerUid").get()).val()}catch(e){}return ownerUid}
  async function send(uid,n){if(!uid)return;try{await db().ref("notif/"+uid).push({title:String(n.title||"SV Screens").slice(0,90),body:String(n.body||"").slice(0,240),url:n.url||"",wa:n.wa||"",kind:n.kind||"",at:Date.now(),by:me||"",sent:0,read:0})}catch(e){console.warn("notif",e&&e.code)}}
  async function uidOfSlug(slug){try{const v=(await db().ref("users").orderByChild("slug").equalTo(slug).get()).val()||{};return Object.keys(v).find(k=>v[k]&&v[k].status==="active")||""}catch(e){return ""}}
  /* ---------- phone notification (app running) ---------- */
  let lnBound=false;function bindLN(){if(!LN||lnBound)return;lnBound=true;try{LN.addListener("localNotificationActionPerformed",a=>{const u=a&&a.notification&&a.notification.extra&&a.notification.extra.url;if(u)open(u)})}catch(e){}
    try{LN.createChannel&&LN.createChannel({id:"sv_alerts",name:"SV Screens alerts",importance:5,visibility:1,sound:"default",vibration:true}).catch(()=>{})}catch(e){}}
  async function phone(n){if(LN){bindLN();try{await LN.schedule({notifications:[{id:Math.floor(Math.random()*2e9),title:n.title,body:n.body,channelId:"sv_alerts",extra:{url:n.url||""},schedule:{at:new Date(Date.now()+300)}}]})}catch(e){}}
    else if("Notification" in window&&Notification.permission==="granted"){try{const x=new Notification(n.title,{body:n.body,icon:BASE+"icon-192.png"});x.onclick=()=>{window.focus();open(n.url)}}catch(e){}}}
  function banner(n,id){const b=document.createElement("button");b.type="button";b.className="svnB";b.innerHTML=`<i>🔔</i><span><b>${esc(n.title)}</b><em>${esc(n.body)}</em></span>`;b.onclick=()=>{b.remove();markRead(id);open(n.url)};document.body.appendChild(b);setTimeout(()=>b.remove(),7000)}
  /* ---------- centre ---------- */
  function unread(){return Object.values(items).filter(x=>!x.read).length}
  function drawBell(){if(!bell)return;const n=unread();bell.querySelector("b").textContent=n>99?"99+":n||"";bell.classList.toggle("on",n>0)}
  function markRead(id){if(!me||!items[id]||items[id].read)return;items[id].read=1;db().ref(`notif/${me}/${id}/read`).set(1).catch(()=>{});drawBell()}
  function waLink(n){const p=String(n.wa||"").replace(/\D/g,"").slice(-10);return p.length===10?`https://wa.me/91${p}?text=${encodeURIComponent(n.title+"\n"+n.body)}`:`https://wa.me/?text=${encodeURIComponent(n.title+"\n"+n.body)}`}
  function centre(){const seen=new Set();const L=Object.entries(items).sort((a,b)=>b[1].at-a[1].at).filter(([id,n])=>{const k=(n.title||"")+"|"+(n.body||"");if(seen.has(k)){if(!n.read)markRead(id);return false}seen.add(k);return true}).slice(0,60);const o=document.createElement("div");o.className="svnC";
    o.innerHTML=`<div class="svnP"><div class="svnH"><b>🔔 Notifications</b><span><button type="button" data-all>Sab padh liya</button><button type="button" data-x>✕</button></span></div><div class="svnL">${L.length?L.map(([id,n])=>`<div class="svnI ${n.read?"":"u"}"><button type="button" class="svnO" data-o="${id}"><b>${esc(n.title)}</b><em>${esc(n.body)}</em><small>${ago(n.at)}</small></button><a class="svnW" target="_blank" rel="noopener" href="${waLink(n)}" title="WhatsApp">💬</a></div>`).join(""):`<p class="svnE">Abhi koi notification nahi</p>`}</div></div>`;
    o.addEventListener("click",e=>{if(e.target===o||e.target.closest("[data-x]")){o.remove();return}if(e.target.closest("[data-all]")){for(const id in items)markRead(id);o.remove();return}const b=e.target.closest("[data-o]");if(b){const n=items[b.dataset.o];markRead(b.dataset.o);o.remove();open(n.url)}});document.body.appendChild(o)}
  function mountBell(){if(bell||inFrame)return;bell=document.createElement("button");bell.type="button";bell.id="svnBell";if(/\/lekha\//.test(location.pathname))bell.style.cssText="top:auto;right:auto;left:10px;bottom:calc(132px + env(safe-area-inset-bottom,0px))";bell.innerHTML="🔔<b></b>";bell.onclick=centre;document.body.appendChild(bell);drawBell()}
  /* ---------- start for the signed-in user ---------- */
  async function start(uid){if(!uid||me===uid||inFrame)return;me=uid;started=Date.now();mountBell();
    const ref=db().ref("notif/"+uid).orderByChild("at").startAt(Date.now()-14*864e5);
    ref.on("child_added",s=>{const n=s.val();if(!n)return;items[s.key]=n;drawBell();if(n.at>started-5000&&!n.read){if(document.visibilityState==="visible")banner(n,s.key);else if(!pushReady)phone(n)}});
    ref.on("child_changed",s=>{items[s.key]=s.val();drawBell()});
    if(native){try{const r=await LN.requestPermissions();if(r&&r.display!=="granted")console.warn("notif permission")}catch(e){}bindLN();registerPush(uid)}
    else if("Notification" in window&&Notification.permission==="default"){try{Notification.requestPermission()}catch(e){}}}
  async function registerPush(uid){try{const ok=await fetch(BASE+"push-ready.txt",{cache:"no-store"}).then(r=>r.ok).catch(()=>false);if(!ok)return;const P=plug("PushNotifications");if(!P)return;
      const perm=await P.requestPermissions();if(perm.receive!=="granted")return;
      try{await P.createChannel({id:"sv_alerts",name:"SV Screens alerts",importance:5,visibility:1,sound:"default",vibration:true})}catch(e){}
      P.addListener("registration",t=>{pushReady=true;const k=t.value.slice(-24).replace(/[.#$\[\]\/]/g,"_");db().ref(`ptok/${uid}/${k}`).set({t:t.value,at:Date.now(),p:"android"}).catch(()=>{})});
      P.addListener("pushNotificationActionPerformed",a=>{const d=a&&a.notification&&a.notification.data||{};if(d.id)markRead(d.id);if(d.url)open(d.url)});
      await P.register()}catch(e){console.warn("push",e)}}
  const st=document.createElement("style");st.textContent="#svnBell{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:10px;z-index:45;width:44px;height:44px;border-radius:50%;border:1.5px solid #c9a227;background:#0e0d0b;color:#e8cf8a;font-size:19px;box-shadow:0 6px 16px rgba(0,0,0,.3);cursor:pointer}#svnBell b{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#dc2626;color:#fff;font:800 11px/20px -apple-system,sans-serif;padding:0 5px;display:none}#svnBell.on b{display:block}.svnC{position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.45);display:flex;justify-content:center;align-items:flex-start;padding-top:calc(60px + env(safe-area-inset-top,0px))}.svnP{width:min(440px,94vw);max-height:78vh;overflow:auto;background:#fff;border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.35);font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#111}.svnH{position:sticky;top:0;background:#0e0d0b;color:#e8cf8a;display:flex;justify-content:space-between;align-items:center;padding:12px 14px}.svnH button{background:none;border:0;color:#e8cf8a;font:700 13px inherit;margin-left:10px;cursor:pointer}.svnI{display:flex;border-bottom:1px solid #eee}.svnI.u{background:#fffbef}.svnO{flex:1;text-align:left;background:none;border:0;padding:12px 14px;font:inherit;color:inherit;cursor:pointer}.svnO b{display:block;font-size:14.5px}.svnO em{display:block;font-style:normal;font-size:13px;color:#555;margin-top:2px}.svnO small{display:block;font-size:11px;color:#999;margin-top:4px}.svnW{flex:none;width:50px;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:20px}.svnE{padding:24px;text-align:center;color:#777}.svnB{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147483601;display:flex;gap:10px;align-items:center;width:min(440px,94vw);text-align:left;background:#0e0d0b;color:#e8cf8a;border:1.5px solid #c9a227;border-radius:16px;padding:12px 14px;box-shadow:0 14px 34px rgba(0,0,0,.4);font-family:-apple-system,Segoe UI,sans-serif;cursor:pointer;animation:svnIn .3s ease}.svnB i{font-style:normal;font-size:22px}.svnB b{display:block;font-size:14.5px}.svnB em{display:block;font-style:normal;font-size:12.5px;color:#e9dfc3}@keyframes svnIn{from{transform:translate(-50%,-120%)}to{transform:translate(-50%,0)}}";document.head.appendChild(st);
  window.SVN={send,start,open,uidOfSlug,ownerId,
    toOwner:async n=>send(await ownerId(),n),
    toSlug:async(slug,n)=>send(await uidOfSlug(slug),n),
    setOwner:async uid=>{try{if((await db().ref("config/app/ownerUid").get()).val()!==uid)await db().ref("config/app/ownerUid").set(uid);ownerUid=uid}catch(e){}}};
  try{firebase.auth().onAuthStateChanged(u=>{if(u&&!u.isAnonymous)start(u.uid)})}catch(e){}
})();
