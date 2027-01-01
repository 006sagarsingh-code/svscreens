"""Runs every app test and fails if anything breaks. Used by GitHub Actions before each deploy, and by Claude locally.
Usage: python3 tests/run.py [name ...]"""
import subprocess, sys, os, ast, pathlib, time
HERE = pathlib.Path(__file__).resolve().parent
os.environ["TZ"] = "Asia/Kolkata"  # the shop's own clock: a build machine runs on UTC, and test data made there would put every shift five and a half hours off
EXPECT = {  # test file -> strings that must appear in its output
  "e2e5.py": ["saved SVS/26-27/1600", "PDF ok right after save", "RECEIPT PDF saved", "pay after: [('pay', 'approved')", "bankOk: [True]"],
  "e2e6.py": ["AFTER AUTO:", "VOUCHER: [('V-0001'"],
  "field.py": ["govind -> ", "kuldeep -> "],
  "sms.py": ["('added', 'scan', 30000)", "('added', 'rule', 1770)", "('matched', None, 200000)"],
  "smsdup.py": ["SMSDUP OK"],
  "duplead.py": ["DUPLEAD OK"],
  "qsnap.py": ["QSNAP OK"],
  "rulesguard.py": ["RULES OK", "AREAS: [11, 11, 11, 21, 21, 60] | DISC: 0", "VALID30: True"],
  "piilog.py": ["PIILOG OK", "LEAKS: []"],
  "planwhy.py": ["PLANWHY OK"],
  "paydup.py": ["PAYDUP OK", "SERVER AFTER: 1 [(2000, 'pending')] | outbox 0"],
  "mail.py": ["('pending', None, 118000)"],
  "appr.py": ["BANK SMS / E-MAIL SE APNE AAP (2)", "(30000, 'cancelled', 0)"],
  "chain.py": ["FIELD JOBS: {'lk_J3'", "'NEHA GUPTA'] FJ: scheduled kuldeep", "EDIT OPENS: #job=J3", "INSTALLATION HO GAYA (1)", "LEKHA J3: done"],
  "chain2.py": ["LEKHA AFTER ASSIGN: True 0 False Field app se assign", "ROUTE TOM: ['NEHA GUPTA']"],
  "offline.py": ["SCREEN MOVED: True", "phone me safe hai", "SERVER BEFORE: 0", "SERVER AFTER: [('Silicone', 240, 'pending')]", "photos: 1 | OUTBOX: 0"],
  "gps.py": ["NATIVE: [('PUT', 'live/kuldeep.json', True)", "securetoken.googleapis.com/v1/token", "FALLBACK live lat: 28.52"],
  "p1.py": ["MONEY: 30000 3000 1000 26000", "PLEATED DOOR", "SUBFRAME 1.00\" X 1.00\" · 1 LENGTH · 314 CM · BLACK", "Factory Incharge", "late:kuldeep:", "LATE CUT: 45 -> 0", "ROLE SWITCH: Factory Staff -> Factory Incharge"],
  "p2.py": ["EDIT BTNS: 1 CSV: True", "ADJ: 1 AUDIT: 1", "Owner edited your attendance", "LATE AFTER WAIVE: 0", "ROWS AFTER DELETE: 0", "ROWS AFTER UNDO: 1", "MY SAL BTN: True", "Payable till today"],
  "p3.py": ["FQ: {'J3': ('AK GUPTA', 2, False)}", "FQ MONEY LEAK: False", "QUEUE: 1", "FAC HINT: [True, True, True, True]", "SHORT: ['short'] OWNER NOTIF: ['🔴 Material short", "OWNER ALERT: True", "AFTER ORDERED: ['ordered']"],
  "vh.py": ["FOCUS: ", "SKIPS: {'"],
  "porter.py": ["DL-03-SGA-1728", "Team on the way to your site", "₹12,500", "ROAD: 5 PILL: 7 mins", "98xxxxx877"],
  "dispatch.py": ["Near GGN>pawan", "Near VK>govind", "CALLBTNS: 9", "Reschedule: ", "L1: resched", "MOVED: ['20", "POOL: ['Near VK']"],
  "live3d.py": ["\"on\":true,\"ready\":true", "1 live right now", "Moving 1", "To Rohan Mehta", "On duty", "SEL: govind", "KILLED: True"],
  "brief.py": ["GPS me gadbad", "3.3 km door", "No Call", "\"ord\": 1", "CRON2: []", "Aaj ka brief"],
  "twoday.py": ["('FAR FIVE', (None, None))", "('NEAR ONE', ('kuldeep', '", "('NEAR TWO', ('kuldeep', '", "-kuldeep'", "NEAR ONE,NEAR TWO | LATER: 1", "(3) | Sirf wahi orders jinki installation agle 2 din me hai"],
  "super6.py": ["Abhi kya ho raha hai", "Govind nikla · Anita Sharma · ✅ Order · ₹5,000 liya", "C360: 🔍 Customer 360 | Anita Sharma", "Ye number pehle se hai", "LOST: lost Rate zyada", "Haarne ke kaaran: Rate zyada 1", "ISTEP: 2 MATNO: 1", "Discount 18%", "PDF BLOCKED: True", "DISC: 1"],
  "qform.py": ["QFORM OK"],
  "luxpdf.py": ["PDF quote grand", "PDF final grand", "PAGES quote 9", "PAGES order 9", "PAGES final 9"],
  "prodsheet.py": ["PROD OK"],
  "prod4.py": ["PROD4 OK"],
  "qform2.py": ["QFORM2 OK"],
  "sched4.py": ["SCHED4 OK"],
  "kaam4.py": ["KAAM4 OK"],
  "aerova3.py": ["AEROVA3 OK"],
  "voice.py": ["VOICE OK"],
  "khata2.py": ["KHATA2 OK"],
  "cfg.py": ["CFG OK", "ROWS: 16 | IDS: CFG-01 CFG-16", "NO WRITE: True | VH BUTTON: True"],
  "p0.py": ["P0 OK"],
  "stmt.py": ["STMT OK"],
  "extra.py": ["EXTRA OK"],
  "skin.py": ["SKIN OK"],
  "slab.py": ["SLAB OK", "field ok"],
  "track.py": ["TRK OK", "PLAN KE BAHAR"],
  "saathi.py": ["SAATHI OK"],
  "saiai.py": ["SAI OK"],
  "crew.py": ["CREW OK"],
  "aio.py": ["AIO OK"],
  "outfix.py": ["OUTFIX OK"],
  "safety.py": ["SAFETY OK"],
  "kal.py": ["KAL OK"],
  "ate.py": ["ATE OK"],
  "aihide.py": ["AIHIDE OK"],
  "ghar.py": ["GHAR OK", "NO WRITE: True", "RATING SAVED: 5 govind", "CLASSIC AND BACK: [False, 1] True"],
  "pub.py": ['"me": {"id": "s1"'],
  "lock.py": ["LOCK OK"],
  "steps.py": ["STEPS OK"],
  "watext.py": ["WATEXT OK"],
  "roll.py": ["ROLL OK"],
  "pinreset.py": ["PINRESET OK"],
  "prodsafe.py": ["PRODSAFE OK"],
  "qfull.py": ["QFULL OK"],
  "paper.py": ["PAPER OK"],
  "sil.py": ["SIL OK"],
  "desk.py": ["DESK OK"],
  "gadbad.py": ["BANNER: True","FAR BLOCK: True | saved: False","PINREQ: 1 True","DEP BLOCK: True","NEAR OK: True","NEWPIN: [28.53, 77.19]","OVF: True | NO 1:30 AM: True","OWNER NOT LATE: True","PINCARD: True | MAT LATE: True True","PIN FIXED: True","PIN HEALED: [28.53, 77.19]","MAT RECEIVED: received","SHIFTED: True | left today: 0"],
  "simple.py": ["INST NO JOBS TAB: True | HISAAB: True | NO JOB LIST: True","INST HOME WITHOUT JOBS: True","OT LIVE: ⏱ Overtime chal raha hai: 37m","SAID OUT: True","SALES JOBS TAB: True | SAID IN5: True","OF BTN: True | none for installer: True","OWNER BANNER: True","OWNER SAVED: True 1 True"],
  "checkio.py": ["LL NUM: [28.721195,77.8485201]","CHECKIN: True","REACHED: True","DONE: True","CHECKOUT: True","OUT SAVED: Jhansi | tag: True","NOTIF READ (old,dupOld,dupNew,new): [1, 1, 0, 0]","OUT BANNER: True","OUT CHECKIN: True auto 🧳 Outstation – Jhansi"],
  "notif.py": [],
  "native.py": [],
}
IGNORE = ("Failed to load resource", "favicon", "vibrate", "net::ERR")
# the same tests once more with every team member in the new design (that is what their phones show; the first run is the classic design, which old phones and the owner's switch still use)
TEAM = ["checkio.py", "gadbad.py", "simple.py", "offline.py", "gps.py", "saathi.py", "paydup.py", "lock.py", "dispatch.py", "super6.py", "p2.py", "p3.py", "twoday.py", "notif.py", "native.py", "p0.py", "e2e5.py"]
def run(full):
    t = time.time(); name, _, how = full.partition("@"); env = {**os.environ, "SV_UI": how} if how else dict(os.environ)
    if how: env["SV_OUT"] = os.path.join(os.environ.get("SV_OUT") or "/tmp/rt_shots", how); os.makedirs(env["SV_OUT"], exist_ok=True)
    if not (HERE / name).exists(): print("❌ " + name + " (no such test)"); return False
    try: p = subprocess.run([sys.executable, str(HERE / name)], cwd=str(HERE), capture_output=True, text=True, timeout=900, env=env); out = p.stdout + p.stderr; bad = []
    except subprocess.TimeoutExpired as e: out = (e.stdout or b"").decode("utf-8", "replace") if isinstance(e.stdout, bytes) else (e.stdout or ""); bad = ["took more than 15 minutes"]
    if "Traceback" in out: bad.append("crash: " + out[out.find("Traceback"):][-600:])
    for s in EXPECT.get(name, []):
        if s not in out: bad.append("missing: " + s)
    for line in out.splitlines():
        if line.startswith("ERRORS:"):
            try: errs = ast.literal_eval(line[7:].strip())
            except Exception: errs = [line]
            errs = [e for e in errs if not any(i in e for i in IGNORE)]
            if errs: bad.append("page errors: " + "; ".join(e[:200] for e in errs[:5]))
    print(f"{'✅' if not bad else '❌'} {full} ({time.time()-t:.0f}s)" + ("".join("\n    " + b for b in bad) if bad else ""), flush=True)
    if bad and os.environ.get("SV_VERBOSE"): print(out[-3000:])
    return not bad
names = sys.argv[1:] or [*EXPECT, *(n + "@team" for n in TEAM)]
# SV_JOBS tests side by side (each one has its own browser and files), the long ones first; a test that fails gets one more try, alone
N = max(1, int(os.environ.get("SV_JOBS") or 1)); LONG = ["ghar.py", "e2e5.py", "e2e5.py@team", "pinreset.py", "p0.py", "p0.py@team", "steps.py", "live3d.py"]; names.sort(key=lambda n: LONG.index(n) if n in LONG else 99)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(N) as ex: ok = dict(zip(names, ex.map(run, names)))
again = [n for n in names if not ok[n]]
if again and len(again) <= 8:
    print("once more, one at a time: " + ", ".join(again), flush=True)
    for n in again: ok[n] = run(n)
bad = [n for n in names if not ok[n]]
print(f"\n{len(ok)-len(bad)}/{len(ok)} passed" + (" · FAILED: " + ", ".join(bad) if bad else "")); sys.exit(1 if bad else 0)
