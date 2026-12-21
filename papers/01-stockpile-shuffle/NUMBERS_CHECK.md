# Independent number check: 01 The Stockpile Shuffle

Checked on 20 December 2026 by Claude (AI) as an independent checker during the unattended overnight run. The checker did not write the paper. Nobody has reviewed this check yet. **Pranav: please read the "Not checkable" and "Open doubts" sections.**

## How

`check_numbers.py` (this folder) recomputes everything from the raw run output only: `research/questions/01-stockpile-shuffle/output/main.csv` and `output/main.manifest.json`, following the `analysis` rules of `main.json` (I, N, T = I + N, R; 54 groups; cut, dI, dN, e = cut / R1; Tests 1 to 3; the verdict rule with the 80% / every-level-above-half / 50% thresholds; the sanity checks; the non-IEA share (N0 − N1) / cut; results by allocation rule; lostGulf). For the smoke-run figures quoted in the plan it also reads `output/smoke.csv`; for fingerprints it hashes the files as committed at the manifest's commit (`git show`). It does **not** read `analysis/summary.json`, `analysis/groups.csv`, `analysis/analyze.py` or `make_figures.py`. It compares the result with `tables/*.tex` and with the claims in `main.tex`. Run from the repository root: `python3 papers/01-stockpile-shuffle/check_numbers.py` (170 checks pass, 0 fail, after the fixes below).

## Checked and correct

- **Run counts:** 108 rows; the manifest says 108; 54 groups, each with one `none` and one `iea` run.
- **Fingerprints and commits:** sha256 of `main.csv` (`5b84f6ef…`) matches the manifest and the paper. All 12 code fingerprints in the manifest match the files at commit `adb4a15` and in the current worktree; the 9 listed in the paper match the manifest. Git commit `adb4a152…`, Node.js v22.23.5 and "no uncommitted changes" match the manifest. The manifest's copy of the plan equals `main.json`.
- **Plan before results:** `main.json` (with `scenario.js` and `data/iea-members.json`) was committed only in `adb4a15` (08:02:49), an ancestor of the results commit `3940547` (08:06:14), which is the first commit of `main.csv`. `main.json` has not changed since (`git log`, `git diff adb4a15 HEAD` empty).
- **Hypothesis:** the quote (`tables/hypothesis.tex`) is word for word the plan's `hypothesis` (only `\%` escaping differs). **Analysis rules:** `tables/analysis_rules.tex` is word for word the plan's `analysis` list (only LaTeX escaping, and `>=` / `<=` typeset as ≥ / ≤).
- **Sanity checks:** `releasedIEA` = 0 in all 54 `none` runs; I + N = `lostByOthersChecked` in all 108 runs (0 problems). Max `lostGulf` = 0.
- **Excluded places** per year (CAN, TUR, TWN / CARIB, TUR, TWN / CARIB, OCEANIA, TUR, TWN, WAFR, ZAF): CSV column = manifest = paper.
- **Ranges:** IEA holders' full stock 1,674.3–2,004.4 (paper 1674–2004), constant within each data/year; released 605.27–892.07 (605–892); T0 919–5,368 (918.71–5,368.05).
- **Verdict:** Test 1 54/54, Test 2 54/54, Test 3 50/54 (93%); lowest level 100 / 100 / 78%; every level above half; verdict **supported** follows the rules. All 11 rows of the per-level table (Table 3) are correct.
- **Summary numbers:** efficiency median 0.40 (0.3958), min 0.02 (0.0243), max 0.52 (0.5219); cut 20–461, median 288; non-IEA share 36%–696%; by-rule median shares 61% / 69% / 64% (paper "61% to 69%"); IEA worse in 2 groups, non-IEA worse in 0; `proRata` largest median cut (327), `needFirst` smallest (270); "about half a barrel at best" (0.52).
- **Table 4 (by allocation rule):** all 3 rows × 7 values correct.
- **Table 5 (every group):** all 54 rows × 15 cells correct (rounding, ordering, bolding).
- **Where it disagrees:** the 4 Test 3 failures are exactly `needFirst` 2018 at 3 and 12 months, both data versions; 12-month: cut 58 / 20, released 836 / 834, eff 0.07 / 0.02, dI +21 / +121, dN −79 / −141 (corrected / reported); these are the only 2 groups with dI > 0; 3-month effs 0.2433 / 0.2440 ("0.24", "just miss").
- **Smoke-run figures** in "Who wrote it" (from the plan's status notes): `smoke.csv` gives T 2171.5 → 1802.7 and 2184.8 → 1839.4, N 1629.1 → 1411.2 and 1285.3 → 1051.2, released 835.1 / 830.7, cut / released 0.442 / 0.416 (44% / 42%); 4 runs; its manifest says 2019, 6-month closure, JODI stocks.
- **Model and membership facts:** 40 places = 19 countries + 21 regions covering 197 countries (`geography.js`); route capacity 3 × normal flow (`ROUTE_GROWTH = 3`); the scenario closes `hormuz` at severity 1 from step 2 with `repair: 4` (linear reopening over 4 steps); release 6 steps × 10% from step 2 (`scenario.js`); JODI stock days for 22 of 40 places in 2019 (21 or 22 in the grid years) via `jodiStockDays`; 32 members and the 15 IEA nodes match `data/iea-members.json`; region counts NORDIC 4/5, BALTIC 3/3, WEUR 6/6, SEUR 3/4, EEUR 4/7, BALKAN 1/11, OCEANIA 1/13 match the region lists in `geography.js`.
- **Figures:** both PNGs are byte-identical to `research/questions/01-stockpile-shuffle/figures/`. Looked at both: the scatter shows releases about 605–892 and cuts about 20–461 with two `needFirst` points near (834, 20) and (836, 58) below the 25% line; the bar chart shows positive IEA bars only at `needFirst` cor 2018 12m (≈+21) and rep 2018 12m (≈+121), and the largest non-IEA drops at `needFirst` cor 2020 12m (≈−447) and rep 2020 12m (≈−384). Consistent with the recomputed values.
- **Disclosure:** author line is exactly "Pranav Atreya, Atreya Labs"; the Status paragraph says "Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run", "The model is an unvalidated prototype" and "Nothing in this paper is a real-world finding", repeated in "Who wrote it" and Limitations; AI-use statement present and consistent with the question's `docs/ai-use-log.md` (Claude, Opus 5.5).

## Fixed

1. **Abstract, "the exception".** Old: "most of the cut went to non-IEA places. The exception is `needFirst` in 2018 with 12-month closures, where IEA holders themselves ended up worse off." Two problems: four groups fail Test 3 (the two 3-month `needFirst` 2018 groups as well), and in 6 of 54 groups (all `needFirst`) less than half of the cut went to non-IEA places. New: "in 48 of the 54 groups most of the cut went to non-IEA places. The four groups that fail the 25% test are all `needFirst` in 2018; in the two of them with 12-month closures, IEA holders themselves ended up worse off."
2. **Table 2, "Lowest level" for Test 3.** Old: "78% (allocation needFirst)". Year 2018 is tied at 78%. New: "78% (year 2018; allocation needFirst)". `make_figures.py` now lists every level at the minimum; rerunning it reproduced the edited table and changed no other table (figures are not regenerated by it).
3. **Untested mechanism stated as fact (Results, "How much is cut").** Old: "the rest was used where it did not lower the total, for example by a holder at home, which then drew less on its own stock, or released before or after the worst gap." The runs do not record where the rest went. New: "the rest did not lower the total. Where it went was not measured; possible readings, not tested, are that holders used it at home in place of barrels they would otherwise have drawn later, or that it arrived before or after the worst gap."
4. **"The Middle East" has no stocks.** Saudi Arabia (SAU) does have JODI stock days in every grid year; only the MEAST region node has none. Section 2 and Limitations now say "the Middle East region node (MEAST; Saudi Arabia does report)" / "(MEAST)"; Section 2 also adds that 21 or 22 places have stock days in the grid years (the 22 of 40 figure is for 2019, not in the grid).
5. **Future work contradicted Section 2.** It asked to "check the member list against the IEA page", while Section 2 and Limitations say this was done after the runs (`REFERENCES_CHECK.md`). Removed that item.

Recompiled with `latexmk -pdf`: no errors, no undefined references or citations, no overfull boxes; 9 pages. Auxiliary files and `main.bbl` removed.

## Not checkable here

- The introduction's external facts (11 March 2026 release, 400 million barrels, 20 mb/d, 90 days, Pakistan 20% / India 12%) and the related-work summaries: they rest on `REFERENCES_CHECK.md`.
- That all 32 names match the IEA membership page "line by line" after the runs, and that Lithuania joined in 2022 and Latvia in 2024: web facts from `REFERENCES_CHECK.md`, not rechecked. Note that `data/iea-members.json.source.json` (question folder, not changed here) still says "not checked line by line".
- Whether the AI had seen only what the plan's status notes disclose before drafting the hypothesis: a disclosure, not checkable from data.
- The route tags themselves (searoute 1.6.2, hand-picked ports) and that every MEAST and SAU export is tagged `hormuz`: not checked.
- The runs were not re-run; the check takes `main.csv` as given (its hash matches the manifest).

## Open doubts (not errors in the paper's numbers)

- "Mostly cuts" (Results, Verdict paragraph) follows the plan's wording of Test 3 (e ≥ 0.25), but the median efficiency is 0.40: about 60% of the released barrels did not lower total shortage. Readers may read "mostly" as "most barrels".
- The holders' stocks are JODI total stocks; IEA holders with stock days are 13 of 15 nodes in 2018, 14 in 2019 and 2020, 15 in 2022, so the set of releasing holders changes with the year. The year effect (2018 failures) may partly come from this.
- Excluded places (CAN in 2018, TUR every year) still release and their releases count in R, which lowers e slightly; the paper discloses this in Limitations.
- The x-axis labels in Figure 2 are sorted as text (12m before 3m); not wrong, but easy to misread.
- The question's `docs/ai-use-log.md` has no row for the paper-writing session; the AI-use statement says the paper was written in the same overnight run. Not changed (outside this folder).

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 167 checks pass, 0 number mismatches; 3 checks fail exactly as before the reformat ("file unchanged in worktree" for experiment.js, model.js and metrics.js: the model code changed in later commits, e.g. model change 3; the manifest and paper fingerprints still match commit adb4a15). Only parsing adapted: the author-line check now matches the IEEE author block.
