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

### Run the questions (all at once)

Each question runs on the agentcountry model. A **question plan** is a `.json` file in the question's folder with `"project": "agentcountry"`, written like any other plan (`purpose`, `fixed`, `grid`, `output`). Its `output` goes inside the question folder (for example `output/smoke.csv`).

```
node lab/run.js --questions                      # every runnable plan in every question folder, all at the same time
node lab/run.js --questions --only 03,07         # only these folders (a number, a name like bloc-split, or a folder path)
node lab/run.js --questions --list               # what would run, and what is draft or locked
node lab/run.js research/questions/03-clock-runs-out/smoke.json   # one question plan
```

All runs of all questions share one pool of worker threads (one per CPU core, or `--workers N`). Watch them in `lab/dashboard.html`, grouped by question.

- `plan.draft.json` is **never** run by `--questions`. When the model can answer the question and you have written the hypothesis yourself, copy it to `main.json` and fill in `fixed` and `grid`.
- A plan whose `status` starts with `DRAFT` shows as **draft**. A plan with `"needs_hypothesis": true` and no hypothesis shows as **locked**. Neither stops the other plans, and neither makes `--questions` fail.
- When a question plan finishes, its result is added to the lab graph and linked to the question: `about` for a smoke plan (a software check), `answers` once the plan has a hypothesis.
- Today two questions have smoke plans: `03-clock-runs-out` and `07-bloc-split`. Every question's README has a "What runs today" section. The changes the model itself needs are in `research/MODEL_CHANGES.md` (to be made in the agentcountry repo after the migration).

### Scenario hooks (change the setup without changing agentcountry)

A question plan can say `"scenario": "scenario.js"` (a path next to the plan). Question plans run through `lab/adapters/agentcountry.js`, which does exactly what agentcountry's own `runOne` does (without a scenario the CSV is byte-identical; a test checks this), plus these optional hooks from `scenario.js`:

```js
module.exports = {
  params: ["blocs"],                       // setting names that belong to the scenario (taken out before simulate)
  settings(settings) { return settings; }, // change settings before the network is built
  network(net, settings) { return net; },  // change the network, for example drop or cap routes
  measure(run, still, net, settings) { return { extraColumn: 1 }; },   // extra result columns
};
```

Hooks run inside the worker threads, so they must be pure (same input, same output). The manifest fingerprints `scenario.js` and every file it `require()`s from the question folder, so a changed scenario or data file is visible. Example: `research/questions/07-bloc-split/scenario.js`.

A scenario can only change things **before** the run starts. Anything that happens during a run (a strait closing in month 3, a stock release, a ban) needs a model change: see `research/MODEL_CHANGES.md`.

### Working on many questions at once

Use **one workspace per question** and one Claude Code session per workspace. A workspace is a `git worktree`: a second folder with its own branch, sharing the same repository.

```
scripts/new-workspace.sh 03        # makes ../atreya-labs-03-clock-runs-out on branch q/03-clock-runs-out
scripts/new-workspace.sh 07
scripts/list-workspaces.sh         # every workspace, its branch and whether it has uncommitted work
```

`new-workspace.sh` prints how to open Claude Code there and what to tell it first. The rules for each session:

- It changes **only its own question folder**, plus the lab graph (with `graph.js add-node` / `add-edge`).
- It never edits `projects/agentcountry/`. Model changes are written down and done later in the agentcountry repo.
- It runs its plans with `node lab/run.js --questions --only <its number> --workers 1`, so several sessions can share the computer.
- It commits on its own branch. You merge each branch into `main` from the main folder: `git merge q/03-clock-runs-out`.

**Graph conflicts.** Two branches often both add nodes to `lab/graph/graph.json`. Turn on the graph merge driver once per clone, and git will join them by node id (the newer `last_updated` wins) instead of writing conflict markers:

```
scripts/setup-graph-merge.sh
```

After every merge, run `node lab/graph/graph.js check && node lab/graph/graph.js render` and commit. Without the driver, fix a conflict by hand:

```
git show :3:lab/graph/graph.json > /tmp/theirs.json   # their version
git checkout --ours lab/graph/graph.json               # yours
node lab/graph/graph.js merge /tmp/theirs.json         # join, check, save, render
git add lab/graph/
```

### On GitHub

- `.github/workflows/tests.yml` runs every test on each push and pull request.
- `.github/workflows/questions.yml` runs the question plans on GitHub's computers, **one runner per question, all at the same time**. It starts by itself when something in `research/questions/` or `lab/` changes on `main`, or by hand: Actions, "Research questions", Run workflow, then type `03,07` or leave `all`. Each question's `output/` folder is saved as a download ("artifact"). It needs no secrets and installs nothing. It does not change the graph; run the plan locally to add its result to the graph.

Any other list of questions can be added with:
```
node lab/graph/add-questions.js questions.json
```
The JSON shape is in `lab/graph/SCHEMA.md`.

## Check everything

```
node --test lab/tests/*.test.js                 # lab tests, including question plans, scenario hooks and graph merge
(cd projects/agentcountry && node --test simulation/tests/*.test.js)
(cd projects/_template && node --test tests/*.test.js)
node lab/graph/graph.js check
```
