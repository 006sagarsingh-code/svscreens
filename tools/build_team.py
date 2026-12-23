#!/usr/bin/env python3
"""Builds the SV Screens team features into Lekha.

  python3 tools/build_team.py

1. web/lekha/index.html (owner Lekha): inserts/refreshes the owner sync block (tools/owner_sync.js),
   starts it after boot, and hooks quotation approval into the normal Save.
2. web/lekha/team.html: the SAME Lekha code with
     - a team shim (no access to lk/, only downloads),
     - the owner login/back overlay removed,
     - the team boot (tools/team_boot.js) instead of the owner boot,
     - Lekha chrome hidden.
Safe to run again (idempotent)."""
import pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent
T = R / "tools"
LK = R / "web/lekha/index.html"

def one(s, old, new, what):
    n = s.count(old)
    if n != 1:
        sys.exit(f"build_team: expected 1 match for {what}, found {n}")
    return s.replace(old, new)

s = LK.read_text(encoding="utf-8")
def drop_fn(s, name):
    """remove a top-level function (its first line starts at column 0, continuation lines are indented)"""
    m = re.search(r"^(?:async )?function " + re.escape(name) + r"\(", s, flags=re.M)
    if not m:
        sys.exit(f"build_team: function {name} not found")
    e = re.compile(r"^\S", re.M).search(s, s.index("\n", m.start()) + 1)
    return s[:m.start()] + s[e.start():]
# Production sheet v4 + product catalogue (Sagar, 15 Dec 2026): these now live in tools/prod_sheet.js / tools/catalog.js
for fn in ["icMeshOf", "icRows", "icCombo", "icComboParts", "icMeshType", "icRowFlags", "icSplitCol", "icProdPdf", "rcProds"]:
    s = drop_fn(s, fn)
s = one(s, 'if(isMesh&&(!mt||mt==="HONEYCOMB"||sub))return;', 'if(isMesh&&(!mt||/^HONEYCOMB( · \\d+ PANEL)?$/.test(mt)||sub))return;', "cut sheet honeycomb skip")
s = one(s, 'const sys=/duet/i.test(mt)?"DUET":', 'const sys=/duet/i.test(mt)?"DUET":/^FIXED/.test(mt)?"FIXED MESH":', "cut sheet fixed")
s = one(s, 'mt.replace(/^DUET · HONEYCOMB \\+ /,"")', 'mt.replace(/^(DUET · )?HONEYCOMB \\+ /,"").replace(/^FIXED · /,"")', "cut sheet mesh group")
# Slab rule (confirmed by Sagar, 11 Dec 2026): feet to 2 decimals, next 0.5 ft, but up to 0.05 ft over a slab stays in that slab.
SLAB = ('function rcSlabFt(cm){const ft=Math.round(cm/30.48*100+1e-7)/100;const b=Math.floor(ft*2+1e-9)/2;return ft-b<=0.05+1e-9?Math.max(b,0.5):b+0.5}\n'
        'function rcUnitArea(w,h,min){return Math.max(rcSlabFt(w)*rcSlabFt(h),min||0)}')
s = re.sub(r"(?:function rcSlabFt\(cm\)\{[^\n]*\n)?function rcUnitArea\(w,h,min\)\{[^\n]*\}", lambda m: SLAB, s, count=1)
s = re.sub(r"function rcSlab\(cm\)\{[^\n]*?\}(?=\n|function)", "function rcSlab(cm){return Math.round(rcSlabFt(cm)*12)}", s, count=1)
# Silicone / sealant charge + per-row unit (Sagar's quotation brief, 14 Dec 2026). Old records (no d.sil / r.u) calculate exactly as before.
if "sil=d.sil===" not in s:
    s = one(s, 'trans=d.trans==="FREE"?0:(toPaise(d.trans)||0),disc=', 'trans=d.trans==="FREE"?0:(toPaise(d.trans)||0),sil=d.sil==="FREE"?0:(toPaise(d.sil)||0),disc=', "rcCalc sil")
    s = one(s, "taxable=goods+inst+trans-disc-visit", "taxable=goods+inst+trans+sil-disc-visit", "rcCalc taxable")
    s = one(s, "return {rows,goods,inst,trans,disc,", "return {rows,goods,inst,trans,sil,disc,", "rcCalc return")
    s = one(s, "const ov=Number(r.a)>0?Number(r.a):0;const isA=(w>0&&h>0)||ov>0;", "const ov=Number(r.a)>0?Number(r.a):0;const nA=!!r.u&&!/^SQ/i.test(String(r.u));const isA=!nA&&((w>0&&h>0)||ov>0);", "rcRowCalc unit")
# 81787 20842 retired (Sagar, 14 Dec 2026): primary +91 76786 16311, secondary +91 82871 43448 everywhere.
s = s.replace("+91-81787 20842  ·  +91-76786 16311", "+91-76786 16311  ·  +91-82871 43448").replace("+91-81787 20842", "+91-76786 16311")
# Owner quotation form: structured address with India-Post auto-fill, location presets, per-row unit, silicone charge (14 Dec 2026)
if "svCustHTML(d" not in s:
    s = one(s, '${fld("Site address",`<textarea data-rc="addr" rows="2">${esc(d.addr)}</textarea>`,"full")}',
        '<div class="full"><label class="flabel">Site address</label>${svCustHTML(d,"data-rc",{only:"addr"})}${svHasStruct(d)?"":`<textarea data-rc="addr" rows="2" placeholder="Ya poora address ek line me" style="margin-top:8px">${esc(d.addr)}</textarea>`}</div>', "owner address")
    s = one(s, '<input data-rr="${i}|loc" value="${esc(r.loc)}" placeholder="Jagah (1st floor)">',
        '<input data-rr="${i}|loc" list="svLocL" value="${esc(r.loc)}" placeholder="📍 Location * (Main entrance, Balcony…)">', "owner row location")
    s = one(s, '<label>Rate ₹<input data-rr="${i}|r" inputmode="decimal" value="${esc(r.r)}"></label>',
        '<label>Unit<select data-rr="${i}|u"><option value="" ${!r.u?"selected":""}>SQ.FT (size)</option>${SV_UNITS.map(([v,l])=>`<option value="${v}" ${r.u===v?"selected":""}>${l}</option>`).join("")}</select></label><label>Rate ₹<input data-rr="${i}|r" inputmode="decimal" value="${esc(r.r)}"></label>', "owner row unit")
    s = one(s, '<div id="rcRows">${d.rows.map(rcRowHtml).join("")}</div>',
        '<datalist id="svLocL">${SV_LOCS.map(l=>`<option value="${l}">`).join("")}</datalist><datalist id="svFlL">${SV_FLOORS.map(l=>`<option value="${l}">`).join("")}</datalist><div id="rcRows">${d.rows.map(rcRowHtml).join("")}</div>', "owner loc datalist")
    s = one(s, '${fld("Discount (−)",`<div class="bigamt sm"><span>₹</span><input data-rc="disc"',
        '${fld("Silicone / sealant",`<div class="row" style="flex-wrap:nowrap"><button type="button" class="chip" data-rcfree="sil" aria-pressed="${!d.sil||d.sil==="FREE"}">Not charged</button><input data-rc="sil" inputmode="decimal" value="${d.sil&&d.sil!=="FREE"?esc(d.sil):""}" placeholder="₹"></div>`)}\n    ${fld("Discount (−)",`<div class="bigamt sm"><span>₹</span><input data-rc="disc"', "owner silicone")
# German Pleated Mesh (95 GSM, Jindal, 7 yrs) + door configuration carried into production sheet (14 Dec 2026)
if "GERMAN PLEATED MESH" not in s:
    s = one(s, '["SECURITY METAL MESH  -  JINDAL ALUMINIUM SECTIONS",650]];', '["SECURITY METAL MESH  -  JINDAL ALUMINIUM SECTIONS",650],["GERMAN PLEATED MESH 95 GSM  -  JINDAL ALUMINIUM SECTIONS",275]];', "bands german")
    s = one(s, 'const RC_ITEMS=[["PLEATED MESH DOOR  -  SINGLE DOOR",11,1],', 'const RC_ITEMS=[["POLYESTER FIBRE PLEATED MESH DOOR",11,1],["PP / PET PLEATED MESH DOOR",11,1],["SS (STAINLESS STEEL) PLEATED MESH DOOR",11,1],["GERMAN PLEATED MESH DOOR",11,1],["POLYESTER FIBRE PLEATED MESH WINDOW",11,1],["PP / PET PLEATED MESH WINDOW",11,1],["SS (STAINLESS STEEL) PLEATED MESH WINDOW",11,1],["GERMAN PLEATED MESH WINDOW",11,1],["FIXED MESH",11,1],["PLEATED MESH DOOR  -  SINGLE DOOR",11,1],["GERMAN PLEATED MESH DOOR  -  SINGLE DOOR",11,1],["GERMAN PLEATED MESH DOOR  -  DOUBLE DOOR",11,1],', "items german")
    s = one(s, 'const RC_COLS=["WHITE / BLACK","WHITE / WHITE","BLACK / BLACK","BROWN / BLACK","GREY / BLACK","WOODEN / BLACK",', 'const RC_COLS=["WHITE / BLACK","WHITE / GREY","BLACK / BLACK","BLACK / GREY","BROWN / BLACK","BROWN / GREY","WHITE / WHITE","GREY / BLACK","WOODEN / BLACK",', "cols")
    s = one(s, 'const WC_PRODUCTS=[\n', 'const WC_PRODUCTS=[\n  {k:"ger",n:"German Pleated Mesh",kicker:"GERMAN PLEATED MESH DOOR",pill:"GERMAN PLEATED MESH · 95 GSM",mat:"GERMAN PLEATED MESH · 95 GSM",matL:"Mesh",mname:"German pleated mesh (95 GSM)",fy:7,my:7,svc:2,wn:"German Pleated Mesh (95 GSM)",rx:"GERMAN",soft:1},\n', "wc german")
    s = one(s, 'const m=["pet","ss","ppf","poly"].map(k=>WC_PRODUCTS', 'const m=["ger","pet","ss","ppf","poly"].map(k=>WC_PRODUCTS', "wcKeyOf german")
    s = one(s, '<div class="rchl"><span class="sub">Row colour:</span>',
        '<div class="rcg"><select data-rr="${i}|op" aria-label="Opening">${[["","Opening: auto"],["LR","Single · L → R"],["RL","Single · R → L"],["C","Double · centre opening"],["TW","Freedom · two-way"],["4P","4-panel (no centre bar)"],["HL","Hinge left (security)"],["HR","Hinge right (security)"]].map(([v,l])=>`<option value="${v}" ${String(r.op||"")===v?"selected":""}>${l}</option>`).join("")}</select><select data-rr="${i}|mt" aria-label="Mesh type">${[["","Mesh: naam / series se"],...SV_MK.map(m=>[m.k,m.n+" MESH"])].map(([v,l])=>`<option value="${v}" ${String(r.mt||"")===v?"selected":""}>${l}</option>`).join("")}</select><select data-rr="${i}|p4s" aria-label="4-panel side panels">${[["","4-panel side: auto"],["H","Side: honeycomb"],["M","Side: mesh"]].map(([v,l])=>`<option value="${v}" ${String(r.p4s||"")===v?"selected":""}>${l}</option>`).join("")}</select><select data-rr="${i}|p4m" aria-label="4-panel middle panel">${[["","4-panel beech: auto"],["M","Beech: mesh"],["H","Beech: honeycomb"]].map(([v,l])=>`<option value="${v}" ${String(r.p4m||"")===v?"selected":""}>${l}</option>`).join("")}</select><input data-rr="${i}|fl" list="svFlL" value="${esc(r.fl||"")}" placeholder="Floor (optional)"><select data-rr="${i}|var" aria-label="Bottom / finish">${[["","Bottom: standard"],["SLEEK","10 mm sleek bottom"],["FROSTED","Frosted (crystal)"],["CLEAR","Clear (crystal)"]].map(([v,l])=>`<option value="${v}" ${String(r.var||"")===v?"selected":""}>${l}</option>`).join("")}</select></div>\n  <div class="rchl"><span class="sub">Row colour:</span>', "owner row opening")
# "+ piece" (subframe) button: find the subframe by name — RC_ITEMS grew, index 8 is no longer the subframe (15 Dec 2026)
s = s.replace('nr.d=RC_ITEMS[8][0];', 'nr.d=(RC_ITEMS.find(x=>/^SUBFRAME 0\\.75/.test(x[0]))||RC_ITEMS[RC_ITEMS.length-2])[0];')
SVFLAGCSS = ".svacl{font-style:normal;font-size:12px;font-weight:700;color:var(--muted,#776);align-self:center;margin-left:4px}.svacc,.mats .mchip{--c:#b45309;border:0!important;border-radius:999px;padding:5px 12px;font:800 12px/1.2 system-ui,sans-serif;color:#fff!important;cursor:pointer;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 68%,#fff) 0%,var(--c) 55%,color-mix(in srgb,var(--c) 78%,#000) 100%)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--c) 60%,#000),0 0 12px color-mix(in srgb,var(--c) 60%,transparent),0 3px 6px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .12s}.mats .mchip{--c:#c0392b}.svacc.ok,.mats .mchip.ok{--c:#15803d}.svacc:active,.mats .mchip:active{transform:scale(.94)}.svacc:disabled{cursor:default;opacity:.85}.svflags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}.svflags span{--c:#555;display:inline-block;padding:4px 10px;border-radius:999px;font:800 11.5px/1.2 system-ui,sans-serif;letter-spacing:.02em;color:#fff;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 70%,#fff) 0%,var(--c) 55%,color-mix(in srgb,var(--c) 80%,#000) 100%);box-shadow:0 0 0 1px color-mix(in srgb,var(--c) 60%,#000),0 0 10px color-mix(in srgb,var(--c) 55%,transparent),0 3px 6px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.45)}"
# DHYAAN (15 Dec 2026): schedule PDF / app schedule / team file show the same glowing 3D flags as production (double, two-way, 4-panel, sleek, German, fixed, duet, multi-colour, add-ons)
s = one(s, 'const VW=CW-76;', 'const VW=CW-76;let FX={list:[],acc:[]};try{FX=icFlagsOf(j)}catch(_){}const FXi=[...FX.list.map(x=>[x[0],x[1]]),...FX.acc.map(a=>["+ "+a.n+" x"+a.q+(a.u?" "+a.u:""),IC_FLAGC.acc])];const FXh=FXi.length?5+icPills(doc,M+26,0,CW-30,FXi,7,false):0;', "sched flags measure")
s = one(s, 'const hgt=13+rh+', 'const hgt=13+rh+FXh+', "sched flags height")
s = one(s, 'y=Math.max(y,y0+13+36);', 'y=Math.max(y,y0+13+36);if(FXi.length){F("bold",7.5,neg);T("DHYAAN:",M+2,y+4);y+=icPills(doc,M+26,y+0.8,CW-30,FXi,7,true)+4}', "sched flags draw")
s = one(s, '  // ---- site cards', (T / "sched_dhyaan.js").read_text(encoding="utf-8").rstrip("\n") + '\n  // ---- site cards', "sched dhyaan box")
s = one(s, '${j.details?`<div class="sub clamp" data-clamp="1">${esc(j.details)}</div>`:""}', '${j.details?`<div class="sub clamp" data-clamp="1">${esc(j.details)}</div>`:""}${typeof icJobFlagsHTML==="function"?icJobFlagsHTML(j,canWrite):""}', "sched card flags")
s = one(s, '.matwarn{color:var(--neg);font-weight:700;font-size:12.5px}', '.matwarn{color:var(--neg);font-weight:700;font-size:12.5px}\n' + SVFLAGCSS, "flags css")
s = one(s, '<div class="act"><a href="tel:', '${typeof icFlagsHTML==="function"?icFlagsHTML(j):""}<div class="act"><a href="tel:', "team file flags")
s = one(s, '<title>${e(t.name)} · ${e(icNice(d))}</title><style>', '<title>${e(t.name)} · ${e(icNice(d))}</title><style>' + SVFLAGCSS, "team file css")
# Kaam card: flags + add-on tick chips (glow / 3D) · material & add-on ticks tell what is left and celebrate when the site is complete (15 Dec 2026)
s = one(s, '      ${mo&&(mo.value||mo.got)?`<div class="money num">', '      ${j.kind==="order"&&j.status!=="cancelled"&&j.status!=="removed"&&typeof icJobFlagsHTML==="function"?icJobFlagsHTML(j,open&&canWrite):""}\n      ${mo&&(mo.value||mo.got)?`<div class="money num">', "kaam card flags")
s = one(s, 'if(await jobUpdate(id,{materials:mats}))toast(mats[+i].ok?`${mats[+i].n} ready ✓`:`${mats[+i].n} wapas pending`);', 'if(await jobUpdate(id,{materials:mats})){if(typeof icReadyNote==="function")icReadyNote(id,mats[+i].n,!!mats[+i].ok);else toast(mats[+i].ok?`${mats[+i].n} ready ✓`:`${mats[+i].n} wapas pending`)}', "material tick note")
s = s.replace('${typeof icFlagsHTML==="function"?icFlagsHTML(j):""}<div class="act"><a href="tel:', '${typeof icFlagsHTML==="function"?icFlagsHTML(j):""}<div class="act"><a href="tel:')
# Owner Lekha row: profile / mesh / fabric / panel colour as separate boxes · main add-ons in the item list (15 Dec 2026)
s = one(s, '<input data-rr="${i}|col" list="dlRcCols" value="${esc(r.col)}" placeholder="Colour">', '${(()=>{const c=svCols(r);return `<input data-rr="${i}|cP" list="svPclL" value="${esc(r.cP??c.p)}" placeholder="Profile colour"><input data-rr="${i}|cM" list="svMclL" value="${esc(r.cM??c.m)}" placeholder="Mesh colour"><input data-rr="${i}|cF" list="svFclL" value="${esc(r.cF??c.f)}" placeholder="Fabric colour"><input data-rr="${i}|cN" list="svNclL" value="${esc(r.cN??c.n)}" placeholder="Panel colour (crystal)">`})()}', "owner colours split")
s = one(s, '[...new Set([...RC_ITEMS.map(x=>x[0]),...rcPastItems()])]', '[...new Set([...RC_ITEMS.map(x=>x[0]),...SV_ADDONS.map(x=>x.n),...rcPastItems()])]', "owner addon items")
s = one(s, '<datalist id="dlRcCols">', '<datalist id="svPclL">${SV_PCOL.map(x=>`<option value="${x}">`).join("")}</datalist><datalist id="svMclL">${SV_MCOL.map(x=>`<option value="${x}">`).join("")}</datalist><datalist id="svFclL">${SV_FCOL.map(x=>`<option value="${x}">`).join("")}</datalist><datalist id="svNclL">${SV_NCOL.map(x=>`<option value="${x}">`).join("")}</datalist><datalist id="dlRcCols">', "owner colour lists")
# Aerova: Delhi / Jhansi / Punjab — 3 alag hisaab (15 Dec 2026)
s = one(s, 'const DEFAULT_ACCOUNTS=["SV Screens (Direct)","Aerova","Aerova Jhansi","Nexora"];', 'const DEFAULT_ACCOUNTS=["SV Screens (Direct)","Aerova","Aerova Jhansi","Aerova Punjab","Nexora"];', "aerova punjab account")
s = one(s, '  {id:"c_living",name:"Living Wonder - (Jitender)"', '  {id:"c_aerova_pb",name:"Aerova Home Systems - (Punjab)",accounts:["Aerova Punjab"],aliases:["aerova punjab","aerova home systems punjab","aerova home system punjab","punjab aerova"],phone:""},\n  {id:"c_living",name:"Living Wonder - (Jitender)"', "aerova punjab client")
s = one(s, 'function clientOf(e){const ix=cliIdx();return (e.account&&ix.acc.get(e.account))', 'function clientOf(e){const ix=cliIdx();const br=typeof svAerovaBranch==="function"?svAerovaBranch(e):"";if(br&&ix.acc.get(br))return ix.acc.get(br);return (e.account&&ix.acc.get(e.account))', "aerova branch client")
s = one(s, 'function accOf(e){return e.account||', 'function accOf(e){const br=typeof svAerovaBranch==="function"?svAerovaBranch(e):"";if(br)return br;return e.account||', "aerova branch account")
s = one(s, 'const apply=d=>{clients={list:Array.isArray(d.list)?d.list:[],sent:d.sent||{},address:d.address||ADDR_DEFAULT,payNote:d.payNote||""};_cliIdx=null;clientsReady=true;', 'const apply=d=>{clients={list:Array.isArray(d.list)?d.list:[],sent:d.sent||{},address:d.address||ADDR_DEFAULT,payNote:d.payNote||""};_cliIdx=null;clientsReady=true;if(typeof svAerovaEnsure==="function")svAerovaEnsure();', "aerova ensure clients")
s = one(s, 'opening:d.opening||null}}setBankModes()}catch(_){}', 'opening:d.opening||null}}setBankModes();if(typeof svAerovaEnsure==="function")svAerovaEnsure()}catch(_){}', "aerova ensure settings")
s = one(s, '<div class="jm">${j.account?`<span class="tag">${esc(j.account)}</span>`:""}', '<div class="jm">${j.account||(typeof svAerovaBranch==="function"&&svAerovaBranch(j))?`<span class="tag">${esc((typeof svAerovaBranch==="function"&&svAerovaBranch(j))||j.account)}</span>`:""}', "aerova branch tag")
VOICECSS = ".svvbar{display:flex;gap:12px;align-items:center;margin:0 0 10px;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,#fff8e6,#fdf0d2);border:1px solid #e7cf98}.svvbar b{display:block}.svvmic{flex:none;width:56px;height:56px;border-radius:50%;border:0;font-size:26px;color:#fff;cursor:pointer;background:radial-gradient(circle at 35% 30%,#f3d48a,#b8862e 60%,#7a5514);box-shadow:0 0 0 1px #7a5514,0 0 16px rgba(201,150,50,.6),0 4px 10px rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.45)}.svv-on .svvmic{background:radial-gradient(circle at 35% 30%,#ff8a80,#d32f2f 60%,#8e1111);box-shadow:0 0 0 1px #8e1111,0 0 0 8px rgba(211,47,47,.18),0 0 22px rgba(211,47,47,.65);animation:svvp 1.2s ease-in-out infinite}@keyframes svvp{50%{transform:scale(1.08)}}.svvdot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#d32f2f;margin-right:4px;animation:svvp 1s infinite}.svvfab{position:fixed;left:16px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;border:0;font-size:26px;line-height:1;color:#fff;cursor:pointer;background:radial-gradient(circle at 35% 30%,#f3d48a,#b8862e 60%,#7a5514);box-shadow:0 0 0 1px #7a5514,0 0 18px rgba(201,150,50,.55),0 6px 14px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.45)}.svvfab span{font:800 10px/1 system-ui,sans-serif;margin-top:2px}body.sheet-open .svvfab,body.locked .svvfab{display:none}.svvchip{font-weight:800}"
# 🎤 Bol ke entry: home chip + floating mic + #mic deep link (15 Dec 2026)
s = one(s, '<div class="hchips"><button type="button" class="hchip cta" data-bulk="1">⚡ Jaldi hisaab</button>', '<div class="hchips"><button type="button" class="hchip cta svvchip" data-voice="1">🎤 Bol ke entry</button><button type="button" class="hchip cta" data-bulk="1">⚡ Jaldi hisaab</button>', "voice home chip")
s = one(s, '.rcg{display:grid;grid-template-columns:1fr 1fr;gap:8px}', '.rcg{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n' + VOICECSS, "voice css")
# 🕐 Approval queue for voice entries (15 Dec 2026): saved as status "pending" (not counted), approved at night from Home
s = one(s, 'const base={date:o.date,month:o.date.slice(0,7),amount,status:"active",createdAt:now(),byId:myId||"",note:String(o.note||"").trim().slice(0,200),bulk:true};', 'const base={date:o.date,month:o.date.slice(0,7),amount,status:window.__svQ?"pending":"active",createdAt:now(),byId:myId||"",note:String(o.note||"").trim().slice(0,200),bulk:true};if(window.__svQ)base.voice=true;', "bulk pending")
s = one(s, 'toast(`✓ ${n} entry save ho gayi`);closeSheet();renderMain();setTimeout(()=>{if(ids.length)waSheet(ids,"📲 Ye entries group me bhejo")},500)}', 'if(window.__svQ){window.__svQ=false;toast(`🕐 ${n} entry Approval me gayi · Home → Approval se approve karo`);closeSheet();renderMain();return}toast(`✓ ${n} entry save ho gayi`);closeSheet();renderMain();setTimeout(()=>{if(ids.length)waSheet(ids,"📲 Ye entries group me bhejo")},500)}', "bulk pending toast")
s = one(s, 'const recent=sortEntries([...entries.values()].filter(e=>e.month===curMonth)).slice(0,8);', 'const recent=sortEntries([...entries.values()].filter(e=>e.month===curMonth&&e.status!=="pending"&&e.status!=="rejected")).slice(0,8);', "pending out of recent")
s = one(s, '  const l=sortEntries([...entries.values()].filter(e=>e.month===curMonth)', '  const l=sortEntries([...entries.values()].filter(e=>e.month===curMonth&&e.status!=="pending"&&e.status!=="rejected")', "pending out of register")
s = one(s, 'for(const e of sortEntries([...entries.values()].filter(e=>e.month===m),false))rows.push(', 'for(const e of sortEntries([...entries.values()].filter(e=>e.month===m&&e.status!=="pending"&&e.status!=="rejected"),false))rows.push(', "pending out of csv")
s = one(s, '<div class="hchips"><button type="button" class="hchip cta svvchip"', '${typeof svApprCard==="function"?svApprCard():""}<div class="hchips"><button type="button" class="hchip cta svvchip"', "approval card home")
s = one(s, '.rcg{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n' + VOICECSS, '.rcg{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n' + VOICECSS + '\n.svapcard{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:var(--warnbg);border:1.5px solid var(--warn);border-radius:12px;padding:12px 14px;margin-bottom:12px;cursor:pointer;font:inherit;color:var(--fg)}.svapcard .i{font-size:24px}.svapcard>span:nth-child(2){flex:1;display:flex;flex-direction:column;gap:2px}.svaprow{border:1px solid var(--line2);border-radius:12px;padding:12px;margin-bottom:10px;display:flex;flex-direction:column;gap:8px;background:var(--panel)}.svaptop{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.svapw{font-weight:600;overflow-wrap:anywhere}.svapin{display:grid;grid-template-columns:1fr 1fr;gap:8px}.svapin label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--muted);font-weight:600}', "approval css")
# Khata → Clients ledger crashed ("reading 'id' of null") when a client's sale entry had no linked order: jobArea must accept no job (15 Dec 2026)
s = one(s, 'function jobArea(j){const q=[...rcRecs.values()].find(', 'function jobArea(j){if(!j)return 0;const q=[...rcRecs.values()].find(', "jobArea null-safe")
sync = (T / "owner_sync.js").read_text(encoding="utf-8").strip()
BOOT = "/* ================= Boot ================= */"
# 1) owner sync block
s = re.sub(r"/\* LKT-SYNC START.*?/\* LKT-SYNC END \*/\n?", "", s, flags=re.S)
s = re.sub(r'<script id="svlock">.*?</script>\n?', "", s, flags=re.S)
FBDB = '<script src="https://www.gstatic.com/firebasejs/13.4.0/firebase-database-compat.js"></script>'
s = one(s, FBDB, FBDB + '\n<script id="svlock">' + (T / "applock.js").read_text(encoding="utf-8") + "\n" + (T / "outbox.js").read_text(encoding="utf-8") + '</script>', "applock include")
s = re.sub(r'<script id="svnotify">.*?</script>\n?', "", s, flags=re.S)
s = one(s, BOOT, sync + "\n" + BOOT, "boot marker")
START = "subscribeLeads();renderMain();setTimeout(bkAuto,8000);"
if "try{lktStart()}" not in s:
    s = one(s, START, START + "try{lktStart()}catch(e){console.warn('lkt',e)}", "boot subscribe line")
VH = "const id=await addEntry(e);toast(`✓ ${vno} save · ab WhatsApp group me bhejo`);"
if "lktExpDone(st._lkexp" not in s:
    s = one(s, VH, "const id=await addEntry(e);if(st._lkexp&&typeof lktExpDone===\"function\")lktExpDone(st._lkexp,vno,id);toast(`✓ ${vno} save · ab WhatsApp group me bhejo`);", "voucher hook")
PH = 'const waIds=[];if(e.amount>0){const ref=db.collection("entries").doc();await ref.set(e);entries.set(ref.id,{...e,id:ref.id});waIds.push(ref.id)}'
if "lktPayDone(d._lkpay" not in s:
    s = one(s, PH, PH + 'if(d._lkpay&&typeof lktPayDone==="function")lktPayDone(d._lkpay,waIds[0]||"");if(d._bankRow&&waIds[0]){const bo={at:new Date().toISOString(),line:d._bankRow.line};db.collection("entries").doc(waIds[0]).update({bankOk:bo}).catch(()=>{});entries.set(waIds[0],{...entries.get(waIds[0]),bankOk:bo})}', "saveEntry hook")
PG = "  await pinGate();\n  const c=window.claude;"
if "LK_SYNC)await pinGate()" not in s and "SVLock.passed" not in s:
    s = one(s, PG, "  if(!LK_SYNC)await pinGate();\n  const c=window.claude;", "pinGate skip in sync mode")
BK = "renderMain();setTimeout(bkAuto,8000);"
if "LK_SYNC)setTimeout(bkAuto" not in s:
    s = one(s, BK, "renderMain();if(!LK_SYNC)setTimeout(bkAuto,8000);", "bkAuto skip in sync mode")
AW = "if(!LS.get(\"me\",\"\")&&canWrite)setTimeout(askWho,600);"
if "LK_SYNC&&!LS.get" not in s:
    s = one(s, AW, "if(!LK_SYNC&&!LS.get(\"me\",\"\")&&canWrite)setTimeout(askWho,600);", "askWho skip")
DL = "  const dlApi={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);"
if "svNativeShare(b,filename" not in s:
    nat = (T / "native_share.js").read_text(encoding="utf-8")
    s = one(s, DL, nat + "  const dlApi={save:async({filename,data,text})=>{const b=data instanceof Blob?data:new Blob([data]);try{if(await svNativeShare(b,filename,text))return}catch(e){console.warn(\"native share\",e)}", "owner dlApi native")
PB = "  if(!LK_SYNC)await pinGate();"
if "SVLock.passed" not in s:
    s = one(s, PB, "  if(!LK_SYNC&&!(window.SVLock&&await SVLock.passed()))await pinGate();", "pin via fingerprint")
NX = "function rcNextNo(){let n=rcCfg.next||1587;"
if "LKT.qnext>n" not in s:
    s = one(s, NX, NX + "try{if(LKT.qnext>n)n=LKT.qnext}catch(_){}", "rcNextNo")
i_b = s.rindex("</body>")
s = s[:i_b] + '<script id="svnotify">' + (T / "notify.js").read_text(encoding="utf-8") + '</script>\n' + s[i_b:]
LK.write_text(s, encoding="utf-8")

# 2) team page
# PRODUCTION: row highlight / opening / bottom / 4-panel / floor are read by tools/prod_sheet.js (visual only, no money)
t = s
t = re.sub(r"<script>// ===== Lekha Jokha: Firestore-style API.*?</script>",
           lambda m: "<script>" + (T / "team_shim.js").read_text(encoding="utf-8") + "</script>", t, count=1, flags=re.S)
if "Team page: no access" not in t:
    sys.exit("build_team: shim not replaced")
t, n = re.subn(r'<script>\n\(function\(\)\{const b=document\.createElement\("a"\);b\.href="\.\./";b\.id="svBack".*?</script>', "", t, count=1, flags=re.S)
if n != 1:
    sys.exit("build_team: owner overlay not removed")
MODES = '.filter(Boolean))];\n  const fy=jobFy(j);const n=j.ordNo||ordNoOf(j.id);'
t = one(t, MODES, '.filter(Boolean))];if(j._m&&Array.isArray(j._m.modes))modes.splice(0,modes.length,...j._m.modes);\n  const fy=jobFy(j);const n=j.ordNo||ordNoOf(j.id);', "wcFromJob modes")
i = t.index(BOOT); k = t.index("\nfunction askWho", i)
boot = (T / "team_boot.js").read_text(encoding="utf-8")
boot += "\nfunction queueRender(){if(!sheetOpen&&!TM.qEdit&&!TM.xEdit)tmRender()}\n"
t = t[:i] + boot + t[k:]
t = re.sub(r"<title>.*?</title>", "<title>SV Screens · Team</title>", t, count=1, flags=re.S)
CSS = """<style id="teamcss">
header.top .iconbtn,header.top .tnav,header.top .topadd,header.top .sync,nav.bnav,#svBack,[data-wcset],.linkbtn[data-wcset]{display:none!important}
body{padding-bottom:30px!important}main.wrap{max-width:640px}
.tmhd{display:flex;align-items:center;gap:12px;margin:6px 0 12px}.tmhd b{display:block;font-size:19px}.tmhd span{font-size:13px;color:var(--muted)}
.tmback{flex:none;min-height:44px;padding:0 14px;display:inline-flex;align-items:center;border-radius:12px;border:1px solid var(--line2);background:var(--panel);color:var(--fg);font:700 15px inherit;text-decoration:none;cursor:pointer}
.tmtabs{display:flex;gap:6px;margin-bottom:12px}.tmtabs button{flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line2);background:var(--panel);font:700 15px inherit;color:var(--fg)}.tmtabs button[aria-pressed=true]{background:var(--fg);color:var(--bg)}
.tminfo{font-size:13px;color:var(--muted);background:var(--goldsoft);border-radius:12px;padding:10px 12px;margin:0 0 12px;line-height:1.45}
.tmsearch{width:100%;min-height:48px;font-size:16px;margin-bottom:6px}
.tmsec{font-size:12px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:16px 2px 8px}
.tmcard,.tmpc{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px;box-shadow:var(--sh1)}
.tmrow{display:flex;justify-content:space-between;align-items:center;gap:10px}.tmrow b{font-size:16px}
.tmpill{flex:none;font-size:11.5px;font-weight:800;padding:4px 9px;border-radius:99px;background:var(--bg);border:1px solid var(--line);white-space:nowrap}.tmpill.ok{color:var(--pos)}.tmpill.no{color:var(--neg)}.tmpill.wait{color:var(--warn)}
.tmnew,.tmsave{width:100%;min-height:52px;font-size:16px;margin-bottom:12px}
.tmpc select,.tmpc input{width:100%;min-height:46px;font-size:16px;margin-top:8px}
.tmg2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tmg3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.tmg3 label{font-size:12px;font-weight:700;color:var(--muted)}
.tmcalc{margin-top:8px;font-size:13.5px;background:var(--bg);border-radius:10px;padding:8px 10px}
.tmform input,.tmform select,.tmform textarea{font-size:16px}
.tmsum .tmrow{padding:6px 0;border-top:1px solid var(--line)}.tmsum .tmrow:first-child{border-top:0}.tmtot b{font-size:20px}
.sfoot{flex-wrap:wrap}.tmcash{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#0e0d0b;color:#e8cf8a;border-radius:18px;padding:16px;margin-bottom:12px}.tmcash span{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.08em;opacity:.8}.tmcash b{display:block;font-size:28px}.tmcash em{display:block;font-style:normal;font-size:12px;opacity:.75}.tmcash .btn{flex:none}
.tmok{background:var(--pos)!important;border-color:var(--pos)!important;color:#fff!important}
.tmphoto{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:120px;border:2px dashed var(--line2);border-radius:14px;background:var(--bg);cursor:pointer;text-align:center;padding:8px;overflow:hidden}.tmphoto i{font-style:normal;font-size:30px}.tmphoto b{font-size:14px}.tmphoto span{font-size:12px;color:var(--muted)}.tmphoto img{width:100%;height:80px;object-fit:cover;border-radius:10px}
.tmlab{display:block;font-size:12px;font-weight:700;color:var(--muted);margin-top:8px}.tmpc .svloc .tmlab+select{margin-top:2px}
.chips .chip{min-height:42px}.sfoot .btn{flex:1 1 40%;min-height:48px}
.tmpst{width:100%;margin-top:8px}#tmPasteBox{margin-top:8px}#tmPasteBox[hidden]{display:none}#tmPasteBox textarea{width:100%}#tmPasteBox .btn{width:100%;margin-top:8px}.tmg2.one,html:not(.gh) .tmg2:has(>[data-tmr$="|op"]){grid-template-columns:1fr}.tmpb{display:flex;gap:18px;flex-wrap:wrap;margin-top:8px}.tmpb .linkbtn{min-height:40px;font-weight:700}
.tmfold>summary{list-style:none;cursor:pointer;display:flex;flex-direction:column;gap:2px;position:relative;padding-right:30px;min-height:40px;justify-content:center}.tmfold>summary::-webkit-details-marker{display:none}.tmfold>summary b{font-size:16px}.tmfold>summary span{font-size:13px;color:var(--muted)}.tmfold>summary::after{content:"";position:absolute;right:6px;top:50%;width:9px;height:9px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:translateY(-70%) rotate(45deg);transition:transform .2s}.tmfold[open]>summary::after{transform:translateY(-30%) rotate(225deg)}.tmfb{margin-top:12px}.tmfb>*+*{margin-top:14px}
.tmfd{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;text-align:left;border:1px solid var(--line2);background:var(--goldsoft);border-radius:12px;padding:10px 12px;margin-top:8px;color:var(--fg);font:inherit}.tmfd b{display:block;font-size:15.5px}.tmfd small{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}.tmfd em{flex:none;font-style:normal;font-weight:800;font-size:13.5px;color:var(--gold2)}.tmmd{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 0 14px;font-size:14px;color:var(--muted)}.tmform .tmmd input{width:auto;min-height:44px}.tmdm{margin-bottom:10px;border-radius:12px}.tmdm button{min-height:46px;color:var(--fg)}.tmdm button[aria-pressed=true]{background:var(--fg)!important;color:var(--bg)!important}html[data-os=dark] .tmdm button[aria-pressed=true]{background:#29f0ff!important;color:#021016!important}.tmoff b,.tmoff span{color:var(--pos)}
.tmdone{text-align:center;padding:8px 0 14px;display:flex;flex-direction:column;gap:4px}.tmdone span{color:var(--muted);font-weight:700}.tmdone b{font-size:19px}.tmdone strong{font-size:34px;line-height:1.1}.tmdone em{font-style:normal;color:var(--muted)}.tmnx{display:grid;gap:10px}.tmnx .btn{width:100%;min-height:52px;justify-content:center}
@media (max-width:380px){.tmg3{grid-template-columns:1fr 1fr}}
</style>
</head>"""
i0 = t.index("</head>"); t = t[:i0] + CSS + t[i0+len("</head>"):]
(R / "web/lekha/team.html").write_text(t, encoding="utf-8")
print("ok: index.html", len(s), "· team.html", len(t))

# SIGNATURE PDF (quotation / receipts) in both Lekha pages — same script scope as rcPdf (Lekha code is not global)
LUXPDF = "\n".join((T / f).read_text(encoding="utf-8") for f in ["catalog.js", "aerova_branch.js", "prod_sheet.js", "lux_pdf.js", "addr_form.js", "voice_entry.js", "approvals.js"])
for f in [LK, R / "web/lekha/team.html"]:
    x = f.read_text(encoding="utf-8")
    x = one(x, "async function rcPdf(d){\n", LUXPDF + '\ntry{window.__svPdf={rcPdf:d=>rcPdf(d),rcCalc:d=>rcCalc(d),lux:d=>rcPdfLux(d),prod:L=>icProdPdf(L),rcRecs,sched:(d,o)=>schedPdf(d,o),jobs,ledger:()=>({bal:[...partyMaps().lena.values()].map(v=>[v.name,v.bal]),clients:clients.list.map(c=>c.name),accs:settings.accounts,acc:active().map(e=>[e.site||e.party,accOf(e)])})}}catch(_){}\nasync function rcPdf(d){if(typeof rcPdfLux==="function"&&d.style!=="classic"){try{return await rcPdfLux(d)}catch(e){console.warn("signature pdf",e)}}\n', "rcPdf hook "+f.name)
    f.write_text(x, encoding="utf-8")
print("signature pdf added")

# LUXE design layer on every page
import subprocess, sys as _sys
subprocess.run([_sys.executable, str(pathlib.Path(__file__).resolve().parent / "apply_lux.py")], check=True)
