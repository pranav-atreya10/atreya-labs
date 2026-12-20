# Change log

Newest first. "Passed on" means extra shortage at places that do worse because other buyers switch suppliers.

## Model change 3, new commodities (20 December 2026, afternoon)
Drafted by an AI (Claude) after Pranav uploaded BACI (filtered), FAOSTAT, USDA PSD and JODI-Gas files. **Not accepted.** Explained in `docs/model-changes-overnight.md`, "Change 3".

- New settings `product` (default `"270900"`, crude oil: byte-identical results) and `production` (where output comes from; required for other products): rice `1006` and wheat `1001` (`usda_psd` or `faostat`), LNG `271111` (`jodi_gas` or `trade`), urea `310210`, potash `310420` and HS `811292` (`trade` only, an **assumed** rule; 811292 bundles seven metals and is not gallium).
- `simulation/js/network.js` (`buildNetwork`), `simulation/js/data/*.js`, `src/build_product_network.py`, `data/products/`.
- Amounts use each product's unit (`volumeDivisor`) instead of the fixed `/ 1000` (oil unchanged).
- `stocks: "usda_psd"` for rice and wheat (PSD ending stocks).
- Grades per product (rice, wheat: USDA PSD consumption; LNG: JODI-Gas LNG imports); places graded poor are left out of place conclusions.
- `src/verify_baci_filtered.py`: Pranav's filtered BACI file rebuilds the committed crude network exactly, all 8 years.
- Tests: `simulation/tests/products.test.js` (9), `tests/test_product_network.py` (6).

## Model changes, overnight draft (20 December 2026, branch `overnight/model-changes`)
Drafted by an AI from `research/MODEL_CHANGES.md`. **Not accepted.** Every new setting is off by default, and with it off every result is byte-identical (`simulation/tests/defaults-identical.test.js`). Explained in `docs/model-changes-overnight.md`. No research run uses them.

- **Change 1** `alsoTargets: []`: more places hit by the same shock as `target`. Unknown ids stop the run. Every hit place is left out of "others".
- **Change 2** `closures: []`: lanes that close for a while (`{ tag, severity, startStep, duration, repair }`). Routes carry chokepoint tags from `data/route-tags.json`, computed with the `searoute` package from **assumed** port locations. Closed lanes ship less; sellers keep producing. Unknown tags stop the run.
- **Change 4** `stockDaysByNode: null`, `stocks: "jodi"` (runner) and `release: null` (`{ holders, startStep, steps, perStep }`): stock days by place, and stock holders that sell from their stocks for a while. Frames get `released` when a release is on.
- **Change 5** `allocation: "proRata"` (or `"history"`, `"priority"` with `priorityOf: { ID: score }`, `"needFirst"`): how a short seller shares its exports among buyers.
- **Change 6** `shockKind: "output"` (or `"export"`: only exports fall) and `banRule: null` (`{ peers, theta, k, length, cut, trigger }`): places that ban exports when they are short (or low on stock), or when `k` others already ban. Frames get `banned` when on.
- **Change 7** `demandShock: null` (`{ nodes, jump, startStep, duration, repair }`): demand rises at some places for a while and they order more. Shortage is measured against the shocked demand.
- **Change 8** `termShare: 0` (a number or `{ buyer ID: share }`): part of each route's normal flow is a contract that is filled first and never switched.
- The runner writes a list or object grid value to the CSV as quoted JSON (it would have split it into several columns before). No existing plan does this.

## Version 4.0-draft.3 (20 December 2026, branch `v4-draft`)
The student's decisions on the open questions from draft 2. Not reviewed by a second AI.

**Model**
- New switching rule `sellerRule: "choice"`. Strength decides which sellers get the orders, not how much is moved. `gradual` stays only for comparison.
- Spare capacity: producers outside the Middle East share 10% in both concentrated scenarios (`spareResidual`). The Saudi scenario is now 70/20/10 instead of 70/30/0. The world total is unchanged.
- New outputs `passedOnPerLostBarrel`, `lostOutput` and `spareCoverage`.

**Data**
- Places graded poor are left out of place conclusions in the years they are poor. Before, only Turkey and Taiwan were. The data files did not change.

**Experiments**
- `main_v4.json` cut from 7,776 to 864 runs, with a hypothesis and analysis rules drafted by AI. Approval is off. **Not run.**
- `sensitivity_v4.json` (416 runs) replaces `spare_amount_v4.json` (864). **Not run.**
- Plans can use `"vary"` to change one fixed setting at a time.

**Page**
- Offers the new rule at 3, 30 and 300, and names each year's unreliable places.

## Version 4.0-draft.2 (19 December 2026, branch `v4-draft`)
Fixes after an independent review by a second AI. Findings: `docs/V4_REVIEW.md`.

**Model**
- Gradual rule: a seller that delivers nothing no longer looks healthy again once everybody has left it.
- New output `movedAwayShare`: how much of what buyers tried to move reached a different seller.

**Data**
- New version `low_and_missing`.
- New check for countries exporting over 500 kb/d more than they had. Found: Switzerland 2017, UAE 2023 and 2024, Libya 2023, all in `reported` only.

**Experiment runner**
- Every plan needs a hypothesis and `"approved": true`. The only exception is a software check (2019 only, at most 50 runs). Before, leaving out one line was enough to skip approval.
- Refuses Turkey or Taiwan as the disrupted place, impossible data years, unstated choices, settings that cancel each other, and runs too short to show recovery.
- New outputs `usableSpare`, `movedAwayShare` and `relievedChecked`.
- `main_v4.json`: strengths 3/30/300, `targetSpare` 0 and 1, `low_only` added, Nordic countries dropped. 7,776 runs, **not run**.

**Page**
- Marks Turkey and Taiwan as unreliable, and warns when a year's quantities are impossible.

**Tests**
- Exact hand-worked cases added. 20 deliberate faults were planted and all were caught. 8 of them had slipped past the first set of tests.

**Fixed along the way**
- The baseline's checksum list named a private notes file, so its test would have failed on every fresh copy.
- `regression/changes_2019.csv` had unquoted commas and could not be loaded. A test now loads every published table.

## Version 4.0-draft.1 (19 December 2026, commit `04037c9`)
- **D1** `sellerRule: "gradual"` with `sellerStrength`. The old rule stays the default.
- **D2** Spare capacity by place: `even`, `saudi`, `middle_east`, same world total. `targetSpare` decides whether the disrupted place can use its own.
- **D3** Turkey and Taiwan stay in the network but cannot be named hardest hit. New `...Checked` outputs leave them out.
- **D4** `data/oil_v4/` holds the reported and corrected quantities side by side. `data/oil/` is untouched.
- **D5** "No crude use" is no longer given to places that JODI shows using crude. Affects 6 labels in 2017 to 2024, including Turkey 2018.
- **D6** Unknown settings stop the run. Manifests record the code version and a fingerprint of the results.
- **D7** New grid, with no runs at 0% switching.
- **D8** The skipped test now runs everywhere, on invented files.

## Version 3 (tag `baseline-v3`, commit `6df60b5`)
The baseline. Frozen copy with checksums: `archive/simulator_v3_baseline/`. With version 4's settings off, every result is identical to it.
