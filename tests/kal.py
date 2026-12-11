import os,sys,json,time,datetime
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
tom=(datetime.datetime.strptime(today,"%Y-%m-%d")+datetime.timedelta(days=1)).strftime("%Y-%m-%d")
SEED["config"]["app"]["roster"]["manoj"]={"name":"Manoj","kind":"install","helper":True,"since":today}
SEED["routes"]={f"{tom}-kuldeep":{"exec":"kuldeep","date":tom,"stops":[{"id":"t1","name":"Mr Sharma","mob":"9800000002","addr":"B-4, Saket, Delhi","time":"11 AM"}]}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844})
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(8000)
    k=pg.inner_text(".kal");print("KAL:",k.replace("\n"," | "))
    pg.click('[data-kcrew="kuldeep"]');pg.wait_for_timeout(400);pg.check('.crewl input[value="manoj"]');pg.click("#crOk");pg.wait_for_timeout(2000)
    c=pg.evaluate("JSON.stringify(crewOf('kuldeep',addDays(TODAY,1)))");print("CREW:",c)
    b.close()
ok="Mr Sharma" in k and c=='["manoj"]'
print("KAL OK" if ok else "KAL FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
