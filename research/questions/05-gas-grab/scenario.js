/*
 * SCENARIO for The Gas Grab (research/questions/05-gas-grab). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It builds agentcountry's demandShock (model change 7) and priorityOf (change 5) from plain
 * settings (the lab's CSV writer cannot write objects in the grid) and adds result columns.
 *
 * Settings it adds:
 *   jump   Europe's LNG demand rises by this share (0.65 = +65%) from step 2 for 10 steps, back over 4 steps
 *   rule   "proRata" or "priority": sets agentcountry's allocation. (A scenario setting, because the lab checks plans without the
 *          scenario's settings hook, and "priority" must come with priorityOf.) With "priority" the scenario sets priorityOf: European nodes 2, JPN KOR TWN CHN 1, everyone else 0.
 *   This "who outbids whom" ranking is ASSUMED (no price data in the model).
 *
 * Extra columns (thousand tonnes of LNG unless said):
 *   lostSouthAsia, lostEurope      shortage over the whole run at SASIA+IND, at the European nodes
 *   shortShareSouthAsia            South Asia's shortage while the jump is on / its normal use x those steps
 *   impSouthAsia, impEurope        change in imports (arrivals) while the jump is on, share of normal imports
 */
const EUROPE = ["FRA", "DEU", "GBR", "WEUR", "SEUR", "NORDIC", "BALTIC", "EEUR", "BALKAN"];
const SOUTH_ASIA = ["SASIA", "IND"];
const RICH_ASIA = ["JPN", "KOR", "TWN", "CHN"];
const START = 2, DURATION = 10, REPAIR = 4;

module.exports = {
  about: "Europe's LNG demand jumps (stand-in for lost Russian pipeline gas); term contracts and who-outbids-whom; South Asia's shortage.",
  params: ["jump", "rule"],
  settings(settings) {
    if (!(settings.jump >= 0)) throw new Error("jump must be 0 or more");
    const out = { ...settings, demandShock: { nodes: EUROPE, jump: settings.jump, startStep: START, duration: DURATION, repair: REPAIR } };
    if (!["proRata", "priority"].includes(settings.rule)) throw new Error("rule must be proRata or priority");
    out.allocation = settings.rule;
    if (settings.rule === "priority") out.priorityOf = Object.fromEntries([...EUROPE.map((id) => [id, 2]), ...RICH_ASIA.map((id) => [id, 1])]);
    return out;
  },
  measure(run, still, net, settings) {
    const vol = run.settings.stepDays / (run.net.volumeDivisor || 1000);
    const idx = (ids) => ids.map((id) => run.net.index.get(id));
    const sa = idx(SOUTH_ASIA), eu = idx(EUROPE);
    const window = run.frames.filter((f) => f.step >= START + 1 && f.step <= START + DURATION);
    const lost = (is) => run.frames.reduce((a, f) => a + is.reduce((b, i) => b + f.shortage[i], 0), 0) * vol;
    const imp = (is) => {
      const normal = is.reduce((a, i) => a + run.net.importsOf[i], 0);
      return window.reduce((a, f) => a + is.reduce((b, i) => b + f.arrivals[i], 0), 0) / window.length / normal - 1;
    };
    const saUse = sa.reduce((a, i) => a + run.net.demand[i], 0);
    return {
      lostSouthAsia: lost(sa), lostEurope: lost(eu),
      shortShareSouthAsia: window.reduce((a, f) => a + sa.reduce((b, i) => b + f.shortage[i], 0), 0) / (saUse * window.length),
      impSouthAsia: imp(sa), impEurope: imp(eu),
    };
  },
};
