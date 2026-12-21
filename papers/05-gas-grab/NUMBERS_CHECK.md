# Numbers check: 05-gas-grab paper

Done on 20-21 December 2026.

## How the check was done
Separate pass, after the paper was written, by Claude (the same AI session that wrote the paper; this session had no tool for starting a separate helper agent, so the check is independent in **code**, not in author). Script: `check_numbers.py` (with `check_lib.py`), run from the repo root. It shares no code with `make_figures.py`: it reads the raw files itself (output CSV, its manifest, `main.json`, `scenario.js`, the BACI node-flow files, `geography.js`), uses its own CSV reading and (where needed) its own Spearman/Pearson code, and then:
1. checks the CSV's sha256 against the run manifest;
2. recomputes every pre-registered test and the verdict from the plan's own rules;
3. recomputes every value in `tables/numbers.tex` (the macros used in the text) and every cell of every table file;
4. checks that the hypothesis and analysis rules printed in the paper are word for word `main.json` (after undoing LaTeX escaping);
5. strips the prose of the paper to plain text and ties **every** remaining number to either a recomputed claim or a listed constant (plan setting, model constant, cited source, date). Any number left over fails the check.

Last result: **0 mismatches, 0 unchecked prose numbers** (`python3 papers/05-gas-grab/check_numbers.py` exits 0; 225 checks). `make_figures.py` regenerates `tables/*` byte-identically. The PDF was compiled with `latexmk -pdf` (pdflatex + BibTeX, as for the earlier papers): no errors, undefined references or overfull boxes.

## Fixed while checking
- No number mismatches; only minor wording.

## Open doubts
- "About four times" covers factors 3.7 to 4.1 (checked by the script).
- The "why contracts help so little" paragraph reads output columns only; the mechanism was not traced step by step (said in the paper).
- The EIA's +65% includes Turkey; the model's Europe does not (said in Limitations). The pass band was copied from `main.json`, not re-derived.
- Figures inspected by eye only. Same-author caveat as in the other papers.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 0 mismatches, 0 unchecked prose numbers (225 checks, exit 0).
