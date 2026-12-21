// Shared helpers for the nation data files. Names are Millennium Dawn's own designer names
// (data/md-units.json, read from the mod files). NCE = Millennium Dawn New Companies Expanded.
const S = (n, o) => o ? { n, o: 1 } : { n };
const ENG = "Engineer Company", HENG = "Heavy Engineer Company", CSS = "Combat Service Support Battalion",
  COM = "Communications Company", MED = "Medical Company", MNT = "Maintenance Company",
  AMNT = "Armored Maintenance Company", MP = "Military Police Detachment";
// Tokens starting with @ are placed by gen.js: @RC recce, @AT anti-tank, @AA air defence and
// @ARTY artillery go into a free regiment support slot of a column that can take them.
const base = () => [S("@RC"), S("Mechanized Division HQ Company", 1), S(ENG), S(CSS), S(COM), S(MNT, 1), S(MED, 1)];
const heavy = () => [S("@RC"), S("Armored Division HQ Company", 1), S(HENG), S(CSS), S(COM), S(AMNT, 1), S(MED, 1), S("@AA", 1)];
const light = () => [S("@RC"), S(ENG), S(CSS), S(COM), S(MED, 1), S("Sniper Platoon", 1)];
const para = () => [S("@RC"), S("Pathfinder Platoon"), S(ENG), S(CSS), S(COM), S(MED, 1)];
const air = () => [S("@RC"), S("Airmobile Division HQ Company", 1), S("Helicopter Combat Service Support Squadron"), S(COM), S("Airmobile Maintenance Company"), S(MED, 1)];
const arty = () => [S("@RC"), S(CSS), S(COM), S(MNT, 1)];
const sf = () => [S(COM), S(CSS), S("Ranger Recce Platoon", 1)];
const garrison = () => [S(ENG), S(CSS), S(MP, 1)];
// column: [role, example, battalions, regiment support]
const C = (role, ex, bats, rs = []) => [role, ex, bats, rs];
const x = (u, k) => Array(k).fill(u);
const AT = ["@AT"], RC = ["@RC"];
module.exports = { S, base, heavy, light, para, air, arty, sf, garrison, C, x, AT, RC, ENG, HENG, CSS, COM, MED, MNT, AMNT, MP };
