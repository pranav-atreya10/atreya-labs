# The Bystander Tipping Point

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:sanc-q5` (look it up with `node lab/graph/graph.js show rq:sanc-q5`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | sanctions |
| Fits agentcountry | small change |
| Feasibility | Medium |
| Novelty | Medium-High |
| Test against | Global Sanctions Database episodes |
| Data | Global Sanctions Database; BACI |

**In one line:** When do sanctions start hurting third countries?

**What has to change in agentcountry:** Multi-target sanction shocks swept by count

## Why it ranks lower

**Question:** When do sanctions start hurting third countries?

Based on gravity regressions; threshold not visible in the abstract ([Drexel](https://www.lebow.drexel.edu/file/cgpa-working-papers-back-sender-sanctions-effects-bilateral-trade-third-party-countries))

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** only one sanctioned country at a time.
- **Needs a change inside agentcountry:** several targets in one shock, swept by how many join (change 1). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
