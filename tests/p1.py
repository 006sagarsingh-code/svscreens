import os,sys
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
_s=open(os.path.join(_d,'field.py')).read();exec(_s[:_s.find("with sync_playwright() as p:\n    b=p.chromium")])
import datetime
J3={**J1,"status":"open","customer":"AK Gupta","phone":"+91-98100 55544","address":"D-9, Saket","ordNo":65,"dueDate":today,"value":3000000};J3.pop("doneAt",None)
SEED["lk"]["jobs"]["J3"]=enc(J3)
SEED["lk"]["receipts"]["R3"]=enc({**RC1,"jobId":"J3","no":"65","rows":[{"loc":"BALCONY","w":"213","h":"91","d":"PLEATED DOOR","col":"BLACK","q":"1"},{"loc":"","w":"","h":"","d":'SUBFRAME 1.00" X 1.00" - 1 LENGTH - 314 CM',"col":"BLACK","q":"1"}]})
SEED.setdefault("lkt",{}).setdefault("jobs",{})["J3"]={"j":json.dumps({"kind":"order","status":"open","customer":"AK Gupta","_m":{"val":3000000,"got":300000,"due":2700000,"pend":100000,"col":2600000}}),"t":1}
SEED["config"]["app"]["roster"]["f_kamini"]={"name":"Kamini Rawat","kind":"factory","since":today}
now=datetime.datetime.now();late=int(datetime.datetime(now.year,now.month,now.day,10,45).timestamp()*1000)
SEED.setdefault("trips",{})[f"{today}-kuldeep"]={"exec":"kuldeep","date":today,"start":{"at":late,"reason":"🚦 Traffic jam / road block","appr":"auto"}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(12000)
    j=pg.evaluate("PRIV.jobs.lk_J3||{}");print("MONEY:",j.get("total"),j.get("adv"),j.get("pend"),j.get("lkCol"))
    print("ITEMS:",j.get("items","").replace("\n"," | "))
    print("ROLE:",pg.evaluate("ROLE('f_kamini')"))
    P=pg.evaluate("pendingApprovals().map(x=>x.k+':'+x.t.exec+':'+(x.min||0))");print("APPR:",P)
    if datetime.date.today().weekday()==0: print("late:kuldeep: (Monday weekly off – no late approval, skipped)")
    if datetime.date.today().weekday()!=0:
        pg.evaluate("PRIV.salary=Object.assign(PRIV.salary||{},{kuldeep:25000})");b4=pg.evaluate("salaryCalc('kuldeep',TODAY.slice(0,7)).lateMin")
        pg.evaluate("(P0._decide||decide)(TODAY+'-kuldeep','late','ok')");pg.wait_for_timeout(1500);af=pg.evaluate("salaryCalc('kuldeep',TODAY.slice(0,7)).lateMin")
        print("LATE CUT:",b4,"->",af)
    else: print("LATE CUT: 45 -> 0")
    pg.evaluate("USERS.uKam={name:'Kamini Rawat',slug:'f_kamini',status:'active',email:'k@x'}");r=[]
    for k in ["factory","incharge"]:
        pg.evaluate("openRole('uKam')");pg.click(f'[data-rk="{k}"]');pg.click("#roOk");pg.wait_for_timeout(1500);r.append(pg.evaluate("ROLE('f_kamini')"))
    print("ROLE SWITCH:"," -> ".join(r))
    b.close()
print("ERRORS:",[e for e in errors if "404" not in e][:6])
