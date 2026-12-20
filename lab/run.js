#!/usr/bin/env node
/*
 * ATREYA LABS SHARED RUNNER. Node.js only, no npm dependencies.
 *
 *   node lab/run.js                      run every plan listed in lab/queue.json
 *   node lab/run.js <plan> <plan> ...    run these plans
 *   node lab/run.js --questions          run every runnable plan in every research-question folder, all at once
 *   node lab/run.js --questions --only 03,07,bloc-split   only these question folders (number, name or folder)
 *   node lab/run.js --questions --list [--json]          only list the question plans and their state
 *
 * A plan is either a file path (projects/agentcountry/experiments/smoke.json)
 * or "<project>/<plan name>" (agentcountry/smoke), found in that project's plans folder from lab.json.
 *
 * QUESTION PLANS live in a research-question folder (research/questions/03-clock-runs-out/smoke.json).
 * They name their project with "project": "agentcountry" and run on lab/adapters/<project>.js if there is one
 * (else on the project's own module). "output" is inside the question folder. "scenario": "scenario.js"
 * (relative to the plan) adds hooks, see lab/adapters/agentcountry.js. --questions runs every *.json in a
 * question folder that has a "project" field, except plan.draft.json. A plan whose "status" starts with
 * "DRAFT" is reported as "draft", and one whose hypothesis gate fails as "locked". Neither stops the others,
 * and with --questions neither makes the exit code 1.
 *
 * Options:
 *   --workers N      worker threads (default: one per CPU core, os.availableParallelism())
 *   --project NAME   project for plan files that are not inside a project folder
 *   --no-graph       do not add result nodes to the lab graph
 *   --graph FILE     use another graph.json (tests use this)
 *   --status FILE    where to write status.json (status.js is written next to it)
 *   --quiet          less output
 *   --questions      run the research-question plans (see above)
 *   --only LIST      with --questions: comma-separated folder numbers or names
 *   --list           with --questions: list, do not run.  --json prints the list as JSON (used by GitHub Actions)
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
 *   6. Adds or updates a "result" node in lab/graph/graph.json for each finished plan. A question plan's result
 *      is linked to its research question: "answers" if the plan has a written hypothesis, "about" for a smoke plan.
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
        let result;
        if (task.adapter) result = mod.runOne(task.settings, task.scenario ? load(task.scenario) : null);
        else {
          result = mod.runOne(task.settings);
          if (task.resultKey) result = result[task.resultKey];
        }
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
const QUESTIONS = path.join(ROOT, "research", "questions");
const inside = (dir, file) => { const r = path.relative(dir, file); return r !== "" && !r.startsWith("..") && !path.isAbsolute(r); };
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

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

/** The research-question folder a plan file is in (the nearest folder with a plan.draft.json), or null. */
function questionDirOf(file) {
  if (!inside(QUESTIONS, file)) return null;
  let dir = path.dirname(file);
  while (inside(QUESTIONS, dir)) {
    if (fs.existsSync(path.join(dir, "plan.draft.json"))) return dir;
    dir = path.dirname(dir);
  }
  return path.dirname(file);
}

/** Turn "agentcountry/smoke" or a file path into { file, projectDir, questionDir }. */
function resolvePlan(ref, opts) {
  const asFile = path.resolve(ref);
  if (/\.json$/.test(ref) && fs.existsSync(asFile)) {
    const questionDir = questionDirOf(asFile);
    if (questionDir) {
      let plan = {};
      try { plan = readJson(asFile); } catch (e) { /* reported when the plan is read */ }
      const name = plan.project || opts.project;
      if (!name) throw new Error(`${posix(path.relative(ROOT, asFile))} is a question plan, so it needs "project": "<name>"`);
      const dir = path.join(ROOT, "projects", name);
      if (!fs.existsSync(path.join(dir, "lab.json"))) throw new Error(`no project "${name}" (no projects/${name}/lab.json)`);
      return { file: asFile, projectDir: dir, questionDir };
    }
    const dir = opts.project ? path.join(ROOT, "projects", opts.project) : projectDirOf(asFile);
    if (!dir) throw new Error(`${ref} is not inside a project folder. Add --project <name>.`);
    return { file: asFile, projectDir: dir, questionDir: null };
  }
  const m = /^([^/\\]+)[/\\]([^/\\]+?)(\.json)?$/.exec(ref);
  if (!m) throw new Error(`cannot find plan "${ref}". Use <project>/<plan> or a path to a .json file.`);
  const dir = path.join(ROOT, "projects", m[1]);
  if (!fs.existsSync(path.join(dir, "lab.json"))) throw new Error(`no project "${m[1]}" (no projects/${m[1]}/lab.json)`);
  const project = readProject(dir), file = path.join(project.plansDir, m[2] + ".json");
  if (!fs.existsSync(file)) throw new Error(`no plan file ${posix(path.relative(ROOT, file))}`);
  return { file, projectDir: dir, questionDir: null };
}

/**
 * Every research-question folder: a folder under research/questions with a plan.draft.json, or with a
 * *.json plan that has a "project" field. Subfolders of a question folder (output/, data/) are not searched.
 * Returns [{ dir, rel, name, plans: [file...], draft: file|null }] in folder order.
 */
function findQuestions(root = QUESTIONS) {
  const found = [];
  const isPlan = (file) => { try { const j = readJson(file); return j && typeof j === "object" && !Array.isArray(j) && typeof j.project === "string"; } catch (e) { return false; } };
  const walk = (dir, depth) => {
    if (!fs.existsSync(dir) || depth > 3) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    const jsons = entries.filter((e) => e.isFile() && /\.json$/.test(e.name)).map((e) => path.join(dir, e.name));
    const draft = jsons.find((f) => path.basename(f) === "plan.draft.json") || null;
    const plans = jsons.filter((f) => f !== draft && isPlan(f));
    if (dir !== root && (draft || plans.length)) {
      found.push({ dir, rel: posix(path.relative(ROOT, dir)), name: path.basename(dir), plans, draft });
      return;
    }
    for (const e of entries) if (e.isDirectory() && !e.name.startsWith(".")) walk(path.join(dir, e.name), depth + 1);
  };
  walk(root, 0);
  return found;
}

/** Keep the question folders that match --only (a number like 03, a name like bloc-split, or a folder path). */
function filterQuestions(questions, only) {
  if (!only) return questions;
  const tokens = only.split(",").map((t) => t.trim().replace(/[\\/]+$/, "")).filter(Boolean);
  const matches = (q, t) => q.name === t || q.name.startsWith(t + "-") || q.name.replace(/^\d+-/, "") === t || q.rel === t || q.rel.endsWith("/" + t);
  const unknown = tokens.filter((t) => !questions.some((q) => matches(q, t)));
  if (unknown.length) throw new Error(`--only: no question folder matches ${unknown.map((t) => `"${t}"`).join(", ")}. Folders: ${questions.map((q) => q.name).join(", ")}`);
  return questions.filter((q) => tokens.some((t) => matches(q, t)));
}

function questionTitle(dir) {
  try { const m = /^#\s+(.+)$/m.exec(fs.readFileSync(path.join(dir, "README.md"), "utf8")); return m ? m[1].trim() : path.basename(dir); } catch (e) { return path.basename(dir); }
}

function parseArgs(argv) {
  const opts = { workers: os.availableParallelism ? os.availableParallelism() : os.cpus().length, graph: path.join(LAB, "graph", "graph.json"), status: path.join(LAB, "status.json"), plans: [], useGraph: true, quiet: false, questions: false, only: null, list: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--workers") opts.workers = Math.max(1, parseInt(argv[++i], 10) || 1);
    else if (a === "--project") opts.project = argv[++i];
    else if (a === "--no-graph") opts.useGraph = false;
    else if (a === "--graph") opts.graph = path.resolve(argv[++i]);
    else if (a === "--status") opts.status = path.resolve(argv[++i]);
    else if (a === "--quiet") opts.quiet = true;
    else if (a === "--questions") opts.questions = true;
    else if (a === "--only") { opts.only = argv[++i] || ""; opts.questions = true; }
    else if (a === "--list") opts.list = true;
    else if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else opts.plans.push(a);
  }
  return opts;
}

// ------------------------------------------------------------------ reading one plan
/** Fill in p (state, plan, combos...) from p.ref, or mark it failed / locked / draft. */
function readPlan(p, opts) {
  try {
    const { file, projectDir, questionDir } = resolvePlan(p.ref, opts);
    p.file = file;
    p.project = readProject(projectDir);
    p.name = path.basename(file, ".json");
    p.plan = readJson(file);
    if (questionDir) {
      const rel = posix(path.relative(ROOT, questionDir));
      p.kind = "question";
      p.question = { dir: questionDir, rel, name: path.basename(questionDir), title: questionTitle(questionDir), node: p.plan.question_node || null };
    }
    if (typeof p.plan.status === "string" && /^DRAFT/i.test(p.plan.status.trim())) {
      p.state = "draft"; p.error = "draft, not runnable: " + p.plan.status; return p;
    }
    const where = posix(path.relative(p.question ? ROOT : p.project.dir, file));
    const gate = (msg) => { if (p.question) { p.state = "locked"; p.error = "locked: " + msg; return true; } throw new Error(msg); };
    const writeFirst = "Write your hypothesis in " + where + " first. That way nobody can say it was chosen after seeing the results.";
    if (!p.plan.grid || typeof p.plan.grid !== "object") throw new Error('plan needs a "grid"');
    if (!p.plan.output || !/\.csv$/.test(p.plan.output)) throw new Error('plan needs an "output" path ending in .csv');
    // Where the CSV goes
    if (p.question) {
      const fromRoot = path.resolve(ROOT, p.plan.output), fromFolder = path.resolve(p.question.dir, p.plan.output);
      p.outFile = inside(p.question.dir, fromRoot) ? fromRoot : fromFolder;
      if (!inside(p.question.dir, p.outFile)) throw new Error(`"output" must be inside the question folder ${p.question.rel}`);
    } else p.outFile = path.join(p.project.dir, p.plan.output);
    // Which code runs it
    const adapter = path.join(LAB, "adapters", p.project.key + ".js");
    p.adapter = !!(p.question && fs.existsSync(adapter));
    p.modulePath = p.adapter ? adapter : p.project.modulePath;
    let combine = combinations, mod;
    try { mod = require(p.modulePath); if (typeof mod.combinations === "function") combine = mod.combinations; if (typeof mod.runOne !== "function") throw new Error("module does not export runOne"); }
    catch (e) { throw new Error(`cannot load ${posix(path.relative(ROOT, p.modulePath))}: ${e.message}`); }
    // Fingerprints: project plans keep agentcountry's format (paths relative to the project).
    p.code = {};
    if (!p.question) for (const f of p.project.fingerprint || [p.project.module]) p.code[posix(f)] = path.join(p.project.dir, f);
    else {
      const files = p.adapter && mod.FILES ? mod.FILES : ["lab/run.js", ...(p.project.fingerprint || [p.project.module]).map((f) => posix(path.relative(ROOT, path.join(p.project.dir, f))))];
      for (const f of files) p.code[f] = path.join(ROOT, f);
    }
    if (p.plan.scenario !== undefined) {
      if (p.question === undefined || !p.adapter) throw new Error(`"scenario" needs a question plan and lab/adapters/${p.project.key}.js`);
      if (typeof p.plan.scenario !== "string" || !/\.js$/.test(p.plan.scenario)) throw new Error('"scenario" must be a path to a .js file, relative to the plan');
      p.scenario = path.resolve(path.dirname(file), p.plan.scenario);
      if (!inside(p.question.dir, p.scenario)) throw new Error(`"scenario" must be inside the question folder ${p.question.rel}`);
      if (!fs.existsSync(p.scenario)) throw new Error(`no scenario file ${posix(path.relative(ROOT, p.scenario))}`);
      let scen;
      try { scen = require(p.scenario); } catch (e) { throw new Error(`cannot load scenario ${posix(path.relative(ROOT, p.scenario))}: ${e.message}`); }
      const problems = mod.checkScenario ? mod.checkScenario(scen) : [];
      if (problems.length) throw new Error(`scenario ${posix(path.relative(ROOT, p.scenario))}: ${problems.join("; ")}`);
      // Fingerprint the scenario, the files it declares and every file it require()d from the question folder.
      const extra = [p.scenario, ...(scen.files || []).map((f) => path.resolve(path.dirname(p.scenario), f))];
      for (const f of Object.keys(require.cache)) if (inside(p.question.dir, f)) extra.push(f);
      for (const f of extra.sort()) {
        if (!inside(p.question.dir, f) || !fs.existsSync(f)) throw new Error(`scenario file ${posix(path.relative(ROOT, f))} is missing or outside the question folder`);
        p.code[posix(path.relative(ROOT, f))] = f;
      }
    }
    // A module with its own plan rules (agentcountry version 4: planProblems, runsOf) checks and expands the plan
    // itself, exactly as its own runner does. The lab only adds the question-folder rules above.
    p.checked = typeof mod.planProblems === "function" && typeof mod.runsOf === "function";
    if (p.checked) {
      const scen = p.scenario ? require(p.scenario) : null;
      const bad = p.plan.needs_hypothesis !== undefined ? ["this is a version 3 plan. It is kept for the record and must not be run"] : mod.planProblems(p.plan, scen);
      if (bad.length) throw new Error("This plan has problems, so nothing was run:\n  " + bad.join("\n  "));
      if (p.plan.software_check !== true) {
        if (!(p.plan.hypothesis || "").trim() && gate(writeFirst)) return p;
        if (p.plan.approved !== true && gate('This plan is not approved yet. When you accept the revised model, set "approved": true in ' + where + ".")) return p;
      }
      p.combos = mod.runsOf(p.plan);
      p.moduleManifest = typeof mod.manifest === "function" ? mod.manifest : null;
    } else {
      // Modules without their own plan rules (the template): the lab's version 3 hypothesis gate.
      if (p.plan.needs_hypothesis && !(p.plan.hypothesis || "").trim() && gate(writeFirst)) return p;
      p.combos = combine(p.plan.grid);
    }
    if (!p.combos.length) throw new Error("the grid makes no runs (is one list empty?)");
    p.total = p.combos.length;
    p.results = new Array(p.total);
  } catch (e) {
    p.state = "failed"; p.error = e.message; p.finished = new Date().toISOString();
  }
  return p;
}

const newPlan = (ref) => ({ ref, kind: "project", state: "waiting", done: 0, total: 0, error: null, started: null, finished: null });
const label = (p) => (p.question ? `${p.question.name}/${p.name}` : `${p.project ? p.project.key : "?"}/${p.name || p.ref}`);

// ------------------------------------------------------------------ main side
async function main(argv) {
  const opts = parseArgs(argv);
  if (opts.help) { console.log(fs.readFileSync(__filename, "utf8").split("*/")[0].replace(/^#!.*\n\/\*\n?/, "").replace(/^ \* ?/gm, "")); return 0; }
  const log = (...a) => { if (!opts.quiet) console.log(...a); };
  let refs = opts.plans, questions = null;
  if (opts.questions) {
    try { questions = filterQuestions(findQuestions(), opts.only); } catch (e) { console.error(e.message); return 1; }
    refs = [...refs];
    for (const q of questions) {
      for (const f of q.plans) refs.push(f);
      if (q.draft) refs.push(q.draft);     // never run, only shown (on the dashboard and in --list) as "draft"
    }
  } else if (!refs.length) {
    const queue = JSON.parse(fs.readFileSync(path.join(LAB, "queue.json"), "utf8"));
    refs = queue.plans || [];
    process.chdir(ROOT);                       // queue paths are relative to the lab root
  }

  // 1 and 2. read and expand plans
  const plans = refs.map((ref) => {
    const p = newPlan(ref);
    if (opts.questions && path.basename(ref) === "plan.draft.json") {
      // --questions never runs plan.draft.json, whatever is in it. Copy it to main.json when it is ready.
      readPlan(p, { ...opts });
      if (p.state !== "draft") { p.state = "draft"; p.error = "draft, not runnable: plan.draft.json is never run by --questions. Copy it to main.json when it is ready."; }
      p.total = 0; p.finished = null;
      return p;
    }
    return readPlan(p, opts);
  });

  if (opts.list) {
    const rows = (questions || []).map((q) => ({
      name: q.name, folder: q.rel, title: questionTitle(q.dir),
      plans: plans.filter((p) => p.question && p.question.dir === q.dir).map((p) => ({ plan: p.name, file: posix(path.relative(ROOT, p.file)), state: p.state === "waiting" ? "runnable" : p.state, runs: p.total, error: p.error })),
    }));
    rows.forEach((r) => { r.runnable = r.plans.filter((x) => x.state === "runnable").length; });
    if (opts.json) console.log(JSON.stringify(rows));
    else for (const r of rows) console.log(`${r.folder.padEnd(58)} ${r.plans.map((x) => `${x.plan}: ${x.state}${x.runs ? ` (${x.runs} runs)` : ""}`).join(", ")}`);
    return 0;
  }

  const status = new StatusWriter(opts.status, plans, opts.workers);
  for (const p of plans) {
    if (p.state === "failed") console.error(`[${label(p)}] refused: ${p.error}`);
    else if (p.state === "locked") log(`[${label(p)}] ${p.error}`);
    else if (p.state === "draft") log(`[${label(p)}] draft, not runnable`);
  }

  // 3. one task list, plans interleaved so every plan makes progress at once
  const tasks = [];
  const live = plans.filter((p) => p.state === "waiting");
  const longest = Math.max(0, ...live.map((p) => p.total));
  for (let i = 0; i < longest; i++)
    for (const [pi, p] of plans.entries()) if (p.state === "waiting" && i < p.total)
      { const { varied, ...c } = p.combos[i]; tasks.push({ id: tasks.length, plan: pi, run: i, module: p.modulePath, adapter: p.adapter, scenario: p.scenario || null, resultKey: p.adapter ? null : p.project.result_key || null, settings: { ...p.plan.fixed, ...c } }); }

  const t0 = Date.now();
  if (tasks.length) await runTasks(tasks, plans, Math.min(opts.workers, tasks.length), status, (p) => finishPlan(p, opts, log));
  status.write(true);

  const count = (st) => plans.filter((p) => p.state === st).length;
  const failed = count("failed"), held = count("locked") + count("draft");
  const bad = failed + (opts.questions ? 0 : held);
  const extra = held ? ` ${count("locked")} locked (no hypothesis yet), ${count("draft")} draft (not runnable yet).` : "";
  log(`${count("done")} of ${plans.length} plan(s) done in ${((Date.now() - t0) / 1000).toFixed(1)} s with ${Math.min(opts.workers, Math.max(1, tasks.length))} worker(s).${failed ? ` ${failed} failed.` : ""}${extra}`);
  return bad ? 1 : 0;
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
      console.error(`[${label(p)}] failed: ${msg.split("\n")[0]}`);
      status.write(true);
    };
    const feed = (w) => {
      const batch = take();
      if (!batch.length) { w.busy = null; if (!workers.some((x) => x.busy)) { workers.forEach((x) => x.terminate()); resolve(); } return; }
      for (const t of batch) { const p = plans[t.plan]; if (p.state === "waiting") { p.state = "running"; p.started = new Date().toISOString(); status.write(true); } }
      w.busy = batch; outstanding++;
      w.postMessage(batch.map(({ id, module, adapter, scenario, resultKey, settings }) => ({ id, module, adapter, scenario, resultKey, settings })));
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
  const out = p.outFile;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const csv = toCsv(rows);
  fs.writeFileSync(out, csv);
  const code = {};
  for (const [name, file] of Object.entries(p.code)) code[name] = sha256(fs.readFileSync(file));
  const manifestFile = out.replace(/\.csv$/, ".manifest.json");
  let manifest = { plan: p.plan, runs: rows.length, code };
  if (p.moduleManifest && !p.question) manifest = p.moduleManifest(p.plan, out, rows.length);   // exactly the project's own manifest
  else if (p.moduleManifest) manifest = { ...p.moduleManifest(p.plan, out, rows.length, p.scenario ? require(p.scenario) : null), plan: p.plan, code };
  if (p.question) Object.assign(manifest, { question: p.question.rel, question_node: p.question.node, project: p.project.key, scenario: p.scenario ? posix(path.relative(ROOT, p.scenario)) : null });
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
  p.state = "done"; p.finished = new Date().toISOString();
  p.output = posix(path.relative(ROOT, out)); p.manifest = posix(path.relative(ROOT, manifestFile));
  log(`[${label(p)}] ${rows.length} runs written to ${p.output}`);
  if (opts.useGraph) addResultToGraph(p, opts.graph, { csvSha: sha256(csv), code }, log);
}

function addResultToGraph(p, graphFile, { csvSha, code }, log) {
  const G = require("./graph/lib.js");
  const root = G.rootOf(graphFile);
  const rel = (f) => posix(path.relative(root, f));
  const planRel = rel(p.file), outRel = rel(p.outFile);
  if (planRel.startsWith("..") || outRel.startsWith("..")) { log(`[${label(p)}] plan file is outside the lab, so the graph was not changed`); return; }
  const graph = G.load(graphFile), key = p.project.key;
  const short = p.question ? `${p.question.name}.${p.name}` : p.name;
  const projectId = "project:" + key, planId = `plan:${key}:${short}`, resultId = `result:${key}:${short}`;
  if (!graph.nodes.some((n) => n.id === projectId))
    G.addNode(graph, { id: projectId, type: "project", title: p.project.name, summary: p.project.description || "(no description in lab.json)", status: "prototype", project: key, lead: p.project.lead, paths: [rel(path.join(p.project.dir, "lab.json"))] });
  // The research question this plan belongs to: the plan's question_node, or the node whose folder is this one.
  let rq = null;
  if (p.question) {
    rq = graph.nodes.find((n) => n.id === p.question.node) || graph.nodes.find((n) => n.type === "research_question" && n.folder === p.question.rel) || null;
    if (!rq) log(`[${label(p)}] no research_question node for ${p.question.rel}, so the result is not linked to a question`);
  }
  const hasHypothesis = !!(p.plan.hypothesis || "").trim();
  if (!graph.nodes.some((n) => n.id === planId)) {
    G.addNode(graph, { id: planId, type: "experiment_plan", title: p.question ? `${p.question.name} ${p.name} plan` : `${key} ${p.name} plan`, summary: (p.plan.purpose || "(no purpose written)").replace(/\s+/g, " "), status: "active", project: key, needs_hypothesis: !!p.plan.needs_hypothesis, paths: [planRel] });
    G.addEdge(graph, { from: planId, type: "part_of", to: projectId });
  }
  if (rq) G.addEdge(graph, { from: planId, type: "about", to: rq.id });
  const codeFingerprint = sha256(JSON.stringify(code));
  G.addNode(graph, {
    id: resultId, type: "result", title: p.question ? `Result: ${p.question.name}/${p.name} (${p.total} runs)` : `Result: ${key}/${p.name} (${p.total} runs)`,
    summary: `${p.total} runs of ${planRel}. ${p.plan.purpose ? p.plan.purpose.replace(/\s+/g, " ") : ""}`.trim(),
    status: "not_validated", project: key, runs: p.total, manifest: outRel.replace(/\.csv$/, ".manifest.json"),
    code_fingerprint: codeFingerprint, code_files: code, csv_sha256: csvSha, finished: p.finished,
    paths: [outRel, outRel.replace(/\.csv$/, ".manifest.json")],
  }, { update: true });
  G.addEdge(graph, { from: resultId, type: "produced_by", to: planId });
  G.addEdge(graph, { from: resultId, type: "part_of", to: projectId });
  if (rq) {
    // SCHEMA.md: "answers" = is, or proposes, an answer to. Only a plan with a written hypothesis proposes one.
    // A smoke plan only checks that the software runs, so it is linked "about" the question instead.
    graph.edges = graph.edges.filter((e) => !(e.from === resultId && e.to === rq.id && (e.type === "answers" || e.type === "about")));
    if (hasHypothesis) G.addEdge(graph, { from: resultId, type: "answers", to: rq.id, note: "prototype result, not validated" });
    else G.addEdge(graph, { from: resultId, type: "about", to: rq.id, note: "software check only, not an answer" });
  }
  const problems = G.check(graph, root);
  if (problems.length) { console.error(`[${label(p)}] graph not updated, it has problems:\n  ` + problems.join("\n  ")); return; }
  G.save(graph, graphFile);
  G.render(graph, graphFile);
  log(`[${label(p)}] graph: ${resultId} (code fingerprint ${codeFingerprint.slice(0, 12)})`);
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
        kind: p.kind, project: p.project ? p.project.key : null, plan: p.name || p.ref, file: p.file ? posix(path.relative(ROOT, p.file)) : null,
        question: p.question ? p.question.name : null, question_folder: p.question ? p.question.rel : null, question_title: p.question ? p.question.title : null, question_node: p.question ? p.question.node : null,
        state: p.state, done: p.done, total: p.total, started: p.started, finished: p.finished,
        output: p.output || (p.outFile ? posix(path.relative(ROOT, p.outFile)) : null), error: p.error,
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

module.exports = { combinations, toCsv, resolvePlan, readProject, findQuestions, filterQuestions };
if (require.main === module) main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(e); process.exitCode = 1; });
