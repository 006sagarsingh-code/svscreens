// The exact rule text that is about to go live (tools/rules_publish.js builds it from the live rules): everybody who works must still get in, everybody else must not.
import {initializeTestEnvironment,assertSucceeds,assertFails} from "@firebase/rules-unit-testing";
import {ref,get,set,update,query,orderByChild,equalTo,onValue} from "firebase/database";
import fs from "fs";
const rules=fs.readFileSync(process.env.NEXT_FILE||"/tmp/next.rules.json","utf8"),dot=process.env.PART==="config+live";
const env=await initializeTestEnvironment({projectId:"demo-sv",database:{rules,host:"127.0.0.1",port:9000}});const D="2026-12-10";
await env.withSecurityRulesDisabled(async c=>set(ref(c.database()),{users:{uO:{slug:"owner",status:"active"},uK:{slug:"kuldeep",status:"active"},uG:{slug:"govind",status:"active"},uP:{slug:"pending1",status:"pending"},uR:{slug:"gone",status:"revoked"}},
  routes:{[D+"-kuldeep"]:{exec:"kuldeep",date:D,stops:[{id:"s1"}]}},trips:{[D+"-kuldeep"]:{exec:"kuldeep",date:D,start:{at:1}}},live:{kuldeep:{lat:1},govind:{lat:2}},flags:{kuldeep:{a:1}},
  config:{app:{phones:{govind:"9800000001"},roster:{govind:{name:"Govind"}}},rates:[{p:"x",r:1}],brand:{review:"x"}},pub:{s1:{me:{id:"s1"},x:{n:"Govind"},lv:{lat:1}}},private:{salary:{kuldeep:1}},lk:{jobs:{J1:{j:"{}"}}},lkt:{jobs:{J1:{j:"{}"}},mj:{kuldeep:{jobs:{J1:{j:"{}"}}}}}}));
const as=(u,t)=>env.authenticatedContext(u,t).database();
const owner=as("uO",{email:"006sagarsingh@gmail.com",email_verified:true}),kul=as("uK",{email:"k@x.com",email_verified:true}),pend=as("uP",{email:"p@x.com",email_verified:true}),gone=as("uR",{email:"r@x.com",email_verified:true}),anon=as("a1",{firebase:{sign_in_provider:"anonymous"}}),out=env.unauthenticatedContext().database();
let n=0,bad=0;const t=async(name,p)=>{n++;try{await p;console.log("✅",name)}catch(e){bad++;console.log("❌",name)}},q=(db,c,s)=>new Promise((y,x)=>{const f=onValue(query(ref(db,c),orderByChild("exec"),equalTo(s)),v=>{y(v);setTimeout(()=>f(),0)},x)})/* the app listens, it does not ask once */,Y=assertSucceeds,N=assertFails;
await t("owner: config, routes, trips, live, private, Lekha",Y(Promise.all(["config","routes","trips","live","private","lk","users"].map(p=>get(ref(owner,p))))));
await t("owner: saves settings",Y(update(ref(owner,"config/app"),{x:1})));
await t("team: config",Y(get(ref(kul,"config/app"))));await t("team: brand, rates",Y(Promise.all([get(ref(kul,"config/brand")),get(ref(kul,"config/rates"))])));
await t("team: own routes and trips",Y(Promise.all([q(kul,"routes","kuldeep"),q(kul,"trips","kuldeep")])));
await t("team: saves own trip",Y(update(ref(kul,"trips/"+D+"-kuldeep"),{y:1})));await t("team: own live dot, write and read",Y(set(ref(kul,"live/kuldeep"),{lat:5}).then(()=>get(ref(kul,"live/kuldeep")))));
await t("team: writes the customer copy",Y(update(ref(kul,"pub/s1"),{at:1})));await t("team: settings stay the owner's",N(update(ref(kul,"config/app"),{x:2})));
for(const [w,d] of [["waiting login",pend],["removed login",gone],["customer link",anon],["no login",out]]){await t(w+": config closed",N(get(ref(d,"config"))));await t(w+": phones closed",N(get(ref(d,"config/app/phones/govind"))));await t(w+": routes closed",N(get(ref(d,"routes"))))}
await t("customer link: own visit",Y(get(ref(anon,"pub/s1"))));await t("customer link: rating",Y(set(ref(anon,"ratings/s1"),{stars:5,exec:"kuldeep"})));
if(dot){await t("live dot: owner and the person only",N(get(ref(anon,"live/govind"))))}
await env.cleanup();console.log(`${n-bad}/${n} passed`);process.exit(bad?1:0);
