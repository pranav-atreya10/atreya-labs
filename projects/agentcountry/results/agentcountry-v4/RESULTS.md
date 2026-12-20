**Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**

# Results: agentcountry version 4, main experiment and side test

> **The model is an unvalidated prototype.** It has never been checked against a real oil disruption (lab rule 4). Everything below is a statement about **what this computer model does**, not about real countries, real oil markets or real policy. Nothing here is a finding about the world.

This analysis was done by an AI (Claude) overnight on 20 December 2026, while Pranav was asleep. Pranav decided beforehand that the two AI-drafted plans could be approved and run. The AI followed the plans' own "analysis" rules, which were written and committed before any run (commit `31a4f61`). It did not change the hypothesis, the rules, the grid or the model code.

## 1. The question, in plain words

When a big oil producer suddenly loses output, buyers try to get oil from other sellers. That is "switching". Switching cannot make new oil: in this model total demand is fixed. So when a buyer switches, it either uses spare output, or it takes oil that some other buyer normally gets. The second case "passes on" the shortage to someone else.

**The hypothesis (drafted by AI):** easier switching passes on *more* shortage per barrel of lost output when the disruption is *large* (50% of a producer's output) than when it is *small* (10%). The reasoning: a small loss leaves lots of spare output to go round; a large loss uses up the spare, so each extra switched order has to compete with somebody's normal supply.

## 2. How it was measured

| Symbol | Meaning |
|---|---|
| **y** | `passedOnPerLostBarrel`: extra shortage at other places caused by switching, divided by the oil the disrupted place stopped producing. Places with unreliable data are left out of this number (they stay in the model). |
| **E** | Effect of switching = y at 80% switching − y at 20% switching, all else equal. |
| **D** | One comparison = E at a 50% loss − E at a 10% loss, with the same year, disrupted place, data version, seller strength and spare placement. |
| Positive | D > 0.001. This is what the hypothesis predicts. |
| No difference | −0.001 ≤ D ≤ 0.001. Counted as **not** positive. |
| Negative | D < −0.001. |

**The verdict rule, fixed before running:** the main test uses Saudi Arabia (SAU), Russia (RUS) and the USA: 3 places × 3 years × 2 data versions × 3 seller strengths × 3 spare placements = **162 comparisons**. It is

- **supported** if D is positive in at least 80% of them **and** in more than half of them inside every single place, strength, placement, year and data version (each checked separately);
- **not supported** if D is positive in 50% or fewer;
- **mixed** otherwise.

The Middle East region (MEAST, 54 comparisons) is reported separately with the same rule, because its data cannot be checked against JODI. There are no p-values: the model has no randomness, so the runs are not random samples. `spareCoverage` (usable spare ÷ lost output at the worst moment) is used only to describe the results.

## 3. What was run

| | main_v4 | sensitivity_v4 (side test) |
|---|---|---|
| Runs | 864 | 416 |
| Command | `node lab/run.js agentcountry/main_v4 agentcountry/sensitivity_v4 --workers 2` (from the repository root) | same command |
| Grid | data reported/corrected; years 2018, 2020, 2022; places SAU, RUS, USA, MEAST; seller strength 3, 30, 300; spare even/saudi/middle_east; loss 10%/50%; switching 20%/80% | corrected data, strength 30, saudi spare; years 2018, 2022; same 4 places, 2 losses, 2 switching values; 13 changed assumptions, one at a time |
| Fixed | duration 6 months, repair 4, homePriority 0.5, returnRate 0.3, 30 steps, sellerRule choice, spareShare 3%, spareResidual 10%, targetSpare 0, stockDays 0, routeGrowth 3 (model default) | the same, with routeGrowth 3 written out |
| Model code | commit `31a4f61` | commit `31a4f61` |
| Code fingerprint (lab graph) | `2dce47f1a5bb` | `2dce47f1a5bb` |
| CSV sha256 | `4d798024f8916edc739cae77a8948f2e064b5d1be1a91f2b1398269876494fd7` | `d90b8f09db9bc23c90062d1be590ceb91fb2bb41893170eeba7788b89bd40ed5` |

The CSV sha256 values above were recomputed by `analyze.py` and match the ones stored in the manifests.

**One flag to know about:** `main_v4.manifest.json` says `"uncommitted_changes": true`. This is a false alarm. The runner checks `git status` for the path pattern `experiments/*.json`, and that pattern also matches `experiments/output/sensitivity_v4.manifest.json`, which the same run had written a moment earlier (the side test finished first). The model code and both plans were identical to commit `31a4f61` (checked with `git diff`). `sensitivity_v4.manifest.json` says `false`.

## 4. Verdict

### Main test (SAU, RUS, USA): **SUPPORTED**, by the plan's rule

- D was positive in **136 of 162** comparisons (**84.0%**), no difference in 14, negative in 12.
- Every single place, strength, placement, year and data version had more than half positive, so both parts of the rule are met.
- The average effect of switching was E = +0.0007 at a 10% loss and E = +0.0342 at a 50% loss. The median D was +0.0356.

**But it only just passes.** It needed 130 positives for 80% and had 136, so 6 to spare. The tightest part is the USA: 28 of 54 positive, where more than half means at least 28. **If one more USA comparison had not been positive, the verdict would be "mixed".** A verdict that sits this close to a line chosen in advance should be read with care, even though the rule was followed exactly.

### Middle East (MEAST), reported separately: **SUPPORTED** by the same rule

D was positive in **54 of 54** comparisons. The smallest D was +0.0052, the median +0.0454. MEAST's data cannot be checked against JODI, so this part counts for less than the main test.

## 5. What disagrees

The plan says to report every strength and placement, including those that disagree. Here is everything that did not fit the hypothesis well:

1. **The USA in 2018: 0 of 18 positive** (6 negative, 12 no difference). In every 2018 USA case D is close to zero.
2. **The USA at seller strength 3: 6 of 18 positive, 10 negative.** So 10 of the 12 negative comparisons in the whole main test are here.
3. **The USA with spare placed in Saudi Arabia or the Middle East: 8 and 8 of 18 positive**, compared with 12 of 18 for even placement.
4. **Seller strength 3 overall: 77.8% positive**, below 80% (but above half, so the rule still allows it).
5. **Year 2018 overall: 36 of 54 positive**, the weakest year. This is entirely the USA (Saudi Arabia 18 of 18, Russia 18 of 18).

Saudi Arabia and Russia were positive in 108 of their 108 comparisons, in every year, data version, strength and placement.

**What spareCoverage shows (description only):** at a 10% loss the usable spare was on average 1.87× the lost output in the main test, and at a 50% loss 0.37×. So in the large disruptions spare could not cover the loss, which fits the story in the hypothesis. But the USA had similar coverage to Russia (see the tables) and still behaved very differently, so spare coverage alone does not explain where the hypothesis holds. The AI did not investigate why; that would need new, separately planned work.

## 6. Side test (sensitivity_v4)

**Its hypothesis (drafted by AI):** the comparison keeps the same sign when one fixed assumption is changed at a time. The plan says this side test **cannot rescue or replace** the main result.

**The unchanged case** comes from main_v4 rows with corrected data, strength 30, saudi spare, years 2018 and 2022. The AI checked that every fixed setting of the side test matches main_v4. The only extra one is routeGrowth 3, which is also the model's default (`ROUTE_GROWTH = 3` in `oil-network.js`). As a further check, `analyze.py` re-ran these 32 center runs with the side test's own settings (routeGrowth 3 written out): 32 of 32 gave exactly the main_v4 value. In the unchanged case D is positive in 7 of 8 cells; the USA in 2018 is "no difference" (D = -0.000729).

**Result:** of 104 comparisons (13 changed assumptions × 8 cells), **15 changed sign** compared with the unchanged case. **5 of them flipped from positive to negative**; the rest moved into or out of the "no difference" band. 7 of the 15 changes are in the USA 2018 cell, whose unchanged value is already inside that band, so tiny moves change its label.

The full flips (positive ↔ negative):

| Changed assumption | Cell | Unchanged D | New D |
|---|---|--:|--:|
| spareShare = 0.01 | SAU 2022 | +0.040419 | -0.001004 |
| spareShare = 0.05 | RUS 2018 | +0.035541 | -0.018145 |
| spareShare = 0.05 | RUS 2022 | +0.026838 | -0.001311 |
| homePriority = 0 | USA 2022 | +0.009012 | -0.001618 |
| returnRate = 0.1 | SAU 2022 | +0.040419 | -0.011322 |

Every sign change:

| Changed assumption | Cell | Unchanged | New |
|---|---|---|---|
| targetSpare = 1 | USA 2018 | no difference (-0.000729) | negative (-0.001033) |
| stockDays = 10 | RUS 2022 | positive (+0.026838) | no difference (-0.000022) |
| stockDays = 10 | USA 2022 | positive (+0.009012) | no difference (-0.000773) |
| spareShare = 0.01 | USA 2018 | no difference (-0.000729) | positive (+0.025062) |
| spareShare = 0.01 | SAU 2022 | positive (+0.040419) | negative (-0.001004) |
| spareShare = 0.05 | RUS 2018 | positive (+0.035541) | negative (-0.018145) |
| spareShare = 0.05 | USA 2018 | no difference (-0.000729) | negative (-0.001181) |
| spareShare = 0.05 | RUS 2022 | positive (+0.026838) | negative (-0.001311) |
| spareShare = 0.05 | USA 2022 | positive (+0.009012) | no difference (-0.000581) |
| spareResidual = 0 | USA 2018 | no difference (-0.000729) | positive (+0.010333) |
| spareResidual = 0.2 | USA 2018 | no difference (-0.000729) | negative (-0.001755) |
| homePriority = 0 | USA 2018 | no difference (-0.000729) | negative (-0.005203) |
| homePriority = 0 | USA 2022 | positive (+0.009012) | negative (-0.001618) |
| returnRate = 0.1 | SAU 2022 | positive (+0.040419) | negative (-0.011322) |
| duration = 12 | USA 2018 | no difference (-0.000729) | positive (+0.001249) |

- **Less or more spare (`spareShare` 1% or 5%) changed the most:** 6 sign changes, including the biggest flip (Russia 2018 with 5% spare).
- **No sign changes:** homePriority 1, returnRate 0.6, routeGrowth 2 and routeGrowth 5.
- So by its own wording ("keeps the same sign"), the side test's hypothesis does **not** hold: the sign changed in some cells for 9 of the 13 changed assumptions.
- Each assumption was changed alone, at one center, so this says nothing about two changes together or about other centers.

## 7. Figures

![D for every comparison, by place, strength and placement](figures/D_by_target_and_strength.png)

*Each dot is one comparison. Above the grey band is positive. The USA dots sit near zero.*

![E at a 10% and a 50% loss](figures/E_vs_severity.png)

*The effect of switching at a small and a large loss. A line going up means D is positive.*

![Side test signs](figures/sensitivity_signs.png)

*Side test. A black frame marks a sign change compared with the unchanged row.*

## 8. All tables

Numbers are rounded to 4 decimals here. The exact values (6 decimals) are in `tables/*.csv` and `summary.json`. "Share positive" counts no-difference results as not positive.

#### Main test (SAU, RUS, USA): all

| Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|
| 162 | 136 | 14 | 12 | 84.0% | +0.0356 | -0.0090 | +0.0903 | 1.87 | 0.37 |

#### Main test (SAU, RUS, USA): by disrupted place

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| RUS | 54 | 54 | 0 | 0 | 100.0% | +0.0483 | +0.0045 | +0.0903 | 2.20 | 0.44 |
| SAU | 54 | 54 | 0 | 0 | 100.0% | +0.0451 | +0.0082 | +0.0851 | 1.43 | 0.29 |
| USA | 54 | 28 | 14 | 12 | 51.9% | +0.0020 | -0.0090 | +0.0414 | 1.97 | 0.39 |

#### Main test (SAU, RUS, USA): by seller strength

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| 3 | 54 | 42 | 2 | 10 | 77.8% | +0.0217 | -0.0090 | +0.0903 | 1.87 | 0.37 |
| 30 | 54 | 46 | 6 | 2 | 85.2% | +0.0367 | -0.0051 | +0.0804 | 1.87 | 0.37 |
| 300 | 54 | 48 | 6 | 0 | 88.9% | +0.0463 | -0.0005 | +0.0851 | 1.87 | 0.37 |

#### Main test (SAU, RUS, USA): by spare placement

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| even | 54 | 48 | 4 | 2 | 88.9% | +0.0465 | -0.0010 | +0.0903 | 1.96 | 0.39 |
| middle_east | 54 | 44 | 6 | 4 | 81.5% | +0.0236 | -0.0087 | +0.0645 | 1.96 | 0.39 |
| saudi | 54 | 44 | 4 | 6 | 81.5% | +0.0294 | -0.0090 | +0.0851 | 1.68 | 0.34 |

#### Main test (SAU, RUS, USA): by year

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| 2018 | 54 | 36 | 12 | 6 | 66.7% | +0.0360 | -0.0029 | +0.0903 | 1.92 | 0.38 |
| 2020 | 54 | 48 | 0 | 6 | 88.9% | +0.0303 | -0.0090 | +0.0842 | 1.84 | 0.37 |
| 2022 | 54 | 52 | 2 | 0 | 96.3% | +0.0378 | -0.0002 | +0.0775 | 1.84 | 0.37 |

#### Main test (SAU, RUS, USA): by data version

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| corrected | 81 | 68 | 7 | 6 | 84.0% | +0.0371 | -0.0073 | +0.0898 | 1.87 | 0.37 |
| reported | 81 | 68 | 7 | 6 | 84.0% | +0.0347 | -0.0090 | +0.0903 | 1.87 | 0.37 |

#### Middle East (MEAST), separate: all

| Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|
| 54 | 54 | 0 | 0 | 100.0% | +0.0454 | +0.0052 | +0.0659 | 1.00 | 0.20 |

#### Middle East (MEAST), separate: by seller strength

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| 3 | 18 | 18 | 0 | 0 | 100.0% | +0.0254 | +0.0165 | +0.0659 | 1.00 | 0.20 |
| 30 | 18 | 18 | 0 | 0 | 100.0% | +0.0495 | +0.0391 | +0.0584 | 1.00 | 0.20 |
| 300 | 18 | 18 | 0 | 0 | 100.0% | +0.0493 | +0.0052 | +0.0638 | 1.00 | 0.20 |

#### Middle East (MEAST), separate: by spare placement

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| even | 18 | 18 | 0 | 0 | 100.0% | +0.0559 | +0.0438 | +0.0659 | 1.17 | 0.23 |
| middle_east | 18 | 18 | 0 | 0 | 100.0% | +0.0301 | +0.0052 | +0.0584 | 0.66 | 0.13 |
| saudi | 18 | 18 | 0 | 0 | 100.0% | +0.0435 | +0.0180 | +0.0610 | 1.18 | 0.24 |

#### Middle East (MEAST), separate: by year

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| 2018 | 18 | 18 | 0 | 0 | 100.0% | +0.0435 | +0.0165 | +0.0638 | 0.96 | 0.19 |
| 2020 | 18 | 18 | 0 | 0 | 100.0% | +0.0493 | +0.0240 | +0.0629 | 1.06 | 0.21 |
| 2022 | 18 | 18 | 0 | 0 | 100.0% | +0.0496 | +0.0052 | +0.0659 | 0.99 | 0.20 |

#### Middle East (MEAST), separate: by data version

| Group | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|
| corrected | 27 | 27 | 0 | 0 | 100.0% | +0.0464 | +0.0052 | +0.0659 | 1.00 | 0.20 |
| reported | 27 | 27 | 0 | 0 | 100.0% | +0.0442 | +0.0075 | +0.0645 | 1.00 | 0.20 |

#### target x year

| Disrupted place | Year | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RUS | 2018 | 18 | 18 | 0 | 0 | 100.0% | +0.0499 | +0.0045 | +0.0903 | 2.18 | 0.44 |
| RUS | 2020 | 18 | 18 | 0 | 0 | 100.0% | +0.0559 | +0.0106 | +0.0842 | 2.18 | 0.44 |
| RUS | 2022 | 18 | 18 | 0 | 0 | 100.0% | +0.0445 | +0.0163 | +0.0598 | 2.23 | 0.45 |
| SAU | 2018 | 18 | 18 | 0 | 0 | 100.0% | +0.0471 | +0.0249 | +0.0851 | 1.43 | 0.29 |
| SAU | 2020 | 18 | 18 | 0 | 0 | 100.0% | +0.0415 | +0.0082 | +0.0799 | 1.47 | 0.29 |
| SAU | 2022 | 18 | 18 | 0 | 0 | 100.0% | +0.0533 | +0.0230 | +0.0775 | 1.39 | 0.28 |
| USA | 2018 | 18 | 0 | 12 | 6 | 0.0% | -0.0007 | -0.0029 | +0.0007 | 2.14 | 0.43 |
| USA | 2020 | 18 | 12 | 0 | 6 | 66.7% | +0.0051 | -0.0090 | +0.0226 | 1.88 | 0.38 |
| USA | 2022 | 18 | 16 | 2 | 0 | 88.9% | +0.0135 | -0.0002 | +0.0414 | 1.89 | 0.38 |

#### target x sellerStrength

| Disrupted place | Seller strength | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RUS | 3 | 18 | 18 | 0 | 0 | 100.0% | +0.0193 | +0.0045 | +0.0903 | 2.20 | 0.44 |
| RUS | 30 | 18 | 18 | 0 | 0 | 100.0% | +0.0483 | +0.0268 | +0.0804 | 2.20 | 0.44 |
| RUS | 300 | 18 | 18 | 0 | 0 | 100.0% | +0.0559 | +0.0416 | +0.0695 | 2.20 | 0.44 |
| SAU | 3 | 18 | 18 | 0 | 0 | 100.0% | +0.0306 | +0.0082 | +0.0657 | 1.43 | 0.29 |
| SAU | 30 | 18 | 18 | 0 | 0 | 100.0% | +0.0412 | +0.0149 | +0.0659 | 1.43 | 0.29 |
| SAU | 300 | 18 | 18 | 0 | 0 | 100.0% | +0.0559 | +0.0328 | +0.0851 | 1.43 | 0.29 |
| USA | 3 | 18 | 6 | 2 | 10 | 33.3% | -0.0010 | -0.0090 | +0.0404 | 1.97 | 0.39 |
| USA | 30 | 18 | 10 | 6 | 2 | 55.6% | +0.0020 | -0.0051 | +0.0414 | 1.97 | 0.39 |
| USA | 300 | 18 | 12 | 6 | 0 | 66.7% | +0.0061 | -0.0005 | +0.0399 | 1.97 | 0.39 |

#### sellerStrength x spareWhere

| Seller strength | Spare placement | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | even | 18 | 16 | 0 | 2 | 88.9% | +0.0454 | -0.0010 | +0.0903 | 1.96 | 0.39 |
| 3 | middle_east | 18 | 12 | 2 | 4 | 66.7% | +0.0180 | -0.0087 | +0.0281 | 1.96 | 0.39 |
| 3 | saudi | 18 | 14 | 0 | 4 | 77.8% | +0.0124 | -0.0090 | +0.0487 | 1.68 | 0.34 |
| 30 | even | 18 | 16 | 2 | 0 | 88.9% | +0.0478 | -0.0007 | +0.0804 | 1.96 | 0.39 |
| 30 | middle_east | 18 | 16 | 2 | 0 | 88.9% | +0.0331 | -0.0010 | +0.0523 | 1.96 | 0.39 |
| 30 | saudi | 18 | 14 | 2 | 2 | 77.8% | +0.0349 | -0.0051 | +0.0615 | 1.68 | 0.34 |
| 300 | even | 18 | 16 | 2 | 0 | 88.9% | +0.0506 | -0.0005 | +0.0775 | 1.96 | 0.39 |
| 300 | middle_east | 18 | 16 | 2 | 0 | 88.9% | +0.0457 | +0.0006 | +0.0645 | 1.96 | 0.39 |
| 300 | saudi | 18 | 16 | 2 | 0 | 88.9% | +0.0456 | +0.0006 | +0.0851 | 1.68 | 0.34 |

#### target x spareWhere

| Disrupted place | Spare placement | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RUS | even | 18 | 18 | 0 | 0 | 100.0% | +0.0687 | +0.0561 | +0.0903 | 2.03 | 0.41 |
| RUS | middle_east | 18 | 18 | 0 | 0 | 100.0% | +0.0459 | +0.0178 | +0.0632 | 2.28 | 0.46 |
| RUS | saudi | 18 | 18 | 0 | 0 | 100.0% | +0.0349 | +0.0045 | +0.0571 | 2.28 | 0.46 |
| SAU | even | 18 | 18 | 0 | 0 | 100.0% | +0.0465 | +0.0409 | +0.0775 | 2.05 | 0.41 |
| SAU | middle_east | 18 | 18 | 0 | 0 | 100.0% | +0.0328 | +0.0082 | +0.0645 | 1.54 | 0.31 |
| SAU | saudi | 18 | 18 | 0 | 0 | 100.0% | +0.0479 | +0.0289 | +0.0851 | 0.71 | 0.14 |
| USA | even | 18 | 12 | 4 | 2 | 66.7% | +0.0206 | -0.0010 | +0.0414 | 1.80 | 0.36 |
| USA | middle_east | 18 | 8 | 6 | 4 | 44.4% | +0.0006 | -0.0087 | +0.0168 | 2.06 | 0.41 |
| USA | saudi | 18 | 8 | 4 | 6 | 44.4% | +0.0006 | -0.0090 | +0.0186 | 2.06 | 0.41 |

#### MEAST: sellerStrength x spareWhere

| Seller strength | Spare placement | Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | even | 6 | 6 | 0 | 0 | 100.0% | +0.0607 | +0.0471 | +0.0659 | 1.17 | 0.23 |
| 3 | middle_east | 6 | 6 | 0 | 0 | 100.0% | +0.0243 | +0.0165 | +0.0307 | 0.66 | 0.13 |
| 3 | saudi | 6 | 6 | 0 | 0 | 100.0% | +0.0233 | +0.0180 | +0.0254 | 1.18 | 0.24 |
| 30 | even | 6 | 6 | 0 | 0 | 100.0% | +0.0530 | +0.0438 | +0.0565 | 1.17 | 0.23 |
| 30 | middle_east | 6 | 6 | 0 | 0 | 100.0% | +0.0471 | +0.0391 | +0.0584 | 0.66 | 0.13 |
| 30 | saudi | 6 | 6 | 0 | 0 | 100.0% | +0.0467 | +0.0434 | +0.0537 | 1.18 | 0.24 |
| 300 | even | 6 | 6 | 0 | 0 | 100.0% | +0.0568 | +0.0505 | +0.0638 | 1.17 | 0.23 |
| 300 | middle_east | 6 | 6 | 0 | 0 | 100.0% | +0.0257 | +0.0052 | +0.0322 | 0.66 | 0.13 |
| 300 | saudi | 6 | 6 | 0 | 0 | 100.0% | +0.0493 | +0.0394 | +0.0610 | 1.18 | 0.24 |

#### Side test: D for each changed assumption

| Changed assumption | SAU 2018 | RUS 2018 | USA 2018 | MEAST 2018 | SAU 2022 | RUS 2022 | USA 2022 | MEAST 2022 | Sign changes |
|---|---|---|---|---|---|---|---|---|---|
| unchanged (from main_v4) | +0.0601 (+) | +0.0355 (+) | -0.0007 (0) | +0.0435 (+) | +0.0404 (+) | +0.0268 (+) | +0.0090 (+) | +0.0502 (+) | 0 |
| targetSpare = 1 | +0.0533 (+) | +0.0350 (+) | -0.0010 (−) **changed** | +0.0279 (+) | +0.0472 (+) | +0.0266 (+) | +0.0087 (+) | +0.0338 (+) | 1 |
| stockDays = 10 | +0.0604 (+) | +0.0136 (+) | +0.0000 (0) | +0.0228 (+) | +0.0530 (+) | -0.0000 (0) **changed** | -0.0008 (0) **changed** | +0.0347 (+) | 2 |
| spareShare = 0.01 | +0.0100 (+) | +0.1048 (+) | +0.0251 (+) **changed** | +0.0572 (+) | -0.0010 (−) **changed** | +0.0638 (+) | +0.0402 (+) | +0.0230 (+) | 2 |
| spareShare = 0.05 | +0.0632 (+) | -0.0181 (−) **changed** | -0.0012 (−) **changed** | +0.0313 (+) | +0.0417 (+) | -0.0013 (−) **changed** | -0.0006 (0) **changed** | +0.0369 (+) | 4 |
| spareResidual = 0 | +0.0858 (+) | +0.0618 (+) | +0.0103 (+) **changed** | +0.0713 (+) | +0.0638 (+) | +0.0397 (+) | +0.0230 (+) | +0.0833 (+) | 1 |
| spareResidual = 0.2 | +0.0436 (+) | +0.0165 (+) | -0.0018 (−) **changed** | +0.0260 (+) | +0.0322 (+) | +0.0282 (+) | +0.0029 (+) | +0.0350 (+) | 1 |
| homePriority = 0 | +0.0632 (+) | +0.0201 (+) | -0.0052 (−) **changed** | +0.0400 (+) | +0.0570 (+) | +0.0223 (+) | -0.0016 (−) **changed** | +0.0428 (+) | 2 |
| homePriority = 1 | +0.0519 (+) | +0.0260 (+) | +0.0001 (0) | +0.0419 (+) | +0.0380 (+) | +0.0254 (+) | +0.0053 (+) | +0.0603 (+) | 0 |
| returnRate = 0.1 | +0.0197 (+) | +0.0295 (+) | -0.0006 (0) | +0.0433 (+) | -0.0113 (−) **changed** | +0.0180 (+) | +0.0064 (+) | +0.0486 (+) | 1 |
| returnRate = 0.6 | +0.0676 (+) | +0.0358 (+) | -0.0008 (0) | +0.0448 (+) | +0.0454 (+) | +0.0275 (+) | +0.0100 (+) | +0.0521 (+) | 0 |
| duration = 12 | +0.0514 (+) | +0.0565 (+) | +0.0012 (+) **changed** | +0.0518 (+) | +0.0306 (+) | +0.0423 (+) | +0.0118 (+) | +0.0628 (+) | 1 |
| routeGrowth = 2 | +0.0539 (+) | +0.0155 (+) | -0.0009 (0) | +0.0438 (+) | +0.0369 (+) | +0.0200 (+) | +0.0046 (+) | +0.0527 (+) | 0 |
| routeGrowth = 5 | +0.0621 (+) | +0.0621 (+) | -0.0007 (0) | +0.0484 (+) | +0.0410 (+) | +0.0283 (+) | +0.0098 (+) | +0.0523 (+) | 0 |


## 9. Limitations

- **Unvalidated prototype.** The model has not been tested against any real event. Its switching rule, seller strength, spare placement, stocks, route limits and repair time are assumptions without sources (see the project README).
- **AI-drafted hypothesis, AI analysis.** The same kind of AI that wrote much of the model drafted the hypothesis, ran the plans and wrote this report. The AI that drafted the hypothesis had read 2019 results earlier; 2019 is not in these plans for that reason, but full independence cannot be shown.
- **Thresholds are judgement calls.** 80%, "more than half" and 0.001 were fixed before running, but the main verdict is one USA comparison away from "mixed".
- **The rule checks each grouping separately.** It never looks at combinations, so the USA in 2018 (0 of 18 positive) does not affect the verdict.
- **Two points only.** Switching was run at 20% and 80%, losses at 10% and 50%. Nothing can be said about the shape in between.
- **Not independent samples.** Neighbouring years share most of their trade, and both data versions share most of their numbers. Counting comparisons is a description, not a statistical test.
- **Side test is one-at-a-time around one center** (corrected data, strength 30, saudi spare).
- **targetSpare 0 is all or nothing** (see `docs/model-v4.md`), which matters most for the 10% losses.

## 10. How to reproduce

From the repository root:
```
node lab/run.js agentcountry/main_v4 agentcountry/sensitivity_v4 --workers 2
cd projects/agentcountry
python3 results/agentcountry-v4/analyze.py
sha256sum experiments/output/main_v4.csv experiments/output/sensitivity_v4.csv
```
The two sha256 values should equal those in section 3 (the model has no randomness). `analyze.py` needs Python 3 and Node.js; matplotlib only for the figures. It writes `summary.json`, `tables/` and `figures/`, and `tables/tables_for_results.md`, which section 8 is copied from. The rest of this file is filled in from the same numbers by `analyze.py`, using `RESULTS.template.md`; the words were written by the AI.

## Files

| File | What it is |
|---|---|
| `analyze.py` | The analysis script. It also fills in `RESULTS.template.md` to make this file |
| `summary.json` | Every number in this report |
| `tables/main_comparisons.csv` | All 216 comparisons (162 main + 54 MEAST), with y, E, D, sign and spareCoverage |
| `tables/main_breakdown.csv` | Counts by place, strength, placement, year and data version |
| `tables/main_*_x_*.csv` | Two-way breakdowns |
| `tables/sensitivity_comparisons.csv` | Side test, every cell |
| `figures/*.png` | The three figures |
