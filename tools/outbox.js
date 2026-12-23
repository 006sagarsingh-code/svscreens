/* ===== SV Screens · offline-safe saving: every write is kept on the phone until Firebase confirms it.
   App closed / no network → it is sent again automatically next time the app opens online. ===== */
(function(){if(window.SVOutbox||!window.firebase||!firebase.database||!firebase.database.Reference)return;
  const KEY="sv_outbox_v1",SKIP=/^(live|path|ptok|pub|\.info|lkt\/config\/(sync|serverSync|db|vhSeen))(\/|$)/,MAX=8;
  const R=firebase.database.Reference.prototype,oSet=R.set,oUpd=R.update,oPush=R.push;
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(_){return []}};
  const save=L=>{try{localStorage.setItem(KEY,JSON.stringify(L));return true}catch(_){return false}};
  const pathOf=ref=>{try{return decodeURIComponent(new URL(ref.toString()).pathname.replace(/^\/+/,""))}catch(_){return ""}};
  /* Lekha opens inside the app, so two pages of one window can be saving at the same time: they share the list of what is being sent right now, and none re-sends what the other is still sending */
  const own=new Set();let SH=null;try{const T=window.top;if(T.location.origin===location.origin)SH=T.__svSending=T.__svSending||new Set()}catch(_){}SH=SH||new Set();
  const mine={has:id=>own.has(id)||SH.has(id),add(id){own.add(id);SH.add(id)},delete(id){own.delete(id);SH.delete(id)}};window.addEventListener("pagehide",()=>own.forEach(id=>SH.delete(id)));
  let seq=0,online=true;
  const denied=e=>/permission/i.test(String(e&&(e.code||e.message)));
  function drop(id){save(load().filter(x=>x.id!==id));mine.delete(id);badge()}
  function track(ref,op,val,run){const p=pathOf(ref);if(!p||SKIP.test(p))return run();const id=Date.now().toString(36)+"_"+(seq++);
    const L=load();L.push({id,p,op,v:val===undefined?null:val,at:Date.now(),n:0});const kept=save(L);if(kept)mine.add(id);
    const pr=run();if(kept)Promise.resolve(pr).then(()=>drop(id),e=>{if(denied(e))drop(id)});setTimeout(badge,4000);
    /* no network (or a very slow one): the entry is already safe on the phone, so the screen moves on and it is sent later */
    if(kept)return Promise.race([pr,new Promise(r=>setTimeout(r,online?8000:1200))]);return pr}
  R.set=function(v,cb){return track(this,"set",v,()=>oSet.call(this,v,cb))};
  R.update=function(v,cb){return track(this,"update",v,()=>oUpd.call(this,v,cb))};
  R.push=function(v,cb){if(v===undefined)return oPush.call(this);const c=oPush.call(this);const plain=this.child(c.key);const pr=Promise.resolve(c.set(v,cb)).then(()=>plain);c.then=(a,b)=>pr.then(a,b);c.catch=b=>pr.catch(b);return c};
  let replaying=false;
  async function replay(){if(replaying)return;replaying=true;let sent=0;
    try{for(const x of load()){if(mine.has(x.id))continue;const ref=firebase.database().ref(x.p);
        try{const late=Date.now()-x.at>45000;await (x.op==="update"?oUpd.call(ref,x.v):oSet.call(ref,x.v));if(late)sent++;drop(x.id)}
        catch(e){if(denied(e)||x.n+1>=MAX){console.warn("outbox drop",x.p,e&&e.code);drop(x.id)}else{const L=load();const y=L.find(z=>z.id===x.id);if(y){y.n++;save(L)}}}}}
    finally{replaying=false}/* only what really had to wait for the network is worth a word; a page closed a second too early is not */if(sent)note(`✓ ${sent} entry jo pehle net ke bina hui thi, ab save ho gayi`);badge()}
  let bd=null;function badge(){const L=load().filter(x=>Date.now()-x.at>3000);if(!L.length){if(bd){bd.remove();bd=null}return}
    if(!bd){bd=document.createElement("div");bd.id="svOutbox";bd.style.cssText="position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147483600;background:#7a4b00;color:#fff;font:700 12.5px -apple-system,Segoe UI,sans-serif;padding:7px 14px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.3);max-width:92vw;text-align:center";(document.body||document.documentElement).appendChild(bd)}
    bd.textContent=`⏳ ${L.length} entry phone me safe hai · ${online?"bhej raha hoon…":"net aate hi apne aap jayegi"}`}
  function note(t){try{const f=window.toast||(window.LKX&&window.LKX.toast);if(f)return f(t)}catch(_){}const n=document.createElement("div");n.textContent=t;n.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483600;background:#0e0d0b;color:#e8cf8a;font:700 13px sans-serif;padding:10px 16px;border-radius:999px";document.body.appendChild(n);setTimeout(()=>n.remove(),3500)}
  function start(){try{firebase.database().ref(".info/connected").on("value",s=>{const v=s&&s.val();online=v!==false;if(v===true)setTimeout(replay,1500);badge()})}catch(_){}
    try{firebase.auth().onAuthStateChanged(u=>{if(u)setTimeout(replay,2500)})}catch(_){}setInterval(()=>{if(load().length)replay()},45000);setTimeout(badge,1500)}
  window.SVOutbox={pending:()=>load().length,replay};
  if(firebase.apps&&firebase.apps.length)start();else{const oi=firebase.initializeApp;firebase.initializeApp=function(){const r=oi.apply(this,arguments);setTimeout(start,0);return r}}
})();
