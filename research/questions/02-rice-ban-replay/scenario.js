/*
 * SCENARIO for The Rice Ban Replay (research/questions/02-rice-ban-replay). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It only adds a stock switch and per-place result columns.
 *
 * Settings it adds:
 *   stocksCase: "none" (no stocks anywhere) or "psd" (USDA PSD ending stocks, agentcountry setting stocks: "usda_psd")
 *
 * Extra columns (product units: rice, milled equivalent):
 *   imp_<ID>    simulated change in the place's imports (arrivals, all suppliers) while the ban is on, as a share of its normal
 *               imports: mean arrivals over steps startStep+1 .. startStep+duration (goods take one step to arrive) / normal - 1.
 *               Empty for places with no normal imports.
 *   short_<ID>  shortage over the same steps / (normal use x steps)
 *   indiaExportCut  1 - India's mean exports shipped over steps startStep .. startStep+duration-1 / its normal exports
 */
const CASES = ["none", "psd"];

module.exports = {
  about: "India rice export ban (export-only shock), with or without USDA PSD stocks; per-place import change and shortage while the ban is on.",
  params: ["stocksCase"],

  settings(settings) {
    if (!CASES.includes(settings.stocksCase)) throw new Error(`stocksCase must be one of ${CASES.join(", ")}`);
    const out = { ...settings };
    if (settings.stocksCase === "psd") out.stocks = "usda_psd";
    return out;
  },

  measure(run, still, net, settings) {
    const s = run.settings, ids = run.net.ids, from = s.startStep + 1, to = s.startStep + s.duration;   // arrivals lag one step
    const window = run.frames.filter((f) => f.step >= from && f.step <= to);
    const out = {};
    ids.forEach((id, i) => {
      const normal = run.net.importsOf[i];
      const mean = window.reduce((a, f) => a + f.arrivals[i], 0) / window.length;
      out["imp_" + id] = normal > 1e-9 ? mean / normal - 1 : "";
      const d = run.net.demand[i];
      out["short_" + id] = d > 1e-9 ? window.reduce((a, f) => a + f.shortage[i], 0) / (d * window.length) : 0;
    });
    const india = run.net.index.get("IND");
    const shippedBy = (f) => run.net.routes.reduce((a, r, k) => a + (r.from === india ? f.shipped[k] : 0), 0);
    const sent = run.frames.filter((f) => f.step >= s.startStep && f.step < s.startStep + s.duration);
    out.indiaExportCut = 1 - sent.reduce((a, f) => a + shippedBy(f), 0) / sent.length / run.net.exportsOf[india];
    return out;
  },
};
