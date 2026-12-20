/*
 * SCENARIO for The Double Squeeze (research/questions/06-double-squeeze). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It turns three plain settings into agentcountry's "closures" list
 * (model change 2, docs/model-changes-overnight.md), because lab/run.js cannot write a list setting in a CSV.
 *
 * Settings it adds (use them in a plan's "fixed" or "grid"):
 *   pair:          which two chokepoints, written "A+B" with route tags from projects/agentcountry/data/route-tags.json.
 *                  Allowed: "hormuz+bab-el-mandeb", "hormuz+malacca", "bab-el-mandeb+turkish-straits".
 *   which:         "none" (nothing closed), "A" (first lane only), "B" (second lane only), "both" (both at the same time).
 *   closeSeverity: share of each lane that is closed, 0 to 1 (both lanes get the same share).
 *   closeStart, closeDuration, closeRepair (optional): timing of every closure. Defaults 2, 6, 4 (the same
 *                  rule as the main shock: fully closed for closeDuration steps, then reopening in a straight line).
 *
 * What a closure means in agentcountry (plain words): every route whose sea path crosses the lane can carry only
 * capacity x share open. The route is NOT sent another way: there is no rerouting round the Cape of Good Hope or
 * through any other lane. Routes tagged "cape" are routes whose normal shortest path already goes round the Cape.
 * The seller keeps the oil that cannot ship and buyers may move orders to other sellers on open routes.
 *
 * Extra result columns:
 *   closuresUsed:   the closures as text, tags joined with "&" (no commas, so the CSV stays readable)
 *   blockedTrade:   million barrels of NORMAL route flow that the closed lanes could not carry, added over the run
 *                   (sum over steps and routes of flow x (1 - share open)). It describes the closure, not a result.
 *   lostChecked:    world shortage (million barrels) leaving out the places whose data are unreliable that year.
 *                   = lost - lostByExcluded. The disrupted "target" has severity 0 in these plans, so it is a
 *                   normal place and is counted here (lostByOthersChecked would leave it out).
 *   passedOnAll:    extra shortage because of switching, summed over EVERY place (target included), million barrels.
 */
const PAIRS = {
  "hormuz+bab-el-mandeb": ["hormuz", "bab-el-mandeb"],
  "hormuz+malacca": ["hormuz", "malacca"],
  "bab-el-mandeb+turkish-straits": ["bab-el-mandeb", "turkish-straits"],
};
const WHICH = ["none", "A", "B", "both"];
const { lossByNode } = require("../../../projects/agentcountry/simulation/js/metrics.js");

function closuresFor(s) {
  if (!Object.hasOwn(PAIRS, s.pair)) throw new Error(`pair must be one of ${Object.keys(PAIRS).join(", ")}, not "${s.pair}"`);
  if (!WHICH.includes(s.which)) throw new Error(`which must be one of ${WHICH.join(", ")}, not "${s.which}"`);
  if (!(typeof s.closeSeverity === "number" && s.closeSeverity >= 0 && s.closeSeverity <= 1)) throw new Error("closeSeverity must be a number from 0 to 1");
  const timing = { startStep: s.closeStart === undefined ? 2 : s.closeStart, duration: s.closeDuration === undefined ? 6 : s.closeDuration, repair: s.closeRepair === undefined ? 4 : s.closeRepair };
  const [a, b] = PAIRS[s.pair];
  const tags = { none: [], A: [a], B: [b], both: [a, b] }[s.which];
  return tags.map((tag) => ({ tag, severity: s.closeSeverity, ...timing }));
}

module.exports = {
  about: "Close one or two chokepoints (route tags) part-way through the run, built from scalar settings pair / which / closeSeverity.",
  params: ["pair", "which", "closeSeverity", "closeStart", "closeDuration", "closeRepair"],

  settings(settings) {
    if (settings.closures !== undefined) throw new Error("do not give closures in a plan that uses this scenario: it builds them");
    const closures = closuresFor(settings);
    return closures.length ? { ...settings, closures } : settings;
  },

  measure(run, still, net, settings) {
    const volume = run.settings.stepDays / 1000;
    const closures = closuresFor(settings);
    let blocked = 0;
    for (const f of run.frames) if (f.open) run.net.routes.forEach((r, k) => { blocked += r.flow * (1 - f.open[k]); });
    const loss = lossByNode(run), base = lossByNode(still);
    const unreliable = new Set(net.excluded || []);
    const lostChecked = run.net.ids.reduce((t, id, i) => t + (unreliable.has(id) ? 0 : loss[i]), 0) * volume;
    const passedOnAll = loss.reduce((t, x, i) => t + Math.max(0, x - base[i]), 0) * volume;
    return {
      closuresUsed: closures.length ? closures.map((c) => c.tag).join("&") : "none",
      blockedTrade: blocked * volume,
      lostChecked,
      passedOnAll,
    };
  },
};
