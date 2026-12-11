// Nightly backup: full Firebase RTDB export → gzip → AES-256-GCM (key derived from the FIREBASE_SA secret) → GitHub artifact (90 days).
// Also writes lkt/config/db = {bytes, at, parts} so Vihaan can warn about space and missed backups.
const admin=require("firebase-admin"),zlib=require("zlib"),crypto=require("crypto"),fs=require("fs");
const sa=JSON.parse(process.env.FIREBASE_SA||"{}");if(!sa.private_key){console.log("FIREBASE_SA not set");process.exit(1)}
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});const db=admin.database();
const KEY=crypto.createHash("sha256").update("svs-backup-v1|"+sa.private_key).digest();const KID=crypto.createHash("sha256").update(KEY).digest("hex").slice(0,8);
(async()=>{if(process.env.FORCE!=="true"){const last=(await db.ref("lkt/config/db/at").get()).val()||0;if(Date.now()-last<20*36e5){console.log("last backup "+((Date.now()-last)/36e5).toFixed(1)+" h old – skip");process.exit(0)}}const snap=await db.ref().get();const all=snap.val()||{};const raw=Buffer.from(JSON.stringify(all));const parts={};for(const k in all)parts[k]=Buffer.byteLength(JSON.stringify(all[k]));
  const gz=zlib.gzipSync(raw,{level:9});const iv=crypto.randomBytes(12);const c=crypto.createCipheriv("aes-256-gcm",KEY,iv);const enc=Buffer.concat([c.update(gz),c.final()]);const tag=c.getAuthTag();
  const d=new Date(Date.now()+5.5*36e5).toISOString().slice(0,10);fs.mkdirSync("backup",{recursive:true});
  fs.writeFileSync(`backup/svs-${d}.bin`,Buffer.concat([Buffer.from("SVSB1"+KID),iv,tag,enc]));
  // sanity: decrypt again and compare
  const t=fs.readFileSync(`backup/svs-${d}.bin`);const dc=crypto.createDecipheriv("aes-256-gcm",KEY,t.subarray(13,25));dc.setAuthTag(t.subarray(25,41));const back=zlib.gunzipSync(Buffer.concat([dc.update(t.subarray(41)),dc.final()]));if(!back.equals(raw))throw new Error("verify failed");
  await db.ref("lkt/config/db").set({bytes:raw.length,gz:gz.length,at:Date.now(),date:d,kid:KID,parts});
  console.log(`backup ${d}: ${(raw.length/1048576).toFixed(2)} MB raw, ${(enc.length/1048576).toFixed(2)} MB saved, verified ✓, key ${KID}`);
  console.log("biggest:",Object.entries(parts).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>k+" "+(v/1048576).toFixed(2)+"MB").join(", "));process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
