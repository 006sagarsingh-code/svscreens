// Restore helper (runs in GitHub Actions). MODE=check → only shows what is inside. MODE=apply PATHS=lk,private → writes those parts back.
const admin=require("firebase-admin"),zlib=require("zlib"),crypto=require("crypto"),fs=require("fs");
const sa=JSON.parse(process.env.FIREBASE_SA||"{}");const KEY=crypto.createHash("sha256").update("svs-backup-v1|"+sa.private_key).digest();
const f=fs.readdirSync("restore").find(x=>x.endsWith(".bin"));const t=fs.readFileSync("restore/"+f);if(t.subarray(0,5).toString()!=="SVSB1")throw new Error("not a backup");
const dc=crypto.createDecipheriv("aes-256-gcm",KEY,t.subarray(13,25));dc.setAuthTag(t.subarray(25,41));const all=JSON.parse(zlib.gunzipSync(Buffer.concat([dc.update(t.subarray(41)),dc.final()])).toString());
console.log("backup",f,"parts:",Object.keys(all).map(k=>k+"("+Object.keys(all[k]||{}).length+")").join(", "));
if(process.env.MODE!=="apply"){console.log("check only – nothing changed");process.exit(0)}
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});
(async()=>{for(const p of String(process.env.PATHS||"").split(",").map(s=>s.trim()).filter(Boolean)){const v=p.split("/").reduce((o,k)=>o&&o[k],all);if(v===undefined){console.log("skip",p,"(not in backup)");continue}
  const cur=(await admin.database().ref(p).get()).val();await admin.database().ref("backup_before_restore/"+Date.now()+"/"+p.replace(/\//g,"_")).set(cur);await admin.database().ref(p).set(v);console.log("restored",p)}process.exit(0)})();
