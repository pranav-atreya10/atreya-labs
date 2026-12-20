# The Panic Pantry

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:energy-c6` (look it up with `node lab/graph/graph.js show rq:energy-c6`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | critical minerals |
| Fits agentcountry | small change |
| Feasibility | Medium |
| Novelty | High |
| Test against | 2025 critical-mineral panic buying |
| Data | BACI; USGS MCS |

**In one line:** Does one bloc's stockpiling worsen others' shortages?

**What has to change in agentcountry:** Precautionary-buying rule for stock holders

## Why it ranks lower

**Question:** Does one bloc's stockpiling worsen others' shortages?

Weak validation; mineral prices and inventories are paywalled

See the "Also considered" section of `research/open-questions.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
