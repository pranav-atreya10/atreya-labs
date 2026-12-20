# The Fertilizer Ripple: Who goes hungry when the Gulf's fertilizer stops, even if they never bought from the Gulf?

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:choke-q2` (look it up with `node lab/graph/graph.js show rq:choke-q2`).

| | |
|---|---|
| Rank | 10 of 10 |
| Area | food / chokepoints |
| Fits agentcountry | new layer |
| Feasibility | Medium |
| Novelty | High |
| Test against | 2022 Russia/Belarus potash shock; Hormuz 2026 fertilizer collapse |
| Data | BACI (HS 3102-3105, 2510, crops); FAOSTAT; USDA PSD |

**In one line:** Rank countries exposed indirectly to Gulf fertilizer/sulphur via their food suppliers, with a lagged fertilizer-to-yield link

**What has to change in agentcountry:** Run fertilizer and crop networks and link them with a lagged fixed input coefficient that cuts crop output after a fertilizer shortfall

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** The Hormuz tracker reports collapsing fertilizer cargoes but names **no indirect importing countries** ([Hormuz Tracker](https://datalab.wto.org/sites/default/files/2026-06/Hormuz%20Tracker%20insights_15%20June%202026%20%281%29.pdf)). BCG says shocks travel several tiers but does not count them by country ([BCG](https://www.bcg.com/publications/2026/strait-of-hormuz-disruption-lessons)). Analysts flagged US and Brazilian fertilizer dependence in 2026 ([farmdoc daily](https://farmdocdaily.illinois.edu/2026/04/middle-east-conflict-revives-concerns-over-fertilizer-dependence-in-the-u-s-and-brazil.html)). The missing product is a ranked list of countries whose food suppliers depend on Gulf inputs.

**Closest work.** Kiparisov and Folberth's 2026 gas → fertilizer → crops model finds that full isolation could cut up to **22% of global calories**, and that half of humanity lives in countries with under three months of stocks ([RePEc](https://ideas.repec.org/p/arx/papers/2605.06411.html)). It is a static isolation test, not a lagged, realistic, validated shock.

**Architecture fit: new layer.** Run two networks, fertilizer (HS 3102–3105) and a crop, joined by **one link**: a fertilizer shortfall cuts the importing country's crop output a few months later through a fixed input coefficient. Both networks reuse the engine as-is. The link is the new part, and it is crude because yield-response data are thin.

**Validation, ratings and novelty check.** Validate on the 2022 Russia/Belarus potash shock, then on Hormuz 2026 once data arrive. Feasibility is Medium and novelty High. Read Kiparisov and Folberth's supplementary material first.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing. Today's model has one product (crude oil).
- **Needs a change inside agentcountry:** fertilizer and crop data (change 3), then a new layer that runs two networks together and lets a fertilizer shortfall cut crop output a season later. That layer is bigger than the small changes; see "Bigger changes" in `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
