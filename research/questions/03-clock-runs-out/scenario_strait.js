/*
 * SCENARIO for The Clock Runs Out, STRAIT VERSION (research/questions/03-clock-runs-out, plan main_strait.json).
 * Runs through lab/adapters/agentcountry.js. It does not change agentcountry. It only uses the overnight model
 * changes 2 (closures on tagged routes) and 4 (per-country stocks), which are off by default.
 *
 * Scalar settings it adds (they can go in a plan's "grid", because lab/run.js does not quote list/object values):
 *   closureMonths    whole months the Strait of Hormuz is (partly) shut at full strength            (required)
 *   closureSeverity  share of the strait's NORMAL flow that cannot pass, 0 to 1                      (required)
 *   closureStart     step the closure starts. Default 2
 *   closureRepair    steps of straight-line reopening after the full closure. Default 4
 *   stockMode        "uniform" = every place holds stockDays days of its normal use (the old rule)
 *                    "jodi"    = places that report stocks to JODI hold their reported days (agentcountry's
 *                                stocks: "jodi"); every other place holds stockDays days (the fallback). Default "uniform"
 *   hormuzRoom       "flow" (default) = before the run, every route tagged "hormuz" gets capacity = its normal flow.
 *                    "model" = leave capacity at agentcountry's routeGrowth x flow (3 x flow).
 *                    WHY: change 2 caps a closed lane at capacity x share open, and capacity is 3 x normal flow.
 *                    So in the unchanged model a closure below 2/3 blocks nothing at all (a "half closure" would
 *                    still let 1.5 x the normal flow through). With "flow", closureSeverity means the share of the
 *                    normal flow that cannot pass, which is what a reader expects. Seen by reading model.js and
 *                    oil-network.js, before any run. Buyers can then never move EXTRA orders onto a Hormuz route;
 *                    before the closure nobody wants to, because nothing is short.
 *
 * The settings hook turns these into agentcountry's list setting
 *   closures: [{ tag: "hormuz", severity: closureSeverity, startStep: closureStart, duration: closureMonths, repair: closureRepair }]
 * and, for stockMode "jodi", stocks: "jodi".
 *
 * Extra result columns (million barrels unless said). "Gulf" = the two nodes whose exports all cross Hormuz in
 * the ASSUMED route tags: SAU and MEAST.
 *   hormuzBlocked        normal flow on Hormuz routes that the closure stops, summed over the run:
 *                        sum over steps and Hormuz routes of flow x (1 - share open). The strait version's "oil lost".
 *   hormuzBlockedOut     the same, only routes from the Gulf to places outside it
 *   shortOutsideGulf     total shortage over the run at every place except SAU and MEAST
 *   shortOutsideGulfChecked  the same, also leaving out the places whose data are unreliable that year
 *   shortGulf            total shortage at SAU and MEAST
 *   outsideRatio         shortOutsideGulfChecked / hormuzBlocked (0 if nothing was blocked)
 *   worstMonthOutside    the largest monthly shortage of the checked places outside the Gulf, as a share of their normal use
 */
const { lossByNode } = require("../../../projects/agentcountry/simulation/js/metrics.js");

const GULF = ["SAU", "MEAST"];
const PARAMS = ["closureMonths", "closureSeverity", "closureStart", "closureRepair", "stockMode", "hormuzRoom"];

function opts(s) {
  const o = {
    months: s.closureMonths, severity: s.closureSeverity,
    start: s.closureStart === undefined ? 2 : s.closureStart,
    repair: s.closureRepair === undefined ? 4 : s.closureRepair,
    stockMode: s.stockMode === undefined ? "uniform" : s.stockMode,
    room: s.hormuzRoom === undefined ? "flow" : s.hormuzRoom,
  };
  if (!Number.isInteger(o.months) || o.months < 0) throw new Error("closureMonths must be a whole number, 0 or more");
  if (!(typeof o.severity === "number" && o.severity >= 0 && o.severity <= 1)) throw new Error("closureSeverity must be from 0 to 1");
  if (!Number.isInteger(o.start) || o.start < 0 || !Number.isInteger(o.repair) || o.repair < 0) throw new Error("closureStart and closureRepair must be whole numbers, 0 or more");
  if (!["uniform", "jodi"].includes(o.stockMode)) throw new Error('stockMode must be "uniform" or "jodi"');
  if (!["flow", "model"].includes(o.room)) throw new Error('hormuzRoom must be "flow" or "model"');
  return o;
}

module.exports = {
  about: "Close the Strait of Hormuz (model change 2) for closureMonths at closureSeverity, with uniform or JODI stocks (change 4); measure shortage outside the Gulf against the Hormuz oil blocked.",
  params: PARAMS,

  settings(settings) {
    const o = opts(settings);
    if (settings.closures !== undefined) throw new Error("give closureMonths and closureSeverity, not closures");
    const out = { ...settings, closures: [{ tag: "hormuz", severity: o.severity, startStep: o.start, duration: o.months, repair: o.repair }] };
    if (o.stockMode === "jodi") out.stocks = "jodi";
    return out;
  },

  network(net, settings) {
    const o = opts(settings);
    if (o.room === "model") return net;
    return { ...net, routes: net.routes.map((r) => (r[4] && r[4].includes("hormuz") ? [r[0], r[1], r[2], Math.min(r[3], r[2]), r[4]] : r)) };
  },

  measure(run, still, net, settings) {
    const volume = run.settings.stepDays / 1000;
    const ids = run.net.ids, demand = run.net.demand, loss = lossByNode(run);
    const gulf = new Set(GULF.map((id) => run.net.index.get(id)));
    const unreliable = new Set((net.excluded || []).map((id) => run.net.index.get(id)));
    const outside = ids.map((_, i) => i).filter((i) => !gulf.has(i));
    const checked = outside.filter((i) => !unreliable.has(i));
    const sum = (list, f) => list.reduce((a, i) => a + f(i), 0);
    const routes = run.net.routes;
    const tagged = routes.map((r) => Array.isArray(r.tags) && r.tags.includes("hormuz"));
    if (!tagged.some(Boolean)) throw new Error("no route carries the hormuz tag: the route tags were not loaded");
    let blocked = 0, blockedOut = 0;
    for (const f of run.frames) {
      if (!f.open) continue;
      routes.forEach((r, k) => {
        if (!tagged[k]) return;
        const b = r.flow * (1 - f.open[k]);
        blocked += b;
        if (gulf.has(r.from) && !gulf.has(r.to)) blockedOut += b;
      });
    }
    blocked *= volume; blockedOut *= volume;
    const short = sum(checked, (i) => loss[i]) * volume;
    const dem = sum(checked, (i) => demand[i]);
    const worst = Math.max(...run.frames.map((f) => (dem > 0 ? sum(checked, (i) => f.shortage[i]) / dem : 0)));
    return {
      hormuzBlocked: blocked,
      hormuzBlockedOut: blockedOut,
      shortOutsideGulf: sum(outside, (i) => loss[i]) * volume,
      shortOutsideGulfChecked: short,
      shortGulf: sum([...gulf], (i) => loss[i]) * volume,
      outsideRatio: blocked > 1e-9 ? short / blocked : 0,
      worstMonthOutside: worst,
    };
  },
};
