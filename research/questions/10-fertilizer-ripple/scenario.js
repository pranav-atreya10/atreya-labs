/*
 * SCENARIO for The Fertilizer Ripple (research/questions/10-fertilizer-ripple), FIRST PART ONLY: the urea network.
 * Runs through lab/adapters/agentcountry.js. It does not change agentcountry. It builds agentcountry's closures (model change 2)
 * from a plain setting and adds per-place columns.
 *
 * The question's second part (a fertilizer shortfall cutting crop output a season later) needs a two-network layer that is
 * NOT built (research/MODEL_CHANGES.md, "Bigger changes"). The analysis computes a crude stand-in from data instead.
 *
 * Urea (product 310210) has NO production source here: production = exports (ASSUMED trade rule, model change 3), so a
 * place's "use" is its imported urea only.
 *
 * Settings it adds:
 *   closeMonths  steps (months) of full Hormuz closure (severity 1, from step 2, reopening over 4 steps)
 * Extra columns: shortWin_<ID> = shortage from step 2 to the end of the reopening / (normal use x those steps)
 */
const START = 2, REPAIR = 4;
module.exports = {
  about: "Full Hormuz closure on the urea network; per-place urea shortage share while it lasts.",
  params: ["closeMonths"],
  settings(settings) {
    const d = settings.closeMonths;
    if (!Number.isInteger(d) || d < 1) throw new Error("closeMonths must be a whole number >= 1");
    return { ...settings, closures: [{ tag: "hormuz", severity: 1, startStep: START, duration: d, repair: REPAIR }] };
  },
  measure(run, still, net, settings) {
    const end = START + settings.closeMonths + REPAIR;
    const window = run.frames.filter((f) => f.step >= START && f.step < end);
    const out = {};
    run.net.ids.forEach((id, i) => {
      const d = run.net.demand[i];
      out["shortWin_" + id] = d > 1e-9 ? window.reduce((a, f) => a + f.shortage[i], 0) / (d * window.length) : 0;
    });
    return out;
  },
};
