# Results: The Rice Ban Replay (main plan)

> **Hypothesis drafted by AI (Claude), approved by Pranav Atreya.**
> **The model (agentcountry version 4 with the overnight model changes and model change 3, none accepted yet) is an unvalidated prototype.** Everything below is about the model, not the real rice market. Nothing here is a finding.

Plan: `main.json` (committed before any run, commit `9158684`). Output: `output/main.csv` (24 runs, manifest next to it). Analysis: `analysis/analyze.py` -> `analysis/runs.csv`, `cells.csv`, `places.csv`, `summary.json`, `figures/`.

## Set-up in one paragraph
Rice (product 1006, milled equivalent) on the 2022 network, with production from USDA PSD or FAOSTAT. India's 2023-24 restrictions are an **export-only** shock (production unchanged) of 45% (USDA FAS: the non-basmati white and broken rice bans covered "nearly 45 percent" of India's 2022 rice exports) or 25% (assumed lower case), for 14 months. Three sharing rules (proRata, history, needFirst), with and without USDA PSD stocks. Each run's simulated change in every importing place's imports is compared with the **observed** change in BACI, 2022 to the mean of 2023 and 2024, by Spearman rank correlation over 28 importing places. The rule to beat is "a place loses in proportion to its 2022 import share from India".

## Verdict: NOT SUPPORTED (by the pre-registered rules)

| Part | Rule | Result |
|---|---|---|
| H1: simulated and observed changes line up (rho > 0) | at least 80% of 24 runs | **2 / 24** (fails; this alone makes the verdict "not supported") |
| H2: no rule beats the exposure baseline by more than 0.10 | at least 6 of 8 cells | 6 / 8 (holds) |
| H3: `history` matches best | at least 5 of 8 cells | 5 / 8 (holds) |

**Validation (real-event test, rule written before the runs): the model FAILS.** Its best rule beat the exposure baseline by more than 0.10 in only 2 of 8 cells (5 were needed).

In plain words: in the model, the places whose rice imports fall most are India's big customers (South Asia, Saudi Arabia, East and West Africa, the Middle East). In reality, the places whose imports fell most from 2022 to 2023-24 were China (-64%), South Asia (-49%), the Andean countries and the Caribbean, while Indonesia's imports rose almost nine-fold (+759%) and Brazil's and Southeast Asia's rose too. The rank correlation is close to zero and mostly slightly negative for every rule (median rho: history -0.08, needFirst -0.09, proRata -0.11). **Even the simple exposure rule does not work** (rho -0.06): the 2023-24 changes were driven mostly by things the model does not have (El Nino crop losses and extra buying in Indonesia and the Philippines, China buying less, prices).

## Rank correlation by cell

| production | severity | stocks | proRata | history | needFirst | exposure baseline | best | H2 | H3 |
|---|---|---|---|---|---|---|---|---|---|
| faostat | 0.25 | none | -0.10 | **-0.09** | -0.11 | -0.06 | history | yes | yes |
| faostat | 0.25 | psd | -0.10 | -0.09 | **-0.08** | -0.06 | needFirst | yes | no |
| faostat | 0.45 | none | -0.12 | -0.08 | **0.07** | -0.06 | needFirst | no | no |
| faostat | 0.45 | psd | -0.12 | **-0.08** | -0.13 | -0.06 | history | yes | yes |
| usda_psd | 0.25 | none | -0.10 | **-0.08** | -0.09 | -0.06 | history | yes | yes |
| usda_psd | 0.25 | psd | -0.10 | **-0.08** | -0.08 | -0.06 | history | yes | yes |
| usda_psd | 0.45 | none | -0.12 | -0.08 | **0.04** | -0.06 | needFirst | no | no |
| usda_psd | 0.45 | psd | -0.12 | **-0.08** | -0.12 | -0.06 | history | yes | yes |

The two cells where needFirst "beats" the baseline do so with rho 0.04 and 0.07, which is still essentially no agreement.

![Simulated against observed](figures/simulated_vs_observed.png)
![Rank correlation by cell](figures/rho_by_cell.png)

## Places (usda_psd, severity 0.45, no stocks)
`analysis/places.csv` lists, for each of the 28 importing places: 2022 imports, observed change, India's share of its 2022 imports and the simulated change under each rule. Simulated falls are modest (at most -28%, South Asia under history), because buyers switch to Southeast Asia, Pakistan (in SASIA), the USA and China.

## Checks
- `indiaExportCut` equals the severity in every run (largest difference 0.000): the shock did what it says.
- The importer set (28 places, 2022 imports of at least 1,000 t a day, India left out) was the same for both production sources (no place graded poor in 2022 for rice, except Australia with FAOSTAT, which is below the size limit).

## What this does and does not say
- It says that, **on this test**, the model with any of these sharing rules does not reproduce who lost rice imports in 2023-24, and neither does the simple exposure rule. It cannot tell the sharing rules apart, because the observed changes are dominated by other causes.
- A fairer test would remove demand shifts the model does not have (for example compare only India's former customers, or use monthly data, or the change in imports **from India** rather than total imports). Those were **not** pre-registered and were not run.
- Not run: `priority` (poorest-cut-first) sharing, which needs income data; the "reported" quantities.
- Caveats: yearly data; rice network settings copied from crude oil (assumed); brown and broken rice counted as milled (assumed); re-exports through hubs.

## Sources
- USDA FAS, "India: India Bans the Export of Non-Basmati White Rice": https://www.fas.usda.gov/data/india-india-bans-export-non-basmati-white-rice
- IFPRI, "India lifts export restrictions on rice": https://www.ifpri.org/blog/india-lifts-export-restrictions-on-rice/
