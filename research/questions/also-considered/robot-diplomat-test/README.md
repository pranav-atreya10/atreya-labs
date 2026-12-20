# The Robot Diplomat Test

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:methods-1` (look it up with `node lab/graph/graph.js show rq:methods-1`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | methods |
| Fits agentcountry | small change |
| Feasibility | Medium |
| Novelty | High |
| Test against | IFPRI tracker 2008 and 2022 |
| Data | IFPRI tracker; BACI |

**In one line:** Do LLM country agents beat simple rules at reproducing real export bans?

**What has to change in agentcountry:** Pluggable decision policy (fixed / estimated / LLM) in the Ban Domino rule slot

## Why it ranks lower

**Question:** Do LLM "country agents" beat simple rules at reproducing real export bans?

Needs The Ban Domino's rule as a baseline first; models recall history when given real country names ([WarAgent](https://arxiv.org/pdf/2311.17227v2))

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing. The model has no decisions to swap.
- **Needs a change inside agentcountry:** the ban-rule slot (change 6), then a pluggable decision maker in that slot. See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
