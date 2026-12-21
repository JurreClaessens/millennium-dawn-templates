// Builds one HTML page per nation from data/*.js (2000 templates) and data/eras/*.js
// (later reform eras) into out/<code>.html. Look follows the earlier French page.
const fs = require("fs"), path = require("path");

// Unit codes used in the data files -> Millennium Dawn sub-unit id and tile colour.
// Names and groups come from data/md-units.json (read from the installed mod files).
const MD = require("./data/md-units.json");
const CODES = {
  MBT:["armor_Bat","#8a1c2b"], LTK:["L_arm_Bat","#a3472a"], REC:["L_arm_Bat","#a3472a"], ALTK:["A_L_arm_Bat","#a3472a"],
  IFV:["Arm_Inf_Bat","#1d3f9e"], APC:["Mech_Inf_Bat","#3a63c9"], HMOT:["Hvy_Mot_Inf_Bat","#4a6aa8"], MOT:["Mot_Inf_Bat","#5577b8"],
  LI:["L_Inf_Bat","#4b6a3d"], MIL:["Militia_Bat","#6f6a3a"], MMIL:["Mot_Militia_Bat","#7d7440"],
  PARA:["L_Air_Inf_Bat","#0f7a8c"], APARA:["Arm_Air_Inf_Bat","#0b5e6c"], MAR:["L_Marine_Bat","#14627a"], MMAR:["Mech_Marine_Bat","#0f4f63"],
  AAI:["L_Air_assault_Bat","#24808a"], AH:["attack_helo_bat","#2e6f8e"], AART:["air_assault_arty_Bat","#8a5a2a"],
  SPA:["SP_Arty_Bat","#7a3e12"], ART:["Arty_Bat","#93531f"], MLRS:["SP_R_arty_Bat","#5e2a0c"], SAM:["SP_AA_Bat","#5b4a7a"],
  SF:["Special_Forces","#2b2b2b"], RGR:["L_Ranger_Bat","#3d3d3d"],
  MPM:["Military_Police_Bat","#45505f"], MPF:["Military_Police_Foot_Bat","#56606d"]
};
const U = Object.fromEntries(Object.entries(CODES).map(([k, [id, c]]) => [k, [MD[id].name, c, MD[id].group, id]]));
// Names can repeat (NCE calls both H_Engi_Comp and H_Engi_Bat "Heavy Engineer Battalion"): support units win.
const byName = {}; for (const [id, u] of Object.entries(MD)) if (!byName[u.name] || u.kind !== "bat") byName[u.name] = { id, ...u };
const LAST = 2030;
// Equipment designs per nation (tools/build_equipment.py).
const EQD = require("./data/nation-equipment.json");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const grp = c => U[c[2][0]][2];

// Regiment support tokens, chosen by the column's battalion group.
function token(tok, c) {
  const g = grp(c), b = c[2];
  if (tok === "@AT") return { infantry:1, militia:1, airborne_infantry:1, marine_infantry:1, special_forces:1 }[g] ? "Infantry Anti-Tank Company" : { mobile:1, armor:1 }[g] ? "Vehicle Anti-Tank Company" : null;
  if (tok === "@RC") return g === "militia" ? "Militia Recce Company" : g === "mobile" ? "Motorized Recce Company" : g === "airmobile" ? "Attack Helicopter Company"
    : g === "armor" ? (b.includes("MBT") ? "Armored Recce Company" : b.includes("IFV") ? "Heavy Mechanized Recce Company" : "Mechanized Recce Company") : "Infantry Recce Company";
  if (tok === "@AA") return { infantry:1, militia:1, special_forces:1 }[g] ? "Anti-Aircraft Company" : "Self-Propelled Air Defence Battery";
  if (tok === "@FPV") return "FPV Drone Company";
  if (tok === "@ARTY") return { infantry:1, militia:1, airborne_infantry:1, marine_infantry:1 }[g] ? "Artillery Battery" : "Self-Propelled Artillery Battery";
  return tok;
}
const fits = (name, c) => { const u = byName[name]; return u && u.kind === "reg" && (!u.abg.length || u.abg.includes(grp(c))); };
const free = (c, i) => !c[3][i] && (i === 0 ? c[2].length >= 2 : c[2].length >= 4);
const RECCE = /Recce Company|Attack Helicopter Company/;
// Put a token from the division support list into the first column that can take it.
const DROPS = [];
function place(cols, tok, order, w) {
  for (const c of [...cols].sort(order)) for (const i of [0, 1]) {
    if (!free(c, i)) continue; const n = token(tok, c);
    if (n && fits(n, c)) { c[3][i] = n; return true; }
  }
  DROPS.push(`${w}: no slot for ${tok}`); return false;
}
const FPV = { ua: 2022, ru: 2023 };
// Convert a template from the data files to Millennium Dawn's designer.
function convert(n, era, t) {
  const cols = t.cols.map(([r, e, b, rs]) => {
    let bats = b.map(u => u === "MTN" ? "LI" : u);
    if (/artil|mortar|nona|gun|fires/i.test(r) && bats.every(u => u === "PARA")) bats = bats.map(() => "ART");
    return [r, e, bats, [...rs]];
  });
  cols.forEach(c => { c[3] = c[3].map(s => s && s[0] === "@" ? token(s, c) : s).filter(Boolean); });
  const sup = [];
  const combat = (a, b) => (grp(a) === "combat_support") - (grp(b) === "combat_support");
  const support = (a, b) => (grp(b) === "combat_support") - (grp(a) === "combat_support");
  for (const s of t.sup) {
    if (s.n === "@RC") { if (!cols.some(c => c[3].some(r => RECCE.test(r)))) place(cols, "@RC", combat, `${n.code} ${era.from} ${t.name}`); }
    else if (s.n === "@AA") place(cols, "@AA", support, `${n.code} ${era.from} ${t.name}`);
    else if (s.n === "@ARTY") place(cols, "@ARTY", combat, `${n.code} ${era.from} ${t.name}`);
    else sup.push({ ...s });
  }
  const groups = new Set(cols.map(grp));
  if (era.from >= 2014 && (groups.has("armor") || groups.has("mobile")) && !sup.some(s => s.n === "Unmanned Recce Company")) sup.push({ n: "Unmanned Recce Company", o: 1 });
  if (FPV[n.code] && era.from >= FPV[n.code]) place(cols, "@FPV", combat, `${n.code} ${era.from} ${t.name}`);
  // keep only division support the template's battalions allow
  const okSup = sup.filter(s => { const u = byName[s.n]; return !u || !u.abg.length || u.abg.some(g => groups.has(g)); });
  return { ...t, cols, sup: okSup };
}

function check(n, era) {
  const errs = [];
  era.T.forEach((t, i) => {
    const w = `${n.code} ${era.from} #${i + 1} ${t.name}`;
    if (!t.cols || !t.sup) { errs.push(`${w}: missing cols or sup`); return; }
    if (t.cols.length > 5) errs.push(`${w}: more than 5 columns`);
    if (t.sup.length > 16) errs.push(`${w}: more than 16 support slots`);
    const groups = new Set();
    t.cols.forEach((c, j) => {
      const [, , bat, rs] = c, cw = `${w} col ${j + 1}`;
      if (bat.length > 5) errs.push(`${cw}: more than 5 battalions`);
      bat.forEach(b => { if (!U[b]) errs.push(`${cw}: unknown unit ${b}`); });
      if (bat.some(b => U[b] && U[b][2] !== U[bat[0]][2])) errs.push(`${cw}: mixes battalion groups ${bat.map(b => b + "/" + (U[b] || [])[2]).join(" ")}`);
      bat.forEach(b => U[b] && groups.add(U[b][2]));
      if (rs.length > 2) errs.push(`${cw}: more than 2 regiment support`);
      if (rs[0] && bat.length < 2) errs.push(`${cw}: regiment support 1 needs 2 battalions`);
      if (rs[1] && bat.length < 4) errs.push(`${cw}: regiment support 2 needs 4 battalions`);
      rs.forEach(r => { if (!fits(r, c)) errs.push(`${cw}: "${r}" cannot go in a ${grp(c)} column`); });
    });
    t.sup.forEach(s => {
      const u = byName[s.n];
      if (!u || u.kind !== "div") errs.push(`${w}: "${s.n}" is not a division support company`);
      else if (u.abg.length && !u.abg.some(g => groups.has(g))) errs.push(`${w}: "${s.n}" needs ${u.abg.join("/")} battalions`);
    });
  });
  const ids = era.T.map(t => t.id); if (new Set(ids).size !== ids.length) errs.push(`${n.code} ${era.from}: duplicate template ids`);
  return errs;
}


// Army HQ (Outer Limits HQ designer, Thunder at Our Gates): 3 columns of 5 battalions, 10 support slots.
const HQB = { HQI:"hq_infantry", HQM:"hq_Mot_Inf_Bat", HQX:"hq_Mech_Inf_Bat", HQA:"hq_Arm_Inf_Bat" };
const HQTIER = { us:"heavy", uk:"heavy", fr:"heavy", de:"heavy", il:"heavy", kr:"heavy", pl:"heavy", tr:"heavy",
  ru:"mech", cn:"mech", in:"mech", pk:"mech", jp:"mech", it:"mech", es:"mech", nl:"mech", ua:"mech", sa:"mech", tw:"mech",
  ir:"light", sy:"light", iq:"light", kp:"light" };
const NAVAL = new Set(["us", "uk", "fr", "jp", "it", "es", "nl", "tw", "kr", "cn"]);
function hqFor(code) {
  const tier = HQTIER[code], O = 1;
  const T = {
    heavy: { name: "Army Headquarters (armored)", cols: [["HQ security", "Armored", ["HQA", "HQA"]], ["HQ security", "Mechanized", ["HQX", "HQX"]]],
      sup: [["HQ Support Company"], ["HQ Engineer Company"], ["HQ Reconnaissance Company"], ["HQ Logistics Company"], ["HQ Maintenance Company"], ["HQ Air Liaison Company"], ["HQ Heavy Cavalry Company", O], ["HQ Special Operations Company", O]] },
    mech: { name: "Army Headquarters (mechanized)", cols: [["HQ security", "Mechanized", ["HQX", "HQX"]], ["HQ security", "Motorized", ["HQM", "HQM"]]],
      sup: [["HQ Support Company"], ["HQ Engineer Company"], ["HQ Reconnaissance Company"], ["HQ Logistics Company"], ["HQ Maintenance Company"], ["HQ Air Liaison Company"], ["HQ Mechanized Infantry Company", O]] },
    light: { name: "Army Headquarters (infantry)", cols: [["HQ security", "Infantry", ["HQI", "HQI", "HQI"]], ["HQ security", "Motorized", ["HQM"]]],
      sup: [["HQ Support Company"], ["HQ Engineer Company"], ["HQ Reconnaissance Company"], ["HQ Logistics Company"], ["HQ Motorized Infantry Company", O]] }
  }[tier];
  if (!T) return null;
  if (NAVAL.has(code)) T.sup.push(["HQ Naval Liaison Company", O]);
  return { name: T.name, cols: T.cols.map(([r, e, b]) => [r, e, b.map(c => MD[HQB[c]].name)]), sup: T.sup.map(([n, o]) => o ? { n, o: 1 } : { n }) };
}
function checkHQ(code, h) {
  const e = [], w = `${code} HQ`;
  if (!h) return [`${w}: no HQ tier`];
  if (h.cols.length > 3) e.push(`${w}: more than 3 columns`);
  if (h.sup.length > 10) e.push(`${w}: more than 10 support slots`);
  h.cols.forEach(c => { const g = c[2].map(n => byName[n] && byName[n].kind === "hqbat" ? byName[n].group : "?");
    if (c[2].length > 5) e.push(`${w}: column too tall`); if (g.includes("?") || new Set(g).size > 1) e.push(`${w}: bad column ${c[2]}`); });
  h.sup.forEach(s => { if (!byName[s.n] || byName[s.n].kind !== "hq") e.push(`${w}: "${s.n}" is not an HQ support company`); });
  return e;
}

// Turn era definitions into full template lists. A string in an era's T reuses that
// template id from the previous era unchanged. Each template gets st: new / updated / same.
function resolve(n, defs) {
  const eras = [];
  defs.forEach((d, i) => {
    const prev = eras[i - 1];
    const T = i === 0 ? n.T.map(t => convert(n, d, t)) : d.T.map(t => {
      if (typeof t === "string") {
        const p = prev.T.find(x => x.id === t);
        if (!p) throw new Error(`${n.code} ${d.from}: cannot reuse ${t}`);
        return { ...p, st: "same" };
      }
      return { ...convert(n, d, t), st: prev.T.some(x => x.id === t.id) ? "updated" : "new" };
    });
    const gone = prev ? prev.T.filter(p => !T.some(t => t.id === p.id)).map(p => p.name) : [];
    eras.push({ from: d.from, label: d.label, sum: d.sum, plan: d.plan ? 1 : 0, T, gone });
  });
  eras.forEach((e, i) => e.to = i < eras.length - 1 ? eras[i + 1].from - 1 : LAST);
  return eras;
}

const COMMON = [
  "Pick a year with the slider. Armies only change their templates at big reforms, so each year shows the set that was in use then. Eras marked <em>planned</em> are announced reforms that had not finished at the time of writing.",
  "When your game reaches a new era, make its templates first, move divisions onto them, then delete the old ones (the three steps at the top).",
  "Dashed slots marked <em>optional</em> cost army experience. Leave them out first if you run short, and add them later.",
  "Unit names are the ones your game shows, read from the installed mod files. Millennium Dawn New Companies Expanded renames many Millennium Dawn units (Tank Company becomes Tank Battalion, recce platoons become recce companies) and adds Medical Company, Armored Maintenance Company and the Division HQ Companies. Without that mod, the names differ and those companies are missing.",
  "Millennium Dawn has no recon battalion. Recce, anti-tank, air-defence and drone units are companies in the regiment support slots, and each one only fits columns of certain types, so the slot it is shown in matters.",
  "Battalions in one column must be the same type: tanks, IFVs and APCs can share a column, but tanks and artillery cannot. Every template here keeps to that.",
  "Some units need research before they appear in the designer (for example Combat Service Support Battalion, Self-Propelled Air Defence Battery, Mechanized Recce Company). Until then, leave that slot empty.",
  "From 2014, templates with armored or motorized battalions carry an optional Unmanned Recce Company. Ukraine from 2022 and Russia from 2023 also use FPV Drone Companies.",
  "Outer Limits limits: 5 columns of 5 battalions; 2 regiment support slots per column (the first needs 2 battalions in that column, the second needs 4); up to 16 division support slots. The Army HQ designer takes 3 columns and 10 support slots.",
  "Army HQ: Outer Limits ships its own copies of nine HQ units (HQ Support, Engineer, Reconnaissance, Logistics, Maintenance, Naval and Air Liaison, Special Operations and Infantry Security) made for the base game, and your error log shows their equipment does not exist in Millennium Dawn. If one of those shows no equipment or will not deploy, swap it for another HQ company."
];

function hqHTML(n) {
  const h = n.hq, nm = `${n.tag} HQ Army Headquarters`;
  const col = c => `<div class="col"><h3><span>${esc(c[0])}<small>${esc(c[1])}</small></span></h3>${[0, 1, 2, 3, 4].map(i => c[2][i] ? `<div class="s" style="background:#4a5060">${esc(c[2][i])}</div>` : `<div class="s e"></div>`).join("")}</div>`;
  const empty = `<div class="col"><h3><span><small>leave empty</small></span></h3>${'<div class="s e"></div>'.repeat(5)}</div>`;
  return `<section class="t" id="hq"><div class="th"><div><h2><b>HQ</b>${esc(h.name)}<span class="st">Same in every era</span></h2><p class="eg">Made in the Army HQ designer that Outer Limits adds (needs Thunder at Our Gates). It has no regiment support slots.</p></div>
  <label class="ck"><input type="checkbox" data-id="hq"> Built in game</label></div>
  <div class="name">Template name <code>${esc(nm)}</code><button class="copy" data-n="${esc(nm)}">Copy</button></div>
  <div class="d"><div class="sup"><h3>HQ support</h3><ul>${h.sup.map(s => `<li class="${s.o ? "o" : ""}">${esc(s.n)}${s.o ? "<small>optional</small>" : ""}</li>`).join("")}</ul></div>
  <div class="cw"><div class="cols c3">${h.cols.map(col).join("") + empty.repeat(3 - h.cols.length)}</div></div></div></section>`;
}

// Slot names the mod files leave empty.
function slotLabel(s) {
  const F = { fixed_ship_battery_slot: "Main battery", fixed_ship_fire_control_system_slot: "Fire control", fixed_ship_radar_slot: "Radar", fixed_ship_engine_slot: "Engine", ammunition_load_slot: "Ammunition", reload_type_slot: "Loading system" };
  let m;
  if (F[s]) return F[s];
  if ((m = s.match(/^(front|mid|rear)_(\d)_custom_slot$/))) return m[1][0].toUpperCase() + m[1].slice(1) + " slot " + m[2];
  if ((m = s.match(/^special_(?:slot_)?type_(?:slot_)?(\d)$/))) return "Special " + m[1];
  if ((m = s.match(/^fixed_auxiliary_weapon_slot_(\d)$/))) return "Secondary weapon " + m[1];
  return s.replace(/_slot|_type|fixed_/g, " ").replace(/_/g, " ").trim().replace(/^./, c => c.toUpperCase());
}
function page(n) {
  const used = new Set();
  n.eras.forEach(e => e.T.forEach(t => t.cols.forEach(c => c[2].forEach(b => used.add(b)))));
  const Uused = Object.fromEntries(Object.entries(U).filter(([k]) => used.has(k)));
  const notes = [...COMMON, ...(n.notes || [])];
  const nT = n.eras.reduce((s, e) => s + e.T.filter(t => t.st !== "same").length, 0);
  const eq = EQD.nations[n.code] || {}, alt = (EQD.alts || {})[n.code] || {};
  const MN = {}, SL = {};
  [...Object.values(eq), ...Object.values(alt)].forEach(es => es.forEach(e => e.m.forEach(([s, m]) => { MN[m] = EQD.modname[m] || m; SL[s] = EQD.slotname[s] || slotLabel(s); })));
  const search = `Build sheets of ${n.army} division templates for the Hearts of Iron IV mod Millennium Dawn, from 2000 to 2030. A year slider picks the reform era, and each template is drawn as the designer's grid: regiment columns of battalion tiles, regimental support slots and a division support list, with a tick box to mark it built. An Equipment designs tab shows, for the same year, one real tank, vehicle, helicopter, plane and ship design per type with its hull and designer modules. Also called a template guide or order of battle cheat sheet.`;
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(n.title)}</title>
<meta name="claude:search" content="${esc(search)}">
<link rel="preconnect" href="https://fonts.gstatic.com">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0d1320);--ink:light-dark(#111725,#e9edf5);--mut:light-dark(#5b6478,#9aa4b8);--p:${n.p};--a:${n.a};--line:light-dark(#d8dde8,#2a3448);--panel:light-dark(#f2f4f9,#151d2e);--slot:light-dark(#fff,#0f1626)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Barlow,system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(28px,4vw,56px) max(5vw,16px)}
.in{max-width:1240px;margin:0 auto}
h1,h2,h3{font-family:"Barlow Condensed",Barlow,sans-serif;line-height:1.05;margin:0}
header{background:var(--p);color:#fff;border-bottom:8px solid var(--a)}
header h1{font-size:clamp(34px,6vw,52px)}
header p{max-width:66ch;margin:12px 0 0;color:#ffffffdd}
ol.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;padding:0;margin:24px 0 0;list-style:none;counter-reset:s}
ol.steps li{background:#fff1;border:1px solid #fff3;border-radius:8px;padding:12px 14px;counter-increment:s}
ol.steps li::before{content:"Step " counter(s);display:block;font:700 15px "Barlow Condensed",sans-serif;color:#ffffffcc}
.time{background:var(--panel);border-bottom:1px solid var(--line)}
.time .in{padding:18px max(5vw,16px) 16px;padding-inline:0}
.yr{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px}
.yr b{font:700 clamp(44px,7vw,64px)/1 "Barlow Condensed",sans-serif;color:var(--p);min-width:2.3em}
:root[data-theme=dark] .yr b{color:var(--ink)}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .yr b{color:var(--ink)}}
.yr .lab{flex:1 1 300px}
.yr .lab h2{font-size:clamp(24px,3.4vw,32px)}
.yr .lab p{margin:4px 0 0;color:var(--mut);max-width:80ch}
.pl{display:inline-block;font:600 13px Barlow,sans-serif;border:1px dashed currentColor;border-radius:4px;padding:1px 7px;margin-left:8px;vertical-align:middle;color:var(--mut)}
.ctl{display:flex;align-items:center;gap:8px;margin-top:14px}
.ctl input{flex:1;accent-color:var(--p);height:44px}
.ctl button{font:700 22px Barlow,sans-serif;width:44px;height:44px;border-radius:8px;border:1px solid var(--line);background:var(--slot);color:var(--ink);cursor:pointer}
.eras{display:flex;gap:3px;margin-top:6px}
.eras button{flex:var(--w) 1 0;min-height:44px;border:0;border-radius:5px;background:var(--line);color:var(--ink);font:600 13px Barlow,sans-serif;cursor:pointer;padding:4px 6px;text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.eras button.plan{background:repeating-linear-gradient(135deg,var(--line) 0 6px,transparent 6px 10px)}
.eras button.on{background:var(--p);color:#fff}
.chg{margin:10px 0 0;font-size:15px;color:var(--mut)}
nav{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line)}
nav .scroll{display:flex;gap:6px;padding:10px max(5vw,16px);max-width:calc(1240px + 10vw);margin:0 auto}
nav a{flex:none;padding:8px 12px;border-radius:99px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600;font-size:14px;min-height:40px;display:flex;align-items:center;gap:6px}
nav a.done{background:var(--p);color:#fff;border-color:var(--p)}
.scroll{overflow-x:auto}
.key{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:14px;color:var(--mut);margin-bottom:8px}
.key span{display:flex;align-items:center;gap:6px}.key i{width:14px;height:14px;border-radius:3px;display:inline-block}
section.t{border-top:1px solid var(--line);padding-block:36px;scroll-margin-top:64px}
.th{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:baseline;justify-content:space-between}
.th h2{font-size:clamp(28px,4vw,38px)}
.th h2 b{color:var(--p);margin-right:8px}
:root[data-theme=dark] .th h2 b{color:var(--mut)}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .th h2 b{color:var(--mut)}}
.st{font:600 13px Barlow,sans-serif;border-radius:4px;padding:2px 8px;margin-left:10px;vertical-align:middle;border:1px solid var(--line);color:var(--mut)}
.st.new,.st.updated{background:var(--p);border-color:var(--p);color:#fff}
.eg{color:var(--mut);margin:6px 0 0;max-width:80ch}
label.ck{display:flex;align-items:center;gap:10px;font-weight:600;min-height:44px;cursor:pointer;padding:0 14px;border:1px solid var(--line);border-radius:8px}
label.ck input{width:22px;height:22px;accent-color:var(--p)}
.name{display:inline-flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px;background:var(--panel);border-radius:6px;padding:6px 10px;font-size:15px}
.name code{font-weight:600;overflow-wrap:anywhere}
.copy{font:600 13px Barlow,sans-serif;border:1px solid var(--line);background:var(--slot);color:var(--ink);border-radius:5px;padding:4px 10px;cursor:pointer;min-height:32px}
.d{display:grid;grid-template-columns:minmax(0,230px) minmax(0,1fr);gap:16px;margin-top:18px;background:var(--panel);border-radius:10px;padding:14px}
@media(max-width:760px){.d{grid-template-columns:minmax(0,1fr)}.sup{order:2}}
.sup h3,.col h3{font-size:16px;letter-spacing:.2px}
.sup ul{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:5px}
.sup li{background:var(--slot);border:1px solid var(--line);border-radius:5px;padding:6px 9px;font-size:14px;display:flex;justify-content:space-between;gap:8px}
.sup li.o{border-style:dashed;color:var(--mut)}
.sup li small{font-size:13px}
.cols{display:grid;grid-template-columns:repeat(5,minmax(118px,1fr));gap:8px}
.cols.c3{grid-template-columns:repeat(3,minmax(118px,1fr));max-width:560px}
.cw{overflow-x:auto}
.col{display:grid;gap:5px;align-content:start}
.col h3{min-height:3.6em;display:flex;align-items:flex-end}
.col h3 small{display:block;font:500 13px Barlow,sans-serif;color:var(--mut)}
.s{min-height:46px;border-radius:5px;padding:5px 8px;font-size:13.5px;line-height:1.2;font-weight:600;color:#fff;display:flex;align-items:center}
.s.e{background:transparent;border:1px dashed var(--line)}
.rs{font-size:13px;color:var(--mut);margin-top:4px}
.r{min-height:32px;border-radius:5px;border:1px solid var(--line);background:var(--slot);font-size:13px;padding:4px 8px;display:flex;align-items:center}
.r.e{border-style:dashed}
.r.o{border-style:dashed;color:var(--mut)}
.sum{margin:12px 0 0;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:15px}
.sum b{font-family:"Barlow Condensed",sans-serif;font-size:20px;margin-right:4px}
.note{margin:10px 0 0;color:var(--mut);font-size:15px;max-width:80ch}
footer{background:var(--p);color:#ffffffdd}
footer h2{color:#fff;font-size:30px;margin-bottom:10px}
footer ul{margin:0;padding-left:20px;max-width:80ch}
footer li{margin-bottom:6px}
:focus-visible{outline:3px solid var(--a);outline-offset:2px}
.tabs{display:flex;gap:6px;margin-top:14px;flex-wrap:wrap}
.tabs button{font:700 18px "Barlow Condensed",Barlow,sans-serif;min-height:44px;padding:6px 18px;border-radius:8px 8px 0 0;border:1px solid var(--line);border-bottom:0;background:var(--slot);color:var(--ink);cursor:pointer}
.tabs button[aria-selected=true]{background:var(--p);border-color:var(--p);color:#fff}
h2.grp{font-size:clamp(30px,4.4vw,42px);margin-top:28px;padding-bottom:6px;border-bottom:3px solid var(--p);scroll-margin-top:64px}
.mods{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,180px),1fr));gap:6px;align-content:start}
.md{border-radius:5px;padding:6px 9px;font-size:14px;font-weight:600;line-height:1.25;color:#fff;min-height:52px}
.md small{display:block;font-weight:500;font-size:12px;opacity:.85;margin-bottom:2px}
.picks{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.pick{min-height:44px;border:1px solid var(--line);background:var(--slot);color:var(--ink);border-radius:6px;padding:5px 10px;font:600 14px Barlow,sans-serif;text-align:left;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;gap:3px}
.pick.on{border-color:var(--p);box-shadow:inset 0 0 0 2px var(--p)}
.kd{font:600 11.5px Barlow,sans-serif;font-style:normal;padding:1px 6px;border-radius:4px;color:#fff;background:#5a5f68;letter-spacing:.02em}
.kd.in{background:var(--p)}.kd.was{background:transparent;color:var(--mut);border:1px solid var(--line)}
.kd.lost{background:#a0521c}.kd.cancelled{background:#8f2b2b}.kd.proto{background:#5a4580}.kd.concept{background:#5a4580}.kd.export{background:#1f6b6b}
.kd.made{background:transparent;color:var(--mut);border:1px dashed currentColor}
.st.kd{font-size:13px;padding:2px 8px}
.kw{background:#8a2a2a}.ka{background:#3d4f66}.km{background:#3e5c40}.ks{background:#5a4580}.kx{background:#5a5f68}
</style></head><body>
<header class="band"><div class="in">
<h1>${esc(n.h1)}</h1>
<p>${esc(n.intro)}</p>
<ol class="steps" id="steps">
<li>Make all the new templates first. Keep the old ones for now.</li>
<li>Move each division to its new template (select the division, then change its template).</li>
<li>Delete the old templates. Delete stays greyed out while any division still uses one.</li>
</ol>
</div></header>
<div class="time band" style="padding-block:0"><div class="in">
<div class="yr"><b id="yv">2000</b><div class="lab"><h2 id="el"></h2><p id="es"></p></div></div>
<div class="ctl"><button id="dn" aria-label="Previous year">−</button><input type="range" id="yr" min="2000" max="${LAST}" step="1" value="2000" aria-label="Year"><button id="up" aria-label="Next year">+</button></div>
<div class="eras" id="eras"></div>
<p class="chg" id="chg"></p>
<div class="tabs" id="tabs" role="tablist"><button role="tab" data-t="div" aria-selected="true">Division templates</button><button role="tab" data-t="eq" aria-selected="false">Equipment designs</button></div>
</div></div>
<nav><div class="scroll" id="nav"></div></nav>
<main class="band" style="padding-top:20px"><div class="in">
<div class="key" id="key"></div>
<div id="list"></div>
</div></main>
<footer class="band"><div class="in">
<h2>Good to know</h2>
<ul>
${notes.map(x => `<li>${x}</li>`).join("\n")}
</ul>
</div></footer>
<script>
{
const U=${JSON.stringify(Uused)};
const ERAS=${JSON.stringify(n.eras)};
const HQD=${JSON.stringify(n.hq)};
const HQ=${JSON.stringify(hqHTML(n))},HQNAME=${JSON.stringify(n.hq.name)},HQT=${JSON.stringify(n.tag + " HQ Army Headquarters")};
const TAG=${JSON.stringify(n.tag)},KEYNAME=${JSON.stringify(n.store || n.code + "00done")},YKEY=${JSON.stringify(n.code + "year")};
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
let done={};try{done=JSON.parse(localStorage.getItem(KEYNAME)||"{}")}catch(e){}
let year=2000;try{const y=+localStorage.getItem(YKEY);if(y>=2000&&y<=${LAST})year=y}catch(e){}
const save=()=>{try{localStorage.setItem(KEYNAME,JSON.stringify(done));localStorage.setItem(YKEY,year)}catch(e){}};
const eraIx=y=>{let k=0;ERAS.forEach((e,i)=>{if(e.from<=y)k=i});return k};
const did=(t,k)=>k?t.id+"@"+ERAS[k].from:t.id;
const tname=(t,i,k)=>TAG+(k?String(ERAS[k].from).slice(2):"")+" "+String(i+1).padStart(2,"0")+" "+t.name;
const ST={new:"New",updated:"Updated",same:"Unchanged"};
const EQ=${JSON.stringify(eq)},ALT=${JSON.stringify(alt)},MN=${JSON.stringify(MN)},SL=${JSON.stringify(SL)},RL=${JSON.stringify(EQD.roles)},GROUPS=["Ground","Helicopters","Air","Carrier air","Naval"];
const TABKEY=YKEY.replace("year","tab");
let tab="div";try{tab=localStorage.getItem(TABKEY)||"div"}catch(e){}
if(location.hash==="#equipment")tab="eq";
const kind=s=>/armament|weapon|gun|battery|missile|torpedo|mount|hardpoint|ammo|bay|warhead|vls|ciws|cannon|rocket|bomb|atgm|mortar|howitzer/i.test(s)?"kw":/armor|armour|defen|protect|countermeasure/.test(s)?"ka":/engine|suspension|propulsion|power/.test(s)?"km":/radar|sensor|avionic|fire_control|sonar|cockpit|guidance/.test(s)?"ks":"kx";
const eqAt=(es,y)=>{let e=null,i=-1;es.forEach((x,j)=>{if(x.y<=y){e=x;i=j}});return [e,i]};
const KL={lost:"Lost competition",cancelled:"Cancelled",proto:"Prototype",concept:"Concept",export:"Export model",made:"Made up"};
const CN={USA:"United States",SOV:"Russia",CHI:"China",ENG:"United Kingdom",FRA:"France",GER:"Germany",TUR:"Turkey",PER:"Iran",ISR:"Israel",RAJ:"India",PAK:"Pakistan",JAP:"Japan",KOR:"South Korea",POL:"Poland",ITA:"Italy",SPR:"Spain",HOL:"Netherlands",UKR:"Ukraine",SYR:"Syria",IRQ:"Iraq",SAU:"Saudi Arabia",NKO:"North Korea",TAI:"Taiwan",CZE:"Czech Republic",SWE:"Sweden",CAN:"Canada",SWI:"Switzerland",AUS:"Australia",BLR:"Belarus"};
const sel={};
// Every design of one type for the slider's period k: those in service then, then the others.
function opts(code,es,k){
 const a=ERAS[k].from,b=ERAS[k].to,live=[];let before=null;
 es.forEach(e=>{if(e.y<=a)before=e;else if(e.y<=b&&e.n)live.push(e)});
 return (before&&before.n?[before]:[]).concat(live).map(e=>Object.assign({},e,{k:"in"})).concat((ALT[code]||[]).filter(x=>x.p===k));
}
function eqSection(code,es){
 const k=eraIx(year),list=opts(code,es,k);if(!list.length)return "";
 const [cur,ci]=eqAt(es,year),lab=RL[code][0],key=code+"@"+k;
 const def=list.find(x=>x.k==="in"&&cur&&cur.n&&x.n===cur.n)||list[0];
 const e=list.find(x=>x.n===sel[key])||def,isIn=e.k==="in",id="eq:"+e.n;
 const tag=x=>x.k!=="in"?'<i class="kd '+x.k+'">'+KL[x.k]+'</i>':cur&&x.n===cur.n?'<i class="kd in">In service</i>':'<i class="kd was">'+(x.y>year?"From "+x.y:"Until "+((es.find(z=>z.y>x.y)||{}).y||""))+'</i>';
 const picks='<div class="picks" role="group" aria-label="Designs in this period">'+list.map(x=>'<button class="pick'+(x===e?" on":"")+'" aria-pressed="'+(x===e)+'" data-c="'+code+'" data-k="'+key+'" data-n="'+esc(x.n)+'">'+esc(x.n)+tag(x)+'</button>').join("")+'</div>';
 let status,src;
 if(isIn){
  status=cur&&e.n===cur.n?(e.y>2000?(e.y===year?'<span class="st new">New in '+e.y+'</span>':'<span class="st">Since '+e.y+'</span>'):""):'<span class="st">'+(e.y>year?"From "+e.y:"Earlier in this period")+'</span>';
  src=e.src==="start"?(e.m.length?"Millennium Dawn's own design, in service at the start":"In service at the start. Millennium Dawn gives it no designer modules (a fixed model)"):e.src==="md"?"Millennium Dawn's own design (from a focus or decision)":"Suggested design: "+(e.base?"the modules of "+esc(e.base)+", ":"")+"moved to the newest hull and modules unlocked by "+Math.min(e.y,2030);
 }else{
  status='<span class="st kd '+e.k+'">'+KL[e.k]+(e.k!=="made"?" · "+e.y:"")+'</span>';
  src=esc(e.nt)+(e.k!=="made"?" Design suggested from "+(e.base?"the "+esc(e.base):"designs of the time")+", with "+(e.k==="export"?"older":"rival makers'")+" modules":"");
 }
 const tiles=e.m.map(([s,m])=>'<div class="md '+kind(s.replace(/_\\d*_?custom_slot|_slot.*$/,'')+' '+m)+'"><small>'+esc(SL[s]||s)+'</small>'+esc(MN[m]||m)+'</div>').join("");
 const side='<div class="sup"><h3>Hull</h3><ul><li>'+esc(e.hn||"—")+(e.hy?"<small>"+e.hy+"</small>":"")+'</li></ul>'+
  (e.maker?'<h3 style="margin-top:12px">Built by</h3><ul><li>'+esc(CN[e.maker]||e.maker)+'</li></ul>':"")+
  (isIn&&e.o&&e.o.length&&e.src==="start"?'<h3 style="margin-top:12px">Also in service</h3><ul>'+e.o.map(o=>'<li class="o">'+esc(o[0])+'<small>'+o[1]+'</small></li>').join("")+'</ul>':"")+'</div>';
 const next=cur&&cur.n?es[ci+1]:null;
 return '<section class="t" id="eq-'+code+'"><div class="th"><div><h2><b>'+esc(lab)+'</b>'+esc(e.n)+(e.plan?'<span class="pl">planned</span>':"")+status+'</h2><p class="eg">'+src+(/[.!?]$/.test(src)?"":".")+'</p></div>'+
  '<label class="ck"><input type="checkbox" data-id="'+esc(id)+'" '+(done[id]?"checked":"")+'> Built in game</label></div>'+picks+
  '<div class="name">Design name <code>'+esc(e.n)+'</code><button class="copy" data-n="'+esc(e.n)+'">Copy</button></div>'+
  '<div class="d">'+side+'<div class="mods">'+(tiles||'<p class="eg">No designer modules: pick this model in the production menu.</p>')+'</div></div>'+
  (!cur||!cur.n?'<p class="note">Not in service in '+year+'.</p>':next?'<p class="note">'+(next.n?'Next in service: '+esc(next.n)+' in '+next.y+(next.plan?" (planned)":""):'Retired in '+next.y)+'.</p>':"")+'</section>';
}
function drawEq(){
 const parts=GROUPS.map(g=>{const s=Object.keys(RL).filter(c=>RL[c][1]===g&&(EQ[c]||ALT[c])).map(c=>eqSection(c,EQ[c]||[])).join("");return s?'<h2 class="grp" id="g-'+g.replace(/ /g,"")+'">'+g+'</h2>'+s:""});
 $("key").innerHTML='<span><i class="kw"></i>Weapons</span><span><i class="ka"></i>Armour and defence</span><span><i class="km"></i>Engine and mobility</span><span><i class="ks"></i>Sensors and electronics</span><span><i class="kx"></i>Other</span>';
 $("list").innerHTML=parts.join("")||'<p class="eg">No designs for this year.</p>';
 $("nav").innerHTML=GROUPS.filter(g=>$("g-"+g.replace(/ /g,""))).map(g=>'<a href="#g-'+g.replace(/ /g,"")+'">'+g+'</a>').join("");
}
function setTab(t){tab=t;try{localStorage.setItem(TABKEY,t)}catch(e){}
 document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));
 $("steps").hidden=t!=="div";draw()}


const col=c=>{
 const [role,ex,bat,rs]=c, n=bat.length;
 const slots=[0,1,2,3,4].map(i=>bat[i]?\`<div class="s" style="background:\${U[bat[i]][1]}">\${esc(U[bat[i]][0])}</div>\`:\`<div class="s e"></div>\`).join("");
 const reg=[0,1].map(i=>{const ok=i==0?n>=2:n>=4;return rs[i]?\`<div class="r o">\${esc(rs[i])} · optional</div>\`:\`<div class="r e">\${ok?"":"locked"}</div>\`}).join("");
 return \`<div class="col"><h3><span>\${esc(role)}\${ex?\`<small>\${esc(ex)}</small>\`:""}</span></h3>\${slots}<div class="rs">Regiment support</div>\${reg}</div>\`;
};
const empty=\`<div class="col"><h3><span><small>leave empty</small></span></h3>\${'<div class="s e"></div>'.repeat(5)}</div>\`;

const nav=k=>$("nav").innerHTML=ERAS[k].T.map((t,i)=>\`<a href="#\${t.id}" class="\${done[did(t,k)]?"done":""}">\${i+1}. \${esc(t.name)}</a>\`).join("")+\`<a href="#hq" class="\${done.hq?"done":""}">HQ. Army HQ</a>\`;

function draw(){
 const k=eraIx(year),E=ERAS[k];
 $("yv").textContent=year;$("yr").value=year;
 $("el").innerHTML=esc(E.label)+(E.plan?'<span class="pl">planned</span>':"");
 $("es").textContent=E.from+"–"+E.to+". "+E.sum;
 $("eras").innerHTML=ERAS.map((e,i)=>\`<button style="--w:\${e.to-e.from+1}" class="\${i==k?"on":""} \${e.plan?"plan":""}" data-y="\${e.from}" title="\${esc(e.label)} (\${e.from}–\${e.to})" aria-pressed="\${i==k}">\${e.from}</button>\`).join("");
 const nw=E.T.filter(t=>t.st=="new").length,up=E.T.filter(t=>t.st=="updated").length;
 $("chg").textContent=k?\`Since \${ERAS[k-1].from}: \${nw} new, \${up} updated, \${E.T.length-nw-up} unchanged\${E.gone.length?". Retired: "+E.gone.join(", "):""}.\`:\`\${E.T.length} templates at the start of the game.\`;
 if(tab==="eq"){drawEq();return}
 const used=new Set();E.T.forEach(t=>t.cols.forEach(c=>c[2].forEach(b=>used.add(b))));
 $("key").innerHTML=Object.entries(U).filter(([u])=>used.has(u)).map(([u,[l,c]])=>\`<span><i style="background:\${c}"></i>\${esc(l)}</span>\`).join("");
 $("list").innerHTML=E.T.map((t,i)=>{
  const tot={};t.cols.forEach(c=>c[2].forEach(b=>tot[b]=(tot[b]||0)+1));
  const cols=t.cols.map(col).join("")+empty.repeat(5-t.cols.length), id=did(t,k), nm=tname(t,i,k);
  return \`<section class="t" id="\${t.id}"><div class="th"><div><h2><b>\${i+1}</b>\${esc(t.name)}\${k&&t.st?\`<span class="st \${t.st}">\${ST[t.st]}</span>\`:""}</h2><p class="eg">\${esc(t.eg)}</p></div>
  <label class="ck"><input type="checkbox" id="ck-\${esc(id)}" data-id="\${esc(id)}" \${done[id]?"checked":""}> Built in game</label></div>
  <div class="name">Template name <code>\${esc(nm)}</code><button class="copy" data-n="\${esc(nm)}">Copy</button></div>
  <div class="d"><div class="sup"><h3>Division support</h3><ul>\${t.sup.map(s=>\`<li class="\${s.o?"o":""}">\${esc(s.n)}\${s.o?"<small>optional</small>":""}</li>\`).join("")}</ul></div>
  <div class="cw"><div class="cols">\${cols}</div></div></div>
  <div class="sum">\${Object.entries(tot).map(([u,v])=>\`<span><b>\${v}×</b>\${esc(U[u][0])}</span>\`).join("")}</div>
  \${t.note?\`<p class="note">\${esc(t.note)}</p>\`:""}</section>\`}).join("")+HQ;
 const hb=document.querySelector('[data-id="hq"]');if(hb)hb.checked=!!done.hq;
 nav(k);
}
const setY=y=>{const old=eraIx(year);year=Math.max(2000,Math.min(${LAST},y));save();if(eraIx(year)!==old||tab==="eq")draw();else{$("yv").textContent=year;$("yr").value=year;$("es").textContent=ERAS[old].from+"–"+ERAS[old].to+". "+ERAS[old].sum}};
document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===tab));$("steps").hidden=tab!=="div";
draw();
$("list").addEventListener("click",e=>{const b=e.target.closest(".pick");if(!b)return;sel[b.dataset.k]=b.dataset.n;const c=b.dataset.c;$("eq-"+c).outerHTML=eqSection(c,EQ[c]||[]);const p=[...$("eq-"+c).querySelectorAll(".pick")].find(x=>x.dataset.n===b.dataset.n);if(p)p.focus()});
$("tabs").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setTab(b.dataset.t)});
$("yr").addEventListener("input",e=>setY(+e.target.value));
$("dn").addEventListener("click",()=>setY(year-1));
$("up").addEventListener("click",()=>setY(year+1));
$("eras").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setY(+b.dataset.y)});
document.addEventListener("change",e=>{const id=e.target.dataset.id;if(!id)return;done[id]=e.target.checked;save();if(tab==="div")nav(eraIx(year))});
document.addEventListener("click",async e=>{const b=e.target.closest(".copy");if(!b)return;try{await navigator.clipboard.writeText(b.dataset.n);b.textContent="Copied"}catch(x){b.textContent="Select and copy"}setTimeout(()=>b.textContent="Copy",1500)});
addEventListener("claude:export",e=>e.detail.setRows("#list",ERAS.flatMap((E,k)=>E.T.map((t,i)=>({Era:E.from+"–"+E.to+" "+E.label,Template:tname(t,i,k),Status:k?ST[t.st]:"Start",Columns:t.cols.map((c,j)=>\`Col \${j+1} \${c[0]}\${c[1]?" ("+c[1]+")":""}: \${c[2].map(b=>U[b][0]).join(", ")}\${c[3].length?" + regiment support: "+c[3].join(", "):""}\`).join(" | "),"Division support":t.sup.map(s=>s.n+(s.o?" (optional)":"")).join(", "),Built:done[did(t,k)]?"yes":"no"}))).concat([{Era:"All eras",Template:HQT,Status:"Army HQ",Columns:HQD.cols.map((c,j)=>"Col "+(j+1)+" "+c[0]+" ("+c[1]+"): "+c[2].join(", ")).join(" | "),"Division support":HQD.sup.map(s=>s.n+(s.o?" (optional)":"")).join(", "),Built:done.hq?"yes":"no"}])));
}
</script>
</body></html>
`;
}

const dataDir = path.join(__dirname, "data"), eraDir = path.join(dataDir, "eras"), outDir = path.join(__dirname, "out");
fs.mkdirSync(outDir, { recursive: true });
let all = [], extra = {}, errs = [];
for (const f of fs.readdirSync(dataDir).filter(f => f.endsWith(".js") && f !== "h.js")) all.push(...require(path.join(dataDir, f)));
if (fs.existsSync(eraDir)) for (const f of fs.readdirSync(eraDir).filter(f => f.endsWith(".js"))) Object.assign(extra, require(path.join(eraDir, f)));
const only = process.argv[2];
for (const n of all) {
  if (only && n.code !== only) continue;
  const defs = extra[n.code] || [{ from: 2000, label: "Start of the game", sum: "The army as it stood at the January 2000 start." }];
  try { n.eras = resolve(n, defs); } catch (e) { errs.push(e.message); continue; }
  n.eras.forEach(e => errs.push(...check(n, e)));
  n.hq = hqFor(n.code); errs.push(...checkHQ(n.code, n.hq));
  n.h1 = n.h1.replace(/ 2000:/, " 2000–2030:");
  n.title = n.title.replace(/ 2000 /, " 2000–2030 ");
  n.intro = `Templates for the Recruit & Deploy designer in Millennium Dawn with Outer Limits, for the ${n.army} from the 2000 start to 2030. Pick a year below to see the templates in use then. Each picture is laid out like the designer: build the columns left to right, fill the support list, then name it. One column is one battalion or regiment, and each tile is one company or squadron.`;
  fs.writeFileSync(path.join(outDir, n.code + ".html"), page(n));
  console.log(n.code.padEnd(4), n.eras.map(e => `${e.from}:${e.T.length}`).join("  "));
}
if (process.env.DROPS) console.log(DROPS.join("\n"));
if (errs.length) { console.error("PROBLEMS:\n" + errs.join("\n")); process.exit(1); }
