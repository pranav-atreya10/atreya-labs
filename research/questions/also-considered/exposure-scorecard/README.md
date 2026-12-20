# The Exposure Scorecard

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:choke-q3` (look it up with `node lab/graph/graph.js show rq:choke-q3`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | chokepoints |
| Fits agentcountry | new layer |
| Feasibility | Easy-Medium |
| Novelty | Medium |
| Test against | Ever Given 2021, Red Sea 2024, Hormuz 2026 |
| Data | BACI; IMF PortWatch |

**In one line:** Which simple index predicts real chokepoint damage?

**What has to change in agentcountry:** Chokepoint edge tags (shared with The Double Squeeze)

## Why it ranks lower

**Question:** Which simple index predicts real chokepoint damage?

Folded into The Double Squeeze as its warm-up; trade value and detour length are "barely correlated" ([WP2641](https://www.dallasfed.org/~/media/documents/research/papers/2026/wp2641.pdf))

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** an exposure score can be worked out from the route list itself (no simulation) once each route has hand-made chokepoint tags, for example as extra columns from a `scenario.js`.
- **Needs a change inside agentcountry:** to test the score against simulated closures, chokepoint tags and closures (change 2). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
