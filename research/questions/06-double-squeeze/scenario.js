/*
 * SCENARIO for The Double Squeeze (research/questions/06-double-squeeze). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It only builds agentcountry's own `closures` setting (model change 2) from a few
 * plain settings, so the results CSV gets simple columns (the lab's CSV writer cannot write a list of objects:
 * a `closures` list in the grid comes out as "[object Object]").
 *
 * Settings it adds (use them in a plan's "fixed" or "grid"):
 *   pair:          "hormuz+bab-el-mandeb" or "malacca+suez" (two chokepoint tags joined by "+"; first = A, second = B)
 *   case:          "none" (no closure), "A" (first lane only), "B" (second lane only), "AB" (both at the same time)
 *   closeSeverity: share of each closed lane that is shut, 0 to 1 (both lanes get the same)
 *   closeDuration: steps (months) of full closure. Both lanes close at the same step and reopen the same way.
 *   closeStart:    step the closure starts (default 2)
 *   closeRepair:   steps to reopen in a straight line after the full closure (default 4)
 *
 * Extra result columns (diagnostics, the same in every case of a group, from the year's normal trade):
 *   flowShareA, flowShareB, flowShareBoth: share of the year's normal crude trade (by volume) on routes whose
 *   ASSUMED tags include A, B, and both A and B. Routes with both tags are cut in each single closure and only once
 *   in the joint closure, which on its own pushes the joint shortage below the sum of the singles.
 */
const ROUTE_TAGS = require("../../../projects/agentcountry/simulation/js/route-tags.js");

const CASES = ["none", "A", "B", "AB"];

function lanes(settings) {
  const pair = settings.pair;
  if (typeof pair !== "string" || pair.split("+").length !== 2) throw new Error(`pair must be two tags joined by "+", not ${JSON.stringify(pair)}`);
  return pair.split("+");
}

module.exports = {
  about: "Close chokepoint A, B, or both at once (agentcountry closures), with one severity and duration for both lanes.",
  params: ["pair", "case", "closeSeverity", "closeDuration", "closeStart", "closeRepair"],

  settings(settings) {
    const [a, b] = lanes(settings);
    if (!CASES.includes(settings.case)) throw new Error(`case must be one of ${CASES.join(", ")}, not ${JSON.stringify(settings.case)}`);
    const sev = settings.closeSeverity, dur = settings.closeDuration;
    if (!(typeof sev === "number" && sev >= 0 && sev <= 1)) throw new Error("closeSeverity must be a number from 0 to 1");
    if (!Number.isInteger(dur) || dur < 0) throw new Error("closeDuration must be a whole number of steps");
    const startStep = settings.closeStart === undefined ? 2 : settings.closeStart;
    const repair = settings.closeRepair === undefined ? 4 : settings.closeRepair;
    const one = (tag) => ({ tag, severity: sev, startStep, duration: dur, repair });
    const tags = { none: [], A: [a], B: [b], AB: [a, b] }[settings.case];
    const out = { ...settings };
    if (tags.length) out.closures = tags.map(one);
    return out;
  },

  measure(run, still, net, settings) {
    const [a, b] = lanes(settings);
    let total = 0, fa = 0, fb = 0, both = 0;
    for (const r of net.routes) {
      const [from, to, flow] = r;
      const tags = ROUTE_TAGS[from + ">" + to] || [];
      total += flow;
      const hasA = tags.includes(a), hasB = tags.includes(b);
      if (hasA) fa += flow;
      if (hasB) fb += flow;
      if (hasA && hasB) both += flow;
    }
    const share = (x) => (total > 0 ? x / total : 0);
    return { flowShareA: share(fa), flowShareB: share(fb), flowShareBoth: share(both) };
  },
};
