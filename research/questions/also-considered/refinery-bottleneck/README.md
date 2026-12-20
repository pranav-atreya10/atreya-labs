# The Refinery Bottleneck

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:energy-c7` (look it up with `node lab/graph/graph.js show rq:energy-c7`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | critical minerals |
| Fits agentcountry | new layer |
| Feasibility | Medium-Hard |
| Novelty | Medium-High |
| Test against | Graphite / rare earths 2023-25 |
| Data | BACI; USGS MCS |

**In one line:** Do refining-layer controls cascade differently from mine shocks?

**What has to change in agentcountry:** Multi-stage ore-refined-product network

## Why it ranks lower

**Question:** Do refining-layer controls cascade differently from mine shocks?

Needs a multi-stage network and ownership data

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing. The model has one stage (raw crude).
- **Needs a change inside agentcountry:** several products (change 3) and several stages with their own capacity. See "Bigger changes" in `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
