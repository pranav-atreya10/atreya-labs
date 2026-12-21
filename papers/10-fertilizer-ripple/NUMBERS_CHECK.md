# Numbers check: 10-fertilizer-ripple paper

Done on 20-21 December 2026.

## How the check was done
Separate pass, after the paper was written, by Claude (the same AI session that wrote the paper; this session had no tool for starting a separate helper agent, so the check is independent in **code**, not in author). Script: `check_numbers.py` (with `check_lib.py`), run from the repo root. It shares no code with `make_figures.py`: it reads the raw files itself (output CSV, its manifest, `main.json`, `scenario.js`, the BACI node-flow files, `geography.js`), uses its own CSV reading and (where needed) its own Spearman/Pearson code, and then:
1. checks the CSV's sha256 against the run manifest;
2. recomputes every pre-registered test and the verdict from the plan's own rules;
3. recomputes every value in `tables/numbers.tex` (the macros used in the text) and every cell of every table file;
4. checks that the hypothesis and analysis rules printed in the paper are word for word `main.json` (after undoing LaTeX escaping);
5. strips the prose of the paper to plain text and ties **every** remaining number to either a recomputed claim or a listed constant (plan setting, model constant, cited source, date). Any number left over fails the check.

Last result: **0 mismatches, 0 unchecked prose numbers** (`python3 papers/10-fertilizer-ripple/check_numbers.py` exits 0; 171 checks). `make_figures.py` regenerates `tables/*` byte-identically. The PDF was compiled with `latexmk -pdf` (pdflatex + BibTeX, as for the earlier papers): no errors, undefined references or overfull boxes.

## Fixed while checking
- "a factor of about four" (pro-rata vs history in the number of indirectly hit places) changed to "four to five" (the ratios are 4.0 to 5.3).
- A sentence that mixed "6-month closure" with the 3-month numbers was reworded.

## Open doubts
- **`RESULTS.md` (not edited) rounds four cells of its "hardest hit" table one point too high** (South Africa Gulf share 2021 93% -> 92%; Turkey 75% -> 74%; USA 48% -> 47%; South Africa 2023 shortage 40% -> 39%). The paper's table is recomputed from the raw CSV. RESULTS also says the H3 count "is the same"; for 2023 history it is 16 then 17 (the paper says so).
- The food-exposure index is a stand-in computed in the analysis; the paper says the crop link is not built.
- Figures inspected by eye only. Same-author caveat as in the other papers.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 0 mismatches, 0 unchecked prose numbers (171 checks, exit 0).
