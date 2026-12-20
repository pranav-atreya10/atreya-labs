/*
 * CASCADE MODEL. Pure calculation: no drawing, no page access, no random numbers.
 * The same network and settings always give exactly the same result.
 *
 * This is a prototype. Its rules are assumptions, not findings, and it has not
 * been tested against real trade.
 *
 * ONE STEP, in order:
 *   1. Output.    Each country can produce up to its normal production plus a
 *                 little spare. A disruption cuts production, and with exportHit also the most it can export.
 *   2. Supply.    Supply on hand = possible production + goods that arrived since
 *                 the last step. (Goods take one step to arrive, which is why
 *                 shortages spread in waves.)
 *   3. Sharing.   If supply cannot cover home needs plus export orders, the country
 *                 rations. "Home priority" decides who is cut first.
 *                 Stocks, if any, then fill a gap at home. They are never exported.
 *   4. Shipping.  Each buyer gets the same fraction of its order from that seller.
 *   5. Switching. Buyers move part of every UNFILLED order to their other suppliers,
 *                 up to each route's capacity. They cannot see that everyone else is
 *                 doing the same, so a healthy supplier can be swamped. Its usual
 *                 customers then go short too: that is the secondary shortage.
 *   6. Returning. When a usual supplier has room again, buyers drift back to it.
 *
 * VERSION 4 adds three optional settings. Left at their defaults, results equal version 3 exactly.
 *   sellerRule   "cutoff" (version 3): a seller that misses any part of an order counts as full.
 *                "gradual": room on a route = (capacity - order) x (share delivered) ^ sellerStrength.
 *                "choice": buyers move the same amount whatever sellerStrength is. Strength only decides WHICH sellers get it.
 *                See fillByChoice. This is the version 4 rule. "gradual" was an earlier draft, kept for comparison.
 *                A seller with no orders at all is judged by the part of its normal exports it could still deliver.
 *   spareAt      spare output for each place, in the network's unit. Raises output AND export limits by that amount.
 *   targetSpare  1 = the disrupted place can use its own spare output. 0 = not while it is disrupted.
 *
 * MODEL CHANGES drafted overnight (20 December 2026, not accepted), all off by default: alsoTargets, closures, stockDaysByNode,
 * release, allocation, priorityOf, shockKind, banRule, demandShock, termShare. See docs/model-changes-overnight.md.
 * Left at their defaults, every frame is exactly the same as before (simulation/tests/defaults-identical.test.js).
 */
(function (root) {
  const DEFAULTS = {
    target: "DEU",        // node to disrupt (a country or a region)
    severity: 0.8,        // 0..1, share of production and export ability lost
    switching: 0.4,       // 0..1, share of each unfilled order moved per step
    spare: 0.05,          // extra production and export ability above normal
    homePriority: 0.5,    // 0 = home and export cut equally, 1 = home needs first
    startStep: 2,         // disruption begins here, so normal trade is visible first
    duration: 12,         // steps at full severity
    repair: 8,            // steps to return to normal in a straight line
    returnRate: 0.3,      // share of the gap back to usual suppliers closed per step
    steps: 50,            // length of the run
    exportHit: 1,         // 1 = the disruption also damages export ability (ports). 0 = only production falls
    stockDays: 0,         // usable stocks at the start, in days of normal use
    shockPath: null,      // optional: the share lost at every step, used instead of the five shock settings
    stepDays: 30.4,       // length of one step, only used to turn stock days into amounts
    sellerRule: "cutoff", // "cutoff", "gradual" or "choice". See the top of this file
    sellerStrength: 10,   // used by "gradual" and "choice". Higher = buyers avoid an unreliable seller more strongly
    spareAt: null,        // optional: { SAU: 1000, ... }, added to "spare"
    targetSpare: 1,       // 1 or 0
    affectedAt: 0.02,     // "affected" = short by at least this share of demand
    // MODEL CHANGES (overnight draft, off by default; see docs/model-changes-overnight.md). Left at these values, results are unchanged.
    alsoTargets: [],      // change 1: more nodes hit by the same shock as target, e.g. ["MEAST"]
    closures: [],         // change 2: [{ tag, severity, startStep, duration, repair }], lanes that close. Needs routes with tags
    stockDaysByNode: null, // change 4: { ID: days }, used instead of stockDays for the nodes it names
    release: null,        // change 4: { holders: [ids], startStep, steps, perStep }, stock holders offer stock for sale
    allocation: "proRata", // change 5: how a short seller shares among its buyers: "proRata", "history", "priority" or "needFirst"
    priorityOf: null,     // change 5: { ID: score } for "priority". Higher is served first; places not named score 0
    shockKind: "output",  // change 6: "output" (production falls) or "export" (only exports fall: an export ban)
    banRule: null,        // change 6: { peers: [ids], theta, k, length, cut, trigger }, bans that set each other off
    demandShock: null,    // change 7: { nodes: [ids], jump, startStep, duration, repair }, demand rises by jump (0.3 = +30%)
    termShare: 0,         // change 8: share of each route's normal flow on a fixed term contract. A number, or { buyer ID: share }
  };
  const EPS = 1e-9;

  /** Turn the data file into arrays, and work out normal production. */
  function prepare(network) {
    const ids = network.countries.map((c) => c.id);
    const index = new Map(ids.map((id, i) => [id, i]));
    if (index.size !== ids.length) throw new Error("Two countries share an id");
    const seen = new Set();
    const routes = network.routes.map(([from, to, flow, capacity, tags]) => {
      const key = from + ">" + to;
      if (!index.has(from) || !index.has(to) || from === to) throw new Error("Bad route " + key);
      if (seen.has(key)) throw new Error("Route listed twice: " + key);
      if (!(flow >= 0 && capacity >= flow)) throw new Error("Flow is above capacity on " + key);
      seen.add(key);
      const route = { from: index.get(from), to: index.get(to), flow, capacity };
      // Change 2: an optional fifth element lists the chokepoints (sea lanes) the route crosses. Only kept when given.
      if (tags !== undefined) {
        if (!Array.isArray(tags) || !tags.every((t) => typeof t === "string")) throw new Error("Route tags must be a list of names on " + key);
        route.tags = tags;
      }
      return route;
    });
    const demand = network.countries.map((c) => c.demand);
    const exportsOf = ids.map((_, i) => sum(routes.filter((r) => r.from === i).map((r) => r.flow)));
    const importsOf = ids.map((_, i) => sum(routes.filter((r) => r.to === i).map((r) => r.flow)));
    const production = ids.map((id, i) => {
      const p = demand[i] + exportsOf[i] - importsOf[i];
      if (p < -EPS) throw new Error(id + " imports more than it uses and sells");
      return Math.max(0, p);
    });
    const prepared = { ids, index, routes, demand, exportsOf, importsOf, production, directShare: network.directShare || 0 };
    if (network.volumeDivisor !== undefined) prepared.volumeDivisor = network.volumeDivisor;   // change 3: unit of amounts, only kept when given
    return prepared;
  }

  /** How much of the disruption is active at this step (0 to severity). */
  function shockAt(step, s) {
    if (s.shockPath) return s.shockPath[step] || 0;
    const t = step - s.startStep;
    if (t < 0) return 0;
    if (t < s.duration) return s.severity;
    const repaired = s.repair > 0 ? (t - s.duration + 1) / (s.repair + 1) : 1;
    return s.severity * Math.max(0, 1 - repaired);
  }

  const CLOSURE_KEYS = ["tag", "severity", "startStep", "duration", "repair"];
  /** Change 2: check the closures setting. Every closure needs all five keys, and its tag must be on at least one route. */
  function checkClosures(closures, routes) {
    if (!Array.isArray(closures)) throw new Error("closures must be a list");
    const known = new Set(routes.flatMap((r) => r.tags || []));
    return closures.map((c, j) => {
      const where = "closures[" + j + "]";
      if (!c || typeof c !== "object") throw new Error(where + " must be an object");
      for (const key of Object.keys(c)) if (!CLOSURE_KEYS.includes(key)) throw new Error(where + ": unknown key " + key);
      for (const key of CLOSURE_KEYS) if (c[key] === undefined) throw new Error(where + " needs " + key);
      if (!known.has(c.tag)) throw new Error(where + ": no route has the tag " + JSON.stringify(c.tag) + " (build the network with route tags)");
      if (!(c.severity >= 0 && c.severity <= 1)) throw new Error(where + ": severity must be between 0 and 1");
      for (const key of ["startStep", "duration", "repair"]) if (!(c[key] >= 0 && c[key] < Infinity)) throw new Error(where + ": " + key + " must be 0 or more");
      return { tag: c.tag, severity: c.severity, startStep: c.startStep, duration: c.duration, repair: c.repair, shockPath: null };
    });
  }

  /** Change 2: share of each route still open at this step = product over its tags of (1 - closure). Same timing rule as shockAt. */
  function openShare(closures, routes, step) {
    const shut = new Map();
    for (const c of closures) shut.set(c.tag, (shut.get(c.tag) === undefined ? 1 : shut.get(c.tag)) * (1 - shockAt(step, c)));
    return routes.map((r) => (r.tags || []).reduce((x, t) => x * (shut.has(t) ? shut.get(t) : 1), 1));
  }

  const ALLOCATIONS = ["proRata", "history", "priority", "needFirst"];
  /** Change 5: priorityOf -> score by node index. Needed with "priority" and only allowed with it. */
  function checkPriority(s, net) {
    if (s.priorityOf === null || s.priorityOf === undefined) {
      if (s.allocation === "priority") throw new Error('allocation "priority" needs priorityOf: { ID: score }');
      return null;
    }
    if (s.allocation !== "priority") throw new Error('priorityOf only works with allocation "priority"');
    if (typeof s.priorityOf !== "object" || Array.isArray(s.priorityOf)) throw new Error("priorityOf must be { ID: score }");
    const score = net.ids.map(() => 0);
    for (const [id, x] of Object.entries(s.priorityOf)) {
      if (!net.index.has(id)) throw new Error("Unknown country in priorityOf: " + id);
      if (!(typeof x === "number" && Number.isFinite(x))) throw new Error("priorityOf " + id + " must be a number");
      score[net.index.get(id)] = x;
    }
    return score;
  }

  /**
   * Change 5: share amount among a seller's orders. Pure. Never gives an order more than it asked, and gives min(amount, all orders) in total.
   *   proRata    the same share of every order (the built-in rule)
   *   history    in proportion to key (each route's normal flow), then what is left in proportion to what is still missing
   *   priority, needFirst   the highest key first; equal keys share pro-rata
   */
  function allocate(rule, amount, orders, key) {
    const total = sum(orders), give = Math.min(Math.max(0, amount), total);
    if (total <= EPS) return orders.map(() => 0);
    if (rule === "proRata") return orders.map((o) => o * (give / total));
    if (rule === "history") {
      const got = waterfill(give, orders, key), rest = orders.map((o, a) => Math.max(0, o - got[a])), left = give - sum(got), more = sum(rest);
      return more > EPS && left > EPS ? got.map((x, a) => x + rest[a] * Math.min(1, left / more)) : got;
    }
    const got = orders.map(() => 0);
    let left = give;
    for (const level of [...new Set(key)].sort((a, b) => b - a)) {
      const group = orders.map((_, a) => a).filter((a) => key[a] === level), want = sum(group.map((a) => orders[a]));
      if (want <= EPS) continue;
      const part = Math.min(1, left / want);
      for (const a of group) got[a] = orders[a] * part;
      left -= want * part;
      if (left <= EPS) break;
    }
    return got;
  }

  /** Share amount in proportion to weight, never above cap; what a full one cannot take goes to the others. */
  function waterfill(amount, cap, weight) {
    const got = cap.map(() => 0);
    let open = cap.map((_, a) => a).filter((a) => cap[a] > EPS && weight[a] > EPS), left = Math.min(amount, sum(open.map((a) => cap[a])));
    while (open.length && left > EPS) {
      const each = left / sum(open.map((a) => weight[a])), full = open.filter((a) => weight[a] * each >= cap[a]);
      if (!full.length) { open.forEach((a) => { got[a] = weight[a] * each; }); break; }
      for (const a of full) { got[a] = cap[a]; left -= cap[a]; }
      open = open.filter((a) => !full.includes(a));
    }
    return got;
  }

  /** Change 8: contract volume on each route = the buyer's term share x the route's normal flow. null when every share is 0. */
  function termOf(termShare, net) {
    const ok = (x) => typeof x === "number" && x >= 0 && x <= 1;
    let share;
    if (typeof termShare === "number") {
      if (!ok(termShare)) throw new Error("termShare must be between 0 and 1");
      share = net.ids.map(() => termShare);
    } else if (termShare && typeof termShare === "object" && !Array.isArray(termShare)) {
      share = net.ids.map(() => 0);
      for (const [id, x] of Object.entries(termShare)) {
        if (!net.index.has(id)) throw new Error("Unknown country in termShare: " + id);
        if (!ok(x)) throw new Error("termShare " + id + " must be between 0 and 1");
        share[net.index.get(id)] = x;
      }
    } else throw new Error("termShare must be a number or { ID: share }");
    if (share.every((x) => x === 0)) return null;
    return net.routes.map((r) => share[r.to] * r.flow);
  }

  /** Change 7: check demandShock. The same timing as the main shock; jump is the share added to normal demand (0 to 10). */
  function checkDemandShock(d, net) {
    if (d === null || d === undefined) return null;
    if (typeof d !== "object" || Array.isArray(d)) throw new Error("demandShock must be { nodes, jump, startStep, duration, repair }");
    for (const key of Object.keys(d)) if (!["nodes", "jump", "startStep", "duration", "repair"].includes(key)) throw new Error("demandShock: unknown key " + key);
    for (const key of ["nodes", "jump", "startStep", "duration", "repair"]) if (d[key] === undefined) throw new Error("demandShock needs " + key);
    if (!Array.isArray(d.nodes) || !d.nodes.length) throw new Error("demandShock.nodes must be a list of node ids");
    const nodes = new Set();
    for (const id of d.nodes) {
      if (!net.index.has(id)) throw new Error("Unknown country in demandShock.nodes: " + id);
      if (nodes.has(net.index.get(id))) throw new Error("demandShock.nodes names " + id + " twice");
      nodes.add(net.index.get(id));
    }
    if (!(typeof d.jump === "number" && d.jump >= 0 && d.jump <= 10)) throw new Error("demandShock.jump must be from 0 to 10");
    for (const key of ["startStep", "duration", "repair"]) if (!(d[key] >= 0 && d[key] < Infinity)) throw new Error("demandShock." + key + " must be 0 or more");
    return { nodes, severity: d.jump, startStep: d.startStep, duration: d.duration, repair: d.repair, shockPath: null };
  }

  /**
   * Change 7: add (amount > 0) or take back (amount < 0) extra orders on a buyer's routes. Adding goes in proportion to each route's
   * normal flow, never above capacity. Taking back goes in proportion to the current orders, never below 0. Returns the amount changed.
   */
  function placeExtra(amount, mine, routes, orders) {
    if (amount > EPS) {
      const got = waterfill(amount, mine.map((k) => Math.max(0, routes[k].capacity - orders[k])), mine.map((k) => routes[k].flow));
      mine.forEach((k, a) => { orders[k] += got[a]; });
      return sum(got);
    }
    if (amount < -EPS) {
      const have = sum(mine.map((k) => orders[k])), part = have > EPS ? Math.min(1, -amount / have) : 0;
      mine.forEach((k) => { orders[k] -= orders[k] * part; });
      return -have * part;
    }
    return 0;
  }

  const BAN_KEYS = ["peers", "theta", "k", "length", "cut", "trigger"];
  /** Change 6: check banRule. trigger is optional ("shortage", the default, or "stock"). */
  function checkBanRule(rule, net) {
    if (rule === null || rule === undefined) return null;
    if (typeof rule !== "object" || Array.isArray(rule)) throw new Error("banRule must be { peers, theta, k, length, cut }");
    for (const key of Object.keys(rule)) if (!BAN_KEYS.includes(key)) throw new Error("banRule: unknown key " + key);
    if (!Array.isArray(rule.peers) || !rule.peers.length) throw new Error("banRule.peers must be a list of node ids");
    const peers = [];
    for (const id of rule.peers) {
      if (!net.index.has(id)) throw new Error("Unknown country in banRule.peers: " + id);
      if (peers.includes(net.index.get(id))) throw new Error("banRule.peers names " + id + " twice");
      peers.push(net.index.get(id));
    }
    if (!(rule.theta >= 0 && rule.theta <= 1)) throw new Error("banRule.theta must be between 0 and 1");
    if (!(Number.isInteger(rule.k) && rule.k >= 1)) throw new Error("banRule.k must be a whole number, 1 or more");
    if (!(Number.isInteger(rule.length) && rule.length >= 1)) throw new Error("banRule.length must be a whole number, 1 or more");
    if (!(rule.cut >= 0 && rule.cut <= 1)) throw new Error("banRule.cut must be between 0 and 1");
    const trigger = rule.trigger === undefined ? "shortage" : rule.trigger;
    if (!["shortage", "stock"].includes(trigger)) throw new Error('banRule.trigger must be "shortage" or "stock"');
    return { peers, theta: rule.theta, k: rule.k, length: rule.length, cut: rule.cut, trigger };
  }

  /**
   * Change 6: the ban decision, in one place so another decision maker can replace it later. Runs after each step's results.
   * A peer that is not banning starts a ban from the next step, for rule.length steps, if
   *   trigger "shortage": its shortage share (shortage / normal use) this step is above theta, or
   *   trigger "stock":    its stock share (stock / full stock) is below theta (only places that hold stocks), or
   *   at least k OTHER peers are banning this step.
   * Returns the steps of ban left for every node.
   */
  function decideBans(banLeft, banned, now, rule) {
    const left = banLeft.map((x) => Math.max(0, x - 1));
    const banning = rule.peers.filter((i) => banned[i]).length;
    for (const i of rule.peers) {
      if (left[i] > 0) continue;
      const short = now.demand[i] > EPS ? now.shortage[i] / now.demand[i] : 0;
      const low = rule.trigger === "stock" ? now.fullStock[i] > EPS && now.stock[i] / now.fullStock[i] < rule.theta : short > rule.theta;
      if (low || banning - (banned[i] ? 1 : 0) >= rule.k) left[i] = rule.length;   // others banning; its own ban that just ended does not count
    }
    return left;
  }

  /** Change 4: { ID: days } -> days by node index (only the named nodes), or null. */
  function checkStockDays(byId, net) {
    if (byId === null || byId === undefined) return null;
    if (typeof byId !== "object" || Array.isArray(byId)) throw new Error("stockDaysByNode must be { ID: days }");
    const out = [];
    for (const [id, days] of Object.entries(byId)) {
      if (!net.index.has(id)) throw new Error("Unknown country in stockDaysByNode: " + id);
      if (!(typeof days === "number" && days >= 0 && days < Infinity)) throw new Error("stockDaysByNode " + id + " must be 0 or more");
      out[net.index.get(id)] = days;
    }
    return out;
  }

  /** Change 4: check the release setting. */
  function checkRelease(r, net) {
    if (r === null || r === undefined) return null;
    if (typeof r !== "object" || Array.isArray(r)) throw new Error("release must be { holders, startStep, steps, perStep }");
    for (const key of Object.keys(r)) if (!["holders", "startStep", "steps", "perStep"].includes(key)) throw new Error("release: unknown key " + key);
    if (!Array.isArray(r.holders) || !r.holders.length) throw new Error("release.holders must be a list of node ids");
    const holders = new Set();
    for (const id of r.holders) {
      if (!net.index.has(id)) throw new Error("Unknown country in release.holders: " + id);
      if (holders.has(net.index.get(id))) throw new Error("release.holders names " + id + " twice");
      holders.add(net.index.get(id));
    }
    if (!(Number.isInteger(r.startStep) && r.startStep >= 0)) throw new Error("release.startStep must be a whole number, 0 or more");
    if (!(Number.isInteger(r.steps) && r.steps >= 1)) throw new Error("release.steps must be a whole number above 0");
    if (!(r.perStep > 0 && r.perStep <= 1)) throw new Error("release.perStep must be above 0 and at most 1");
    return { holders, startStep: r.startStep, steps: r.steps, perStep: r.perStep };
  }

  /** Run the whole simulation. Returns one frame per step. */
  function simulate(network, userSettings) {
    for (const key of Object.keys(userSettings || {})) if (!(key in DEFAULTS)) throw new Error("Unknown setting " + key);
    const s = Object.assign({}, DEFAULTS, userSettings);
    const net = prepare(network);
    const { routes, demand } = net;
    const n = net.ids.length;
    const target = net.index.get(s.target);
    if (target === undefined) throw new Error("Unknown country " + s.target);
    if (!Array.isArray(s.alsoTargets)) throw new Error("alsoTargets must be a list of node ids");
    const hit = new Set([target]);
    for (const id of s.alsoTargets) {
      if (!net.index.has(id)) throw new Error("Unknown country in alsoTargets: " + id);
      if (hit.has(net.index.get(id))) throw new Error("alsoTargets names " + id + " twice, or repeats target");
      hit.add(net.index.get(id));
    }
    const closures = checkClosures(s.closures, routes);
    const byNode = checkStockDays(s.stockDaysByNode, net);
    const release = checkRelease(s.release, net);
    if (!ALLOCATIONS.includes(s.allocation)) throw new Error("allocation must be one of " + ALLOCATIONS.join(", "));
    const priority = checkPriority(s, net);
    const mineOf = net.ids.map((_, i) => routes.map((r, k) => k).filter((k) => routes[k].from === i));   // each seller's routes
    let lastShort = new Array(n).fill(0);   // change 5: each node's shortage share in the step before, for "needFirst"
    if (!["output", "export"].includes(s.shockKind)) throw new Error('shockKind must be "output" or "export"');
    const banRule = checkBanRule(s.banRule, net);
    let banLeft = new Array(n).fill(0);     // change 6: steps of ban still to come for each node
    const demandShock = checkDemandShock(s.demandShock, net);
    const bumped = new Array(n).fill(0);     // change 7: extra orders each shocked node has placed so far
    const term = termOf(s.termShare, net);   // change 8: contract volume on each route, or null
    const buysOn = net.ids.map((_, i) => routes.map((r, k) => k).filter((k) => routes[k].to === i));
    for (const key of ["severity", "switching", "homePriority", "returnRate", "exportHit"])
      if (!(s[key] >= 0 && s[key] <= 1)) throw new Error(key + " must be between 0 and 1");
    for (const key of ["spare", "stockDays", "startStep", "duration", "repair", "affectedAt"])
      if (!(s[key] >= 0 && s[key] < Infinity)) throw new Error(key + " must be 0 or more");
    if (!(Number.isInteger(s.steps) && s.steps > 0)) throw new Error("steps must be a whole number above 0");
    if (s.shockPath && !s.shockPath.every((x) => x >= 0 && x <= 1)) throw new Error("shockPath values must be between 0 and 1");
    if (!["cutoff", "gradual", "choice"].includes(s.sellerRule)) throw new Error("sellerRule must be cutoff, gradual or choice");
    if (!(s.sellerStrength > 0 && s.sellerStrength < Infinity)) throw new Error("sellerStrength must be above 0");
    if (s.targetSpare !== 0 && s.targetSpare !== 1) throw new Error("targetSpare must be 0 or 1");
    for (const [id, x] of Object.entries(s.spareAt || {})) if (!net.index.has(id) || !(x >= 0 && x < Infinity)) throw new Error("Bad spareAt for " + id);
    const extra = net.ids.map((id) => (s.spareAt && s.spareAt[id]) || 0);
    if (!(s.stepDays > 0)) throw new Error("stepDays must be above 0");

    const directBuyers = new Set(routes.filter((r) => hit.has(r.from) && r.flow > net.directShare * demand[r.to]).map((r) => r.to));
    const totalDemand = sum(demand);
    let orders = routes.map((r) => r.flow);
    let arrivals = net.importsOf.slice();     // goods on the way in before step 0
    const fullStock = byNode
      ? demand.map((d, i) => d * (byNode[i] === undefined ? s.stockDays : byNode[i]) / s.stepDays)   // change 4
      : demand.map((d) => d * s.stockDays / s.stepDays);
    let stock = fullStock.slice();
    const everAffected = new Set();
    const moved = { wanted: 0, away: 0 };    // orders buyers tried to move, and the part that reached a different seller
    const frames = [];
    let lostSoFar = 0, worst = 0;

    for (let step = 0; step < s.steps; step++) {
      const shock = shockAt(step, s);
      const open = closures.length ? openShare(closures, routes, step) : null;   // change 2: share of each route still open
      // Change 7: this step's demand. prepare() worked out production from normal demand, so the starting world is unchanged.
      let need = demand;
      if (demandShock) {
        const jump = shockAt(step, demandShock);
        need = demand.map((d, i) => (demandShock.nodes.has(i) ? d * (1 + jump) : d));
        orders = orders.slice();
        for (const i of demandShock.nodes) bumped[i] += placeExtra(need[i] - demand[i] - bumped[i], buysOn[i], routes, orders);
      }
      const shipped = routes.map(() => 0);
      const home = new Array(n).fill(0);
      const produced = new Array(n).fill(0);
      const unused = new Array(n).fill(0);
      const exportRoom = new Array(n).fill(0);
      const offered = new Array(n).fill(0);  // share of its orders each seller delivered
      const drawn = new Array(n).fill(0), stored = new Array(n).fill(0);
      const releasing = release && step >= release.startStep && step < release.startStep + release.steps;
      const released = release ? new Array(n).fill(0) : null;   // change 4: stock sold or used this step by a holder
      const banned = banRule ? banLeft.map((x) => x > 0) : null;  // change 6
      const termGap = term ? routes.map(() => 0) : null;           // change 8: unfilled contract volume on each route

      for (let i = 0; i < n; i++) {
        const working = hit.has(i) ? 1 - shock : 1;
        const exportOnly = s.shockKind === "export";   // change 6: the shock cuts only what can be exported
        // 1. Output
        const usable = hit.has(i) && shock > EPS ? s.targetSpare : 1;
        const canProduce = (net.production[i] * (1 + s.spare * usable) + extra[i] * usable) * (exportOnly ? 1 : working);
        let canExport = (net.exportsOf[i] * (1 + s.spare * usable) + extra[i] * usable) * (exportOnly ? working : 1 - s.exportHit * (1 - working));
        if (banned && banned[i]) canExport *= 1 - banRule.cut;   // change 6: a ban cuts export ability
        // 2. Supply on hand
        let supply = canProduce + arrivals[i];
        // Change 4: while a release is on, a holder offers up to perStep x its full stock. It raises supply and export ability.
        const offer = releasing && release.holders.has(i) ? Math.min(stock[i], release.perStep * fullStock[i]) : 0;
        if (offer > 0) { supply += offer; canExport += offer; }
        // 3. Sharing
        let wanted = 0;
        routes.forEach((r, k) => { if (r.from === i) wanted += orders[k]; });
        const exportClaim = Math.min(wanted, canExport);
        const claims = need[i] + exportClaim;
        const share = claims > EPS ? Math.min(1, supply / claims) : 1;
        const equalShare = need[i] * share;
        const homeFirst = Math.min(need[i], supply);
        home[i] = equalShare + s.homePriority * (homeFirst - equalShare);
        let exported = Math.min(exportClaim, supply - home[i]);
        // 4. Shipping
        const filled = wanted > EPS ? exported / wanted : 1;
        let delivered = filled;
        if (term) {
          // Change 8: contract volumes first (pro-rata among them if the seller is short), then spot orders with what is left.
          let termWanted = 0;
          routes.forEach((r, k) => { if (r.from === i) termWanted += Math.min(orders[k], term[k]); });
          const termPart = termWanted > EPS ? Math.min(1, exported / termWanted) : 1, spotLeft = Math.max(0, exported - termWanted);
          const mine = mineOf[i], spot = mine.map((k) => orders[k] - Math.min(orders[k], term[k]));
          const spotKey = mine.map((k) => (s.allocation === "history" ? routes[k].flow : s.allocation === "priority" ? priority[routes[k].to] : lastShort[routes[k].to]));
          const spotGot = allocate(s.allocation, spotLeft, open ? spot.map((x, a) => Math.min(x, Math.max(0, routes[mine[a]].capacity * open[mine[a]] - Math.min(orders[mine[a]], term[mine[a]])))) : spot, spotKey);
          mine.forEach((k, a) => {
            const fixed = Math.min(orders[k], term[k]), got = fixed * termPart;
            shipped[k] = spotLeft > 0 ? got + spotGot[a] : got;
            termGap[k] = fixed - got;
          });
        } else if (s.allocation === "proRata") routes.forEach((r, k) => { if (r.from === i) shipped[k] = orders[k] * filled; });
        else {
          // Change 5: another sharing rule. On a closed lane (change 2) an order counts only up to what the lane can carry.
          const mine = mineOf[i], caps = mine.map((k) => (open ? Math.min(orders[k], routes[k].capacity * open[k]) : orders[k]));
          const key = mine.map((k) => (s.allocation === "history" ? routes[k].flow : s.allocation === "priority" ? priority[routes[k].to] : lastShort[routes[k].to]));
          const got = allocate(s.allocation, Math.min(exported, sum(caps)), caps, key);
          mine.forEach((k, a) => { shipped[k] = got[a]; });
        }
        if (open) {
          // Change 2: a closed lane carries at most capacity x share open. What cannot ship stays with the seller.
          let sent = 0;
          routes.forEach((r, k) => { if (r.from === i) { shipped[k] = Math.min(shipped[k], r.capacity * open[k]); sent += shipped[k]; } });
          exported = Math.min(exported, sent);
          delivered = wanted > EPS ? exported / wanted : 1;
        }
        // Imports are used before anything is produced, so spare output is never wasted.
        const used = home[i] + exported;
        // Change 4: released stock only covers what output and arrivals cannot. The rest of the offer stays in stock.
        const out = offer > 0 ? Math.min(offer, Math.max(0, used - arrivals[i] - canProduce)) : 0;
        if (released) released[i] = out;
        produced[i] = Math.max(0, used - arrivals[i] - out);
        const left = Math.max(0, arrivals[i] - used);
        const inStock = out > 0 ? stock[i] - out : stock[i];
        // Stocks: fill the gap at home. Only goods that arrive and are not needed refill them.
        drawn[i] = Math.min(inStock, Math.max(0, need[i] - home[i]));
        home[i] += drawn[i];
        stored[i] = Math.min(left, fullStock[i] - inStock);
        unused[i] = left - stored[i];
        exportRoom[i] = Math.max(0, Math.min(canExport - exported, supply - used));
        offered[i] = wanted > EPS ? delivered : net.exportsOf[i] > EPS ? Math.min(1, exportRoom[i] / net.exportsOf[i]) : exportRoom[i] > EPS ? 1 : 0;
      }

      // Results of this step
      const shortage = need.map((d, i) => Math.max(0, d - home[i]));   // change 7: against this step's demand
      if (s.allocation === "needFirst") lastShort = shortage.map((x, i) => (demand[i] > EPS ? x / demand[i] : 0));
      const status = shortage.map((x, i) => {
        if (hit.has(i) && shock > EPS) return "disrupted";
        if (need[i] <= EPS || x < s.affectedAt * need[i]) return "normal";
        return hit.has(i) || directBuyers.has(i) ? "direct" : "indirect";
      });
      status.forEach((v, i) => { if (!hit.has(i) && v !== "normal") everAffected.add(i); });
      const short = sum(shortage);
      lostSoFar += short;
      worst = Math.max(worst, short);
      stock = released ? stock.map((x, i) => x - released[i] - drawn[i] + stored[i]) : stock.map((x, i) => x - drawn[i] + stored[i]);
      frames.push({
        step, shock, orders: orders.slice(), shipped, arrivals: arrivals.slice(), produced, unused,
        drawn, stored, stock,
        consumed: home, shortage, status, totalShortage: short, shortageShare: short / totalDemand,
        lostSoFar, worstSoFar: worst,
        affectedNow: status.filter((v, i) => !hit.has(i) && v !== "normal").length,
        affectedEver: everAffected.size,
        // Recovery: how much of the worst shortage so far has gone away. null = no shortage yet.
        recovery: worst > s.affectedAt * 0.1 * totalDemand ? 1 - short / worst : null,
      });
      if (open) frames[frames.length - 1].open = open;
      if (released) frames[frames.length - 1].released = released;
      if (demandShock) frames[frames.length - 1].demandNow = need;
      if (banRule) {
        frames[frames.length - 1].banned = banned;
        banLeft = decideBans(banLeft, banned, { shortage, demand, stock, fullStock }, banRule);
      }

      // 5 and 6. Orders for the next step
      orders = nextOrders(routes, orders, shipped, exportRoom, s, n, offered, moved, open, termGap);
      arrivals = new Array(n).fill(0);
      routes.forEach((r, k) => { arrivals[r.to] += shipped[k]; });
    }

    return { settings: s, net, target, targets: [...hit], directBuyers, totalDemand, frames, moved };
  }

  /**
   * The "choice" rule. Share an amount among sellers in proportion to room x reliability ^ strength, never above a seller's room.
   * When a seller is full, the rest goes to the next best ones. So the total placed is min(amount, all room), whatever the strength.
   * Sellers that deliver nothing are never chosen.
   */
  function fillByChoice(amount, room, reliability, strength) {
    const given = room.map(() => 0);
    let open = room.map((_, a) => a).filter((a) => room[a] > EPS && reliability[a] > EPS);
    let left = Math.min(amount, sum(open.map((a) => room[a])));
    while (open.length && left > 0) {
      const best = Math.max(...open.map((a) => Math.log(reliability[a])));      // dividing by the best keeps tiny powers from becoming 0
      const weight = open.map((a) => room[a] * Math.exp(strength * (Math.log(reliability[a]) - best))), each = left / sum(weight);
      const full = open.filter((a, j) => weight[j] * each >= room[a]);
      if (!full.length) { open.forEach((a, j) => { given[a] = weight[j] * each; }); break; }
      for (const a of full) { given[a] = room[a]; left -= room[a]; }
      open = open.filter((a) => !full.includes(a));
    }
    return given;
  }

  /** Each buyer keeps its total orders constant. Only the choice of seller changes. */
  function nextOrders(routes, orders, shipped, exportRoom, s, n, offered, moved, open, termGap) {
    const next = orders.slice();
    // Free room on a route. Change 2: on a (partly) closed lane only capacity x share open counts, and never below 0.
    const free = open ? (k) => Math.max(0, routes[k].capacity * open[k] - orders[k]) : (k) => routes[k].capacity - orders[k];
    for (let buyer = 0; buyer < n; buyer++) {
      const mine = [];
      routes.forEach((r, k) => { if (r.to === buyer) mine.push(k); });

      // 5. Switching: move part of each unfilled order to sellers with room. How room is judged depends on sellerRule.
      // Change 8: an unfilled contract volume never moves. Only the unfilled spot part can.
      const unfilled = termGap ? mine.map((k) => Math.max(0, orders[k] - shipped[k] - termGap[k])) : mine.map((k) => orders[k] - shipped[k]);
      if (s.sellerRule === "choice") {
        const wantMove = unfilled.map((u) => u * s.switching), wanted = sum(wantMove);
        moved.wanted += wanted;
        if (wanted <= EPS) continue;
        const given = fillByChoice(wanted, mine.map(free), mine.map((k) => offered[routes[k].from]), s.sellerStrength), out = sum(given) / wanted;
        mine.forEach((k, a) => { const change = given[a] - wantMove[a] * out; next[k] += change; moved.away += Math.max(0, change); });
        continue;
      }
      const room = s.sellerRule === "gradual"
        ? mine.map((k) => free(k) * Math.pow(offered[routes[k].from], s.sellerStrength))
        : mine.map((k, a) => (unfilled[a] > 1e-6 * (orders[k] + 1) ? 0 : free(k)));
      const wantMove = unfilled.map((u) => u * s.switching);
      const totalMove = Math.min(sum(wantMove), sum(room));
      moved.wanted += sum(wantMove);
      if (totalMove > EPS) {
        const out = totalMove / sum(wantMove), into = totalMove / sum(room);
        mine.forEach((k, a) => { const change = room[a] * into - wantMove[a] * out; next[k] += change; moved.away += Math.max(0, change); });
      }
    }

    // 6. Returning: go back towards usual orders, but only into room the seller really has.
    const wish = open
      ? routes.map((r, k) => Math.min(Math.max(0, r.flow - next[k]) * s.returnRate, Math.max(0, r.capacity * open[k] - next[k])))   // change 2: never back onto a closed lane
      : routes.map((r, k) => Math.max(0, r.flow - next[k]) * s.returnRate);
    const perSeller = new Array(n).fill(0);
    routes.forEach((r, k) => { perSeller[r.from] += wish[k]; });
    const granted = routes.map((r, k) => wish[k] * Math.min(1, perSeller[r.from] > EPS ? exportRoom[r.from] / perSeller[r.from] : 0));
    for (let buyer = 0; buyer < n; buyer++) {
      let back = 0, extra = 0;
      routes.forEach((r, k) => {
        if (r.to !== buyer) return;
        back += granted[k];
        extra += Math.max(0, next[k] - r.flow);
      });
      const moved = Math.min(back, extra);
      if (moved <= EPS) continue;
      routes.forEach((r, k) => {
        if (r.to !== buyer) return;
        next[k] += granted[k] * (moved / back) - Math.max(0, next[k] - r.flow) * (moved / extra);
      });
    }
    return next;
  }

  function sum(values) {
    let total = 0;
    for (const v of values) total += v;
    return total;
  }

  const api = { DEFAULTS, prepare, shockAt, simulate, fillByChoice, openShare, allocate, ALLOCATIONS, decideBans };
  root.CascadeModel = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
