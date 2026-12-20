# The Oil Swap

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:food-e` (look it up with `node lab/graph/graph.js show rq:food-e`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | food |
| Fits agentcountry | new layer |
| Feasibility | Medium |
| Novelty | Medium |
| Test against | 2022 sunflower oil loss + Indonesia palm ban |
| Data | BACI (HS 1507, 1511, 1512, 1514) |

**In one line:** Does switching products (sunflower to palm oil) relieve or spread shortage?

**What has to change in agentcountry:** Cross-product substitution matrix

## Why it ranks lower

**Question:** Does switching products (sunflower → palm oil) relieve or spread shortage?

Needs cross-product substitution; close theory exists ([Guo et al.](https://arxiv.org/abs/2604.25492))

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing. The model has one product.
- **Needs a change inside agentcountry:** several products (change 3) and a substitution table between them (a bigger new layer). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
