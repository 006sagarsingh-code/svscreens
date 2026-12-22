"""Insert / refresh tools/p0.js in web/index.html as <script id="p0fix"> (last script, so its wrappers sit on top)."""
p='web/index.html';s=open(p).read();js=open('tools/p0.js').read()
assert '</script>' not in js
tag='<script id="p0fix">'
if tag in s:
    i=s.index(tag);j=s.index('</script>',i)+len('</script>');s=s[:i]+tag+js+'</script>'+s[j:]
else:
    k=s.rindex('</body>');s=s[:k]+tag+js+'</script>\n'+s[k:]
open(p,'w').write(s);print("p0 injected",len(js))
# the "Ghar" design always goes on last (safe to run again and again)
import subprocess as _sp, sys as _sy, pathlib as _pl; _sp.run([_sy.executable, str(_pl.Path(__file__).resolve().parent / "apply_ghar.py")], check=True)
