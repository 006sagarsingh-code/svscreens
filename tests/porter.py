import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000)
SEED["config"]["app"]["roster"]["govind"]={"name":"Govind","kind":"sales","veh":{"no":"DL-03-SGA-1728","type":"2 Wheeler"}}
SEED["config"]["app"].setdefault("phones",{})["govind"]="9876543210"
SEED["pub"]={"s1":{"d":today,"e":"govind","at":now,"me":{"id":"s1","time":"11:00 AM","ll":[28.497,77.155],"name":"Anita","addr":"B-4, Vasant Kunj, New Delhi","mob":"98xxxxx877","ord":1},
  "others":[{"id":"s0","ord":0}],"tr":{"start":1,"finish":0,"stops":{"s0":{"arr":now-3600000,"dep":now-300000},"s1":{"arr":0,"dep":0}}},"pay":{"col":12500}}}
SEED["live"]={"govind":{"lat":28.4942,"lng":77.1432,"acc":12,"at":now,"date":today}}
ROUTE={"routes":[{"distance":2300,"duration":300,"geometry":{"coordinates":[[77.1432,28.4942],[77.147,28.4951],[77.150,28.4962],[77.153,28.4966],[77.155,28.497]]}}]}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg=mk(ctx);pg.route("**/leaflet.min.js",lambda r:r.fulfill(body=(NM/"leaflet/dist/leaflet.js").read_bytes(),content_type="application/javascript"));pg.route("**/leaflet.min.css",lambda r:r.fulfill(body=(NM/"leaflet/dist/leaflet.css").read_bytes() if (NM/"leaflet/dist/leaflet.css").exists() else b"",content_type="text/css"));pg.route("**/tile.openstreetmap.org/**",lambda r:r.fulfill(status=204,body=b""));pg.route("**/router.project-osrm.org/**",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps(ROUTE)))
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s))}",SEED)
    pg.goto(ORIGIN+f"t.html?e=govind&s=s1&d={today}");pg.wait_for_timeout(5000)
    print("T:",pg.inner_text("#box")[:400].replace("\n"," | "))
    print("ROAD:",pg.evaluate("line?line.getLatLngs().length:0"),"PILL:",pg.evaluate("(document.querySelector('.etapill')||{}).textContent||''"))
    print("MAPDBG:",pg.evaluate("JSON.stringify({p:document.querySelectorAll('.leaflet-overlay-pane path').length,b:(document.querySelector('.bike')||{getBoundingClientRect:()=>({})}).getBoundingClientRect(),z:map.getZoom()})"))
    shot(pg,"porter_t");b.close()
print("ERRORS:",[e for e in errors if "404" not in e and "tile" not in e][:6])
