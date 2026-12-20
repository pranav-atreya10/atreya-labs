# The Gas Grab: When a rich buyer outbids everyone for LNG, who goes dark?

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:energy-c2` (look it up with `node lab/graph/graph.js show rq:energy-c2`).

| | |
|---|---|
| Rank | 5 of 10 |
| Area | energy |
| Fits agentcountry | small change |
| Feasibility | Medium |
| Novelty | Medium-High |
| Test against | 2022 LNG crunch: Europe vs Pakistan/Bangladesh/India |
| Data | BACI (HS 271111); JODI-Gas; GIIGNL annual report; IEA gas-crisis report |

**In one line:** When does a flexible high-bidding LNG buyer push shortage onto spot-dependent poor importers, and how much do term contracts protect?

**What has to change in agentcountry:** New commodity HS 271111; add a per-importer term-contract share that cannot be switched; model Europe as a demand jump

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** This is agentcountry's core question applied to gas. In 2022, Pakistan's LNG imports fell about 18%, with rolling blackouts and more than a dozen term-cargo defaults. Bangladesh shed nearly 20% of peak load. India's LNG imports fell 17%. **Japan and Korea were cushioned by oil-indexed long-term contracts** ([IEA](https://www.iea.org/reports/gas-market-lessons-from-the-2022-2023-energy-crisis/impact-analysis-of-the-two-largest-lng-import-regions)). The IEA account is descriptive. The team found no network or agent model validated on these country outcomes, but did not search the gas literature systematically.

**Data and limits.** BACI LNG (HS 271111); JODI-Gas; the GIIGNL annual report (not checked). Contract terms are mostly paywalled, so each importer's term-contract share will be approximate.

**Architecture fit: small change.** It needs a new commodity code plus **one buyer attribute**, the share of imports locked in term contracts. That share cannot be switched away; the rest goes to the highest bidder. The shock is Russian pipeline gas cut to Europe, approximated as a sudden jump in European LNG demand.

**Validation, ratings and novelty check.** The 2022 country import and demand drops above. Feasibility is Medium and novelty Medium–High. Check Oxford Institute for Energy Studies gas papers and *Energy Policy* 2023–25 first.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing on gas. Today's model only has crude oil.
- **Needs a change inside agentcountry:** LNG data (HS 271111, change 3), a demand jump for Europe (change 7: raising demand in a scenario only raises production, so it is not a shock), term contracts that cannot be switched (change 8), and a "rich buyer goes first" sharing rule (change 5). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
