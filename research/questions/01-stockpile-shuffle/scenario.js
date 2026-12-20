/*
 * SCENARIO for The Stockpile Shuffle (research/questions/01-stockpile-shuffle). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It builds agentcountry's own `closures` (model change 2) and `release` (change 4)
 * settings from plain settings, because the lab's CSV writer cannot write a list of objects in the grid.
 *
 * Settings it adds:
 *   closeMonths:  steps (months) of full Hormuz closure (severity 1, start step 2, reopens in a straight line over 4 steps)
 *   releaseCase:  "none" (no coordinated release) or "iea" (every IEA-member node with stocks offers stock)
 *   releaseShare: share of its full stock a holder offers each step (default 0.1)
 *   releaseSteps: steps the release lasts (default 6), starting at the closure's start step
 *
 * Extra columns (million barrels, whole run, leaving out net.excluded places and the Gulf nodes MEAST and SAU):
 *   lostIEA, lostNonIEA, lostGulf, releasedIEA (stock actually released by holders), stockIEA0 (holders' full stocks)
 */
const MEMBERS = require("./data/iea-members.json");
const IEA = new Set(MEMBERS.iea_nodes);
const GULF = new Set(["MEAST", "SAU"]);
const CASES = ["none", "iea"];

module.exports = {
  about: "Full Hormuz closure, with or without a coordinated stock release by IEA-member nodes; shortage split IEA / non-IEA.",
  params: ["closeMonths", "releaseCase", "releaseShare", "releaseSteps"],

  settings(settings) {
    if (!CASES.includes(settings.releaseCase)) throw new Error(`releaseCase must be one of ${CASES.join(", ")}`);
    const dur = settings.closeMonths;
    if (!Number.isInteger(dur) || dur < 1) throw new Error("closeMonths must be a whole number >= 1");
    const out = { ...settings };
    out.closures = [{ tag: "hormuz", severity: 1, startStep: 2, duration: dur, repair: 4 }];
    if (settings.releaseCase === "iea") {
      out.release = { holders: [...IEA], startStep: 2, steps: settings.releaseSteps === undefined ? 6 : settings.releaseSteps,
                      perStep: settings.releaseShare === undefined ? 0.1 : settings.releaseShare };
    }
    return out;
  },

  measure(run, still, net, settings) {
    const vol = run.settings.stepDays / 1000;
    const ids = run.net.ids, excl = new Set(net.excluded || []);
    let iea = 0, non = 0, gulf = 0, rel = 0, stock0 = 0;
    ids.forEach((id, i) => {
      const loss = run.frames.reduce((a, f) => a + f.shortage[i], 0) * vol;
      if (GULF.has(id)) gulf += loss;
      else if (!excl.has(id)) { if (IEA.has(id)) iea += loss; else non += loss; }
      if (IEA.has(id)) {
        rel += run.frames.reduce((a, f) => a + (f.released ? f.released[i] : 0), 0) * vol;
        stock0 += run.frames[0].stock[i] * vol / 1;
      }
    });
    return { lostIEA: iea, lostNonIEA: non, lostGulf: gulf, releasedIEA: rel, stockIEA0: stock0 };
  },
};
