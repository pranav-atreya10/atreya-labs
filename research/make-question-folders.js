#!/usr/bin/env node
/*
 * Make one folder per research question in research/questions.json.
 *
 *   node research/make-question-folders.js
 *
 * Top-ten questions go in research/questions/NN-<name>/ (NN = rank).
 * The "also considered" ones go in research/questions/also-considered/<name>/.
 *
 * Each folder gets:
 *   README.md              the question, its ratings and its full write-up from open-questions.md
 *   plan.draft.json        a draft experiment plan. It needs a hypothesis before it can run
 *   validation/README.md   the real event to test against
 *   notes/README.md        a place for reading notes and ideas
 *   docs/ai-use-log.md     what AI did in this folder
 *
 * Safe to run again: it never overwrites a file that already exists, so your edits are kept.
 * It writes each folder's path into questions.json ("folder"), then runs link-questions.js so the
 * lab graph points at the folders.
 */
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const QFILE = path.join(ROOT, "research/questions.json");
const REPORT = fs.readFileSync(path.join(ROOT, "research/open-questions.md"), "utf8").split("\n");

const slug = (name) => name.split(":")[0].replace(/^The\s+/i, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const shortName = (q) => q.name.split(":")[0].trim();

/** The write-up for a top-ten question: its "### N." section of open-questions.md, heading dropped. */
function topSection(q) {
  const start = REPORT.findIndex((l) => l.startsWith("### ") && l.includes(`(${q.id})`));
  if (start < 0) return null;
  let end = start + 1;
  while (end < REPORT.length && !/^#{2,3} /.test(REPORT[end])) end++;
  return REPORT.slice(start + 1, end).join("\n").trim();
}

/** The table row for an also-considered question: [question, why it ranks lower]. */
function alsoRow(q) {
  const row = REPORT.find((l) => l.startsWith("| ") && l.includes(`(${q.id})`));
  if (!row) return null;
  const cells = row.split("|").slice(1, -1).map((c) => c.trim());
  return { question: cells[1], whyLower: cells[2] };
}

function writeIfMissing(file, text) {
  if (fs.existsSync(file)) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text.replace(/\n{3,}/g, "\n\n").trimEnd() + "\n");
  return true;
}

function readme(q, folder) {
  const top = q.tier === "top";
  const body = top ? topSection(q) : null, row = top ? null : alsoRow(q);
  return `# ${q.name}

> **Status: ${q.status}.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: \`rq:${q.id.replace(/^rq-/, "")}\` (look it up with \`node lab/graph/graph.js show rq:${q.id.replace(/^rq-/, "")}\`).

| | |
|---|---|
| Rank | ${top ? q.rank + " of 10" : "Also considered (not in the top ten)"} |
| Area | ${q.area} |
| Fits agentcountry | ${q.architecture_fit} |
| Feasibility | ${q.feasibility} |
| Novelty | ${q.novelty} |
| Test against | ${q.validation_event} |
| Data | ${q.datasets.join("; ")} |

**In one line:** ${q.summary}

**What has to change in agentcountry:** ${q.changes_needed}

${top ? `## Full write-up

From \`research/open-questions.md\`. Links there point to the sources.

${body || "(Section not found in open-questions.md.)"}` : `## Why it ranks lower

${row ? `**Question:** ${row.question}

${row.whyLower}` : "(Row not found in open-questions.md.)"}

See the "Also considered" section of \`research/open-questions.md\`.`}

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in \`research/open-questions.md\`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in \`notes/\`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in \`plan.draft.json\` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through \`node lab/run.js\`
- [ ] Test against the real event in \`validation/\` before claiming any finding
`;
}

function plan(q, folder) {
  return JSON.stringify({
    purpose: q.title,
    status: "DRAFT: not runnable yet. Fill in fixed and grid once agentcountry has the changes this question needs.",
    question_node: "rq:" + q.id.replace(/^rq-/, ""),
    project: "agentcountry",
    needs_hypothesis: true,
    hypothesis: "",
    changes_needed: q.changes_needed,
    fixed: {},
    grid: {},
    output: `${folder}/output/main.csv`,
  }, null, 2);
}

function validation(q) {
  return `# Validation: ${shortName(q)}

**Real event to test against:** ${q.validation_event}

Before running, write down here:

1. What was actually observed (with sources): which countries went short, by how much, and when.
2. Which number from the simulation will be compared with it, and how a match is scored.
3. What result would count as the model **failing** this test.

Write this down before looking at simulation results, the same way the hypothesis is written first.
`;
}

const notes = (q) => `# Notes: ${shortName(q)}

Reading notes, ideas and open problems. Put a source link next to every fact.
`;

const aiLog = (q) => `# AI use log: ${shortName(q)}

| Date | Tool | What AI did | What the student did |
|---|---|---|---|
| ${new Date().toISOString().slice(0, 10)} | Claude (Opus 5.5) | Made this folder from \`research/questions.json\` and \`research/open-questions.md\` with \`research/make-question-folders.js\`. Wrote no hypothesis and ran nothing | Asked for one folder per research question (STUDENT TO FILL IN) |
`;

function main() {
  const questions = JSON.parse(fs.readFileSync(QFILE, "utf8"));
  let made = 0;
  for (const q of questions) {
    const folder = q.tier === "top"
      ? `research/questions/${String(q.rank).padStart(2, "0")}-${slug(q.name)}`
      : `research/questions/also-considered/${slug(q.name)}`;
    const dir = path.join(ROOT, folder);
    const files = {
      "README.md": readme(q, folder),
      "plan.draft.json": plan(q, folder),
      "validation/README.md": validation(q),
      "notes/README.md": notes(q),
      "docs/ai-use-log.md": aiLog(q),
    };
    for (const [name, text] of Object.entries(files)) if (writeIfMissing(path.join(dir, name), text)) made++;
    q.folder = folder;
  }
  fs.writeFileSync(QFILE, JSON.stringify(questions, null, 2) + "\n");

  const index = `# Research questions

One folder per question. The ranked write-up of all of them is \`research/open-questions.md\`.
These folders are **not projects**: each question will run on the agentcountry model, through \`node lab/run.js\`.
Made by \`node research/make-question-folders.js\`, which never overwrites a file that already exists.

## Top ten

| Rank | Question | Fits agentcountry | Feasibility | Novelty |
|---|---|---|---|---|
${questions.filter((q) => q.tier === "top").sort((a, b) => a.rank - b.rank).map((q) => `| ${q.rank} | [${q.name}](${path.relative("research/questions", q.folder)}/README.md) | ${q.architecture_fit} | ${q.feasibility} | ${q.novelty} |`).join("\n")}

## Also considered

| Question | Fits agentcountry | Feasibility | Novelty |
|---|---|---|---|
${questions.filter((q) => q.tier !== "top").map((q) => `| [${q.name}](${path.relative("research/questions", q.folder)}/README.md) | ${q.architecture_fit} | ${q.feasibility} | ${q.novelty} |`).join("\n")}
`;
  fs.mkdirSync(path.join(ROOT, "research/questions"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "research/questions/README.md"), index);

  console.log(`${questions.length} question folders ready (${made} new files)`);
  execFileSync(process.execPath, [path.join(__dirname, "link-questions.js")], { stdio: "inherit" });
}

main();
