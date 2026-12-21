// Builds the GitHub Pages site in docs/ from out/: the hub becomes index.html and each
// nation page gets a link back to it. Run node gen.js first.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const out = path.join(__dirname, "out"), docs = path.join(__dirname, "docs");
fs.rmSync(docs, { recursive: true, force: true });
fs.mkdirSync(docs, { recursive: true });
execFileSync(process.execPath, [path.join(__dirname, "hub.js"), "pages"], { stdio: "inherit" });
execFileSync(process.execPath, [path.join(__dirname, "equip.js"), "pages"], { stdio: "inherit" });
const back = `<a class="back" href="./">← All nations</a>`;
const css = `.back{display:inline-flex;align-items:center;min-height:40px;color:#fff;font-weight:600;text-decoration:none;margin-bottom:10px;opacity:.9}.back:hover{text-decoration:underline}\n</style>`;
let n = 0;
for (const f of fs.readdirSync(out).filter(f => f.endsWith(".html") && f !== "hub.html" && f !== "equipment.html")) {
  let h = fs.readFileSync(path.join(out, f), "utf8");
  h = h.replace("</style>", css).replace('<header class="band"><div class="in">', `<header class="band"><div class="in">\n${back}`);
  fs.writeFileSync(path.join(docs, f), h); n++;
}
fs.writeFileSync(path.join(docs, ".nojekyll"), "");
console.log(`docs: index.html + ${n} nation pages`);
