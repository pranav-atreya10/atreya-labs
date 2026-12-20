# Results: The Clock Runs Out (node-shock version)

**Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**

> **Unvalidated prototype — not a real-world finding.** agentcountry has never been checked against a real event. Everything below is a statement about what the *model* does, not about what real countries would go through.
>
> **This is the "node-shock version", not a real strait closure.** The model cannot close the Strait of Hormuz yet (that needs model change 2 in `research/MODEL_CHANGES.md`). Instead, the whole Middle East node (`MEAST`, 14 countries) loses its oil *production*. And **every place has the same number of days of stocks**; real per-country stocks need model change 4.

Plan: `main.json` (committed as `344352c` before it was run). Data: `output/main.csv` and `output/main.manifest.json`. Analysis: `analysis/analyze.py` (writes `analysis/clocks.csv`, `analysis/summary.json` and `figures/`). Run it again with `python3 research/questions/03-clock-runs-out/analysis/analyze.py`.

## What was asked

If the Middle East's oil stops, how many months can that go on before stocks stop protecting everyone else? We call that number the **clock**. The question is how the clock changes when everyone holds more stocks.

## What was run

- **420 runs** = 2 data versions (`reported`, `corrected`) x 3 years (2018, 2020, 2022) x 2 sizes of loss (`severity` 0.5 = half the output, 1 = all of it) x 7 lengths of the full loss (`duration` 1, 2, 3, 4, 6, 9, 12 months) x 5 stock levels (`stockDays` 0, 15, 30, 60, 90 days of normal use, the same for every place).
- Every loss starts in month 2, stays at full strength for `duration` months, then is repaired in a straight line over 4 more months. Each run is 40 months long.
- Fixed settings (copied from agentcountry's `main_v4.json`): `sellerRule` choice, `sellerStrength` 30, spare output 3% placed evenly (`spareWhere` even, `spareShare` 0.03, `spareResidual` 0.1), the Middle East cannot use its own spare (`targetSpare` 0), `homePriority` 0.5, `returnRate` 0.3, `switching` 0.4.
- The whole plan ran in 9 seconds with 1 worker.

## The rules (fixed before the run)

- **Outcome per run:** `r = lostByOthersChecked / lostOutput`, meaning "of all the oil the Middle East stopped producing, how much ended up as shortage somewhere else". Places with unreliable data are left out of the top number (2018: TUR, TWN, CAN; 2020: TUR, TWN, CARIB; 2022: TUR, TWN, ZAF, OCEANIA, WAFR, CARIB).
- Stocks "still save you" if `r` is at most **5%**.
- **The clock** = the longest duration where `r <= 5%` for that duration and every shorter one. 0 if even 1 month fails. "12+" if all of them pass.
- **Test A:** the clock is at least 1 month with 30 days of stocks, 2 months with 60 days and 3 months with 90 days ("stocks buy at least their face value"). 36 checks. Also, with no stocks the clock is 0.
- **Test B:** a half loss never has a shorter clock than a full loss. 30 checks.
- **Supported** if Test A passes in at least 80% of checks and in more than half for every year, data version and severity, the clock with no stocks is 0 in at least 10 of 12 groups, and Test B passes in at least 80%. **Not supported** if Test A passes in 50% or fewer. Otherwise **mixed**.

## Verdict: **supported** (by the rules fixed in advance)

| Check | Result | Needed |
|---|---|---|
| Test A: clock >= face value | **34 of 36 (94%)** | at least 80% |
| ...by data version | reported 17/18, corrected 17/18 | more than half each |
| ...by year | 2018 10/12, 2020 12/12, 2022 12/12 | more than half each |
| ...by severity | half loss 18/18, full loss 16/18 | more than half each |
| Clock is 0 with no stocks | **12 of 12** | at least 10 |
| Test B: half-loss clock >= full-loss clock | **30 of 30** | at least 80% |
| Sanity check: clock never falls as stocks rise | never falls | (bug check) |

## The clock, in months

Rows: size of loss, data version, year. Columns: days of stocks for every place. "12+" means it never failed within the 12 months tested.

| Loss | Data | Year | 0 days | 15 days | 30 days | 60 days | 90 days |
|---|---|---|---|---|---|---|---|
| half | reported | 2018 | 0 | 0 | 4 | 9 | 12+ |
| half | reported | 2020 | 0 | 1 | 4 | 12+ | 12+ |
| half | reported | 2022 | 0 | 1 | 4 | 12+ | 12+ |
| half | corrected | 2018 | 0 | 0 | 4 | 9 | 12+ |
| half | corrected | 2020 | 0 | 1 | 4 | 12+ | 12+ |
| half | corrected | 2022 | 0 | 1 | 4 | 12+ | 12+ |
| full | reported | 2018 | 0 | 0 | **0** | 4 | 9 |
| full | reported | 2020 | 0 | 0 | 1 | 6 | 12+ |
| full | reported | 2022 | 0 | 0 | 1 | 6 | 9 |
| full | corrected | 2018 | 0 | 0 | **0** | 4 | 9 |
| full | corrected | 2020 | 0 | 0 | 1 | 6 | 12+ |
| full | corrected | 2022 | 0 | 0 | 1 | 6 | 9 |
| **required minimum** | | | 0 | 0 | 1 | 2 | 3 |

The two bold zeros are the only failures of Test A. Full table with every `r` value: `analysis/clocks.csv`.

![Clock against days of stocks](figures/clock_vs_stocks.png)

*Figure 1. The clock for every year and data version. The grey step is the minimum the hypothesis asked for. Points are nudged sideways so they do not hide each other.*

![Share of lost output that becomes shortage elsewhere](figures/share_vs_duration_2022.png)

*Figure 2. The outcome `r` against how long the loss lasts, for 2022 with corrected data. The dotted line is the 5% threshold. Each line is one stock level.*

## Key numbers

- **With no stocks, about 60% of the lost Middle East oil turns into shortage elsewhere** (`r` = 0.58 to 0.64 at 1 month, in every year, data version and severity). The clock is 0 everywhere.
- **With 30 days of stocks and a full loss, the clock is only 0 or 1 month.** In 2018 `r` is already 5.3% at 1 month (fail); in 2020 and 2022 it is 2.0% to 3.1% (pass, but not by much).
- **With 60 days of stocks, a full loss can last 4 to 6 months** before `r` passes 5%; a half loss 9 to 12+ months.
- **With 90 days of stocks, a full loss can last 9 to 12+ months.** At 12 months `r` is 4.0% to 8.7%.
- **The clock grows much faster than the stocks.** Going from 30 to 90 days (3 times the stocks) takes the full-loss clock from about 1 month to 9 or more. Stocks "buy" far more than their face value in this model.

## Why stocks last so long in the model (reading the rules, not proven)

Stocks in the model only fill a place's own gap at home, after trade is decided. But supplier switching (`switching` 0.4, `sellerRule` choice) spreads the Middle East's missing oil across many buyers, so many places each have a small gap and each can use its own stocks for it. A place that is short by 20% of its use can make 90 days of stocks last about 450 days. The real world is less kind: stocks are very uneven, and many countries hold almost none. That is exactly why per-country stocks (model change 4) matter before anyone reads anything real into these numbers.

## What disagrees, or looks odd

1. **2018 with a full loss and 30 days of stocks fails** (both data versions). 2018 has a larger Middle East output in the model (lost output 1,593 million barrels for a 1-month full loss, against 1,344 in 2020), so the same days of stocks cover less of it.
2. **The Middle East itself runs short much sooner.** The sensitivity clock that uses `worstMonth <= 0.005` (which counts the Middle East's own shortage too) is only 2 months for a full loss even with 90 days of stocks (and 0 with 30 days), against 9 to 12+ with the main rule. The main rule looks only at places *outside* the Middle East, as the hypothesis said, but a reader should know this.
3. **The threshold matters.** With a 2% threshold the median clock is 0 / 0 / 3 / 6 / 12+ months for 0 / 15 / 30 / 60 / 90 days; with 10% it is 0 / 1 / 4 / 12+ / 12+. With 5% (the rule) it is 0 / 0 / 4 / 9 / 12+. The verdict uses 5% only, as fixed in advance.
4. **Odd, not tested:** with no stocks and a long loss, `r` is a bit *higher* for a half loss (0.65 to 0.67 at 12 months) than for a full loss (0.54 to 0.56). Part of the reason is that `r` divides by all lost Middle East output, including oil the Middle East would have used itself; how the Middle East shares a smaller loss between home and exports (`homePriority` 0.5) changes how much of it reaches others. Not looked into further.
5. **The test was easy to pass.** The minimum the hypothesis asked for (1 / 2 / 3 months) turned out to be far below the actual clocks. "Supported" here mostly means "stocks are worth at least their face value in this model", not that the hypothesis predicted the size of the effect.

## Limitations

- **Node shock, not a strait closure.** The whole MEAST node stops producing. A real Hormuz closure would leave Middle East oil that goes by other routes (pipelines to the Red Sea and to Fujairah) and would not stop Middle East home use. Needs model change 2.
- **Same stocks everywhere.** Every place has the same `stockDays`. Real stocks differ hugely between countries. Needs model change 4.
- **Fixed demand.** Demand never falls, however short a place is. There are no prices, no rationing and no demand response, so the model cannot show prices doing some of the work.
- **No look-ahead.** Buyers do not know how long the loss will last, and the end date being known or unknown changes nothing in the model.
- **Stocks are never exported or released to others** and refill only from oil that arrives and is not needed.
- **One reopening pattern** (one loss, then 4 months of repair). Close-reopen-close was not run.
- **Coarse clock.** The clock can only take the grid values (0, 1, 2, 3, 4, 6, 9, 12+), so "6" means "at least 6, less than 9".
- **Disclosure:** before writing the hypothesis, the AI saw the smoke check and, by accident while timing the model, the totals of one run that is also in this grid (2022, corrected, full loss, 12 months, 60 days of stocks). This is also written in `main.json`.

## Code fingerprint

From `output/main.manifest.json` (git commit `344352c`, no uncommitted model changes):

- Lab code fingerprint (result node `result:agentcountry:03-clock-runs-out.main`): `1781dc36d5e62afca24047bd6640f0a1521b1623e22ac6ee46553508c1e5948f`
- Results CSV sha256: `94276846fb5247de95ead0bc9e73719c1dc251eadf6bc36545b6cec8ed33b18b`
- `projects/agentcountry/simulation/js/model.js`: `f58f45aa06943870a5b6492207636f07688ae653c7bf0ef5eaeed4ba8c2bee56`
- `projects/agentcountry/simulation/js/metrics.js`: `990e174b91a658bd4e6af09fe3f4655cd659014d2d21ad175688dc52481c4e3c`
- `projects/agentcountry/simulation/tools/experiment.js`: `5cc2dcece194918d3a56df9fc491da243b203c4a33fff46dee799c4e7df3c59d`
- `lab/adapters/agentcountry.js`: `e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81`
- Other files (oil data, network, geography): see the manifest.

## Strait version

Strait version: see RESULTS_strait.md
