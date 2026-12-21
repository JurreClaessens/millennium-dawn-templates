// Builds out/hub.html (links to the Claude artifacts), or with "pages" docs/index.html
// (links to the nation pages next to it, for GitHub Pages).
const fs = require("fs"), path = require("path");
const load = f => require(path.join(__dirname, "data", f));
const all = [...load("0-france.js"), ...load("1-major.js"), ...load("2-regional.js"), ...load("3-europe.js"), ...load("4-hotspots.js")];
const PAGES = process.argv[2] === "pages";
const by = Object.fromEntries(all.map(n => [n.code, n]));

const URL = {
  us:"AKcHd2qyhbSD4Yd3HcYyxH", ru:"R6XHRL6Uq7peiGubiHbDok", cn:"D1tGSfS94fGAh563wK3iHk", uk:"R9HdpsBqNnXgWue3bLFQAi",
  de:"3foW11FtmhKiCCAHe2UdoK", fr:"XEjNf9ANQApn2hs4PFMqBz", tr:"V7WSLe92gSwZeZ1bct4cjV", ir:"37UnqtkyiguwuFdUkaLbRa",
  il:"CZbyBDQwV333MbuEwRErWy", in:"YR49hSjzDQCYVueHr3AWrb", pk:"TEWM6ADzx6vd2L6WSb8FWN", jp:"9Vy1dxTZkaWEBfF9UuLpJr",
  kr:"U2DG8sRpa74fDAxA2dCoKx", pl:"8ZV9dsxEwLv1fbvdGB7fUe", it:"YY7uMBbXtHFBevLosd8Vft", es:"NGimpndrExuvLB2smFWQz7",
  nl:"3YHGQ5pg3DBRAf1uyMpnVb", ua:"W8U1UStf6BHk7eASgk3T3b", sy:"5U86MCkBivVXtg5seBKRzP", iq:"YLkyecu8EaWRLVteES777m",
  sa:"RoUQcyVUACo2vesYoEJrqR", kp:"UBgodQUKwthnxVpQ6uaifb", tw:"6rMj8KwwdhMaXpYbm67orS"
};
// The equipment page: next to the hub on GitHub Pages, its own artifact otherwise.
const EQUIP = PAGES ? "equipment.html" : "https://claude.ai/artifact/KgGC5fZX2sSmP1D6WDwt4k";
const NAME = {us:"United States",ru:"Russia",cn:"China",uk:"United Kingdom",de:"Germany",fr:"France",tr:"Turkey",ir:"Iran",il:"Israel",
  in:"India",pk:"Pakistan",jp:"Japan",kr:"South Korea",pl:"Poland",it:"Italy",es:"Spain",nl:"Netherlands",ua:"Ukraine",
  sy:"Syria",iq:"Iraq",sa:"Saudi Arabia",kp:"North Korea",tw:"Taiwan"};
const GROUPS = [
  ["Major powers", ["us","ru","cn","uk","fr","de"]],
  ["Regional powers", ["tr","ir","il","in","pk","jp","kr"]],
  ["Europe and NATO", ["pl","it","es","nl","ua"]],
  ["Hotspots", ["sy","iq","sa","kp","tw"]]
];
const nations = GROUPS.map(([g, codes]) => [g, codes.map(c => {
  const n = by[c];
  const html = fs.readFileSync(path.join(__dirname, "out", c + ".html"), "utf8");
  const E = JSON.parse(html.match(/const ERAS=(.*);\n/)[1]);
  return { code:c, name:NAME[c], army:n.army, p:n.p, a:n.a, url: PAGES ? c + ".html" : "https://claude.ai/artifact/" + URL[c],
    count: E.reduce((s, e) => s + e.T.filter(t => t.st !== "same").length, 0), eras: E.map(e => e.from), names: E[E.length - 1].T.slice(0, 4).map(t => t.name), tag: c.toUpperCase() };
})]);
const total = nations.flatMap(g => g[1]).reduce((s, n) => s + n.count, 0);
const nCount = nations.flatMap(g => g[1]).length;

const html = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Millennium Dawn 2000–2030 templates</title>
<meta name="claude:search" content="An index of division template build sheets for Hearts of Iron IV Millennium Dawn from 2000 to 2030, one page per nation with a year slider. Nations are grouped into major powers, regional powers, Europe and NATO, and hotspots; each card shows the flag colours, the number of templates and the first few, and opens that nation's sheet. Also called a hub, contents page or order of battle index.">
<link rel="preconnect" href="https://fonts.gstatic.com">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0d1320);--ink:light-dark(#111725,#e9edf5);--mut:light-dark(#5b6478,#9aa4b8);--line:light-dark(#d8dde8,#2a3448);--panel:light-dark(#f2f4f9,#151d2e);--hd:#2a3a2c;--ac:#c9a227}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Barlow,system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(28px,4vw,56px) max(5vw,16px)}
.in{max-width:1240px;margin:0 auto}
h1,h2,h3{font-family:"Barlow Condensed",Barlow,sans-serif;line-height:1.05;margin:0}
header{background:var(--hd);color:#fff;border-bottom:8px solid var(--ac)}
header h1{font-size:clamp(36px,6vw,52px)}
.tabs{display:flex;gap:6px;margin-bottom:22px;flex-wrap:wrap}
.tabs a{color:#fff;text-decoration:none;font-weight:600;padding:8px 16px;border-radius:99px;border:1px solid #ffffff55;min-height:40px;display:flex;align-items:center}
.tabs a[aria-current=page]{background:var(--ac);border-color:var(--ac);color:#1b1b1b}
header p{max-width:66ch;margin:12px 0 0;color:#ffffffdd}
.stats{display:flex;flex-wrap:wrap;gap:12px 36px;margin-top:22px}
.stats b{display:block;font:700 clamp(34px,5vw,46px)/1 "Barlow Condensed",sans-serif;color:var(--ac)}
.stats span{color:#ffffffcc;font-size:15px}
.flags{display:flex;flex-wrap:wrap;gap:6px;margin-top:24px}
.flags a{display:block;width:44px;height:30px;border-radius:4px;border:1px solid #ffffff33;overflow:hidden;background:linear-gradient(var(--p) 0 66%,var(--a) 66%)}
nav{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line)}
nav .scroll{display:flex;flex-wrap:wrap;gap:6px 10px;padding:10px max(5vw,16px);max-width:calc(1240px + 10vw);margin:0 auto;align-items:center}
nav a{padding:8px 14px;border-radius:99px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600;font-size:14px;min-height:40px;display:flex;align-items:center}
nav input{font:16px Barlow,sans-serif;min-height:40px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--ink);margin-left:auto;width:min(100%,240px)}
@media(max-width:900px){nav{position:static}}
section{padding-block:28px;scroll-margin-top:70px}
section h2{font-size:clamp(28px,4vw,38px);margin-bottom:14px}
section h2 small{font:500 16px Barlow,sans-serif;color:var(--mut);margin-left:10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:12px}
.card{display:grid;grid-template-rows:auto 1fr;border-radius:10px;overflow:hidden;background:var(--panel);color:var(--ink);text-decoration:none;border:1px solid var(--line);transition:transform .15s}
.card:hover{transform:translateY(-2px);border-color:var(--p)}
.top{background:var(--p);color:#fff;padding:14px 16px 12px;border-bottom:6px solid var(--a);display:flex;justify-content:space-between;align-items:flex-end;gap:10px}
.top h3{font-size:28px}
.top b{font:700 15px "Barlow Condensed",sans-serif;background:#00000033;border-radius:4px;padding:2px 8px;white-space:nowrap}
.body{padding:12px 16px 14px;font-size:15px}
.body p{margin:0 0 6px;color:var(--mut)}
.body ul{margin:0;padding-left:18px}
.body .go{margin-top:8px;font-weight:600;color:var(--ink)}
.none{color:var(--mut);display:none}
footer{background:var(--hd);color:#ffffffdd}
footer h2{color:#fff;font-size:30px;margin-bottom:10px}
footer ul{margin:0;padding-left:20px;max-width:80ch}
footer li{margin-bottom:6px}
:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
@media(prefers-reduced-motion:reduce){.card{transition:none}.card:hover{transform:none}}
</style></head><body>
<header class="band"><div class="in">
<div class="tabs" role="navigation" aria-label="Site"><a href="${PAGES ? "./" : "#"}" aria-current="page">Division templates</a><a href="${EQUIP}">Equipment types</a></div>
<h1>Millennium Dawn 2000–2030: division templates by nation</h1>
<p>Build sheets for the Recruit &amp; Deploy designer in Millennium Dawn with Outer Limits, from the January 2000 start to 2030. Pick a nation, then pick a year on its page to see the templates in use then.</p>
<div class="stats"><div><b>${nCount}</b><span>nations</span></div><div><b>${total}</b><span>templates</span></div><div><b>${nations.flatMap(g => g[1]).reduce((s, n) => s + n.eras.length, 0)}</b><span>reform eras</span></div></div>
<div class="flags">${nations.flatMap(g => g[1]).map(n => `<a href="${n.url}" title="${n.name}" aria-label="${n.name}" style="--p:${n.p};--a:${n.a}"></a>`).join("")}</div>
</div></header>
<nav><div class="scroll">${nations.map(([g], i) => `<a href="#g${i}">${g}</a>`).join("")}<input id="q" type="search" placeholder="Find a nation" aria-label="Find a nation"></div></nav>
<main class="band" style="padding-top:8px"><div class="in" id="main">
${nations.map(([g, ns], i) => `<section id="g${i}"><h2>${g}<small>${ns.length} nations</small></h2><div class="grid">
${ns.map(n => `<a class="card" href="${n.url}" data-k="${(n.name + " " + n.army + " " + n.tag).toLowerCase()}" style="--p:${n.p};--a:${n.a}">
<div class="top"><h3>${n.name}</h3><b>${n.count} templates</b></div>
<div class="body"><p>${n.army}. Eras from ${n.eras.join(", ")}. Latest templates:</p><ul>${n.names.map(t => `<li>${t.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</li>`).join("")}</ul><div class="go">Open ${n.name} →</div></div></a>`).join("\n")}
</div></section>`).join("\n")}
<p class="none" id="none">No nation matches that search.</p>
</div></main>
<footer class="band"><div class="in">
<h2>Good to know</h2>
<ul>
<li>Most templates are one brigade or regiment, so a real division is two to four of them in one army. Japan's small divisions fit in one template.</li>
<li>Each page remembers its own "Built in game" ticks and the year you picked, in your browser.</li>
<li>Eras after 2025 are mostly announced plans. They are marked <em>planned</em> on each page.</li>
<li>Unit names and slot rules are read from the Millennium Dawn, Outer Limits and New Companies Expanded files, so every unit sits in a slot the designer accepts.</li>
<li>Each nation page also has an Army HQ template for the Outer Limits HQ designer.</li>
<li>The <a href="${EQUIP}" style="color:#fff">Equipment types</a> tab lists every ground, air, naval and missile type in the playset, with the hulls available in each year.</li>
</ul>
</div></footer>
<script>
{
const q=document.getElementById("q"),cards=[...document.querySelectorAll(".card")],secs=[...document.querySelectorAll("main section")];
q.addEventListener("input",()=>{const v=q.value.trim().toLowerCase();let any=0;
 cards.forEach(c=>{const ok=!v||c.dataset.k.includes(v);c.style.display=ok?"":"none";any+=ok});
 secs.forEach(s=>s.style.display=[...s.querySelectorAll(".card")].some(c=>c.style.display!=="none")?"":"none");
 document.getElementById("none").style.display=any?"none":"block"});
}
</script>
</body></html>
`;
if (PAGES) { fs.mkdirSync(path.join(__dirname, "docs"), { recursive: true }); fs.writeFileSync(path.join(__dirname, "docs", "index.html"), html); }
else fs.writeFileSync(path.join(__dirname, "out", "hub.html"), html);
console.log("hub:", nCount, "nations,", total, "templates");
