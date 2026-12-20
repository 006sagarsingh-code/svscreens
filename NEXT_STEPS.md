# SV Screens OS – next build (handoff spec)

## Where things live
- Repo: 006sagarsingh-code/svscreens (GitHub Pages: https://006sagarsingh-code.github.io/svscreens/)
- Field app source: built from `/home/claude/svapp` (build.py + extra*.js + v2patch.py) → `web/`
- Lekha Jokha (owner-only): `web/lekha/index.html` = original Lekha artifact HTML (artifact slug 836ff67d-d6e2-45f0-b3f3-efb4e85409d1) + `lkshim.js` (Firestore-style API over RTDB root `lk/`, docs stored as `{j: JSON string, m: month}`), built by `/home/claude/lekha/build_lk.py`.
- RTDB rules: `lk` read/write = owner email 006sagarsingh@gmail.com verified only.
- Data migrated 9 Dec 2026 and verified: 81 jobs, 226 entries, 188 receipts, 11 visits; Home/Khata/Cash-bank/Register/Dashboard match old Lekha 100%.

## To build
1. **Installation team – warranty certificate** (only `source:"Direct"` jobs; never Aerova/Nexora/Living/any dealer).
   - Reuse Lekha's own code exactly (`openWarranty`, `wcPdf`, `wcPage1-3`, WC_PRODUCTS, config/warranty) – do not rewrite the design.
   - Plan: owner-side sync mirrors only needed docs into team-readable root `lkt/` (direct jobs of last 60 days without money ledger, config/warranty, config/rates). Build `lekha/team.html` from the same HTML with a team shim on `lkt/`, expose internal functions via build-time hook (`window.LK={openWarranty,...}`), hide all nav/ledger UI with CSS. Team writes only `lkt/jobs/{id}/wc` (warranty record); owner sync copies back into `lk/jobs/{id}.wc`.
2. **Sales executive – quotation**: from their own route stop/lead, customer name/mobile/address prefilled; enter W×H in inch/feet/mm/cm → CM; Lekha rules (6-inch slab, min 11 sq ft; Security/Crystal/combo min 21 sq ft; installation 500 for 1–2 pcs / 200×pcs for 3+, security/crystal 1000 single / 500×pcs); Save → status "pending approval" → owner approves in owner panel → quotation number assigned at approval (avoid number clashes) → Lekha-format PDF (rcPdf with rcpt/template.pdf).
3. **Team visibility**: team sees only schedule, route, warranty, quotation, amount to collect on site. Everything else owner-only.
4. Test every flow on the real phone before calling it done.

## Built 9 Dec 2026 (session 2)
Source lives in `tools/` now (the old `/home/claude/svapp` + `/home/claude/lekha` build folders were not available):
- `tools/build_team.py` – run after any Lekha change. Refreshes the owner sync block in `web/lekha/index.html` and regenerates `web/lekha/team.html` (same Lekha code, team shim on `lkt/`, owner boot replaced by `tools/team_boot.js`).
- `tools/owner_sync.js` – owner Lekha mirrors direct jobs (no dealer: Aerova/Nexora/Living), item rows of their receipts and warranty settings into `lkt/`; copies installer warranty records `lkt/wc/{job}` back into `lk/jobs/{job}.wc`; shows "N team quotations waiting" → Review opens Lekha's own receipt editor prefilled, number is given on Save (`rcNextNo`), then `lkt/qreq/{uid}/{id}` gets `status:approved, no, fin`.
- `tools/team_boot.js` – team UI: 🛡 Warranty (installers, opens original `openWarranty` → `wcPdf`) and 🧮 Quotations (sales: inch/feet/mm/cm → CM, Lekha `rcCalc`/`rcUnitArea`/`rcInstWorth`, approved → original `rcPdf`).
- `tools/field_team.js` – injected into `web/index.html` as `<script id="teamtools">`: job-detail + home buttons, owner alert, team view guard.
- `firebase/lkt.rules.json` – RTDB rules block for `lkt/` (must be in the live rules).
- Mirror refreshes only while the owner has Lekha open (every change + every 60 s).
- Tested end-to-end in a 390×844 mobile browser with a local Firebase fake (owner mirror → installer certificate PDF → sales quotation → owner approve → sales PDF). Real-phone test with real accounts still to do.

### Changed 9 Dec 2026 night (owner's new flow)
- Sales quotation: number taken at Save from `lkt/qseq` (transaction; owner Lekha keeps `floor` = its own next number, and Lekha's `rcNextNo` also respects `lkt/qseq.next`) → PDF right away. Owner sync imports each team quotation into `lk/receipts/tq_<id>` as a normal quotation (pipeline / follow-up / exec counts).
- "✅ Order final" (exec enters advance / cancelled cheque / install date) → owner's night list "✅ Team approvals" → Lekha's own `openConvert` → job + advance + sale. Converted receipt marks the team record `approved` automatically.
- Visit charge on a team quotation → owner approval → `visitFromQuote`.
- Site kharcha / purchase (`lkt/exp/{uid}/{id}`, photos `lkt/expPhoto/{id}`) from any job screen → owner approval → Lekha's own `openVoucher` prefilled (site tag, payee, category) → voucher V-xxxx; team sees the voucher number.
- `firebase/lkt.rules.json` updated for qseq / exp / expPhoto.
- Payments on site (`lkt/pay/{uid}/{id}`, screenshot `lkt/payPhoto/{id}`): Cash (stays with the team member — on first approval the member is added as a Lekha holder, so Lekha's "paisa kiske paas" shows it) or UPI/Bank → Sagar/Vikas. Owner approval opens Lekha's own "Payment mili" (`billPick`) prefilled. "Not paid" (reason + promise date) goes to Lekha follow-up (`saveFu`) + job history automatically.
- Cash handover (`lkt/csub/{uid}/{id}`) → owner approval → Lekha transfer entry (team member → Sagar/Vikas, Cash). Order-final advance also asks Cash-with-me / UPI·Bank → Sagar/Vikas (`recvH` for `openConvert`).
- 🤖 Vihaan (owner, inside Lekha, free – no outside AI): `vhIssues()` = Lekha's own `healthIssues()` (hisaab) + team cash ageing (team holders' Cash balance), orders (install date passed, material, no advance, no warranty, dues without follow-up), quotations (follow-up due, >30 days), visits without quotation, team approvals pending / kharcha without bill. 100-point score + data-based suggestions (`vhSuggest`). Floating 🤖 button in Lekha, `lekha/#vihaan`, alert card on the field app owner home.
- Note: Lekha's Munshi AI / quotation-reader AI only work inside Claude (artifact runtime `sample`); on the Firebase app `sampleFn` is null.
- Night build (9 Dec): 🏦 bank statement match (CSV/XLSX → `bankOk` on matched UPI/bank receipts; lists Lekha-only and statement-only credits; Vihaan flags team bank payments not matched after 3 days) · 💬 "Save + send receipt" to customer on every team payment (`wa:true`; Vihaan flags missing) · background sync: field app owner loads hidden `lekha/?sync=1` (no PIN/backup/askWho in sync mode, same origin only) every 15 min, stamp `lkt/config/sync` (team page warns if >6 h old) · 📊 daily report (`lekha/#report`, WhatsApp share, owner home card after 9 PM) · 💹 site profit from Lekha's own `marginRows` (+ loss alerts).
- Payment receipt PDF: team "Save + send receipt" builds Lekha's own Order/Advance or Final Payment Receipt (`rcPdf`, order number series, cumulative received) from the mirrored order receipt and shares it with a short message (native Share via @capacitor/share + @capacitor/filesystem in the APK; browser share/download fallback + wa.me text). Owner Lekha downloads also use native share in the APK.
- 📷 Scan & Pay (owner, Lekha `#scan`, floating button, field-app owner card): camera / gallery QR (BarcodeDetector → jsQR fallback) or UPI ID → amount + purpose + Kharcha / Material purchase / Party payment + account → opens UPI app (`upi://pay`, signed QRs untouched) → "Payment ho gaya?" → Lekha's own entry form prefilled (UTR in note/ref) → owner Saves.
- APK must be rebuilt/updated for the two new Capacitor plugins (Actions does it on push; team installs the new APK once).
- Scan & Pay v2: "📌 Aaj ki site" chips (jobs due / installed today) + accounts heads (SP_HEADS = Lekha's own EXP/MAT categories with the books name, e.g. Petrol → Conveyance – Fuel, PVC strips → Purchase – Components, Loan EMI → Loan Repayment). Site + site-able expense → Lekha's own Kharcha voucher tagged to that site; material → Purchase (party, paid, site); EMI / supplier → Party payment. UTR goes into ref/note.
- Bank statement v2: credits AND debits (Debit/Credit or Amount + Dr/Cr), matched per holder+bank against every Lekha cash flow (`cashIO`, incl. transfers, purchases, EMIs), closing-balance check vs `balances()`, statement-only rows get a head from the narration (EMI/NACH → loan payment to the lender, charges → Bank Charges, ATM → Bank→Cash transfer, petrol, bijli, phone, ads, rent, interest…) – "Chadhao" opens Lekha's form prefilled, "⚡ pakke wale" books the sure ones directly (bankOk.auto).
- Team Payment tab: today's scheduled direct sites shown first.
- 🔒 Fingerprint lock (`tools/applock.js`, in the app, Lekha and team page): @aparajita/capacitor-biometric-auth 8.0.2 (native name BiometricAuthNative). Locks on app open and after >60 s in background; device PIN/pattern allowed as fallback; ON by default, toggle in team Profile / owner More. In Lekha a passed fingerprint replaces the 6-digit PIN gate.
- Android back button: App listeners replaced — back closes camera/sheet → job → tab → owner sub-page; on Lekha/team page goes back to the app; on the app home a single press only shows "phir se back dabao", second press within 2.2 s exits.
- Scan & Pay: personal UPI IDs (no merchant code) get a warning (UPI apps often decline outside-app P2P "for security reasons"), "Pay kar diya · record karo" path, UPI ID auto-copied, 📋 copy button.
- 🔔 Notifications (`tools/notify.js`, all pages): `notif/{uid}/{id}` written on events (team → owner: quotation, order final, payment, not paid, kharcha, cash handover; owner → team: approved / rejected / order booked; owner adds a job → team member). In-app banner + 🔔 centre (💬 WhatsApp 1-tap per item); local phone notification while the app runs; tap opens the exact screen (`lekha/#qappr`, `lekha/team.html#pay`, `./#t=jobs` …). Closed-app push: `.github/workflows/push.yml` every 5 min runs `tools/push_sender.js` (needs secret FIREBASE_SA) → FCM to `ptok/{uid}`; client registers only when `web/push-ready.txt` exists (add with google-services.json + @capacitor/push-notifications). 9 PM report notification from the sender.
- 📩 Bank SMS (owner phone, native `shell/native/SmsReaderPlugin.java` + READ_SMS, registered in MainActivity): parsed → matched to Lekha entries (bankOk/bankSms), pending Scan & Pay auto-booked (site voucher / purchase / payment), sure heads auto-booked, rest → `lk/smsfeed` pending + notification; account last-4 → holder|bank map in `settings.smsAcc`; Vihaan check + `lekha/#sms`.
- Rules: `firebase/database.rules.json` now also has notif / ptok / users.indexOn slug — must be published.

## Push + Bank e-mail (9 Dec 2026)
- Firebase rules published (notif, ptok, users.indexOn slug). Android app `in.svscreens.field` registered; `shell/google-services.json` copied into the APK build; `@capacitor/push-notifications` added; `web/push-ready.txt` turns phone push on.
- Bank alert e-mail: `tools/bank_mail.js` (runs in push.yml every 5 min) reads Gmail via IMAP → `lk/bankmail`. Owner Lekha `mailScan` parses with `smsParse`, `smsDup` stops the same payment coming twice (SMS + e-mail).
- Sagar to add GitHub secrets: FIREBASE_SA (service account JSON), GMAIL_USER, GMAIL_APP_PASS (Google App password).

## 10 Dec 2026 – approvals, Vihaan watch, privacy rules
- Every entry final only after owner OK; bank auto entries have OK / Edit / Galat; installs come back as "Installation ho gaya · Complete".
- Lekha orders flow into field app orders automatically (lk_<id>), install complete → Lekha Complete approval (sale booked).
- Vihaan: notifications for new serious issues (deep link lekha/#vihaan=<key>), "Theek karo" opens the exact place, "Skip" saved in settings.vhSkip.
- Rules published: routes/trips/msgs/flags/path/live readable only by owner + active team; customers read pub/<stopId> (own visit only) and live/<exec>.

## 10 Dec 2026 (night) – safety layer
- Nightly encrypted backup (backup.yml, 2:07 AM IST, 90 days) + restore.yml (check / apply, keeps a copy of what it overwrites). Key = derived from FIREBASE_SA; if that key is ever rotated, old backups need the old key.
- Vihaan warns: backup > 50 h old, DB > 600 / 800 MB.
- Photos smaller (960 px, q 0.56).
- tests/ = full app test suite (python3 tests/run.py). build.yml: site deploys only after all tests pass (one retry).
- Pending (paid, tomorrow): repo private (GitHub Pro), Firebase Blaze → photos to Storage, real server-side OTP.

## 10 Dec 2026 – one place for orders
- Lekha = master for every order. Field app orders (private/jobs/lk_<id>) are a live view refreshed every 30 s + only route state (team, date, stopId, installed).
- Field Edit / New order → opens Lekha's own order form (lekha/#job=<id>, lekha/#newjob). Material ticks → Lekha.
- Field assign → writes dueDate, teamDate, team index, history back to the Lekha order.
- Lekha plan (team + date) for today/tomorrow → added to that team's route automatically (no duplicate if the customer's mobile is already on that route).
- Lekha done → field installed; Lekha cancel → field cancelled; field installed → owner "Complete" approval in Lekha.

## 10 Dec 2026 – server sync + offline-safe saving
- server-sync.yml (every 10 min): headless owner app via custom token (from FIREBASE_SA) → field app + hidden Lekha sync run in the cloud. Writes lkt/config/serverSync.
- tools/outbox.js (in field app, Lekha, team page): every write kept in localStorage until Firebase confirms; replayed when online / next open; badge "⏳ N entry phone me safe hai". Not for live/path/ptok/pub. Quotation numbers still need net (transaction).
- Vihaan alert memory moved to lkt/config/vhSeen (so cloud runs don't repeat alerts).

## 10 Dec 2026 – LUXE design (light)
- tools/lux.css + tools/lux.js → applied by tools/apply_lux.py (called from build_team.py) to web/index.html, lekha/index.html, lekha/team.html. Inserted at the FIRST </head> (Lekha has </head> inside JS templates – never use the last one).
- Fonts self-hosted in web/fonts (Cormorant Garamond headings, Manrope text; OFL).
- Customer tracking page t.html restyled directly (gold steps, ETA tiles, happy-code ticket, executive card, rating).
- Motion: tap ripple + haptic, gold shine on headers, cards animate only right after opening a screen.

## 10 Dec 2026 – Upgrade doc Phase 1
- Money: svMoney() in owner_sync = one formula (balance = value − received; collect today = balance − pending team collections). Mirror now has all open orders + _m.pend/_m.col. Field app decodes the mirror (Advance ₹0 bug was a missing decode). Job card: Total · Received · Awaiting owner approval · Collect today; dealer orders show "office call".
- Subframe: svRowText() – rows without W×H print the section as entered (no "X CM").
- Late IN / early OUT: approval cards (owner push via apprNotify), approved = no cut; team can no longer pick "approved by owner".
- Kamini: Factory Incharge (roster flag incharge or name), Factory section on home, factory metrics in Team performance.
- Test: tests/p1.py.
- Phase 2 (part): payroll transparency – owner ✏️ per attendance day (edit IN/OUT, waive late/early, remove day, undo) stored at trips/<key>/adj + private/audit; employee notified on every change/decision; owner mirrors each salary to users/<uid>/sal; team "My salary" (read-only, daily ledger, Raise request → owner notification); Payroll ledger CSV. Test: tests/p2.py.
- Phase 2 (part): Factory Incharge dashboard – owner Lekha mirrors lkt/fq (all open orders, rows text, no money); factory home shows production queue + 6-item checklist (fac/mat), Short → fac/short (pulsing red, owner push, Ordered → Received), ready photo (fac/ready), owner home shortage card, 5 PM readiness alert for tomorrow's installs (owner + incharge). Needs rules: lkt/fq read + fac/* (in firebase/database.rules.json, publish with owner OK). Test: tests/p3.py.

## 10 Dec – Porter-style customer tracking + roles
- t.html: Visit #, Share, status banner, vehicle card (plate + type, from Team access → Role / Vehicle), From→To card, balance at site (owner-only pub/<stop>/pay), real road route + road ETA (free OSRM, throttled 150 m / 2 min), ETA pill on map, map visible above sheet.
- Team access: Role / Vehicle button (Sales, Installation, Factory Staff, Factory Incharge + vehicle number/type).
- pubSync uses update() so owner's pay field survives team writes.
- Pending: per-member mirror mapping (only abhishek/rohit matched) BEFORE publishing tightened rules.
- User's new vision (18:29): role-based main interfaces – sales exec, installer, customer, owner/admin, accounts, schedule/orders/quotations.
- 10 Dec night: AUTO-DISPATCH live – lead form has address, Maps pin, customer date/time; Leads → 🤖 Auto plan (time clash + km + load, owner can change, Approve & send); team call buttons ✅/📅/❌ on visits; owner app/server sync applies: reschedule → lead back to pool with new date, cancel → lost. tools/inject_field.py re-injects field_team.js. Exec start point = office (roster.<slug>.home [lat,lng] if set).
- 10 Dec 21:45: Live 3D command centre (MapLibre+OpenFreeMap positron, own 3D building layer). Morning brief 08:30 IST push, chowkidar alerts (fake GPS, Reached far from site, closed without Reached, no check-in by 10:30, no call by 11, approvals >12h) pushed once/day each, 21:30 IST "kal ke leads" push. server_sync now runs in Asia/Kolkata timezone (was UTC → wrong TODAY after 18:30 IST) and calls dpApply + ownerCron.
- 10 Dec 22:30: Kamini queue = only orders with install date ≤ today+2 (grouped by day, overdue flagged, later count). lkSync auto-schedules every open Lekha order due today..+2 into a route: Lekha team if set, else instPick() (least loaded / nearest install team); never moves an already scheduled job.

## PRIORITY BACKLOG (from ChatGPT "Ultimate Blueprint v1", filtered for our stack: Firebase + GitHub Pages, zero monthly cost, no rewrite)
Do in this order, one per night, each with a test:
1. Customer 360: search by phone → one timeline (lead, visits, quotes, Lekha orders, payments, installs, warranty, complaints). Duplicate-lead warning on same phone.
2. Live activity feed on owner home ("abhi kya ho raha hai": reached / left / payment / order / call outcome), real-time from trips + lkt + leads.
3. Lead pipeline cleanup: statuses New→Assigned→Contacted→Visit→Quote→Won/Lost, fixed lost reasons (Price, Competitor, No response, Not interested, Location, Other) + simple funnel report.
4. Installation status chain: Material ready → Dispatched → On site → Completed (+ Rework); before/after photos on completion; happy-code check.
5. Quotation snapshot: issued quote keeps its rates even if rate master changes; discount above limit needs owner OK.
6. Meta Lead Ads auto-import via GitHub Action polling Graph API (needs Sagar's Meta page token as secret – ask him, never handle it ourselves).
7. Simple stock (mesh rolls, profiles, accessories) + reorder alert – later.
NOT doing: Next.js/Supabase/OpenAI rewrite (throws away working system, monthly cost).
- 10 Dec 23:45: LIVE – activity feed on owner home, Customer 360 (🔍 name/mobile → full timeline), duplicate-lead warning, lost reasons sheet + 30-day funnel on Leads, installer card steps Material→Nikle→Site pe→Complete/Rework (material from factory checklist or ready photo), quotation discount >10% needs owner OK (PDF/WhatsApp/Order final blocked until OK; owner ✓/✕ in team.html quotes). Test super6.py.
## From ChatGPT Blueprint v2 (only useful parts)
- Verify app follows Sagar's rules WITHOUT changing money logic yourself: Delhi NCR visit fee ₹499 adjustable in order, quote valid 30 days, default discount 0, min 11 sq ft for mesh & invisible grill. Report mismatches to Sagar as a question.
- Owner decision checklist (CFG-01..16): rate sheet, warranty per product, GST, min-area rule, visit-fee refund/no-show, team roster/capacity, sales targets, incentives, discount ladder, quote PDF terms, brand/Nexora mapping, Meta, WhatsApp provider, payment gateway, service zones, backup policy → make an owner "Settings checklist" screen showing done/pending.
- Add tests: duplicate lead not created, payment never counted twice, old quotation keeps old rate after rate change.
- 11 Dec 00:30: SIGNATURE PDF (tools/lux_pdf.js, injected by build_team.py into the same script scope as rcPdf; classic template PDF stays as automatic fallback, or d.style="classic"). Quotation = cover + commercial sheet + terms/warranty/payment QR + technical drawing per piece (2/page) + back cover; order/final receipts = sheet + terms + drawings. All numbers from rcCalc/rcAdvPlan (no calc change). Fonts: Inter (rcpt/*.otf) + Cormorant TTF (rcpt/cormorant-700.ttf, converted from woff2; titles only – no ₹ glyph, never use for numbers). Team quote tab: "📘 Quotation kaise banaye" tutorial. Test luxpdf.py.
- 11 Dec 01:05: Product-true drawings – pleated single/double/4-panel (stack side, handle, opening arrows), sleek bottom track, honeycomb horizontal (L→R / R→L / centre, fabric tint), duet dual layer, honeycomb+mesh combo, crystal folding clear/frosted with plan, security hinged L/R; spec shows profile colour + mesh/fabric colour (Lekha icSplitCol), system (icMeshType, internal "BAHAR SE" never printed), opening, bottom. Team quote rows: new selects op (LR/RL/C/HL/HR) + var (SLEEK/FROSTED/CLEAR). Row highlight (hl) hidden in quotation PDF; production sheet now gets hl + op + var (icRows passthrough), shows "» R TO L", "PEELA MARK" + coloured left bar, sleek via var. Test prodsheet.py.
- 15 Dec 2026 (nightly check): all 39 tests green, latest build green, server sync OK (owner true, due2 10 = scheduled 10, page errors 0). PROBLEM: GitHub throttles our cron – server-sync.yml (*/10) ran only 1–4×/day and push.yml (*/5) only 1–6×/day all week (expected 144 / 288). So closed-app push, bank e-mail import, 08:30 brief and chowkidar alerts can be hours late. Fix needs Sagar's choice: (a) free external pinger (cron-job.org → workflow_dispatch, needs a fine-grained PAT secret he adds), or (b) one long looping run per few hours (free only while repo is public). Local test note: run with SV_FIX=$PWD/fixtures (e2e5/e2e6/offline need it).
- 17 Dec 2026 (nightly check): build/backup/push/server-sync green; server sync OK (owner true, due2 15 = scheduled 15, page errors 0). Cron throttling still there (server-sync 1×, push 2× in 24 h) – waiting for Sagar's choice (see 15 Dec). FIX: smsDup (Lekha, team page, owner_sync.js) stopped at the first same-amount feed item with a different UPI ref and returned "not duplicate" → the same bank SMS/e-mail re-delivered with a new id could be added twice. Now it keeps checking the rest of the feed (same ref = duplicate). No calculation changed. Test tests/smsdup.py. p0.py was flaky once in a full run (passed on re-run).
- 18 Dec 2026 (nightly check): build/backup/push/server-sync green; server sync OK (owner true, due2 8 = scheduled 8, page errors 0). Cron throttling still there (server-sync 4×, push 4× in 24 h) – still waiting for Sagar's choice (see 15 Dec). FIX: dupLead (duplicate-lead warning, tools/field_team.js → index.html) compared stored mobiles as raw text, so a lead/order saved as "+91 98xxx xxxxx" or with dashes never triggered the warning. Both sides now digits-only, last 10. Test tests/duplead.py (lead dup, order dup, new number saves once, forced 2nd Save = exactly one extra lead). No money logic touched.
- 19 Dec 2026 (nightly check): build/backup/push/server-sync green; server sync OK (owner true, due2 13 = scheduled 13, page errors 0, cron []). Cron throttling still there (server-sync 5×, push 5× in 24 h) – still waiting for Sagar's choice (see 15 Dec). ADDED test tests/qsnap.py (blueprint v2 "old quotation keeps old rate after rate change"): prices a saved quotation, then serves a release with every RC_BANDS master rate doubled and prices it again – grand total, row rates and mesh-option rates stay the same (rates are stored per row / cmpR). Test only, no app or money code changed. Full suite 52/52.
- 20 Dec 2026 (nightly check): build/backup/push/server-sync green; server sync OK (owner true, due2 10 = scheduled 10, page errors 0, cron []). Cron throttling still there (server-sync 6×, push 5× in 24 h) – still waiting for Sagar's choice (see 15 Dec). ADDED test tests/paydup.py (blueprint v2 "payment never counted twice"): installer saves a UPI payment offline → app reopened offline twice → simulated "reached server but phone never got OK" → online + 3 extra outbox replays → exactly 1 lkt/pay record, outbox empty (push key is fixed, replay = set on same path). Test only, no app or money code changed. Full suite 53/53 (takes ~22 min locally – run it in background).
- 21 Dec 2026 (nightly check): build/backup/push/server-sync green; server sync OK (owner true, due2 10 = scheduled 10, page errors 0, cron []). Cron throttling still there (server-sync 6×, push 6× in 24 h) – still waiting for Sagar's choice (see 15 Dec). ADDED test tests/rulesguard.py (blueprint v2 "verify app follows Sagar's rules"): min chargeable area pleated/honeycomb/invisible grill 11 sq.ft, security/crystal 21 sq.ft, normal row billed on real slab area, empty discount = 0, quotation valid 30 days (validTill + PDF terms). All match. MISMATCH for Sagar: no default ₹499 Delhi NCR visit fee anywhere – visit charge is typed by hand each time (adjusts in order OK). Not changed (money) – asked Sagar. Test only. Full suite 54/54.
