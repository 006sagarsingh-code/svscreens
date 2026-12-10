# Slab rule check against Sagar's 10 confirmed sizes (Lekha owner, team, and field-app calculator)
import subprocess,sys,os,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for f in ("web/lekha/index.html","web/lekha/team.html"):
    r=subprocess.run(["node",os.path.join(R,"tests/js/slab.js"),os.path.join(R,f)],capture_output=True,text=True);print(r.stdout)
    if r.returncode:sys.exit("SLAB FAIL "+f)
h=open(os.path.join(R,"web/index.html"),encoding="utf-8").read()
fn=re.search(r"function chargeableSqft\(w,h,u\)\{.*?\n.*?\}\n",h,re.S).group(0)
js=fn+"const T=[[91.4,213.4,21],[90,210,21],[92,215,21],[100,200,24.5],[76,198,16.25],[120,240,32],[61,122,8],[150,225,37.5],[183,213,42],[45,60,3]];for(const [w,hh,e] of T){const a=chargeableSqft(w,hh,'cm');if(a!==e){console.log('XX',w,hh,a,e);process.exit(1)}}console.log('field ok')"
r=subprocess.run(["node","-e",js],capture_output=True,text=True);print(r.stdout)
if r.returncode:sys.exit("SLAB FAIL field app")
print("SLAB OK");print("ERRORS: []")
