// Builds out/equipment.html (or with "pages" docs/equipment.html): every ground, air, naval and
// missile equipment type in the playset, from data/md-equipment.json (tools/scan_equipment.py).
const fs = require("fs"), path = require("path");
const PAGES = process.argv[2] === "pages";
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "md-equipment.json"), "utf8"));
const E = D.equipment, R = D.roles;
const HUB = PAGES ? "./" : "https://claude.ai/artifact/K4YR5E2h2i1gZWouegoeXx";
const MD = "2777392649";
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const modName = m => (D.mods[m] || m).replace(/^Millennium Dawn: A Modern Day Mod$/, "Millennium Dawn");

// What the game calls each designer slot; the few without a name in the files get one here.
const SLOT_FALLBACK = { fixed_ship_battery_slot: "Main battery", fixed_ship_fire_control_system_slot: "Fire control",
  fixed_ship_radar_slot: "Radar", fixed_ship_engine_slot: "Engine" };
const slotName = s => D.slotloc[s] || SLOT_FALLBACK[s] || (() => {
  let m;
  if ((m = s.match(/^(front|mid|rear)_(\d)_custom_slot$/))) return `${m[1][0].toUpperCase() + m[1].slice(1)} slot ${m[2]}`;
  if ((m = s.match(/^special_slot_type_(\d)$/))) return `Special slot ${m[1]}`;
  if ((m = s.match(/^fixed_auxiliary_weapon_slot_(\d)$/))) return `Secondary weapon ${m[1]}`;
  if ((m = s.match(/^fixed_drone_doc_slot_(\d)$/))) return `Drone slot ${m[1]}`;
  return s.replace(/_/g, " ");
})();
const catName = c => D.catloc[c] || { module_sub_power_source_category: "Submarine power source", helicopter_chassis_type: "Helicopter chassis" }[c] || c.replace(/_/g, " ");

// Hulls the mod leaves without a name get one from their base type and year ("Light Walker Tank 2045").
const unnamed = (k, v) => { const p = R[v.parent] || E[v.parent]; return `${(p && p.name) || k}${v.year ? " " + v.year : ""}`; };
const variantsOf = id => Object.entries(E).filter(([, v]) => v.parent === id && !v.arch)
  .map(([k, v]) => ({ k, n: (v.name || unnamed(k, v)).replace(new RegExp(" \\(" + v.year + "\\)$"), ""), y: v.year ? +v.year : null, f: v.file, m: v.mod }))
  .sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || a.n.localeCompare(b.n));

// The page layout: section → designer group → types. A type is an equipment archetype
// (its own slots) or a role from duplicate_archetypes (shares its base's slots).
const T = (id, extra = {}) => ({ id, ...extra });
const SECTIONS = [
  ["ground", "Ground", [
    ["Tank designer", "Tracked and wheeled armour. One design screen: the role you pick (tank, IFV, APC and so on) sets which battalions use the design.", [
      T("medium_tank_chassis"), T("medium_tank_destroyer_chassis"), T("medium_tank_flame_chassis"), T("medium_tank_amphibious_chassis"),
      T("medium_tank_artillery_chassis"), T("medium_tank_rocket_chassis"), T("medium_tank_aa_chassis")]],
    ["Walkers (future tech)", "Late-game walker tanks, also in the tank designer. Their hulls start in 2030.", [
      T("super_heavy_tank_chassis"), T("super_heavy_tank_destroyer_chassis"), T("super_heavy_tank_artillery_chassis")]],
    ["Vehicles without a designer", "Researched as fixed models: each tech gives the next one.", [
      T("util_vehicle_type"), T("heavy_util_vehicle_type"), T("land_drone_equipment_type")]],
    ["Other land equipment", "Not vehicles, but every battalion needs some of these.", [
      T("infantry_weapons_type"), T("L_AT_Equipment"), T("H_AT_Equipment"), T("AA_Equipment"), T("artillery_equipment"), T("cnc_equipment_type"),
      T("train_equipment")]],
    ["Exoskeletons and mechs (future tech)", "Late-game Millennium Dawn content.", [T("HACS_equipment"), T("CHIMERA_equipment")]],
  ]],
  ["air", "Air", [
    ["Helicopters", "Built in the tank designer, not the plane designer.", [T("heavy_tank_chassis"), T("heavy_tank_amphibious_chassis")]],
    ["Light airframes", "", [T("small_plane_airframe"), T("small_plane_strike_airframe"), T("small_plane_cas_airframe"), T("small_plane_naval_bomber_airframe"), T("small_plane_suicide_airframe")]],
    ["Medium airframes", "", [T("medium_plane_airframe"), T("medium_plane_fighter_airframe"), T("medium_plane_cas_airframe"), T("medium_plane_maritime_patrol_airframe"), T("medium_plane_air_transport_airframe"), T("medium_plane_suicide_airframe")]],
    ["Large airframes", "", [T("large_plane_airframe"), T("large_plane_awacs_airframe"), T("large_plane_maritime_patrol_airframe"), T("large_plane_air_transport_airframe"), T("large_plane_cas_airframe")]],
    ["Carrier airframes", "Versions of the light and medium airframes that can fly from carriers.", [
      T("cv_small_plane_airframe"), T("cv_small_plane_strike_airframe"), T("cv_small_plane_cas_airframe"), T("cv_small_plane_naval_bomber_airframe"), T("cv_small_plane_suicide_airframe"),
      T("cv_medium_plane_airframe"), T("cv_medium_plane_fighter_airframe"), T("cv_medium_plane_cas_airframe"), T("cv_medium_plane_maritime_patrol_airframe"), T("cv_medium_plane_scout_airframe"), T("cv_medium_plane_air_transport_airframe")]],
    ["Arsenal birds (future tech)", "", [T("mothership_equipment"), T("mothership_strike_airframe"), T("mothership_naval_bomber_airframe")]],
  ]],
  ["naval", "Naval", [
    ["Surface combatants", "", [T("patrol_boat"), T("corvette"), T("stealth_corvette"), T("frigate"), T("stealth_frigate"), T("heavy_frigate"),
      T("destroyer"), T("stealth_destroyer"), T("cruiser"), T("battle_cruiser"), T("battleship")]],
    ["Aviation ships", "", [T("helicopter_operator"), T("carrier")]],
    ["Submarines", "", [T("attack_submarine"), T("missile_submarine")]],
    ["Support ships", "", [T("support_ship_hull"), T("repair_ship_hull"), T("support_ship_mtg_hull"), T("repair_ship_mtg_hull"), T("floating_harbor_equipment"), T("convoy")]],
  ]],
  ["missiles", "Missiles", [
    ["Missile Designer", "Missiles you design yourself, from the MD Missile Designer mod.", [
      T("sc_cruise_missile_frame"), T("sc_ballistic_missile_frame"), T("sc_nirbm_missile_frame"), T("sc_nuclear_missile_frame"),
      T("sc_hypersonic_missile_frame"), T("sc_sam_missile_frame"), T("sc_suicide_drone_frame")]],
    ["Fixed missiles", "Millennium Dawn's own missile techs.", [
      T("guided_missile_equipment"), T("hypersonic_missile_equipment"), T("ballistic_missile_equipment"), T("nuclear_ballistic_missile_equipment"),
      T("nuclear_missile_equipment"), T("sam_missile_equipment")]],
  ]],
];

// What each mod changes, found by comparing its files with Millennium Dawn's.
const CHANGES = {
  "3837384340": "Replaces the airframe file and adds a Cockpit slot to every airframe.",
  "3836822655": "Replaces the ship hull file and adds Missile Magazine 2, 3 and 4 slots to attack and missile submarines.",
  "3372689242": "Adds the Modular Support Ship Hull and Modular Repair Ship Hull.",
  "3836830659": "Adds seven missile designs: cruise, ballistic, theatre nuclear, strategic, hypersonic, surface-to-air and suicide drone.",
};
const LOOKS = [["3562685596", "new tank models"], ["3562097190", "new plane models"], ["3837370448", "two plane models and their scripts"],
  ["3670830426", "decisions to buy aircraft from other countries"]];

const seen = new Set();
let nTypes = 0, nHulls = 0;
const card = t => {
  const e = E[t.id], r = R[t.id];
  if (!e && !r) throw new Error("unknown type " + t.id);
  seen.add(t.id); nTypes++;
  const base = r ? E[r.base] : e;
  const name = (r ? r.name : e.name) || t.id;
  const mod = r ? r.mod : e.mod;
  const own = variantsOf(t.id); nHulls += own.length;
  const hulls = own.length ? own : (r ? [] : []);
  const slots = Object.entries(base.slots || {});
  const used = D.used[t.id] || [];
  const k = [name, t.id, r ? base.name : "", modName(mod), ...used].join(" ").toLowerCase();
  const chips = hulls.map(h => `<li data-y="${h.y ?? ""}"><b>${esc(h.n)}</b>${h.y ? `<span>${h.y}</span>` : ""}</li>`).join("");
  return `<article class="ty" data-k="${esc(k)}">
<div class="th"><h4>${esc(name)}</h4>${r ? `<span class="tag">role of ${esc(base.name)}</span>` : `<span class="tag base">${slots.length ? "base design" : "fixed model"}</span>`}${mod !== MD ? `<span class="tag mod">${esc(modName(mod))}</span>` : ""}</div>
${hulls.length ? `<p class="now" aria-live="polite"></p><ul class="hulls">${chips}</ul>`
  : r ? `<p class="mut">No hulls of its own: designs use the ${esc(base.name)} hulls.</p>` : `<p class="mut">No models listed.</p>`}
${slots.length ? `<details><summary>${r ? `Designer slots (same as ${esc(base.name)})` : "Designer slots"}: ${slots.length}</summary><ul class="slots">${slots.map(([s, b]) =>
  `<li><b>${esc(slotName(s))}</b>${b.req ? ' <em>required</em>' : ""}${b.cats.length ? `: ${[...new Set(b.cats.map(catName))].map(esc).join(", ")}` : ""}</li>`).join("")}</ul></details>` : ""}
${used.length ? `<details><summary>Used by ${used.length} unit${used.length > 1 ? "s" : ""}</summary><p class="used">${used.map(esc).join(", ")}</p></details>` : ""}
</article>`;
};

const body = SECTIONS.map(([id, title, groups]) => {
  const inner = groups.map(([g, note, types]) => `<div class="grp"><h3>${g}</h3>${note ? `<p class="gn">${note}</p>` : ""}<div class="grid">${types.map(card).join("\n")}</div></div>`).join("\n");
  return `<section id="${id}"><h2>${title}</h2>${inner}</section>`;
}).join("\n");

// Anything the scan found that the layout above leaves out (other than test, space and zombie content).
const SKIP = /^(zombie|space_|Missile$|convoy_|fake)/;
const missed = [...Object.entries(E).filter(([k, v]) => v.arch && !seen.has(k) && !SKIP.test(k)).map(([k]) => k), ...Object.keys(R).filter(k => !seen.has(k))];
if (missed.length) { console.error("Not on the page:", missed.join(", ")); process.exitCode = 1; }

const year0 = 2000, year1 = 2030;
const html = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Millennium Dawn equipment types</title>
<meta name="claude:search" content="Every ground, air, naval and missile equipment type in a Hearts of Iron IV Millennium Dawn playset, read from the installed mod files: tank designer roles, helicopters, airframes and their roles, ship hulls, support ships and missile designs, with the hulls available in each year from 2000 to 2030, the designer slots, the units that use each type and which mod adds or changes it.">
<link rel="preconnect" href="https://fonts.gstatic.com">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0d1320);--ink:light-dark(#111725,#e9edf5);--mut:light-dark(#5b6478,#9aa4b8);--line:light-dark(#d8dde8,#2a3448);--panel:light-dark(#f2f4f9,#151d2e);--hd:#2a3a2c;--ac:#c9a227;--acd:light-dark(#8a6d0b,#e0bf4f)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Barlow,system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(28px,4vw,56px) max(5vw,16px)}
.in{max-width:1240px;margin:0 auto}
h1,h2,h3,h4{font-family:"Barlow Condensed",Barlow,sans-serif;line-height:1.05;margin:0}
header{background:var(--hd);color:#fff;border-bottom:8px solid var(--ac)}
header h1{font-size:clamp(36px,6vw,52px)}
header p{max-width:70ch;margin:12px 0 0;color:#ffffffdd}
.tabs{display:flex;gap:6px;margin-bottom:22px;flex-wrap:wrap}
.tabs a{color:#fff;text-decoration:none;font-weight:600;padding:8px 16px;border-radius:99px;border:1px solid #ffffff55;min-height:40px;display:flex;align-items:center}
.tabs a[aria-current=page]{background:var(--ac);border-color:var(--ac);color:#1b1b1b}
.stats{display:flex;flex-wrap:wrap;gap:12px 36px;margin-top:22px}
.stats b{display:block;font:700 clamp(34px,5vw,46px)/1 "Barlow Condensed",sans-serif;color:var(--ac)}
.stats span{color:#ffffffcc;font-size:15px}
nav{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line)}
nav .bar{display:flex;flex-wrap:wrap;gap:8px 10px;padding:10px max(5vw,16px);max-width:calc(1240px + 10vw);margin:0 auto;align-items:center}
nav a{padding:8px 14px;border-radius:99px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600;font-size:14px;min-height:40px;display:flex;align-items:center}
.yr{display:flex;align-items:center;gap:10px;margin-left:auto;font-weight:600}
.yr input{width:min(46vw,220px);accent-color:var(--ac)}
.yr output{font:700 22px "Barlow Condensed",sans-serif;min-width:3ch}
nav input[type=search]{font:16px Barlow,sans-serif;min-height:40px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--ink);width:min(100%,220px)}
@media(max-width:900px){nav{position:static}.yr{margin-left:0}}
section{padding-block:26px;scroll-margin-top:70px}
section h2{font-size:clamp(30px,4.4vw,42px);margin-bottom:4px}
.grp{margin-top:22px}
.grp h3{font-size:26px}
.gn{margin:4px 0 0;color:var(--mut);max-width:80ch}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:12px;margin-top:12px}
.ty{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:14px 16px;font-size:15px}
.th{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:baseline;margin-bottom:8px}
.th h4{font-size:24px;margin-right:auto}
.tag{font-size:13px;font-weight:600;border:1px solid var(--line);border-radius:4px;padding:1px 7px;color:var(--mut)}
.tag.base{border-color:var(--hd);color:var(--ink)}
.tag.mod{background:var(--ac);border-color:var(--ac);color:#1b1b1b}
.now{margin:0 0 8px;font-weight:600}
.now .none{color:var(--mut);font-weight:500}
.mut{color:var(--mut);margin:0 0 6px}
.hulls{list-style:none;padding:0;margin:0 0 8px;display:flex;flex-wrap:wrap;gap:5px}
.hulls li{display:flex;gap:6px;align-items:baseline;border:1px solid var(--line);border-radius:6px;padding:2px 8px;background:var(--bg);font-size:14px}
.hulls li b{font-weight:600}
.hulls li span{color:var(--mut);font-size:13px}
.hulls li.later{opacity:.45;border-style:dashed}
.hulls li.newest{border:2px solid var(--ac);padding:1px 7px}
details{margin-top:6px}
summary{cursor:pointer;font-weight:600;min-height:32px;display:flex;align-items:center}
.slots{margin:4px 0 0;padding-left:18px;color:var(--mut)}
.slots b{color:var(--ink);font-weight:600}
.slots em{font-style:normal;font-size:12px;border:1px solid var(--line);border-radius:3px;padding:0 4px}
.used{margin:4px 0 0;color:var(--mut)}
.nomatch{display:none;color:var(--mut)}
footer{background:var(--hd);color:#ffffffdd}
footer h2{color:#fff;font-size:30px;margin-bottom:10px}
footer ul{margin:0;padding-left:20px;max-width:84ch}
footer li{margin-bottom:6px}
footer b{color:#fff}
:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
</style></head><body>
<header class="band"><div class="in">
<div class="tabs" role="navigation" aria-label="Site"><a href="${HUB}">Division templates</a><a href="${PAGES ? "equipment.html" : "#"}" aria-current="page">Equipment types</a></div>
<h1>Millennium Dawn: every ground, air and naval equipment type</h1>
<p>Read from the mod files in the playset, after load order: what each designer can build, the hulls and airframes it can use, and which mod adds or changes it. Pick a year to see which hulls you could have by then.</p>
<div class="stats"><div><b>${nTypes}</b><span>types and roles</span></div><div><b>${nHulls}</b><span>hulls and models</span></div><div><b>${Object.keys(D.files).length}</b><span>equipment files read</span></div></div>
</div></header>
<nav><div class="bar">${SECTIONS.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("")}
<label class="yr">Year <input id="y" type="range" min="${year0}" max="${year1}" step="1" value="${year0}"><output id="yo" for="y">${year0}</output></label>
<input id="q" type="search" placeholder="Find a type or unit" aria-label="Find a type or unit"></div></nav>
<main class="band" style="padding-top:8px"><div class="in">
${body}
<p class="nomatch" id="none">Nothing matches that search.</p>
</div></main>
<footer class="band"><div class="in">
<h2>Where this comes from</h2>
<ul>
<li>Millennium Dawn's equipment files replace the base game's, so everything here is Millennium Dawn's unless it carries a mod tag.</li>
${Object.entries(CHANGES).map(([m, t]) => `<li><b>${esc(modName(m))}</b>: ${t}</li>`).join("\n")}
<li>${LOOKS.map(([m, t]) => `<b>${esc(modName(m))}</b> adds ${t}`).join("; ")}. None of them add new equipment types.</li>
<li>A role (for example IFV or Light Tank) is built on its base design's screen and has the same slots. Picking the role decides which battalions can use the design.</li>
<li>Years are when each hull's tech is dated in the files. Your research speed decides when you actually get it.</li>
</ul>
</div></footer>
<script>
{
const y=document.getElementById("y"),yo=document.getElementById("yo"),q=document.getElementById("q"),K="md-eq-year";
const cards=[...document.querySelectorAll(".ty")],grps=[...document.querySelectorAll(".grp")];
const set=v=>{yo.value=v;
 cards.forEach(c=>{const lis=[...c.querySelectorAll(".hulls li")];if(!lis.length)return;let best=null;
  lis.forEach(li=>{const d=li.dataset.y,ok=!d||+d<=v;li.classList.toggle("later",!ok);li.classList.remove("newest");if(ok&&d&&(best===null||+d>best))best=+d});
  const top=best===null?[]:lis.filter(li=>+li.dataset.y===best);top.forEach(li=>li.classList.add("newest"));
  const p=c.querySelector(".now");if(!p)return;
  if(top.length)p.textContent="Newest in "+v+": "+top.map(li=>li.querySelector("b").textContent).join(", ")+" ("+best+")";
  else{const f=lis.find(li=>li.dataset.y);p.innerHTML='<span class="none">'+(f?"First hull in "+f.dataset.y:"No dated hulls")+"</span>"}});
 try{localStorage.setItem(K,v)}catch(e){}};
let v0=${year0};try{v0=+localStorage.getItem(K)||v0}catch(e){}
y.value=Math.min(${year1},Math.max(${year0},v0));set(+y.value);
y.addEventListener("input",()=>set(+y.value));
q.addEventListener("input",()=>{const v=q.value.trim().toLowerCase();let any=0;
 cards.forEach(c=>{const ok=!v||c.dataset.k.includes(v);c.style.display=ok?"":"none";any+=ok});
 grps.forEach(g=>g.style.display=[...g.querySelectorAll(".ty")].some(c=>c.style.display!=="none")?"":"none");
 document.querySelectorAll("main section").forEach(s=>s.style.display=[...s.querySelectorAll(".grp")].some(g=>g.style.display!=="none")?"":"none");
 document.getElementById("none").style.display=any?"none":"block"});
}
</script>
</body></html>
`;
const dest = PAGES ? path.join(__dirname, "docs", "equipment.html") : path.join(__dirname, "out", "equipment.html");
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, html);
console.log(`equipment: ${nTypes} types and roles, ${nHulls} hulls`);
