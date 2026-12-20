# The Double Squeeze: When two chokepoints jam at once, do shortages add up or explode?

> **Status: main plan run (overnight, 20 December 2026). Hypothesis NOT SUPPORTED by its pre-registered rules.** Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. The model is an unvalidated prototype: these are results about the model, not real-world findings. See [`RESULTS.md`](RESULTS.md). Ratings below are the research team's judgment, not results.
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

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20, after model change 2 (`closures`, chokepoint tags on routes) was added. Question plans run on it through `lab/adapters/agentcountry.js`.

- **Runs now:** closing one or two chokepoints mid-run, with production unchanged. [`scenario.js`](scenario.js) builds agentcountry's `closures` setting from `pair`, `case` (`none`, `A`, `B`, `AB`), `closeSeverity` and `closeDuration`. [`smoke.json`](smoke.json) is the software check (2019, 8 runs). [`main.json`](main.json) is the main plan (576 runs, about 22 seconds on one worker): Hormuz + Bab-el-Mandeb (main) and Malacca + Suez (exploratory), 2018/2020/2022, both data versions, two switching levels, half or full closure for 3, 6 or 12 months.
- **Result:** see [`RESULTS.md`](RESULTS.md). For full closures of Hormuz + Bab-el-Mandeb, the joint shortage was about the sum or a little less (median ratio 0.98; 3 of 36 groups above 1.02). Half closures caused nothing alone but some shortage together. Malacca + Suez was more than additive in all 36 counted groups.
- **Caveats:** the route tags are assumptions (searoute paths between AI-picked ports; pipelines treated as sea routes; Suez and Bab-el-Mandeb tag the same routes). There are no stocks. There is no real-event test yet (`validation/`).
- **Not done:** a different port choice for Saudi Arabia (Yanbu), stocks, other pairs (for example Hormuz + Malacca), and the warm-up exposure index.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [x] Hypothesis drafted by AI (Claude) in `main.json` and approved for an overnight run (Pranav to check and own the wording)
- [x] Make the smallest change to agentcountry listed above (model change 2, done overnight)
- [x] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
