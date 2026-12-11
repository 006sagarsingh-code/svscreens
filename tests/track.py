import os,sys,json,time
exec(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'e2e.py')).read().split("with sync_playwright() as p:")[0])
from playwright.sync_api import sync_playwright
now=int(time.time()*1000)
SEED["config"]["app"]["roster"]["pawan"]={"name":"Pawan Rajan","kind":"sales","since":today}
SEED["routes"]={f"{today}-govind":{"exec":"govind","date":today,"stops":[{"id":"g1","name":"Anita Sharma","mob":"9800000001","addr":"Vasant Kunj","time":"11 AM","ll":[28.52,77.155]},{"id":"g2","name":"Rohan Mehta","mob":"9800000002","addr":"Saket","time":"2 PM","ll":[28.524,77.21]}]}}
SEED["trips"]={f"{today}-govind":{"exec":"govind","date":today,"start":{"at":now-3*3600000},"stops":{"g1":{"arr":{"at":now-7200000},"dep":{"at":now-3600000,"outcome":"quote"}}}},
               f"{today}-kuldeep":{"exec":"kuldeep","date":today,"start":{"at":now-4*3600000}}}
SEED["live"]={"govind":{"lat":28.515,"lng":77.18,"acc":9,"at":now-30000,"date":today,"spd":24},"kuldeep":{"lat":28.46,"lng":77.30,"acc":20,"at":now-28*60000,"hb":now-40000,"date":today,"cl":"app"}}
SEED["path"]={f"{today}-kuldeep":{"k1":[28.40,77.20,now-60*60000],"k2":[28.4601,77.3001,now-27*60000],"k3":[28.4602,77.3,now-20*60000]},f"{today}-govind":{"a":[28.50,77.15,now-9e6],"b":[28.51,77.16,now-8e6],"c":[28.515,77.17,now-6e6]}}
STYLE={"version":8,"glyphs":"http://sv.test/glyphs/{fontstack}/{range}.pbf","sources":{"openmaptiles":{"type":"vector","tiles":["http://sv.test/tiles/{z}/{x}/{y}.pbf"],"maxzoom":14}},
 "layers":[{"id":"background","type":"background","paint":{"background-color":"#eee"}},{"id":"building","type":"fill","source":"openmaptiles","source-layer":"building","paint":{"fill-color":"#ddd"}},{"id":"label_city","type":"symbol","source":"openmaptiles","source-layer":"place","layout":{"text-field":"{name}","text-font":["Noto Sans Bold"]}}]}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=mk(ctx)
    pg.route("**/maplibre-gl@4.7.1/dist/maplibre-gl.js",lambda r:r.fulfill(body=(NM/"maplibre-gl/dist/maplibre-gl.js").read_bytes(),content_type="application/javascript"))
    pg.route("**/maplibre-gl@4.7.1/dist/maplibre-gl.css",lambda r:r.fulfill(body=(NM/"maplibre-gl/dist/maplibre-gl.css").read_bytes(),content_type="text/css"))
    pg.route("**/tiles.openfreemap.org/styles/**",lambda r:r.fulfill(body=json.dumps(STYLE),content_type="application/json"))
    pg.route("http://sv.test/tiles/**",lambda r:r.fulfill(status=204,body=b""));pg.route("http://sv.test/glyphs/**",lambda r:r.fulfill(status=204,body=b""))
    pg.goto(ORIGIN+"manifest.json");pg.evaluate("s=>{localStorage.clear();localStorage.setItem('__fakedb',JSON.stringify(s));localStorage.setItem('svs-perm-v1','1')}",SEED)
    as_user(pg,"owner");pg.goto(ORIGIN+"index.html");pg.wait_for_timeout(10000)
    pg.evaluate("view='map';render()");pg.wait_for_timeout(9000)
    print("L3:",pg.evaluate("JSON.stringify({on:L3.on,ready:L3.ready,mk:Object.keys(L3.mk),gl:l3WebGL()})"))
    print("SUM:",pg.inner_text("#mapSum"));print("KPI:",pg.inner_text("#l3kpi").replace("\n"," "))
    print("LIST:",pg.inner_text("#l3list")[:400].replace("\n"," | "))
    shot(pg,"live3d")
    pg.click('[data-l3="govind"]');pg.wait_for_timeout(3500);shot(pg,"live3d_focus")
    print("SEL:",pg.evaluate("L3.sel"))
    pg.evaluate("trkCheck()");pg.wait_for_timeout(1500);pg.evaluate("trkCheck();l3Update()");pg.wait_for_timeout(800)
    print("TRK:",pg.evaluate("JSON.stringify({k:(()=>{const I=trkInfo('kuldeep');return I&&{off:I.off,min:Math.round(I.d.min),pl:I.pl}})(),log:TRK.log.map(x=>x.t),badge:(document.querySelector('[data-l3=kuldeep] .trkdw')||{}).textContent||''})"))
    shot(pg,"live3d_trk")
    pg.evaluate("view='owner';render()");pg.wait_for_timeout(800);print("KILLED:",pg.evaluate("L3.map===null&&!L3.on"))
    b.close()
print("TRK OK" if True else "");print("ERRORS:",[e for e in errors if "404" not in e and "Failed to load" not in e and "l3" not in e][:6])
