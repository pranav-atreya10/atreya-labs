// Model changes drafted overnight (docs/model-changes-overnight.md) are all OFF by default.
// This file proves it: with every new setting absent, or given explicitly at its default, results are byte-identical.
// Extend DEFAULT_OFF when a new setting is added.
const test = require("node:test"), assert = require("node:assert"), path = require("path"), fs = require("fs");
const { simulate } = require("../js/model.js");
const { buildOilNetwork } = require("../js/oil-network.js");
const synthetic = require("../js/data.js");
const { runOne, planCsv } = require("../tools/experiment.js");
const ROOT = path.join(__dirname, "..", "..");

/** Each new setting at its default value, as a plan would write it. */
const DEFAULT_OFF = {
  alsoTargets: [],
  closures: [],
  stockDaysByNode: null,
  release: null,
  allocation: "proRata",
  priorityOf: null,
  shockKind: "output",
  banRule: null,
  demandShock: null,
  termShare: 0,
};

test("defaults: experiments/smoke_v4.json gives the committed CSV byte for byte", () => {
  const plan = JSON.parse(fs.readFileSync(path.join(ROOT, "experiments/smoke_v4.json"), "utf8"));
  const committed = fs.readFileSync(path.join(ROOT, plan.output), "utf8");
  assert.strictEqual(planCsv(plan).text, committed);
  // The same plan with every new setting written out at its default.
  assert.strictEqual(planCsv({ ...plan, fixed: { ...plan.fixed, ...DEFAULT_OFF } }).text, committed);
});

test("defaults: runOne frames and results are deep-equal with and without the new settings given explicitly", () => {
  const cases = [{ year: 2019, target: "SAU" }, { year: 2019, target: "MEX", sellerRule: "choice", sellerStrength: 30, stockDays: 20 },
    { year: 2022, target: "RUS", data: "corrected", spareWhere: "middle_east", spareShare: 0.03, targetSpare: 0, exportHit: 1, homePriority: 1 }];
  for (const c of cases) {
    const a = runOne(c);
    for (const [key, value] of Object.entries(DEFAULT_OFF)) {
      const b = runOne({ ...c, [key]: value });
      assert.deepStrictEqual(b.run.frames, a.run.frames, key + " " + JSON.stringify(c));
      assert.deepStrictEqual(b.still.frames, a.still.frames, key);
      assert.deepStrictEqual(b.result, a.result, key);
    }
    const all = runOne({ ...c, ...DEFAULT_OFF });
    assert.deepStrictEqual(all.run.frames, a.run.frames); assert.deepStrictEqual(all.result, a.result);
  }
});

test("defaults: the model alone, on the synthetic and the oil network, every target", () => {
  const nets = [[synthetic, {}], [buildOilNetwork(2019), buildOilNetwork(2019).settings]];
  for (const [net, base] of nets) for (const { id: target } of net.countries) {
    const s = { ...base, target, stockDays: 10 }, a = simulate(net, s), b = simulate(net, { ...s, ...DEFAULT_OFF });
    assert.deepStrictEqual(b.frames, a.frames, target); assert.deepStrictEqual(b.moved, a.moved, target);
  }
});

test("defaults (change 2): route tags on the network change nothing while no lane is closed", () => {
  for (const target of ["SAU", "RUS", "USA", "MEAST"]) {
    const plain = buildOilNetwork(2019), tagged = buildOilNetwork(2019, { routeTags: true }), s = { ...plain.settings, target };
    assert.ok(tagged.routes.every((r) => Array.isArray(r[4])));
    assert.deepStrictEqual(simulate(tagged, s).frames, simulate(plain, s).frames, target);
    assert.deepStrictEqual(simulate(tagged, { ...s, closures: [] }).frames, simulate(plain, s).frames, target);
  }
});

test("defaults (change 4): stockDaysByNode naming every node with the same days as stockDays changes nothing", () => {
  const net = buildOilNetwork(2019), s = { ...net.settings, target: "SAU", stockDays: 20 }, all = Object.fromEntries(net.countries.map((c) => [c.id, 20]));
  assert.deepStrictEqual(simulate(net, { ...s, stockDaysByNode: all }).frames, simulate(net, s).frames);
  assert.deepStrictEqual(simulate(net, { ...s, stockDaysByNode: {} }).frames, simulate(net, s).frames);
});

test("defaults (change 7): a demand shock with jump 0 changes nothing but the extra frame field", () => {
  const net = buildOilNetwork(2019), s = { ...net.settings, target: "SAU", stockDays: 10 }, a = simulate(net, s);
  const b = simulate(net, { ...s, demandShock: { nodes: ["DEU", "JPN"], jump: 0, startStep: 2, duration: 6, repair: 4 } });
  assert.deepStrictEqual(b.frames.map(({ demandNow, ...f }) => f), a.frames);
});

test("defaults (change 8): termShare {} (nobody on contract) is the same as 0", () => {
  const net = buildOilNetwork(2019), s = { ...net.settings, target: "RUS" };
  assert.deepStrictEqual(simulate(net, { ...s, termShare: {} }).frames, simulate(net, s).frames);
});
