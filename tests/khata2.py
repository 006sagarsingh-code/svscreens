import os,sys,json
sys.argv=[os.path.join(os.path.dirname(os.path.abspath(__file__)),"aerova3.py")]
_s=open(sys.argv[0]).read();exec(_s[:_s.find("with sync_playwright() as p:\n    b=p.chromium")])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);pg=mk(b.new_context(viewport={"width":390,"height":844}))
    errs=[];pg.on("pageerror",lambda e:errs.append(str(e)+" @@ "+(e.stack or "")[:900]));pg.on("console",lambda m:errs.append("C:"+m.text) if m.type=="error" else None)
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"lekha/");pg.wait_for_timeout(8000)
    for v in ["khata"]:
        pg.evaluate(f"(document.querySelector('[data-view=\"{v}\"]')||{{click(){{}}}}).click()");pg.wait_for_timeout(2000)
    print("ERRS1",errs[:5])
    segs=pg.evaluate("[...document.querySelectorAll('.seg button')].map(b=>b.textContent.trim())");print("SEGS",segs)
    pg.evaluate("[...document.querySelectorAll('.seg button')].find(b=>/client/i.test(b.textContent))?.click()");pg.wait_for_timeout(2000)
    print("ERRS2",errs[:5]);print(pg.inner_text("main")[:500])
    n=pg.locator("[data-clst]").count();print("STMT BTNS",n)
    if n:
        pg.evaluate("document.querySelector('[data-clst]').click()");pg.wait_for_timeout(2500);print("ERRS3",errs[:6]);pass
        btns=pg.evaluate("[...document.querySelectorAll('.sheet button')].map(b=>b.id+':'+b.textContent.trim()).slice(0,12)");print(btns)
        dl=[];pg.on("download",lambda d:dl.append(d.suggested_filename))
        pg.evaluate("(document.getElementById('csPdf')||{click(){}}).click()");pg.wait_for_timeout(6000);print("ERRS4",errs[:6],"DL",dl)
        print(pg.evaluate("(document.getElementById('toast')||{}).textContent||''"))
        print("KHATA2 OK" if not errs and dl and n>=4 else "KHATA2 FAIL")
    b.close()
