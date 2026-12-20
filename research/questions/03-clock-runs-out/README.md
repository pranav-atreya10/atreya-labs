# The Clock Runs Out: How long can a chokepoint stay shut before stocks stop saving you?

> **Status: two main plans run, prototype, not validated.** `main.json` (node-shock version, 420 runs, verdict *supported*, see `RESULTS.md`) and `main_strait.json` (strait version: a Hormuz closure with assumed route tags, 840 runs, verdict *mixed*, see `RESULTS_strait.md`) were pre-registered and run on 2026-12-20 with AI-drafted hypotheses that Pranav approved in advance for an overnight run. These are claims about the model, not real-world findings. Ratings are the research team's judgment, not results.
> Graph node: `rq:choke-q4` (look it up with `node lab/graph/graph.js show rq:choke-q4`).

| | |
|---|---|
| Rank | 3 of 10 |
| Area | chokepoints |
| Fits agentcountry | as-is |
| Feasibility | Easy-Medium |
| Novelty | Medium-High |
| Test against | 2026 Strait of Hormuz closure (ongoing) |
| Data | BACI (HS 2709); JODI-Oil; IMF PortWatch |

**In one line:** Find country-level closure-duration thresholds where stock buffers plus switching stop preventing shortage, incl. known vs unknown reopening

**What has to change in agentcountry:** Plan-file sweep over closure length and reopening pattern; optional flag for unknown end date

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** BCG argues that a months-long closure turns a temporary shock into a structural one, and warns of repeat closures ([BCG](https://www.bcg.com/publications/2026/strait-of-hormuz-disruption-lessons)). Devetak et al. show that knowing when a closure will end cuts losses, from 4.62 to 3.54 shipping days for a 50-day closure. They also show Hormuz losses rise faster than its closure length ([arXiv 2606.13431](https://arxiv.org/html/2606.13431)). The chokepoint model of Verschuur et al. assumes its durations rather than validating them ([Nature Comms](https://link.springer.com/10.1038/s41467-025-65403-w)). Nobody has computed, country by country, the closure length at which stock buffers plus switching stop preventing shortage.

**Data and limits.** The same as The Stockpile Shuffle. Good inventory data exist only for oil, so start with crude before trying LNG or urea.

**Architecture fit: as-is.** Monthly steps, stocks and shocks already exist. The experiment is a **plan-file sweep** over closure length (1–12 months) and reopening pattern (one closure, or close-reopen-close), run with and without switching. An optional small addition is an "unknown end date" switch, where agents cannot plan for reopening.

**Validation, ratings and novelty check.** Hormuz 2026 is still unfolding, and transits were only 78 a week in mid-July ([USNI News](https://news.usni.org/2026/07/24/hormuz-transits-remain-low-houthis-resume-attacks-in-red-sea)). Validation is partial until 2026 monthly data mature. Feasibility is Easy–Medium and novelty Medium–High. It shares almost all its code with The Stockpile Shuffle, which makes it the cheapest third project. Check for Devetak follow-ups before claiming the commodity-level threshold result.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** `smoke.json` (a software check, not a result; 2019, `duration` 1/3/6 x `stockDays` 0/30) and **`main.json`**, the main plan: the **node-shock version**. The whole Middle East node (`MEAST`) loses half or all of its oil production for 1, 2, 3, 4, 6, 9 or 12 months (then 4 months of repair), with 0, 15, 30, 60 or 90 days of stocks for every place, in 2018, 2020 and 2022 with both data versions (420 runs). Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run; committed before running. Results and the verdict by the pre-registered rules: `RESULTS.md` (analysis script `analysis/analyze.py`, figures in `figures/`). Run with `node lab/run.js research/questions/03-clock-runs-out/main.json --workers 1`.
- **Headline (model only, unvalidated):** with no stocks about 60% of the lost Middle East oil becomes shortage elsewhere; with 30 days of stocks a full loss can last only 0 to 1 month before shortage elsewhere passes 5% of the lost oil; with 90 days, 9 to 12+ months.
- **Strait version, `main_strait.json`** (840 runs, scenario `scenario_strait.js`): the Strait of Hormuz closes (model change 2) for 1 to 12 months, stopping half or all of its normal flow, while the Gulf keeps producing; stocks are either the same for every place (0 to 90 days) or the days each place reports to JODI (model change 4), with 0 to 90 days only where nothing is reported. Outcome: shortage outside SAU + MEAST as a share of the Hormuz oil blocked. Verdict by its pre-registered rules: **mixed** (`RESULTS_strait.md`, analysis `analysis/analyze_strait.py`). Software check: `smoke_strait.json`. Run with `node lab/run.js research/questions/03-clock-runs-out/main_strait.json --workers 1`.
- **Strait headline (model only, unvalidated):** with the same stocks everywhere, a full closure can last 0 / 1 / 3 months with 30 / 60 / 90 days before shortage outside the Gulf passes 5% of the blocked oil (a half closure 2 / 6 / 9-12+); with the stocks reported to JODI the clock is 0 in almost every case, even with 90 days for the places that report nothing. A closure smaller than 2/3 does nothing in unchanged agentcountry (route capacity is 3 x flow); the scenario caps Hormuz routes at their normal flow (`notes/strait-version.md`).
- **Limits of the node-shock version:** the shock cuts the whole `MEAST` node's production (all 14 countries in it), which is not the same as closing the Strait of Hormuz, and every country has the same stock days. An "unknown end date" flag would change nothing yet, because buyers in the model never look ahead.
- **Model changes:** the strait version uses changes 2 (closures) and 4 (JODI stock days), drafted overnight and not yet accepted by Pranav. Still missing: pipelines around Hormuz in the route tags, stock numbers for places that report none to JODI, and a closure severity that is a share of normal flow rather than of capacity. See `research/MODEL_CHANGES.md` and `notes/strait-version.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
