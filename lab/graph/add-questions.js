#!/usr/bin/env node
/*
 * Add (or update) research_question nodes in the shared lab graph from a JSON file.
 *
 *   node lab/graph/add-questions.js <questions.json> [--graph FILE] [--dry-run]
 *   node lab/graph/add-questions.js -                 (read the JSON from stdin)
 *
 * The file is copied to lab/questions/<its name>, and every new node points to that copy,
 * so each question has a file in the repo. Then the graph is checked, saved and rendered.
 * Running it again with the same ids updates those nodes instead of adding duplicates.
 * The exact JSON shape is in lab/graph/SCHEMA.md ("Adding research questions").
 */
const fs = require("fs"), path = require("path");
const G = require("./lib.js");

function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60); }

function main(argv) {
  const args = [...argv];
  let file = G.DEFAULT_FILE, dry = false;
  const gi = args.indexOf("--graph");
  if (gi >= 0) { file = path.resolve(args[gi + 1]); args.splice(gi, 2); }
  const di = args.indexOf("--dry-run");
  if (di >= 0) { dry = true; args.splice(di, 1); }
  const input = args[0];
  if (!input) { console.error("usage: node lab/graph/add-questions.js <questions.json | ->"); return 1; }
  const text = input === "-" ? fs.readFileSync(0, "utf8") : fs.readFileSync(input, "utf8");
  let doc;
  try { doc = JSON.parse(text); } catch (e) { console.error("not valid JSON: " + e.message); return 1; }
  const list = Array.isArray(doc) ? doc : doc.questions;
  if (!Array.isArray(list) || !list.length) { console.error('expected {"questions": [ ... ]} or a list of questions'); return 1; }

  const root = G.rootOf(file), graph = G.load(file);
  const name = input === "-" ? `questions-${G.today()}.json` : path.basename(input);
  const copyRel = "lab/questions/" + name;
  const errors = [];
  let added = 0, updated = 0;
  list.forEach((q, i) => {
    if (!q || !q.title) { errors.push(`question #${i + 1}: needs a "title"`); return; }
    const id = q.id ? (q.id.startsWith("rq:") ? q.id : "rq:" + q.id) : "rq:" + (q.project ? q.project + ":" : "") + slug(q.title);
    const exists = graph.nodes.some((n) => n.id === id);
    const node = {
      id, type: "research_question", title: q.title,
      summary: (q.summary || q.title).replace(/\s+/g, " ").trim(),
      status: q.status || "open",
      paths: q.paths && q.paths.length ? q.paths : [copyRel],
      source: q.source || doc.source || "unknown",
    };
    for (const k of ["project", "topic", "region", "why_it_matters", "data_ideas", "priority", "tags"]) if (q[k] !== undefined) node[k] = q[k];
    G.addNode(graph, node, { update: exists });
    exists ? updated++ : added++;
    if (q.project) G.addEdge(graph, { from: id, type: "part_of", to: "project:" + q.project });
    for (const r of q.related || []) {
      const [type, to] = typeof r === "string" ? ["about", r] : [r.type || "about", r.to];
      G.addEdge(graph, { from: id, type, to, note: r.note });
    }
  });
  if (errors.length) { errors.forEach((e) => console.error(e)); return 1; }

  if (!dry) {
    fs.mkdirSync(path.join(root, "lab", "questions"), { recursive: true });
    fs.writeFileSync(path.join(root, copyRel), JSON.stringify(doc, null, 2) + "\n");
  }
  const problems = G.check(graph, dry ? null : root);
  if (problems.length) {
    problems.forEach((p) => console.error("PROBLEM: " + p));
    console.error("Graph NOT saved.");
    if (!dry) fs.unlinkSync(path.join(root, copyRel));
    return 1;
  }
  if (dry) { console.log(`dry run OK: would add ${added}, update ${updated}`); return 0; }
  G.save(graph, file);
  G.render(graph, file);
  console.log(`added ${added}, updated ${updated} research_question node(s); copy kept at ${copyRel}; GRAPH.md re-rendered`);
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { main };
