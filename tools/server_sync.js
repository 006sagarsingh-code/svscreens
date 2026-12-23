// Server sync: runs the real owner app (field app + hidden Lekha sync) in a headless browser for ~2.5 minutes,
// so team data, Lekha → route plans, approvals and notifications keep moving even when Sagar's phone is off.
// Signs in as the owner account with a one-time custom token made from the FIREBASE_SA secret (never stored).
const admin=require("firebase-admin");const {chromium}=require("playwright");
const sa=JSON.parse(process.env.FIREBASE_SA||"{}");if(!sa.private_key){console.log("FIREBASE_SA not set");process.exit(0)}
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});const db=admin.database();
const URL="https://006sagarsingh-code.github.io/svscreens/";const RUN_MS=Number(process.env.RUN_MS||150000);
(async()=>{const owner=(await db.ref("config/app/ownerUid").get()).val();if(!owner){console.log("ownerUid missing – open the owner app once");process.exit(0)}
  const tok=await admin.auth().createCustomToken(owner);
  const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--no-sandbox"]});const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:"Asia/Kolkata",locale:"en-IN"});const pg=await ctx.newPage();await pg.addInitScript(()=>{window.__SVS_SERVER=1});
  const errs=[];const noPii=t=>String(t).replace(/\+?\d[\d \-]{8,}\d/g,"[num]").replace(/\b[\w.+-]+@[\w-]+\.[\w.]+/g,"[mail]");pg.on("pageerror",e=>errs.push(noPii(e).slice(0,160)));
  await pg.goto(URL+"manifest.json");await pg.evaluate(()=>{localStorage.setItem("svs-perm-v1","1");localStorage.setItem("sv_me",JSON.stringify("Sagar"))});
  await pg.goto(URL+"index.html",{waitUntil:"load"});await pg.waitForFunction(()=>window.firebase&&firebase.auth,null,{timeout:30000});
  const who=await pg.evaluate(async t=>{const c=await firebase.auth().signInWithCustomToken(t);return {email:c.user.email,v:c.user.emailVerified}},tok);
  if(!who.email){console.log("owner account has no email – stop");await b.close();process.exit(1)}
  await pg.reload({waitUntil:"load"});await pg.waitForTimeout(RUN_MS);
  try{await pg.evaluate(async()=>{if(typeof dpApply==="function")await dpApply()})}catch(_){}
  try{const n=await pg.evaluate(async()=>{if(typeof lkSync==="function")await lkSync(true);const t2=addDays(TODAY,2);const J=Object.values(PRIV.jobs||{}).filter(j=>j.lkId&&j.due&&j.due>=TODAY&&j.due<=t2&&!["installed","cancelled"].includes(j.status));/* reason codes only (no names) for every due job that is not on a route yet */const why={};for(const j of J){if(j.stopId&&j.team)continue;const L=((typeof LKJ_CACHE!=="undefined"&&LKJ_CACHE.jobs)||{})[j.lkId];let r;if(!L)r="notInLekha";else{const d=L.teamDate&&L.teamDate>=TODAY?L.teamDate:L.dueDate;if(!d||d>t2)r="teamDateLater";else if(d!==j.due)r="dateDiffers";else if(typeof L.team==="number"&&!(LKJ_CACHE.teams||[])[L.team])r="lekhaTeamMissing";else if(typeof instTeams==="function"&&!instTeams().length)r="noInstallTeam";else if(j.stopId&&!j.team)r="stopNoTeam";else r="scheduleFailed"}why[r]=(why[r]||0)+1}
    return {due2:J.length,scheduled:J.filter(j=>j.stopId&&j.team).length,factoryQueue:typeof facQueue==="function"?facQueue().length:null,why}});console.log("2-day plan:",JSON.stringify(n))}catch(e){console.log("2-day err",e.message)}
  try{const c=await pg.evaluate(async()=>typeof ownerCron==="function"?await ownerCron():"no cron");console.log("cron:",JSON.stringify(c))}catch(e){console.log("cron err",e.message)}
  const st=await pg.evaluate(()=>({owner:typeof isOwner!=="undefined"&&isOwner,priv:typeof PRIV_ON!=="undefined"&&PRIV_ON,lekhaFrame:!!document.getElementById("lkSync"),jobs:typeof PRIV!=="undefined"?Object.keys(PRIV.jobs||{}).length:0}));
  const sync=(await db.ref("lkt/config/sync").get()).val();
  let mjN={};try{const mj=(await db.ref("lkt/mj").get()).val()||{};for(const k in mj)mjN[k]=Object.keys((mj[k]||{}).jobs||{}).length}catch(_){}console.log("per-member order counts:",JSON.stringify(mjN));
  await db.ref("lkt/config/serverSync").set({at:Date.now(),owner:!!st.owner,jobs:st.jobs,errs:errs.length});
  console.log("server sync:",JSON.stringify(st),"lekha mirror at",sync&&sync.at?new Date(sync.at).toISOString():"-","page errors:",errs.length,errs.slice(0,3).join(" | "));
  await b.close();process.exit(st.owner?0:1)})().catch(e=>{console.error(e);process.exit(1)});
