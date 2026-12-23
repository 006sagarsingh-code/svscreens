// Real Firebase security-rule tests (database emulator). Runs in GitHub Actions before every deploy.
import {initializeTestEnvironment,assertSucceeds,assertFails} from "@firebase/rules-unit-testing";
import {ref,get,set,update,query,orderByChild,equalTo} from "firebase/database";
import fs from "fs";
const rules=fs.readFileSync(new URL("../../firebase/database.rules.json",import.meta.url),"utf8");
const env=await initializeTestEnvironment({projectId:"demo-sv",database:{rules,host:"127.0.0.1",port:9000}});
const D="2026-12-10";
await env.withSecurityRulesDisabled(async c=>{const db=c.database();await set(ref(db),{
  users:{uO:{slug:"owner",status:"active"},uK:{slug:"kuldeep",status:"active",sal:25000},uG:{slug:"govind",status:"active",sal:20000},uP:{slug:"pending1",status:"pending"}},
  routes:{[D+"-kuldeep"]:{exec:"kuldeep",date:D,stops:[{id:"s1"}]},[D+"-govind"]:{exec:"govind",date:D,stops:[{id:"s2"}]}},
  trips:{[D+"-kuldeep"]:{exec:"kuldeep",date:D,start:{at:1}},[D+"-govind"]:{exec:"govind",date:D,start:{at:1}}},
  live:{kuldeep:{lat:1},govind:{lat:2}},path:{[D+"-govind"]:{a:[1,2,3]}},flags:{govind:{gls:1},["gps-"+D+"-govind"]:{fake:1}},
  lkt:{jobs:{J1:{j:"{}"}},receipts:{R1:{j:"{}"}},mj:{kuldeep:{jobs:{J1:{j:"{}"}}},govind:{jobs:{J2:{j:"{}"}}}},fq:{J1:{c:"A"}},config:{sync:{at:1}}},
  private:{salary:{kuldeep:25000}},lk:{jobs:{J1:{j:"{}"}}},pub:{s1:{me:{id:"s1"},x:{n:"Govind",ph:"9800000001"}},s2:{me:{id:"s2"}}},config:{app:{phones:{govind:"9800000001"},roster:{govind:{name:"Govind"}},ownerPin:"h",pins:{govind:"h"}},rates:[{p:"x",r:1}],brand:{review:"https://g.page/x"}},fac:{mat:{J1:{profile:{by:"x"}}}}})});
const owner=env.authenticatedContext("uO",{email:"006sagarsingh@gmail.com",email_verified:true}).database();
const kul=env.authenticatedContext("uK",{email:"k@x.com",email_verified:true}).database();
const pend=env.authenticatedContext("uP",{email:"p@x.com",email_verified:true}).database();
const anon=env.authenticatedContext("anonX",{firebase:{sign_in_provider:"anonymous"}}).database();
let n=0,bad=0;const t=async(name,p)=>{n++;try{await p;console.log("✅",name)}catch(e){bad++;console.log("❌",name,"–",e.message.split("\n")[0])}};
const q=(db,c,slug)=>get(query(ref(db,c),orderByChild("exec"),equalTo(slug)));
await t("owner reads all routes",assertSucceeds(get(ref(owner,"routes"))));
await t("owner reads money mirror",assertSucceeds(get(ref(owner,"lkt/jobs"))));
await t("team: own routes by query",assertSucceeds(q(kul,"routes","kuldeep")));
await t("team: own trips by query",assertSucceeds(q(kul,"trips","kuldeep")));
await t("team: other person's routes by query → blocked",assertFails(q(kul,"routes","govind")));
await t("team: all routes → blocked",assertFails(get(ref(kul,"routes"))));
await t("team: other person's route doc → blocked",assertFails(get(ref(kul,"routes/"+D+"-govind"))));
await t("team: own route doc",assertSucceeds(get(ref(kul,"routes/"+D+"-kuldeep"))));
await t("team: write own route",assertSucceeds(update(ref(kul,"routes/"+D+"-kuldeep"),{note:"x"})));
await t("team: write other route → blocked",assertFails(update(ref(kul,"routes/"+D+"-govind"),{note:"x"})));
await t("team: write own trip",assertSucceeds(update(ref(kul,"trips/"+D+"-kuldeep"),{x:1})));
await t("team: write other trip → blocked",assertFails(update(ref(kul,"trips/"+D+"-govind"),{x:1})));
await t("team: all live → blocked",assertFails(get(ref(kul,"live"))));
await t("team: write own live",assertSucceeds(set(ref(kul,"live/kuldeep"),{lat:5})));
await t("team: write other live → blocked",assertFails(set(ref(kul,"live/govind"),{lat:5})));
await t("team: other's GPS trail → blocked",assertFails(get(ref(kul,"path/"+D+"-govind"))));
await t("team: write own GPS trail",assertSucceeds(set(ref(kul,"path/"+D+"-kuldeep/p1"),[1,2,3])));
await t("team: other's flags → blocked",assertFails(get(ref(kul,"flags/govind"))));
await t("team: all orders money → blocked",assertFails(get(ref(kul,"lkt/jobs"))));
await t("team: all receipts → blocked",assertFails(get(ref(kul,"lkt/receipts"))));
await t("team: own orders mirror",assertSucceeds(get(ref(kul,"lkt/mj/kuldeep"))));
await t("team: other's orders mirror → blocked",assertFails(get(ref(kul,"lkt/mj/govind"))));
await t("team: Lekha → blocked",assertFails(get(ref(kul,"lk"))));
await t("team: private (salary) → blocked",assertFails(get(ref(kul,"private"))));
await t("team: other person's profile/salary → blocked",assertFails(get(ref(kul,"users/uG"))));
await t("team: own profile/salary",assertSucceeds(get(ref(kul,"users/uK"))));
await t("team: cannot raise own salary",assertFails(set(ref(kul,"users/uK/sal"),99999)));
await t("team: factory queue (no money)",assertSucceeds(get(ref(kul,"lkt/fq"))));
await t("pending user: own routes → blocked",assertFails(q(pend,"routes","pending1")));
await t("customer link: own visit",assertSucceeds(get(ref(anon,"pub/s1"))));
await t("customer link: the visiting person and the live dot come with the visit",assertSucceeds(get(ref(anon,"pub/s1/x"))));
await t("customer link: list of all visits → blocked",assertFails(get(ref(anon,"pub"))));
await t("customer link: staff live location → blocked",assertFails(get(ref(anon,"live/govind"))));
await t("customer link: whole team list, rates, PINs → blocked",assertFails(get(ref(anon,"config"))));
await t("customer link: staff phone numbers → blocked",assertFails(get(ref(anon,"config/app/phones"))));
await t("customer link: one staff phone → blocked",assertFails(get(ref(anon,"config/app/phones/govind"))));
await t("customer link: rates → blocked",assertFails(get(ref(anon,"config/rates"))));
await t("customer link: cannot change a visit",assertFails(update(ref(anon,"pub/s1"),{me:{id:"s1",name:"x"}})));
await t("customer link: rating once",assertSucceeds(set(ref(anon,"ratings/s1"),{stars:5,exec:"govind"})));
await t("customer link: rating again → blocked",assertFails(set(ref(anon,"ratings/s1"),{stars:1,exec:"govind"})));
await t("not signed in: config → blocked",assertFails(get(ref(env.unauthenticatedContext().database(),"config"))));
await t("pending user: team list → blocked",assertFails(get(ref(pend,"config"))));
await t("pending user: staff live location → blocked",assertFails(get(ref(pend,"live/govind"))));
await t("team: settings of the app",assertSucceeds(get(ref(kul,"config"))));
await t("team: own live",assertSucceeds(get(ref(kul,"live/kuldeep"))));
await t("team: other person's live → blocked",assertFails(get(ref(kul,"live/govind"))));
await t("team: live dot of the visit it heads to",assertSucceeds(set(ref(kul,"pub/s1/lv"),{lat:28.5,lng:77.2,at:1,date:D})));
await t("team: live dot of an unknown visit → blocked",assertFails(set(ref(kul,"pub/nope/lv"),{lat:28.5,lng:77.2,at:1,date:D})));
await t("owner: settings and all live",assertSucceeds(Promise.all([get(ref(owner,"config")),get(ref(owner,"live"))])));
await t("team: cannot change settings",assertFails(update(ref(kul,"config/app/phones"),{govind:"1"})));
await t("customer link: routes → blocked",assertFails(get(ref(anon,"routes"))));
await t("customer link: money → blocked",assertFails(get(ref(anon,"lkt/mj/kuldeep"))));
await env.cleanup();console.log(`\n${n-bad}/${n} rule checks passed`);process.exit(bad?1:0);
