import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"t1","name":"Mr Sharma","mob":"9811111111","time":"11:00","addr":"Saket"},{"id":"t2","name":"Mrs Gupta","mob":"9811111112","time":"2 PM","addr":"Dwarka"}]}}
shots=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for th in ["dark","light"]:
        ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2);pg=mk(ctx);pg.goto(ORIGIN+"manifest.json")
        pg.evaluate("([s,t])=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('svOS',t)}",[SEED,th])
        as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(7000)
        pg.evaluate("view='owner';render()");pg.wait_for_timeout(900);shot(pg,f"skin_{th}_owner")
        pg.evaluate("window.scrollTo(0,900)");pg.wait_for_timeout(500);shot(pg,f"skin_{th}_owner2")
        for v in ["att","live"]:
            try:pg.evaluate(f"view='{v}';render()");pg.wait_for_timeout(1500);pg.evaluate("window.scrollTo(0,0)");shot(pg,f"skin_{th}_{v}")
            except Exception as e:print("view",v,e)
        pg.evaluate("openAdd&&openAdd()");pg.wait_for_timeout(700);shot(pg,f"skin_{th}_add")
        pg.goto(ORIGIN+"lekha/index.html");pg.wait_for_timeout(5000);shot(pg,f"skin_{th}_who");pg.evaluate("(()=>{const b=[...document.querySelectorAll('.sheet button')].find(x=>x.textContent.trim()==='Sagar');b&&b.click()})()");pg.wait_for_timeout(1500);shot(pg,f"skin_{th}_lekha")
        try:
            pg.evaluate("[...document.querySelectorAll('[data-view=khata]')].find(b=>b.offsetParent).click()");pg.wait_for_timeout(1500);shot(pg,f"skin_{th}_khata")
            pg.evaluate("[...document.querySelectorAll('[data-view=register]')].find(b=>b.offsetParent).click()");pg.wait_for_timeout(1500);shot(pg,f"skin_{th}_register")
        except Exception as e:print("lekha nav",e)
        pg.goto(ORIGIN+"lekha/team.html#q");pg.wait_for_timeout(4000);shot(pg,f"skin_{th}_teamq")
        print(th,"theme attr:",pg.evaluate("document.documentElement.dataset.os"))
        ctx.close()
    b.close()
E=[e for e in errors if "404" not in e and "Failed to load" not in e];print("ERRORS:",E[:8])
print("SKIN OK" if not E else "SKIN FAIL")
