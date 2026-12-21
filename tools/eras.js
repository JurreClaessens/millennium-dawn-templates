// Writes data/eras.json: per nation, the reform eras as [from, to, label] (the slider's time periods).
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "data", "eras"), out = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) Object.assign(out, require(path.join(dir, f)));
const res = {};
for (const [k, l] of Object.entries(out)) res[k] = l.map((e, i) => [e.from, i < l.length - 1 ? l[i + 1].from - 1 : 2030, e.label]);
fs.writeFileSync(path.join(__dirname, "..", "data", "eras.json"), JSON.stringify(res, null, 1));
console.log(Object.keys(res).length + " nations, " + Object.values(res).reduce((s, l) => s + l.length, 0) + " periods");
