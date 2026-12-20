/*
 * SCENARIO for The Narrow Canal (research/questions/also-considered/narrow-canal).
 * Runs through lab/adapters/agentcountry.js. It does not change agentcountry.
 *
 * Settings it adds (scalars, so they can go in a plan's "grid"; lab/run.js does not quote CSV values):
 *   lane:          one chokepoint tag (model change 2), for example "panama".
 *   laneCut:       share of the lane's NORMAL flow that cannot pass, from 0 (exclusive) to 1. 1 = full closure,
 *                  0.5 = a throughput cap at half the normal flow (like the 2023-24 Panama drought limits).
 *   blockedMonths: lane-flow-months blocked in total. The closure lasts blockedMonths / laneCut months, so every
 *                  laneCut blocks the same amount of normal lane flow (must come out as a whole number).
 *
 * WHY THE SEVERITY IS CONVERTED: in agentcountry a closure of severity s lets a route carry capacity x (1 - s),
 * and every route's capacity is routeGrowth (default 3) x its normal flow. So "carry (1 - laneCut) of the normal
 * flow" is a closure severity of 1 - (1 - laneCut) / routeGrowth. Without this, a 50% closure would leave 1.5 x
 * the normal flow and cut nothing. The scenario checks that every route's capacity really is routeGrowth x flow.
 * The cap is per route (each route through the lane keeps (1 - laneCut) of its own normal flow). The model has
 * no lane-wide pool of slots, so ships cannot bid for passage; who loses is decided by buyers switching and by
 * how short sellers share (the "allocation" setting, model change 5).
 *
 * Closure: [{ tag: lane, severity: as above, startStep: 2, duration: blockedMonths / laneCut, repair: 0 }].
 *
 * Extra result columns (million barrels, whole run). "Checked" = leaving out the places whose data agentcountry
 * marks unreliable that year (net.excluded). A "lane user" is a checked place whose normal imports on routes
 * through the lane are at least 1% of its normal use; every other checked place is a "bystander".
 *   closeMonths, closureSeverity, laneTradeShare (share of crude trade volume through the lane),
 *   nUsers, worldShortChecked, userShort, bystanderShort, userShare (= userShort / worldShortChecked, 0 if none),
 *   topPlace, topShare (largest single checked place's share of worldShortChecked),
 *   placesHurt (checked places that lost at least 10% of one month of normal use over the run).
 */
const { lossByNode } = require("../../../../projects/agentcountry/simulation/js/metrics.js");
const ROUTE_TAGS = require("../../../../projects/agentcountry/simulation/js/route-tags.js");
const LANES = [...new Set(Object.values(ROUTE_TAGS).flat())].sort();
const DEFAULT_GROWTH = 3;   // agentcountry's ROUTE_GROWTH in oil-network.js; checked against the network in network()

function closeMonthsOf(s) {
  const m = s.blockedMonths / s.laneCut;
  if (!(Math.abs(m - Math.round(m)) < 1e-9 && Math.round(m) >= 1)) throw new Error(`blockedMonths / laneCut must be a whole number of months, not ${m}`);
  return Math.round(m);
}

module.exports = {
  about: "Cap a chokepoint lane at a share of its normal flow (model change 2, severity converted for route headroom) for blockedMonths / laneCut months, and split shortage between lane users and bystanders.",
  params: ["lane", "laneCut", "blockedMonths"],

  settings(settings) {
    const { lane, laneCut } = settings;
    if (!LANES.includes(lane)) throw new Error(`lane must be one of ${LANES.join(", ")}, not "${lane}"`);
    if (!(typeof laneCut === "number" && laneCut > 0 && laneCut <= 1)) throw new Error("laneCut must be above 0 and at most 1");
    if (settings.closures !== undefined) throw new Error("give lane, laneCut and blockedMonths, not closures");
    const growth = settings.routeGrowth === undefined ? DEFAULT_GROWTH : settings.routeGrowth;
    const severity = 1 - (1 - laneCut) / growth;
    return { ...settings, closures: [{ tag: lane, severity, startStep: 2, duration: closeMonthsOf(settings), repair: 0 }] };
  },

  network(net, settings) {
    const growth = settings.routeGrowth === undefined ? DEFAULT_GROWTH : settings.routeGrowth;
    for (const [from, to, flow, capacity] of net.routes)
      if (Math.abs(capacity - growth * flow) > 1e-6 * Math.max(1, capacity)) throw new Error(`route ${from}>${to}: capacity is not ${growth} x flow, so laneCut cannot be converted`);
    return net;
  },

  measure(run, still, net, settings) {
    const ids = run.net.ids, demand = run.net.demand, loss = lossByNode(run), volume = run.settings.stepDays / 1000;
    const unreliable = new Set(net.excluded || []);
    const onLane = new Map(ids.map((id) => [id, 0]));
    let trade = 0, laneTrade = 0;
    for (const [from, to, flow] of net.routes) {
      trade += flow;
      if ((ROUTE_TAGS[`${from}>${to}`] || []).includes(settings.lane)) { onLane.set(to, onLane.get(to) + flow); laneTrade += flow; }
    }
    const checked = ids.map((id, i) => i).filter((i) => !unreliable.has(ids[i]));
    const isUser = (i) => demand[i] > 1e-9 && onLane.get(ids[i]) >= 0.01 * demand[i];
    const sum = (list) => list.reduce((a, i) => a + loss[i], 0) * volume;
    const world = sum(checked), users = checked.filter(isUser), bystanders = checked.filter((i) => !isUser(i));
    const top = checked.reduce((b, i) => (b === null || loss[i] > loss[b] ? i : b), null);
    return {
      closeMonths: closeMonthsOf(settings),
      closureSeverity: run.settings.closures[0].severity,
      laneTradeShare: trade > 0 ? laneTrade / trade : 0,
      nUsers: users.length,
      worldShortChecked: world,
      userShort: sum(users),
      bystanderShort: sum(bystanders),
      userShare: world > 1e-12 ? sum(users) / world : 0,
      topPlace: world > 1e-12 ? ids[top] : "",
      topShare: world > 1e-12 ? (loss[top] * volume) / world : 0,
      placesHurt: checked.filter((i) => demand[i] > 1e-9 && loss[i] >= 0.1 * demand[i]).length,
    };
  },
};
