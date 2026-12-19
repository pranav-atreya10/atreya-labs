/*
 * TOY MODEL. Not research. It exists so the lab has a second, tiny project to run next to agentcountry,
 * and so a new project has working code to copy and replace.
 *
 * A deterministic "spread" on the invented network in data/toy_network.csv:
 *   - Step 0: the seed nodes are "on". `seed` is one node id, or several joined by "+", like "A+B".
 *   - Each step, an "off" node turns on if the share of its neighbours that are on is at least `threshold`.
 *   - Stop when nothing changes, or after `steps` steps.
 * Nothing is random, so the same settings always give the same result.
 *
 * The lab runner (lab/run.js) needs only runOne(settings) -> plain result object.
 * combinations(grid) is optional; if a project leaves it out, the lab uses the same rule as agentcountry.
 */
const fs = require("fs"), path = require("path");

const DEFAULTS = { seed: "A", threshold: 0.5, steps: 20 };   // ASSUMED. Placeholders, not estimates.

function loadNetwork(file = path.join(__dirname, "..", "data", "toy_network.csv")) {
  const lines = fs.readFileSync(file, "utf8").trim().split(/\r?\n/).slice(1);
  const neighbours = new Map();
  const link = (a, b) => { if (!neighbours.has(a)) neighbours.set(a, []); neighbours.get(a).push(b); };
  for (const line of lines) {
    const [a, b] = line.split(",").map((s) => s.trim());
    link(a, b); link(b, a);
  }
  const ids = [...neighbours.keys()].sort();
  return { ids, neighbours };
}

function runOne(settings = {}) {
  const s = { ...DEFAULTS, ...settings };
  if (!(s.threshold > 0 && s.threshold <= 1)) throw new Error("threshold must be above 0 and at most 1");
  if (!(Number.isInteger(s.steps) && s.steps >= 0)) throw new Error("steps must be a whole number, 0 or more");
  const net = loadNetwork();
  const seeds = String(s.seed).split("+");
  for (const id of seeds) if (!net.neighbours.has(id)) throw new Error("unknown seed node: " + id);
  const on = new Set(seeds);
  let step = 0, last = seeds[seeds.length - 1];
  for (; step < s.steps; step++) {
    const turning = net.ids.filter((id) => !on.has(id) &&
      net.neighbours.get(id).filter((n) => on.has(n)).length / net.neighbours.get(id).length >= s.threshold);
    if (!turning.length) break;
    turning.forEach((id) => on.add(id));
    last = turning[turning.length - 1];
  }
  return { reached: on.size, reachedShare: on.size / net.ids.length, stepsUsed: step, lastReached: last };
}

/** Every combination of the listed values, in a fixed order (same rule as agentcountry). */
function combinations(grid) {
  return Object.entries(grid).reduce((all, [key, values]) => all.flatMap((c) => values.map((v) => ({ ...c, [key]: v }))), [{}]);
}

module.exports = { runOne, combinations, loadNetwork, DEFAULTS };
