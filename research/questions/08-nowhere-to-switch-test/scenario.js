/*
 * SCENARIO for The Nowhere-to-Switch Test (research/questions/08-nowhere-to-switch-test). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It only adds result columns.
 *
 * WARNING: product 811292 BUNDLES seven metals (gallium, germanium, hafnium, indium, niobium, rhenium, vanadium; unwrought,
 * waste and scrap, powders). It is NOT gallium. Production = exports (ASSUMED trade rule, model change 3).
 *
 * Extra columns (tonnes):
 *   chinaLost        China's exports that did not ship during the run (normal exports x steps - shipped)
 *   shortElsewhere   shortage at every place except China, whole run (places in net.excluded included; there are none for 811292)
 *   passShare        shortElsewhere / chinaLost: share of China's lost exports that became shortage elsewhere
 */
module.exports = {
  about: "China export cut on HS 811292 (a bundle, not gallium alone); how much becomes shortage elsewhere when other routes may grow only a little.",
  params: [],
  measure(run, still, net, settings) {
    const vol = run.settings.stepDays / (run.net.volumeDivisor || 1000);
    const c = run.net.index.get("CHN");
    const shipped = run.frames.reduce((a, f) => a + run.net.routes.reduce((b, r, k) => b + (r.from === c ? f.shipped[k] : 0), 0), 0);
    const chinaLost = (run.net.exportsOf[c] * run.frames.length - shipped) * vol;
    const shortElsewhere = run.frames.reduce((a, f) => a + f.shortage.reduce((b, x, i) => b + (i === c ? 0 : x), 0), 0) * vol;
    return { chinaLost, shortElsewhere, passShare: chinaLost > 1e-9 ? shortElsewhere / chinaLost : 0 };
  },
};
