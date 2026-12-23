// In-memory Firebase compat fake for local tests (state in localStorage so pages share it). Applies a mini copy of the lkt rules.
(function(){
  /* the parsed copy is kept while the stored text is unchanged: a month of data stays fast on a small CI machine; everything handed out is a fresh copy, like the real SDK */
  const K="__fakedb";let _raw=null,_obj={};const load=()=>{try{const r=localStorage.getItem(K)||"{}";if(r!==_raw){_raw=r;_obj=JSON.parse(r)}return _obj}catch(e){return {}}};const save=d=>{_obj=d;_raw=JSON.stringify(d);localStorage.setItem(K,_raw)};
  const parts=p=>String(p||"").split("/").filter(Boolean);
  const getAt=(d,p)=>{let x=d;for(const k of parts(p)){if(x==null||typeof x!=="object")return null;x=x[k]}return x===undefined?null:x};
  const setAt=(d,p,v)=>{const ks=parts(p);if(!ks.length)return v==null?{}:v;let x=d;for(let i=0;i<ks.length-1;i++){if(x[ks[i]]==null||typeof x[ks[i]]!=="object")x[ks[i]]={};x=x[ks[i]]}if(v==null)delete x[ks[ks.length-1]];else x[ks[ks.length-1]]=JSON.parse(JSON.stringify(v));return d};
  const listeners=[];let user=null;try{user=JSON.parse(localStorage.getItem("__fakeuser")||"null")}catch(e){}
  const OWNER="006sagarsingh@gmail.com";
  function canRead(p){const ks=parts(p);if(!user)return false;const own=user.email===OWNER&&user.emailVerified;if(own)return true;const d=load();const act=getAt(d,"users/"+user.uid+"/status")==="active";
    if(ks[0]==="notif")return ks[1]===user.uid;if(ks[0]==="ptok")return false;if(ks[0]==="lk"||ks[0]==="private")return false;if(ks[0]==="lkt"){if(["qreq","exp","pay","csub"].includes(ks[1]))return act&&ks[2]===user.uid;if(ks[1]==="expPhoto"||ks[1]==="payPhoto")return false;if(!ks[1])return false;return act}return true}
  function canWrite(p){const ks=parts(p);if(!user)return false;const own=user.email===OWNER&&user.emailVerified;if(own)return true;const d=load();const act=getAt(d,"users/"+user.uid+"/status")==="active";
    if(ks[0]==="notif")return act&&(!getAt(d,p)||ks[1]===user.uid);if(ks[0]==="ptok")return ks[1]===user.uid;if(ks[0]==="lk"||ks[0]==="private")return false;if(ks[0]==="lkt"){if(ks[1]==="wc"&&ks[2])return act&&getAt(d,"lkt/jobs/"+ks[2])!=null;if(ks[1]==="qreq"&&ks[2]===user.uid&&ks[3]){const cur=getAt(d,"lkt/qreq/"+ks[2]+"/"+ks[3]);return act&&(!cur||cur.status!=="approved")}if(["exp","pay","csub"].includes(ks[1])&&ks[2]===user.uid&&ks[3])return act&&!getAt(d,p);if(ks[1]==="expPhoto"||ks[1]==="payPhoto")return act&&!getAt(d,p);if(ks[1]==="qseq")return act;return false}return true}
  const deny=()=>Object.assign(new Error("PERMISSION_DENIED: Permission denied"),{code:"PERMISSION_DENIED"});
  function snap(p,v){return {key:parts(p).pop()||null,val:()=>v==null?null:JSON.parse(JSON.stringify(v)),exists:()=>v!=null,forEach:f=>{if(v&&typeof v==="object")for(const k of Object.keys(v).sort())f(snap(p+"/"+k,v[k]))}}}
  function fire(){for(const l of listeners)l.run()}
  window.addEventListener("storage",e=>{if(e.key===K)fire()});
  let offF=localStorage.getItem("__fakeoffline");setInterval(()=>{const v=localStorage.getItem("__fakeoffline");if(v!==offF){offF=v;fire()}},400);
  function ref(p,q){p=parts(p).join("/");q=q||{};const val=()=>{if(p===".info/connected")return localStorage.getItem("__fakeoffline")!=="1";let v=getAt(load(),p);if(v&&typeof v==="object"&&q.child){const o={};for(const k in v)if(v[k]&&v[k][q.child]===q.eq)o[k]=v[k];v=o}if(v&&typeof v==="object"&&q.sa){const o={};for(const k in v)if(v[k]&&v[k][q.sa.c]>=q.sa.v)o[k]=v[k];v=o}if(v&&typeof v==="object"&&q.startAt){const o={};for(const k in v)if(k>=q.startAt)o[k]=v[k];v=o}return v};
    const r={key:parts(p).pop()||null,
      child:c=>ref(p+"/"+c),orderByChild:c=>({equalTo:v=>ref(p,{...q,child:c,eq:v}),startAt:v=>ref(p,{...q,sa:{c,v}})}),orderByKey:()=>({startAt:v=>ref(p,{...q,startAt:v})}),
      get:async()=>{if(!canRead(p))throw deny();return snap(p,val())},
      _path:p,
      _set:async v=>{if(localStorage.getItem("__fakeoffline")==="1")return new Promise(()=>{});if(!canWrite(p))throw deny();save(setAt(load(),p,v));fire()},
      _upd:async o=>{if(localStorage.getItem("__fakeoffline")==="1")return new Promise(()=>{});if(!canWrite(p))throw deny();const d=load();for(const k in o)setAt(d,p+"/"+k,o[k]);save(d);fire()},
      remove:async()=>{if(!canWrite(p))throw deny();save(setAt(load(),p,null));fire()},
      transaction:async fn=>{if(!canWrite(p))throw deny();const d=load(),cur=getAt(d,p);const nv=fn(cur==null?null:JSON.parse(JSON.stringify(cur)));if(nv===undefined)return {committed:false,snapshot:snap(p,getAt(d,p))};save(setAt(d,p,nv));fire();return {committed:true,snapshot:snap(p,nv)}},

      once:(ev,cb,err)=>{const pr=(async()=>{if(!canRead(p))throw deny();return snap(p,val())})();if(cb)pr.then(cb,e=>err&&err(e));return pr},
      on:(ev,cb,err)=>{if(!canRead(p)){setTimeout(()=>err&&err(deny()),0);return cb}
        if(ev==="child_added"||ev==="child_changed"){const seen={};const l={cb,run:()=>{const v=val()||{};for(const k of Object.keys(v)){const js=JSON.stringify(v[k]);if(!(k in seen)){seen[k]=js;if(ev==="child_added")try{cb(snap(p+"/"+k,v[k]))}catch(e){console.error(e)}}else if(seen[k]!==js){seen[k]=js;if(ev==="child_changed")try{cb(snap(p+"/"+k,v[k]))}catch(e){console.error(e)}}}}};listeners.push(l);setTimeout(l.run,0);return cb}
        let last;const l={cb,run:()=>{const v=val();const s=JSON.stringify(v);if(s===last)return;last=s;try{cb(snap(p,v))}catch(e){console.error(e)}}};const slow=/^lk\/(entries|jobs)/.test(p)?+localStorage.getItem("__slow")||0:0;if(slow)setTimeout(()=>{listeners.push(l);l.run()},slow);else{listeners.push(l);setTimeout(l.run,0)}return cb},
      off:(ev,cb)=>{for(let i=listeners.length-1;i>=0;i--)if(!cb||listeners[i].cb===cb)listeners.splice(i,1)}};
    return Object.assign(Object.create(RP),r)}
  const RP={set(v){return this._set(v)},update(o){return this._upd(o)},toString(){return "https://fake.firebaseio.test/"+this._path.split("/").map(encodeURIComponent).join("/")},
    push(v){const id="-k"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);const c=ref(this._path+"/"+id);if(v!==undefined){const pr=c.set(v);c.then=(a,b)=>pr.then(a,b);c.catch=b=>pr.catch(b)}return c}};
  const dbo={ref:p=>ref(p||"")};
  const authCbs=[];
  /* a login two days old; a fresh one needs the owner's Google account (window.__g = the account picked) or his password */
  let authAt=Date.now()-2*864e5;const again=(ok,code)=>{if(!ok)throw Object.assign(new Error(code),{code});if(!window.__stale)authAt=Date.now()};
  const login=m=>{user={uid:m===OWNER?"uO":"uX",email:m,emailVerified:true};localStorage.setItem("__fakeuser",JSON.stringify(user));authAt=Date.now();authCbs.slice().forEach(c=>c(auth.currentUser))};
  const auth={sendPasswordResetEmail:async m=>{window.__mail=m},get currentUser(){return user?{...user,reload:async()=>{},reauthenticateWithPopup:async()=>again((window.__g||user.email)===user.email,"auth/user-mismatch"),reauthenticateWithCredential:async c=>again(c.p==="ownerpass","auth/wrong-password"),getIdToken:async()=>"t",getIdTokenResult:async()=>({token:"TOK1",authTime:new Date(authAt).toUTCString(),issuedAtTime:new Date().toUTCString(),expirationTime:new Date(Date.now()+3600e3).toUTCString()}),refreshToken:"RT",sendEmailVerification:async()=>{}}:null},onAuthStateChanged:cb=>{setTimeout(()=>cb(auth.currentUser),0);authCbs.push(cb);return()=>{const i=authCbs.indexOf(cb);if(i>=0)authCbs.splice(i,1)}},
    getRedirectResult:async()=>null,signOut:async()=>{user=null;localStorage.removeItem("__fakeuser");authCbs.forEach(c=>c(null))},signInWithPopup:async()=>login(window.__g||OWNER),signInAnonymously:async()=>{if(!user){user={uid:"anon",isAnonymous:true}}return {user}},signInWithRedirect:async()=>{},signInWithEmailAndPassword:async(m,p)=>{again(p==="ownerpass","auth/wrong-password");login(m)}};
  const fa=()=>auth;fa.GoogleAuthProvider=function(){this.setCustomParameters=()=>{}};fa.EmailAuthProvider={credential:(e,p)=>({e,p})};
  const fdb=()=>dbo;fdb.Reference=function(){};fdb.Reference.prototype=RP;window.firebase={apps:[],initializeApp(){this.apps.push({})},auth:fa,database:fdb};
})();
