/*
 * SCENARIO for The Bloc Split (research/questions/07-bloc-split). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It changes the network before the simulation starts.
 *
 * Settings it adds (use them in a plan's "fixed" or "grid"):
 *   blocs:    "off"  = one world, the normal network
 *             "cap"  = cross-bloc routes keep their normal flow but cannot grow: capacity = flow x blocCap
 *                      (so buyers cannot switch more orders onto a route that crosses a bloc line)
 *             "drop" = cross-bloc routes are removed before the run. WARNING: agentcountry then works out
 *                      production again from demand + exports - imports, so the countries at both ends of a
 *                      removed route change how much they produce. That is a different world, not a shock.
 *   blocCap:  for "cap", how many times its normal flow a cross-bloc route may carry. Default 1.
 *
 * Bloc list: data/blocs.assumed.json. It is an ASSUMED PLACEHOLDER, not a sourced list.
 *
 * Extra result columns, in million barrels (the same unit as "lost"), the disrupted node left out:
 *   shockedBloc, lostInsideBloc, lostOtherBlocs, lostUnaligned, passedOnInsideBloc, passedOnOtherBlocs,
 *   passedOnUnaligned, crossBlocRoutes (how many routes cross a bloc line).
 */
const { lossByNode } = require("../../../projects/agentcountry/simulation/js/metrics.js");
const { buildOilNetwork } = require("../../../projects/agentcountry/simulation/js/oil-network.js");
const BLOCS = require("./data/blocs.assumed.json");

const blocOf = new Map();
for (const [name, ids] of Object.entries(BLOCS.blocs)) for (const id of ids) {
  if (blocOf.has(id)) throw new Error(`${id} is in two blocs`);
  blocOf.set(id, name);
}
const crosses = (from, to) => blocOf.has(from) && blocOf.has(to) && blocOf.get(from) !== blocOf.get(to);

module.exports = {
  about: "Cap or drop oil routes that cross a bloc line (ASSUMED placeholder blocs), and split losses by bloc.",
  params: ["blocs", "blocCap"],

  network(net, settings) {
    const mode = settings.blocs || "off", cap = settings.blocCap === undefined ? 1 : settings.blocCap;
    if (!["off", "cap", "drop"].includes(mode)) throw new Error(`blocs must be "off", "cap" or "drop", not "${mode}"`);
    if (!(cap >= 1)) throw new Error("blocCap must be 1 or more");
    const ids = new Set(net.countries.map((c) => c.id));
    for (const id of blocOf.keys()) if (!ids.has(id)) throw new Error(`blocs list has ${id}, which is not a node`);
    if (mode === "off") return net;
    const routes = [];
    for (const [from, to, flow, capacity] of net.routes) {
      if (!crosses(from, to)) routes.push([from, to, flow, capacity]);
      else if (mode === "cap") routes.push([from, to, flow, Math.min(capacity, flow * cap)]);
      // "drop": leave it out
    }
    return { ...net, routes };
  },

  measure(run, still, net, settings) {
    const volume = run.settings.stepDays / 1000;
    const ids = run.net.ids, loss = lossByNode(run), base = lossByNode(still);
    const shocked = blocOf.get(ids[run.target]) || "unaligned";
    const groups = { inside: [], other: [], unaligned: [] };
    ids.forEach((id, i) => {
      if (i === run.target) return;
      const b = blocOf.get(id);
      if (!b) groups.unaligned.push(i);
      else if (b === shocked) groups.inside.push(i);
      else groups.other.push(i);
    });
    const lost = (g) => g.reduce((a, i) => a + loss[i], 0) * volume;
    const passed = (g) => g.reduce((a, i) => a + Math.max(0, loss[i] - base[i]), 0) * volume;
    // Count crossing routes on the unchanged network, so the number is the same whatever the mode.
    const all = buildOilNetwork(settings.year, { routeGrowth: settings.routeGrowth });
    return {
      shockedBloc: shocked,
      lostInsideBloc: shocked === "unaligned" ? 0 : lost(groups.inside),
      lostOtherBlocs: lost(groups.other),
      lostUnaligned: lost(groups.unaligned),
      passedOnInsideBloc: shocked === "unaligned" ? 0 : passed(groups.inside),
      passedOnOtherBlocs: passed(groups.other),
      passedOnUnaligned: passed(groups.unaligned),
      crossBlocRoutes: all.routes.filter(([f, t]) => crosses(f, t)).length,
    };
  },
};
