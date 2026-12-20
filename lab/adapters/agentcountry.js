/*
 * LAB ADAPTER FOR AGENTCOUNTRY, used by research-question plans (research/questions/**).
 * Node.js only. It never changes agentcountry: it only require()s agentcountry's own modules.
 *
 * runOne(settings, scenario) does exactly what projects/agentcountry/simulation/tools/experiment.js
 * does in its runOne:
 *     net   = buildOilNetwork(year, { routeGrowth })
 *     run   = simulate(net, { ...net.settings, ...settings })
 *     still = simulate(net, { ...net.settings, ...settings, switching: 0 })   // the no-switching baseline
 *     row   = measure(run, still)
 * With no scenario the row is identical to agentcountry's, so the CSV is byte-identical (a lab test checks this).
 *
 * A question folder may add a scenario.js with any of these (all optional):
 *   params:   ["blocs", ...]             setting names that belong to the scenario. They are taken out before
 *                                        simulate() sees the settings, and given to the hooks.
 *   settings(settings)          -> settings   change the settings before the network is built (year included)
 *   network(net, settings)      -> net        change the network (for example drop or cap routes) before simulate
 *   measure(run, still, net, settings) -> {}  extra result columns. They may not overwrite existing columns
 *   files:    ["data/x.json"]               extra files (relative to scenario.js) to fingerprint in the manifest
 *   about:    "one line"                     what the scenario does
 * Hooks must be pure: same input, same output, no random numbers without a fixed seed, no files written.
 */
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const PROJECT = path.join(ROOT, "projects", "agentcountry");
const JS = path.join(PROJECT, "simulation", "js");
const { simulate } = require(path.join(JS, "model.js"));
const { buildOilNetwork } = require(path.join(JS, "oil-network.js"));
const { measure } = require(path.join(JS, "metrics.js"));

const HOOKS = ["params", "settings", "network", "measure", "files", "about"];

/** Check a loaded scenario module. Returns a list of problems (empty = fine). */
function checkScenario(scenario) {
  const problems = [];
  for (const key of Object.keys(scenario || {})) if (!HOOKS.includes(key)) problems.push(`unknown export "${key}" (allowed: ${HOOKS.join(", ")})`);
  for (const key of ["settings", "network", "measure"]) if (scenario[key] !== undefined && typeof scenario[key] !== "function") problems.push(`"${key}" must be a function`);
  for (const key of ["params", "files"]) if (scenario[key] !== undefined && !(Array.isArray(scenario[key]) && scenario[key].every((x) => typeof x === "string"))) problems.push(`"${key}" must be a list of strings`);
  return problems;
}

function runOne(input, scenario) {
  if (!scenario) {
    // Exactly experiment.js's runOne.
    const { year, routeGrowth, ...settings } = input;
    const net = buildOilNetwork(year, { routeGrowth });
    const run = simulate(net, { ...net.settings, ...settings });
    const still = simulate(net, { ...net.settings, ...settings, switching: 0 });
    return measure(run, still);
  }
  let all = { ...input };
  if (scenario.settings) all = scenario.settings({ ...all }) || all;
  const { year, routeGrowth, ...rest } = all;
  const settings = {}, own = {};
  for (const [k, v] of Object.entries(rest)) ((scenario.params || []).includes(k) ? own : settings)[k] = v;
  let net = buildOilNetwork(year, { routeGrowth });
  if (scenario.network) net = scenario.network(net, { ...all }) || net;
  const run = simulate(net, { ...net.settings, ...settings });
  const still = simulate(net, { ...net.settings, ...settings, switching: 0 });
  const row = measure(run, still);
  if (scenario.measure) {
    const extra = scenario.measure(run, still, net, { ...all }) || {};
    for (const [k, v] of Object.entries(extra)) {
      if (k in row || k in input) throw new Error(`scenario measure() tried to overwrite the column "${k}"`);
      row[k] = v;
    }
  }
  return row;
}

/** Same rule as agentcountry's combinations(). */
function combinations(grid) {
  return Object.entries(grid).reduce((all, [key, values]) => all.flatMap((c) => values.map((v) => ({ ...c, [key]: v }))), [{}]);
}

/** Files whose fingerprint goes in every manifest, relative to the repo root. */
const FILES = [
  "lab/adapters/agentcountry.js",
  "projects/agentcountry/simulation/tools/experiment.js",
  ...require(path.join(PROJECT, "lab.json")).fingerprint.map((f) => "projects/agentcountry/" + f),
];

module.exports = { runOne, combinations, checkScenario, FILES, HOOKS };
