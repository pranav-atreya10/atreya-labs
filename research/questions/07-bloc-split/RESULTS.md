# Results: The Bloc Split (cap vs one world)

**Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**

> **Unvalidated prototype, not a real-world finding.** agentcountry has never been checked against a real event. Everything below says what the *model* does when we split its oil network into blocs. It does not say what real countries would go through.
>
> **The bloc split is an assumption.** It is built from a real, sourced list, but turning that list into model nodes needed a rule we chose. **The cap is not a real embargo**: oil across the bloc line keeps flowing at its normal level; it just cannot grow.

Plan: `main.json` (committed as `623a460` **before** it was run). Data: `output/main.csv` and `output/main.manifest.json` (run committed as `a1625e8`). Analysis: `analysis/analyse_main.py`, which writes `analysis/main_pairs.csv`, `analysis/main_summary.json` and `figures/`. Run it again with `python3 research/questions/07-bloc-split/analysis/analyse_main.py`.

## What was asked

If the world splits into two trade camps, and the same oil outage hits, who runs short? Does the split make the shock worse, better, or just move it around?

## Who is in which bloc (and where that comes from)

- **West** = countries that imposed sanctions on Russia in 2022. We used Russia's own list of "unfriendly" countries from March 2022 (Government Order 430-r), which names the countries that imposed or joined sanctions after the invasion of Ukraine: the 27 EU countries, the USA, UK, Canada, Japan, South Korea, Australia, New Zealand, Norway, Switzerland, Taiwan, Singapore, Iceland, Ukraine, Albania, Andorra, Liechtenstein, Micronesia, Monaco, Montenegro, North Macedonia and San Marino.
  - Sources (both read on 20 December 2026): [Al Jazeera, 8 March 2022](https://www.aljazeera.com/news/2022/3/8/russia-deals-with-unfriendly-countries-require-moscow-approval) and [Wikipedia, "Unfriendly countries and territories list"](https://en.wikipedia.org/wiki/Unfriendly_countries_and_territories_list). Details and licence notes: `data/blocs.sanctions2022.source.json`.
- **East** = Russia only.
- **Unaligned** = everyone else (the "connector" countries). Their routes are never capped.

**The mapping rule.** The model has 40 nodes; 21 of them are regions made of many countries. A standalone country is West if it is on the list. A region is West if **more than half of its member countries** are on the list; otherwise it is unaligned. `analysis/check_blocs.js` re-does this from scratch and checks the file.

| Node | On the list | Bloc |
|---|---|---|
| USA, CAN, GBR, FRA, DEU, JPN, KOR, TWN, AUS | yes | **West** |
| NORDIC (DK FI IS NO SE) | 5 of 5 | **West** |
| BALTIC (EE LV LT) | 3 of 3 | **West** |
| WEUR (AT BE IE LI LU MC NL CH) | 8 of 8 | **West** |
| SEUR (AD IT MT PT SM ES VA) | 6 of 7 | **West** |
| EEUR (BY CZ HU MD PL SK UA) | 5 of 7 | **West** (contains Belarus!) |
| BALKAN (AL BA BG HR GR XK ME MK RO RS SI) | 8 of 11 | **West** |
| RUS | - | **East** |
| MEAST (14 countries incl. Cyprus) | 1 of 14 | unaligned |
| SEASIA (10 countries incl. Singapore) | 1 of 10 | unaligned |
| OCEANIA (13 countries incl. New Zealand, Micronesia) | 2 of 13 | unaligned |
| CHN, IND, BRA, IDN, MEX, SAU, ZAF, TUR, PRK, CASIA, SASIA, EASIA (Hong Kong, Macao), all African, Central/South American and Caribbean regions | 0 | unaligned |

With this split, **13 oil routes cross the bloc line** in every year and data version (all of them between Russia and a West node).

## What was run

- **192 runs** = 2 data versions (`reported`, `corrected`) x 3 years (2018, 2020, 2022) x 4 disrupted places (Russia, Saudi Arabia, USA, Middle East) x 2 sizes of loss (10% and 50% of output) x 2 switching speeds (20% and 80% of an unfilled order moved per month) x 2 bloc modes.
- **Bloc modes:** `off` = one world (the normal model). `cap` = every route between West and East keeps its normal flow but cannot carry more than that, so buyers cannot switch extra orders across the line.
- We did **not** use `drop` (removing cross-bloc routes). In the model, removing routes changes how much Russia and its buyers produce **before** the shock even starts, so it would mix "a different world" with "a different reaction to the same shock".
- Fixed settings (copied from agentcountry's `main_v4.json`): `sellerRule` choice, `sellerStrength` 30, 3% spare output placed evenly (`spareWhere` even, `spareShare` 0.03, `spareResidual` 0.1), the disrupted place cannot use its own spare (`targetSpare` 0), no stocks (`stockDays` 0), `homePriority` 0.5, `returnRate` 0.3, the loss lasts 6 months and is repaired over 4, each run is 30 months.
- The 2022 bloc list is also applied to the 2018 and 2020 networks, as a "what if this split had existed then" assumption.
- The whole plan ran in 3.5 seconds with 1 worker.

## The prediction and the rules (fixed before the run)

- **(A)** When **Russia** is disrupted, the cap changes total shortage by **1% or less**. (The capped routes all touch Russia, and nobody can get extra oil from a disrupted Russia anyway.)
- **(B)** When **Saudi Arabia, the USA or the Middle East** is disrupted, the cap makes shortage at **West places bigger (B1)** and at **unaligned places smaller (B2)**. (West buyers lose their option of switching to Russia, so Russia's spare oil goes only to unaligned buyers, and West buyers crowd onto other sellers.)
- A **pair** = the cap run and the off run with everything else identical. We look at cap minus off.
- B1 holds in a pair if West shortage (reliable places only, shocked node left out) rises by more than 0.1 million barrels. B2 holds if unaligned shortage falls by more than 0.1 million barrels.
- **Supported** if A holds in at least 10/12 of the Russia pairs, B1 and B2 each hold in at least 80% of the other pairs and in more than half of the pairs for every target, year and data version. **Not supported** if A holds in half or fewer, or B1 or B2 holds in 50% or fewer. Otherwise **mixed**.

**One mistake in the plan, found after the run:** `main.json` says there are 48 pairs (12 Russia, 36 others). The grid really has **96 pairs (24 Russia, 72 others)**; severity and switching were each counted once instead of twice. The rules were not changed. Test A's "10 of 12" and "6 or fewer of 12" were read as the same shares (at least 20 of 24; at most 12 of 24). B1 and B2 were already written as percentages, so nothing changes for them.

## Verdict: **NOT SUPPORTED** (by the rules fixed in advance)

| Check | Result | Needed for "supported" | Part verdict |
|---|---|---|---|
| A: Russia shock, cap changes total by 1% or less | **18 of 24** (75%) | at least 20 of 24 | mixed |
| B1: West shortage goes up | **56 of 72** (78%) | 80%, and more than half in every group | mixed |
| ...by target | USA 24/24, Middle East 20/24, **Saudi 12/24** | more than half each | Saudi fails |
| ...by year | 2018 19/24, 2020 19/24, 2022 18/24 | more than half each | ok |
| ...by data | reported 29/36, corrected 27/36 | more than half each | ok |
| B2: unaligned shortage goes down | **24 of 72** (33%) | 80% | **fails** (50% or fewer) |
| ...by target | Middle East 12/24, Saudi 8/24, USA 4/24 | | |

B2 holds in only a third of the pairs, so by the rules the whole hypothesis is **not supported**.

![Prediction B: change in West vs unaligned shortage](figures/fig1_delta_west_vs_unaligned.png)

*Each dot is one pair. If the prediction were right, the dots would sit bottom-right. Most sit to the right (the West does get worse), but many are above the line (unaligned places get worse too), especially when the USA is shocked.*

## What the model actually did

1. **The split barely matters.** Over all 96 pairs, total shortage was 51,489 million barrels with one world and 51,778 with the cap: **+0.6%**. The biggest single change was **+35.5 million barrels (+3.8%)**, for a half loss of US output in 2020 with slow switching.
2. **The West usually gets a bit worse.** West shortage rose in 56 of 72 non-Russia pairs, and in all 24 USA pairs. Where it did not rise, the change was mostly tiny (all 12 Saudi shocks of 10%, and two small Middle East shocks: under 0.1 million barrels). In two Middle East pairs (50% loss, fast switching, corrected data, 2018 and 2020) West shortage actually fell, by 4.9 and 0.3 million barrels.
3. **But the unaligned side usually does not gain.** Unaligned places got less shortage only in 24 of 72 pairs, mostly when the Saudi or Middle East loss was large (50%). For the USA shocks, and for small shocks, unaligned places were often a bit worse off too. So the cap mostly **added** a little shortage, rather than moving it from one camp to the other.
4. **Russia shocks: almost no effect, but not always within 1%.** For half losses the cap changed total shortage by 0.4% or less. For 10% losses with fast switching (6 pairs), the cap **lowered** total shortage by 1.2% to 4.5% (about 0.5 to 1.9 million barrels on totals of 35 to 42). Those 6 pairs are why Test A failed to reach 20 of 24.
5. **Russia's own shortage never changed** (cap minus off = 0 in every pair). *Correction (overnight Run 2, independent number check for the paper): in the raw CSV it changes by at most 0.007 million barrels, only in pairs where another place is disrupted; the 0 came from rounding in the summary file. See `papers/07-bloc-split/NUMBERS_CHECK.md`.*

![Prediction A: Russia shocked](figures/fig2_russia_delta_lost.png)

![Where the shortage goes](figures/fig3_where_shortage_goes.png)

*The bars for off and cap are almost the same height: in this model, capping 13 routes between Russia and the West changes little.*

## Disagreements and things we cannot explain yet

- **Why unaligned places do not gain.** The reasoning "against (B)" in the hypothesis seems to be what happened: West orders pushed off Russian routes pile onto other healthy sellers, which also serve unaligned buyers, so those buyers get rationed too. We have not traced this route by route.
- **Why the cap lowers shortage in small, fast-switching Russia shocks.** One possible reason: during the repair months, buyers cannot over-order from Russia beyond normal flow, which may stop some swamping of Russia as it recovers. This is a guess and has not been checked.
- **Switching speed** did not change the size of the effect in a clear way: the change was larger at 80% switching than at 20% in only 22 to 26 of 48 cases, depending on the measure.

## Limitations

- **The bloc split is an assumption.** It uses Russia's own "unfriendly" list as a stand-in for "countries that sanctioned Russia". That is a list of political positions, not of oil embargoes.
- **The cap is not a real embargo.** In 2022 the EU actually cut Russian crude (from December 2022), and the G7 set a price cap. Here oil keeps flowing across the bloc line at its usual level; only extra switching is blocked.
- **Aggregated regions.** Belarus is inside Eastern Europe, which the majority rule makes West, so Belarus is treated as "West". Cyprus (EU) is inside the unaligned Middle East; Singapore and New Zealand are inside unaligned regions. A different rule (for example weighting by oil trade) could give a different split.
- **East is only Russia.** So only 13 routes cross the line. A bigger East (for example with China) would cap many more routes; the old placeholder list did that and showed bigger effects in the software check, but that list was not sourced.
- Places with unreliable data are left out of the West and unaligned numbers (2018: TUR, TWN, CAN; 2020: TUR, TWN, CARIB; 2022: TUR, TWN, ZAF, OCEANIA, WAFR, CARIB). This takes Taiwan and, in 2018, Canada out of the West numbers.
- No randomness, so no p-values. 0.1 million barrels, 1% and 80% are judgement calls fixed before the run.
- Not checked against Russia's real 2022 oil reallocation (see `validation/README.md`).

## Code fingerprint

- Code fingerprint (lab): `bfc2d0fcac0e2f408629794b9e8e8aef4d39564840b8c5fc3a81965509cafd65`
- Results CSV sha256: `9e185c562ddfc2e001ef63716add63ca22b69080284012e8cdff14cb3aa3dab2`
- Bloc file `data/blocs.sanctions2022.json` sha256: `506b1ccd13e93e424fcfe719d64d2e4fe29ab3b360a1ea93e77245a52273fc56`
- Plan committed before the run in `623a460`; per-file fingerprints in `output/main.manifest.json`.
- Sanity checks passed: every `off` run equals the plain model, and the number of crossing routes is the same in both runs of every pair.
