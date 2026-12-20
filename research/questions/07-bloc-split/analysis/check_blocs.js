// Re-derives data/blocs.sanctions2022.json "blocs" from the rule, so the mapping is mechanical and checkable.
// Run: node research/questions/07-bloc-split/analysis/check_blocs.js   (exits 1 if the file does not match the rule)
const path = require("path");
const geo = require(path.join(__dirname, "../../../../projects/agentcountry/simulation/js/geography.js"));
const file = require("../data/blocs.sanctions2022.json");
// March 2022 list (Al Jazeera, 8 March 2022): EU-27 + the others named there. ISO alpha-2.
const EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
const OTHERS = "AL AD AU CA IS JP LI FM MC ME NZ MK NO SM SG KR CH TW UA GB US".split(" ");
const LIST = new Set([...EU, ...OTHERS]);
const west = [], rows = [];
for (const n of geo.nodes) {
  const on = n.countries.filter((c) => LIST.has(c));
  const bloc = n.id === "RUS" ? "East" : on.length * 2 > n.countries.length ? "West" : "unaligned";
  if (bloc === "West") west.push(n.id);
  rows.push(`${n.id.padEnd(8)} ${String(on.length + "/" + n.countries.length).padEnd(6)} ${bloc}`);
}
console.log(rows.join("\n"));
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const ok = same(west, file.blocs.West) && same(["RUS"], file.blocs.East);
console.log(ok ? "OK: the file matches the rule." : "MISMATCH between the file and the rule.");
process.exit(ok ? 0 : 1);
