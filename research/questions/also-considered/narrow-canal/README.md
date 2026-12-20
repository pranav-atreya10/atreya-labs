# The Narrow Canal

> **Status: model version run overnight (20 December 2026), verdict not supported (H2 failed; H1 and H3 held).** See `RESULTS.md`. Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. The model is an unvalidated prototype: the result is about the model, not about the real Panama Canal. Ratings below are the research team's judgment, not results.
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

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20, after the overnight model changes (all off by default).

- **Runs now (done):** `main.json` caps Panama, Suez or Malacca at 100/75/50/25% of normal lane flow for 3/4/6/12 months (equal blocked flow), with three sharing rules (`allocation` proRata, history, needFirst; model change 5). `scenario.js` turns the scalars `lane`, `laneCut`, `blockedMonths` into a closure (model change 2), converting the severity because model routes can grow to 3 times their flow. 216 runs. Results: `RESULTS.md`.
- **Still missing:** a lane-wide queue or slot auction (the cap is per route), ship sizes, detours, and a sourced score for the `priority` rule; validation against Panama 2023-24 (IMF PortWatch data not in the repository).

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
