/*
 * Lab tests. Run from the lab folder:  node --test lab/tests/*.test.js
 * Every test works on a temporary copy of the lab, so the real repo, graph and outputs are never touched.
 */
const test = require("node:test"), assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const { spawnSync } = require("child_process");

const REPO = path.resolve(__dirname, "..", "..");

function copyLab() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atreya-lab-test-"));
  fs.cpSync(REPO, dir, { recursive: true, filter: (src) => !/[\\/](\.git|node_modules)$/.test(src) });
  return dir;
}
const node = (cwd, ...args) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");
const writeJson = (file, obj) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(obj, null, 2) + "\n"); };

test("(a) agentcountry smoke through lab/run.js is byte-identical to agentcountry's own runner", () => {
  // Reference: agentcountry's experiment.js, in its own temporary copy.
  const ref = fs.mkdtempSync(path.join(os.tmpdir(), "agentcountry-ref-"));
  fs.cpSync(path.join(REPO, "projects", "agentcountry"), ref, { recursive: true });
  fs.rmSync(path.join(ref, "experiments", "output"), { recursive: true, force: true });
  const r1 = node(ref, "simulation/tools/experiment.js", "experiments/smoke_v4.json");
  assert.strictEqual(r1.status, 0, r1.stderr);

  const lab = copyLab();
  fs.rmSync(path.join(lab, "projects", "agentcountry", "experiments", "output"), { recursive: true, force: true });
  const r2 = node(lab, "lab/run.js", "agentcountry/smoke_v4", "--quiet");
  assert.strictEqual(r2.status, 0, r2.stderr);
  const a = fs.readFileSync(path.join(ref, "experiments/output/smoke_v4.csv"));
  const b = fs.readFileSync(path.join(lab, "projects/agentcountry/experiments/output/smoke_v4.csv"));
  assert.ok(a.equals(b), "CSV files differ");
  assert.strictEqual(read(lab, "projects/agentcountry/experiments/output/smoke_v4.manifest.json"), read(ref, "experiments/output/smoke_v4.manifest.json"));
  // A plan with "vary" gives the same CSV both ways too (the "varied" column, the repeated grid).
  const vary = { purpose: "Test only: vary.", software_check: true, fixed: { year: 2019, target: "SAU", stockDays: 0, switching: 0.4 }, grid: { severity: [0.2, 0.6] }, vary: { stockDays: [10], switching: [0, 0.8] }, output: "experiments/output/test_vary.csv" };
  writeJson(path.join(ref, "experiments/test_vary.json"), vary);
  writeJson(path.join(lab, "projects/agentcountry/experiments/test_vary.json"), vary);
  assert.strictEqual(node(ref, "simulation/tools/experiment.js", "experiments/test_vary.json").status, 0);
  const r3 = node(lab, "lab/run.js", "agentcountry/test_vary", "--quiet", "--no-graph");
  assert.strictEqual(r3.status, 0, r3.stderr);
  const va = read(ref, "experiments/output/test_vary.csv"), vb = read(lab, "projects/agentcountry/experiments/output/test_vary.csv");
  assert.strictEqual(vb, va);
  assert.strictEqual(va.trim().split("\n").length, 1 + 6);
  assert.match(va.split("\n")[0], /varied/);
});

test("(b) 1 worker and 2 workers give identical results", () => {
  const lab = copyLab();
  const plan = {
    purpose: "Test only: worker determinism.",
    software_check: true,
    fixed: { year: 2019, severity: 0.5, duration: 6, repair: 4, steps: 30 },
    grid: { stockDays: [0, 10], target: ["SAU", "RUS", "MEX"], switching: [0, 0.4, 0.8] },
    output: "experiments/output/test_workers.csv",
  };
  writeJson(path.join(lab, "projects/agentcountry/experiments/test_workers.json"), plan);
  writeJson(path.join(lab, "projects/_template/experiments/test_workers.json"), { purpose: "Test only", fixed: {}, grid: { seed: ["A", "A+B", "F+G", "K+L"], threshold: [0.1, 0.3, 0.5] }, output: "experiments/output/test_workers.csv" });
  const out = {};
  for (const w of ["1", "2"]) {
    const r = node(lab, "lab/run.js", "agentcountry/test_workers", "_template/test_workers", "--workers", w, "--no-graph", "--quiet");
    assert.strictEqual(r.status, 0, r.stderr);
    out[w] = [read(lab, "projects/agentcountry/experiments/output/test_workers.csv"), read(lab, "projects/_template/experiments/output/test_workers.csv")];
  }
  assert.deepStrictEqual(out["1"], out["2"]);
  assert.strictEqual(out["1"][0].trim().split("\n").length, 1 + 18);
});

test("(c) the lab refuses what agentcountry refuses: version 3 plans, no hypothesis, not approved, bad settings", () => {
  const lab = copyLab();
  // The version 3 plan is kept for the record and must never run.
  let r = node(lab, "lab/run.js", "agentcountry/main", "--quiet");
  assert.notStrictEqual(r.status, 0);
  assert.match(r.stderr, /this is a version 3 plan/);
  assert.ok(!fs.existsSync(path.join(lab, "projects/agentcountry/experiments/output/main.csv")));
  assert.strictEqual(JSON.parse(read(lab, "lab/status.json")).plans[0].state, "failed");
  const main = JSON.parse(read(lab, "projects/agentcountry/experiments/main_v4.json"));
  const tryPlan = (plan) => { writeJson(path.join(lab, "projects/agentcountry/experiments/t.json"), { ...plan, output: "experiments/output/t.csv" }); return node(lab, "lab/run.js", "agentcountry/t", "--quiet", "--no-graph"); };
  // A whitespace-only hypothesis is refused, exactly like agentcountry.
  r = tryPlan({ ...main, hypothesis: "   ", approved: true });
  assert.notStrictEqual(r.status, 0);
  assert.match(r.stderr, /Write your hypothesis in experiments\/t\.json first/);
  r = tryPlan({ ...main, approved: false });
  assert.match(r.stderr, /This plan is not approved yet/);
  r = tryPlan({ ...main, approved: true, fixed: { ...main.fixed, sellerRule: undefined } });
  assert.match(r.stderr, /a research plan must state sellerRule/);
  r = tryPlan({ ...main, approved: true, fixed: { ...main.fixed, stockDays: 9999 } });
  assert.match(r.stderr, /stockDays = 9999 is not a number from 0 to 365/);
  assert.ok(!fs.existsSync(path.join(lab, "projects/agentcountry/experiments/output/t.csv")));
});

test("(d) a failing plan does not stop another plan", () => {
  const lab = copyLab();
  writeJson(path.join(lab, "projects/_template/experiments/broken.json"), { purpose: "Test only: fails on purpose.", fixed: {}, grid: { seed: ["A", "NOPE"], threshold: [0.5] }, output: "experiments/output/broken.csv" });
  fs.rmSync(path.join(lab, "projects/agentcountry/experiments/output"), { recursive: true, force: true });
  const r = node(lab, "lab/run.js", "_template/broken", "agentcountry/smoke_v4", "--no-graph", "--quiet");
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /unknown seed node: NOPE/);
  const status = JSON.parse(read(lab, "lab/status.json"));
  assert.deepStrictEqual(status.plans.map((p) => [p.project, p.plan, p.state]), [["_template", "broken", "failed"], ["agentcountry", "smoke_v4", "done"]]);
  assert.ok(fs.existsSync(path.join(lab, "projects/agentcountry/experiments/output/smoke_v4.csv")));
  assert.ok(!fs.existsSync(path.join(lab, "projects/_template/experiments/output/broken.csv")));
  assert.ok(fs.existsSync(path.join(lab, "lab/status.js")));
});

test("(e) graph check passes on the real graph", () => {
  const r = node(REPO, "lab/graph/graph.js", "check");
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /graph OK/);
});

test("(e) graph check catches a dangling edge and a duplicate id", () => {
  const lab = copyLab(), file = path.join(lab, "lab/graph/graph.json");
  const good = JSON.parse(read(file));
  writeJson(file, { ...good, edges: [...good.edges, { from: "project:agentcountry", type: "uses_data", to: "dataset:does-not-exist" }] });
  let r = node(lab, "lab/graph/graph.js", "check");
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /dangling, no node "dataset:does-not-exist"/);
  writeJson(file, { ...good, nodes: [...good.nodes, { ...good.nodes[0] }] });
  r = node(lab, "lab/graph/graph.js", "check");
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, new RegExp("duplicate id: " + good.nodes[0].id));
  writeJson(file, { ...good, nodes: [...good.nodes, { ...good.nodes[0], id: "dataset:x", paths: ["no/such/file.csv"] }] });
  r = node(lab, "lab/graph/graph.js", "check");
  assert.match(r.stderr, /file not found: no\/such\/file.csv/);
});

test("(e) a finished plan adds a result node linked to its plan and project", () => {
  const lab = copyLab(), file = path.join(lab, "lab/graph/graph.json");
  writeJson(path.join(lab, "projects/_template/experiments/extra.json"), { purpose: "Test only: new plan.", fixed: {}, grid: { threshold: [0.25, 0.5] }, output: "experiments/output/extra.csv" });
  const r = node(lab, "lab/run.js", "_template/extra", "--quiet");
  assert.strictEqual(r.status, 0, r.stderr);
  const g = JSON.parse(read(file));
  const res = g.nodes.find((n) => n.id === "result:_template:extra");
  assert.ok(res, "result node missing");
  assert.strictEqual(res.type, "result");
  assert.strictEqual(res.manifest, "projects/_template/experiments/output/extra.manifest.json");
  assert.match(res.code_fingerprint, /^[0-9a-f]{64}$/);
  assert.ok(g.nodes.some((n) => n.id === "plan:_template:extra"), "plan node was not created");
  assert.ok(g.edges.some((e) => e.from === res.id && e.type === "produced_by" && e.to === "plan:_template:extra"));
  assert.ok(g.edges.some((e) => e.from === res.id && e.type === "part_of" && e.to === "project:_template"));
  assert.strictEqual(node(lab, "lab/graph/graph.js", "check").status, 0);
  assert.match(read(lab, "lab/graph/GRAPH.md"), /result:_template:extra/);
  // Running again updates the same node rather than adding a second one.
  node(lab, "lab/run.js", "_template/extra", "--quiet");
  assert.strictEqual(JSON.parse(read(file)).nodes.filter((n) => n.id === "result:_template:extra").length, 1);
});

test("research questions can be added from a JSON file", () => {
  const lab = copyLab(), q = path.join(os.tmpdir(), "rq-test-" + process.pid + ".json");
  writeJson(q, { source: "test", questions: [{ id: "geo:test-question", title: "A test question?", project: "agentcountry", related: ["dataset:jodi-oil"] }, { title: "Second question without an id" }] });
  const r = node(lab, "lab/graph/add-questions.js", q);
  assert.strictEqual(r.status, 0, r.stderr);
  const g = JSON.parse(read(lab, "lab/graph/graph.json"));
  assert.ok(g.nodes.some((n) => n.id === "rq:geo:test-question" && n.type === "research_question"));
  assert.ok(g.nodes.some((n) => n.id === "rq:second-question-without-an-id"));
  assert.ok(g.edges.some((e) => e.from === "rq:geo:test-question" && e.to === "dataset:jodi-oil"));
  assert.strictEqual(node(lab, "lab/graph/graph.js", "check").status, 0);
  writeJson(q, { questions: [{ title: "Bad link", related: ["dataset:nope"] }] });
  assert.strictEqual(node(lab, "lab/graph/add-questions.js", q).status, 1);
  fs.unlinkSync(q);
});

test("graph-data.js parses and matches graph.json", () => {
  const win = {};
  new Function("window", read(REPO, "lab/graph/graph-data.js"))(win);
  const g = JSON.parse(read(REPO, "lab/graph/graph.json"));
  assert.strictEqual(win.LAB_GRAPH.nodes.length, g.nodes.length);
  assert.strictEqual(win.LAB_GRAPH.edges.length, g.edges.length);
});

test("research/link-questions.js can be run again without changing the graph", () => {
  const lab = copyLab(), file = path.join(lab, "lab/graph/graph.json");
  const before = JSON.parse(read(file));
  const r = node(lab, "research/link-questions.js");
  assert.strictEqual(r.status, 0, r.stderr);
  const after = JSON.parse(read(file));
  assert.strictEqual(after.nodes.length, before.nodes.length);
  assert.strictEqual(after.edges.length, before.edges.length);
  const rqs = after.nodes.filter((n) => n.type === "research_question" && n.source === "research/questions.json");
  assert.strictEqual(rqs.length, JSON.parse(read(lab, "research/questions.json")).length);
  for (const q of rqs) assert.ok(after.edges.some((e) => e.from === q.id && e.type === "extends" && e.to === "project:agentcountry"), q.id);
});

test("add-node --update changes only the fields it names", () => {
  const lab = copyLab(), file = path.join(lab, "lab/graph/graph.json");
  const before = JSON.parse(read(file)).nodes.find((n) => n.id === "dataset:baci");
  const r = node(lab, "lab/graph/graph.js", "add-node", "--update", '{"id":"dataset:baci","summary":"changed"}');
  assert.strictEqual(r.status, 0, r.stderr);
  const after = JSON.parse(read(file)).nodes.find((n) => n.id === "dataset:baci");
  assert.strictEqual(after.summary, "changed");
  assert.deepStrictEqual(after.paths, before.paths);
  assert.strictEqual(after.status, before.status);
});
