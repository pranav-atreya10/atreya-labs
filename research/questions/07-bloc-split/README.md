# The Bloc Split: Does splitting the world into trade camps make an oil shock better or worse?

> **Status: main plan run overnight on 2026-12-20 (192 runs); verdict NOT SUPPORTED. See `RESULTS.md`.** Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. agentcountry is an unvalidated prototype: these are claims about the model, not real countries. Ratings below are the research team's judgment, not results.
> Graph node: `rq:sanc-q8` (look it up with `node lab/graph/graph.js show rq:sanc-q8`).

| | |
|---|---|
| Rank | 7 of 10 |
| Area | sanctions |
| Fits agentcountry | small change |
| Feasibility | Easy-Medium |
| Novelty | Medium-High |
| Test against | Russia 2022 oil reallocation (partial) |
| Data | BACI (HS 2709) |

**In one line:** Compare shortage propagation for identical oil outages under one-world vs two-bloc networks, incl. connector countries

**What has to change in agentcountry:** Add a bloc list that drops or caps cross-bloc routes when the network is built (no such setting exists yet).

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** The IMF has estimated fragmentation's GDP costs ([IMF SDN 2023/001](https://www.imf.org/en/publications/staff-discussion-notes/issues/2023/01/11/geo-economic-fragmentation-and-the-future-of-multilateralism-527266)). It also warns that connector countries' short-term gains may raise their long-run vulnerability ([IMF WP 2025/129](https://www.imf.org/en/publications/wp/issues/2025/06/27/demystifying-trade-patterns-in-a-fragmenting-world-567071)). The shortage side looks little studied: give the same oil outage to a one-world network and a two-bloc network, and see who runs short.

**Data and limits.** BACI crude plus a bloc assignment per country, which is a judgment call that must be stated openly. There is no clean real-world test.

**Architecture fit: small change** (checked against the code: no bloc setting exists yet). It runs on the same crude network. A new bloc list, applied when the network is built, blocks switching (and routeGrowth) across bloc lines, and the experiment runner compares bloc vs no-bloc runs for identical shocks. Connector countries can be left unblocked to see whether they absorb or spread shortage.

**Validation, ratings and novelty check.** Russia's 2022 oil reallocation is a partial check. Feasibility is Easy–Medium and novelty Medium–High for the shortage framing. Check the ESCB fragmentation report and the WTO World Trade Report 2025, neither of which could be read.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **`scenario.js`** caps (`blocs: "cap"`) or removes (`blocs: "drop"`) oil routes that cross a bloc line, and adds shortage-by-bloc columns (`lostWest`, `lostEast`, `lostUnaligned`, `lostWestChecked`, `lostUnalignedChecked`, ...). The setting `blocList` picks the bloc file:
  - `"sanctions2022"`: **`data/blocs.sanctions2022.json`, the sourced bloc list** (below). Used by `main.json`.
  - `"assumed"` (the default): `data/blocs.assumed.json`, the old **placeholder picked by an AI, not sourced**. Kept unchanged only for `smoke.json` and the lab tests (which edit it and expect the smoke results to change).
- **`smoke.json`** and **`smoke.sanctions.json`**: software checks, not results.
- **`main.json`**: the main plan (pre-registered in commit `623a460`, run in `a1625e8`): 192 runs, blocs `cap` vs `off`, targets RUS/SAU/USA/MEAST, years 2018/2020/2022, both data versions. Results and plain-English write-up: **`RESULTS.md`**. Analysis script: `analysis/analyse_main.py`.
- `"drop"` is not used in the main plan: removing routes changes how much countries produce before the shock even starts (the model works production out from trade), so `"cap"` is the clean comparison.
- **Needs a change inside agentcountry:** nothing for the basic comparison. See `research/MODEL_CHANGES.md` for later ideas.

### The bloc list (sourced; the split is still an assumption)

**West** = countries that imposed sanctions on Russia in 2022, taken from Russia's March 2022 "unfriendly countries" list (Order 430-r): sources [Al Jazeera, 8 March 2022](https://www.aljazeera.com/news/2022/3/8/russia-deals-with-unfriendly-countries-require-moscow-approval) and [Wikipedia](https://en.wikipedia.org/wiki/Unfriendly_countries_and_territories_list), both accessed 2026-12-20 (`data/blocs.sanctions2022.source.json`). **East** = Russia only. **Everyone else unaligned.**

**Mapping rule (a judgement call):** a standalone-country node is West if the country is on the list; a region node is West if **more than half of its member countries** are on the list, else unaligned. Checked by `node research/questions/07-bloc-split/analysis/check_blocs.js`.

| Node | On the list | Bloc |
|---|---|---|
| USA, CAN, GBR, FRA, DEU, JPN, KOR, TWN, AUS | yes | West |
| NORDIC (DK FI IS NO SE) | 5/5 | West |
| BALTIC (EE LV LT) | 3/3 | West |
| WEUR (AT BE IE LI LU MC NL CH) | 8/8 | West |
| SEUR (AD IT MT PT SM ES VA) | 6/7 | West |
| EEUR (BY CZ HU MD PL SK UA) | 5/7 | West (includes Belarus) |
| BALKAN (AL BA BG HR GR XK ME MK RO RS SI) | 8/11 | West |
| RUS | - | East |
| MEAST (incl. Cyprus) | 1/14 | unaligned |
| SEASIA (incl. Singapore) | 1/10 | unaligned |
| OCEANIA (incl. New Zealand, Micronesia) | 2/13 | unaligned |
| CASIA, SASIA, EASIA (HK, MO only), NAFR, WAFR, CAFR, EAFR, SAFR, CAMER, CARIB, ANDEAN, SCONE | 0 | unaligned |
| BRA, CHN, IDN, IND, MEX, PRK, SAU, TUR, ZAF | no | unaligned |

### What is data and what is assumed

| Item | Kind | Source |
|---|---|---|
| Which countries were on Russia's March 2022 sanctions ("unfriendly") list | **Data** | Al Jazeera (8 Mar 2022), Wikipedia; see `data/blocs.sanctions2022.source.json` |
| Using that list as "countries that sanctioned Russia" | **Assumed** | our choice (it is Russia's own list, not an embargo list) |
| Region rule: more than half of member countries | **Assumed** | our choice |
| East = Russia only | **Assumed** | our choice |
| Applying the 2022 split to 2018 and 2020 networks | **Assumed** | our choice |
| Cap = normal flow, no growth (`blocCap` 1) | **Assumed** | our choice; not a real embargo |
| Placeholder list `data/blocs.assumed.json` | **Assumed** | AI-picked, unsourced; software checks only |

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [x] Bloc list sourced and added to the lab graph (`dataset:russia-unfriendly-list-2022`, `assumption:agentcountry:bloc-list-sanctions2022`); licences still "not recorded, check"
- [x] Hypothesis for `main.json` drafted by AI (Claude), approved by Pranav Atreya for an overnight run (Pranav to read and own the wording). `plan.draft.json` is left untouched
- [x] No agentcountry change needed: done in `scenario.js`
- [x] Smoke plans and the main plan run through `node lab/run.js` (see `RESULTS.md`)
- [ ] Test against the real event in `validation/` before claiming any finding
