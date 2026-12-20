# Atreya Labs rules

These rules are for every project in the lab, and for every person or AI agent that works on one. They exist so that our results can be trusted, by us and by anyone who reads them.

## 1. Write the hypothesis before the main runs
Before you run the big experiment, write down what you expect to happen and why, in the plan's `hypothesis` field. Then commit it to Git. The runner refuses a plan that has `"needs_hypothesis": true` and an empty hypothesis. This stops anyone (including you) from picking the "prediction" after seeing the answer.

Small software checks ("smoke" plans) do not need a hypothesis. They are not results.

**Never write a fake or placeholder hypothesis just to get a plan to run.**

## 2. Say what is data and what is assumed
Every project README has a table with two kinds of rows:
- **Data**: it came from a real source. Name the source.
- **Assumed**: you picked it. Say so in bold.

Most numbers in a new model are assumed. That is fine, as long as it is written down.

## 3. Every result carries a code fingerprint
`lab/run.js` writes a `.manifest.json` next to every results CSV. It holds the plan and a sha256 fingerprint of each model file listed in the project's `lab.json`. If the code changes, the fingerprint changes, so anyone can tell which version of the model made a result. Never edit a results CSV by hand. Run the plan again instead.

## 4. Test against one real event before claiming anything
A model that has never been compared with reality has no findings. Before you say "the model shows...", pick **one** real past event, write down how you will judge it (including a simple rule the model must beat), commit that, and only then run the comparison. Report the result even if the model loses.

## 5. Status stays "prototype, not validated" until validation passes
Say this on the project README, in `lab.json` and in the lab graph. Only change it after the test in rule 4 passes. One passed test is still one test.

## 6. Keep old versions in `archive/`
When you replace a version, copy the old one into `archive/<version name>/` and leave it **unchanged**. Add one line saying why it was replaced. Never delete history.

## 7. Log AI use
Every project has `docs/ai-use-log.md`. After every session where an AI tool changed the project, add a row: date, tool, what the AI did, what you did. Be specific. "AI wrote all the model code" is an honest and normal entry.

## 8. One folder per project
Everything for a project lives in `projects/<name>/`. A project never edits another project's files. Shared tools live in `lab/`. If two projects need the same code, copy it and say where it came from, or ask before moving it into `lab/`.

## 9. Keep the lab graph up to date
`lab/graph/graph.json` is the shared memory of the whole lab. Whenever you add or change a dataset, assumption, plan, result, decision or research question, add it to the graph (see `lab/graph/SCHEMA.md`), then run:

```
node lab/graph/graph.js check
node lab/graph/graph.js render
```

`check` must pass before you commit. The runner adds result nodes by itself.

## 10. Running several Claude Code sessions at the same time
You can work on several projects at once, one AI session per project.

- **One session per project folder.** Open a terminal, `cd projects/<name>`, and start Claude Code there. Tell it which project it owns.
- **Start each session the same way:** "Read ../../AGENTS.md and ../../lab/graph/GRAPH.md first. You may only change files in this folder, plus the lab graph."
- **Do not run two sessions in the same project folder.** They will overwrite each other's work.
- **Research questions: one worktree per question.** `scripts/new-workspace.sh <question>` makes a separate folder on its own branch. One session per worktree; it changes only its question folder and the lab graph. See "Working on many questions at once" in `README.md`.
- **Graph changes are small and quick.** Use `graph.js add-node` / `add-edge` (they re-read the file each time), not big hand edits, so two sessions do not clash.
- **One run at a time uses all the cores.** If two sessions both want to run experiments, give each `--workers 1`, or put both plans in one `node lab/run.js a/plan b/plan` command so they share the cores.
- **Commit often, one project per commit.** Message it like `agentcountry: add stock assumption`.
- **Watch progress** in `lab/dashboard.html`.
