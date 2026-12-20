# The Double Squeeze: When two chokepoints jam at once, do shortages add up or explode?

> **Status: main plan run (overnight, 20 December 2026), lane-closure version. Verdict by the pre-registered rules: mixed.** AI-drafted hypothesis, approved by Pranav for an overnight run; the model is an unvalidated prototype, so this is about the model, not the world. See [`RESULTS.md`](RESULTS.md). Ratings below are the research team's judgment, not results.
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

Updated 2026-12-20 (overnight run), on agentcountry version 4 with the overnight model changes (off by default, not yet accepted by Pranav).

- **Runs now:** model change 2 (`closures`, chokepoint tags on routes) closes sea lanes part-way through a run. [`scenario.js`](scenario.js) turns three plain settings (`pair`, `which` = none/A/B/both, `closeSeverity`) into the `closures` list, because `lab/run.js` cannot write list settings in a CSV.
- **Ran:** [`main.json`](main.json), 432 runs: three pairs (Hormuz + Bab-el-Mandeb, Hormuz + Malacca, Bab-el-Mandeb + Turkish Straits), each closed not at all, alone and together, half and fully closed, 2018/2020/2022, both data versions, switching 0/0.4/0.8. Results in [`RESULTS.md`](RESULTS.md); smoke check in [`smoke.json`](smoke.json).
- **What a closure means:** routes through the lane carry less; ships are **never rerouted** (no Cape detour). Buyers can only switch supplier. Partial closures cut route *room*, not flow, so one lane closed by less than about 2/3 does nothing: see [`notes/model-issues.md`](notes/model-issues.md).
- **Still missing:** rerouting with longer trips, real ports for Gulf exporters (Yanbu, Fujairah) and pipelines, commodities other than crude oil (model change 3), and the validation test against the 2026 Hormuz + Red Sea event.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [x] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests (model change 2, done overnight in the agentcountry project, not yet accepted)
- [x] Run a smoke plan, then the main plan through `node lab/run.js` (20 December 2026, AI-drafted hypothesis approved for an overnight run)
- [ ] Test against the real event in `validation/` before claiming any finding
