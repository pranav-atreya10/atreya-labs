# The Exposure Scorecard

> **Status: model version run overnight (20 December 2026), verdict mixed.** See `RESULTS.md`. Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. The model is an unvalidated prototype: the result is about the model, not about real chokepoint damage. Ratings below are the research team's judgment, not results.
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

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20, after the overnight model changes (all off by default).

- **Runs now (done):** `main.json` closes each of the 8 tagged lanes in turn (model change 2, `closures`), through `scenario.js`, which turns the scalar settings `lane` and `closeMonths` into a closure and adds per-place damage and two exposure indices (use exposure, import exposure) as columns. 96 runs. Results: `RESULTS.md`.
- **Still missing:** detours (a closed lane just stops; ships cannot go the long way round), so the detour-length part of the index cannot be tested; real damage data (IMF PortWatch) for the validation events in `validation/`; the ports behind the route tags are ASSUMED.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
