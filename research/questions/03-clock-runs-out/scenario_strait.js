/*
 * SCENARIO for The Clock Runs Out, STRAIT VERSION (research/questions/03-clock-runs-out/main_strait.json).
 * Runs through lab/adapters/agentcountry.js. It does not change agentcountry; it only turns two plan settings
 * into agentcountry's own `closures` setting (model change 2) and adds result columns.
 *
 * Settings it adds (use them in a plan's "fixed" or "grid"):
 *   closeMonths:   how many steps (months) the Strait of Hormuz stays closed at full strength. Whole number >= 1.
 *   closeSeverity: share of the lane closed (0 to 1).
 *   closeStart:    first closed step (default 2).   closeRepair: steps to reopen in a straight line (default 4).
 * They become  closures: [{ tag: "hormuz", severity: closeSeverity, startStep: closeStart,
 *                           duration: closeMonths, repair: closeRepair }]
 * A plan that also sets `closures` itself is refused.
 *
 * Extra result columns:
 *   hormuzFlow     normal flow (thousand barrels a day) on every route whose ASSUMED tags include "hormuz"
 *   hormuzShare    hormuzFlow / all route flow (a check of the tags, not a result)
 *   blockedHormuz  million barrels of normal Hormuz flow that the closure blocks over the whole run:
 *                  hormuzFlow x (sum over steps of the closure level) x stepDays / 1000
 *                  (the same timing rule as agentcountry's shockAt, and the same unit as "lost")
 *   lostGulf       shortage (million barrels) at the places the shock rule leaves out of "others"
 *                  (target and alsoTargets, here MEAST and SAU)
 */
const { lossByNode } = require("../../../projects/agentcountry/simulation/js/metrics.js");

const DEFAULTS = { closeStart: 2, closeRepair: 4 };
const whole = (x, min) => Number.isInteger(x) && x >= min;

/** agentcountry's timing rule (model.js shockAt), copied so the denominator matches the closure exactly. */
function level(step, c) {
  const t = step - c.startStep;
  if (t < 0) return 0;
  if (t < c.duration) return c.severity;
  const repaired = c.repair > 0 ? (t - c.duration + 1) / (c.repair + 1) : 1;
  return c.severity * Math.max(0, 1 - repaired);
}

function closureOf(s) {
  const c = { tag: "hormuz", severity: s.closeSeverity, startStep: s.closeStart ?? DEFAULTS.closeStart, duration: s.closeMonths, repair: s.closeRepair ?? DEFAULTS.closeRepair };
  if (!whole(c.duration, 1)) throw new Error("closeMonths must be a whole number, 1 or more");
  if (!(typeof c.severity === "number" && c.severity >= 0 && c.severity <= 1)) throw new Error("closeSeverity must be from 0 to 1");
  if (!whole(c.startStep, 0) || !whole(c.repair, 0)) throw new Error("closeStart and closeRepair must be whole numbers, 0 or more");
  return c;
}

module.exports = {
  about: "Close the Strait of Hormuz (agentcountry closures, tag hormuz) for closeMonths at closeSeverity, and measure the blocked normal Hormuz flow.",
  params: ["closeMonths", "closeSeverity", "closeStart", "closeRepair"],

  settings(s) {
    if (s.closures !== undefined) throw new Error("scenario_strait.js builds closures itself; do not set closures in the plan");
    return { ...s, closures: [closureOf(s)] };
  },

  measure(run, still, net, s) {
    const c = closureOf(s);
    const routes = net.routes.filter((r) => Array.isArray(r[4]) && r[4].includes("hormuz"));
    const hormuzFlow = routes.reduce((t, r) => t + r[2], 0), allFlow = net.routes.reduce((t, r) => t + r[2], 0);
    const closed = run.frames.reduce((t, f) => t + level(f.step, c), 0);
    const blockedHormuz = hormuzFlow * closed * run.settings.stepDays / 1000;
    const loss = lossByNode(run), hit = new Set(run.targets || [run.target]);
    const lostGulf = [...hit].reduce((t, i) => t + loss[i], 0) * run.settings.stepDays / 1000;
    return { hormuzFlow, hormuzShare: allFlow > 0 ? hormuzFlow / allFlow : 0, blockedHormuz, lostGulf };
  },
};
