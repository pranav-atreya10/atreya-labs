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
 *   blocList: which bloc list to use.
 *             "assumed" (default) = data/blocs.assumed.json, the ASSUMED PLACEHOLDER picked by an AI to test the
 *                                    software. Only smoke.json and the lab tests use it.
 *             "sanctions2022"     = data/blocs.sanctions2022.json: West = nodes where most member countries are on
 *                                    Russia's March 2022 "unfriendly countries" list (the countries that imposed
 *                                    sanctions); East = Russia. Sources in data/blocs.sanctions2022.source.json.
 *
 * Extra result columns, in million barrels (the same unit as "lost"), the disrupted node left out:
 *   shockedBloc, lostInsideBloc, lostOtherBlocs, lostUnaligned, passedOnInsideBloc, passedOnOtherBlocs,
 *   passedOnUnaligned, crossBlocRoutes (how many routes cross a bloc line, on the unchanged network of the
 *   same year AND data version),
 *   lostWest, lostEast (shortage at nodes in the bloc named "West" / "East", the disrupted node left out),
 *   lostWestChecked, lostUnalignedChecked (the same, also leaving out the places whose data are unreliable
 *   that year, the same list agentcountry uses for lostByOthersChecked).
 */
const { lossByNode } = require("../../../projects/agentcountry/simulation/js/metrics.js");
const { buildOilNetwork } = require("../../../projects/agentcountry/simulation/js/oil-network.js");
const LISTS = {
  assumed: require("./data/blocs.assumed.json"),
  sanctions2022: require("./data/blocs.sanctions2022.json"),
};

const blocMaps = {};
for (const [list, file] of Object.entries(LISTS)) {
  const blocOf = new Map();
  for (const [name, ids] of Object.entries(file.blocs)) for (const id of ids) {
    if (blocOf.has(id)) throw new Error(`${list}: ${id} is in two blocs`);
    blocOf.set(id, name);
  }
  blocMaps[list] = blocOf;
}
function blocsFor(settings) {
  const list = settings.blocList === undefined ? "assumed" : settings.blocList;
  if (!Object.hasOwn(blocMaps, list)) throw new Error(`blocList must be ${Object.keys(blocMaps).map((k) => `"${k}"`).join(" or ")}, not "${list}"`);
  const blocOf = blocMaps[list];
  const crosses = (from, to) => blocOf.has(from) && blocOf.has(to) && blocOf.get(from) !== blocOf.get(to);
  return { blocOf, crosses };
}

module.exports = {
  about: "Cap or drop oil routes that cross a bloc line (placeholder blocs, or the sourced 2022 sanctions blocs), and split losses by bloc.",
  params: ["blocs", "blocCap", "blocList"],

  network(net, settings) {
    const { blocOf, crosses } = blocsFor(settings);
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
    const { blocOf, crosses } = blocsFor(settings);
    const volume = run.settings.stepDays / 1000;
    const ids = run.net.ids, loss = lossByNode(run), base = lossByNode(still);
    const unreliable = new Set(net.excluded || []);
    const shocked = blocOf.get(ids[run.target]) || "unaligned";
    const groups = { inside: [], other: [], unaligned: [], West: [], East: [] };
    ids.forEach((id, i) => {
      if (i === run.target) return;
      const b = blocOf.get(id);
      if (!b) groups.unaligned.push(i);
      else if (b === shocked) groups.inside.push(i);
      else groups.other.push(i);
      if (b === "West" || b === "East") groups[b].push(i);
    });
    const checked = (g) => g.filter((i) => !unreliable.has(ids[i]));
    const lost = (g) => g.reduce((a, i) => a + loss[i], 0) * volume;
    const passed = (g) => g.reduce((a, i) => a + Math.max(0, loss[i] - base[i]), 0) * volume;
    // Count crossing routes on the unchanged network of the same year and data version, so the number is the same whatever the mode.
    const options = { routeGrowth: settings.routeGrowth };
    if (settings.data !== undefined) options.data = settings.data;
    const all = buildOilNetwork(settings.year, options);
    return {
      shockedBloc: shocked,
      lostInsideBloc: shocked === "unaligned" ? 0 : lost(groups.inside),
      lostOtherBlocs: lost(groups.other),
      lostUnaligned: lost(groups.unaligned),
      passedOnInsideBloc: shocked === "unaligned" ? 0 : passed(groups.inside),
      passedOnOtherBlocs: passed(groups.other),
      passedOnUnaligned: passed(groups.unaligned),
      crossBlocRoutes: all.routes.filter(([f, t]) => crosses(f, t)).length,
      lostWest: lost(groups.West),
      lostEast: lost(groups.East),
      lostWestChecked: lost(checked(groups.West)),
      lostUnalignedChecked: lost(checked(groups.unaligned)),
    };
  },
};
