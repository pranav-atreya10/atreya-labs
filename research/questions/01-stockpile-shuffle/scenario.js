/*
 * SCENARIO for The Stockpile Shuffle (research/questions/01-stockpile-shuffle). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It turns plain (scalar) plan settings into agentcountry's list/object settings,
 * because lab/run.js cannot write list or object settings to its CSV (it does not quote them).
 *
 * Settings it adds (use them in a plan's "fixed" or "grid"):
 *   shock:         "gulfLoss" = Saudi Arabia (target SAU) AND the rest of the Middle East (alsoTargets ["MEAST"]) lose
 *                               `severity` of their output, with the plan's startStep, duration and repair (model change 1).
 *                  "hormuz"   = nobody loses output (severity is set to 0); instead the Hormuz lane closes by `severity`
 *                               with the same startStep, duration and repair (model change 2, closures). The runner still
 *                               needs a target, so it is SAU with severity 0.
 *   releaseSize:   0 = no release. Otherwise the share of its FULL stock that each holder offers each step (release.perStep,
 *                  model change 4).
 *   releaseStart:  release.startStep (whole number).
 *   releaseSteps:  release.steps (whole number).
 *   sharing:       "proRata" | "history" | "needFirst" = agentcountry's allocation rule of that name (model change 5).
 *                  "membersFirst" = allocation "priority" with priorityOf 1 for every IEA holder node, 0 for the rest.
 *                  NOTE: the rule applies to EVERY seller that cannot fill its orders, not only to released barrels.
 * The holders (IEA-member nodes) come from data/iea-holders.json (member list from general knowledge, must be checked).
 *
 * Extra result columns, in million barrels (whole run). "Gulf" = SAU and MEAST; they are left out of both groups in
 * BOTH shock versions, so the groups are the same places whichever shock runs:
 *   lostHolders, lostNonHolders            shortage at holder / non-holder nodes outside the Gulf
 *   lostHoldersChecked, lostNonHoldersChecked   the same, leaving out places whose data are unreliable that year
 *                                          (the same list agentcountry uses for lostByOthersChecked)
 *   lostGulf                               shortage at SAU + MEAST
 *   released                               stock the holders actually let out (sold or used), from frames[].released
 *   holderStock                            the holders' stock at the end of step 0 (before any shock), for scale
 */
const { lossByNode } = require("../../../projects/agentcountry/simulation/js/metrics.js");
const IEA = require("./data/iea-holders.json");

const HOLDERS = IEA.holders;
const GULF = ["SAU", "MEAST"];
const SHOCKS = ["gulfLoss", "hormuz"];
const SHARING = ["proRata", "history", "needFirst", "membersFirst"];

module.exports = {
  about: "Gulf output loss (SAU + MEAST) or a Hormuz closure, with or without an IEA-holder stock release, under four sharing rules; splits shortage into IEA holders and non-holders.",
  params: ["shock", "releaseSize", "releaseStart", "releaseSteps", "sharing"],
  files: ["data/iea-holders.json"],

  settings(s) {
    const out = { ...s };
    if (!SHOCKS.includes(s.shock)) throw new Error(`shock must be ${SHOCKS.join(" or ")}, not ${s.shock}`);
    if (out.target !== "SAU") throw new Error("this scenario needs target SAU");
    if (s.shock === "gulfLoss") out.alsoTargets = ["MEAST"];
    else {
      out.closures = [{ tag: "hormuz", severity: s.severity, startStep: s.startStep, duration: s.duration, repair: s.repair }];
      out.severity = 0;
    }
    if (!(typeof s.releaseSize === "number" && s.releaseSize >= 0 && s.releaseSize <= 1)) throw new Error("releaseSize must be a number from 0 to 1");
    if (s.releaseSize > 0) {
      if (!Number.isInteger(s.releaseStart) || !Number.isInteger(s.releaseSteps)) throw new Error("releaseStart and releaseSteps must be whole numbers");
      out.release = { holders: HOLDERS.slice(), startStep: s.releaseStart, steps: s.releaseSteps, perStep: s.releaseSize };
    }
    if (!SHARING.includes(s.sharing)) throw new Error(`sharing must be one of ${SHARING.join(", ")}, not ${s.sharing}`);
    if (s.sharing === "membersFirst") {
      out.allocation = "priority";
      out.priorityOf = Object.fromEntries(HOLDERS.map((id) => [id, 1]));
    } else out.allocation = s.sharing;
    return out;
  },

  measure(run, still, net) {
    const volume = run.settings.stepDays / 1000;
    const ids = run.net.ids, loss = lossByNode(run);
    for (const id of [...HOLDERS, ...GULF]) if (!run.net.index.has(id)) throw new Error(`${id} is not a node`);
    const unreliable = new Set(net.excluded || []);
    const holders = [], non = [], gulf = [];
    ids.forEach((id, i) => {
      if (GULF.includes(id)) gulf.push(i);
      else if (HOLDERS.includes(id)) holders.push(i);
      else non.push(i);
    });
    const checked = (g) => g.filter((i) => !unreliable.has(ids[i]));
    const lost = (g) => g.reduce((a, i) => a + loss[i], 0) * volume;
    const released = run.frames.reduce((a, f) => a + (f.released ? f.released.reduce((x, y) => x + y, 0) : 0), 0) * volume;
    const holderStock = holders.reduce((a, i) => a + run.frames[0].stock[i], 0) * volume;
    return {
      lostHolders: lost(holders),
      lostNonHolders: lost(non),
      lostHoldersChecked: lost(checked(holders)),
      lostNonHoldersChecked: lost(checked(non)),
      lostGulf: lost(gulf),
      released,
      holderStock,
    };
  },
};
