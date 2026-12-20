# The Payment Detour

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:fin-q1` (look it up with `node lab/graph/graph.js show rq:fin-q1`).

| | |
|---|---|
| Rank | Also considered (not in the top ten) |
| Area | finance |
| Fits agentcountry | new layer |
| Feasibility | Medium |
| Novelty | High |
| Test against | Russia 2022 SWIFT rounds; Hormuz 2026 CIPS spike |
| Data | BACI; published calibration targets (Matvos-Neiman, Jiao-Wei) |

**In one line:** When banks are cut off, is trade rerouted via other rails or passed on as shortage?

**What has to change in agentcountry:** Assumption-driven payment-feasibility layer on trade edges

## Why it ranks lower

**Question:** When banks are cut off, is trade rerouted via other payment rails or passed on as shortage?

Needs a payment layer built from assumptions; bank data are licensed ([BFI](https://bfi.uchicago.edu/wp-content/uploads/2026/07/Financial-Sanctions-and-the-Global-Payments-Network.pdf))

See the "Also considered" section of `research/open-questions.md`.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing. The model has no payments.
- **Needs a change inside agentcountry:** a new payment layer on trade routes. See "Bigger changes" in `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
