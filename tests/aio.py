import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["config"]["app"]["roster"]["manoj"]={"name":"Manoj","kind":"install","helper":True,"since":today}
SEED["config"]["app"]["aiUrl"]="https://ai.test/x"
SEED["routes"]={f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"k1","name":"Nexora Vikaspuri","mob":"9800000009","addr":"Vikaspuri, Delhi","time":"Abhi"}]}}
calls=[]
def worker(route):
    b=json.loads(route.request.post_data or "{}");calls.append(b.get("system","")[:60])
    t={"summary":"Kuldeep akela hai, helper lagao.","tasks":[{"title":"Govind ko yaad dilao","why":"visit pending","action":{"type":"notify","to":"govind","msg":"Agla visit time par karo."}},
       {"title":"Manoj ko Kuldeep ke saath","why":"akela installer","action":{"type":"crew","lead":"kuldeep","crew":["manoj"]}},
       {"title":"Fake","why":"x","action":{"type":"notify","to":"nobody","msg":"x"}},{"title":"Payment call","why":"due","action":{"type":"owner","note":"Mr X se ₹5000 lo"}}]}
    route.fulfill(status=200,content_type="application/json",headers={"access-control-allow-origin":"*"},body=json.dumps({"text":json.dumps(t)}))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=mk(ctx);pg.route("https://ai.test/**",worker)
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(9000)
    print("CARD:",bool(pg.query_selector(".aio")))
    pg.evaluate("aioRun(['install'])");pg.wait_for_timeout(4000)
    n=pg.evaluate("Object.values(AIO.props).filter(p=>p.status==='pending').length");print("PENDING:",n)
    pg.evaluate("render()");pg.wait_for_timeout(800)
    ids=pg.evaluate("Object.entries(AIO.props).filter(([,p])=>p.action.type!=='owner').map(([k])=>k)")
    for i in ids: pg.evaluate("id=>aioExec(id)",i);pg.wait_for_timeout(1500)
    r=pg.evaluate("JSON.stringify({crew:crewOf('kuldeep'),st:Object.values(AIO.props).map(p=>p.action.type+':'+p.status)})");print("AFTER:",r)
    shot(pg,"aio")
    b.close()
d=json.loads(r);ok=n==3 and d["crew"]==["manoj"] and "notify:done" in d["st"] and "crew:done" in d["st"]
print("AIO OK" if ok else "AIO FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
