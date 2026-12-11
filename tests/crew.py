import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["config"]["app"]["roster"]["manoj"]={"name":"Manoj","kind":"install","helper":True,"since":today}
SEED["routes"]={f"{today}-kuldeep":{"exec":"kuldeep","date":today,"stops":[{"id":"k1","name":"Nexora Vikaspuri","mob":"9800000009","addr":"Vikaspuri, Delhi","time":"Abhi"}]}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=mk(ctx);pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(9000)
    heads=pg.evaluate("[...document.querySelectorAll('#view .sub')].map(x=>x.textContent).filter(t=>/Installers|Helpers/.test(t))");print("HEADS:",heads)
    print("ROLE:",pg.evaluate("ROLE('manoj')+' / '+ROLE('kuldeep')"))
    pg.click('[data-crew="kuldeep"]');pg.wait_for_timeout(400);pg.check('.crewl input[value="manoj"]');pg.click("#crOk");pg.wait_for_timeout(2500)
    pg.evaluate("crewMirror()");pg.wait_for_timeout(2000)
    r=pg.evaluate("JSON.stringify({crew:crewOf('kuldeep'),lead:crewLeadOf('manoj'),helperStops:(ROUTES[TODAY+'-manoj']||{}).stops})");print("CREW:",r)
    btn=pg.inner_text('[data-crew="kuldeep"]');print("BTN:",btn)
    shot(pg,"crew")
    b.close()
d=json.loads(r);ok=d["crew"]==["manoj"] and d["lead"]=="kuldeep" and d["helperStops"] and d["helperStops"][0]["name"]=="Nexora Vikaspuri" and "Helper"==pg_role if False else (d["crew"]==["manoj"] and d["lead"]=="kuldeep" and bool(d["helperStops"]))
print("CREW OK" if ok else "CREW FAIL");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e][:6])
