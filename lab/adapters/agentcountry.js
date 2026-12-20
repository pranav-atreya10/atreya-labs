/*
 * LAB ADAPTER FOR AGENTCOUNTRY (version 4), used by research-question plans (research/questions/**).
 * Node.js only. It does not copy agentcountry's logic: it calls agentcountry's own experiment.js
 * (runOne, runsOf, planProblems, manifest), so the same checks, refusals, "vary" handling and CSV columns apply.
 *
 * runOne(settings, scenario) with no scenario returns exactly experiment.js's runOne(settings).result,
 * so a question plan's CSV is byte-identical to agentcountry's own (a lab test checks this).
 *
 * A question folder may add a scenario.js with any of these (all optional):
 *   params:   ["blocs", ...]             setting names that belong to the scenario. They are taken out before
 *                                        agentcountry sees the settings, and given to the hooks.
 *   settings(settings)          -> settings   change the settings before the network is built (year included)
 *   network(net, settings)      -> net        change the network (for example drop or cap routes) before the run
 *   measure(run, still, net, settings) -> {}  extra result columns. They may not overwrite existing columns
 *   files:    ["data/x.json"]               extra files (relative to scenario.js) to fingerprint in the manifest
 *   about:    "one line"                     what the scenario does
 * Hooks must be pure: same input, same output, no random numbers without a fixed seed, no files written.
 *
 * Question plans may carry lab-only entries (LAB_KEYS below). They are removed, and so are a scenario's params,
 * before agentcountry's planProblems() checks the plan.
 */
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const PROJECT = path.join(ROOT, "projects", "agentcountry");
const own = require(path.join(PROJECT, "simulation", "tools", "experiment.js"));

const HOOKS = ["params", "settings", "network", "measure", "files", "about"];
/** Plan entries that only the lab uses. agentcountry never sees them. */
const LAB_KEYS = ["project", "scenario", "question_node", "status", "changes_needed"];

/** Check a loaded scenario module. Returns a list of problems (empty = fine). */
function checkScenario(scenario) {
  const problems = [];
  for (const key of Object.keys(scenario || {})) if (!HOOKS.includes(key)) problems.push(`unknown export "${key}" (allowed: ${HOOKS.join(", ")})`);
  for (const key of ["settings", "network", "measure"]) if (scenario[key] !== undefined && typeof scenario[key] !== "function") problems.push(`"${key}" must be a function`);
  for (const key of ["params", "files"]) if (scenario[key] !== undefined && !(Array.isArray(scenario[key]) && scenario[key].every((x) => typeof x === "string"))) problems.push(`"${key}" must be a list of strings`);
  return problems;
}

function runOne(input, scenario) {
  if (!scenario) return own.runOne(input).result;
  let all = { ...input };
  if (scenario.settings) all = scenario.settings({ ...all }) || all;
  const settings = {};
  for (const [k, v] of Object.entries(all)) if (!(scenario.params || []).includes(k)) settings[k] = v;
  const hooks = scenario.network ? { network: (net) => scenario.network(net, { ...all }) } : {};
  const { net, run, still, result } = own.runOne(settings, hooks);
  const row = { ...result };
  if (scenario.measure) {
    const extra = scenario.measure(run, still, net, { ...all }) || {};
    for (const [k, v] of Object.entries(extra)) {
      if (k in row || k in input) throw new Error(`scenario measure() tried to overwrite the column "${k}"`);
      row[k] = v;
    }
  }
  return row;
}

/**
 * The plan as agentcountry sees it: lab-only entries and scenario params removed, and a stand-in output path
 * (question plans write inside their own folder, which the lab checks).
 */
function corePlan(plan, scenario) {
  const params = (scenario && scenario.params) || [];
  const core = JSON.parse(JSON.stringify(plan));
  for (const k of LAB_KEYS) delete core[k];
  core.output = "experiments/output/question.csv";
  const drop = (obj) => { if (obj) for (const k of params) delete obj[k]; };
  drop(core.fixed); drop(core.grid); drop(core.vary);
  if (core.vary && !Object.keys(core.vary).length) delete core.vary;
  if (core.skip) core.skip = core.skip.map((r) => { const c = { ...r }; drop(c); return c; }).filter((r) => Object.keys(r).length);
  if (core.grid && !Object.keys(core.grid).length && core.fixed && Object.keys(core.fixed).length) {
    // The grid only had scenario settings. Move one fixed setting into it so agentcountry has a grid to check.
    const [k] = Object.keys(core.fixed);
    core.grid = { [k]: [core.fixed[k]] };
    delete core.fixed[k];
  }
  return core;
}

/** agentcountry's own checks, on the core plan. */
function planProblems(plan, scenario) { return own.planProblems(corePlan(plan, scenario)); }
/** agentcountry's own expansion (grid, vary, skip), on the full plan, so scenario settings stay in. */
const runsOf = (plan) => own.runsOf(plan);
const combinations = own.combinations;
/** agentcountry's manifest fields for this plan (its "code" entry is replaced by the lab's fingerprints). */
function manifest(plan, out, runs, scenario) { return own.manifest(corePlan(plan, scenario), out, runs); }

/** Files whose fingerprint goes in every manifest, relative to the repo root. */
const FILES = [
  "lab/adapters/agentcountry.js",
  "projects/agentcountry/simulation/tools/experiment.js",
  ...require(path.join(PROJECT, "lab.json")).fingerprint.map((f) => "projects/agentcountry/" + f),
];

module.exports = { runOne, runsOf, planProblems, corePlan, manifest, combinations, checkScenario, FILES, HOOKS, LAB_KEYS };
