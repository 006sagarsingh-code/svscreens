"""Puts the LUXE design layer (tools/lux.css + tools/lux.js) into the field app, Lekha and the team page. Safe to run again."""
import re, pathlib
T = pathlib.Path(__file__).resolve().parent; W = T.parent / "web"
css = (T / "lux.css").read_text(encoding="utf-8") + "\n" + (T / "os26.css").read_text(encoding="utf-8")
js = (T / "lux.js").read_text(encoding="utf-8") + "\n" + (T / "os26.js").read_text(encoding="utf-8")
early = '<script id="osEarly">try{document.documentElement.dataset.os=localStorage.getItem("svOS")||"dark"}catch(e){document.documentElement.dataset.os="dark"}</script>\n'

for name in ["index.html", "lekha/index.html", "lekha/team.html"]:
    p = W / name; s = p.read_text(encoding="utf-8")
    s = re.sub(r'<style id="svlux">.*?</style>\n?', "", s, flags=re.S)
    s = re.sub(r'<script id="svluxjs">.*?</script>\n?', "", s, flags=re.S)
    s = re.sub(r'<script id="osEarly">.*?</script>\n?', "", s, flags=re.S)
    i = s.find("<head>") + len("<head>"); s = s[:i] + early + s[i:]
    i = s.find("</head>"); s = s[:i] + '<style id="svlux">' + css + "</style>\n" + s[i:]
    i = s.rfind("</body>"); s = s[:i] + '<script id="svluxjs">' + js + "</script>\n" + s[i:]
    p.write_text(s, encoding="utf-8"); print("luxe →", name)
# the "Ghar" design always goes on last (safe to run again and again)
import subprocess as _sp, sys as _sy, pathlib as _pl; _sp.run([_sy.executable, str(_pl.Path(__file__).resolve().parent / "apply_ghar.py")], check=True)
