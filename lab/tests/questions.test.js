/*
 * Tests for research-question plans, scenario hooks and graph merge.
 * Run from the lab folder:  node --test lab/tests/*.test.js
 * Every test works on a temporary copy of the lab, so the real repo, graph and outputs are never touched.
 */
const test = require("node:test"), assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const { spawnSync } = require("child_process");

const REPO = path.resolve(__dirname, "..", "..");

function copyLab() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atreya-q-test-"));
  fs.cpSync(REPO, dir, { recursive: true, filter: (src) => !/[\\/](\.git|node_modules)$/.test(src) });
  return dir;
}
/** Delete the committed smoke outputs in a lab copy. Only for runs with --no-graph: the graph points to these files. */
const clearOutputs = (lab) => { for (const q of ["03-clock-runs-out", "07-bloc-split"]) fs.rmSync(path.join(lab, "research/questions", q, "output"), { recursive: true, force: true }); };
const node = (cwd, ...args) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");
const writeJson = (file, obj) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(obj, null, 2) + "\n"); };
const csvRows = (text) => { const [h, ...r] = text.trim().split("\n"); const k = h.split(","); return r.map((l) => Object.fromEntries(l.split(",").map((v, i) => [k[i], v]))); };

/** Make a small question folder in a lab copy. */
function makeQuestion(lab, name, plans, extra = {}) {
  const dir = path.join(lab, "research/questions", name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "README.md"), `# Test question ${name}\n`);
  writeJson(path.join(dir, "plan.draft.json"), { purpose: "test", status: "DRAFT: not runnable yet.", project: "agentcountry", needs_hypothesis: true, hypothesis: "", fixed: {}, grid: {}, output: `research/questions/${name}/output/main.csv` });
  for (const [file, plan] of Object.entries(plans)) writeJson(path.join(dir, file), plan);
  for (const [file, text] of Object.entries(extra)) { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); }
  return dir;
}
const smallPlan = (output, more = {}) => ({ purpose: "Software check only. Not a result.", project: "agentcountry", software_check: true, fixed: { year: 2019, target: "MEX", steps: 20 }, grid: { switching: [0, 0.4] }, output, ...more });
/** A version 4 research plan: every choice stated. Only for tests in a temporary lab copy. */
const researchPlan = (output, more = {}) => ({ purpose: "TEST ONLY.", project: "agentcountry", hypothesis: "TEST ONLY, not a real hypothesis.", approved: true,
  fixed: { year: 2019, target: "MEX", steps: 20, data: "corrected", sellerRule: "cutoff", spareWhere: "even", spareShare: 0.03, targetSpare: 0, stockDays: 0 }, grid: { switching: [0, 0.4] }, output, ...more });

test("a question plan runs, writes into its own folder and links its result to the question", () => {
  const lab = copyLab();
  const out = path.join(lab, "research/questions/03-clock-runs-out/output");
  fs.writeFileSync(path.join(out, "smoke.csv"), "stale\n");
  const r = node(lab, "lab/run.js", "research/questions/03-clock-runs-out/smoke.json", "--quiet");
  assert.strictEqual(r.status, 0, r.stderr);
  assert.strictEqual(csvRows(read(out, "smoke.csv")).length, 6);
  const m = JSON.parse(read(out, "smoke.manifest.json"));
  assert.strictEqual(m.question, "research/questions/03-clock-runs-out");
  assert.strictEqual(m.question_node, "rq:choke-q4");
  assert.match(m.code["projects/agentcountry/simulation/js/model.js"], /^[0-9a-f]{64}$/);
  assert.match(m.code["lab/adapters/agentcountry.js"], /^[0-9a-f]{64}$/);
  assert.ok(!fs.existsSync(path.join(lab, "projects/agentcountry/research")), "wrote inside the project folder");
  const g = JSON.parse(read(lab, "lab/graph/graph.json"));
  const id = "result:agentcountry:03-clock-runs-out.smoke";
  const res = g.nodes.find((n) => n.id === id);
  assert.ok(res, "result node missing");
  assert.strictEqual(res.manifest, "research/questions/03-clock-runs-out/output/smoke.manifest.json");
  // A smoke plan has no hypothesis, so it is "about" the question, not an answer to it.
  assert.ok(g.edges.some((e) => e.from === id && e.type === "about" && e.to === "rq:choke-q4"));
  assert.ok(!g.edges.some((e) => e.from === id && e.type === "answers"));
  assert.ok(g.edges.some((e) => e.from === id && e.type === "produced_by" && e.to === "plan:agentcountry:03-clock-runs-out.smoke"));
  assert.ok(g.edges.some((e) => e.from === "plan:agentcountry:03-clock-runs-out.smoke" && e.type === "about" && e.to === "rq:choke-q4"));
  assert.strictEqual(node(lab, "lab/graph/graph.js", "check").status, 0);
});

test("a question plan with a written hypothesis gets an 'answers' link", () => {
  const lab = copyLab();
  // A throwaway hypothesis in a temporary lab copy, only to test the link type. Never in the real repo.
  makeQuestion(lab, "99-test-answers", { "main.json": researchPlan("output/main.csv", { question_node: "rq:choke-q4" }) });
  const r = node(lab, "lab/run.js", "research/questions/99-test-answers/main.json", "--quiet");
  assert.strictEqual(r.status, 0, r.stderr);
  const g = JSON.parse(read(lab, "lab/graph/graph.json"));
  assert.ok(g.edges.some((e) => e.from === "result:agentcountry:99-test-answers.main" && e.type === "answers" && e.to === "rq:choke-q4"));
});

test("--questions runs several questions at once and skips draft and locked plans without failing", () => {
  const lab = copyLab();
  makeQuestion(lab, "97-test-a", { "smoke.json": smallPlan("output/smoke.csv"), "locked.json": researchPlan("output/locked.csv", { hypothesis: "  " }), "unapproved.json": researchPlan("output/unapproved.csv", { approved: false }) });
  makeQuestion(lab, "98-test-b", { "smoke.json": smallPlan("output/smoke.csv", { grid: { switching: [0.2, 0.6, 0.8] } }), "draft2.json": smallPlan("output/d.csv", { status: "DRAFT: waits for a model change" }) },
    { "data/not-a-plan.json": '{"just": "data"}' });
  clearOutputs(lab);
  const r = node(lab, "lab/run.js", "--questions", "--workers", "2", "--no-graph");
  assert.strictEqual(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /locked: Write your hypothesis/);
  assert.match(r.stdout, /locked: This plan is not approved yet/);
  for (const [q, n] of [["97-test-a", 2], ["98-test-b", 3], ["03-clock-runs-out", 6], ["07-bloc-split", 3]])
    assert.strictEqual(csvRows(read(lab, "research/questions", q, "output/smoke.csv")).length, n, q);
  assert.ok(!fs.existsSync(path.join(lab, "research/questions/97-test-a/output/locked.csv")));
  assert.ok(!fs.existsSync(path.join(lab, "research/questions/98-test-b/output/d.csv")));
  const st = JSON.parse(read(lab, "lab/status.json"));
  const state = (q, plan) => (st.plans.find((p) => p.question === q && p.plan === plan) || {}).state;
  assert.strictEqual(state("97-test-a", "smoke"), "done");
  assert.strictEqual(state("97-test-a", "locked"), "locked");
  assert.strictEqual(state("97-test-a", "unapproved"), "locked");
  assert.strictEqual(state("98-test-b", "draft2"), "draft");
  assert.strictEqual(state("98-test-b", "plan.draft"), "draft");
  assert.strictEqual(state("01-stockpile-shuffle", "plan.draft"), "draft");
  assert.ok(!st.plans.some((p) => p.plan === "not-a-plan"), "a data file was treated as a plan");
  assert.ok(st.plans.every((p) => p.kind === "question"));
  // Several questions' plans ran in the same run (all on one worker pool).
  assert.ok(st.plans.filter((p) => p.state === "done").length >= 4);
});

test("--only picks question folders by number, name or path; unknown names are an error", () => {
  const lab = copyLab();
  let r = node(lab, "lab/run.js", "--questions", "--only", "03,bloc-split", "--list", "--json");
  assert.strictEqual(r.status, 0, r.stderr);
  assert.deepStrictEqual(JSON.parse(r.stdout).map((q) => q.name), ["03-clock-runs-out", "07-bloc-split"]);
  r = node(lab, "lab/run.js", "--only", "research/questions/also-considered/narrow-canal", "--list", "--json");
  assert.deepStrictEqual(JSON.parse(r.stdout).map((q) => [q.name, q.runnable]), [["narrow-canal", 0]]);
  clearOutputs(lab);
  r = node(lab, "lab/run.js", "--questions", "--only", "07", "--no-graph", "--quiet");
  assert.strictEqual(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(lab, "research/questions/07-bloc-split/output/smoke.csv")));
  assert.ok(!fs.existsSync(path.join(lab, "research/questions/03-clock-runs-out/output/smoke.csv")));
  r = node(lab, "lab/run.js", "--questions", "--only", "nope");
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /no question folder matches "nope"/);
});

test("without a scenario, a question plan's CSV is byte-identical to agentcountry's own experiment.js", () => {
  const lab = copyLab();
  clearOutputs(lab);
  const r1 = node(lab, "lab/run.js", "research/questions/03-clock-runs-out/smoke.json", "--quiet", "--no-graph");
  assert.strictEqual(r1.status, 0, r1.stderr);
  // The same plan through agentcountry's runner, in its own temporary copy.
  const ref = fs.mkdtempSync(path.join(os.tmpdir(), "agentcountry-ref-"));
  fs.cpSync(path.join(REPO, "projects", "agentcountry"), ref, { recursive: true });
  const plan = JSON.parse(read(REPO, "research/questions/03-clock-runs-out/smoke.json"));
  writeJson(path.join(ref, "experiments/q03.json"), { purpose: plan.purpose, software_check: true, fixed: plan.fixed, grid: plan.grid, output: "experiments/output/q03.csv" });
  const r2 = node(ref, "simulation/tools/experiment.js", "experiments/q03.json");
  assert.strictEqual(r2.status, 0, r2.stderr);
  const a = fs.readFileSync(path.join(ref, "experiments/output/q03.csv"));
  const b = fs.readFileSync(path.join(lab, "research/questions/03-clock-runs-out/output/smoke.csv"));
  assert.ok(a.equals(b), "CSV files differ");
  // And run by run, the adapter returns exactly experiment.js's result.
  const adapter = require(path.join(REPO, "lab/adapters/agentcountry.js"));
  const own = require(path.join(REPO, "projects/agentcountry/simulation/tools/experiment.js"));
  for (const s of [{ year: 2019, target: "SAU" }, { year: 2024, target: "RUS", switching: 0.8, stockDays: 10, routeGrowth: 2 }])
    assert.deepStrictEqual(adapter.runOne(s), own.runOne(s).result);
});

test("a scenario hook changes the results, adds columns and is fingerprinted", () => {
  const lab = copyLab();
  const out = path.join(lab, "research/questions/07-bloc-split/output");
  fs.writeFileSync(path.join(out, "smoke.csv"), "stale\n");
  const r = node(lab, "lab/run.js", "research/questions/07-bloc-split/smoke.json", "--quiet");
  assert.strictEqual(r.status, 0, r.stderr);
  const rows = csvRows(read(out, "smoke.csv"));
  assert.deepStrictEqual(rows.map((x) => x.blocs), ["off", "cap", "drop"]);
  assert.ok("lostInsideBloc" in rows[0] && "lostOtherBlocs" in rows[0] && "lostUnaligned" in rows[0]);
  assert.strictEqual(rows[0].shockedBloc, "East");
  assert.notStrictEqual(rows[1].lost, rows[0].lost, "cap gave the same result as off");
  assert.notStrictEqual(rows[2].lost, rows[0].lost, "drop gave the same result as off");
  // "off" is exactly the plain model.
  const adapter = require(path.join(REPO, "lab/adapters/agentcountry.js"));
  const plain = adapter.runOne({ year: 2019, target: "RUS" });
  assert.strictEqual(+rows[0].lost, +plain.lost.toFixed(6));
  const m = JSON.parse(read(out, "smoke.manifest.json"));
  assert.strictEqual(m.scenario, "research/questions/07-bloc-split/scenario.js");
  assert.match(m.code["research/questions/07-bloc-split/scenario.js"], /^[0-9a-f]{64}$/);
  assert.match(m.code["research/questions/07-bloc-split/data/blocs.assumed.json"], /^[0-9a-f]{64}$/, "the bloc data file was not fingerprinted");
  // Changing the scenario's data changes the fingerprint and the result.
  const g1 = JSON.parse(read(lab, "lab/graph/graph.json")).nodes.find((n) => n.id === "result:agentcountry:07-bloc-split.smoke");
  const blocs = path.join(lab, "research/questions/07-bloc-split/data/blocs.assumed.json"), data = JSON.parse(read(blocs));
  data.blocs.East = ["CHN", "RUS"];
  writeJson(blocs, data);
  assert.strictEqual(node(lab, "lab/run.js", "research/questions/07-bloc-split/smoke.json", "--quiet").status, 0);
  const g2 = JSON.parse(read(lab, "lab/graph/graph.json")).nodes.find((n) => n.id === "result:agentcountry:07-bloc-split.smoke");
  assert.notStrictEqual(g2.code_fingerprint, g1.code_fingerprint);
  assert.notStrictEqual(JSON.parse(read(out, "smoke.manifest.json")).code["research/questions/07-bloc-split/data/blocs.assumed.json"], m.code["research/questions/07-bloc-split/data/blocs.assumed.json"]);
});

test("scenario plans give the same CSV with 1 and 2 workers", () => {
  const lab = copyLab();
  const plan = JSON.parse(read(lab, "research/questions/07-bloc-split/smoke.json"));
  writeJson(path.join(lab, "research/questions/07-bloc-split/w.json"), { ...plan, fixed: { year: 2019 }, grid: { blocs: ["off", "cap", "drop"], target: ["RUS", "SAU", "USA"] }, output: "output/w.csv" });
  const out = {};
  for (const w of ["1", "2"]) {
    const r = node(lab, "lab/run.js", "research/questions/07-bloc-split/w.json", "--workers", w, "--no-graph", "--quiet");
    assert.strictEqual(r.status, 0, r.stderr);
    out[w] = read(lab, "research/questions/07-bloc-split/output/w.csv");
  }
  assert.strictEqual(out["1"], out["2"]);
});

test("bad question plans are refused with a clear message, and do not stop the others", () => {
  const lab = copyLab();
  makeQuestion(lab, "96-test-bad", {
    "outside.json": smallPlan("../../../projects/agentcountry/experiments/output/evil.csv"),
    "overwrite.json": smallPlan("output/o.csv", { scenario: "bad-scenario.js" }),
    "typo.json": smallPlan("output/t.csv", { scenario: "typo-scenario.js" }),
    "ok.json": smallPlan("output/ok.csv"),
  }, {
    "bad-scenario.js": "module.exports = { measure: () => ({ lost: 1 }) };\n",
    "typo-scenario.js": "module.exports = { networks: (n) => n };\n",
  });
  const r = node(lab, "lab/run.js", "--questions", "--only", "96", "--no-graph", "--quiet");
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /"output" must be inside the question folder/);
  assert.match(r.stderr, /tried to overwrite the column "lost"/);
  assert.match(r.stderr, /unknown export "networks"/);
  assert.ok(fs.existsSync(path.join(lab, "research/questions/96-test-bad/output/ok.csv")));
  assert.ok(!fs.existsSync(path.join(lab, "projects/agentcountry/experiments/output/evil.csv")));
});

test("graph merge joins two versions by id, newest wins, and checks the result", () => {
  const lab = copyLab(), file = path.join(lab, "lab/graph/graph.json");
  const base = JSON.parse(read(file));
  const theirs = JSON.parse(JSON.stringify(base)), ours = JSON.parse(JSON.stringify(base));
  const node0 = (id, date, summary) => ({ id, type: "decision", title: id, summary, status: "open", paths: ["README.md"], last_updated: date });
  ours.nodes.push(node0("decision:lab:test-ours", "2026-12-20", "ours"));
  theirs.nodes.push(node0("decision:lab:test-theirs", "2026-12-20", "theirs"));
  theirs.edges.push({ from: "decision:lab:test-theirs", type: "decided_by", to: "person:pranav" });
  // The same node changed on both sides: the newer one wins.
  const tgt = "dataset:baci";
  ours.nodes.find((n) => n.id === tgt).summary = "older change";
  ours.nodes.find((n) => n.id === tgt).last_updated = "2026-12-01";
  theirs.nodes.find((n) => n.id === tgt).summary = "newer change";
  theirs.nodes.find((n) => n.id === tgt).last_updated = "2026-12-21";
  writeJson(file, ours);
  const tf = path.join(lab, "theirs.json"); writeJson(tf, theirs);
  const r = node(lab, "lab/graph/graph.js", "merge", tf);
  assert.strictEqual(r.status, 0, r.stderr);
  const m = JSON.parse(read(file));
  assert.ok(m.nodes.some((n) => n.id === "decision:lab:test-ours"));
  assert.ok(m.nodes.some((n) => n.id === "decision:lab:test-theirs"));
  assert.strictEqual(m.nodes.find((n) => n.id === tgt).summary, "newer change");
  assert.ok(m.edges.some((e) => e.from === "decision:lab:test-theirs" && e.to === "person:pranav"));
  assert.strictEqual(new Set(m.nodes.map((n) => n.id)).size, m.nodes.length, "duplicate ids after merge");
  assert.strictEqual(node(lab, "lab/graph/graph.js", "check").status, 0);
  assert.match(read(lab, "lab/graph/GRAPH.md"), /decision:lab:test-theirs/);
  // A merge that would break the graph is refused and nothing is saved.
  const before = read(file);
  writeJson(tf, { ...theirs, edges: [...theirs.edges, { from: "decision:lab:test-theirs", type: "about", to: "dataset:nope" }] });
  const bad = node(lab, "lab/graph/graph.js", "merge", tf);
  assert.strictEqual(bad.status, 1);
  assert.match(bad.stderr, /dangling/);
  assert.strictEqual(read(file), before);
});

test("graph merge with a base keeps a deletion made on one side", () => {
  const G = require(path.join(REPO, "lab/graph/lib.js"));
  const n = (id) => ({ id, type: "decision", title: id, summary: id, status: "open", paths: ["README.md"], last_updated: "2026-12-19" });
  const base = { nodes: [n("decision:a"), n("decision:b")], edges: [{ from: "decision:a", type: "about", to: "decision:b" }] };
  const ours = { nodes: [n("decision:a")], edges: [] };                                    // ours deleted b
  const theirs = { nodes: [n("decision:a"), n("decision:b"), n("decision:c")], edges: base.edges };   // theirs added c
  const { graph } = G.merge(ours, theirs, base);
  assert.deepStrictEqual(graph.nodes.map((x) => x.id).sort(), ["decision:a", "decision:c"]);
  assert.strictEqual(graph.edges.length, 0);
  const noBase = G.merge(ours, theirs).graph;                                                 // without a base nothing is deleted
  assert.deepStrictEqual(noBase.nodes.map((x) => x.id).sort(), ["decision:a", "decision:b", "decision:c"]);
});
