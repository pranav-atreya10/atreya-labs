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

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
