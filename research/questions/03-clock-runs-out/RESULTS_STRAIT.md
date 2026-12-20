# Results: The Clock Runs Out (strait version)

> **Note added 20 December 2026, after both runs (Claude, scheduled run).** Earlier the same night, a different AI session pre-registered and ran a **separate study of this question** (840 runs, plan `main_strait.json` with `scenario_strait.js`). It was never merged or pushed, and the session that wrote this study did not know about it. Its verdict was **mixed**, the same verdict as this study. It is kept unchanged on the branch `archive/run1-03-strait`. Both studies should be mentioned if either is published: choosing only the one whose verdict you like would be unfair to readers.


**Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**

> **Unvalidated prototype — not a real-world finding.** agentcountry has never been checked against a real event, and the model changes this plan uses (closures, change 2) were drafted overnight and are not yet accepted. Everything below is a statement about what the *model* does, not about the real Strait of Hormuz or real countries.
>
> **The route tags are assumed.** Which routes cross Hormuz was worked out by the `searoute` package between ports an AI picked by hand. Pipelines are treated as sea routes. In the model **every** export of the Middle East node (`MEAST`) and of Saudi Arabia (`SAU`) crosses Hormuz, although in reality some Saudi oil can leave from Yanbu on the Red Sea and some UAE oil from Fujairah, both outside the strait. So a closure in the model is harsher than a real one would be. Stocks are still **the same number of days for every place**.

Plan: `main_strait.json` with `scenario_strait.js` (committed as `bdf5b31` before it was run). Data: `output/main_strait.csv` and `output/main_strait.manifest.json`. Analysis: `analysis/analyze_strait.py` (writes `analysis/clocks_strait.csv`, `analysis/summary_strait.json` and `figures/strait_*.png`). Run it again with `python3 research/questions/03-clock-runs-out/analysis/analyze_strait.py`. The node-shock version is in `RESULTS.md`.

## What was asked

If the Strait of Hormuz closes, how many months can it stay closed before stocks stop protecting the places outside the Gulf? We call that number the **clock**. This time nothing stops producing: tankers on routes through Hormuz simply cannot get through, so Gulf oil is stuck at home.

## What was run

- **420 runs** = 2 data versions (`reported`, `corrected`) x 3 years (2018, 2020, 2022) x 2 closure sizes (`closeSeverity` 0.5 = half the lane closed, 1 = all of it) x 7 closure lengths (`closeMonths` 1, 2, 3, 4, 6, 9, 12) x 5 stock levels (`stockDays` 0, 15, 30, 60, 90 days of normal use, the same for every place).
- Every closure starts in month 2, stays at full strength for `closeMonths` months, then reopens in a straight line over 4 more months. 40 months per run. Same fixed settings as the node-shock version.
- The model needs a "target" for its normal shock. Here it is `MEAST` plus `SAU` with **severity 0**, so nobody loses output; this only makes both Gulf nodes count as "the Gulf" and not as "others".
- The whole plan ran in **10.7 seconds** with 1 worker.

## The rules (fixed before the run)

- **Outcome per run:** `r = lostByOthersChecked / blockedHormuz` = "of the oil that normally crosses Hormuz and was blocked, how much ended up as shortage outside the Gulf". `blockedHormuz` = normal flow on Hormuz routes (about 16,200 to 18,500 thousand barrels a day, 38-41% of all route flow) x the closure level, added over the months. Places with unreliable data are left out of the top number, as before.
- **The clock** = the longest closure length with `r <= 5%` for it and every shorter one (0 if even 1 month fails, "12+" if all pass).
- **Test A:** clock at least 1 / 2 / 3 months with 30 / 60 / 90 days of stocks. 36 checks. Also: with no stocks, the clock is 0.
- **Test B:** a half closure never has a shorter clock than a full closure. 30 checks.
- **Verdict:** *supported* if Test A passes in at least 80% (and in more than half for every year, data version and severity), the clock with no stocks is 0 in at least 10 of 12 groups, and Test B passes in at least 80%. *Not supported* if Test A passes in 50% or fewer. Otherwise *mixed*.
- **Test C (judged on its own):** the strait clock is never longer than the node-shock clock for the same data, year, severity and stocks (15, 30, 60, 90 days; 48 groups). Holds if true in at least 80%, fails if 50% or fewer, else mixed.

## Verdict: **mixed** (by the rules fixed in advance)

| Check | Result | Needed |
|---|---|---|
| Test A: clock >= face value | **36 of 36 (100%)** | at least 80% |
| ...by data version | reported 18/18, corrected 18/18 | more than half each |
| ...by year | 2018 12/12, 2020 12/12, 2022 12/12 | more than half each |
| ...by severity | half 18/18, full 18/18 | more than half each |
| Clock is 0 with no stocks | **6 of 12** (full closure 6/6, half closure 0/6) | at least 10 — **fails** |
| Test B: half-closure clock >= full-closure clock | **30 of 30** | at least 80% |
| Sanity check: clock never falls as stocks rise | never falls | (bug check) |
| **Test C** (own verdict): strait clock <= node-shock clock | **32 of 48 (67%) — mixed** | 80% to hold |

**Why "mixed":** the part "with no stocks the clock is 0" failed for every half closure. That is not because stocks did anything: **a half closure causes no shortage at all in this model, even with no stocks and for 12 months** (`r` = 0 in all 210 half-closure runs). See "The half closure does nothing" below. For full closures, every part of the claim held (Test A 18/18, clock 0 with no stocks 6/6).

## The clock, in months

Strait version. Rows: closure size, data, year. "12+" = never failed within the 12 months tested.

| Closure | Data | Year | 0 days | 15 days | 30 days | 60 days | 90 days |
|---|---|---|---|---|---|---|---|
| half | both | 2018, 2020, 2022 (6 groups) | 12+ | 12+ | 12+ | 12+ | 12+ |
| full | reported | 2018 | 0 | 0 | 1 | 3 | 4 |
| full | reported | 2020 | 0 | 0 | 1 | 3 | 4 |
| full | reported | 2022 | 0 | 0 | 1 | 3 | 4 |
| full | corrected | 2018 | 0 | 0 | 1 | 3 | 4 |
| full | corrected | 2020 | 0 | 0 | 1 | 3 | 4 |
| full | corrected | 2022 | 0 | 0 | 1 | 3 | 4 |
| **required minimum** | | | 0 | 0 | 1 | 2 | 3 |
| *node-shock version, full loss (for comparison)* | | | *0* | *0* | *0-1* | *4-6* | *9-12+* |

All 12 half-closure groups are the same, so they share one row. Every value and every `r`: `analysis/clocks_strait.csv`.

![Clock against days of stocks, strait version](figures/strait_clock_vs_stocks.png)

*Figure 1. The strait clock for every year and data version. The grey step is the minimum the hypothesis asked for. All six lines lie on top of each other.*

![Share of blocked Hormuz oil that becomes shortage outside the Gulf](figures/strait_share_vs_duration_2022.png)

*Figure 2. The outcome `r` against how long the closure lasts, 2022, corrected data. Left: half closure (flat at 0). Right: full closure. The dotted line is 5%.*

![Strait clock against node-shock clock](figures/strait_vs_node_clock.png)

*Figure 3. Each point is one matched group (data, year, size, stocks). Below the dotted line, the strait clock is shorter than the node-shock clock.*

## Key numbers (full closure)

- **With no stocks, about half the blocked Hormuz oil turns into shortage outside the Gulf in the first month** (`r` = 0.51 to 0.52 at 1 month), rising to **0.81 to 0.84** for a 12-month closure. In the node-shock version it was 0.63 to 0.64 at 1 month and *fell* to 0.54 to 0.56 at 12 months.
- **30 days of stocks: clock 1 month** in all 6 groups (`r` at 1 month = 1.2% to 2.0%; at 2 months 9% to 12%).
- **60 days: clock 3 months** in all 6 groups (`r` at 3 months 3.1% to 4.4%, at 4 months 7.1% to 9.0%).
- **90 days: clock 4 months** in all 6 groups (`r` at 4 months 1.8% to 2.7%, at 6 months 5.8% to 7.5%).
- **The clock grows with stocks, but much more slowly than in the node-shock version.** Going from 30 to 90 days takes the strait clock from 1 to 4 months; in the node-shock version it went from about 1 to 9-12+.
- **The year and the data version make no difference to the clock** here (all six full-closure groups agree), while they did in the node-shock version.
- The Gulf itself (`MEAST`, `SAU`) is never short (`lostGulf` = 0 in every run): its oil stays at home.

## The half closure does nothing (a model rule, found by this run)

In agentcountry a route can carry up to **3 times** its normal flow (`routeGrowth` 3, a number with no source). Change 2 cuts a route's **capacity**, not its flow: a route closed by a share `s` can still carry 3 x (1 − s) times its normal flow. For `s` = 0.5 that is 1.5 times the normal flow, so **normal trade fits through a "half-closed" Hormuz and nothing is blocked**. In this model a closure only starts to bite when more than two thirds of the lane is closed (3 x (1 − s) < 1).

The pre-registered outcome still counts half the normal flow as "blocked" in the bottom of `r`, which is why `r` = 0 and the clock is 12+. This is how the rules were written, so the verdict stands as **mixed**. But it says something about the model, not about stocks: **"half closed" in agentcountry does not mean "half the oil gets through"**. A future plan should either close more than two thirds, or the model should cut the route to a share of its *normal* flow. We did not run any extra plan to check other sizes; that would be a new, separately registered plan.

## Comparison with the node-shock version (Test C: mixed, 32 of 48)

| | Node shock (`main.json`) | Strait (`main_strait.json`) |
|---|---|---|
| What stops | MEAST's **production** (14 countries) | **Shipping** on every route tagged `hormuz` (MEAST and SAU exports, plus a few tiny flows into the Gulf) |
| Bottom of `r` | MEAST output lost (1,344 to 1,593 million barrels for a 1-month full loss) | Normal Hormuz flow blocked (1,478 to 1,683 million barrels for a 1-month full closure) |
| Verdict | supported | mixed (half closure blocks nothing) |
| Full loss/closure, clock at 0 / 15 / 30 / 60 / 90 days | 0 / 0 / 0-1 / 4-6 / 9-12+ | 0 / 0 / 1 / 3 / 4 |
| Half loss/closure, clock | 0 / 0-1 / 4 / 9-12+ / 12+ | 12+ everywhere (nothing blocked) |

- **Full closure: Test C holds in 22 of 24 groups.** With 60 or 90 days of stocks, the strait clock is clearly shorter (3 vs 4-6 months, and 4 vs 9-12+). This is what the hypothesis expected: the closure stops Saudi Arabia's exports too, and nothing can be switched to Gulf oil.
- **Two full-closure groups disagree:** 2018 with 30 days of stocks (both data versions): strait clock 1, node-shock clock 0 (`r` at 1 month: 2.0% here against 5.3% there). Not looked into. One possible reason is that the two `r` values have different bottoms, so they are not exactly the same quantity.
- **Half closure: Test C fails in 14 of 24 groups**, all because the half closure blocks nothing (see above).

## Limitations

- **Assumed route tags** (see the box at the top). All MEAST and SAU exports cross Hormuz; no pipeline bypass; pipelines elsewhere are treated as sea routes; hand-picked ports.
- **Capacity headroom.** `routeGrowth` 3 has no source, and it decides how big a closure must be before it bites.
- **Same stocks everywhere.** Real per-country stocks (model change 4, `stocks: "jodi"`) were not used, to keep the comparison with the node-shock version clean.
- **Fixed demand, no prices, no rationing, no look-ahead.** Stocks are never shared with other places.
- **One reopening pattern** (close, then 4 months of reopening).
- **Coarse clock:** only grid values (0, 1, 2, 3, 4, 6, 9, 12+), so "4" means "at least 4, less than 6".
- **Disclosure:** before writing the hypothesis, the AI had read all node-shock results, the Hormuz route flows, and one strait run that is not in this grid (2019, corrected, full closure, 1 month, no stocks, `r` = 0.51). It had **not** seen any half-closure run and did not know about the capacity headroom effect. This is also written in `main_strait.json`.

## Code fingerprint

From `output/main_strait.manifest.json` (git commit `bdf5b31`, no uncommitted changes):

- Lab code fingerprint (result node `result:agentcountry:03-clock-runs-out.main_strait`): `8552697a15218b00feb840a75d07afdb31eb25a43493950ef9c59840fd06b88d`
- Results CSV sha256: `072daa0e7c9dfba074d12a04d6b5304b1f44cbd047dee47779d794aa6c77a6b0`
- `research/questions/03-clock-runs-out/scenario_strait.js`: `e5b156970bf280d6b2a398b460c665741cc1176751692f853e6d00f3685fc44f`
- `projects/agentcountry/simulation/js/model.js`: `873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476` (newer than the node-shock run, because the overnight model changes were merged in between; all 420 node-shock runs were re-computed with this code in a scratch check and matched `output/main.csv` exactly, so the comparison is fair)
- `projects/agentcountry/simulation/js/route-tags.js`: `6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705`
