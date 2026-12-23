// Database security rules → live (only by hand: Actions → "Publish security rules"). First compares, then publishes, then reads back.
// Prints only WHICH rule paths differ, never their text. Rollback = run it again on an older commit.
const admin=require("firebase-admin"),fs=require("fs");
const sa=JSON.parse(process.env.FIREBASE_SA||"{}");if(!sa.private_key){console.log("FIREBASE_SA not set");process.exit(1)}
admin.initializeApp({credential:admin.credential.cert(sa),databaseURL:"https://sv-screens-field-default-rtdb.asia-southeast1.firebasedatabase.app"});const db=admin.database();
const flat=(o,p="",r={})=>{for(const k of Object.keys(o||{})){const v=o[k];if(v&&typeof v==="object"&&!Array.isArray(v))flat(v,p+"/"+k,r);else r[p+"/"+k]=JSON.stringify(v).replace(/\s+/g,"")}return r};
const diff=(a,b)=>{const A=flat(a),B=flat(b);return [...new Set([...Object.keys(A),...Object.keys(B)])].filter(k=>A[k]!==B[k]).map(k=>(A[k]===undefined?"only in file: ":B[k]===undefined?"only live: ":"different: ")+k)};
(async()=>{const want=JSON.parse(fs.readFileSync("firebase/database.rules.json","utf8"));
  // step 1 of a change that needs new app versions on the phones first: the customer page may still read a team's live dot directly
  if(process.env.LIVE_DOT==="open")want.rules.live.$k[".read"]="auth != null";
  const live=await db.getRulesJSON();const D=diff(live,want);console.log("live vs file:",D.length?D.length+" difference(s)\n  "+D.join("\n  "):"same");
  if(process.env.MODE!=="publish"){console.log("check only – nothing changed");process.exit(0)}
  await db.setRules(want);const now=diff(await db.getRulesJSON(),want);if(now.length){console.log("read back differs:",now.join(", "));process.exit(1)}
  console.log("published and read back: same ✓");process.exit(0)})().catch(e=>{console.error(String(e&&e.message||e).slice(0,300));process.exit(1)});
