// Tests for the model changes drafted overnight (research/MODEL_CHANGES.md, docs/model-changes-overnight.md).
// The "default = unchanged" checks are in defaults-identical.test.js.
const test = require("node:test"), assert = require("node:assert");
const { simulate } = require("../js/model.js");
const { measure } = require("../js/metrics.js");
const { buildOilNetwork } = require("../js/oil-network.js");
const synthetic = require("../js/data.js");
const { runOne, problems, TAG_NAMES } = require("../tools/experiment.js");
const { DATA_VERSIONS, YEARS } = require("../js/oil-network.js");
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..");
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

// ---------- Change 2: chokepoint tags and closures ----------
/** The synthetic network, with every route bought from the first two sellers in the list tagged "strait". */
function taggedSynthetic() {
  const lane = new Set([ids[0], ids[1]]);
  return { ...synthetic, routes: synthetic.routes.map((r) => [...r, lane.has(r[0]) ? ["strait"] : []]) };
}
const CLOSE = { tag: "strait", severity: 1, startStep: 3, duration: 6, repair: 2 };

test("change 2: a closure with severity 1 ships nothing on tagged routes; untagged routes ship as before when it starts", () => {
  const net = taggedSynthetic(), base = { target: ids[5], severity: 0, steps: 20 };
  const open = simulate(net, base), shut = simulate(net, { ...base, closures: [CLOSE] }), p = shut.net;
  for (const f of shut.frames) {
    const level = f.step >= 3 && f.step < 9 ? 1 : 0;
    p.routes.forEach((r, k) => {
      if (r.tags.length && level === 1) near(f.shipped[k], 0, "closed lane, step " + f.step);
      if (f.step < 3) assert.strictEqual(f.shipped[k], open.frames[f.step].shipped[k]);
      if (f.step === 3 && !r.tags.length) near(f.shipped[k], open.frames[3].shipped[k], "untagged route on the first closed step");
    });
  }
  assert.ok(sum(shut.frames.map((f) => f.totalShortage)) > sum(open.frames.map((f) => f.totalShortage)), "closing a lane leaves somebody short");
  // A closure is not a production loss: the sellers on the closed lane can still produce what their open routes take.
  const i0 = p.index.get(ids[0]);
  assert.ok(shut.frames[4].produced[i0] > 0);
  assert.ok(shut.frames[0].open === undefined || shut.frames[0].open.every((x) => x === 1));
  balances(shut);
});

test("change 2: switching never adds orders to a closed route, and returning does not either", () => {
  const net = taggedSynthetic();
  for (const sellerRule of ["cutoff", "gradual", "choice"]) {
    const extra = sellerRule === "cutoff" ? {} : { sellerStrength: 10 };
    const run = simulate(net, { target: ids[5], severity: 0.5, steps: 20, switching: 0.8, sellerRule, ...extra, closures: [{ ...CLOSE, duration: 8 }] });
    for (const f of run.frames.slice(3, 11)) run.net.routes.forEach((r, k) => {
      if (r.tags.length) assert.ok(run.frames[f.step + 1].orders[k] <= f.orders[k] + 1e-9, `${sellerRule} step ${f.step} route ${k}`);
    });
    balances(run);
  }
});

test("change 2: half closures, two closures on one tag, and a ramped repair", () => {
  const net = taggedSynthetic(), half = simulate(net, { target: ids[5], severity: 0, steps: 14, closures: [{ ...CLOSE, severity: 0.5 }] });
  const k = half.net.routes.findIndex((r) => r.tags.length && r.flow > 0);
  near(half.frames[3].open[k], 0.5, "half open"); assert.ok(half.frames[3].shipped[k] <= half.net.routes[k].capacity * 0.5 + 1e-9);
  const two = simulate(net, { target: ids[5], severity: 0, steps: 14, closures: [{ ...CLOSE, severity: 0.5 }, { ...CLOSE, severity: 0.5 }] });
  near(two.frames[3].open[k], 0.25, "two half closures multiply");
  // repair 2: 2/3 then 1/3 closed after the 6 full steps (the same rule as shockAt).
  near(half.frames[9].open[k], 1 - 0.5 * 2 / 3, "repair 1"); near(half.frames[10].open[k], 1 - 0.5 / 3, "repair 2"); near(half.frames[11].open[k], 1, "open again");
  balances(two);
});

test("change 2: closures are checked: unknown tags, missing keys and bad values throw", () => {
  const net = taggedSynthetic(), go = (closures) => simulate(net, { target: ids[5], closures });
  assert.throws(() => go([{ ...CLOSE, tag: "nowhere" }]), /no route has the tag/);
  assert.throws(() => simulate(synthetic, { target: ids[5], closures: [CLOSE] }), /no route has the tag/);
  assert.throws(() => go([{ tag: "strait", severity: 1, startStep: 0, duration: 1 }]), /needs repair/);
  assert.throws(() => go([{ ...CLOSE, extra: 1 }]), /unknown key extra/);
  assert.throws(() => go([{ ...CLOSE, severity: 2 }]), /severity/);
  assert.throws(() => go({ tag: "strait" }), /list/);
  const fine = { year: 2019, target: "SAU", severity: 0 }, hormuz = { tag: "hormuz", severity: 1, startStep: 2, duration: 6, repair: 4 };
  assert.deepStrictEqual(problems({ ...fine, closures: [hormuz] }), []);
  for (const bad of [[{ ...hormuz, tag: "ormuz" }], [{ ...hormuz, severity: 1.5 }], [{ ...hormuz, duration: 2.5 }], [{ tag: "hormuz" }], [{ ...hormuz, why: "x" }], "hormuz", [null]]) {
    assert.ok(problems({ ...fine, closures: bad }).length > 0, JSON.stringify(bad));
    assert.throws(() => runOne({ ...fine, closures: bad }), JSON.stringify(bad));
  }
});

test("change 2: a Hormuz closure through the runner ships nothing through Hormuz, and barrels balance", () => {
  const { run, result } = runOne({ year: 2019, target: "SAU", severity: 0, closures: [{ tag: "hormuz", severity: 1, startStep: 2, duration: 6, repair: 4 }] });
  const p = run.net, tagged = p.routes.map((r) => r.tags.includes("hormuz"));
  assert.ok(tagged.some((x) => x) && tagged.some((x) => !x));
  for (const f of run.frames.slice(2, 8)) p.routes.forEach((r, k) => { if (tagged[k]) near(f.shipped[k], 0, "hormuz route " + k); });
  balances(run);
  assert.ok(result.lost > 0); near(result.lostOutput, 0, "no production was lost");
  // Saudi Arabia keeps producing for home use and for routes that avoid Hormuz (none, with Ras Tanura as its only port).
  const sau = p.index.get("SAU"); assert.ok(run.frames[4].produced[sau] >= p.demand[sau] * 0.99);
});

test("change 2: the route-tag file covers every route in every year and data version, with known tags and a source record", () => {
  const tags = require("../js/route-tags.js"), known = ["hormuz", "malacca", "suez", "bab-el-mandeb", "turkish-straits", "panama", "danish-straits", "cape"];
  assert.strictEqual(Object.keys(tags).length, 40 * 39);
  for (const list of Object.values(tags)) for (const t of list) assert.ok(known.includes(t), t);
  assert.deepStrictEqual(TAG_NAMES, [...known].sort());
  for (const year of YEARS) for (const data of DATA_VERSIONS) for (const r of buildOilNetwork(year, { data, routeTags: true }).routes) assert.ok(Array.isArray(r[4]), r.slice(0, 2).join(">"));
  const source = JSON.parse(fs.readFileSync(path.join(ROOT, "data/route-tags.source.json"), "utf8"));
  for (const key of ["method", "package", "version", "licence", "assumed"]) assert.ok(source[key], key);
  const full = JSON.parse(fs.readFileSync(path.join(ROOT, "data/route-tags.json"), "utf8"));
  assert.strictEqual(full.searoute_version, source.version);
  for (const [key, r] of Object.entries(full.routes)) assert.deepStrictEqual(r.tags, tags[key], key);
  // A few routes checked by eye against a map. Not independent evidence: the same AI chose the ports.
  assert.deepStrictEqual(tags["SAU>JPN"], ["hormuz", "malacca"]); assert.deepStrictEqual(tags["RUS>NORDIC"], []); assert.ok(tags["RUS>WEUR"].includes("danish-straits"));
  assert.ok(tags["CASIA>SEUR"].includes("turkish-straits")); assert.deepStrictEqual(tags["CAN>USA"], []);
});
