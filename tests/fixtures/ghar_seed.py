"""Fictional but realistic data set for SV Screens (no real customer in it). Same shapes as the live Firebase data."""
import sys, json, random, time, datetime as D
R = random.Random(26)
NOW = D.datetime.now().replace(hour=12,minute=20,second=0,microsecond=0)
TODAY = NOW.date()
def ds(d): return d.isoformat()
def enc(d): return {"j": json.dumps(d, ensure_ascii=False), "m": d.get("month"), "t": 1}
def ms(d, h, m=0): return int(D.datetime.combine(d, D.time(h, m)).timestamp()*1000)
def iso(d, h=10, m=0): return D.datetime.combine(d, D.time(h, m)).isoformat()+".000Z"
today = ds(TODAY)
TEAM = [("govind","Govind Choudhary","sales","#0b6b5c"),("f_vicky","Vicky Thakur","sales","#1d4ed8"),("sagar","SAGAR","sales","#7c3aed"),
  ("f_abhishek","Abhishek Yadav","install","#be185d"),("f_rohit","Rohit Baba","install","#0e7490"),("f_manoj","Manoj Kumar","install","#4d7c0f"),("f_siddharth","Siddharth Gupta","install","#b45309"),
  ("f_niraj","Niraj Yadav","install","#475569"),("f_shivansh","Shivansh Rawat","install","#6d28d9"),("f_kamini","Kamini Rawat","factory","#0f766e"),("f_meera","Meera Gaur","factory","#a16207"),("f_abha","Abha Bisht","factory","#9d174d")]
users, roster = {}, {}
for i,(s,n,k,c) in enumerate(TEAM):
    users["u%02d"%i]={"name":n,"mob":"98100%05d"%(1100+i*7),"role":{"install":"install","factory":"factory"}.get(k,"sales"),"status":"active","slug":s,"email":f"{s}@demo.in" if s in("govind","f_abhishek","f_kamini") else f"{s}.a.fairly.long.name{i}86@mail-demo.in"}
    roster[s]={"name":n,"kind":k,"since":"2026-11-01","color":c}
for s in ("f_niraj","f_shivansh"): roster[s]["helper"]=True
roster["f_kamini"]["incharge"]=True; roster["f_kamini"]["shift"]="A"; roster["f_meera"]["shift"]="A"
roster["sagar"]["owner"]=True
SAL={"govind":18000,"f_vicky":17000,"f_abhishek":20000,"f_rohit":19000,"f_manoj":15000,"f_siddharth":15500,"f_niraj":12000,"f_shivansh":12500,"f_kamini":13000,"f_meera":11500,"f_abha":11000}
FN="Arjun Kavita Rohan Neha Vikram Pooja Sandeep Ritu Manish Anjali Harpreet Simran Deepak Shalini Aditya Priyanka Kunal Megha Rajat Swati Tarun Divya Naveen Shweta Gaurav Isha Mohit Preeti Varun Nidhi Ashok Sunita Yash Komal Pankaj Rekha".split()
LN="Malhotra Bansal Mehta Kapoor Sethi Arora Khurana Verma Chawla Gulati Bhatia Saxena Tandon Oberoi Grover Nanda Ahuja Sood Batra Kohli Dhingra Wadhwa Juneja Talwar".split()
AREA=[("Sector 45, Gurugram",28.4445,77.0665),("DLF Phase 3, Gurugram",28.4933,77.0940),("Vasant Kunj, New Delhi",28.5293,77.1540),("Saket, New Delhi",28.5245,77.2066),("Greater Kailash 1, New Delhi",28.5494,77.2378),("Dwarka Sector 12",28.5921,77.0460),("Rohini Sector 9",28.7160,77.1190),("Noida Sector 78",28.5650,77.3860),("Indirapuram, Ghaziabad",28.6410,77.3710),("Faridabad Sector 21",28.4180,77.3000),("Punjabi Bagh, New Delhi",28.6680,77.1330),("Janakpuri, New Delhi",28.6219,77.0878),("Sushant Lok, Gurugram",28.4640,77.0790),("Mayur Vihar Phase 1",28.6040,77.2940),("Greater Noida West",28.6080,77.4370),("Chhatarpur Farms",28.4980,77.1810),("Paschim Vihar",28.6690,77.1010),("Defence Colony",28.5740,77.2330)]
PROD=[("Pleated Mosquito Mesh Door","PPF+ PET MESH 85 GSM  -  JINDAL ALUMINIUM SECTIONS",220),("Pleated Mosquito Mesh Door","POLYESTER FIBRE MESH 65 GSM  -  JINDAL ALUMINIUM SECTIONS",200),("Honeycomb Partition Door","HONEYCOMB FABRIC  -  JINDAL ALUMINIUM SECTIONS",350),("Duet System Door","DUET SYSTEM  -  HONEYCOMB + POLYESTER MESH",475),("Security Mesh Door","SS-304 SECURITY MESH",650),("Crystal Folding Door","CRYSTAL FOLDING  -  CLEAR ACRYLIC",650),("Invisible Grill","INVISIBLE GRILL 2.5 MM",130),("German Pleated Mesh Door","GERMAN PLEATED MESH 95 GSM  -  JINDAL ALUMINIUM SECTIONS",275)]
WT=[24,12,18,16,7,6,6,9]
INST=["Abhishek","Rohit","Bobby","Kuldeep"]
jobs, ents, recs = {}, {}, {}
def E(i,**k):
    k.setdefault("status","active");k.setdefault("paid",0);k.setdefault("createdAt",iso(D.date.fromisoformat(k["date"]),R.randint(9,20),R.randint(0,59)));k["month"]=k["date"][:7];k.setdefault("splits",[]);k.setdefault("byId","me");k.setdefault("partyKey",(k.get("party") or "").lower());ents[i]=enc(k)
def person(): return ("Mr. " if R.random()<.6 else "Mrs. ")+R.choice(FN)+" "+R.choice(LN)
def addr():
    a=R.choice(AREA); return f"{R.choice(['A','B','C','D','E'])}-{R.randint(2,480)}, {R.choice(['Ground Floor','1st Floor','2nd Floor','3rd Floor','Tower '+R.choice('ABCDEFG')])}, {a[0]}", a
start=D.date(2026,11,2); span=(TODAY-start).days
N=118
for n in range(1,N+1):
    od=start+D.timedelta(days=int(span*(n/N)**.92)); 
    prod,band,rate=R.choices(PROD,WT)[0]; src=R.random(); dealer=None; acc="SV Screens (Direct)"; cust=person()
    if src<.24: dealer="AEROVA HOME SYSTEMS";acc="Aerova";cust=f"AEROVA HOME SYSTEMS - ({cust.upper()})"
    elif src<.30: dealer="AEROVA HOME SYSTEMS - PUNJAB";acc="Aerova Punjab";cust=f"AEROVA HOME SYSTEM PUNJAB - ({cust.upper()})"
    elif src<.36: dealer="NEXORA HOME INNOVATIONS";acc="Nexora";cust=f"NEXORA HOME - ({cust.upper()})"
    ad,ar=addr(); ph="98100%05d"%R.randint(10000,99999)
    pcs=R.randint(1,5); rows=[];area=0;amt=0
    for q in range(pcs):
        w=R.choice([76,90,95,120,150,182,210,240]);h=R.choice([120,150,205,210,215,240]);ft=round(max(11,(w/30.48)*(h/30.48))*2)/2;area+=ft;amt+=ft*rate
        rows.append({"d":prod.upper()+("  -  DOUBLE DOOR" if w>=180 else "  -  SINGLE DOOR"),"loc":R.choice(["BALCONY","KITCHEN","MAIN ENTRANCE","LIVING ROOM","BEDROOM"]),"fl":R.choice(["","GROUND FLOOR","1ST FLOOR","2ND FLOOR"]),"col":R.choice(["WHITE / BLACK","BLACK / BLACK","BROWN / GREY"]),"w":str(w),"h":str(h),"q":"1","r":str(rate)})
    amt=int(round(amt/10)*10)*100
    due=od+D.timedelta(days=R.randint(6,11))
    if due.weekday()==0: due+=D.timedelta(days=1)
    st="done" if due<TODAY-D.timedelta(days=1) and R.random()<.955 else "open"
    if n in (17,53): st="cancelled"
    jid=f"J{n:03d}"; sid=f"S{n:03d}"; done=due+D.timedelta(days=R.choice([0,0,0,1])) if st=="done" else None
    if done and done>=TODAY: done=TODAY-D.timedelta(days=1)
    mats=[{"n":m,"ok":st=="done" or R.random()<.62} for m in R.sample(["Subframe","Silicone","Double tape","Tilt & turn lock","Baker rod","Handle / lock"],R.randint(1,4))]
    j={"kind":"order","status":st,"customer":cust,"phone":f"+91-{ph[:5]} {ph[5:]}","address":ad,"product":prod,"details":band.title(),"dueDate":ds(due),"dueTime":R.choice(["10:00","12:00","14:00","16:00"]),"orderDate":ds(od),"createdAt":iso(od,11),"source":"Dealer" if dealer else "Direct","dealer":dealer or "","account":acc,"ordNo":n,"ordFy":"2026-27","value":amt,"saleId":sid,"materials":mats,"xtra":True,"items":[{"area":round(area/pcs,2),"qty":1} for _ in range(pcs)],"rcQuoteId":f"RQ{n:03d}","quoteNo":f"SVS/26-27/{1500+n}"}
    if done: j["doneAt"]=ds(done); j["installers"]=[R.choice(INST)]; j["wc"]={"no":f"WC-{n}","sent":R.random()<.7}
    if st=="cancelled": j["cancelReason"]="Customer ne plan badal diya"
    if st=="open" and due<=TODAY+D.timedelta(days=3): j["_tm"]=1
    jobs[jid]=enc(j)
    if st!="cancelled":
        E(sid,type="sale",amount=amt,paid=0,party=dealer or cust,account=acc,site=cust,date=ds(done or due),bookDate=ds(od),category=prod,jobId=jid,pending=st!="done",fromJob=True,gst=0,mode="",holder="",note="")
        adv=int(round(amt*R.choice([.2,.3,.4,.5])/50000))*50000 if not dealer or R.random()<.35 else 0
        if adv: E("adv_"+jid,type="receipt",kind="advance",orderAdv=True,amount=adv,mode=R.choice(["UPI","Cash","AU Bank"]),holder=R.choice(["Sagar","Sagar","Vikas"]),party=dealer or cust,account=acc,site=cust,date=ds(od),jobId=jid,note="Order advance")
        if st=="done" and amt>adv and R.random()<.80:
            rest=amt-adv; 
            if R.random()<.12: rest=int(rest*.6/10000)*10000
            pd=min(done+D.timedelta(days=R.choice([0,0,1,3,5])),TODAY)
            if rest>0: E(f"P{n:03d}",type="receipt",kind="payment",amount=rest,mode=R.choice(["UPI","UPI","Cash","AU Bank","Federal Bank"]),holder=R.choice(["Sagar","Sagar","Vikas"]),party=dealer or cust,account=acc,site=cust,date=ds(pd),jobId=jid,note="")
    grand=amt/100
    recs[f"RQ{n:03d}"]=enc({"type":"quote","no":str(1500+n),"fy":"26-27","fyL":"2026-27","date":ds(od-D.timedelta(days=2)),"customer":cust,"phone":ph,"addr":ad,"band":band,"rows":rows,"jobId":jid,"convertedJobId":jid,"totals":{"area":area,"grand":amt},"updatedAt":iso(od),"status":"converted","convertedAt":iso(od),"visit":R.choice(["","","499"]),"exec":R.choice(["Govind Choudhary","Govind Choudhary","Vikas Kumar"])})
    recs[f"RO{n:03d}"]=enc({"type":"order","os":1,"no":str(n),"fyL":"2026-27","date":ds(od),"customer":cust,"phone":ph,"addr":ad,"band":band,"rows":rows,"jobId":jid,"totals":{"area":area,"grand":amt},"updatedAt":iso(od,12)})
# open quotations (pipeline)
for q in range(26):
    d=TODAY-D.timedelta(days=R.randint(0,24)); prod,band,rate=R.choices(PROD,WT)[0]; ad,_=addr(); w,h=R.choice([90,120,180]),R.choice([205,215]); ft=round((w/30.48)*(h/30.48)*2)/2
    recs[f"QO{q:02d}"]=enc({"type":"quote","no":str(1640+q),"fy":"26-27","fyL":"2026-27","date":ds(d),"customer":person(),"phone":"98100%05d"%R.randint(10000,99999),"addr":ad,"band":band,"rows":[{"d":prod.upper(),"loc":"BALCONY","col":"WHITE / BLACK","w":str(w),"h":str(h),"q":"1","r":str(rate)}],"totals":{"area":ft,"grand":int(ft*rate)*100},"updatedAt":iso(d,16),"exec":"Govind Choudhary","fu":[],"fuNext":ds(TODAY+D.timedelta(days=R.randint(-2,4)))})
# expenses / purchases / payments / transfers
EX=[("Petrol","Bike petrol",300,900),("Porter","Porter bike",250,900),("Porter","Porter tata ace",900,2400),("Rickshaw kiraya","E-rickshaw",80,300),("Silicone","Silicone tube",300,1200),("Tools","Drill bit",200,1800),("Chai-pani / khana","Khana",200,800),("Ads / marketing","Meta ads",1500,4000),("Labour / karigar","Helper dihadi",700,1400),("Screw / rivet / fastener","Rivet",150,700),("Phone / internet","Recharge",299,799),("Ghar / personal (nikasi)","",1000,6000)]
k=0
for d in range(span+1):
    day=start+D.timedelta(days=d)
    for _ in range(R.randint(1,3)):
        c,dt,a,b=R.choice(EX);k+=1;E(f"X{k:03d}",type="expense",category=c,detail=dt,amount=R.randint(a//10,b//10)*1000,mode=R.choice(["Cash","Cash","UPI"]),holder=R.choice(["Sagar","Vikas","Sagar"]),date=ds(day),drawing=c.startswith("Ghar"),note="",party="",payee="",account="General / Office")
SUP=[("SHREE ALUMINIUM TRADERS","Aluminium profile",48000,120000),("GREEN FIBRE MESH","PPF+ / PET mesh",22000,64000),("ROYAL POWDER COATERS","Powder coating",9000,26000),("CAPITAL HARDWARE","Components / hardware",6000,22000),("HONEY FAB INDIA","Honeycomb fabric",18000,52000)]
for n in range(19):
    s,c,a,b=R.choice(SUP);d=start+D.timedelta(days=int(span*n/19));am=R.randint(a//100,b//100)*10000;pdv=am if R.random()<.45 else int(am*R.choice([0,.3,.5])/100000)*100000
    E(f"M{n:02d}",type="purchase",party=s,category=c,amount=am,paid=pdv,mode=R.choice(["AU Bank","UPI","Cash"]),holder="Sagar",date=ds(d),qty=f"{R.randint(2,40)} pcs",note="",account="General / Office")
for n in range(7):
    s=R.choice(SUP);d=start+D.timedelta(days=R.randint(8,span));E(f"SP{n}",type="payment",party=s[0],amount=R.randint(80,300)*10000,mode="AU Bank",holder="Sagar",date=ds(d),note="",account="")
for n,(fh,th,am,back) in enumerate([("Sagar","Kuldeep",1200000,6),("Sagar","Rohit",900000,3),("Sagar","Abhishek",1500000,2),("Kuldeep","Sagar",700000,1),("Rohit","Vikas",350000,1),("Vikas","Sagar",2000000,4)]):
    E(f"T{n}",type="transfer",amount=am,fromH=fh,toH=th,**{"from":"Cash"},to="Cash",mode="",date=ds(TODAY-D.timedelta(days=back)),note="",party="",give=fh=="Sagar",jama=th!="Kuldeep" and fh!="Sagar")
E("VP1",type="expense",category="Petrol",detail="Bike petrol",amount=45000,mode="Cash",holder="Sagar",date=today,voice=True,status="pending",note="",party="",account="General / Office")
# complaints
for n in range(5):
    ad,_=addr();d=TODAY+D.timedelta(days=n-2);jobs[f"C{n}"]=enc({"kind":"complaint","status":"open" if n>1 else "done","customer":person(),"phone":"+91-98100 %05d"%R.randint(10000,99999),"address":ad,"issue":R.choice(["Track / roller","Mesh fati / dheeli","Alignment / gap"]),"dueDate":ds(d),"doneAt":ds(d) if n<2 else None,"dueTime":"14:00","createdAt":iso(d-D.timedelta(days=2)),"product":"Pleated Mosquito Mesh Door","account":"SV Screens (Direct)"})
visits={}
# ---- field app -----
routes,trips,live,path={}, {}, {}, {}
def stop(i,date,src=None,name=None,mob=None,ad=None,ar=None,tmx=None,prod=None,work=None):
    a=ar or R.choice(AREA)
    return {"id":f"{date}_{i}","name":name or person(),"mob":mob or "98100%05d"%R.randint(10000,99999),"tel":"+919810012345","addr":ad or f"{R.choice('ABCD')}-{R.randint(4,300)}, {a[0]}","ll":[round(a[1]+R.uniform(-.006,.006),5),round(a[2]+R.uniform(-.006,.006),5)],"time":tmx or R.choice(["10 AM – 11 AM","12 PM – 1 PM","2 PM – 3 PM","4 PM – 5 PM","5 PM – 6 PM"]),"product":prod or R.choice(PROD)[0],"work":work or "Site inspection + measurement + samples","charge":249,**({"src":src} if src else {})}
hour=NOW.hour+NOW.minute/60
opn=[(k,json.loads(v["j"])) for k,v in jobs.items() if json.loads(v["j"])["status"]=="open" and k[0]=="J"]
for back in range(20,-3,-1):
    d=TODAY-D.timedelta(days=back)
    for slug,nm,kind,c in TEAM:
        if kind=="factory" and back<0: continue
        if d.weekday()==0 and kind!="sales" and d!=TODAY: continue  # Monday off – but never on the test's own day, else the suite fails every Monday
        key=f"{ds(d)}-{slug}"; n={"sales":R.randint(4,7),"install":R.randint(1,3),"factory":0}[kind]
        if slug in("sagar",): n=1 if back<=0 else 0
        if roster[slug].get("helper"): n=0
        st=[]
        for i in range(n):
            if kind=="install" and back<=0 and opn:
                k,j=opn.pop(0) if back==0 else opn.pop(0); 
                st.append(stop(i,ds(d),src="job:lk_"+k,name=j["customer"],mob=j["phone"][-11:].replace(" ",""),ad=j["address"],prod=j["product"],work=j["product"]+" – installation",tmx=["10:30 AM","2:00 PM","5:00 PM"][i%3])); j2=json.loads(jobs[k]["j"]); j2["dueDate"]=ds(d) ; jobs[k]=enc(j2)
            else: st.append(stop(i,ds(d),prod=None,work=None if kind=="sales" else "Installation"))
        r={"exec":slug,"date":ds(d),"start":"10:00","stops":st}
        if kind=="install" and slug=="f_abhishek": r["crew"]=["f_niraj"]
        if kind=="install" and slug=="f_rohit": r["crew"]=["f_shivansh"]
        if st or kind=="factory": routes[key]=r
        if back<0 or slug=="sagar": continue
        if R.random()<.05 and back>0: continue
        sin=(9,24+R.randint(0,20)) if roster[slug].get("shift")=="A" else (9 if R.random()<.5 else 10,R.randint(48,59) if False else R.randint(0,28))
        if sin[0]==9 and roster[slug].get("shift")!="A": sin=(9,R.randint(50,59))
        fg=[28.4970+R.uniform(-.0002,.0002),77.1369+R.uniform(-.0002,.0002)]
        t={"exec":slug,"date":ds(d),"start":{"at":ms(d,*sin),"appr":"auto","gps":fg+[6.0],"geo":{"d":R.randint(8,40),"site":"","why":""}},"stops":{}}
        cur=sin[0]+sin[1]/60+.6; lim=hour if back==0 else 24
        for i,s in enumerate(st):
            dur=.75 if kind=="sales" else 2.4
            if cur>lim: break
            a=cur; b=cur+dur; x={"arr":{"at":ms(d,int(a),int(a%1*60)),"gps":s["ll"]+[8.0]}}
            if b<=lim:
                o=R.choices(["order","quote","later","no"],[.24,.36,.26,.14])[0] if kind=="sales" else R.choices(["idone","ipend"],[.93,.07])[0]
                x["dep"]={"at":ms(d,int(b),int(b%1*60)),"outcome":o,"gps":s["ll"]+[8.0],"mapsKm":round(R.uniform(4,19),1),"mapsMin":R.randint(18,55)}
                if o=="order": x["dep"].update(amt=R.randint(9,62)*1000,adv=R.choice([3000,5000,10000]))
                if kind=="sales" and o!="order": x["dep"]["vc"]=249
                if o=="idone" and R.random()<.5: x["dep"]["col"]=R.randint(4,18)*1000
            t["stops"][s["id"]]=x; cur=b+R.uniform(.35,.8)
        fin=(18,R.randint(30,50)) if roster[slug].get("shift")=="A" else (19 if R.random()<.7 else 20,R.randint(0,40))
        if back>0 or hour>fin[0]+fin[1]/60: t["finish"]={"at":ms(d,*fin),"appr":"auto","gps":fg+[5.0],"geo":{"d":R.randint(8,40),"site":"","why":""}}
        trips[key]=t
        if back==0:
            p=st[min(len(t["stops"]),len(st)-1)]["ll"] if st else fg
            age=R.choice([1,2,3,1,14,55]); live[slug]={"lat":p[0]+.004,"lng":p[1]-.003,"acc":9,"spd":R.choice([0,0,24,31]),"at":int(time.time()*1000)-age*60000,"hb":int(time.time()*1000)-age*60000,"date":ds(d),"cl":"app","batt":R.randint(24,92)}
leads={}
STS=["new"]*8+["assigned"]*3+["call"]*4+["visit"]*6+["quote"]*8+["won"]*7+["lost"]*6
for n in range(64):
    cr=NOW-D.timedelta(hours=R.uniform(.2,30*24)*(.02 if n<9 else 1)); s="new" if n<7 else R.choice(STS); a=R.choice(AREA)
    l={"name":person(),"mob":"98100%05d"%R.randint(10000,99999),"addr":f"{R.choice('ABCD')}-{R.randint(4,300)}, {a[0]}","ll":[a[1],a[2]],"product":R.choice(PROD)[0],"status":s,"src":R.choice(["WhatsApp 76786","Meta ad","Instagram","Reference"]),"created":int(cr.timestamp()*1000),"updated":int(cr.timestamp()*1000)+3600000,"note":R.choice(["Balcony 10x8, black frame","2 windows + 1 door","Ghar me kaam chal raha hai","Price pooch rahe the",""])}
    if s in("new","assigned","visit","call") : l["follow"]=ds(TODAY+D.timedelta(days=R.randint(-1,2))); l["visitDate"]=ds(TODAY+D.timedelta(days=R.randint(0,2))) if s!="new" or n%2 else None
    if s=="lost": l["lostWhy"]=l["lostCat"]=R.choice(["Rate zyada","Competitor","Jawab nahi","Interest nahi"])
    leads[f"L{n:02d}"]=l
# what real data also has: a visit put straight on a route from WhatsApp – the lead behind it has only a note, no name, no number (all fictional)
for _i,(_m,_a,_p) in enumerate([("9810099911","Nawada, Delhi – full address + pin awaited (new flat, keys in few days)","Pleated Mesh – 1 balcony 18×6 ft (108 sq ft); call before arriving"),("9810099922","Tower 5, Flat 1201, Hero Heights, Sector 104, Dwarka Expressway, Gurugram, Haryana 122006","5 balconies – Honeycomb, bring all samples")]):
    _k=ds(TODAY-D.timedelta(days=2+_i))+"-govind"; _s=stop(90+_i,_k[:10],src="lead:wa"+_m,name=f"Customer {_m[:5]} {_m[5:]} ({_a.split(',')[0]}) – balcony",mob=_m,ad=_a,prod=_p,work="Measurement + samples"); routes[_k]["stops"].append(_s)
    leads["wa"+_m]={"lastNote":"✅ Call pe confirm","updated":int(NOW.timestamp()*1000)-86400000}
leaves={"f_manoj":{"v1":{"slug":"f_manoj","from":ds(TODAY+D.timedelta(days=3)),"to":ds(TODAY+D.timedelta(days=4)),"reason":"Ghar pe function hai","status":"pending","at":int(time.time()*1000)-7200000,"kind":"casual"}}}
COL={};RAT={}
for n in range(14):
    d=NOW-D.timedelta(hours=5+n*17);COL[f"K{n:02d}"]={"by":R.choice(["govind","f_vicky","f_abhishek","f_rohit"]),"cust":person(),"type":R.choice(["Visit charge","Advance","Site payment"]),"mode":R.choice(["Cash","UPI"]),"amt":R.choice([499,5000,8500,12000,21000]),"at":int(d.timestamp()*1000),**({"handed":int(d.timestamp()*1000)+7e6} if n>3 else {})}
for n,(st,c) in enumerate([(5,"Finishing ekdum saaf, team time pe aayi"),(5,"Mesh door bahut smooth chalta hai"),(4,"Kaam accha hai, thoda late aaye"),(5,"Rohit ne ghar saaf karke diya"),(5,"")]):
    RAT[f"r{n}"]={"stars":st,"comment":c,"exec":["f_abhishek","f_rohit","f_manoj","f_rohit","govind"][n],"date":ds(TODAY-D.timedelta(days=n*2)),"name":person(),"at":int(time.time()*1000)-n*17e7}
SEED={"users":users,"config":{"app":{"roster":roster,"phones":{"owner":"7678616311"},"simple":False,"salary":SAL}},
 "routes":routes,"trips":trips,"live":live,"private":{"leads":leads,"salary":dict(SAL),"collections":COL},"ratings":RAT,"leaves":leaves,
 "lk":{"jobs":jobs,"entries":ents,"receipts":recs,"visits":visits,"config":{"security":enc({"h":"TESTPIN"}),"install":enc({"teams":[{"name":n,"members":m,"cap":c} for n,m,c in zip(INST,[["Abhishek","Niraj"],["Rohit","Shivansh"],["Manoj"],["Siddharth"]],[4,3,3,2])],"pts":{"S":1,"M":1,"L":1,"C":1},"lead":7,"off":1}),
   "settings":enc({"startMonth":"2026-11","holders":["Sagar","Vikas"],"accounts":["SV Screens (Direct)","Aerova","Aerova Jhansi","Aerova Punjab","Nexora","Living Wonder"],"banks":{"Sagar":["AU Bank","Federal Bank"],"Vikas":["Kotak","YES Bank"]},"opening":{"Sagar|Cash":2450000,"Sagar|AU Bank":18600000,"Vikas|Cash":1200000,"Vikas|Kotak":6400000,"Sagar|UPI":0},"target":{"2026-12":150000000}}),"receipts":enc({"next":1670})}}}
if __name__=="__main__":
    print({k:len(v) for k,v in SEED["lk"].items()},len(routes),len(trips),len(leads))
    json.dump(SEED,open(sys.argv[1] if len(sys.argv)>1 else "ghar_seed.json","w"),ensure_ascii=False)
