// Database security rules → live (only by hand: Actions → "Publish security rules").
// It never replaces the whole rule set: it takes the rules that are live, changes only the approved lines, tests exactly that text in the emulator, publishes it and reads it back.
//   PART "config"      = who may read config (owner and active team)
//   PART "config+live" = the same, and one person's live dot (owner and that person)
// The rules that were live before are kept in the owner-only part of the database (private/rulesCopy/<time>); MODE=rollback puts the newest copy back.
// The log shows only WHICH lines change, never their text.
const admin=require("firebase-admin"),fs=require("fs");
const sa=JSON.parse(process.env.FIREBASE_SA||"{}");if(!sa.private_key){console.log("FIREBASE_SA not set");process.exit(1)}
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});const db=admin.database();
const MODE=process.env.MODE||"check",PART=process.env.PART||"config",OUT=process.env.NEXT_FILE||"/tmp/next.rules.json";
const flat=(o,p="",r={})=>{for(const k of Object.keys(o||{})){const v=o[k];if(v&&typeof v==="object"&&!Array.isArray(v))flat(v,p+"/"+k,r);else r[p+"/"+k]=JSON.stringify(v).replace(/\s+/g,"")}return r};
const diff=(a,b)=>{const A=flat(a),B=flat(b);return [...new Set([...Object.keys(A),...Object.keys(B)])].filter(k=>A[k]!==B[k])};
const copy=o=>JSON.parse(JSON.stringify(o));
function next(live,want){const n=copy(live),R=n.rules,W=want.rules;R.config={...(R.config||{}),".read":W.config[".read"]};
  if(PART==="config+live"){const L=R.live=R.live||{},k=Object.keys(L).find(x=>x[0]==="$")||"$k";L[k]={...(L[k]||{}),".read":W.live.$k[".read"].split("$k").join(k)}}return n}
(async()=>{const live=await db.getRulesJSON();
  if(MODE==="rollback"){const s=await db.ref("private/rulesCopy").orderByKey().limitToLast(1).get();let v=null;s.forEach(x=>{v=x.val()});if(!v||!v.text){console.log("no older copy");process.exit(1)}
    const old=JSON.parse(v.text);console.log("back to the rules of",new Date(v.at).toISOString(),"· lines:",diff(live,old).join(", ")||"same");await db.setRules(old);console.log(diff(await db.getRulesJSON(),old).length?"read back differs":"rolled back ✓");process.exit(0)}
  const want=JSON.parse(fs.readFileSync("firebase/database.rules.json","utf8")),n=next(live,want),D=diff(live,n);
  console.log(PART+":",D.length?D.length+" line(s) change\n  "+D.join("\n  "):"nothing to change");
  // the second part waits until every phone used today runs an app version that no longer needs the old line
  if(PART==="config+live"){const L=(await db.ref("live").get()).val()||{},d=new Date(Date.now()+19800e3).toISOString().slice(0,10),T=Object.values(L).filter(x=>x&&x.date===d),ok=T.filter(x=>x.ver).length;console.log(`phones used today: ${T.length} · ready: ${ok}`);
    if(MODE==="publish"&&(ok<T.length||!T.length)){console.log("not every phone is ready – stop");process.exit(1)}}
  if(MODE==="build"){fs.writeFileSync(OUT,JSON.stringify(n));process.exit(0)}
  if(MODE!=="publish"||!D.length){console.log("nothing changed");process.exit(0)}
  if(diff(n,JSON.parse(fs.readFileSync(OUT,"utf8"))).length){console.log("the live rules changed while testing – stop");process.exit(1)}
  await db.ref("private/rulesCopy/"+Date.now()).set({at:Date.now(),part:PART,text:JSON.stringify(live)});
  await db.setRules(n);const now=diff(await db.getRulesJSON(),n);if(now.length){console.log("read back differs:",now.join(", "));process.exit(1)}
  console.log("published and read back: same ✓");process.exit(0)})().catch(e=>{console.error(String(e&&e.message||e).slice(0,300));process.exit(1)});
