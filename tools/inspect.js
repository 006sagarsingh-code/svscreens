// One-off check: live-location freshness per team member (no customer data)
const admin=require("firebase-admin");const sa=JSON.parse(process.env.FIREBASE_SA||"{}");
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});const db=admin.database();
(async()=>{const now=Date.now();const L=(await db.ref("live").get()).val()||{};const d=new Date(now+5.5*36e5).toISOString().slice(0,10);
for(const k in L){const v=L[k]||{};const at=v.at||v.t||v.ts||0;console.log("LIVE",k,"keys:",Object.keys(v).join(","),"age_min:",at?Math.round((now-at)/60000):"?","date:",v.date||"-")}
const T=(await db.ref("trips").orderByKey().startAt(d).get()).val()||{};for(const k in T){const t=T[k]||{};console.log("TRIP",k,"start:",!!t.start,"finish:",!!t.finish,"stops:",Object.keys(t.stops||{}).length)}
const P=(await db.ref("path").orderByKey().startAt(d).get()).val()||{};for(const k in P){console.log("PATH",k,"points:",Object.keys(P[k]||{}).length)}
const U=(await db.ref("users").get()).val()||{};for(const k in U){const u=U[k];console.log("USER",u.slug||"-",u.status,u.role||u.kind||"")}
process.exit(0)})();
