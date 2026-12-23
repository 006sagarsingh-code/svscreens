"""server_sync "2-day plan:" line: for every Lekha order due in 2 days that is not on a route,
it prints only a reason code (no names / phones). Runs the real evaluate() body from
tools/server_sync.js in node with mocked app globals (no browser)."""
import re, json, pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / "tools/server_sync.js").read_text()
fn = re.search(r"const n=await pg\.evaluate\((async\(\)=>\{.*?\})\);console\.log\(\"2-day plan:\"", src, re.S).group(1)
mock = r"""
const TODAY="2026-12-23";const addDays=(d,n)=>{const x=new Date(d+"T00:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
let SYNCED=0;async function lkSync(){SYNCED++}
const instTeams=()=>[{slug:"rohit"}];const facQueue=()=>[1,2];
const LKJ_CACHE={teams:[{name:"T1"}],jobs:{
 a:{dueDate:"2026-12-24"}, b:{dueDate:"2026-12-24",teamDate:"2026-12-30"}, c:{dueDate:"2026-12-25",team:5},
 d:{dueDate:"2026-12-24"}, f:{dueDate:"2026-12-24"}}};
const PRIV={jobs:{
 1:{lkId:"a",due:"2026-12-24",stopId:"s1",team:"rohit",name:"Ramesh Kumar",mob:"9876543210"},
 2:{lkId:"b",due:"2026-12-24",name:"Sita",mob:"9876500000"},
 3:{lkId:"c",due:"2026-12-25",name:"Gita"},
 4:{lkId:"d",due:"2026-12-24",name:"Mohan"},
 5:{lkId:"e",due:"2026-12-24",name:"Hari"},
 6:{lkId:"f",due:"2026-12-24",status:"installed",name:"Old"},
 7:{lkId:"g",due:"2027-01-10",name:"Later"}}};
"""
js = mock + f"(async()=>{{const r=await ({fn})();console.log(JSON.stringify(r),'SYNCED',SYNCED)}})()"
out = subprocess.run(["node", "-e", js], capture_output=True, text=True)
print("OUT:", out.stdout.strip(), out.stderr.strip()[:300])
r = json.loads(out.stdout.split(" SYNCED")[0]) if out.stdout else {}
ok = (r.get("due2") == 5 and r.get("scheduled") == 1 and r.get("factoryQueue") == 2
      and r.get("why") == {"teamDateLater": 1, "lekhaTeamMissing": 1, "scheduleFailed": 1, "notInLekha": 1}
      and not re.search(r"Ramesh|Sita|Gita|Mohan|Hari|98765", out.stdout) and "SYNCED 1" in out.stdout)
print("PLANWHY OK" if ok else "PLANWHY FAIL")
