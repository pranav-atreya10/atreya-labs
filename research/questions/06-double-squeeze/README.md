# The Double Squeeze: When two chokepoints jam at once, do shortages add up or explode?

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:choke-q1` (look it up with `node lab/graph/graph.js show rq:choke-q1`).

| | |
|---|---|
| Rank | 6 of 10 |
| Area | chokepoints |
| Fits agentcountry | new layer |
| Feasibility | Medium |
| Novelty | High |
| Test against | 2026 Hormuz closure overlapping impaired Red Sea |
| Data | BACI (HS6); IMF PortWatch; Verschuur et al. Zenodo routing data; searoute (unverified) |

**In one line:** Do overlapping chokepoint closures compound into superlinear commodity shortages once importers switch suppliers?

**What has to change in agentcountry:** Tag each trade edge with the chokepoints its sea route crosses; closures cut tagged edges; ensure switching/routeGrowth respect closed routes; warm-up exposure-index test

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** The 2025 Nature Communications chokepoint paper assumes disruptions never happen together, and lists joint closures as future work ([Verschuur et al.](https://link.springer.com/10.1038/s41467-025-65403-w)). Devetak et al. find joint Suez, Panama and Malacca closures cut ship arrivals roughly additively ([arXiv 2606.13431](https://arxiv.org/html/2606.13431)). The Dallas Fed finds China is badly hurt only when several Asian straits close together ([WP2641](https://www.dallasfed.org/~/media/documents/research/papers/2026/wp2641.pdf)). All three count ships or trade value, not who runs short once buyers switch. A concrete case of the gap: buyers fleeing Gulf urea may switch to suppliers whose cargoes cross the Red Sea, so a second disruption could hurt more than additively.

**Data and limits.** Each BACI flow needs to know which chokepoints its sea route crosses. One option is the Verschuur code on Zenodo (DOI 10.5281/zenodo.13841881, licence not checked). Another is a sea-routing tool such as `searoute` (not verified). PortWatch supplies free transit counts ([IMF](https://www.imf.org/en/news/articles/2023/11/13/pr23390-imf-university-oxford-launch-portwatch-platform-monitor-simulate-trade-disruptions)), but its terms were not checked.

**Architecture fit: new layer.** It needs a **chokepoint tag on every trade edge**. Once tags exist, a closure is just a shock that cuts every edge carrying a given tag, and switching runs unchanged. One check matters: switching and routeGrowth must not let buyers move to a supplier whose route is also closed. A good warm-up is a simple exposure index (trade through a chokepoint × detour options × how easily suppliers can be swapped), tested on Ever Given 2021, Red Sea 2024 and Hormuz 2026. That tests the tags before the main experiment.

**Validation, ratings and novelty check.** Hormuz from February 2026 overlapped with a Red Sea where traffic "never returned to pre-2023 levels" ([USNI News](https://news.usni.org/2026/07/24/hormuz-transits-remain-low-houthis-resume-attacks-in-red-sea)). Feasibility is Medium and novelty High at the commodity-and-switching level. Position it honestly as extending Verschuur et al. and Devetak et al. from ships to shortages, and check for their follow-ups.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** each single shock on its own (for example `MEAST`, then another exporter), and their results can be added up by hand. That is the "add up" side of the question only.
- **Needs a change inside agentcountry:** chokepoint tags on routes and closures that start mid-run (change 2), or at least several targets in one shock (change 1). A `scenario.js` could drop tagged routes before the run, but that changes how much the countries produce from the start (see the traps in `research/MODEL_CHANGES.md`), so it would not be a closure.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
