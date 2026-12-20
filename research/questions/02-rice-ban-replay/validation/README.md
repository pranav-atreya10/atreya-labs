# Validation: The Rice Ban Replay

**Real event to test against:** India's rice export restrictions, 20 July 2023 to September/October 2024.

Written on 20 December 2026, **before any run** (the same rules are in `main.json`, "analysis").

1. **What was observed.** On 20 July 2023 India banned exports of non-basmati white rice; with the broken-rice ban (from September 2022) this covered "nearly 45 percent of India's total rice exports" in 2022 ([USDA FAS](https://www.fas.usda.gov/data/india-india-bans-export-non-basmati-white-rice)). The ban was replaced by a minimum export price in September 2024, and price floors and duties were removed in October 2024 ([IFPRI](https://www.ifpri.org/blog/india-lifts-export-restrictions-on-rice/)). IFPRI also says Africa took 65% of India's non-basmati white rice exports in 2022. The outcome used here is each place's total rice imports in BACI (milled equivalent, `data/products/1006-usda_psd/node_flows.csv`, corrected quantities): change from 2022 to the average of 2023 and 2024.
2. **What is compared.** For each importing place (2022 imports at least 1,000 t a day; India and places graded poor left out), the simulated change in imports while the ban is on (`imp_<ID>`) against the observed change, by Spearman rank correlation. The simple rule the model must beat: "a place loses in proportion to its 2022 import share from India" (exposure baseline).
3. **What counts as failing.** The model fails this test unless, in at least 5 of the 8 comparison cells, its best sharing rule beats the exposure baseline by more than 0.10 in rank correlation.

Known weaknesses of the test: yearly data, other things moved rice imports in 2023-24 (El Nino, Indonesian and Philippine buying), re-exports through hubs, and BACI's own quantity problems.
