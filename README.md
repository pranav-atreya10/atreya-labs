# Atreya Labs

Atreya Labs is the research arm of Atreya Group, run by Pranav. It runs several **different** research simulation projects at the same time, under one set of rules and one shared memory.

- **Rules:** [`LAB_RULES.md`](LAB_RULES.md). Read them first.
- **Shared memory:** the lab graph, [`lab/graph/GRAPH.md`](lab/graph/GRAPH.md), and as an interactive chart, `lab/graph/index.html`.
- **For AI agents:** [`AGENTS.md`](AGENTS.md) (and `CLAUDE.md`).

Needs only Node.js (version 20 or newer). No install.

## Projects

| Folder | What it is | Status |
|---|---|---|
| `projects/agentcountry/` | Crude-oil cascade simulator. A snapshot copied from [github.com/pranav-atreya10/agentcountry](https://github.com/pranav-atreya10/agentcountry), unchanged except for `lab.json`. To bring in its full Git history, see [`MIGRATION.md`](MIGRATION.md) | prototype, not validated |
| `projects/_template/` | A tiny toy project to copy when you start a new one. Not research | toy |

## Run experiments

```
node lab/run.js                                     # every plan in lab/queue.json
node lab/run.js agentcountry/smoke _template/smoke  # these plans, side by side
node lab/run.js projects/agentcountry/experiments/smoke.json   # a plan file
node lab/run.js --workers 1 agentcountry/smoke      # fewer worker threads
```

All runs from all plans are shared out over every CPU core. Each plan's CSV and `.manifest.json` go into its own project, at the path the plan names. A plan marked `needs_hypothesis` will not run until its hypothesis is written. If one plan fails, the others still finish.

## See what is happening

- **Dashboard:** double-click `lab/dashboard.html`. It shows each plan, its state and progress, and refreshes every 3 seconds while `lab/run.js` works.
- **Graph:** double-click `lab/graph/index.html`. Click a node for details and links. Filter by type or project, or search.
- **In the terminal:** `node lab/graph/graph.js find <text>` and `node lab/graph/graph.js show <id>`.

## Add a project

1. Copy the template: `cp -r projects/_template projects/<name>`.
2. In `projects/<name>/lab.json`, set `name` (the same as the folder), `description`, `lead`, `status`, the `module` that exports `runOne(settings)`, and the `fingerprint` files.
3. Replace the toy model, data, plans and README with yours. Keep the "what is data and what is assumed" table.
4. Add it to the graph:
   ```
   node lab/graph/graph.js add-node '{"id":"project:<name>","type":"project","title":"...","summary":"one line","status":"prototype","project":"<name>","lead":"Pranav","paths":["projects/<name>/README.md","projects/<name>/lab.json"]}'
   node lab/graph/graph.js add-edge project:<name> led_by person:pranav
   node lab/graph/graph.js check && node lab/graph/graph.js render
   ```
   Then add its datasets, assumptions and plans the same way (see `lab/graph/SCHEMA.md`).
5. Run its smoke plan: `node lab/run.js <name>/smoke`.

### The `lab.json` adapter

```json
{
  "name": "agentcountry",
  "description": "one line",
  "module": "simulation/tools/experiment.js",
  "result_key": "result",
  "plans": "experiments",
  "fingerprint": ["simulation/js/model.js", "..."],
  "lead": "Pranav",
  "status": "prototype, not validated"
}
```

`module` exports `runOne(settings)`, which returns a plain object of results (one CSV row), and may export `combinations(grid)`. If `runOne` wraps its results, `result_key` names the field to use (agentcountry returns `{ run, result }`). Plans use agentcountry's format: `purpose`, `fixed`, `grid`, `output`, and optionally `needs_hypothesis` + `hypothesis`.

## Research questions

`research/open-questions.md` is a report on 20 open geopolitics questions that agentcountry's architecture could answer next (ranked; the top ten first). `research/questions.json` holds the same list as data. Each one is a `research_question` node in the graph, linked to agentcountry (`extends`), to the datasets it needs and to the real events it could be tested against. After editing `research/questions.json`, run `node research/link-questions.js` to update the graph.

Every question also has its own folder in `research/questions/` (index: `research/questions/README.md`), with the full write-up, a draft plan that stays locked until you write the hypothesis, a validation note, notes and an AI log. Make any missing folders with `node research/make-question-folders.js`; it never overwrites your edits.

Any other list of questions can be added with:
```
node lab/graph/add-questions.js questions.json
```
The JSON shape is in `lab/graph/SCHEMA.md`.

## Check everything

```
node --test lab/tests/*.test.js
(cd projects/agentcountry && node --test simulation/tests/*.test.js)
(cd projects/_template && node --test tests/*.test.js)
node lab/graph/graph.js check
```
