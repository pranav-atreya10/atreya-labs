/*
 * The shared lab graph: load, check, change and render lab/graph/graph.json.
 * No npm dependencies. Used by graph.js (the command line), add-questions.js and lab/run.js.
 * graph.json is the source of truth. GRAPH.md and graph-data.js are generated from it by render().
 */
const fs = require("fs"), path = require("path");

const DEFAULT_FILE = path.join(__dirname, "graph.json");

const NODE_TYPES = {
  project: "A research project: one folder in projects/",
  research_question: "A question the lab wants to answer",
  hypothesis: "A written guess, made before the main runs, that a plan tests",
  dataset: "Real data from outside (or invented data, clearly marked)",
  assumption: "Something the model takes as true without data",
  model_component: "A part of a model's code",
  experiment_plan: "A plan file in a project's plans folder",
  result: "The output of a finished plan (CSV + manifest)",
  validation_event: "A test of a model against one real event",
  person: "A human on the team",
  agent: "An AI tool or agent that works on the lab",
  decision: "A choice that was made, and why",
};

const EDGE_TYPES = {
  part_of: "belongs to (usually a project)",
  uses_data: "uses this dataset",
  assumes: "relies on this assumption",
  tests: "checks this hypothesis or claim",
  answers: "is (or proposes) an answer to this question",
  depends_on: "needs this to work",
  produced_by: "was made by this plan, component or agent",
  validated_by: "is checked by this validation event",
  contradicts: "disagrees with",
  extends: "builds on",
  led_by: "is run by this person or agent",
  decided_by: "was decided by this person or agent",
  about: "is about",
};

const STATUSES = [
  "open", "proposed", "planned", "draft", "active", "prototype", "not_validated", "validated",
  "assumed", "done", "failed", "accepted", "rejected", "toy", "retired",
];

const REQUIRED = ["id", "type", "title", "summary", "status", "paths", "last_updated"];

/** The repo root for a graph file at <root>/lab/graph/graph.json. */
function rootOf(file) { return path.resolve(path.dirname(file), "..", ".."); }

function today() {
  const d = new Date(), pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function load(file = DEFAULT_FILE) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** Write atomically (temp file + rename) so a reader never sees half a file. */
function writeAtomic(file, text) {
  const tmp = file + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
}

function save(graph, file = DEFAULT_FILE) {
  graph.nodes.sort((a, b) => (a.type === b.type ? a.id.localeCompare(b.id) : typeKey(a.type) - typeKey(b.type)));
  graph.edges.sort((a, b) => a.from.localeCompare(b.from) || a.type.localeCompare(b.type) || a.to.localeCompare(b.to));
  writeAtomic(file, JSON.stringify(graph, null, 2) + "\n");
}
const typeKey = (t) => { const i = Object.keys(NODE_TYPES).indexOf(t); return i < 0 ? 99 : i; };

/** Returns a list of problems. Empty list = the graph is fine. */
function check(graph, root) {
  const problems = [], seen = new Map();
  if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) return ["graph must have \"nodes\" and \"edges\" arrays"];
  graph.nodes.forEach((n, i) => {
    const where = `node ${n && n.id ? n.id : "#" + i}`;
    for (const k of REQUIRED) if (n[k] === undefined || n[k] === null || n[k] === "") problems.push(`${where}: missing "${k}"`);
    if (n.id) { if (seen.has(n.id)) problems.push(`duplicate id: ${n.id}`); seen.set(n.id, n); }
    if (n.type && !NODE_TYPES[n.type]) problems.push(`${where}: unknown type "${n.type}"`);
    if (n.status && !STATUSES.includes(n.status)) problems.push(`${where}: unknown status "${n.status}" (allowed: ${STATUSES.join(", ")})`);
    if (n.last_updated && !/^\d{4}-\d{2}-\d{2}$/.test(n.last_updated)) problems.push(`${where}: last_updated must look like 2026-12-19`);
    if (typeof n.summary === "string" && /\n/.test(n.summary)) problems.push(`${where}: summary must be one line`);
    if (n.paths !== undefined && !Array.isArray(n.paths)) problems.push(`${where}: paths must be a list`);
    if (Array.isArray(n.paths)) {
      if (!n.paths.length) problems.push(`${where}: needs at least one file path`);
      for (const p of n.paths) {
        if (typeof p !== "string" || path.isAbsolute(p) || p.split(/[\\/]/).includes("..")) problems.push(`${where}: path must be relative to the repo: ${p}`);
        else if (root && !fs.existsSync(path.join(root, p))) problems.push(`${where}: file not found: ${p}`);
      }
    }
    if (n.project && n.type !== "project" && !graph.nodes.some((m) => m.id === "project:" + n.project)) problems.push(`${where}: project "${n.project}" has no project:${n.project} node`);
  });
  const edgeKeys = new Set();
  graph.edges.forEach((e, i) => {
    const where = `edge #${i} (${e.from} -${e.type}-> ${e.to})`;
    if (!e.from || !e.to || !e.type) problems.push(`${where}: needs from, to and type`);
    if (e.type && !EDGE_TYPES[e.type]) problems.push(`${where}: unknown edge type "${e.type}"`);
    if (e.from && !seen.has(e.from)) problems.push(`${where}: dangling, no node "${e.from}"`);
    if (e.to && !seen.has(e.to)) problems.push(`${where}: dangling, no node "${e.to}"`);
    if (e.from && e.from === e.to) problems.push(`${where}: links a node to itself`);
    const key = `${e.from}|${e.type}|${e.to}`;
    if (edgeKeys.has(key)) problems.push(`${where}: duplicate edge`);
    edgeKeys.add(key);
  });
  return problems;
}

/** Add a node, or with update=true merge new fields into an existing one. */
function addNode(graph, node, { update = false } = {}) {
  const old = graph.nodes.find((m) => m.id === node.id);
  // Defaults only for a new node; an update changes just the fields it names.
  const n = old ? { ...node } : { status: "open", paths: [], ...node };
  n.last_updated = node.last_updated || today();
  if (old && !update) throw new Error(`node ${n.id} already exists (use update)`);
  if (old) Object.assign(old, n);
  else graph.nodes.push(n);
  return old || n;
}

/** Add an edge unless the same one exists. Returns true if added. */
function addEdge(graph, edge) {
  if (graph.edges.some((e) => e.from === edge.from && e.to === edge.to && e.type === edge.type)) return false;
  graph.edges.push({ from: edge.from, type: edge.type, to: edge.to, ...(edge.note ? { note: edge.note } : {}) });
  return true;
}

function neighbours(graph, id) {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  return {
    node: byId.get(id),
    out: graph.edges.filter((e) => e.from === id).map((e) => ({ ...e, other: byId.get(e.to) })),
    in: graph.edges.filter((e) => e.to === id).map((e) => ({ ...e, other: byId.get(e.from) })),
  };
}

function find(graph, text) {
  const q = text.toLowerCase();
  return graph.nodes.filter((n) => JSON.stringify(n).toLowerCase().includes(q));
}

// ---------- merge ----------

/**
 * Merge two versions of the graph (for example from two git branches or worktrees).
 * Nodes are joined by id: when both sides have a node, the one with the newer last_updated wins
 * (on a tie, "ours" wins and the tie is reported). Edges are joined by from + type + to.
 * With a base (the common ancestor), a node or edge that one side deleted, and the other side did not
 * change, stays deleted. Without a base nothing is ever deleted.
 * Returns { graph, report } where report lists what came from where. It does not save or check.
 */
function merge(ours, theirs, base) {
  const report = { fromTheirs: [], theirsNewer: [], oursNewer: [], ties: [], deleted: [], edgesAdded: 0, edgesDeleted: 0 };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const byId = (g) => new Map(((g && g.nodes) || []).map((n) => [n.id, n]));
  const O = byId(ours), T = byId(theirs), B = base ? byId(base) : null;
  const nodes = [];
  for (const id of new Set([...O.keys(), ...T.keys()])) {
    const o = O.get(id), t = T.get(id), b = B && B.get(id);
    if (o && t) {
      if (same(o, t)) nodes.push(o);
      else if ((t.last_updated || "") > (o.last_updated || "")) { nodes.push(t); report.theirsNewer.push(id); }
      else if ((o.last_updated || "") > (t.last_updated || "")) { nodes.push(o); report.oursNewer.push(id); }
      else if (b && same(b, o)) { nodes.push(t); report.theirsNewer.push(id); }   // only theirs changed it
      else { nodes.push(o); if (!(b && same(b, t))) report.ties.push(id); }
    } else if (o || t) {
      const only = o || t;
      if (b && same(b, only)) { report.deleted.push(id); continue; }          // the other side deleted it
      nodes.push(only);
      if (t) report.fromTheirs.push(id);
    }
  }
  const key = (e) => `${e.from}|${e.type}|${e.to}`;
  const edgeMap = (g) => new Map(((g && g.edges) || []).map((e) => [key(e), e]));
  const EO = edgeMap(ours), ET = edgeMap(theirs), EB = base ? edgeMap(base) : null;
  const gone = new Set(report.deleted), edges = [];
  for (const k of new Set([...EO.keys(), ...ET.keys()])) {
    const o = EO.get(k), t = ET.get(k);
    if (!(o && t) && EB && EB.has(k)) { report.edgesDeleted++; continue; }    // one side deleted it
    const e = o || t;
    if (gone.has(e.from) || gone.has(e.to)) { report.edgesDeleted++; continue; }  // its node was deleted (other dangling edges stay, so check() reports them)
    if (!o) report.edgesAdded++;
    edges.push(o && t && !o.note && t.note ? t : e);
  }
  const graph = { ...(theirs || {}), ...(ours || {}), nodes, edges };
  return { graph, report };
}

// ---------- render ----------

const COLORS = {
  project: "#1f2937", research_question: "#b45309", hypothesis: "#d97706", dataset: "#2563eb",
  assumption: "#dc2626", model_component: "#059669", experiment_plan: "#7c3aed", result: "#0891b2",
  validation_event: "#db2777", person: "#4b5563", agent: "#6b7280", decision: "#65a30d",
};

const cell = (s) => String(s === undefined || s === null ? "" : s).replace(/\|/g, "\\|").replace(/\n/g, " ");
const mermaidText = (s) => String(s).replace(/"/g, "'").replace(/[<>{}\[\]]/g, " ").replace(/#/g, "no.");

function renderMarkdown(graph) {
  const ids = new Map(graph.nodes.map((n, i) => [n.id, "n" + i]));
  const L = [];
  L.push("# Atreya Labs graph");
  L.push("");
  L.push("> **Generated file. Do not edit.** The source of truth is `lab/graph/graph.json`.");
  L.push("> Change it with `node lab/graph/graph.js add-node|add-edge`, then run `node lab/graph/graph.js check` and `node lab/graph/graph.js render`.");
  L.push("> Interactive chart: open `lab/graph/index.html`. Schema: `lab/graph/SCHEMA.md`.");
  L.push("");
  const counts = Object.keys(NODE_TYPES).map((t) => [t, graph.nodes.filter((n) => n.type === t).length]).filter(([, c]) => c);
  L.push(`**${graph.nodes.length} nodes, ${graph.edges.length} edges.** ` + counts.map(([t, c]) => `${t}: ${c}`).join(", ") + ".");
  L.push("");
  L.push("## Projects at a glance");
  L.push("");
  L.push("| Project | Status | Summary | Lead | Nodes |");
  L.push("|---|---|---|---|---|");
  for (const p of graph.nodes.filter((n) => n.type === "project")) {
    const name = p.id.replace(/^project:/, "");
    L.push(`| \`${p.id}\` | ${cell(p.status)} | ${cell(p.summary)} | ${cell(p.lead)} | ${graph.nodes.filter((n) => n.project === name).length} |`);
  }
  L.push("");
  L.push("## Diagram");
  L.push("");
  L.push("```mermaid");
  L.push("graph LR");
  for (const t of Object.keys(NODE_TYPES)) {
    const ns = graph.nodes.filter((n) => n.type === t);
    if (!ns.length) continue;
    for (const n of ns) L.push(`  ${ids.get(n.id)}["${mermaidText(n.title)}"]:::${t}`);
  }
  for (const e of graph.edges) if (ids.has(e.from) && ids.has(e.to)) L.push(`  ${ids.get(e.from)} -->|${e.type}| ${ids.get(e.to)}`);
  for (const [t, c] of Object.entries(COLORS)) L.push(`  classDef ${t} fill:${c},color:#fff,stroke:#111`);
  L.push("```");
  L.push("");
  L.push("## Nodes by type");
  for (const t of Object.keys(NODE_TYPES)) {
    const ns = graph.nodes.filter((n) => n.type === t);
    L.push("");
    L.push(`### ${t} (${ns.length})`);
    L.push("");
    L.push(`_${NODE_TYPES[t]}._`);
    L.push("");
    if (!ns.length) {
      L.push(t === "research_question" ? "None yet. Add them with `node lab/graph/add-questions.js <file.json>` (see SCHEMA.md)." : "None yet.");
      continue;
    }
    L.push("| id | Title | Status | Project | Summary | Files | Links |");
    L.push("|---|---|---|---|---|---|---|");
    for (const n of ns) {
      const links = graph.edges.filter((e) => e.from === n.id).map((e) => `${e.type} \`${e.to}\``)
        .concat(graph.edges.filter((e) => e.to === n.id).map((e) => `\`${e.from}\` ${e.type} this`));
      L.push(`| \`${n.id}\` | ${cell(n.title)} | ${cell(n.status)} | ${cell(n.project)} | ${cell(n.summary)} | ${n.paths.map((p) => "`" + p + "`").join("<br>")} | ${links.join("<br>")} |`);
    }
  }
  L.push("");
  return L.join("\n");
}

function render(graph, file = DEFAULT_FILE) {
  const dir = path.dirname(file);
  writeAtomic(path.join(dir, "GRAPH.md"), renderMarkdown(graph));
  const data = { generated: new Date().toISOString(), types: NODE_TYPES, edgeTypes: EDGE_TYPES, colors: COLORS, nodes: graph.nodes, edges: graph.edges };
  writeAtomic(path.join(dir, "graph-data.js"), "// Generated from graph.json by `node lab/graph/graph.js render`. Do not edit.\nwindow.LAB_GRAPH = " + JSON.stringify(data, null, 1) + ";\n");
}

module.exports = { DEFAULT_FILE, NODE_TYPES, EDGE_TYPES, STATUSES, COLORS, rootOf, today, load, save, check, addNode, addEdge, neighbours, find, merge, render, renderMarkdown, writeAtomic };
