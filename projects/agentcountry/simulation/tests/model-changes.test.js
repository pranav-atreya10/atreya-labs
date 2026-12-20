// Tests for the model changes drafted overnight (research/MODEL_CHANGES.md, docs/model-changes-overnight.md).
// The "default = unchanged" checks are in defaults-identical.test.js.
const test = require("node:test"), assert = require("node:assert");
const { simulate } = require("../js/model.js");
const { measure } = require("../js/metrics.js");
const { buildOilNetwork } = require("../js/oil-network.js");
const synthetic = require("../js/data.js");
const { runOne, problems } = require("../tools/experiment.js");
const sum = (v) => v.reduce((a, b) => a + b, 0), near = (a, b, why, t = 1e-6) => assert.ok(Math.abs(a - b) < t, `${why}: ${a} vs ${b}`);
const ids = synthetic.countries.map((c) => c.id);

/** produced + arrived + drawn (+ released) = consumed + shipped + unused + stored, for every node and step. */
function balances(run) {
  const p = run.net;
  for (const f of run.frames) {
    const out = p.ids.map(() => 0);
    p.routes.forEach((r, k) => { out[r.from] += f.shipped[k]; assert.ok(f.shipped[k] >= -1e-9, "shipped >= 0"); });
    p.ids.forEach((id, i) => near(f.produced[i] + f.arrivals[i] + f.drawn[i] + (f.released ? f.released[i] : 0), f.consumed[i] + out[i] + f.unused[i] + f.stored[i], `step ${f.step} ${id}`));
  }
}

// ---------- Change 1: several targets in one shock ----------
test("change 1: an unknown or repeated id in alsoTargets throws, in the model and in the runner", () => {
  assert.throws(() => simulate(synthetic, { target: ids[0], alsoTargets: ["XXX"] }), /Unknown country in alsoTargets: XXX/);
  assert.throws(() => simulate(synthetic, { target: ids[0], alsoTargets: [ids[0]] }), /twice/);
  assert.throws(() => simulate(synthetic, { target: ids[0], alsoTargets: [ids[1], ids[1]] }), /twice/);
  assert.throws(() => simulate(synthetic, { target: ids[0], alsoTargets: "MEAST" }), /list/);
  for (const bad of [["XXX"], ["SAU"], ["MEAST", "MEAST"], "MEAST"]) {
    assert.ok(problems({ year: 2019, target: "SAU", alsoTargets: bad }).length > 0, JSON.stringify(bad));
    assert.throws(() => runOne({ year: 2019, target: "SAU", alsoTargets: bad }));
  }
  assert.deepStrictEqual(problems({ year: 2019, target: "SAU", alsoTargets: ["MEAST"] }), []);
});

test("change 1: hitting A and B together loses at least as much as hitting either alone (synthetic network)", () => {
  const s = { severity: 0.8, duration: 6, repair: 4, steps: 30 };
  for (const [a, b] of [[ids[0], ids[1]], [ids[3], ids[20]], [ids[10], ids[11]]]) {
    const lost = (settings) => sum(simulate(synthetic, { ...s, ...settings }).frames.map((f) => f.totalShortage));
    const both = lost({ target: a, alsoTargets: [b] });
    assert.ok(both >= lost({ target: a }) - 1e-9 && both >= lost({ target: b }) - 1e-9, `${a}+${b}`);
    balances(simulate(synthetic, { ...s, target: a, alsoTargets: [b] }));
  }
});

test("change 1: a node in alsoTargets is 'disrupted', not 'direct', and is left out of 'others'", () => {
  const run = simulate(synthetic, { target: ids[0], alsoTargets: [ids[1]], steps: 10 });
  const j = run.net.index.get(ids[1]);
  assert.deepStrictEqual(run.targets, [0, j]);
  for (const f of run.frames) if (f.shock > 0) { assert.strictEqual(f.status[0], "disrupted"); assert.strictEqual(f.status[j], "disrupted"); }
  // The second target's own shortage is not counted as "lost by others".
  const still = simulate(synthetic, { target: ids[0], alsoTargets: [ids[1]], steps: 10, switching: 0 }), m = measure(run, still);
  const loss = run.net.ids.map((_, i) => sum(run.frames.map((f) => f.shortage[i])));
  near(m.lostByOthers, (sum(loss) - loss[0] - loss[j]) * run.settings.stepDays / 1000, "others");
  // In the runner, lostOutput counts both targets' output.
  const one = runOne({ year: 2019, target: "SAU" }).result, two = runOne({ year: 2019, target: "SAU", alsoTargets: ["MEAST"] });
  near(two.result.lostOutput, one.lostOutput * (two.run.net.production[two.run.net.index.get("SAU")] + two.run.net.production[two.run.net.index.get("MEAST")]) / two.run.net.production[two.run.net.index.get("SAU")], "lostOutput", 1e-6);
  assert.ok(two.result.lost > one.lost);
});
