# Independent number check: 03 The Clock Runs Out (node-shock + strait)

Checked on 20 December 2026 by Claude (AI) as an independent checker during the unattended overnight run. The checker did not write the paper. Nobody has reviewed this check yet. **Pranav: please read the "Not checkable" and "Open doubts" sections.**

## How

`check_numbers.py` (this folder) recomputes everything from the raw run outputs only: `research/questions/03-clock-runs-out/output/main.csv` and `output/main_strait.csv`, plus their manifests. It follows the `analysis` rules of `main.json` and `main_strait.json` (r, clock, m(S), Tests A/B/C, verdict rules, sanity check, 2% / 10% / excluded-places-counted / worstMonth sensitivity). It does **not** read `summary*.json`, `clocks*.csv`, `analyze*.py` or `make_figures.py`. Run from the repository root: `python3 papers/03-clock-runs-out/check_numbers.py`.

## Checked and correct

- **Run counts:** 420 + 420 rows; manifests say 420 each.
- **Fingerprints and commits:** sha256 of both CSVs matches the manifests and the paper. All code fingerprints, git commits (`344352c…`, `bdf5b31…`), Node.js v22.23.5 and "no uncommitted changes" in the paper match the manifests. Git history: `main.json` was committed in `344352c` before the results commit `25c53ca`; `main_strait.json` and `scenario_strait.js` in `bdf5b31` before the results commit `d48cadd`. Neither plan changed afterwards. The model code (`projects/agentcountry/simulation/js/`) did not change between `bdf5b31` and `d48cadd`.
- **Excluded places** per year (TUR, TWN, CAN / TUR, TWN, CARIB / TUR, TWN, ZAF, OCEANIA, WAFR, CARIB): match both manifests and the `excludedPlaces` column. MEAST `targetGrade` is "unchecked" in every year.
- **Hypotheses:** both quotes are word for word the `hypothesis` fields of the plans (checked by script; only LaTeX quote marks differ).
- **Node shock:** every clock in Table 2 (all 60); Test A 34/36 with every breakdown in Table 1 (reported 17/18, corrected 17/18, 2018 10/12, 2020 12/12, 2022 12/12, half 18/18, full 16/18, by stock level 10/12, 12/12, 12/12); the only failures are 2018 full loss 30 days, both data versions; clock(0) = 0 in 12/12; Test B 30/30; clock never falls with stocks; verdict **supported** follows the rules. Key numbers: r(0 d, 1 month) 58.4–64.3%; r(0 d, 12 months) half 64.8–67.0%, full 54.4–56.5%; r(15 d, 1 month, full) 21.4–25.6%; 2018 30 d full r(1 month) = 5.35% / 5.28% (both "5.3%"); 2020 and 2022: 2.0–3.1%; r(90 d, 12 months, full) 4.0–8.7%; lost output 1-month full loss 1,593 / 1,344 / 1,528 million barrels; both data versions give the same clock in every group; the disclosed run (2022, corrected, full, 12 months, 60 d) has lostByOthers 1531.05 and worstMonth 0.1536. Full-loss sensitivity ranges in Table 3 are correct.
- **Strait:** every strait clock in Table 4 (and every bracketed node-shock clock and underline); Test A 36/36 with every breakdown; clock(0) = 0 in 6/12 (half 0/6, full 6/6); Test B 30/30; never falls; verdict **mixed** follows the rules (Test A passes, but clock(0) = 0 in fewer than 10 of 12 groups). Test C 32/48 (half 10/24, full 22/24) = mixed, failures exactly as described. All 210 half-closure runs have r = 0 (also `lost` = 0). Max lostGulf = 0. Hormuz flow 16,209.8–18,454.8 kb/d, share 38.4–41.5% (paper "38% to 41%"). Blocked flow 1-month full closure 1,478–1,683; r ranges 50.6–52.2, 81.3–83.7, 1.2–2.0, 9.0–12.1, 3.1–4.4, 7.1–9.0, 1.8–2.7, 5.8–7.5 all correct. 2018 30 d full: r(1 month) 2.03% / 2.04% strait vs 5.35% / 5.28% node ("2.0% vs 5.3%" is correct). Strait sensitivity table (2%, 10%, excluded places counted, worstMonth) and "half-closure clock 12+ under every rule" correct.
- **Model facts in the prose:** 40 places = 19 countries + 21 regions covering 197 countries; MEAST has 14 countries (`geography.js`); route capacity = 3 × normal flow (`ROUTE_GROWTH = 3`, `oil-network.js`); a closed lane carries at most capacity × share open (`model.js`); "66% to 78% of world use graded good" matches `projects/agentcountry/README.md`. The "two thirds" threshold follows from 3 × (1 − s) < 1, i.e. s > 2/3, assuming orders on the lane stay at normal size.
- **813 / 1,580 / r = 0.51** (the strait run the AI saw before drafting, not in the grid): re-run in a scratch directory through `lab/adapters/agentcountry.js` with `scenario_strait.js` and the plan's fixed settings (2019, corrected, full closure, 1 month, 0 days): lostByOthersChecked 813.37, blockedHormuz 1,580.27, r = 0.515. Control: the same script reproduces the grid run 2022 corrected (846.23 / 1,670.85) exactly as in `main_strait.csv`. Nothing was written to the repository.
- **Figures:** the five PNGs are byte-identical to `research/questions/03-clock-runs-out/figures/`, and their plotted clocks and r curves agree with the recomputed values (all five looked at; the share figures checked by eye).
- **Disclosure:** title page author line is exactly "Pranav Atreya, Atreya Labs"; the Status paragraph and both "Who wrote it" paragraphs say the hypotheses were drafted by AI (Claude) and approved by Pranav Atreya for an overnight run; "unvalidated prototype" and "Nothing in this paper is a real-world finding" are stated; AI-use statement present and consistent with `research/questions/03-clock-runs-out/docs/ai-use-log.md` (Claude, Opus 5.5).
- **Recomputation claim** in Limitations ("all node-shock runs were recomputed with the newer code and matched") is stated as it is in `RESULTS_STRAIT.md`; see "Not checkable".

## Mismatches found and fixed

1. **Table 3 (node-shock sensitivity), "Median, all groups" columns were wrong.** `analysis/summary.json` takes the 7th of 12 sorted clocks (an upper median), so e.g. 30 d showed 4 and 60 d showed 9, while the true medians are 2.5 and 7.5 (not grid values). Replaced those columns with the **range over the 6 half-loss groups** (5%: 0 / 0–1 / 4 / 9–12+ / 12+; 2%: 0 / 0–1 / 3–4 / 6–9 / 12+; 10%: 0 / 1–2 / 4–6 / 12+ / 12+; worstMonth: 0 / 0–1 / 3–4 / 6–9 / 12+), recomputed independently, and changed the caption and header. `make_figures.py` now writes these columns; rerunning it changed no other table or figure.
2. **Analysis rules were only paraphrased.** Added Appendix A, which quotes the `analysis` field of both plans word for word (generated from the plan files by `make_figures.py` into `tables/analysis_verbatim.tex`), and both rule lists in Section 3 now say they are summaries.
3. **"Two thirds" bite threshold stated too firmly.** Section 5 and the Limitations said any closure up to two thirds "blocks nothing". That is read from the rules, holds only while orders on Hormuz routes stay at normal size (buyers may switch onto a partly closed lane), and was never run. Reworded to say so.

Recompiled with `latexmk -pdf`: no errors, no undefined references or citations, no overfull boxes; 16 pages. Auxiliary files removed.

## Not checkable here

- The introduction's external facts (IEA 90 days and 400 million barrels, 20 / 20.9 mb/d, 4.7 mb/d bypass, 78 transits, Pakistan 20% / India 12%): not recomputed; they rest on `REFERENCES_CHECK.md`.
- The scratch check that all 420 node-shock runs match with the newer model code: not in the committed outputs, not repeated here (only one strait run was re-run).
- Whether the AI really had seen only what the plans disclose before drafting the hypotheses: a disclosure, not checkable from data.
- The route tags themselves (searoute 1.6.2, hand-picked ports): not checked.

## Open doubts (not errors in the paper's numbers)

- The half-closure "explanation" (capacity headroom of 3×) is post hoc and untested; the paper says so. The mixed strait verdict therefore rests on a model definition of "half closed", as the paper says.
- `blockedHormuz` counts the reopening months as flow × (4/5 + 3/5 + 2/5 + 1/5) = 2 extra months of closure, not 1.5; this is the model's `shockAt` timing rule and is consistent with the plan, but readers may assume a different sum.
- Test C compares r values with different denominators; the paper discloses this.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: output identical to the run before the reformat (the script reads only the raw run outputs, not main.tex), 0 mismatches. check_numbers.py unchanged.
