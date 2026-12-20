# The Narrow Canal

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:choke-q5` (look it up with `node lab/graph/graph.js show rq:choke-q5`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | chokepoints |
| Fits agentcountry | new layer |
| Feasibility | Easy-Medium |
| Novelty | Medium-High |
| Test against | Panama 2023-24 |
| Data | BACI; IMF PortWatch |

**In one line:** How do throughput caps (Panama drought) differ from full closures in who loses?

**What has to change in agentcountry:** Chokepoint tags plus edge capacities and priority rule

## Why it ranks lower

**Question:** How do throughput caps differ from full closures?

Needs the chokepoint layer plus edge capacities ([ADB WP822](https://www.adb.org/sites/default/files/publication/1100531/ewp-822-panama-canal-drought-asia-us-trade.pdf))

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing that is a canal closure. A `scenario.js` can cap routes before the run, but not close them part-way through.
- **Needs a change inside agentcountry:** chokepoint tags and closures (change 2) and a rule for who goes through first (change 5). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
