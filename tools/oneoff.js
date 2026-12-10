// One-off (owner approved 10 Dec 2026): soft-remove the 9 Dec 2026 TEST attendance of Kamini Rawat and Shivansh Rawat.
// Nothing is deleted: the day gets adj.del (undo from Attendance → ✏️), a copy goes to private/audit.
const admin=require("firebase-admin");const sa=JSON.parse(process.env.FIREBASE_SA||"{}");
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});const db=admin.database();
(async()=>{const U=(await db.ref("users").get()).val()||{};const slugs=Object.values(U).filter(u=>u&&/kamini|shivansh/i.test(u.name||u.slug||"")).map(u=>u.slug).filter(Boolean);console.log("people:",slugs.length);
  for(const s of slugs){const key="2026-12-09-"+s;const t=(await db.ref("trips/"+key).get()).val();if(!t){console.log(key.replace(s,"<person>"),"no entry");continue}
    if(t.adj&&t.adj.del){console.log("already removed");continue}const adj={del:1,reason:"Test entry (owner approved cleanup, 10 Dec)",at:Date.now()};
    await db.ref("private/audit").push({what:"attendance",key,slug:s,date:"2026-12-09",old:t.adj||null,new:adj,reason:adj.reason,at:Date.now(),by:"owner"});await db.ref("trips/"+key+"/adj").set(adj);console.log("removed 1 test day")}
  process.exit(0)})().catch(e=>{console.error(e.message);process.exit(1)});
