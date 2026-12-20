# The Grain Corridor Counterfactual

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:food-f` (look it up with `node lab/graph/graph.js show rq:food-f`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | food |
| Fits agentcountry | as-is |
| Feasibility | Medium |
| Novelty | Medium |
| Test against | BSGI Jul 2022-Jul 2023 |
| Data | BACI; FAOSTAT |

**In one line:** What did the Black Sea Grain Initiative prevent, and for whom?

**What has to change in agentcountry:** Corridor vs no-corridor plan files

## Why it ranks lower

**Question:** What did the Black Sea Grain Initiative prevent, and for whom?

Existing studies were not read, so the gap is only "probably" open ([UNCTAD](https://unctad.org/publication/trade-hope-impact-black-sea-grain-initiative))

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** the shock shape already works: `shockPath` gives the share lost in every month, so "corridor" and "no corridor" can be two plan files. But only on oil.
- **Needs a change inside agentcountry:** wheat data (HS 1001) with non-EIA production numbers (change 3). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
