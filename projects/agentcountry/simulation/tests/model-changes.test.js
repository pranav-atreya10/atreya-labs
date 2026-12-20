// Tests for the model changes drafted overnight (research/MODEL_CHANGES.md, docs/model-changes-overnight.md).
// The "default = unchanged" checks are in defaults-identical.test.js.
const test = require("node:test"), assert = require("node:assert");
const { simulate, allocate, ALLOCATIONS } = require("../js/model.js");
const { measure } = require("../js/metrics.js");
const { buildOilNetwork } = require("../js/oil-network.js");
const synthetic = require("../js/data.js");
const { runOne, problems, TAG_NAMES } = require("../tools/experiment.js");
const { DATA_VERSIONS, YEARS, jodiStockDays } = require("../js/oil-network.js");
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

// ---------- Change 4: stocks by node and a stock release ----------
test("change 4: stockDaysByNode sets full stocks for the named nodes only; bad input throws", () => {
  const run = simulate(synthetic, { target: ids[0], stockDays: 10, stockDaysByNode: { [ids[3]]: 40, [ids[4]]: 0 }, steps: 1 }), f = run.frames[0], d = run.settings.stepDays;
  near(f.stock[3] + f.drawn[3] - f.stored[3], 100 * 40 / d, "named"); near(f.stock[4], 0, "zero"); near(f.stock[5] + f.drawn[5] - f.stored[5], 100 * 10 / d, "the rest use stockDays");
  for (const bad of [{ XXX: 3 }, { [ids[0]]: -1 }, { [ids[0]]: "9" }, [5]]) assert.throws(() => simulate(synthetic, { target: ids[0], stockDaysByNode: bad }), JSON.stringify(bad));
  for (const bad of [{ XXX: 3 }, { SAU: -1 }, { SAU: 400 }, [5]]) assert.ok(problems({ year: 2019, target: "SAU", stockDaysByNode: bad }).length > 0, JSON.stringify(bad));
  assert.ok(problems({ year: 2019, target: "SAU", stocks: "jodi", stockDaysByNode: { SAU: 5 } }).length > 0);
  assert.ok(problems({ year: 2019, target: "SAU", stocks: "iea" }).length > 0);
  // stocks: "jodi" fills stockDaysByNode from the reported stock days, and only where JODI has them.
  const net = buildOilNetwork(2019), jodi = jodiStockDays(net), viaRunner = runOne({ year: 2019, target: "SAU", stocks: "jodi" }).run;
  assert.deepStrictEqual(viaRunner.settings.stockDaysByNode, jodi); assert.strictEqual(jodi.JPN, 127); assert.ok(!("CHN" in jodi));
  const direct = simulate(net, { ...net.settings, target: "SAU", stockDaysByNode: jodi });
  assert.deepStrictEqual(viaRunner.frames, direct.frames);
});

const RELEASE = { holders: [ids[2], ids[3]], startStep: 3, steps: 6, perStep: 0.25 };
test("change 4: a release never takes stocks below 0, never releases more than the starting stock, and only holders release", () => {
  for (const homePriority of [0, 0.5, 1]) for (const perStep of [0.1, 0.5, 1]) {
    const run = simulate(synthetic, { target: ids[2], severity: 0.8, stockDays: 30, homePriority, steps: 25, release: { ...RELEASE, perStep } }), d = run.settings.stepDays;
    const start = 100 * 30 / d, holders = new Set([2, 3]);
    let total = run.net.ids.map(() => 0);
    for (const f of run.frames) {
      f.stock.forEach((x, i) => assert.ok(x >= -1e-9, "stock below 0"));
      f.released.forEach((x, i) => { assert.ok(x >= -1e-12); if (!holders.has(i) || f.step < 3 || f.step >= 9) near(x, 0, "release outside holders or time"); total[i] += x; });
      for (const i of holders) assert.ok(f.released[i] <= perStep * start + 1e-9, "at most perStep of the full stock each step");
    }
    total.forEach((x) => assert.ok(x <= start + 1e-9, "more than the starting stock"));
    assert.ok(sum(total) > 0, "something was released");
    balances(run);
  }
});

test("change 4: with homePriority 1, a holder exports released oil only after its own gap is filled", () => {
  const run = simulate(synthetic, { target: ids[2], severity: 0.9, stockDays: 60, homePriority: 1, steps: 25, release: { ...RELEASE, perStep: 0.5 } }), p = run.net;
  let seen = 0;
  for (const f of run.frames) for (const i of [2, 3]) {
    const out = sum(p.routes.map((r, k) => (r.from === i ? f.shipped[k] : 0)));
    if (f.released[i] > 1e-9 && out > 1e-9) { seen++; near(f.consumed[i] - f.drawn[i], p.demand[i], "home is full before any export of released oil"); }
  }
  assert.ok(seen > 0, "the case happens");
  balances(run);
});

test("change 4: release settings are checked", () => {
  const go = (release) => simulate(synthetic, { target: ids[0], stockDays: 10, release });
  for (const bad of [{ ...RELEASE, holders: ["XXX"] }, { ...RELEASE, holders: [] }, { ...RELEASE, holders: [ids[1], ids[1]] }, { ...RELEASE, perStep: 0 }, { ...RELEASE, perStep: 2 }, { ...RELEASE, steps: 0 }, { ...RELEASE, startStep: 1.5 }, { ...RELEASE, extra: 1 }, [1]])
    assert.throws(() => go(bad), JSON.stringify(bad));
  const fine = { year: 2019, target: "SAU", stockDays: 10 }, r = { holders: ["USA", "JPN"], startStep: 3, steps: 6, perStep: 0.1 };
  assert.deepStrictEqual(problems({ ...fine, release: r }), []);
  assert.deepStrictEqual(problems({ year: 2019, target: "SAU", stocks: "jodi", release: r }), []);
  assert.match(problems({ year: 2019, target: "SAU", release: r }).join(), /nothing to release/);
  for (const bad of [{ ...r, holders: ["XXX"] }, { ...r, perStep: 0 }, { ...r, why: 1 }, { holders: ["USA"] }]) { assert.ok(problems({ ...fine, release: bad }).length > 0, JSON.stringify(bad)); assert.throws(() => runOne({ ...fine, release: bad })); }
  // Through the runner on 2019 oil: barrels balance.
  balances(runOne({ year: 2019, target: "SAU", stocks: "jodi", release: { ...r, holders: ["USA", "JPN", "KOR", "DEU"] } }).run);
});

// ---------- Change 5: allocation (shortage-sharing) rule ----------
test("change 5: every rule ships exactly the amount (or every order), never more than an order, on random cases with a fixed seed", () => {
  let seed = 11; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 2000; n++) {
    const size = 1 + Math.floor(random() * 7), orders = Array.from({ length: size }, () => (random() < 0.2 ? 0 : random() * 20));
    const key = orders.map(() => (random() < 0.3 ? 0 : Math.floor(random() * 4))), amount = random() * 1.3 * sum(orders);
    for (const rule of ALLOCATIONS) {
      const got = allocate(rule, amount, orders, key);
      near(sum(got), Math.min(amount, sum(orders)), `${rule} total`, 1e-7);
      got.forEach((x, a) => assert.ok(x >= -1e-12 && x <= orders[a] + 1e-9, `${rule} order ${a}`));
    }
  }
});

test("change 5: the rules by hand", () => {
  const orders = [10, 10, 20], key = [1, 3, 2];
  assert.deepStrictEqual(allocate("proRata", 20, orders, key), [5, 5, 10]);
  assert.deepStrictEqual(allocate("priority", 25, orders, key), [0, 10, 15]);       // highest score first
  assert.deepStrictEqual(allocate("needFirst", 35, orders, key), [5, 10, 20]);
  assert.deepStrictEqual(allocate("priority", 20, orders, [1, 1, 0]), [10, 10, 0]);    // equal scores share pro-rata
  assert.deepStrictEqual(allocate("priority", 10, orders, [1, 1, 0]), [5, 5, 0]);
  // history: weights 1, 3, 2 for 12 -> 2, 6, 4. For 30: 5, 15 -> 10 is full, the rest goes by weight: 1:2 of 20 -> 6.67, 13.33
  assert.deepStrictEqual(allocate("history", 12, orders, [1, 3, 2]), [2, 6, 4]);
  const h = allocate("history", 30, orders, [1, 3, 2]); near(h[1], 10, "full"); near(h[0], 20 / 3, "a"); near(h[2], 40 / 3, "c");
  // A route with no normal flow gets only what is left after the others are full.
  assert.deepStrictEqual(allocate("history", 15, [10, 10], [5, 0]), [10, 5]);
});

test("change 5: in the model, 'priority' fills the top buyer first and 'needFirst' the worst-hit; barrels balance for every rule", () => {
  // A sells 10 to C and 10 to D, and makes only 10 once hit. C has the higher score.
  const tiny = { countries: [["A", 0], ["C", 10], ["D", 10]].map(([id, demand]) => ({ id, demand })), routes: [["A", "C", 10, 10], ["A", "D", 10, 10]] };
  const go = (extra) => simulate(tiny, { target: "A", severity: 0.5, spare: 0, startStep: 0, duration: 9, switching: 0, steps: 3, ...extra });
  assert.deepStrictEqual(go({ allocation: "priority", priorityOf: { C: 2, D: 1 } }).frames[0].shipped, [10, 0]);
  assert.deepStrictEqual(go({ allocation: "priority", priorityOf: { D: 1 } }).frames[0].shipped, [0, 10]);
  assert.deepStrictEqual(go({}).frames[0].shipped, [5, 5]);
  assert.deepStrictEqual(go({ allocation: "history" }).frames[0].shipped, [5, 5]);
  // needFirst: in step 0 nobody was short, so it is pro-rata; then both are equally short and it stays pro-rata.
  assert.deepStrictEqual(go({ allocation: "needFirst" }).frames[1].shipped, [5, 5]);
  // With D also buying 5 from B, D is less short, so C gets A's oil first.
  const three = { countries: [["A", 0], ["B", 0], ["C", 10], ["D", 10]].map(([id, demand]) => ({ id, demand })), routes: [["A", "C", 10, 10], ["A", "D", 5, 10], ["B", "D", 5, 5]] };
  const f = simulate(three, { target: "A", severity: 0.4, spare: 0, startStep: 0, duration: 9, switching: 0, steps: 3, allocation: "needFirst" }).frames;
  // Goods take a step to arrive, so shortages first show in step 1 and needFirst can act on them from step 2.
  near(f[0].shipped[0], 6, "pro-rata in step 0"); near(f[1].shipped[0], 6, "nobody was short in step 0");
  near(f[1].shortage[2], 4, "C short 40%"); near(f[1].shortage[3], 2, "D short 20%");
  near(f[2].shipped[0], 9, "C was hit harder, so it is served first"); near(f[2].shipped[1], 0, "D waits");
  for (const allocation of ALLOCATIONS) {
    const extra = allocation === "priority" ? { priorityOf: { JPN: 3, KOR: 2, CHN: 1 } } : {};
    balances(runOne({ year: 2019, target: "SAU", allocation, ...extra, stockDays: 10 }).run);
    balances(simulate(taggedSynthetic(), { target: ids[4], switching: 0.6, allocation, ...(allocation === "priority" ? { priorityOf: { [ids[7]]: 1 } } : {}), closures: [CLOSE], steps: 20 }));
  }
});

test("change 5: allocation settings are checked", () => {
  assert.throws(() => simulate(synthetic, { target: ids[0], allocation: "auction" }), /allocation must be/);
  assert.throws(() => simulate(synthetic, { target: ids[0], allocation: "priority" }), /needs priorityOf/);
  assert.throws(() => simulate(synthetic, { target: ids[0], priorityOf: { [ids[1]]: 1 } }), /only works/);
  assert.throws(() => simulate(synthetic, { target: ids[0], allocation: "priority", priorityOf: { XXX: 1 } }), /Unknown country in priorityOf/);
  const fine = { year: 2019, target: "SAU" };
  assert.deepStrictEqual(problems({ ...fine, allocation: "priority", priorityOf: { JPN: 1 } }), []);
  for (const bad of [{ allocation: "auction" }, { allocation: "priority" }, { priorityOf: { JPN: 1 } }, { allocation: "priority", priorityOf: { XXX: 1 } }, { allocation: "priority", priorityOf: { JPN: "1" } }]) {
    assert.ok(problems({ ...fine, ...bad }).length > 0, JSON.stringify(bad)); assert.throws(() => runOne({ ...fine, ...bad }));
  }
});

// ---------- Change 6: export-only shocks and an export-ban rule ----------
test("change 6: shockKind 'export' keeps output and leaves the target's own use whole; exports fall", () => {
  for (const target of [ids[0], ids[9], ids[20]]) {
    const s = { target, severity: 0.8, duration: 6, repair: 4, steps: 25 }, out = simulate(synthetic, s), ban = simulate(synthetic, { ...s, shockKind: "export" }), p = ban.net, i = p.index.get(target);
    for (const f of ban.frames) {
      near(f.shortage[i], 0, "no shortage at home, step " + f.step);
      const exp = sum(p.routes.map((r, k) => (r.from === i ? f.shipped[k] : 0)));
      assert.ok(exp <= p.exportsOf[i] * (1 + ban.settings.spare) * (1 - f.shock) + 1e-9, "exports within the cut");
    }
    assert.ok(sum(out.frames.map((f) => f.shortage[i])) > 1, "an output shock does leave it short");
    balances(ban);
  }
  // With an oil node: Saudi Arabia keeps its own use.
  const { run } = runOne({ year: 2019, target: "SAU", shockKind: "export", severity: 0.5 }), sau = run.net.index.get("SAU");
  for (const f of run.frames) near(f.consumed[sau], run.net.demand[sau], "SAU at home");
  assert.ok(problems({ year: 2019, target: "SAU", shockKind: "ban" }).length > 0);
  assert.throws(() => simulate(synthetic, { target: ids[0], shockKind: "ban" }), /shockKind/);
});

const PEERS = ids.slice(0, 10);
test("change 6: with theta 1 and k above the number of peers nobody ever bans", () => {
  const run = simulate(synthetic, { target: ids[0], severity: 1, steps: 25, banRule: { peers: PEERS, theta: 1, k: PEERS.length + 1, length: 5, cut: 1 } });
  for (const f of run.frames) assert.ok(f.banned.every((b) => !b), "step " + f.step);
  assert.deepStrictEqual(run.frames.map((f) => f.totalShortage), simulate(synthetic, { target: ids[0], severity: 1, steps: 25 }).frames.map((f) => f.totalShortage));
});

test("change 6: with k 1, one ban sets off every peer on the synthetic network", () => {
  const rule = { peers: PEERS, theta: 0.05, k: 1, length: 4, cut: 1 }, run = simulate(synthetic, { target: ids[0], severity: 1, steps: 25, banRule: rule });
  const first = run.frames.findIndex((f) => f.banned.some((b) => b));
  assert.ok(first > 0, "a ban starts");
  const starters = run.frames[first].banned.map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
  assert.ok(starters.every((i) => PEERS.includes(ids[i])), "only peers ban");
  for (const id of PEERS) assert.ok(run.frames[first + 1].banned[run.net.index.get(id)], id + " follows within one step");
  for (const f of run.frames) f.banned.forEach((b, i) => { if (!PEERS.includes(ids[i])) assert.ok(!b, "a non-peer never bans"); });
  // A ban cuts exports: a banned peer with cut 1 ships nothing.
  const f = run.frames[first + 1];
  run.net.routes.forEach((r, k) => { if (f.banned[r.from]) near(f.shipped[k], 0, "banned seller ships nothing"); });
  balances(run);
  // The same with k larger than 1 but theta 1: a lone trigger cannot start a chain.
  const none = simulate(synthetic, { target: ids[0], severity: 1, steps: 25, banRule: { ...rule, theta: 1 } });
  assert.ok(none.frames.every((f) => f.banned.every((b) => !b)));
});

test("change 6: a ban lasts 'length' steps; the stock trigger bans when stocks run low", () => {
  const rule = { peers: [ids[0]], theta: 0.05, k: 99, length: 3, cut: 0.5 }, run = simulate(synthetic, { target: ids[0], severity: 1, duration: 30, steps: 20, banRule: rule });
  const on = run.frames.map((f) => f.banned[0]), first = on.indexOf(true);
  assert.deepStrictEqual(on.slice(first, first + 3), [true, true, true]);
  // The target holds 10 days. With severity 0.9 its stock is below half after step 3 (by hand from the run: 32.9, 32.9, 28.9, 24.9, 9.5).
  const stock = simulate(synthetic, { target: ids[0], severity: 0.9, stockDays: 10, steps: 20, banRule: { peers: [ids[0]], theta: 0.5, k: 99, length: 2, cut: 1, trigger: "stock" } });
  const at = stock.frames.findIndex((f) => f.banned[0]), full = 100 * 10 / stock.settings.stepDays;
  assert.ok(at > 0, "bans once stocks are low");
  assert.ok(stock.frames[at - 1].stock[0] < 0.5 * full && stock.frames.slice(0, at - 1).every((f) => f.stock[0] >= 0.5 * full), "the first step with stock share below theta starts it");
  // Without stocks the stock trigger never fires.
  assert.ok(simulate(synthetic, { target: ids[0], severity: 0.9, steps: 20, banRule: { peers: [ids[0]], theta: 0.5, k: 99, length: 2, cut: 1, trigger: "stock" } }).frames.every((f) => !f.banned[0]));
});

test("change 6: banRule settings are checked", () => {
  const base = { peers: [ids[0]], theta: 0.1, k: 1, length: 2, cut: 1 };
  for (const bad of [{ ...base, peers: ["XXX"] }, { ...base, peers: [] }, { ...base, peers: [ids[0], ids[0]] }, { ...base, theta: 2 }, { ...base, k: 0 }, { ...base, length: 0 }, { ...base, cut: -1 }, { ...base, trigger: "price" }, { ...base, why: 1 }, [1]])
    assert.throws(() => simulate(synthetic, { target: ids[0], banRule: bad }), JSON.stringify(bad));
  const fine = { year: 2019, target: "SAU" }, r = { peers: ["SAU", "RUS", "USA"], theta: 0.1, k: 2, length: 6, cut: 0.8 };
  assert.deepStrictEqual(problems({ ...fine, banRule: r }), []);
  for (const bad of [{ ...r, peers: ["XXX"] }, { ...r, k: 1.5 }, { ...r, trigger: "stock" }, { peers: ["SAU"] }]) { assert.ok(problems({ ...fine, banRule: bad }).length > 0, JSON.stringify(bad)); assert.throws(() => runOne({ ...fine, banRule: bad })); }
  assert.deepStrictEqual(problems({ ...fine, stocks: "jodi", banRule: { ...r, trigger: "stock" } }), []);
  balances(runOne({ ...fine, banRule: r, shockKind: "export" }).run);
});

// ---------- Change 7: demand shocks ----------
test("change 7: a jump at an importer raises its orders and lowers other buyers' deliveries from the same sellers", () => {
  const buyer = ids[6], j = synthetic.countries.findIndex((c) => c.id === buyer), shock = { nodes: [buyer], jump: 0.5, startStep: 2, duration: 6, repair: 3 };
  const base = { target: ids[30], severity: 0, steps: 20 }, calm = simulate(synthetic, base), run = simulate(synthetic, { ...base, demandShock: shock }), p = run.net;
  const mine = p.routes.map((r, k) => k).filter((k) => p.routes[k].to === j), sellers = new Set(mine.map((k) => p.routes[k].from));
  const ordered = (f) => sum(mine.map((k) => f.orders[k]));
  near(ordered(run.frames[1]), ordered(calm.frames[1]), "before the jump");
  assert.ok(ordered(run.frames[2]) > ordered(calm.frames[2]) + 1, "orders rise with the jump");
  near(run.frames[2].demandNow[j], 150, "demand now"); near(run.frames[12].demandNow[j], 100, "back to normal");
  // Other buyers of the same sellers get less in the step of the jump.
  const others = p.routes.map((r, k) => k).filter((k) => sellers.has(p.routes[k].from) && p.routes[k].to !== j && p.routes[k].flow > 0);
  assert.ok(sum(others.map((k) => run.frames[2].shipped[k])) < sum(others.map((k) => calm.frames[2].shipped[k])) - 1e-6, "others get less");
  for (const f of run.frames) p.routes.forEach((r, k) => assert.ok(f.orders[k] <= r.capacity + 1e-9 && f.orders[k] >= -1e-9, "orders within capacity"));
  // After the jump the extra orders are taken back: total orders return to normal imports.
  near(ordered(run.frames[19]), p.importsOf[j], "orders back to normal", 1e-6);
  // Shortage is measured against the shocked demand.
  assert.ok(run.frames.some((f) => f.shortage[j] > 1), "the buyer cannot get all it now wants");
  balances(run);
});

test("change 7: demand shocks are checked, and barrels balance on oil", () => {
  const base = { nodes: [ids[0]], jump: 0.2, startStep: 1, duration: 2, repair: 1 };
  for (const bad of [{ ...base, nodes: ["XXX"] }, { ...base, nodes: [] }, { ...base, nodes: [ids[0], ids[0]] }, { ...base, jump: -0.5 }, { ...base, jump: 11 }, { ...base, why: 1 }, { nodes: [ids[0]], jump: 0.2 }, [1]])
    assert.throws(() => simulate(synthetic, { target: ids[1], demandShock: bad }), JSON.stringify(bad));
  const fine = { year: 2019, target: "SAU", severity: 0 }, d = { nodes: ["DEU", "WEUR"], jump: 0.3, startStep: 2, duration: 6, repair: 4 };
  assert.deepStrictEqual(problems({ ...fine, demandShock: d }), []);
  for (const bad of [{ ...d, nodes: ["XXX"] }, { ...d, duration: 1.5 }, { ...d, jump: "0.3" }]) { assert.ok(problems({ ...fine, demandShock: bad }).length > 0, JSON.stringify(bad)); assert.throws(() => runOne({ ...fine, demandShock: bad })); }
  const { run } = runOne({ ...fine, demandShock: d, stockDays: 10 });
  balances(run);
  for (const f of run.frames) run.net.routes.forEach((r, k) => assert.ok(f.orders[k] <= r.capacity + 1e-6));
});

// ---------- Change 8: term-contract shares ----------
test("change 8: termShare 1 gives the same results as switching 0", () => {
  const net = buildOilNetwork(2019);
  for (const target of ["SAU", "RUS", "USA"]) for (const sellerRule of ["cutoff", "choice"]) {
    const s = { ...net.settings, target, stockDays: 10, sellerRule, ...(sellerRule === "choice" ? { sellerStrength: 30 } : {}) };
    assert.deepStrictEqual(simulate(net, { ...s, termShare: 1 }).frames, simulate(net, { ...s, switching: 0 }).frames, target + sellerRule);
  }
  for (const target of [ids[0], ids[12]]) assert.deepStrictEqual(simulate(synthetic, { target, termShare: 1 }).frames, simulate(synthetic, { target, switching: 0 }).frames);
});

test("change 8: contract volumes are filled first, never move, and shipping never exceeds exports", () => {
  // A sells 10 to C and 10 to D, and makes 10 once hit. C has all of its flow on contract, D none.
  const tiny = { countries: [["A", 0], ["B", 0], ["C", 10], ["D", 10]].map(([id, demand]) => ({ id, demand })), routes: [["A", "C", 10, 10], ["A", "D", 10, 10], ["B", "C", 0, 10], ["B", "D", 0, 10]] };
  const go = (termShare) => simulate(tiny, { target: "A", severity: 0.5, spare: 0, startStep: 0, duration: 9, switching: 1, steps: 4, spareAt: { B: 20 }, termShare });
  const f = go({ C: 1 }).frames;
  assert.deepStrictEqual(f[0].shipped.slice(0, 2), [10, 0], "contract first");
  near(f[1].orders[0], 10, "C's contract order never moves"); near(f[1].orders[2], 0, "C moves nothing to B");
  near(f[1].orders[1], 0, "D moves its unfilled spot order away"); near(f[1].orders[3], 10, "to B");
  // Short of even the contracts: pro-rata among them.
  const g = go({ C: 1, D: 1 }).frames; assert.deepStrictEqual(g[0].shipped.slice(0, 2), [5, 5]); near(g[1].orders[0], 10, "kept"); near(g[1].orders[1], 10, "kept");
  // Half on contract: 5 + 5 contract, then nothing left for spot.
  const h = go(0.5).frames; assert.deepStrictEqual(h[0].shipped.slice(0, 2), [5, 5]); near(h[1].orders[0] + h[1].orders[2], 10, "C total"); near(h[1].orders[0], 5, "C moved its unfilled spot 5 away; the 5 on contract stay");
  for (const termShare of [0.3, 0.7, { JPN: 0.8, KOR: 0.8, DEU: 0.5 }]) {
    const run = runOne({ year: 2019, target: "SAU", termShare, stockDays: 10 }).run, p = run.net;
    for (const fr of run.frames) {
      const out = p.ids.map(() => 0); p.routes.forEach((r, k) => { out[r.from] += fr.shipped[k]; assert.ok(fr.shipped[k] <= fr.orders[k] + 1e-9); });
      p.ids.forEach((id, i) => assert.ok(out[i] <= fr.produced[i] + fr.arrivals[i] + fr.drawn[i] + 1e-6, "ships no more than it has"));
    }
    balances(run);
  }
});

test("change 8: termShare is checked", () => {
  for (const bad of [-0.1, 1.5, "0.5", { XXX: 0.5 }, { [ids[0]]: 2 }, [0.5]]) assert.throws(() => simulate(synthetic, { target: ids[0], termShare: bad }), JSON.stringify(bad));
  const fine = { year: 2019, target: "SAU" };
  assert.deepStrictEqual(problems({ ...fine, termShare: { JPN: 0.6 } }), []);
  for (const bad of [1.5, { XXX: 0.5 }, { JPN: 2 }, "x"]) { assert.ok(problems({ ...fine, termShare: bad }).length > 0, JSON.stringify(bad)); assert.throws(() => runOne({ ...fine, termShare: bad })); }
});

// ---------- All changes together ----------
test("all changes together: barrels balance, nothing goes negative and orders stay within capacity", () => {
  const { run } = runOne({ year: 2019, target: "SAU", alsoTargets: ["MEAST"], severity: 0.3, shockKind: "export", stocks: "jodi",
    closures: [{ tag: "hormuz", severity: 0.8, startStep: 2, duration: 5, repair: 3 }, { tag: "bab-el-mandeb", severity: 0.5, startStep: 4, duration: 3, repair: 2 }],
    release: { holders: ["USA", "JPN", "KOR", "DEU", "FRA"], startStep: 3, steps: 6, perStep: 0.1 }, allocation: "needFirst",
    banRule: { peers: ["RUS", "USA", "CAN", "NORDIC"], theta: 0.05, k: 2, length: 4, cut: 0.5 }, demandShock: { nodes: ["CHN"], jump: 0.1, startStep: 3, duration: 4, repair: 2 }, termShare: { JPN: 0.7, KOR: 0.7 } });
  balances(run);
  for (const f of run.frames) { f.stock.forEach((x) => assert.ok(x >= -1e-9)); run.net.routes.forEach((r, k) => assert.ok(f.orders[k] >= -1e-9 && f.orders[k] <= r.capacity + 1e-6)); }
});
