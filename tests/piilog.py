"""Repo is public, so GitHub Action logs are public too.
Checks (no browser): 1) every console.* call in the scripts our workflows run never logs customer
fields (name / mobile / phone / address / email / customer); 2) server_sync masks phone numbers
and e-mails inside page-error text before printing it."""
import re, json, pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
wf = "".join(p.read_text() for p in (ROOT / ".github/workflows").glob("*.yml"))
scripts = sorted(set(re.findall(r"node (tools/[\w.-]+\.js)", wf)))
BAD = re.compile(r"\b(name|nm|mobile|mob|phone|ph|addr|address|cust|customer|email|mail\.from)\b", re.I)
leaks = []
for s in scripts:
    src = (ROOT / s).read_text()
    for m in re.finditer(r"console\.(?:log|error|warn)\(", src):
        i, depth = m.end(), 1
        while depth and i < len(src):
            depth += {"(": 1, ")": -1}.get(src[i], 0); i += 1
        args = src[m.end():i - 1]
        code = re.sub(r"\"[^\"]*\"|'[^']*'|`[^`$]*`", "''", args)  # ignore fixed text, keep variables
        if BAD.search(code): leaks.append(f"{s}: {args[:80]}")
print("SCRIPTS:", len(scripts), "|", " ".join(scripts))
print("LEAKS:", leaks)
src = (ROOT / "tools/server_sync.js").read_text()
fn = re.search(r"const noPii=(t=>.*?);pg\.on", src).group(1)
sample = "TypeError: x at 9876543210 / +91 98765-43210 for abc.d@gmail.com (line 1234)"
out = subprocess.run(["node", "-e", f"const f={fn};console.log(f({json.dumps(sample)}))"], capture_output=True, text=True).stdout.strip()
print("MASKED:", out)
ok = (len(scripts) >= 4 and not leaks and "9876" not in out and "gmail" not in out and "line 1234" in out)
print("PIILOG OK" if ok else "PIILOG FAIL")
