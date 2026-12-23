"""On a computer (with a real scroll bar, which the test browser normally hides) no screen of the new design slides sideways."""
import os, sys, json, subprocess, pathlib, datetime
HERE = pathlib.Path(os.path.abspath(sys.argv[0])).parent; os.environ["SV_UI"] = "ghar"; os.environ["SV_LEAFLET"] = "real"
exec(open(HERE / "e2e.py").read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
tmp = OUT / "desk_seed.json"; subprocess.run([sys.executable, str(HERE / "fixtures" / "ghar_seed.py"), str(tmp)], check=True, stdout=subprocess.DEVNULL); D = json.load(open(tmp)); bad = []
SLIDE = "()=>{window.scrollTo(300,0);const x=window.scrollX;window.scrollTo(0,0);return x}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"], ignore_default_args=["--hide-scrollbars"]); n = 0
    for w, h in ((1272, 620), (1536, 730)):
        c = b.new_context(viewport={"width": w, "height": h}, timezone_id="Asia/Kolkata"); c.clock.install(time=datetime.datetime.now().replace(hour=12, minute=20, second=0)); pg = mk(c); pg.goto(ORIGIN + "manifest.json")
        pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1');localStorage.setItem('sv_me',JSON.stringify('Sagar'))}", D); as_user(pg, "owner")
        for page, views, go in (("index.html", ["owner", "leads", "team", "map", "att", "perf", "access", "jobs", "updates", "coll", "quote", "more"], "v=>{view=v;render()}"), ("lekha/index.html", ["home", "kaam", "khata", "register", "report", "team", "manual"], "v=>LKX.setView(v)")):
            pg.goto(ORIGIN + page); pg.wait_for_function("document.documentElement.classList.contains('gh-on')", timeout=45000); pg.wait_for_timeout(3000)
            for v in views:
                pg.evaluate(go, v); x = 0
                for _ in range(8):  # a new screen may need a moment to settle
                    pg.wait_for_timeout(350); x = pg.evaluate(SLIDE)
                    if not x: break
                n += 1
                if x: bad.append(f"{w}px {page} {v}: slides {x} px")
            if page == "index.html" and w == 1272: pg.evaluate("view='owner';render()"); pg.wait_for_timeout(700); shot(pg, "desk_home")
        c.close()
    b.close()
print("SCREENS:", n, bad); print("DESK OK" if not bad else "DESK FAIL"); sys.exit(1 if bad else 0)
