// One-off: counts only (no customer data printed)
const admin=require("firebase-admin");const sa=JSON.parse(process.env.FIREBASE_SA||"{}");
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});const db=admin.database();
(async()=>{const P=(await db.ref("private/jobs").get()).val()||{};const J=(await db.ref("lk/jobs").get()).val()||{};const dec=v=>{try{return JSON.parse(v.j)}catch(_){return null}};
const st={};for(const k in P){const f=P[k];const key=(f.lkId?"linked":"manual")+":"+f.status;st[key]=(st[key]||0)+1}
const ls={};for(const k in J){const j=dec(J[k]);if(!j)continue;const key=j.kind+":"+j.status;ls[key]=(ls[key]||0)+1}
const keys=new Set();for(const k in J){const j=dec(J[k]);if(j)Object.keys(j).forEach(x=>keys.add(x))}
const fk=new Set();for(const k in P)Object.keys(P[k]||{}).forEach(x=>fk.add(x));
console.log("FIELD:",JSON.stringify(st));console.log("LEKHA:",JSON.stringify(ls));console.log("LEKHA job keys:",[...keys].join(","));console.log("FIELD job keys:",[...fk].join(","));
const C=(await db.ref("private/complaints").get()).val()||{};console.log("FIELD complaints:",Object.keys(C).length);process.exit(0)})();
