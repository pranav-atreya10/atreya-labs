/*
 * Software check (2019 only): does "alsoTargets" double-count? Prints only DIFFERENCES that must be 0, not outcomes.
 *   node research/questions/01-stockpile-shuffle/analysis/check_double_count.js
 * 1. SAU and MEAST share no country (geography.js), so no country is hit twice.
 * 2. lostOutput of the joint shock = lostOutput(SAU alone) + lostOutput(MEAST alone).
 * 3. The scenario's three groups add up to agentcountry's world total: lostHolders + lostNonHolders + lostGulf = lost.
 * 4. Both Gulf nodes are left out of agentcountry's "others": lostByOthers = lost - lostGulf.
 */
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const adapter = require(path.join(ROOT, "lab/adapters/agentcountry.js"));
const geo = require(path.join(ROOT, "projects/agentcountry/simulation/js/geography.js"));
const scen = require("../scenario.js");
const base = { year: 2019, data: "corrected", severity: 0.9, startStep: 2, duration: 4, repair: 4, steps: 30, sellerRule: "choice", sellerStrength: 30,
  spareWhere: "even", spareShare: 0.03, spareResidual: 0.1, targetSpare: 0, homePriority: 0.5, returnRate: 0.3, switching: 0.4, stocks: "jodi", stockDays: 0 };
const countriesOf = (id) => geo.nodes.find((n) => n.id === id).countries;
const overlap = countriesOf("SAU").filter((c) => countriesOf("MEAST").includes(c));
console.log("1. countries in both SAU and MEAST:", overlap.length ? overlap.join(" ") : "none");
const joint = adapter.runOne({ ...base, target: "SAU", alsoTargets: ["MEAST"] });
const sau = adapter.runOne({ ...base, target: "SAU" }), me = adapter.runOne({ ...base, target: "MEAST" });
console.log("2. lostOutput joint - (SAU + MEAST):", (joint.lostOutput - sau.lostOutput - me.lostOutput).toExponential(2));
let worst3 = 0, worst4 = 0;
for (const shock of ["gulfLoss", "hormuz"]) for (const releaseSize of [0, 0.05]) for (const sharing of ["proRata", "history", "needFirst", "membersFirst"]) {
  const r = adapter.runOne({ ...base, target: "SAU", shock, releaseSize, releaseStart: 3, releaseSteps: 4, sharing }, scen);
  worst3 = Math.max(worst3, Math.abs(r.lostHolders + r.lostNonHolders + r.lostGulf - r.lost));
  worst4 = Math.max(worst4, Math.abs(r.lostByOthers - (r.lost - r.lostGulf)));
}
console.log("3. largest |holders + nonHolders + gulf - lost| over 16 runs:", worst3.toExponential(2));
console.log("4. largest |lostByOthers - (lost - lostGulf)| over 16 runs:", worst4.toExponential(2));
