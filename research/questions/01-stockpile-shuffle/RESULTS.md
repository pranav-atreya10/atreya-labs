# Results: The Stockpile Shuffle (main plan)

> **Note added 20 December 2026, after both runs (Claude, scheduled run).** Earlier the same night, a different AI session pre-registered and ran a **separate study of this question** (288 runs: Hormuz closure or Gulf production loss, release sizes, four sharing rules including `membersFirst`). It was never merged or pushed, and the session that wrote this study did not know about it. Its verdict was **mixed**: the release cut total shortage and helped non-IEA places in almost every pair (Tests 1 and 2), but `needFirst` did not give non-IEA places a larger share of the benefit than `membersFirst` in any of 24 comparisons (Test 3). It is kept unchanged on the branch `archive/run1-01-stockpile-shuffle`. Both studies should be mentioned if either is published: choosing only the one whose verdict you like would be unfair to readers.


> **Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**
> **The model (agentcountry version 4 with the overnight model changes, not yet accepted) is an unvalidated prototype.** Everything below is about the model, not about real countries, the real IEA or the March 2026 release. Nothing here is a finding.

Plan: `main.json` (committed before the run, `adb4a15`). Output: `output/main.csv` (108 runs, manifest next to it). Analysis: `analysis/analyze.py` -> `analysis/groups.csv`, `analysis/summary.json`, `figures/`.

## Set-up in one paragraph
A full closure of the Strait of Hormuz (model change 2, tag `hormuz`, severity 1) for 3, 6 or 12 months, starting at month 2 and reopening over 4 months. Stocks come from JODI stock days (`stocks: "jodi"`), 0 for places without JODI data. With `releaseCase: "iea"`, every IEA-member node (`data/iea-members.json`, ASSUMED region rule) offers 10% of its full stock per month for 6 months from the closure's start (model change 4). Three allocation rules (model change 5): `proRata`, `history`, `needFirst`. Two data versions and three years (2018, 2020, 2022), as in `main_v4.json`. Measures leave out the Gulf (MEAST, SAU) and the places whose data are unreliable that year.

## Verdict: SUPPORTED (by the pre-registered rules)

| Test (per group, 54 groups) | Holds in | Lowest share at any single level |
|---|---|---|
| 1. Total shortage outside the Gulf lower with the release | 54 / 54 (100%) | 100% |
| 2. Non-IEA shortage not higher with the release | 54 / 54 (100%) | 100% |
| 3. Cut at least 25% of the stock released | 50 / 54 (93%) | 78% (year 2018; needFirst) |

Every test is above 80% overall and above half at every level of data, year, allocation and closure length, so the rule gives **supported**. In the model, the release mostly **cuts** shortage; it does not push it onto non-IEA importers. In fact non-IEA places get the larger part of the cut (median 61-69% of the cut, by rule).

Efficiency (cut / released): median 0.40, range 0.02 to 0.52. So even at best, a released barrel cuts shortage by about half a barrel in the model; the rest is used where it does not lower the total (for example by a holder at home, which then draws less of its own stock, or released before or after the worst gap).

## By allocation rule (medians over 18 groups each, million barrels)

| Rule | Cut | Change at IEA | Change at non-IEA | Non-IEA share of cut | Efficiency | Test 3 |
|---|---|---|---|---|---|---|
| proRata | 327 | -137 | -194 | 0.61 | 0.42 | 18/18 |
| history | 286 | -98 | -188 | 0.69 | 0.38 | 18/18 |
| needFirst | 270 | -106 | -145 | 0.64 | 0.32 | 14/18 |

## Where it disagrees (worth reading)
The four groups that fail Test 3 are all **needFirst in 2018**. In the two 12-month closures (both data versions), the release cut the total by only 20-58 million barrels out of about 835 released (836 and 834), and **IEA members ended up worse off** (+21 and +121 million barrels): holders sold stock early, toward the places that were shortest the month before, and had less for themselves later in the long closure. Non-IEA places still gained. This is the "moving" effect the question asked about, but it moves shortage onto the holders, not onto non-members, and only in these settings. The 3-month needFirst groups in 2018 just miss the 25% line (0.24).

## All groups

Million barrels over the whole run, outside the Gulf, checked places only. T0 / T1 = total shortage without / with release; dI, dN = change at IEA / non-IEA places (negative = less shortage).

| data | year | allocation | months | T0 | T1 | released | cut | dI | dN | efficiency | test 3 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| corrected | 2018 | history | 12 | 5337 | 5052 | 767 | 285 | -120 | -165 | 0.37 | yes |
| corrected | 2018 | history | 3 | 1228 | 1065 | 651 | 164 | -43 | -121 | 0.25 | yes |
| corrected | 2018 | history | 6 | 2571 | 2289 | 767 | 283 | -114 | -168 | 0.37 | yes |
| corrected | 2018 | needFirst | 12 | 4636 | 4578 | 836 | 58 | 21 | -79 | 0.07 | no |
| corrected | 2018 | needFirst | 3 | 987 | 790 | 809 | 197 | -108 | -89 | 0.24 | no |
| corrected | 2018 | needFirst | 6 | 2111 | 1856 | 836 | 254 | -106 | -148 | 0.30 | yes |
| corrected | 2018 | proRata | 12 | 5065 | 4713 | 848 | 352 | -157 | -195 | 0.42 | yes |
| corrected | 2018 | proRata | 3 | 1156 | 901 | 765 | 255 | -106 | -149 | 0.33 | yes |
| corrected | 2018 | proRata | 6 | 2383 | 2019 | 848 | 363 | -155 | -208 | 0.43 | yes |
| corrected | 2020 | history | 12 | 4813 | 4404 | 812 | 409 | -123 | -285 | 0.50 | yes |
| corrected | 2020 | history | 3 | 1181 | 932 | 674 | 249 | -56 | -193 | 0.37 | yes |
| corrected | 2020 | history | 6 | 2308 | 1934 | 812 | 373 | -92 | -282 | 0.46 | yes |
| corrected | 2020 | needFirst | 12 | 4432 | 3971 | 883 | 461 | -14 | -447 | 0.52 | yes |
| corrected | 2020 | needFirst | 3 | 919 | 677 | 838 | 242 | -155 | -87 | 0.29 | yes |
| corrected | 2020 | needFirst | 6 | 2027 | 1617 | 883 | 410 | -95 | -315 | 0.46 | yes |
| corrected | 2020 | proRata | 12 | 4514 | 4073 | 892 | 441 | -175 | -266 | 0.49 | yes |
| corrected | 2020 | proRata | 3 | 1035 | 773 | 809 | 262 | -76 | -186 | 0.32 | yes |
| corrected | 2020 | proRata | 6 | 2094 | 1664 | 892 | 430 | -154 | -276 | 0.48 | yes |
| corrected | 2022 | history | 12 | 5367 | 5055 | 689 | 312 | -117 | -195 | 0.45 | yes |
| corrected | 2022 | history | 3 | 1330 | 1137 | 605 | 193 | -54 | -140 | 0.32 | yes |
| corrected | 2022 | history | 6 | 2643 | 2355 | 689 | 288 | -95 | -193 | 0.42 | yes |
| corrected | 2022 | needFirst | 12 | 5018 | 4716 | 752 | 302 | -57 | -245 | 0.40 | yes |
| corrected | 2022 | needFirst | 3 | 1064 | 866 | 721 | 198 | -106 | -92 | 0.28 | yes |
| corrected | 2022 | needFirst | 6 | 2389 | 2063 | 752 | 326 | -120 | -205 | 0.43 | yes |
| corrected | 2022 | proRata | 12 | 5127 | 4797 | 752 | 331 | -140 | -191 | 0.44 | yes |
| corrected | 2022 | proRata | 3 | 1181 | 964 | 693 | 216 | -77 | -139 | 0.31 | yes |
| corrected | 2022 | proRata | 6 | 2425 | 2114 | 752 | 311 | -116 | -195 | 0.41 | yes |
| reported | 2018 | history | 12 | 5343 | 5057 | 758 | 286 | -121 | -165 | 0.38 | yes |
| reported | 2018 | history | 3 | 1237 | 1064 | 647 | 173 | -52 | -121 | 0.27 | yes |
| reported | 2018 | history | 6 | 2579 | 2296 | 758 | 283 | -114 | -169 | 0.37 | yes |
| reported | 2018 | needFirst | 12 | 4608 | 4588 | 834 | 20 | 121 | -141 | 0.02 | no |
| reported | 2018 | needFirst | 3 | 988 | 792 | 806 | 196 | -97 | -99 | 0.24 | no |
| reported | 2018 | needFirst | 6 | 2112 | 1826 | 834 | 286 | -170 | -116 | 0.34 | yes |
| reported | 2018 | proRata | 12 | 5051 | 4711 | 843 | 340 | -142 | -199 | 0.40 | yes |
| reported | 2018 | proRata | 3 | 1159 | 905 | 760 | 253 | -105 | -149 | 0.33 | yes |
| reported | 2018 | proRata | 6 | 2381 | 2019 | 843 | 361 | -146 | -215 | 0.43 | yes |
| reported | 2020 | history | 12 | 4844 | 4452 | 791 | 393 | -124 | -269 | 0.50 | yes |
| reported | 2020 | history | 3 | 1189 | 951 | 652 | 238 | -54 | -184 | 0.36 | yes |
| reported | 2020 | history | 6 | 2335 | 1970 | 791 | 365 | -98 | -266 | 0.46 | yes |
| reported | 2020 | needFirst | 12 | 4400 | 3947 | 878 | 453 | -69 | -384 | 0.52 | yes |
| reported | 2020 | needFirst | 3 | 919 | 682 | 835 | 236 | -151 | -85 | 0.28 | yes |
| reported | 2020 | needFirst | 6 | 2035 | 1600 | 878 | 435 | -148 | -286 | 0.49 | yes |
| reported | 2020 | proRata | 12 | 4525 | 4086 | 882 | 439 | -169 | -270 | 0.50 | yes |
| reported | 2020 | proRata | 3 | 1047 | 788 | 793 | 259 | -79 | -179 | 0.33 | yes |
| reported | 2020 | proRata | 6 | 2101 | 1670 | 882 | 431 | -153 | -278 | 0.49 | yes |
| reported | 2022 | history | 12 | 5368 | 5056 | 690 | 312 | -117 | -194 | 0.45 | yes |
| reported | 2022 | history | 3 | 1332 | 1139 | 608 | 193 | -54 | -140 | 0.32 | yes |
| reported | 2022 | history | 6 | 2644 | 2356 | 690 | 288 | -97 | -191 | 0.42 | yes |
| reported | 2022 | needFirst | 12 | 5019 | 4726 | 753 | 294 | -80 | -214 | 0.39 | yes |
| reported | 2022 | needFirst | 3 | 1062 | 854 | 721 | 209 | -119 | -90 | 0.29 | yes |
| reported | 2022 | needFirst | 6 | 2413 | 2042 | 753 | 371 | -115 | -255 | 0.49 | yes |
| reported | 2022 | proRata | 12 | 5110 | 4786 | 753 | 324 | -135 | -189 | 0.43 | yes |
| reported | 2022 | proRata | 3 | 1181 | 968 | 693 | 213 | -79 | -134 | 0.31 | yes |
| reported | 2022 | proRata | 6 | 2412 | 2099 | 753 | 314 | -121 | -193 | 0.42 | yes |

## Figures
- `figures/change_by_group.png`: change in IEA and non-IEA shortage in every group, one panel per allocation rule.
- `figures/cut_vs_released.png`: released barrels against the shortage cut, with the 25% line of Test 3.

## Sanity checks
`releasedIEA` is 0 in every no-release run, and IEA + non-IEA equals `lostByOthersChecked` in every run (no problems found).

## Caveats (read before using any number)
- Unvalidated prototype; no comparison with the real 2026 release has been made (see `validation/`).
- Route tags are ASSUMED: all MEAST and Saudi exports cross Hormuz (no Yanbu or Fujairah bypass), pipelines are treated as sea routes. The closure is harsher than a real one.
- Stocks: JODI total stocks (not only emergency stocks), every barrel assumed usable, 0 for places that do not report (China, Russia, the Middle East, most of Africa and Latin America). This favours a release helping non-members, because many of them have nothing else to draw. A run where non-members hold stocks too might look different.
- IEA membership: the 2026 list (32 members) applied to all years, mapped to region nodes by an ASSUMED majority rule; the list was not checked line by line against the IEA page (`data/iea-members.json.source.json`).
- The release size (10% of full stock per month for 6 months, 605 to 892 million barrels released, by year and data) does not match the real 400 mb release. `priority` allocation (highest bidder) was not run, because it needs a score per place.
- The AI saw a 4-run 2019 software check (direction: release cuts total, non-IEA gain) before writing the hypothesis; see `hypothesis_status` in `main.json`.
- No randomness, no p-values; 1 mb, 25%, 80% and 50% are judgement calls fixed before running.
