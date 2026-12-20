# Results: The Clock Runs Out (strait version)

**Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**

> **Unvalidated prototype — not a real-world finding.** agentcountry has never been checked against a real event. Everything below is a statement about what the *model* does, not about what real countries would go through.
>
> **This uses two model changes that Pranav has not accepted yet** (change 2, route closures, and change 4, per-country stocks; `projects/agentcountry/docs/model-changes-overnight.md`). **Which routes cross Hormuz rests on ASSUMED port choices** (`projects/agentcountry/data/route-tags.json`): every Saudi and every "Middle East" export crosses the strait, with no pipelines around it.

This is a **second, separate study** next to the node-shock version (`main.json`, `RESULTS.md`). Nothing in the node-shock plan, its results or its verdict was changed.

Plan: `main_strait.json` (committed as `7011564` before it was run). Scenario: `scenario_strait.js`. Data: `output/main_strait.csv` and `output/main_strait.manifest.json`. Analysis: `analysis/analyze_strait.py` (writes `analysis/clocks_strait.csv`, `analysis/summary_strait.json`, `analysis/compare_node_strait.csv` and `figures/strait_*.png`). Run it again with `python3 research/questions/03-clock-runs-out/analysis/analyze_strait.py`.

## What was asked

If the Strait of Hormuz is shut, how many months can that go on before stocks stop protecting the places outside the Gulf? We call that number the **clock**, as in the node-shock version.

The difference: in the node-shock version the whole Middle East **stopped producing**. In a strait closure the Gulf **keeps producing**, but its oil cannot get out. So "lost output" does not exist here. The strait version measures the oil that **normally passes the strait and could not**, instead.

## What was run

- **840 runs** = 2 data versions x 3 years (2018, 2020, 2022) x 2 closure sizes (`closureSeverity` 0.5 = half the normal Hormuz flow cannot pass, 1 = none can) x 7 closure lengths (`closureMonths` 1, 2, 3, 4, 6, 9, 12) x 2 stock rules x 5 stock levels (`stockDays` 0, 15, 30, 60, 90).
- The two stock rules:
  - **uniform**: every place holds `stockDays` days of its normal use (like the node-shock version).
  - **jodi**: places that report stocks to JODI hold the days they report (for example Japan 127 to 151, India 9 to 12, Korea 36 to 45). The 18 or 19 places that report nothing (among them China, Russia, the Middle East, South and South-East Asia, most of Africa and Latin America) hold `stockDays`.
- The closure starts in month 2, stays at full strength for `closureMonths` months, then reopens in a straight line over 4 more months. Each run is 40 months.
- Fixed settings copied from `main.json` (`sellerRule` choice, `sellerStrength` 30, spare 3% placed evenly, `homePriority` 0.5, `returnRate` 0.3, `switching` 0.4). agentcountry needs a "disrupted place" for every run, so `MEAST` is named with a shock of size 0: nobody loses any output.
- **One fix in the scenario (`hormuzRoom` "flow")**: every route through Hormuz gets capacity = its normal flow. Without it, a "half closure" does nothing at all in the model (see "A model problem" below).
- The whole plan ran in 21 seconds with 1 worker.

## The rules (fixed before the run)

- **Outcome per run:** `r` = shortage outside the Gulf / oil blocked at Hormuz.
  - Shortage outside the Gulf: total shortage over the whole run at every place except Saudi Arabia (`SAU`) and the Middle East node (`MEAST`), leaving out places with unreliable data that year.
  - Oil blocked: the normal flow on Hormuz routes that the closure stops, added over the run.
- Stocks "still save you" if `r` is at most **5%**. **Clock** = the longest closure where `r <= 5%` for it and every shorter one (0 if 1 month fails, "12+" if all pass).
- **Test A** (uniform stocks): clock at least 1 / 2 / 3 months with 30 / 60 / 90 days ("face value"). 36 checks. Passes with at least 80% and more than half in every year, data version and severity.
- **Test B** (JODI stocks, none where none are reported): clock 0. 12 groups. Passes with at least 10.
- **Test C**: at 60 and 90 days, the JODI clock is no longer than the uniform clock. 24 checks. Passes with at least 80%.
- **Supported** if all three pass, **mixed** if two pass, **not supported** if one or none.

## Verdict: **mixed** (by the rules fixed in advance)

| Check | Result | Needed | Pass? |
|---|---|---|---|
| Test A: clock >= face value, uniform stocks | **24 of 36 (67%)** | at least 80% | **no** |
| ...by severity | half closure 18/18, **full closure 6/18** | more than half each | no |
| ...by data version | reported 12/18, corrected 12/18 | more than half each | yes |
| ...by year | 2018 8/12, 2020 8/12, 2022 8/12 | more than half each | yes |
| ...by stock days (reported only) | 30 days 6/12, 60 days 6/12, 90 days 12/12 | | |
| Test B: JODI stocks, none elsewhere, clock 0 | **12 of 12** | at least 10 | yes |
| Test C: JODI clock <= uniform clock at 60/90 days | **24 of 24** | at least 80% | yes |
| Sanity: clock never falls as stocks rise | never falls | (bug check) | ok |
| Gulf's own shortage | 0 in every run | expected near 0 | ok |

The hypothesis expected Test A's failures, if any, only for a **full closure with 30 days** of stocks. They came there **and** at **60 days**: with a full closure, 60 days of stocks for everyone protect only 1 month, not 2. Every half-closure check passed.

## The clock, in months

Both data versions give the **same clock** in every group, so they share a row.

| Closure | Stocks | Year | 0 days | 15 days | 30 days | 60 days | 90 days |
|---|---|---|---|---|---|---|---|
| half | uniform | 2018 | 0 | 0 | 2 | 6 | 12+ |
| half | uniform | 2020 | 0 | 0 | 2 | 6 | 12+ |
| half | uniform | 2022 | 0 | 0 | 2 | 6 | 9 |
| full | uniform | 2018 | 0 | 0 | **0** | **1** | 3 |
| full | uniform | 2020 | 0 | 0 | **0** | **1** | 3 |
| full | uniform | 2022 | 0 | 0 | **0** | **1** | 3 |
| half | JODI (+ days where none reported) | 2018 | 0 | 0 | 0 | 0 | 0 |
| half | JODI | 2020 | 0 | 1 | 1 | 1 | 1 |
| half | JODI | 2022 | 0 | 0 | 0 | 0 | 0 |
| full | JODI | 2018, 2020, 2022 | 0 | 0 | 0 | 0 | 0 |
| **face value (Test A)** | | | 0 | 0 | 1 | 2 | 3 |

Bold = the Test A failures. Every `r` value: `analysis/clocks_strait.csv`.

![Clock against days of stocks, strait version](figures/strait_clock_vs_stocks.png)

*Figure 1. The clock for every year and data version. Top: same stocks everywhere. Bottom: JODI stocks, with the days on the x-axis only for places that report none. The grey step is the face value.*

![Share of blocked oil that becomes shortage outside the Gulf](figures/strait_share_vs_duration_2022.png)

*Figure 2. `r` against closure length, 2022, corrected data, full closure. Left: uniform stocks. Right: JODI stocks. The dotted line is the 5% threshold.*

## Key numbers

- **A full closure blocks 1,520 to 1,680 million barrels for a 1-month closure** (with the 4 reopening months), and 7,100 to 7,850 for 12 months: about 17 to 18.5 million barrels a day of normal flow, about a quarter of all crude use outside the Gulf.
- **With no stocks, 95% to 97% of the blocked oil becomes shortage outside the Gulf** in a 1-month full closure (82% to 84% in a half closure). In the node-shock version the same share was about 60%. The Gulf itself is never short.
- **Same stocks everywhere, full closure: 30 days protect 0 months, 60 days 1 month, 90 days 3 months.** With 30 days, `r` is already 19% to 23% at 1 month.
- **Same stocks everywhere, half closure: 30 days protect 2 months, 60 days 6, 90 days 9 to 12+.**
- **With the stocks countries actually report to JODI, the clock is 0** in 52 of 60 JODI groups, and still in 10 of 12 **even if every place that reports nothing is given 90 days.** In a full closure `r` never falls below 11% (2020) to 19% (2018), whatever the fallback. Only 2020 with a half closure gets 1 month.
- **Why** (one diagnostic run, 2022, corrected, full closure for 3 months, looked at after the analysis; not part of the rules): with 90 days everywhere, almost all shortage outside the Gulf is in Japan (123 of 124 million barrels). With JODI stocks and 90 days for the rest, shortage is 811 million barrels, mostly India (329, it reports 10 days), Korea (136), southern Europe (100), Taiwan (93, left out of the checked total that year) and western Europe (88).

## Compared with the node-shock version (descriptive, changes neither verdict)

| | Node-shock version (`main.json`) | Strait version (`main_strait.json`) |
|---|---|---|
| What happens | the whole Middle East node stops producing | the Gulf keeps producing, but Hormuz routes cannot carry oil |
| Outcome | others' shortage / lost Middle East output | shortage outside SAU + MEAST / oil blocked at Hormuz |
| Who is hit | everyone except MEAST (SAU can still export) | everyone except SAU and MEAST (both are cut off) |
| `r`, no stocks, 1 month, full | 0.58 to 0.64 | 0.95 to 0.97 |
| Clock, full, 30 / 60 / 90 days (uniform) | 0-1 / 4-6 / 9-12+ | 0 / 1 / 3 |
| Clock, half, 30 / 60 / 90 days (uniform) | 4 / 9-12+ / 12+ | 2 / 6 / 9-12+ |
| Verdict by its own rules | supported | mixed |

- **The strait clock is never longer than the node-shock clock** (60 of 60 matched pairs; `analysis/compare_node_strait.csv`, Figure 3). This was an expectation written before the run, not part of the verdict.
- **The two "severities" are not the same shock.** 0.5 in the node-shock version = half of MEAST's output is lost; 0.5 here = half the normal Hormuz flow cannot pass, from Saudi Arabia too.
- Why the strait version is harsher in the model: Saudi Arabia is cut off as well (all its exports cross Hormuz in the assumed tags), the Gulf's own spare output is useless, and none of the blocked oil is "absorbed" by the Middle East's own use, as happened in the node-shock version.

![Node-shock clock against strait clock](figures/strait_vs_node_clock.png)

*Figure 3. Each point is one data version, year, severity and stock level. Points below the dotted line have a shorter clock in the strait version. Points are nudged so they do not hide each other.*

## What disagrees, or looks odd

1. **Test A failed at 60 days for a full closure**, which the hypothesis did not expect. The reason shows in the uniform-90-days diagnostic: Japan gets 87% to 95% of its crude through Hormuz, so its gap is close to its whole use and its stocks last about their face value. Then the 4 reopening months add more shortage, and the 5% bar is passed.
2. **2020 is the only year where a half closure with JODI stocks gets a clock of 1** (`r` 3.9% at 1 month against 6.3% to 6.8% in 2018 and 2022).
3. **Above 30 days, the fallback hardly matters with JODI stocks.** Going from 30 to 90 days for the places that report nothing barely changes `r`, because the shortage is in places that *do* report, but report few days (India, Korea, southern and western Europe).
4. **The threshold matters, but not for the JODI result.** Median clocks with uniform stocks (0 / 15 / 30 / 60 / 90 days): 2% threshold 0 / 0 / 0.5 / 2 / 4; 5% (the rule) 0 / 0 / 1 / 3.5 / 6; 10% 0 / 0 / 1.5 / 4.5 / 8. With JODI stocks the median is 0 at 2% and 5%, and at most 1 at 10%. The clock that asks for no month above 0.5% shortage outside the Gulf gives 0 / 0 / 0.5 / 2 / 3 (uniform) and 0 everywhere (JODI).
5. **Test C was easy.** With JODI stocks the clock is almost always 0, so "no longer than uniform" could hardly fail.

## A model problem found while building this (not a result)

agentcountry's closure (change 2) caps a closed route at **capacity x share open**, and capacity is **3 x the normal flow**. So in the unchanged model a closure smaller than 2/3 blocks **nothing**: a "half closure" still lets 1.5 times the normal flow through. This was found by reading `model.js` and `oil-network.js` before any run, and confirmed by the software check `smoke_strait.json` (2019): with `hormuzRoom` "model", a half closure gave zero shortage everywhere; a full closure gave less shortage than with "flow", because the reopening months let up to 3 x the flow through early. The scenario sets the capacity of every Hormuz route to its normal flow, so that `closureSeverity` means "share of the normal flow that cannot pass". Written for Pranav in `notes/strait-version.md`.

## Limitations

- **Assumed route tags.** Every Saudi and "Middle East" export crosses Hormuz. In reality the East-West pipeline (to Yanbu on the Red Sea) and the Habshan-Fujairah pipeline (UAE) can move several million barrels a day around the strait, and Oman's ports are outside it. The model cannot tell pipelines from tankers.
- **The Gulf is SAU + MEAST.** MEAST is 14 countries, some outside the Gulf; they are all treated as behind the strait.
- **JODI stocks are taken at face value**, as if every reported barrel could be used. Places that report nothing get the swept fallback, not a real number; China's large stocks are not in JODI.
- **Stocks are only used at home**, never sold or released to others (no IEA-style release in this plan; change 4's `release` was not used), and refill only from oil that arrives and is not needed.
- **Fixed demand, no prices.** Nobody uses less oil because it is expensive.
- **No look-ahead.** Buyers do not know when the strait will reopen.
- **One reopening pattern** (straight line over 4 months). Close-reopen-close was not run.
- **Coarse clock**: it can only take the grid values (0, 1, 2, 3, 4, 6, 9, 12+).
- **Capacity fix**: Hormuz routes cannot carry more than their normal flow in this plan, even after the closure. Nobody wants them to in a closure, but it is a change from the unchanged model.
- **Disclosure:** before writing the hypothesis, the AI had seen the node-shock results of this question and computed input facts from the network files (Hormuz flows, each place's Hormuz share, spare output, JODI stock days). No strait run had been made. The software check `smoke_strait.json` (2019, 48 runs) was run **after** the plan was committed and before the main run; it showed, among other things, that a 1-month full closure with 30 days of uniform stocks gave `r` = 0.19 in 2019. The diagnostic run in "Key numbers" was made after the analysis.

## Code fingerprint

From `output/main_strait.manifest.json` (git commit `7011564`, no uncommitted model changes):

- Lab code fingerprint (result node `result:agentcountry:03-clock-runs-out.main_strait`): `a44bae3fead7b8588eac4035973941a2e601f582033afe6b3265d4b85647fe49`
- Results CSV sha256: `0c5aaa867defc5bc4397e1c4f71174d502540506b72b5ef7b0122fe3d93334ff`
- `research/questions/03-clock-runs-out/scenario_strait.js`: `4cd0cb6813ca5b39b08471c2cb1b4c6d646d53c01215a03acde131f9e44758b7`
- `projects/agentcountry/simulation/js/model.js`: `873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476`
- `projects/agentcountry/simulation/js/metrics.js`: `2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf`
- `projects/agentcountry/simulation/js/route-tags.js`: `6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705`
- `projects/agentcountry/simulation/tools/experiment.js`: `033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba`
- `lab/adapters/agentcountry.js`: `e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81`
- Other files (oil data, network, geography): see the manifest.
