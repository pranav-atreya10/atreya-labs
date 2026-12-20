/*
 * Runs a grid of simulations on the real oil network and writes one row per run.
 *   node simulation/tools/experiment.js --check experiments/main_v4.json    checks the plan, runs nothing
 *   node simulation/tools/experiment.js experiments/smoke_v4.json           runs it
 * Every setting is checked before anything runs, so a typing mistake stops the experiment instead of being ignored.
 * EVERY plan needs a hypothesis and "approved": true, set by the student. The only exception is a plan marked
 * "software_check": true, which may use 2019 only and at most 50 runs.
 * Also used by src/oil_benchmark.py:  --scenario '{"year":2019,"target":"SAU"}'  prints one run as JSON.
 */
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { execFileSync } = require("child_process");
const { simulate, DEFAULTS } = require("../js/model.js");
const { buildOilNetwork, placeSpare, jodiStockDays, unreliableIn, RESIDUAL, YEARS, DATA_VERSIONS, SPARE_PLACEMENTS, SETTINGS } = require("../js/oil-network.js");
const { measure } = require("../js/metrics.js");
const { buildNetwork, unreliableIn: unreliableFor, dataFileOf, isOil, PRODUCTS } = require("../js/network.js");   // change 3
const geography = require("../js/geography.js");
const ROOT = path.join(__dirname, "..", "..");

const NODE_IDS = geography.nodes.map((n) => n.id);
const ROUTE_TAGS = require("../js/route-tags.js"), TAG_NAMES = [...new Set(Object.values(ROUTE_TAGS).flat())].sort();
const isMap = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const closureOk = (c) => c !== null && typeof c === "object" && !Array.isArray(c) && Object.keys(c).sort().join() === "duration,repair,severity,startStep,tag" &&
  TAG_NAMES.includes(c.tag) && typeof c.severity === "number" && c.severity >= 0 && c.severity <= 1 && ["startStep", "duration", "repair"].every((k) => Number.isInteger(c[k]) && c[k] >= 0 && c[k] <= 1000);
const oneOf = (list) => [(v) => list.includes(v), "one of " + list.join(", ")];
const between = (low, high) => [(v) => typeof v === "number" && v >= low && v <= high, `a number from ${low} to ${high}`];
const whole = (low, high) => [(v) => Number.isInteger(v) && v >= low && v <= high, `a whole number from ${low} to ${high}`];
/** Every setting a plan may use, and its allowed values. */
const ALLOWED = {
  year: oneOf(YEARS), data: oneOf(DATA_VERSIONS),
  // Change 3: the product (HS code; default "270900" crude oil) and, for other products, where production comes from
  product: oneOf(Object.keys(PRODUCTS)), production: oneOf([...new Set(Object.values(PRODUCTS).flatMap((p) => p.productions))]), target: oneOf(geography.nodes.map((n) => n.id)), routeGrowth: between(1, 100),
  spareWhere: oneOf(SPARE_PLACEMENTS), spareShare: between(0, 1), spareResidual: between(0, 0.3),
  sellerRule: oneOf(["cutoff", "gradual", "choice"]), sellerStrength: between(0.1, 1000), targetSpare: oneOf([0, 1]),
  severity: between(0, 1), switching: between(0, 1), homePriority: between(0, 1), returnRate: between(0, 1), exportHit: between(0, 1),
  spare: between(0, 1), stockDays: between(0, 365), affectedAt: between(0, 1), stepDays: between(0.01, 366),
  startStep: whole(0, 1000), duration: whole(0, 1000), repair: whole(0, 1000), steps: whole(1, 2000),
  shockPath: [(v) => Array.isArray(v) && v.length > 0 && v.every((x) => x >= 0 && x <= 1), "a list of numbers from 0 to 1"],
  // Model changes drafted overnight (docs/model-changes-overnight.md). All off by default.
  closures: [(v) => Array.isArray(v) && v.every(closureOk), "a list of { tag, severity, startStep, duration, repair }, tag one of " + TAG_NAMES.join(", ") + ", severity from 0 to 1, the steps whole numbers from 0 to 1000"],
  stockDaysByNode: [(v) => v === null || isMap(v) && Object.entries(v).every(([id, d]) => NODE_IDS.includes(id) && typeof d === "number" && d >= 0 && d <= 365), "null (off) or { ID: days } with node ids and days from 0 to 365"],
  stocks: oneOf(["jodi", "usda_psd"]),
  release: [(v) => v === null || isMap(v) && Object.keys(v).sort().join() === "holders,perStep,startStep,steps" && Array.isArray(v.holders) && v.holders.length > 0 && v.holders.every((id) => NODE_IDS.includes(id)) &&
    new Set(v.holders).size === v.holders.length && Number.isInteger(v.startStep) && v.startStep >= 0 && v.startStep <= 1000 && Number.isInteger(v.steps) && v.steps >= 1 && v.steps <= 1000 &&
    typeof v.perStep === "number" && v.perStep > 0 && v.perStep <= 1, "null (off) or { holders: [different node ids], startStep: 0 to 1000, steps: 1 to 1000, perStep: above 0, at most 1 }"],
  allocation: oneOf(["proRata", "history", "priority", "needFirst"]),
  priorityOf: [(v) => v === null || isMap(v) && Object.entries(v).every(([id, x]) => NODE_IDS.includes(id) && typeof x === "number" && Number.isFinite(x)), "null (off) or { ID: score } with node ids and numbers"],
  shockKind: oneOf(["output", "export"]),
  banRule: [(v) => v === null || isMap(v) && Object.keys(v).every((key) => ["peers", "theta", "k", "length", "cut", "trigger"].includes(key)) && Array.isArray(v.peers) && v.peers.length > 0 &&
    v.peers.every((id) => NODE_IDS.includes(id)) && new Set(v.peers).size === v.peers.length && typeof v.theta === "number" && v.theta >= 0 && v.theta <= 1 && Number.isInteger(v.k) && v.k >= 1 &&
    Number.isInteger(v.length) && v.length >= 1 && v.length <= 1000 && typeof v.cut === "number" && v.cut >= 0 && v.cut <= 1 && (v.trigger === undefined || ["shortage", "stock"].includes(v.trigger)),
    'null (off) or { peers: [different node ids], theta: 0 to 1, k: whole number 1 or more, length: 1 to 1000, cut: 0 to 1, trigger (optional): "shortage" or "stock" }'],
  demandShock: [(v) => v === null || isMap(v) && Object.keys(v).sort().join() === "duration,jump,nodes,repair,startStep" && Array.isArray(v.nodes) && v.nodes.length > 0 && v.nodes.every((id) => NODE_IDS.includes(id)) &&
    new Set(v.nodes).size === v.nodes.length && typeof v.jump === "number" && v.jump >= 0 && v.jump <= 10 && ["startStep", "duration", "repair"].every((k) => Number.isInteger(v[k]) && v[k] >= 0 && v[k] <= 1000),
    "null (off) or { nodes: [different node ids], jump: 0 to 10, startStep, duration, repair: whole numbers from 0 to 1000 }"],
  termShare: [(v) => (typeof v === "number" && v >= 0 && v <= 1) || isMap(v) && Object.entries(v).every(([id, x]) => NODE_IDS.includes(id) && typeof x === "number" && x >= 0 && x <= 1),
    "a number from 0 to 1, or { buyer ID: share from 0 to 1 }"],
  alsoTargets: [(v) => Array.isArray(v) && v.every((id) => NODE_IDS.includes(id)) && new Set(v).size === v.length, "a list of different node ids (" + "see simulation/js/geography.js)"],
};

const cache = new Map();
function networkAt(year, data, product, production) {
  const key = [data, year, product, production].join("|");
  if (!cache.has(key)) cache.set(key, isOil(product) ? buildOilNetwork(year, { data }) : buildNetwork(year, { data, product, production }));
  return cache.get(key);
}

/** Problems with one set of settings. An empty list means it is fine. */
function problems(settings) {
  const bad = [];
  for (const [key, value] of Object.entries(settings)) {
    if (!Object.hasOwn(ALLOWED, key)) bad.push(`unknown setting "${key}"`);
    else if (!ALLOWED[key][0](value)) bad.push(`${key} = ${JSON.stringify(value)} is not ${ALLOWED[key][1]}`);
  }
  const has = (key) => settings[key] !== undefined;
  if (!has("year")) bad.push("year is missing");
  if (has("spareWhere") !== has("spareShare")) bad.push("spareWhere and spareShare must be given together");
  if (has("spareResidual") && !has("spareWhere")) bad.push("spareResidual only works with spareWhere");
  if (has("spareWhere") && has("spare")) bad.push("use spare (version 3 rule) or spareWhere with spareShare, not both");
  if (!has("target")) bad.push("target is missing");
  // Change 3: settings that only make sense for some products
  const spec = PRODUCTS[settings.product === undefined ? "270900" : settings.product];
  if (spec && has("production") && !spec.productions.includes(settings.production)) bad.push(`production "${settings.production}" is not available for product ${settings.product || "270900"} (one of ${spec.productions.join(", ")})`);
  if (spec && has("data") && !spec.dataVersions.includes(settings.data)) bad.push(`data "${settings.data}" is not available for product ${settings.product || "270900"} (one of ${spec.dataVersions.join(", ")})`);
  if (spec && has("stocks") && spec.stocks !== settings.stocks) bad.push(`stocks "${settings.stocks}" is not available for product ${settings.product || "270900"}` + (spec.stocks ? ` (use "${spec.stocks}")` : " (it has no stock data)"));
  if (!isOil(settings.product) && has("spareWhere") && settings.spareWhere !== "even") bad.push('spareWhere "saudi" and "middle_east" are crude-oil placements; other products allow "even" only');
  const strong = ["gradual", "choice"].includes(settings.sellerRule);
  if (strong && !has("sellerStrength")) bad.push(`sellerRule "${settings.sellerRule}" needs a sellerStrength`);
  if (has("shockPath")) for (const key of ["severity", "startStep", "duration", "repair"]) if (has(key)) bad.push(`${key} is ignored when shockPath is given, so leave it out`);
  const full = { ...SETTINGS, ...settings };
  if (!has("shockPath") && full.steps < full.startStep + full.duration + full.repair + 3) bad.push("steps is too small: the run would end before recovery can be measured");
  if (has("sellerStrength") && !strong) bad.push('sellerStrength only works with sellerRule "gradual" or "choice"');
  if (Array.isArray(settings.closures)) settings.closures.forEach((c, j) => { if (!closureOk(c)) bad.push(`closures[${j}] = ${JSON.stringify(c)} needs exactly tag (one of ${TAG_NAMES.join(", ")}), severity (0 to 1), startStep, duration and repair (whole numbers)`); });
  if (isMap(settings.stockDaysByNode)) for (const id of Object.keys(settings.stockDaysByNode)) if (!NODE_IDS.includes(id)) bad.push(`stockDaysByNode: unknown node id "${id}"`);
  if (isMap(settings.release) && Array.isArray(settings.release.holders)) for (const id of settings.release.holders) if (!NODE_IDS.includes(id)) bad.push(`release.holders: unknown node id "${id}"`);
  if (has("stocks") && has("stockDaysByNode")) bad.push("use stocks (JODI stock days) or stockDaysByNode, not both");
  if (isMap(settings.release) && !has("stocks") && !(full.stockDays > 0) && !(isMap(settings.stockDaysByNode) && (settings.release.holders || []).some((id) => settings.stockDaysByNode[id] > 0)))
    bad.push("release has nothing to release: give stockDays, stocks or stockDaysByNode for the holders");
  if (isMap(settings.priorityOf)) for (const id of Object.keys(settings.priorityOf)) if (!NODE_IDS.includes(id)) bad.push(`priorityOf: unknown node id "${id}"`);
  if (settings.allocation === "priority" && !isMap(settings.priorityOf)) bad.push('allocation "priority" needs priorityOf: { ID: score }');
  if (isMap(settings.priorityOf) && settings.allocation !== "priority") bad.push('priorityOf only works with allocation "priority"');
  if (isMap(settings.banRule) && Array.isArray(settings.banRule.peers)) for (const id of settings.banRule.peers) if (!NODE_IDS.includes(id)) bad.push(`banRule.peers: unknown node id "${id}"`);
  if (isMap(settings.banRule) && settings.banRule.trigger === "stock" && !has("stocks") && !(full.stockDays > 0) && !isMap(settings.stockDaysByNode)) bad.push('banRule trigger "stock" needs stocks: give stockDays, stocks or stockDaysByNode');
  if (isMap(settings.demandShock) && Array.isArray(settings.demandShock.nodes)) for (const id of settings.demandShock.nodes) if (!NODE_IDS.includes(id)) bad.push(`demandShock.nodes: unknown node id "${id}"`);
  if (isMap(settings.termShare)) for (const id of Object.keys(settings.termShare)) if (!NODE_IDS.includes(id)) bad.push(`termShare: unknown node id "${id}"`);
  if (Array.isArray(settings.alsoTargets)) for (const id of settings.alsoTargets) if (!NODE_IDS.includes(id)) bad.push(`alsoTargets: unknown node id "${id}"`); else if (id === settings.target) bad.push(`alsoTargets repeats the target ${id}`);
  return bad;
}

/**
 * One run. hooks (optional, used by the Atreya Labs adapter for research-question scenarios):
 *   hooks.network(net) -> net   change the network after it is built and before spare is placed and the model runs.
 * With no hooks the result is exactly the same as before hooks existed.
 */
function runOne(all, hooks = {}) {
  const bad = problems(all);
  if (bad.length) throw new Error(bad.join("; "));
  const { year, data, routeGrowth, spareWhere, spareShare, spareResidual, stocks, product, production, ...settings } = all;
  const options = Object.fromEntries(Object.entries({ data, routeGrowth }).filter(([, v]) => v !== undefined));
  if (Array.isArray(settings.closures) && settings.closures.length) options.routeTags = true;   // change 2: closures need the route tags
  let net = isOil(product) ? buildOilNetwork(year, options) : buildNetwork(year, { ...options, product, production });   // change 3
  if (hooks.network) net = hooks.network(net) || net;
  const full = { ...net.settings, ...settings };
  if (stocks === "jodi" || stocks === "usda_psd") full.stockDaysByNode = jodiStockDays(net);   // change 4: reported stock days (JODI for oil, USDA PSD for rice and wheat), stockDays elsewhere
  if (spareWhere) Object.assign(full, { spare: 0, spareAt: placeSpare(net, spareWhere, spareShare, spareResidual) });
  const run = simulate(net, full), still = simulate(net, { ...full, switching: 0 });
  const grade = (id) => (id ? net.countries.find((c) => c.id === id).quality.grade : "");
  const result = measure(run, still, net.excluded);
  // Spare output that can be used while the disruption is at its worst
  const own = net.countries.map((c, i) => run.net.production[i] * run.settings.spare + ((run.settings.spareAt || {})[c.id] || 0)), hit = new Set(run.targets || [run.target]);
  const usableSpare = own.reduce((t, x, i) => t + (hit.has(i) ? x * run.settings.targetSpare * (1 - Math.max(...run.frames.map((f) => f.shock))) : x), 0);
  const hitOutput = hit.size === 1 ? run.net.production[run.target] : [...hit].reduce((t, i) => t + run.net.production[i], 0);
  const lostAtWorst = hitOutput * Math.max(...run.frames.map((f) => f.shock)), spareCoverage = lostAtWorst > 0 ? usableSpare / lostAtWorst : 0;
  // Of the orders buyers tried to move, the share that ended up with a different seller
  const movedAwayShare = run.moved.wanted > 0 ? run.moved.away / run.moved.wanted : 0;
  return { net, run, still, result: { ...result, usableSpare, spareCoverage, movedAwayShare, targetGrade: grade(full.target), hardestHitGrade: grade(result.hardestHit) } };
}

/** Every combination of the listed values, in a fixed order. */
function combinations(grid) {
  return Object.entries(grid).reduce((all, [key, values]) => all.flatMap((c) => values.map((v) => ({ ...c, [key]: v }))), [{}]);
}

const PLAN_KEYS = ["purpose", "notes", "software_check", "hypothesis", "hypothesis_status", "analysis", "approved", "fixed", "grid", "vary", "skip", "output"];
const CHECK_LIMIT = 50;
/** Choices a research plan must state, so that none is made silently by a default. */
const MUST_STATE = ["year", "target", "data", "sellerRule", "spareWhere", "spareShare", "targetSpare", "stockDays", "switching"];

/**
 * The runs of a plan: every combination in the grid, minus the ones listed in "skip".
 * With "vary", the grid is repeated once for each listed value, changing that one setting and keeping the rest of "fixed".
 */
function runsOf(plan) {
  const skipped = (c) => (plan.skip || []).some((rule) => Object.entries(rule).every(([k, v]) => c[k] === v));
  const base = Object.fromEntries(Object.keys(plan.vary || {}).map((k) => [k, plan.fixed[k]]));
  const changes = plan.vary ? Object.entries(plan.vary).flatMap(([k, values]) => values.map((v) => ({ ...base, [k]: v, varied: k }))) : [{}];
  return changes.flatMap((change) => combinations(plan.grid).map((c) => ({ ...c, ...change }))).filter((c) => !skipped({ ...plan.fixed, ...c }));
}
/** Problems with a whole plan, found without running it. */
function planProblems(plan) {
  const bad = Object.keys(plan).filter((k) => !PLAN_KEYS.includes(k)).map((k) => `unknown plan entry "${k}"`);
  const grid = plan.grid, fixed = plan.fixed || {};
  if (!grid || !Object.keys(grid).length) return [...bad, "the grid is missing"];
  if (typeof plan.output !== "string" || !/^experiments\/output\/[\w-]+\.csv$/.test(plan.output)) bad.push("output must look like experiments/output/name.csv");
  for (const [key, values] of Object.entries(grid)) {
    if (!Array.isArray(values) || !values.length) { bad.push(`${key} needs a list of values`); continue; }
    if (new Set(values.map((v) => JSON.stringify(v))).size !== values.length) bad.push(`${key} lists a value twice`);
    if (key in fixed) bad.push(`${key} is both fixed and in the grid`);
  }
  for (const [key, values] of Object.entries(plan.vary || {})) {
    if (!Array.isArray(values) || !values.length || new Set(values).size !== values.length) bad.push(`vary: ${key} needs a list of different values`);
    else if (!(key in fixed)) bad.push(`vary: ${key} must have its normal value in "fixed"`);
    else if (values.includes(fixed[key])) bad.push(`vary: ${key} repeats its normal value`);
  }
  if (bad.length) return bad;
  for (const rule of plan.skip || []) if (!Object.keys(rule).length || !Object.entries(rule).every(([k, v]) => (grid[k] || []).includes(v))) bad.push("a skip rule does not match the grid: " + JSON.stringify(rule));
  if (bad.length) return bad;
  const runs = runsOf(plan), found = new Set(), check = plan.software_check === true;
  if ("software_check" in plan && typeof plan.software_check !== "boolean") found.add("software_check must be true or false");
  for (const c of runs) {
    const { varied, ...all } = { ...fixed, ...c };
    problems(all).forEach((p) => found.add(p));
    if (check) { if (all.year !== 2019) found.add("a software check may use 2019 only"); continue; }
    for (const key of MUST_STATE) if (all[key] === undefined) found.add(`a research plan must state ${key}`);
    if (!isOil(all.product) && all.production === undefined) found.add("a research plan must state production for a product other than crude oil");
    const known = PRODUCTS[all.product === undefined ? "270900" : all.product], fits = known && (all.production === undefined || known.productions.includes(all.production)) && known.dataVersions.includes(all.data);
    if (YEARS.includes(all.year) && fits && Object.hasOwn(unreliableFor(all.year, all.product, all.production), all.target)) found.add(`${all.target} cannot be the disrupted place in ${all.year}: its data are unreliable`);
    const broken = fits && YEARS.includes(all.year) ? networkAt(all.year, all.data, all.product, all.production).impossible : [];
    if (broken.length) found.add(`${all.data} ${all.year} is impossible (${broken.map((x) => `${x.country} exports ${x.unexplained_kbd} too much`).join(", ")}): add it to "skip"`);
  }
  if (!runs.length) found.add("no runs are left");
  if (check && runs.length > CHECK_LIMIT) found.add(`a software check may have at most ${CHECK_LIMIT} runs`);
  return [...found];
}

const hash = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
function git(...args) { try { return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } }

/** What is needed to repeat a run: the plan, every file it used, the code version, and a fingerprint of the results. */
function manifest(plan, out, runs) {
  const products = [...new Set(runsOf(plan).map((c) => { const all = { ...plan.fixed, ...c }; return dataFileOf(all.product, all.production); }).filter(Boolean))];
  const used = ["js/model.js", "js/metrics.js", "js/oil-network.js", "js/oil-data.js", "js/oil-data-v4.js", "js/data-issues.js", "js/geography.js", "js/route-tags.js", "tools/experiment.js",
    ...(products.length ? ["js/network.js", ...products.map((f) => "js/" + f)] : [])].map((f) => path.join(__dirname, "..", f));
  return { plan, runs, model_defaults: DEFAULTS, network_defaults: { ...SETTINGS, spareResidual: RESIDUAL }, code: Object.fromEntries(used.map((f) => [path.relative(ROOT, f), hash(f)])),
    git_commit: git("rev-parse", "HEAD"), uncommitted_changes: git("status", "--porcelain", "--", "simulation", ":(glob)experiments/*.json") !== "",
    node_version: process.version, results_sha256: hash(out), excluded_from_place_conclusions: products.length
      ? Object.fromEntries([...new Set(runsOf(plan).map((c) => { const a = { ...plan.fixed, ...c }; return [a.product, a.production, a.year].join("|"); }))].map((k) => { const [p, s, y] = k.split("|"); return [k, unreliableFor(+y, p, s || undefined)]; }))
      : Object.fromEntries([...new Set(runsOf(plan).map((c) => c.year || plan.fixed.year))].map((y) => [y, unreliableIn(y)])) };
}

/** Every run of a plan and the CSV text main() writes. A list or object setting in the grid is written as quoted JSON. */
function planCsv(plan) {
  const rows = runsOf(plan).map((c) => { const { varied, ...settings } = c; return { ...c, ...runOne({ ...plan.fixed, ...settings }).result }; });
  const keys = Object.keys(rows[0]);
  const show = (v) => (typeof v === "number" ? +v.toFixed(6) : v !== null && typeof v === "object" ? '"' + JSON.stringify(v).replace(/"/g, '""') + '"' : v);
  return { rows, text: [keys.join(","), ...rows.map((r) => keys.map((k) => show(r[k])).join(","))].join("\n") + "\n" };
}

function main(args) {
  const checkOnly = args.includes("--check"), name = args.find((a) => !a.startsWith("--"));
  const file = path.resolve(name), plan = JSON.parse(fs.readFileSync(file, "utf8")), stop = (text) => { console.error(text); process.exit(1); };
  const bad = plan.needs_hypothesis !== undefined ? ["this is a version 3 plan. It is kept for the record and must not be run"] : planProblems(plan);
  if (bad.length) stop("This plan has problems, so nothing was run:\n  " + bad.join("\n  "));
  const list = runsOf(plan), research = plan.software_check !== true;
  if (checkOnly) return console.log(`The plan is valid: ${list.length} runs. Nothing was run.`);
  if (research && !(plan.hypothesis || "").trim()) stop("Write your hypothesis in " + path.relative(ROOT, file) + " first. That way nobody can say it was chosen after seeing the results.");
  if (research && plan.approved !== true) stop('This plan is not approved yet. When you accept the revised model, set "approved": true in ' + path.relative(ROOT, file) + ".");
  const { rows, text } = planCsv(plan);
  const out = path.join(ROOT, plan.output);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
  fs.writeFileSync(out.replace(/\.csv$/, ".manifest.json"), JSON.stringify(manifest(plan, out, rows.length), null, 2) + "\n");
  console.log(`${rows.length} runs written to ${plan.output}`);
}

if (require.main === module) {
  const at = process.argv.indexOf("--scenario");
  if (at > 0) {
    const { run, result } = runOne(JSON.parse(process.argv[at + 1]));
    process.stdout.write(JSON.stringify({
      result, settings: run.settings, ids: run.net.ids, demand: run.net.demand, production: run.net.production,
      exportsOf: run.net.exportsOf, importsOf: run.net.importsOf, routes: run.net.routes, target: run.target,
      shock: run.frames.map((f) => f.shock), arrivals: run.frames.map((f) => f.arrivals), worstMonthlyShare: Math.max(...run.frames.map((f) => Math.max(...f.shortage.map((x, i) => (run.net.demand[i] > 1 ? x / run.net.demand[i] : 0))))),
    }));
  } else main(process.argv.slice(2));
}
module.exports = { runOne, combinations, runsOf, problems, planProblems, manifest, planCsv, ALLOWED, TAG_NAMES };
