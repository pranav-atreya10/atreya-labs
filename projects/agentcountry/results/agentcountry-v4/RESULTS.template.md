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
| Runs | {main_rows} | {sens_rows} |
| Command | `node lab/run.js agentcountry/main_v4 agentcountry/sensitivity_v4 --workers 2` (from the repository root) | same command |
| Grid | data reported/corrected; years 2018, 2020, 2022; places SAU, RUS, USA, MEAST; seller strength 3, 30, 300; spare even/saudi/middle_east; loss 10%/50%; switching 20%/80% | corrected data, strength 30, saudi spare; years 2018, 2022; same 4 places, 2 losses, 2 switching values; 13 changed assumptions, one at a time |
| Fixed | duration 6 months, repair 4, homePriority 0.5, returnRate 0.3, 30 steps, sellerRule choice, spareShare 3%, spareResidual 10%, targetSpare 0, stockDays 0, routeGrowth 3 (model default) | the same, with routeGrowth 3 written out |
| Model code | commit `{main_commit}` | commit `{sens_commit}` |
| Code fingerprint (lab graph) | `{fp_main}` | `{fp_sens}` |
| CSV sha256 | `{main_sha}` | `{sens_sha}` |

The CSV sha256 values above were recomputed by `analyze.py` and match the ones stored in the manifests.

**One flag to know about:** `main_v4.manifest.json` says `"uncommitted_changes": {main_flag}`. This is a false alarm. The runner checks `git status` for the path pattern `experiments/*.json`, and that pattern also matches `experiments/output/sensitivity_v4.manifest.json`, which the same run had written a moment earlier (the side test finished first). The model code and both plans were identical to commit `31a4f61` (checked with `git diff`). `sensitivity_v4.manifest.json` says `{sens_flag}`.

## 4. Verdict

### Main test (SAU, RUS, USA): **{main_verdict}**, by the plan's rule

- D was positive in **{main_pos} of {main_n}** comparisons (**{main_share}**), no difference in {main_none}, negative in {main_neg}.
- Every single place, strength, placement, year and data version had more than half positive, so both parts of the rule are met.
- The average effect of switching was E = {E1} at a 10% loss and E = {E5} at a 50% loss. The median D was {main_med}.

**But it only just passes.** It needed {need80} positives for 80% and had {main_pos}, so {spare80} to spare. The tightest part is the USA: {usa_pos} of {usa_n} positive, where more than half means at least {usa_need}. **If one more USA comparison had not been positive, the verdict would be "mixed".** A verdict that sits this close to a line chosen in advance should be read with care, even though the rule was followed exactly.

### Middle East (MEAST), reported separately: **{meast_verdict}** by the same rule

D was positive in **{meast_pos} of {meast_n}** comparisons. The smallest D was {meast_min}, the median {meast_med}. MEAST's data cannot be checked against JODI, so this part counts for less than the main test.

## 5. What disagrees

The plan says to report every strength and placement, including those that disagree. Here is everything that did not fit the hypothesis well:

1. **The USA in 2018: {usa18_pos} of {usa18_n} positive** ({usa18_neg} negative, {usa18_none} no difference). In every 2018 USA case D is close to zero.
2. **The USA at seller strength 3: {usa3_pos} of {usa3_n} positive, {usa3_neg} negative.** So {usa3_neg} of the {main_neg} negative comparisons in the whole main test are here.
3. **The USA with spare placed in Saudi Arabia or the Middle East: {usa_saudi_pos} and {usa_me_pos} of {usa_saudi_n} positive**, compared with {usa_even_pos} of {usa_saudi_n} for even placement.
4. **Seller strength 3 overall: {s3_share} positive**, below 80% (but above half, so the rule still allows it).
5. **Year 2018 overall: {y18_pos} of {y18_n} positive**, the weakest year. This is entirely the USA (Saudi Arabia {sau18_pos} of {sau18_n}, Russia {rus18_pos} of {rus18_n}).

Saudi Arabia and Russia were positive in {saurus_pos} of their {saurus_n} comparisons, in every year, data version, strength and placement.

**What spareCoverage shows (description only):** at a 10% loss the usable spare was on average {cov1}× the lost output in the main test, and at a 50% loss {cov5}×. So in the large disruptions spare could not cover the loss, which fits the story in the hypothesis. But the USA had similar coverage to Russia (see the tables) and still behaved very differently, so spare coverage alone does not explain where the hypothesis holds. The AI did not investigate why; that would need new, separately planned work.

## 6. Side test (sensitivity_v4)

**Its hypothesis (drafted by AI):** the comparison keeps the same sign when one fixed assumption is changed at a time. The plan says this side test **cannot rescue or replace** the main result.

**The unchanged case** comes from main_v4 rows with corrected data, strength 30, saudi spare, years 2018 and 2022. The AI checked that every fixed setting of the side test matches main_v4. The only extra one is routeGrowth 3, which is also the model's default (`ROUTE_GROWTH = 3` in `oil-network.js`). As a further check, `analyze.py` re-ran these {center_runs} center runs with the side test's own settings (routeGrowth 3 written out): {center_equal} of {center_runs} gave exactly the main_v4 value. In the unchanged case D is positive in {center_pos} of 8 cells; the USA in 2018 is "no difference" (D = {usa18_center}).

**Result:** of {sens_comp} comparisons ({n_var} changed assumptions × 8 cells), **{n_changes} changed sign** compared with the unchanged case. **{n_flips} of them flipped from positive to negative**; the rest moved into or out of the "no difference" band. {n_center_none} of the {n_changes} changes are in the USA 2018 cell, whose unchanged value is already inside that band, so tiny moves change its label.

The full flips (positive ↔ negative):

| Changed assumption | Cell | Unchanged D | New D |
|---|---|--:|--:|
{flip_rows}

Every sign change:

| Changed assumption | Cell | Unchanged | New |
|---|---|---|---|
{change_rows}

- **Less or more spare (`spareShare` 1% or 5%) changed the most:** {ss_changes} sign changes, including the biggest flip (Russia 2018 with 5% spare).
- **No sign changes:** {no_change_list}.
- So by its own wording ("keeps the same sign"), the side test's hypothesis does **not** hold: the sign changed in some cells for {n_var_changed} of the {n_var} changed assumptions.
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

{tables}

## 9. Limitations

- **Unvalidated prototype.** The model has not been tested against any real event. Its switching rule, seller strength, spare placement, stocks, route limits and repair time are assumptions without sources (see the project README).
- **AI-drafted hypothesis, AI analysis.** The same kind of AI that wrote much of the model drafted the hypothesis, ran the plans and wrote this report. The AI that drafted the hypothesis had read 2019 results earlier; 2019 is not in these plans for that reason, but full independence cannot be shown.
- **Thresholds are judgement calls.** 80%, "more than half" and 0.001 were fixed before running, but the main verdict is one USA comparison away from "mixed".
- **The rule checks each grouping separately.** It never looks at combinations, so the USA in 2018 ({usa18_pos} of {usa18_n} positive) does not affect the verdict.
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
| `tables/main_comparisons.csv` | All {all_n} comparisons ({main_n} main + {meast_n} MEAST), with y, E, D, sign and spareCoverage |
| `tables/main_breakdown.csv` | Counts by place, strength, placement, year and data version |
| `tables/main_*_x_*.csv` | Two-way breakdowns |
| `tables/sensitivity_comparisons.csv` | Side test, every cell |
| `figures/*.png` | The three figures |
