# Instructions for AI agents working in Atreya Labs

Atreya Labs runs several research simulation projects at once, under one set of rules (`LAB_RULES.md`) and one shared knowledge graph (`lab/graph/`). Read this whole file before you change anything.

## 1. First, get the shared context
1. Read `lab/graph/GRAPH.md`. It lists every project, research question, dataset, assumption, model part, plan, result, validation test and decision, and how they connect.
2. Look things up instead of guessing:
   ```
   node lab/graph/graph.js find <text>     # e.g. find stocks, find licence, find agentcountry
   node lab/graph/graph.js show <id>       # e.g. show dataset:baci
   ```
3. Read `LAB_RULES.md` and the README of the project you are working on.

## 2. Stay in your project
- Only change files in the project folder you were asked to work on (`projects/<name>/`), plus the lab graph.
- **Never edit another project's files.** If you think another project needs a change, say so to the human.
- Do not change `lab/run.js`, `lab/graph/lib.js` or other shared tools unless the human asked for that.

## 3. Keep the graph up to date
Whenever you add or change a **dataset, assumption, model part, experiment plan, result, validation test, research question or decision**, record it in the graph:
```
node lab/graph/graph.js add-node '{"id":"assumption:<project>:<name>","type":"assumption","title":"...","summary":"one line","status":"assumed","project":"<project>","paths":["projects/<project>/..."]}'
node lab/graph/graph.js add-edge component:<project>:<part> assumes assumption:<project>:<name>
node lab/graph/graph.js check
node lab/graph/graph.js render
```
`check` must pass. Schema and id patterns: `lab/graph/SCHEMA.md`. Never edit `GRAPH.md` or `graph-data.js` by hand; they are generated.

## 4. Research rules you must follow
- Never write, fill in or invent a `hypothesis` for a plan. Only the human writes it.
- Never call a result a finding while the project status is "prototype, not validated".
- Every data file gets a `.source.json` record (URL, date, licence, years). Never invent a source or a licence; write "not recorded, check" if you do not know.
- Update the project's "what is data and what is assumed" table when you add a number.
- Add a row to the project's `docs/ai-use-log.md` for your session.
- Move replaced versions to `archive/`, unchanged.

## 5. Running experiments
```
node lab/run.js <project>/<plan>        # e.g. node lab/run.js agentcountry/smoke
node --test lab/tests/*.test.js         # the lab's own tests
```
Results go into the project's own folder, with a manifest and code fingerprint, and a `result` node is added to the graph automatically.

Research questions (`research/questions/<folder>/`) are not projects. Their plans name `"project": "agentcountry"` and run with:
```
node lab/run.js --questions --only <number or name>   # e.g. --only 03
node lab/run.js --questions --list                    # what is runnable, draft or locked
```
Output goes inside the question folder. A question may add a `scenario.js` (hooks `settings`, `network`, `measure`; see `lab/adapters/agentcountry.js`). Never run `plan.draft.json`, and never fill in its hypothesis. If a question needs the model itself to change, do **not** edit `projects/agentcountry/`: write it in the question's `notes/` and check `research/MODEL_CHANGES.md`.

## 6. Working on many questions at once
The human may run several Claude Code sessions, one per research question. Each session has its **own git worktree** (a separate folder on its own branch), made by `scripts/new-workspace.sh <question>`.
- **One session per worktree, one question per session.** Change only your question folder (`research/questions/<folder>/`) and the lab graph. Nothing else: not `lab/`, not `projects/`, not another question's folder.
- Run your plans with `--workers 1` so other sessions keep some CPU.
- Change the graph only with `graph.js add-node` / `add-edge`. Set `last_updated` (the tools do it), because merges keep the newest version of a node.
- Commit on your branch (`q/<folder>`), with messages like `03-clock-runs-out: add smoke plan`. Do not merge into `main` yourself; the human does that.
- If `lab/graph/graph.json` conflicts in a merge, the human runs `node lab/graph/graph.js merge <theirs.json>` (or has the merge driver on, see `scripts/setup-graph-merge.sh`), then `check` and `render`.
- List workspaces with `scripts/list-workspaces.sh`.
