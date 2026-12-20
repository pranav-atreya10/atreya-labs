// Model change 3 (new commodities). See docs/model-changes-overnight.md, "Change 3".
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const { buildNetwork, productData, unreliableIn, PRODUCTS, dataFileOf } = require("../js/network.js");
const { buildOilNetwork, YEARS, DATA_VERSIONS } = require("../js/oil-network.js");
const { simulate } = require("../js/model.js");
const { measure } = require("../js/metrics.js");
const geography = require("../js/geography.js");
const { runOne, problems, planProblems, planCsv } = require("../tools/experiment.js");
const ROOT = path.join(__dirname, "..", "..");
const OTHER = Object.entries(PRODUCTS).filter(([p]) => p !== "270900").flatMap(([p, spec]) => spec.productions.map((s) => [p, s]));
const GRADES = ["good", "fair", "poor", "unchecked", "no use", "nothing to check against"];

test("change 3: crude oil through buildNetwork is identical to buildOilNetwork, for every year, version and option", () => {
  for (const year of YEARS) for (const data of DATA_VERSIONS) {
    assert.deepStrictEqual(buildNetwork(year, { data }), buildOilNetwork(year, { data }));
    assert.deepStrictEqual(buildNetwork(year, { data, product: "270900" }), buildOilNetwork(year, { data }));
  }
  assert.deepStrictEqual(buildNetwork(2019), buildOilNetwork(2019));
  assert.deepStrictEqual(buildNetwork(2019, { product: "270900", production: "eia", routeGrowth: 2, routeTags: true }), buildOilNetwork(2019, { routeGrowth: 2, routeTags: true }));
  assert.throws(() => buildNetwork(2019, { product: "270900", production: "faostat" }), /EIA/);
});

test("change 3: product 270900 written out in a plan gives the same CSV as leaving it out", () => {
  const plan = JSON.parse(fs.readFileSync(path.join(ROOT, "experiments/smoke_v4.json"), "utf8"));
  const committed = fs.readFileSync(path.join(ROOT, plan.output), "utf8");
  assert.strictEqual(planCsv({ ...plan, fixed: { ...plan.fixed, product: "270900" } }).text, committed);
  assert.strictEqual(planCsv({ ...plan, fixed: { ...plan.fixed, product: "270900", production: "eia" } }).text, committed);
});

test("change 3: every product file passes the same checks as the oil data", () => {
  const ids = geography.nodes.map((n) => n.id).sort();
  for (const [product, production] of OTHER) {
    const d = productData(product, production);
    assert.strictEqual(d.meta.product, product);
    assert.strictEqual(d.meta.production, production);
    assert.ok(d.meta.unit && d.meta.volumeUnit && d.meta.volumeDivisor > 0, product + " has a unit");
    for (const version of PRODUCTS[product].dataVersions) for (const year of YEARS) {
      const where = `${product}-${production} ${version} ${year}`;
      const src = d.versions[version][String(year)];
      assert.deepStrictEqual(Object.keys(src.nodes).sort(), ids, where + ": every node present");
      for (const [id, q] of Object.entries(src.nodes)) {
        assert.ok(q.produced >= 0 && q.demand >= 0 && q.gap >= 0, where + " " + id + ": nothing negative");
        assert.ok(GRADES.includes(q.grade), where + " " + id + ": grade " + q.grade);
      }
      const seen = new Set();
      for (const [from, to, flow] of src.routes) {
        assert.ok(from !== to && !seen.has(from + ">" + to) && flow > 0, where + ": route " + from + ">" + to);
        seen.add(from + ">" + to);
      }
      const net = buildNetwork(year, { product, production, data: version });
      for (const [, , flow, capacity] of net.routes) assert.ok(flow <= capacity);
      const run = simulate(net, { ...net.settings, severity: 0, steps: 4 });           // prepare() accepts it, and a calm run is calm
      assert.ok(run.frames.every((f) => f.shortage.every((x) => Math.abs(x) < 1e-6)), where + ": no shortage without a shock");
    }
  }
});

test("change 3: products without a production source say so, and HS 811292 is flagged as several metals", () => {
  for (const [product, production] of OTHER) {
    const d = productData(product, production);
    if (production === "trade") {
      assert.ok(d.meta.assumed.some((a) => a.includes("ASSUMED") && a.includes("production of a place = its BACI exports")), product);
      for (const v of Object.values(d.versions)) for (const y of Object.values(v)) for (const q of Object.values(y.nodes))
        if (product !== "271111") assert.strictEqual(q.grade, "nothing to check against");
    }
  }
  const ga = productData("811292", "trade").meta;
  assert.ok(ga.assumed[0].startsWith("WARNING") && /NOT gallium/.test(ga.assumed[0]));
  assert.match(PRODUCTS["811292"].name, /bundled/);
});

test("change 3: measure() uses the product's unit; for oil it is unchanged (thousand barrels a day x days / 1000)", () => {
  const oil = buildOilNetwork(2019), s = { ...oil.settings, target: "SAU", severity: 0.5 };
  const a = measure(simulate(oil, s), simulate(oil, { ...s, switching: 0 }), oil.excluded);
  const same = measure(simulate({ ...oil, volumeDivisor: 1000 }, s), simulate({ ...oil, volumeDivisor: 1000 }, { ...s, switching: 0 }), oil.excluded);
  assert.deepStrictEqual(same, a);
  const tenth = measure(simulate({ ...oil, volumeDivisor: 10000 }, s), simulate({ ...oil, volumeDivisor: 10000 }, { ...s, switching: 0 }), oil.excluded);
  assert.ok(Math.abs(tenth.lost * 10 - a.lost) < 1e-6 * a.lost);
  const ga = buildNetwork(2019, { product: "811292", production: "trade" });
  assert.strictEqual(ga.volumeUnit, "tonnes");
  assert.strictEqual(ga.unit, "kilograms a day");
});

test("change 3: plan checks for products", () => {
  const base = { year: 2019, target: "IND", product: "1006", production: "usda_psd" };
  assert.deepStrictEqual(problems(base), []);
  assert.match(problems({ ...base, production: "eia" }).join(), /not available for product 1006/);
  assert.match(problems({ ...base, product: "811292", production: "faostat" }).join(), /not available/);
  assert.match(problems({ ...base, data: "baseline" }).join(), /data "baseline" is not available/);
  assert.match(problems({ ...base, spareWhere: "saudi", spareShare: 0.03 }).join(), /crude-oil placements/);
  assert.match(problems({ ...base, stocks: "jodi" }).join(), /use "usda_psd"/);
  assert.deepStrictEqual(problems({ ...base, stocks: "usda_psd" }), []);
  assert.match(problems({ year: 2019, target: "SAU", stocks: "usda_psd" }).join(), /use "jodi"/);
  assert.match(problems({ ...base, product: "999999" }).join(), /product = "999999"/);
  const plan = { hypothesis: "x", approved: true, output: "experiments/output/x.csv", fixed: { year: 2019, target: "IND", product: "1006", data: "corrected", sellerRule: "choice", sellerStrength: 30,
    spareWhere: "even", spareShare: 0.03, targetSpare: 0, stockDays: 0 }, grid: { switching: [0.4] } };
  assert.match(planProblems(plan).join(), /must state production/);
  assert.deepStrictEqual(planProblems({ ...plan, fixed: { ...plan.fixed, production: "usda_psd" } }), []);
});

test("change 3: stocks 'usda_psd' gives rice and wheat their PSD stock days", () => {
  const r = runOne({ year: 2022, target: "IND", product: "1006", production: "usda_psd", stocks: "usda_psd", severity: 0 });
  const india = r.net.countries.find((c) => c.id === "IND").quality.stockDays;
  assert.ok(india > 0);
  assert.strictEqual(r.run.settings.stockDaysByNode.IND, india);
});

test("change 3: a poor grade keeps a place out of conclusions, and an unreliable target is refused", () => {
  for (const [product, production] of OTHER) for (const year of YEARS) {
    const out = unreliableIn(year, product, production), d = productData(product, production);
    for (const id of Object.keys(out)) assert.ok(Object.values(d.versions).some((v) => v[year].nodes[id].grade === "poor"));
  }
  const year = YEARS.find((y) => Object.keys(unreliableIn(y, "271111", "jodi_gas")).length);
  const bad = Object.keys(unreliableIn(year, "271111", "jodi_gas"))[0];
  const plan = { hypothesis: "x", approved: true, output: "experiments/output/x.csv", fixed: { year, target: bad, product: "271111", production: "jodi_gas", data: "corrected", sellerRule: "choice",
    sellerStrength: 30, spareWhere: "even", spareShare: 0.03, targetSpare: 0, stockDays: 0 }, grid: { switching: [0.4] } };
  assert.match(planProblems(plan).join(), /cannot be the disrupted place/);
  assert.strictEqual(dataFileOf("1006", "usda_psd"), "data/1006-usda_psd.js");
  assert.strictEqual(dataFileOf(undefined), null);
});

test("change 3: closures work on product networks (every node pair has route tags)", () => {
  const r = runOne({ year: 2019, target: "MEAST", severity: 0, product: "310210", production: "trade", closures: [{ tag: "hormuz", severity: 1, startStep: 2, duration: 2, repair: 1 }] });
  assert.ok(r.net.routes.every((x) => Array.isArray(x[4])));
});
