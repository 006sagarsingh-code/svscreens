// GitHub Action: sends phone push for every unsent notif/<uid>/<id> to that user's devices (ptok/<uid>), + 9 PM owner report.
// Needs repo secret FIREBASE_SA (Firebase → Project settings → Service accounts → Generate new private key → paste JSON).
const admin=require("firebase-admin");
const sa=JSON.parse(process.env.FIREBASE_SA||"{}");if(!sa.private_key){console.log("FIREBASE_SA secret not set – nothing to do");process.exit(0)}
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});
const db=admin.database(),msg=admin.messaging();
const ist=()=>new Date(Date.now()+5.5*36e5);const todayIST=()=>ist().toISOString().slice(0,10);
(async()=>{
  // 9 PM daily report reminder for the owner
  try{const h=ist().getUTCHours(),d=todayIST();const st=(await db.ref("lkt/config/repSent").get()).val();const owner=(await db.ref("config/app/ownerUid").get()).val();
    if(h>=21&&st!==d&&owner){await db.ref("notif/"+owner).push({title:"📊 Aaj ki report ready",body:"Collection, cash kiske paas, kharcha, kal ka kaam · Vihaan score",url:"lekha/#report",kind:"report",at:Date.now(),by:"system",sent:0,read:0});await db.ref("lkt/config/repSent").set(d)}}catch(e){console.log("report",e.message)}
  const all=(await db.ref("notif").get()).val()||{};const tok=(await db.ref("ptok").get()).val()||{};let sent=0,bad=0;const cutoff=Date.now()-14*864e5;
  for(const uid in all){const T=tok[uid]||{};const keys=Object.keys(T);
    for(const id in all[uid]){const n=all[uid][id];if(!n)continue;
      if((n.at||0)<cutoff){await db.ref(`notif/${uid}/${id}`).remove();continue}
      if(n.sent||(n.at||0)<Date.now()-6*36e5){if(!n.sent)await db.ref(`notif/${uid}/${id}/sent`).set(2);continue}
      for(const k of keys){try{await msg.send({token:T[k].t,notification:{title:n.title||"SV Screens",body:n.body||""},data:{url:String(n.url||""),id},android:{priority:"high",notification:{channelId:"sv_alerts",sound:"default",defaultVibrateTimings:true}}});sent++}
        catch(e){const c=e.errorInfo&&e.errorInfo.code||e.code||"";if(/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)){await db.ref(`ptok/${uid}/${k}`).remove();bad++}else console.log("send",c)}}
      await db.ref(`notif/${uid}/${id}/sent`).set(1)}}
  console.log(`push sent ${sent}, removed ${bad} dead tokens`);process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
