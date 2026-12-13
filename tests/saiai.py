import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000)
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"g1","name":"Anita Sharma","mob":"9800000001","addr":"B-12, Vasant Kunj, Delhi","time":"11 AM","ll":[28.52,77.155]}]}}
SEED.setdefault("config",{}).setdefault("app",{})["aiUrl"]="https://saathi.test/ai"
seen={}
def worker(route):
    seen["body"]=json.loads(route.request.post_data or "{}");seen["auth"]=route.request.headers.get("authorization","")
    route.fulfill(status=200,content_type="application/json",headers={"access-control-allow-origin":"*"},body=json.dumps({"text":"Govind abhi Anita Sharma ki taraf hai."}))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=mk(ctx);pg.route("https://saathi.test/**",worker)
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(9000)
    pg.evaluate("svAiToggle(true)");pg.wait_for_timeout(400);print("OWNERCARD:",bool(pg.query_selector("#svAiPop [data-sai]")))
    pg.evaluate("CONF.aiUrl=CONF.aiUrl||'https://saathi.test/ai'")
    pg.click("#svAiPop [data-sai]",force=True);pg.wait_for_timeout(500);pg.fill("#saiQ","Govind abhi kahan hai?");pg.click("#saiSend");pg.wait_for_timeout(2500)
    txt=pg.inner_text("#saiMsgs");print("CHAT:",txt.replace("\n"," | "))
    sysp=seen.get("body",{}).get("system","");print("CTX has Anita:", "Anita Sharma" in sysp, "· no mobile:", "9800000001" not in sysp, "· auth:", seen.get("auth","")[:7])
    shot(pg,"saiai")
    b.close()
ok="Anita Sharma ki taraf" in txt and "Anita Sharma" in sysp and "9800000001" not in sysp
print("SAI OK" if ok else "SAI FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
