# Numbers check: 07 Bloc Split paper

Independent check, 20 December 2026, overnight run. The checker was Claude in a separate session, not the one that wrote the paper.
Script: `papers/07-bloc-split/check_numbers.py` (run from the repo root; add `--rerun` to also re-run the model). It reads only the raw files: `output/main.csv`, `output/main.manifest.json`, `main.json`, the bloc file, `geography.js` and the lab graph. It does **not** read `analysis/main_summary.json` or `make_figures.py`. It rebuilds the pairs and tests from the plan's `analysis` rules, then compares them with the `.tex` files. Last result: **0 mismatches** (after the fixes below).

## What was checked (all OK unless listed under "Mismatches")

**Provenance**
- `main.csv` sha256 `9e185c56…3dab2` = manifest `results_sha256` = the paper's value = the lab graph's result node.
- Bloc file sha256 `506b1ccd…3fc56` = manifest = paper.
- Lab code fingerprint `bfc2d0fc…cafd65` = sha256 of the JSON of the manifest's `code` map (how `lab/run.js` makes it) = paper = graph node.
- Every per-file fingerprint in the manifest matches the file as committed in the run commit `a1625e8`. Note that `experiment.js`, `model.js`, `metrics.js` and `oil-network.js` have changed on `main` since then, so the current code is **not** the code that made these results.
- Manifest `git_commit` = `623a460876aa…` = the **plan** commit, not the run commit `a1625e8`. The paper says this correctly. `623a460` is an ancestor of `a1625e8` (13 seconds earlier). `main.json` is unchanged since `623a460`, and the manifest's copy of the plan is identical to it. `uncommitted_changes` is false.
- **Full re-run:** all 192 runs were re-run with the code extracted from `a1625e8`. Every column matched `main.csv` (largest difference 5e-7, which is rounding to 6 decimals). Every `off` run equals the plain model with no scenario, and `crossBlocRoutes` is 13 in both runs of every pair.

**Grid and pairs**
- 192 rows = the plan grid exactly, no duplicates. 96 pairs = 24 Russia + 72 others.
- The plan's text says 48 pairs (12 + 36). This deviation is real. The paper reports it in its own section, and the verdict does not depend on how it is read (see below).

**Tests and verdict** (recomputed from raw CSV with the plan's rules)
- A 18/24. B1 56/72. B2 24/72. All group counts in Table 1 match (A by year and data; B1 and B2 by target, year and data).
- Parts: A mixed (18/24 is between the scaled 12/24 and 20/24), B1 mixed (77.8% < 80%, and Saudi Arabia 12/24 is not more than half), B2 fails (33% ≤ 50%). So the verdict is **NOT SUPPORTED**, and B2 decides it whatever reading of A is used. The paper states this correctly.

**Text, tables and abstract**
- Table 2 (all 24 Russia rows: lost off, lost cap, Δ, %, dagger) and Table 3 (all 12 rows: ΣΔWest, B1, ΣΔUnaligned, B2, ΣΔlost) match the CSV.
- Totals 51,489 vs 51,778 (+0.6%). The largest change is +35.5 Mb (+3.8%) for USA, corrected data, 2020, severity 0.5, switching 0.2.
- The 6 failing Russia pairs are exactly severity 0.1 with switching 0.8. The cap lowered shortage in all of them, by 1.2% to 4.5% (0.46 to 1.89 Mb, on totals of 35.4 to 42.1). Russia's 50% losses changed by at most 0.365%, inside "0.4% or less".
- **Russia's own shortage:** the largest |Δ lostEast| is 0.0067 Mb, which the paper rounds to 0.007. This happens in pairs where another place is disrupted. In Russia pairs `lostEast` leaves out the disrupted node, so it is 0 by definition. **RESULTS.md's "never changed (= 0)" is wrong**: it comes from rounding to 3 decimals in the summary. RESULTS.md is outside this folder and was not edited.
- Saudi Arabia: B1 holds in 12/12 pairs at 50% and 0/12 at 10%, and all 10% changes are below 0.1. West shortage fell (by more than 0.1, and in fact at all) in exactly 2 pairs: Middle East, 0.5, 0.8, corrected, 2018 and 2020, by 4.9 and 0.3. B2 holds only at 50% losses, and for the USA only at switching 0.8. Unaligned shortage was worse with the cap in 34/36 small-shock pairs and in 20/24 USA pairs.
- Switching: |Δ| is larger at 0.8 in 26/48 (lost) and 22/48 (West, unaligned). Mean |Δlost| is 4.485 at 0.2 and 2.894 at 0.8.
- Unreliable places per year (CSV `excludedPlaces` and manifest) are as stated.
- `analysis/main_pairs.csv`, which the paper now points readers to, matches my own deltas and test results for all 96 pairs.

**Blocs**
- Re-derived from `geography.js` and the March 2022 list (27 EU + 21 others = 48): 40 nodes = 19 standalone + 21 regions, 197 countries. West = 15 nodes, identical to the bloc file. East = RUS.
- Region shares as stated in the paper: Nordic 5/5, Baltic 3/3, Western Europe 8/8, Southern Europe 6/7, Eastern Europe 5/7, Balkans 8/11, Middle East 1/14, Southeast Asia 1/10, Oceania 2/13. Belarus is in EEUR, Cyprus in MEAST, Singapore in SEASIA, and New Zealand and Micronesia in OCEANIA. 13 crossing routes.

**Wording and figures**
- The hypothesis is word for word `main.json`.
- The author line is exactly "Pranav Atreya, Atreya Labs".
- "Hypothesis drafted by AI (Claude) and approved by Pranav Atreya for an overnight run" appears in the abstract, the pre-registration section and the AI-use statement.
- The paper calls the model an unvalidated prototype in the title, the scope and the limitations. It says results describe the model only.
- Sanctions are described neutrally: Russia's own list, used as a proxy, explicitly not an embargo.
- The AI-use statement is present.
- All three figures are byte-identical to the question's `figures/` files and are the files included in the paper. I looked at each one: its values match the CSV (for example the Fig. 3 bar sums and the Fig. 1 extremes).
- `make_figures.py` regenerates `tables/*.tex` byte-identically.

## Mismatches found and fixed in `main.tex`
1. **Analysis rules were paraphrased, not quoted.** They are now quoted word for word from `main.json` (all 9 entries, including the wrong 48/12/36 counts, with a pointer to the deviation section). The script checks this.
2. **Abstract:** "West shortage rose in 56 of 72 pairs … unaligned fell in only 24 of 72" did not give the threshold. Without the threshold the counts would be 70 and 26. It now says "by more than the pre-set 0.1 million barrels".
3. **Russia's own shortage sentence:** it now says that the 0.007 maximum occurs when another place is disrupted, and that `lostEast` is 0 by definition when Russia is disrupted.
4. **Fig. 3 caption:** it now says the bars use `lostWest`/`lostUnaligned`, which keep unreliable places (unlike the tests), sum over 24 pairs per target, and leave Russia out. Before, a reader would assume the tested (checked) quantities.
5. **Model description:** "spread evenly by output" is now "spread over producers in proportion to their output". This is what `spareWhere: "even"` does in `oil-network.js`.
6. **Added:** a sentence on the terms used (lost, West/unaligned shortage = the Checked columns), a note that the independent re-run reproduced the CSV, and a pointer to the per-pair file the plan asks for.

The PDF was recompiled with `latexmk -pdf`. There are no errors, undefined references or overfull boxes.

## Not checked / open doubts
- **Claims not from the CSV:**
  - the related-work statements (see REFERENCES_CHECK.md; they come from `open-questions.md` summaries)
  - the definition of the `corrected` data version
  - "66% to 78% of world use graded good" (only matched against `projects/agentcountry/README.md`)
  - "the Middle East cannot be checked against JODI"
  - the Wikipedia/Norway inconsistency (only matched against the bloc source record)
  - the uncited real-world facts (EU crude cut from December 2022, G7 price cap)
  - the repository URL
- **Mechanisms:** the paper's possible explanations (why unaligned places do not gain, and why the cap lowers shortage in small, fast Russia shocks) are labelled untested. I did not trace them.
- **Cosmetic:** Table 2 prints "−0.0%" for one pair (−0.02%). It was left as generated.
- **Outside this folder (not edited, by instruction):**
  - RESULTS.md's "Russia's own shortage never changed" is wrong (up to 0.0067 Mb).
  - The paper was drafted by Claude, while the lab rules say the student writes the paper. The paper says so itself, and Pranav still has to revise it.
  - This session is not logged in `docs/ai-use-log.md` and not added to the lab graph, because the instruction was to change only `papers/07-bloc-split/`.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 0 mismatches (exit 0). Parsing only adapted: the author-line check now looks for the IEEE author block (Pranav Atreya / Atreya Labs) instead of the old \author{Pranav Atreya, Atreya Labs} line.
