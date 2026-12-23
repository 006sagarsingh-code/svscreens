"""Connects the "Ghar" design (web/ghar/) to the field app, Lekha and the team page. Safe to run again; run it LAST in the build.
The classic design stays inside the same files: localStorage svUI = "classic" (or ?ui=classic) brings it back. Design only – no data, no calculation."""
import re, pathlib, hashlib
T = pathlib.Path(__file__).resolve().parent; W = T.parent / "web"; G = W / "ghar"
# who gets the new design without choosing it: "owner" = nobody is switched by surprise, the owner finds a picture card on his classic home; "all" = everyone.
# A choice made on a phone (localStorage svUI, ?ui=ghar / ?ui=classic) always wins.
ROLLOUT = "owner"
def v(*names): return hashlib.sha1(b"".join((G / n).read_bytes() for n in names)).hexdigest()[:8]

EARLY = '''<script id="ghEarly">(function(){try{var h=document.documentElement,q=location.search,L=localStorage,S=sessionStorage;if(/[?&]ui=classic/.test(q))L.setItem("svUI","classic");if(/[?&]ui=ghar/.test(q)){L.setItem("svUI","ghar");S.removeItem("ghX")}
/* the choice is remembered, so it leaves the address: otherwise a reload would undo a later choice */
if(/[?&]ui=/.test(q))try{history.replaceState(null,"",location.pathname+q.replace(/([?&])ui=[a-z]*&?/,"$1").replace(/[?&]$/,"")+location.hash)}catch(e){}
/* a design file that does not arrive (weak network) must never leave a half-drawn page: the classic design, which needs no extra file, opens for the next 10 minutes */
window.ghFail=function(f){if(!h.classList.contains("gh"))return;try{S.setItem("ghX",Date.now());(window.__svErr||[]).push("ghar file: "+f)}catch(e){}location.reload()};
var u=L.getItem("svUI");if(u==="classic"||(u!=="ghar"&&"%ROLL%"!=="all")||/[?&]sync=1/.test(q)||Date.now()-(+S.getItem("ghX")||0)<6e5)return;if(!(window.CSS&&CSS.supports&&CSS.supports("selector(:has(a))")&&CSS.supports("color","color-mix(in srgb,red,blue)")))return;/* an old browser cannot draw this design: classic stays */h.classList.add("gh");try{if(window.top===window&&!S.getItem("ghS"))h.classList.add("gh-sp")}catch(e){}h.dataset.room="%ROOM%";var m=L.getItem("svOS")||"auto",t=new Date(),x=t.getHours()+t.getMinutes()/60;h.dataset.os=h.dataset.theme=m==="auto"?(x>=6.3&&x<18.3?"light":"dark"):m;
/* safety net: if the new design cannot start in 9 seconds, the classic one opens by itself */
setTimeout(function(){if(!h.classList.contains("gh-on")){h.classList.remove("gh");var s=document.getElementById("svlux");if(s)s.media="all";try{typeof render==="function"&&render()}catch(e){}}},9000)}catch(e){}})()</script>
<link id="ghCss" rel="stylesheet" href="%B%ghar/ghar.css?v=%VC%" onerror="window.ghFail&&ghFail('css')"><link rel="stylesheet" href="%B%ghar/skin.css?v=%VS%" onerror="window.ghFail&&ghFail('skin')"><link rel="stylesheet" href="%B%ghar/rang.css?v=%VR%" onerror="window.ghFail&&ghFail('rang')"><link rel="stylesheet" href="%B%ghar/form.css?v=%VF%" onerror="window.ghFail&&ghFail('form')"><style id="ghBoot">html.gh{background:#f3f1ec}html.gh[data-os="dark"]{background:#131210}html.gh:not(.gh-on) body{visibility:hidden}#ghSplash{display:none}html.gh-sp #ghSplash{display:grid;visibility:visible;position:fixed;inset:0;z-index:2147482000;background:#15130f;place-items:center}</style>
'''
OFF = '<script id="ghOff">if(document.documentElement.classList.contains("gh")){var _s=document.getElementById("svlux");if(_s)_s.media="not all"}</script>\n'
def tail(b, js): return "<!--ghar-->" + "".join('<script src="%sghar/%s?v=%s" onerror="window.ghFail&&ghFail(\'%s\')"></script>' % (b, n, v(n), n) for n in ["icons.js", "ghar.js"] + (["kaam.js", "baaki.js"] if js == "lekha.js" else ["team.js"]) + [js, "form.js"] + ([] if js == "field.js" else ["steps.js"])) + "<!--/ghar-->\n"

BRIDGE = (T / "ghar" / "bridge.js").read_text(encoding="utf-8") if (T / "ghar" / "bridge.js").exists() else ""
TBRIDGE = (T / "ghar" / "bridge_team.js").read_text(encoding="utf-8") if (T / "ghar" / "bridge_team.js").exists() else ""

for name, b, room, js, br in [("index.html", "", "ghar", "field.js", ""), ("lekha/index.html", "../", "lekha", "lekha.js", BRIDGE), ("lekha/team.html", "../", "sales", "lekha.js", TBRIDGE)]:
    if not (G / js).exists(): continue
    p = W / name; s = p.read_text(encoding="utf-8")
    s = re.sub(r'<script id="ghEarly">.*?</script>\n', "", s, flags=re.S)
    s = re.sub(r'<link id="ghCss".*?<style id="ghBoot">.*?</style>\n', "", s, flags=re.S)
    s = re.sub(r'<script id="ghOff">.*?</script>\n', "", s, flags=re.S)
    s = re.sub(r'<!--ghar-->.*?<!--/ghar-->\n', "", s, flags=re.S)
    s = re.sub(r'<!--ghsp-->.*?<!--/ghsp-->\n', "", s, flags=re.S)
    s = re.sub(r'/\*GHAR-BRIDGE\*/.*?/\*/GHAR-BRIDGE\*/\n', "", s, flags=re.S)
    s = s.replace('<script id="svluxjs">if(!document.documentElement.classList.contains("gh")){', '<script id="svluxjs">').replace('}/*gh-guard*/</script>', '</script>')
    e = EARLY.replace("%ROLL%", ROLLOUT).replace("%ROOM%", room).replace("%B%", b).replace("%VC%", v("ghar.css")).replace("%VS%", v("skin.css")).replace("%VR%", v("rang.css")).replace("%VF%", v("form.css"))
    # theme class first, stylesheet last in <head> so it wins over the classic layers
    i = s.find("</script>", s.find('id="osEarly"')) + len("</script>\n")
    a, link = e.split("<link id=", 1)
    s = s[:i] + a + s[i:]
    i = s.find("</head>"); s = s[:i] + "<link id=" + link + OFF + s[i:]
    j = s.find('<script id="svluxjs">')
    if j > 0:
        k = s.find("</script>", j); body = s[j + len('<script id="svluxjs">'):k]
        s = s[:j] + '<script id="svluxjs">if(!document.documentElement.classList.contains("gh")){' + body + "}/*gh-guard*/" + s[k:]
    if br:
        k = s.find('<script id="svnotify">'); q = s.rfind("})();", 0, k); assert q > 0, "Lekha end not found"
        s = s[:q] + "/*GHAR-BRIDGE*/\n" + br.strip() + "\n/*/GHAR-BRIDGE*/\n" + s[q:]
    i = s.rfind("</body>"); s = s[:i] + tail(b, js) + s[i:] if i > 0 else s + tail(b, js)
    # splash is plain HTML so it shows before any script has loaded: a closed mesh door with the emblem
    sp = '<!--ghsp--><div id="ghSplash" class="no-ic"><i class="m l"></i><i class="m r"></i><div class="c"><img src="%sghar/img/emblem.webp" width="116" height="108" alt="SV Screens"><b>SV SCREENS</b><span>Luxury crafted protection</span></div></div><!--/ghsp-->\n' % b
    m = re.search(r"<body[^>]*>\n?", s); s = s[:m.end()] + sp + s[m.end():]
    p.write_text(s, encoding="utf-8"); print("ghar →", name)

# version stamp: one short code for the whole build, inside the pages and in ver.json (tools/fresh.js compares them)
import json
FRESH = (T / "fresh.js").read_text(encoding="utf-8"); P = [("index.html", ""), ("lekha/index.html", "../"), ("lekha/team.html", "../")]
def bare(n): return re.sub(r'<script id="svFresh">.*?</script>\n', "", (W / n).read_text(encoding="utf-8"), flags=re.S)
h = hashlib.sha1(FRESH.encode())
for n, _ in P: h.update(bare(n).encode())
for f in sorted(G.glob("*.*")): h.update(f.read_bytes())
VER = h.hexdigest()[:10]
for n, b in P:
    s = bare(n); i = s.find("</script>", s.find('<script id="ghEarly">')) + len("</script>\n")
    s = s[:i] + '<script id="svFresh">' + FRESH.replace("%VER%", VER).replace("%B%", b) + "</script>\n" + s[i:]
    (W / n).write_text(s, encoding="utf-8")
(W / "ver.json").write_text(json.dumps({"v": VER}) + "\n", encoding="utf-8"); print("version", VER)
