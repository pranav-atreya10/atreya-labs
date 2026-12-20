# The Price Cap Puzzle

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:sanc-q1` (look it up with `node lab/graph/graph.js show rq:sanc-q1`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | sanctions |
| Fits agentcountry | new layer |
| Feasibility | Medium |
| Novelty | Medium-High |
| Test against | Urals discount 2023; KSE trackers |
| Data | BACI (HS 2709); KSE Russian Oil / Shadow Fleet Trackers |

**In one line:** Does an oil price cap cut the target's revenue or shift profit to buyers and shippers?

**What has to change in agentcountry:** Price and shipping-cost wedge plus shadow-fleet capacity

## Why it ranks lower

**Question:** Does an oil price cap cut the target's revenue or shift profit to buyers?

Needs price and shipping-cost layers; 17% of Russian shadow-fleet crude destinations are unknown ([KSE](https://institute.kse.ua/news/russian-shadow-fleet-tracker-march-2026-share-of-russian-flagged-shadow-tankers-jumps-from-3-to-21-in-nine-months/))

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing. The model has no prices or shipping costs.
- **Needs a change inside agentcountry:** a price and shipping-cost layer and a "shadow fleet" capacity. See "Bigger changes" in `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
