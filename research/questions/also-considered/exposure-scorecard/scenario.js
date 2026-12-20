/*
 * SCENARIO for The Exposure Scorecard (research/questions/also-considered/exposure-scorecard).
 * Runs through lab/adapters/agentcountry.js. It does not change agentcountry.
 *
 * Settings it adds (scalars, so they can go in a plan's "grid"; lab/run.js does not quote CSV values):
 *   lane:        one chokepoint tag (hormuz, malacca, suez, bab-el-mandeb, turkish-straits, panama,
 *                danish-straits, cape). It becomes agentcountry's "closures" setting (model change 2):
 *                [{ tag: lane, severity: 1, startStep: 2, duration: closeMonths, repair: 1 }]
 *                = the lane is fully closed from month 2 for closeMonths months, then reopens over 1 month.
 *   closeMonths: how many months the lane is fully closed (whole number, 1 or more).
 *
 * Extra result columns, one set per node id X (all 40 nodes, in geography.js order):
 *   dmg_X   simulated damage: X's total shortage over the whole run divided by X's normal monthly use
 *           (= "months of normal use lost"). From the run itself.
 *   euse_X  EXPOSURE INDEX A, "use exposure": X's normal imports on routes that cross the lane, divided by X's
 *           normal use. Worked out from the normal network only (no simulation).
 *   eimp_X  EXPOSURE INDEX B, "import exposure": the same imports divided by X's total normal imports
 *           (0 if X imports nothing). From the normal network only.
 *   inc_X   1 if X is in the comparison set: normal use at least 0.1% of world use AND X's data are not
 *           on agentcountry's unreliable list for that year (net.excluded). Else 0.
 * And:
 *   worldShort     total shortage at all 40 nodes, million barrels (the target has no shock, so it counts too)
 *   laneTradeShare share of the year's crude trade volume (normal flow) on routes that cross the lane
 *   nExposed       number of included places with euse > 0
 * The route tags come from agentcountry's own simulation/js/route-tags.js (ASSUMED ports, see
 * projects/agentcountry/docs/model-changes-overnight.md, change 2).
 */
const { lossByNode } = require("../../../../projects/agentcountry/simulation/js/metrics.js");
const ROUTE_TAGS = require("../../../../projects/agentcountry/simulation/js/route-tags.js");
const geography = require("../../../../projects/agentcountry/simulation/js/geography.js");
const LANES = [...new Set(Object.values(ROUTE_TAGS).flat())].sort();
const IDS = geography.nodes.map((n) => n.id);

function exposures(net, lane) {
  const demand = new Map(net.countries.map((c) => [c.id, c.demand]));
  const imports = new Map(IDS.map((id) => [id, 0])), onLane = new Map(IDS.map((id) => [id, 0]));
  let trade = 0, laneTrade = 0;
  for (const [from, to, flow] of net.routes) {
    const tags = ROUTE_TAGS[`${from}>${to}`] || [];
    imports.set(to, imports.get(to) + flow);
    trade += flow;
    if (tags.includes(lane)) { onLane.set(to, onLane.get(to) + flow); laneTrade += flow; }
  }
  const worldUse = [...demand.values()].reduce((a, b) => a + b, 0);
  const unreliable = new Set(net.excluded || []);
  const out = {};
  for (const id of IDS) {
    const d = demand.get(id) || 0, imp = imports.get(id);
    out[id] = {
      euse: d > 1e-9 ? onLane.get(id) / d : 0,
      eimp: imp > 1e-9 ? onLane.get(id) / imp : 0,
      inc: d >= 0.001 * worldUse && !unreliable.has(id) ? 1 : 0,
    };
  }
  return { byNode: out, laneTradeShare: trade > 0 ? laneTrade / trade : 0 };
}

module.exports = {
  about: "Close one chokepoint lane fully (model change 2) and record each place's simulated damage next to two simple exposure indices worked out from the normal network.",
  params: ["lane", "closeMonths"],

  settings(settings) {
    const { lane, closeMonths } = settings;
    if (!LANES.includes(lane)) throw new Error(`lane must be one of ${LANES.join(", ")}, not "${lane}"`);
    if (!(Number.isInteger(closeMonths) && closeMonths >= 1)) throw new Error("closeMonths must be a whole number, 1 or more");
    if (settings.closures !== undefined) throw new Error("give lane and closeMonths, not closures");
    return { ...settings, closures: [{ tag: lane, severity: 1, startStep: 2, duration: closeMonths, repair: 1 }] };
  },

  measure(run, still, net, settings) {
    const { byNode, laneTradeShare } = exposures(net, settings.lane);
    const loss = lossByNode(run), ids = run.net.ids, volume = run.settings.stepDays / 1000;
    const row = {};
    ids.forEach((id, i) => {
      const d = run.net.demand[i];
      row["dmg_" + id] = d > 1e-9 ? loss[i] / d : 0;
    });
    for (const id of ids) { row["euse_" + id] = byNode[id].euse; row["eimp_" + id] = byNode[id].eimp; row["inc_" + id] = byNode[id].inc; }
    row.worldShort = loss.reduce((a, b) => a + b, 0) * volume;
    row.laneTradeShare = laneTradeShare;
    row.nExposed = ids.filter((id) => byNode[id].inc && byNode[id].euse > 0).length;
    return row;
  },
};
