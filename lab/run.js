#!/usr/bin/env node
/*
 * ATREYA LABS SHARED RUNNER. Node.js only, no npm dependencies.
 *
 *   node lab/run.js                      run every plan listed in lab/queue.json
 *   node lab/run.js <plan> <plan> ...    run these plans
 *
 * A plan is either a file path (projects/agentcountry/experiments/smoke.json)
 * or "<project>/<plan name>" (agentcountry/smoke), found in that project's plans folder from lab.json.
 *
 * Options:
 *   --workers N      worker threads (default: one per CPU core, os.availableParallelism())
 *   --project NAME   project for plan files that are not inside a project folder
 *   --no-graph       do not add result nodes to the lab graph
 *   --graph FILE     use another graph.json (tests use this)
 *   --status FILE    where to write status.json (status.js is written next to it)
 *   --quiet          less output
 *
 * What it does, in order:
 *   1. Reads each plan. A plan with "needs_hypothesis": true and an empty "hypothesis" is refused,
 *      exactly like agentcountry's experiment.js. Other plans still run.
 *   2. Expands every plan's grid into runs (the project's own combinations() if it has one).
 *   3. Spreads ALL runs from ALL plans over the worker threads. Rows are put back in plan order,
 *      so the CSV is the same whichever worker finishes first, and with any number of workers.
 *   4. Writes each plan's CSV and .manifest.json inside its own project, in the same format as
 *      agentcountry's experiment.js (same columns, numbers rounded to 6 decimals, code fingerprints).
 *   5. Writes lab/status.json and lab/status.js (for lab/dashboard.html) while it works.
 *   6. Adds or updates a "result" node in lab/graph/graph.json for each finished plan.
 * One failing plan does not stop the others. The exit code is 1 if any plan failed.
 */
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto");
const { Worker, isMainThread, parentPort } = require("worker_threads");

const LAB = __dirname, ROOT = path.resolve(LAB, "..");
const posix = (p) => p.split(path.sep).join("/");

// ------------------------------------------------------------------ worker side
if (!isMainThread) {
  const modules = new Map();
  const load = (file) => {
    if (!modules.has(file)) modules.set(file, require(file));
    return modules.get(file);
  };
  parentPort.on("message", (batch) => {
    const out = [];
    for (const task of batch) {
      try {
        const mod = load(task.module);
        let result = mod.runOne(task.settings);
        if (task.resultKey) result = result[task.resultKey];
        if (!result || typeof result !== "object") throw new Error("runOne did not return a result object");
        out.push({ id: task.id, result: { ...result } });
      } catch (e) {
        out.push({ id: task.id, error: (e && e.stack) || String(e) });
      }
    }
    parentPort.postMessage(out);
  });
  return;
}

// ------------------------------------------------------------------ helpers shared with tests
/** Every combination of the listed values, in a fixed order. Same rule as agentcountry. */
function combinations(grid) {
  return Object.entries(grid).reduce((all, [key, values]) => all.flatMap((c) => values.map((v) => ({ ...c, [key]: v }))), [{}]);
}

/** Exactly the CSV text agentcountry's experiment.js writes. */
function toCsv(rows) {
  const keys = Object.keys(rows[0]), show = (v) => (typeof v === "number" ? +v.toFixed(6) : v);
  return [keys.join(","), ...rows.map((r) => keys.map((k) => show(r[k])).join(","))].join("\n") + "\n";
}

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

function readProject(dir) {
  const file = path.join(dir, "lab.json");
  const lab = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const k of ["name", "module", "plans"]) if (!lab[k]) throw new Error(`${posix(path.relative(ROOT, file))} needs "${k}"`);
  return { ...lab, key: path.basename(dir), dir, modulePath: path.join(dir, lab.module), plansDir: path.join(dir, lab.plans) };
}

/** Nearest folder above `file` that has a lab.json. */
function projectDirOf(file) {
  let dir = path.dirname(file);
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, "lab.json"))) return dir;
    dir = path.dirname(dir);
  }
  return null;
}

/** Turn "agentcountry/smoke" or a file path into { file, projectDir }. */
function resolvePlan(ref, opts) {
  const asFile = path.resolve(ref);
  if (/\.json$/.test(ref) && fs.existsSync(asFile)) {
    const dir = opts.project ? path.join(ROOT, "projects", opts.project) : projectDirOf(asFile);
    if (!dir) throw new Error(`${ref} is not inside a project folder. Add --project <name>.`);
    return { file: asFile, projectDir: dir };
  }
  const m = /^([^/\\]+)[/\\]([^/\\]+?)(\.json)?$/.exec(ref);
  if (!m) throw new Error(`cannot find plan "${ref}". Use <project>/<plan> or a path to a .json file.`);
  const dir = path.join(ROOT, "projects", m[1]);
  if (!fs.existsSync(path.join(dir, "lab.json"))) throw new Error(`no project "${m[1]}" (no projects/${m[1]}/lab.json)`);
  const project = readProject(dir), file = path.join(project.plansDir, m[2] + ".json");
  if (!fs.existsSync(file)) throw new Error(`no plan file ${posix(path.relative(ROOT, file))}`);
  return { file, projectDir: dir };
}

function parseArgs(argv) {
  const opts = { workers: os.availableParallelism ? os.availableParallelism() : os.cpus().length, graph: path.join(LAB, "graph", "graph.json"), status: path.join(LAB, "status.json"), plans: [], useGraph: true, quiet: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--workers") opts.workers = Math.max(1, parseInt(argv[++i], 10) || 1);
    else if (a === "--project") opts.project = argv[++i];
    else if (a === "--no-graph") opts.useGraph = false;
    else if (a === "--graph") opts.graph = path.resolve(argv[++i]);
    else if (a === "--status") opts.status = path.resolve(argv[++i]);
    else if (a === "--quiet") opts.quiet = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else opts.plans.push(a);
  }
  return opts;
}

// ------------------------------------------------------------------ main side
async function main(argv) {
  const opts = parseArgs(argv);
  if (opts.help) { console.log(fs.readFileSync(__filename, "utf8").split("*/")[0].replace(/^#!.*\n\/\*\n?/, "").replace(/^ \* ?/gm, "")); return 0; }
  const log = (...a) => { if (!opts.quiet) console.log(...a); };
  let refs = opts.plans;
  if (!refs.length) {
    const queue = JSON.parse(fs.readFileSync(path.join(LAB, "queue.json"), "utf8"));
    refs = queue.plans || [];
    process.chdir(ROOT);                       // queue paths are relative to the lab root
  }

  // 1. read plans
  const plans = refs.map((ref) => {
    const p = { ref, state: "waiting", done: 0, total: 0, error: null, started: null, finished: null };
    try {
      const { file, projectDir } = resolvePlan(ref, opts);
      p.file = file;
      p.project = readProject(projectDir);
      p.name = path.basename(file, ".json");
      p.plan = JSON.parse(fs.readFileSync(file, "utf8"));
      if (p.plan.needs_hypothesis && !(p.plan.hypothesis || "").trim())
        throw new Error("Write your hypothesis in " + posix(path.relative(p.project.dir, file)) + " first. That way nobody can say it was chosen after seeing the results.");
      if (!p.plan.grid || typeof p.plan.grid !== "object") throw new Error('plan needs a "grid"');
      if (!p.plan.output || !/\.csv$/.test(p.plan.output)) throw new Error('plan needs an "output" path ending in .csv');
      // 2. expand
      let combine = combinations;
      try { const mod = require(p.project.modulePath); if (typeof mod.combinations === "function") combine = mod.combinations; if (typeof mod.runOne !== "function") throw new Error("module does not export runOne"); }
      catch (e) { throw new Error(`cannot load ${p.project.module}: ${e.message}`); }
      p.combos = combine(p.plan.grid);
      if (!p.combos.length) throw new Error("the grid makes no runs (is one list empty?)");
      p.total = p.combos.length;
      p.results = new Array(p.total);
    } catch (e) {
      p.state = "failed"; p.error = e.message; p.finished = new Date().toISOString();
    }
    return p;
  });

  const status = new StatusWriter(opts.status, plans, opts.workers);
  for (const p of plans) if (p.state === "failed") console.error(`[${p.project ? p.project.key : "?"}/${p.name || p.ref}] refused: ${p.error}`);

  // 3. one task list, plans interleaved so every plan makes progress at once
  const tasks = [];
  const live = plans.filter((p) => p.state !== "failed");
  const longest = Math.max(0, ...live.map((p) => p.total));
  for (let i = 0; i < longest; i++)
    for (const [pi, p] of plans.entries()) if (p.state !== "failed" && i < p.total)
      tasks.push({ id: tasks.length, plan: pi, run: i, module: p.project.modulePath, resultKey: p.project.result_key || null, settings: { ...p.plan.fixed, ...p.combos[i] } });

  const t0 = Date.now();
  if (tasks.length) await runTasks(tasks, plans, Math.min(opts.workers, tasks.length), status, (p) => finishPlan(p, opts, log));
  status.write(true);

  const failed = plans.filter((p) => p.state === "failed");
  log(`${plans.length - failed.length} of ${plans.length} plan(s) done in ${((Date.now() - t0) / 1000).toFixed(1)} s with ${Math.min(opts.workers, Math.max(1, tasks.length))} worker(s).`);
  return failed.length ? 1 : 0;
}

function runTasks(tasks, plans, nWorkers, status, onPlanDone) {
  return new Promise((resolve) => {
    let next = 0, outstanding = 0;
    const batchSize = Math.max(1, Math.min(16, Math.floor(tasks.length / (nWorkers * 8)) || 1));
    const workers = [];
    const take = () => {
      const batch = [];
      while (next < tasks.length && batch.length < batchSize) {
        const t = tasks[next++];
        if (plans[t.plan].state === "failed") continue;      // skip runs of a plan that already failed
        batch.push(t);
      }
      return batch;
    };
    const failPlan = (p, msg) => {
      if (p.state === "failed") return;
      p.state = "failed"; p.error = msg; p.finished = new Date().toISOString();
      console.error(`[${p.project.key}/${p.name}] failed: ${msg.split("\n")[0]}`);
      status.write(true);
    };
    const feed = (w) => {
      const batch = take();
      if (!batch.length) { w.busy = null; if (!workers.some((x) => x.busy)) { workers.forEach((x) => x.terminate()); resolve(); } return; }
      for (const t of batch) { const p = plans[t.plan]; if (p.state === "waiting") { p.state = "running"; p.started = new Date().toISOString(); status.write(true); } }
      w.busy = batch; outstanding++;
      w.postMessage(batch.map(({ id, module, resultKey, settings }) => ({ id, module, resultKey, settings })));
    };
    const spawn = () => {
      const w = new Worker(__filename);
      w.busy = null;
      w.on("message", (out) => {
        outstanding--;
        for (const r of out) {
          const t = tasks[r.id], p = plans[t.plan];
          if (p.state === "failed") continue;
          if (r.error) { failPlan(p, `run ${t.run + 1} of ${p.total} (${JSON.stringify(p.combos[t.run])}): ${r.error}`); continue; }
          p.results[t.run] = r.result; p.done++;
          if (p.done === p.total) { try { onPlanDone(p); } catch (e) { failPlan(p, "could not write output: " + e.message); } status.write(true); }
        }
        status.write(false);
        feed(w);
      });
      w.on("error", (e) => {
        // A worker crashed outside runOne (for example out of memory). Fail the plans it held and replace it.
        for (const t of w.busy || []) failPlan(plans[t.plan], "worker crashed: " + e.message);
        workers.splice(workers.indexOf(w), 1);
        const nw = spawn(); feed(nw);
      });
      workers.push(w);
      return w;
    };
    for (let i = 0; i < nWorkers; i++) spawn();
    [...workers].forEach(feed);
  });
}

function finishPlan(p, opts, log) {
  const rows = p.combos.map((c, i) => ({ ...c, ...p.results[i] }));
  const out = path.join(p.project.dir, p.plan.output);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const csv = toCsv(rows);
  fs.writeFileSync(out, csv);
  const code = {};
  for (const f of p.project.fingerprint || [p.project.module]) code[posix(f)] = sha256(fs.readFileSync(path.join(p.project.dir, f)));
  const manifestFile = out.replace(/\.csv$/, ".manifest.json");
  fs.writeFileSync(manifestFile, JSON.stringify({ plan: p.plan, runs: rows.length, code }, null, 2) + "\n");
  p.state = "done"; p.finished = new Date().toISOString();
  p.output = posix(path.relative(ROOT, out)); p.manifest = posix(path.relative(ROOT, manifestFile));
  log(`[${p.project.key}/${p.name}] ${rows.length} runs written to ${p.output}`);
  if (opts.useGraph) addResultToGraph(p, opts.graph, { csvSha: sha256(csv), code }, log);
}

function addResultToGraph(p, graphFile, { csvSha, code }, log) {
  const G = require("./graph/lib.js");
  const root = G.rootOf(graphFile);
  const rel = (f) => posix(path.relative(root, f));
  const planRel = rel(p.file), outRel = rel(path.join(p.project.dir, p.plan.output));
  if (planRel.startsWith("..") || outRel.startsWith("..")) { log(`[${p.project.key}/${p.name}] plan file is outside the lab, so the graph was not changed`); return; }
  const graph = G.load(graphFile), key = p.project.key;
  const projectId = "project:" + key, planId = `plan:${key}:${p.name}`, resultId = `result:${key}:${p.name}`;
  if (!graph.nodes.some((n) => n.id === projectId))
    G.addNode(graph, { id: projectId, type: "project", title: p.project.name, summary: p.project.description || "(no description in lab.json)", status: "prototype", project: key, lead: p.project.lead, paths: [rel(path.join(p.project.dir, "lab.json"))] });
  if (!graph.nodes.some((n) => n.id === planId)) {
    G.addNode(graph, { id: planId, type: "experiment_plan", title: `${key} ${p.name} plan`, summary: p.plan.purpose || "(no purpose written)", status: "active", project: key, paths: [planRel] });
    G.addEdge(graph, { from: planId, type: "part_of", to: projectId });
  }
  const codeFingerprint = sha256(JSON.stringify(code));
  G.addNode(graph, {
    id: resultId, type: "result", title: `Result: ${key}/${p.name} (${p.total} runs)`,
    summary: `${p.total} runs of ${planRel}. ${p.plan.purpose ? p.plan.purpose.replace(/\s+/g, " ") : ""}`.trim(),
    status: "not_validated", project: key, runs: p.total, manifest: outRel.replace(/\.csv$/, ".manifest.json"),
    code_fingerprint: codeFingerprint, code_files: code, csv_sha256: csvSha, finished: p.finished,
    paths: [outRel, outRel.replace(/\.csv$/, ".manifest.json")],
  }, { update: true });
  G.addEdge(graph, { from: resultId, type: "produced_by", to: planId });
  G.addEdge(graph, { from: resultId, type: "part_of", to: projectId });
  const problems = G.check(graph, root);
  if (problems.length) { console.error(`[${key}/${p.name}] graph not updated, it has problems:\n  ` + problems.join("\n  ")); return; }
  G.save(graph, graphFile);
  G.render(graph, graphFile);
  log(`[${key}/${p.name}] graph: ${resultId} (code fingerprint ${codeFingerprint.slice(0, 12)})`);
}

class StatusWriter {
  constructor(file, plans, workers) { this.file = file; this.plans = plans; this.workers = workers; this.last = 0; this.started = new Date().toISOString(); }
  write(force) {
    const now = Date.now();
    if (!force && now - this.last < 500) return;
    this.last = now;
    const data = {
      updated: new Date().toISOString(), started: this.started, workers: this.workers, pid: process.pid,
      plans: this.plans.map((p) => ({
        project: p.project ? p.project.key : null, plan: p.name || p.ref, file: p.file ? posix(path.relative(ROOT, p.file)) : null,
        state: p.state, done: p.done, total: p.total, started: p.started, finished: p.finished,
        output: p.output || (p.plan && p.project ? posix(path.relative(ROOT, path.join(p.project.dir, p.plan.output || ""))) : null), error: p.error,
      })),
    };
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const text = JSON.stringify(data, null, 2) + "\n";
      const tmp = this.file + ".tmp"; fs.writeFileSync(tmp, text); fs.renameSync(tmp, this.file);
      const js = this.file.replace(/\.json$/, ".js"), tmpjs = js + ".tmp";
      fs.writeFileSync(tmpjs, "window.LAB_STATUS = " + text.trim() + ";\n"); fs.renameSync(tmpjs, js);
    } catch (e) { /* status is a convenience; never stop a run over it */ }
  }
}

module.exports = { combinations, toCsv, resolvePlan, readProject };
if (require.main === module) main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(e); process.exitCode = 1; });
