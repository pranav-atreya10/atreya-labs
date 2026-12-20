# Results: The Double Squeeze (main plan)

> **Note added 20 December 2026, after both runs (Claude, scheduled run).** Earlier the same night, a different AI session pre-registered and ran a **separate study of this question** (432 runs, lane-closure version; its hypothesis was the opposite one: that closing two lanes together causes at most 10% more shortage than the two closures added up (R <= 1.10)). It was never merged or pushed, and the session that wrote this study did not know about it. Its verdict was **mixed**: 28 of 36 judged groups (78%) had R <= 1.10, just under the 80% needed. That fits this study's finding that the double closure was not worse than the sum. It is kept unchanged on the branch `archive/run1-06-double-squeeze`. Both studies should be mentioned if either is published: choosing only the one whose verdict you like would be unfair to readers.


> **Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**
> The model (agentcountry version 4) is an **unvalidated prototype**. Everything below is about what the model does, **not** about real countries or real straits. No real-event test (rule 4) has been done for this question.

**Verdict by the pre-registered rules: NOT SUPPORTED.** In the model, closing the Strait of Hormuz and Bab-el-Mandeb at the same time did **not** cause more shortage than closing each one alone, added up. In most settings it caused a little **less**: the typical (median) ratio was 0.98, about 2% less.

Two results point the other way, and both are reported below:
- With **half** closures, closing either lane alone caused **no** shortage at all, but closing both together did (9 to 55 million barrels). The pre-registered rules leave these groups out as "too small", so they do not count toward the verdict.
- The second pair, **Malacca + Suez** (exploratory, no hypothesis), was more than additive in **every** counted group (36 of 36, ratio 1.05 to 1.26).

## What was run

- Plan: [`main.json`](main.json), committed before the run (commit `5897b53`). Scenario: [`scenario.js`](scenario.js) turns `pair`, `case`, `closeSeverity` and `closeDuration` into agentcountry's own `closures` setting (model change 2).
- 576 runs = 2 pairs x 4 cases (no closure, A alone, B alone, A and B) x 2 data versions x 3 years (2018, 2020, 2022) x switching 0.2 / 0.8 x closure severity 0.5 / 1 x closure length 3 / 6 / 12 months.
- Fixed settings were copied from `projects/agentcountry/experiments/main_v4.json`. There were no stocks. The "target" (Saudi Arabia) has severity 0, so it loses no output; only the lanes close.
- Closures start at month 2 and reopen in a straight line over 4 months.
- Run time: 22 seconds on one worker. Output: [`output/main.csv`](output/main.csv) and its manifest. Analysis: [`analysis/analyze.py`](analysis/analyze.py), which writes [`analysis/groups.csv`](analysis/groups.csv) (one row per group), [`analysis/summary.json`](analysis/summary.json) and the figures.

## The rules (fixed before the run)

- Shortage S = total shortage over the run at every place except those with unreliable data (million barrels). Extra shortage E = S minus S with no closure.
- For each group (pair, data, year, switching, severity, length): **R = E(both) / (E(A alone) + E(B alone))**.
- R > 1.02 = more than additive. R < 0.98 = less than additive. In between = about additive. If E(A) + E(B) < 1 million barrels, the group is "too small" and is not counted.
- Main pair Hormuz + Bab-el-Mandeb, 72 groups. **Supported** if R > 1.02 in at least 80% of counted groups, AND in more than half of them at every level of every setting, AND at least 75% of groups are counted. **Not supported** if R > 1.02 in 50% or fewer. Anything else is mixed.

## Main pair: Hormuz (A) + Bab-el-Mandeb (B)

| | groups |
|---|---|
| more than additive (R > 1.02) | **3** |
| about additive | 12 |
| less than additive (R < 0.98) | 21 |
| too small (not counted) | 36 (all the half closures) |
| **share more than additive, of 36 counted** | **8%** (supported needs 80%; 50% or less = not supported) |

R in the counted groups: median **0.979**, lowest 0.916, highest 1.033. The median gap E(both) − E(A) − E(B) is **−73 million barrels**: the joint closure caused less than the sum.

The verdict checks: share at least 80%: no. More than half at every level: no. At least 75% of groups counted: no (50%). Share 50% or less: yes. So the verdict is **NOT SUPPORTED**.

### By setting (counted groups only)

| setting | level | counted | more than additive | median R |
|---|---|---|---|---|
| data | corrected | 18 | 2 | 0.977 |
| data | reported | 18 | 1 | 0.979 |
| year | 2018 | 12 | 0 | 0.948 |
| year | 2020 | 12 | 1 | 0.988 |
| year | 2022 | 12 | 2 | 0.979 |
| switching | 0.2 | 18 | 0 | 0.965 |
| switching | 0.8 | 18 | 3 | 1.002 |
| severity | 0.5 | 0 | – | – |
| severity | 1 | 36 | 3 | 0.979 |
| length | 3 months | 12 | 0 | 0.970 |
| length | 6 months | 12 | 0 | 0.973 |
| length | 12 months | 12 | 3 | 0.991 |

All three "more than additive" groups are **full closures lasting 12 months, with easy switching (0.8)**: 2020 corrected (R 1.021), 2022 corrected (1.032) and 2022 reported (1.033). The lowest R (0.916) is 2018, hard switching (0.2), 6 months. In the model, easier switching and longer closures push R up, but R only passes 1.02 at the far end of this grid.

### Every counted group, main pair (extra shortage, million barrels)

| data | year | switching | months | A alone | B alone | both | R | class |
|---|---|---|---|---|---|---|---|---|
| corrected | 2018 | 0.2 | 3 | 1925 | 389 | 2189 | 0.946 | less |
| corrected | 2018 | 0.2 | 6 | 3492 | 633 | 3778 | 0.916 | less |
| corrected | 2018 | 0.2 | 12 | 6510 | 852 | 6857 | 0.932 | less |
| corrected | 2018 | 0.8 | 3 | 1999 | 271 | 2155 | 0.950 | less |
| corrected | 2018 | 0.8 | 6 | 3453 | 288 | 3660 | 0.978 | less |
| corrected | 2018 | 0.8 | 12 | 6347 | 291 | 6650 | 1.002 | about |
| corrected | 2020 | 0.2 | 3 | 1712 | 257 | 1941 | 0.986 | about |
| corrected | 2020 | 0.2 | 6 | 3126 | 415 | 3423 | 0.967 | less |
| corrected | 2020 | 0.2 | 12 | 5850 | 530 | 6221 | 0.975 | less |
| corrected | 2020 | 0.8 | 3 | 1819 | 164 | 1964 | 0.990 | about |
| corrected | 2020 | 0.8 | 6 | 3109 | 166 | 3307 | 1.010 | about |
| corrected | 2020 | 0.8 | 12 | 5690 | 166 | 5980 | 1.021 | **more** |
| corrected | 2022 | 0.2 | 3 | 1867 | 320 | 2120 | 0.970 | less |
| corrected | 2022 | 0.2 | 6 | 3430 | 486 | 3774 | 0.964 | less |
| corrected | 2022 | 0.2 | 12 | 6448 | 610 | 6915 | 0.980 | less |
| corrected | 2022 | 0.8 | 3 | 2008 | 204 | 2145 | 0.970 | less |
| corrected | 2022 | 0.8 | 6 | 3445 | 208 | 3689 | 1.010 | about |
| corrected | 2022 | 0.8 | 12 | 6315 | 209 | 6730 | 1.032 | **more** |
| reported | 2018 | 0.2 | 3 | 1921 | 392 | 2188 | 0.946 | less |
| reported | 2018 | 0.2 | 6 | 3486 | 634 | 3774 | 0.916 | less |
| reported | 2018 | 0.2 | 12 | 6503 | 851 | 6849 | 0.931 | less |
| reported | 2018 | 0.8 | 3 | 1996 | 269 | 2151 | 0.950 | less |
| reported | 2018 | 0.8 | 6 | 3445 | 285 | 3654 | 0.980 | about |
| reported | 2018 | 0.8 | 12 | 6336 | 288 | 6638 | 1.002 | about |
| reported | 2020 | 0.2 | 3 | 1699 | 256 | 1928 | 0.986 | about |
| reported | 2020 | 0.2 | 6 | 3114 | 414 | 3401 | 0.964 | less |
| reported | 2020 | 0.2 | 12 | 5838 | 530 | 6187 | 0.972 | less |
| reported | 2020 | 0.8 | 3 | 1808 | 163 | 1954 | 0.991 | about |
| reported | 2020 | 0.8 | 6 | 3114 | 164 | 3290 | 1.004 | about |
| reported | 2020 | 0.8 | 12 | 5704 | 165 | 5967 | 1.017 | about |
| reported | 2022 | 0.2 | 3 | 1871 | 320 | 2123 | 0.969 | less |
| reported | 2022 | 0.2 | 6 | 3435 | 488 | 3773 | 0.962 | less |
| reported | 2022 | 0.2 | 12 | 6451 | 612 | 6914 | 0.979 | less |
| reported | 2022 | 0.8 | 3 | 1998 | 204 | 2162 | 0.981 | about |
| reported | 2022 | 0.8 | 6 | 3452 | 208 | 3694 | 1.009 | about |
| reported | 2022 | 0.8 | 12 | 6316 | 209 | 6741 | 1.033 | **more** |

![R for every counted group](figures/ratio_by_group.png)

![Sum of singles vs joint, 2022](figures/singles_vs_joint_2022.png)

## Half closures (not counted by the rules)

In all 36 half-closure groups of the main pair, Hormuz half closed alone and Bab-el-Mandeb half closed alone each caused **exactly 0** extra shortage. Both half closed together caused **9 to 55 million barrels**. For Malacca + Suez, the numbers were 0 alone and 1.5 to 8 together. By the pre-registered rule these groups are "too small" (E(A) + E(B) < 1), so they are left out of the verdict. They are reported here because they point the other way.

**Why, from the model's rules (an explanation written after seeing the results, not a test):** a route can carry up to **3 times** its normal flow (`ROUTE_GROWTH = 3` in `oil-network.js`, an assumption with no source). A route through one half-closed lane can still carry 1.5 times its normal flow, so nothing is cut. A route through **both** lanes keeps 0.5 × 0.5 = 25% of its room, which is 0.75 of its normal flow, so it is cut. This only happens on routes tagged with both lanes. So this "more than additive" effect comes from the route-room assumption and from the rule that closures multiply. It does not come from buyers running out of places to switch to.

![Half closures](figures/half_closures_joint_only.png)

## Second pair: Malacca (A) + Suez (B), exploratory

No hypothesis was written for this pair, so it gets no verdict. With the same rules: 36 counted, **36 more than additive**, 0 about, 0 less, and 36 half closures too small. R median **1.089**, lowest 1.054, highest 1.257. R is higher with easy switching (median 1.131 at 0.8, 1.072 at 0.2) and with longer closures (1.069, 1.080 and 1.118 for 3, 6 and 12 months). By year: 2018 1.151, 2020 1.108, 2022 1.074.

**Important caveat:** in the route tags, **Suez and Bab-el-Mandeb mark exactly the same routes** (B alone gives identical numbers in both pairs). So this pair is really "Malacca + the Red Sea".

## Why might the two pairs differ? (a guess, not tested)

Routes tagged with both lanes are cut in each single closure but only once in the joint closure. That pushes R below 1. For Hormuz + Bab-el-Mandeb, those routes carry 5% to 8% of normal trade (`flowShareBoth`: 7.8% in 2018, 4.8% to 4.9% in 2020, 5.6% to 5.7% in 2022). For Malacca + Suez they carry only 1.5% to 2.1%. The year with the most overlap (2018) has the lowest R for the main pair. This fits the "double counting" force that the hypothesis named as the force against it. The model does not record why each barrel went short, so this is a reading of the pattern, not a measured cause.

## Sanity check

S with no closure was 0 in every group, and the same for every severity and length, as it should be.

## What this does not show

- **This is not a real-world finding.** The model has not passed any real-event test. The 2026 Hormuz + Red Sea test in `validation/` has not been written or run.
- **The route tags are assumptions** (model change 2). They are sea paths from the `searoute` package between ports hand-picked by an AI. Pipelines are treated as sea routes (Canada–USA, Druzhba, Russia–China, and Saudi Arabia's East-West pipeline to Yanbu). All Saudi and Middle East exports cross Hormuz. Tanker size is ignored. Suez and Bab-el-Mandeb tag the same routes.
- Route room (3 times normal flow) is an assumption, and it drives the half-closure result.
- There are no stocks. The grid has only two closure severities, three lengths and two switching levels. There is no randomness, so there are no p-values.
- The shortage measure leaves out places with unreliable data that year, as in the other questions.

## What the AI had seen before writing the hypothesis

The AI had seen the model code, the change-2 documentation, a count of route tags, and the 2019 software check (`output/smoke.csv`). In that check, the main pair's ratio was 1.02 and Malacca + Suez's was 1.14. This is recorded in the `hypothesis_status` of `main.json`.

## Problems found in the lab tools (not fixed here)

`lab/run.js` writes a list of objects in a plan's grid as `[object Object]` in the CSV (agentcountry's own `experiment.js` writes quoted JSON instead). That is why this question uses `scenario.js` instead of putting `closures` directly in the grid. Also, the lab runner refuses any plan that has a `needs_hypothesis` entry, because it treats it as a version 3 plan. So `main.json` has no `needs_hypothesis` entry. The version 4 runner already requires a hypothesis and `"approved": true`.
