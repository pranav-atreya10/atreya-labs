# The Clock Runs Out: How long can a chokepoint stay shut before stocks stop saving you?

> **Status: main plan run (node-shock version), prototype, not validated.** `main.json` (420 runs) was pre-registered and run on 2026-12-20 with an AI-drafted hypothesis that Pranav approved in advance for an overnight run. By its fixed rules the hypothesis is *supported* in the model; see `RESULTS.md`. This is not a real-world finding and not a real strait closure. Ratings are the research team's judgment, not results.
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
- **Limits of today's version:** the shock cuts the whole `MEAST` node's production (all 14 countries in it), which is not the same as closing the Strait of Hormuz, and every country has the same stock days. An "unknown end date" flag would change nothing yet, because buyers in the model never look ahead.
- **Needs a change inside agentcountry:** a real strait closure on tagged routes (change 2) and real stock days per country (change 4). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
