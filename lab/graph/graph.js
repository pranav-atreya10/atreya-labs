#!/usr/bin/env node
/*
 * The shared lab graph, from the command line. No npm dependencies.
 *
 *   node lab/graph/graph.js show <id>                 a node and everything linked to it
 *   node lab/graph/graph.js find <text>               nodes whose fields contain the text
 *   node lab/graph/graph.js list [type]               every node id (of one type)
 *   node lab/graph/graph.js add-node '<json>'         add a node   (add --update to change one)
 *   node lab/graph/graph.js add-edge <from> <type> <to> [note]
 *   node lab/graph/graph.js check                     schema, duplicate ids, dangling edges, missing files
 *   node lab/graph/graph.js render                    rebuild GRAPH.md and graph-data.js from graph.json
 *   node lab/graph/graph.js merge <theirs.json> [--base <base.json>]
 *                                                     join another copy of the graph into this one (by id;
 *                                                     newest last_updated wins), check it, save it, render it
 *   node lab/graph/graph.js merge-driver <base> <ours> <theirs>
 *                                                     the same, as a git merge driver (see .gitattributes)
 *
 * Options: --graph <file> uses another graph.json (the repo root is two folders above it).
 * add-node and add-edge run check before saving and refuse to save a broken graph.
 */
const path = require("path");
const G = require("./lib.js");

function main(argv) {
  const args = [...argv];
  let file = G.DEFAULT_FILE, update = false;
  const gi = args.indexOf("--graph");
  if (gi >= 0) { file = path.resolve(args[gi + 1]); args.splice(gi, 2); }
  const ui = args.indexOf("--update");
  if (ui >= 0) { update = true; args.splice(ui, 1); }
  const [cmd, ...rest] = args, root = G.rootOf(file);
  if (cmd === "merge-driver") return mergeDriver(rest);
  const graph = G.load(file);
  const line = (n) => `${n.id.padEnd(44)} ${n.type.padEnd(18)} ${n.status.padEnd(13)} ${n.title}`;

  switch (cmd) {
    case "show": {
      const { node, out, in: inn } = G.neighbours(graph, rest[0]);
      if (!node) return fail(`no node "${rest[0]}". Try: node lab/graph/graph.js find <text>`);
      console.log(JSON.stringify(node, null, 2));
      console.log("\nLinks out:");
      out.forEach((e) => console.log(`  -${e.type}-> ${e.to}  (${e.other ? e.other.title : "MISSING"})${e.note ? "  note: " + e.note : ""}`));
      console.log("Links in:");
      inn.forEach((e) => console.log(`  <-${e.type}- ${e.from}  (${e.other ? e.other.title : "MISSING"})${e.note ? "  note: " + e.note : ""}`));
      return 0;
    }
    case "find": {
      const hits = G.find(graph, rest.join(" "));
      hits.forEach((n) => console.log(line(n)));
      console.log(`${hits.length} found`);
      return 0;
    }
    case "list": {
      graph.nodes.filter((n) => !rest[0] || n.type === rest[0]).forEach((n) => console.log(line(n)));
      return 0;
    }
    case "add-node": {
      let node;
      try { node = JSON.parse(rest.join(" ")); } catch (e) { return fail("add-node needs one JSON object, in single quotes: " + e.message); }
      try { G.addNode(graph, node, { update }); } catch (e) { return fail(e.message); }
      return saveChecked(graph, file, root, `${update ? "updated" : "added"} ${node.id}`);
    }
    case "add-edge": {
      const [from, type, to, ...note] = rest;
      if (!G.addEdge(graph, { from, type, to, note: note.join(" ") })) console.log("edge already there");
      return saveChecked(graph, file, root, `added ${from} -${type}-> ${to}`);
    }
    case "check": {
      const problems = G.check(graph, root);
      if (problems.length) { problems.forEach((p) => console.error("PROBLEM: " + p)); console.error(`${problems.length} problem(s)`); return 1; }
      console.log(`graph OK: ${graph.nodes.length} nodes, ${graph.edges.length} edges`);
      return 0;
    }
    case "merge": {
      const bi = rest.indexOf("--base");
      let baseFile = null;
      if (bi >= 0) { baseFile = rest[bi + 1]; rest.splice(bi, 2); }
      if (!rest[0]) return fail("merge needs the other graph file: node lab/graph/graph.js merge <theirs.json> [--base <base.json>]");
      let theirs, base = null;
      try { theirs = G.load(path.resolve(rest[0])); if (baseFile) base = G.load(path.resolve(baseFile)); }
      catch (e) { return fail("cannot read the graph to merge: " + e.message); }
      const { graph: merged, report } = G.merge(graph, theirs, base);
      printReport(report);
      const problems = G.check(merged, root);
      if (problems.length) { problems.forEach((p) => console.error("PROBLEM: " + p)); return fail("not saved: the merged graph has problems (fix them, then merge again)"); }
      G.save(merged, file);
      G.render(merged, file);
      console.log(`merged: ${merged.nodes.length} nodes, ${merged.edges.length} edges. Saved, checked and rendered.`);
      return 0;
    }
    case "render": {
      G.render(graph, file);
      console.log(`wrote ${path.relative(process.cwd(), path.join(path.dirname(file), "GRAPH.md"))} and graph-data.js`);
      return 0;
    }
    default:
      console.log(require("fs").readFileSync(__filename, "utf8").split("*/")[0].replace(/^#!.*\n\/\*\n?/, "").replace(/^ \* ?/gm, ""));
      return cmd ? 1 : 0;
  }
}

function saveChecked(graph, file, root, message) {
  const problems = G.check(graph, root);
  if (problems.length) { problems.forEach((p) => console.error("PROBLEM: " + p)); return fail("not saved: fix the problems above"); }
  G.save(graph, file);
  console.log(message + ". Now run: node lab/graph/graph.js render");
  return 0;
}

function printReport(r) {
  const show = (label, ids) => { if (ids.length) console.log(`${label} (${ids.length}): ${ids.join(", ")}`); };
  show("new from theirs", r.fromTheirs);
  show("theirs newer, used theirs", r.theirsNewer);
  show("ours newer, kept ours", r.oursNewer);
  show("SAME DATE, BOTH CHANGED: kept ours, check these by hand", r.ties);
  show("deleted on one side", r.deleted);
  console.log(`edges: ${r.edgesAdded} new from theirs, ${r.edgesDeleted} deleted`);
}

/** git merge driver: %O %A %B. Writes the merged graph into %A. File paths are not checked here,
 *  because during a merge the other branch's files may not be in the folder yet. Run check after the merge. */
function mergeDriver([baseFile, oursFile, theirsFile]) {
  const fs = require("fs");
  if (!baseFile || !oursFile || !theirsFile) return fail("merge-driver needs <base> <ours> <theirs>");
  let ours, theirs, base = null;
  try {
    ours = JSON.parse(fs.readFileSync(oursFile, "utf8"));
    theirs = JSON.parse(fs.readFileSync(theirsFile, "utf8"));
    const text = fs.existsSync(baseFile) ? fs.readFileSync(baseFile, "utf8") : "";
    if (text.trim()) base = JSON.parse(text);
  } catch (e) { return fail("lab graph merge driver: cannot read a version of graph.json: " + e.message); }
  const { graph: merged, report } = G.merge(ours, theirs, base);
  printReport(report);
  const problems = G.check(merged, null);
  if (problems.length) { problems.forEach((p) => console.error("PROBLEM: " + p)); return fail("lab graph merge driver: the merged graph has problems, so git will show a conflict"); }
  G.save(merged, oursFile);
  console.log("lab graph merged. Now run: node lab/graph/graph.js check && node lab/graph/graph.js render");
  return 0;
}

function fail(msg) { console.error(msg); return 1; }

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { main };
