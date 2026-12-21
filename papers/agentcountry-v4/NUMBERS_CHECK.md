# Independent number check: agentcountry v4 paper

Checked on 20 December 2026 during the unattended overnight run, by a separate Claude (Opus 5.5) agent that did not write the paper, `make_tables.py` or `analyze.py`. Pranav Atreya has not reviewed this check yet.

**How to rerun:** from the repository root, `python3 papers/agentcountry-v4/check_numbers.py`. It needs only the standard library and exits with code 1 if any check fails. The script reads only the raw CSVs, the plan files, the manifests, the lab graph, `main.tex`, `tables/*.tex` and the figure files. It does not import `make_tables.py`. It reads `summary.json` only for one extra agreement check at the end, and takes no values from it.

**Result: 192 automated checks, 0 failed.** I also checked about 20 more items by hand (listed below). I found no wrong numbers. I made 2 wording fixes in `main.tex`, described below.

## What was checked

### 1. Numbers against the raw CSVs (`check_numbers.py`)
- **Rules used:** the plan's `analysis` rules, applied from scratch. y = `passedOnPerLostBarrel`. E = y(80% switching) − y(20%). D = E(50% loss) − E(10% loss), with everything else equal. |D| ≤ 0.001 counts as no difference, which is not positive.
- **Verdict:** the rule was applied in full: ≥ 80% positive, more than half in every target, strength, placement, year and data version, ≤ 50% gives "not supported", anything else is "mixed". The result is **supported**. The tightest subgroup is the USA with 28 of 54, exactly at the margin. 130 positives were needed and there were 136. With one fewer USA positive the verdict would be "mixed", as the paper says. MEAST is supported by the same rule.
- **Every number in the abstract and the Results section** was recomputed and found as written in `main.tex` (32 text snippets):
  - 136/14/12 of 162 (84.0%)
  - mean E +0.0007 and +0.0342; median D +0.0356
  - SAU and RUS 108/108, positive in every subgroup
  - USA 2018: 0/12/6 of 18
  - USA at strength 3: 6 of 18 positive and 10 negative, which is 10 of the 12 negatives
  - USA by placement: even 12/18, saudi 8/18, middle_east 8/18
  - strength 3: 42/54 (77.8%); 2018: 36/54 (66.7%), the weakest year, and all of its non-positive cases are USA
  - each data version 68/81
  - mean coverage: 1.87/0.37 overall; USA 1.97/0.39; RUS 2.20/0.44
  - MEAST: 54/54, smallest D +0.0052, median +0.0454, coverage 1.00/0.20
- **Tables:** every data row of `main_breakdown.tex` and `meast_breakdown.tex` (all 11 columns), all 4 rows of `usa.tex`, and all 14 rows of `sensitivity.tex` (all 8 cells and the count of changes) were rebuilt independently and matched character for character.
- **Side test:**
  - Unchanged case: 7 of 8 positive, with USA 2018 at −0.0007 (no difference).
  - 15 sign changes in 104 comparisons. 5 of them go from positive to negative and none from negative to positive. The 5 cells are the ones the paper names.
  - The other 10 move into or out of the no-difference band. 7 of the 15 changes are in the USA 2018 cell.
  - `spareShare` has the most changes (6). The largest flip is RUS 2018 at a 5% spare share, from +0.0355 to −0.0181.
  - Four changes cause no sign change: homePriority 1, returnRate 0.6, and routeGrowth 2 and 5. In all, 9 of the 13 changes cause at least one.
  - In every side-test row, only the named assumption differs from the fixed values. The side test's centre matches the main plan's fixed settings.
- **Sceptical extras:**
  - `passedOnPerLostBarrel` equals `passedOnChecked / lostOutput` in all 864 rows.
  - The signs are identical when y is computed from those unrounded columns.
  - The CSV has 6 decimals, so D is exact to within 2×10⁻⁶. No D in the main test or the side test is that close to ±0.001. The closest is −0.001003 (USA 2018, corrected, strength 3, even placement), and it can only move between "negative" and "no difference", which does not change the verdict. No D is near +0.001, so the positive counts cannot be affected by rounding.
  - `spareCoverage` is the same at 20% and 80% switching. Using the 20% rows, as `make_tables.py` does, is therefore harmless.
  - The grid has no duplicate cells.

### 2. Counts, settings, hashes and provenance
- **Run counts:** 864 and 416, from the CSV rows, the manifests and the plan grids. There are 13 changed assumptions × 8 cells = 104 comparisons.
- **Settings:**
  - Years are 2018, 2020 and 2022 in the main test, and 2018 and 2022 in the side test.
  - Fixed settings: duration 6, repair 4, homePriority 0.5, returnRate 0.3, steps 30, spareShare 0.03, spareResidual 0.1, targetSpare 0, stockDays 0, sellerRule choice. Strengths are 3, 30 and 300; losses 10% and 50%; switching 20% and 80%.
  - The side test's `vary` values match the paper.
  - `ROUTE_GROWTH = 3` and `SAUDI_SHARE = 0.7` are set in `oil-network.js`. The spare placements in the paper match `placeSpare` (70/20/10 and 90/10).
- **Excluded places:** the lists for each year (CAN 2018; CARIB 2020; CARIB, OCEANIA, WAFR, ZAF 2022; plus TUR and TWN) match the manifests and the `excludedPlaces` column. MEAST is graded `unchecked` in every run.
- **Hashes and commit:**
  - The SHA-256 of both CSVs matches the manifests and the paper.
  - The commit `31a4f61df9b4…` is the same in both manifests and in the paper.
  - The node version v22.23.5 matches.
  - The code fingerprint `2dce47f1…` was recomputed as sha256 of the `code_files` stored in the lab graph, and matches both result nodes and the paper.
  - All 8 model-file hashes in the manifest match the files at commit `31a4f61` (checked by hand with `git show`).
- **Pre-registration:**
  - The plan stored in each manifest is identical to the plan file.
  - The hypothesis, analysis rules, grid and fixed settings of both plans are identical at commit `548d0d5`, before approval, and at `31a4f61`, the approval commit. The run finished at 07:37:58Z, 24 s after that commit.
- **The `uncommitted_changes: true` flag:** the explanation holds. At `31a4f61`, `experiment.js` used the pathspec `experiments/*.json` without `:(glob)`, and that pattern matches `experiments/output/*.json`. The pattern was later fixed in commit `783aad7`.

### 3. Quotes and verdict rules
- **Quotes:** the main hypothesis, all 7 analysis rules, the side-test hypothesis and the side-test rule match the plan files word for word (after removing LaTeX quote and escape marks).
- **Verdicts:** the paper's verdicts (main supported, MEAST supported, side-test hypothesis not supported) follow from the pre-registered rules as written.

### 4. Disclosure requirements
- **Author line:** exactly `\author{Pranav Atreya, Atreya Labs}`.
- **The paper says that:**
  - the hypothesis was "drafted by AI (Claude) and approved by Pranav Atreya for an overnight run", for both plans
  - the model is an "unvalidated prototype" that has not been validated against any real disruption
  - "Nothing here is a real-world finding"
- **AI-use statement:** present. Its content was checked against `projects/agentcountry/docs/ai-use-log.md`, including that GitHub Copilot wrote the BACI scripts, that the log still has the hypothesis check as STUDENT TO FILL IN, and that the AI had read 2019 results.
- **Other claims checked against their sources:**
  - The model has 40 places (`geography.js`).
  - The BACI HS17 270900 and EIA sources match the README.
  - The 66% to 78% "good" share matches the README.
  - LAB_RULES §4 requires a real-event test.
  - The `open-questions.md` statements about Wei et al. and Verschuur et al. match that file.
  - `replaced_quantities.csv` and the `*.source.json` files exist.
  - The reliability definition (`offered`), the homePriority meaning and the return rule match `model.js`.

### 5. Figures
All three PNGs in `papers/agentcountry-v4/figures/` are byte-identical (SHA-256) to the files in `projects/agentcountry/results/agentcountry-v4/figures/`, and each one is included in `main.tex`. I also looked at them. The side-test figure shows the same values and frames as Table `tab:sens`, and Figure 1 has the grey |D| ≤ 0.001 band that its caption describes.

### 6. Reproducibility
Rerunning `make_tables.py` regenerated `tables/*.tex` and `facts.json` with no change in git. Its cross-check against `summary.json` passed.

## Mismatches found and fixes
1. **AI-use statement, "the 70/30 split of spare capacity".** This is the wording in the AI-use log for an earlier draft. The model as run uses 70% Saudi Arabia, 20% other Middle East and 10% for everyone else, which is correct elsewhere in the paper. A reader could take the statement as contradicting the model section. **Fix:** I added a short clarification that the split is now 70/20, with the 10% residual for everyone else, which Claude wrote at Pranav's direction (AI-use log row of 20 December, draft 3).
2. **Limitations, "The 80%, 'more than half' and 0.001 thresholds are judgement calls fixed in advance".** The plan calls only the 80% and 0.001 thresholds judgement calls. **Fix:** I reworded the sentence to say exactly that, and that the "more than half" rule was also fixed in advance.

No numeric mismatches were found in the text, the tables, the captions or the abstract.

After the fixes, `latexmk -pdf main.tex` compiles without errors and without undefined references or citations, and `check_numbers.py` still reports 192 of 192 checks passed.

## What I could not check
- **Whether the simulator computes y correctly.** I did not rerun the 1,280 simulations, so I checked the analysis against the CSVs, not the model output against a fresh run. The CSV hashes do match the manifests and the lab graph.
- **Whether `passedOnChecked` really leaves out exactly the listed places.** I only checked that the `excludedPlaces` column is right.
- **The `git status` state at run time**, on which the `uncommitted_changes` explanation depends. The pathspec explanation is consistent with the code, but the moment itself cannot be replayed.
- **The reference contents and author names.** These are covered separately in `REFERENCES_CHECK.md` and were not re-verified here. For example, "argues that validation is the central unsolved problem" for Larooij et al. rests on the paper's title as recorded there.
- **That the repository URL and its "private" status are correct**, and the Node version beyond what the manifest records.
- **What Pranav actually read or approved.** The paper correctly says the records do not show it.

## Not done, because it is outside this task's scope
The task limited changes to `papers/agentcountry-v4/`. So this session added no row to `projects/agentcountry/docs/ai-use-log.md` and no node to the lab graph, which AGENTS.md would otherwise ask for. The human may want to add both.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 192 checks, 0 failed (0 mismatches). Only parsing adapted: the author-line check now matches the IEEE author block (name, then affiliation Atreya Labs); make_tables.py now writes the three wide tables as table* and sets tabcolsep for the USA table, values unchanged.
