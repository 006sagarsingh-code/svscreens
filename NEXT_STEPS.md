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
