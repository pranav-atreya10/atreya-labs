# Numbers check: 08-nowhere-to-switch-test paper

Done on 20-21 December 2026.

## How the check was done
Separate pass, after the paper was written, by Claude (the same AI session that wrote the paper; this session had no tool for starting a separate helper agent, so the check is independent in **code**, not in author). Script: `check_numbers.py` (with `check_lib.py`), run from the repo root. It shares no code with `make_figures.py`: it reads the raw files itself (output CSV, its manifest, `main.json`, `scenario.js`, the BACI node-flow files, `geography.js`), uses its own CSV reading and (where needed) its own Spearman/Pearson code, and then:
1. checks the CSV's sha256 against the run manifest;
2. recomputes every pre-registered test and the verdict from the plan's own rules;
3. recomputes every value in `tables/numbers.tex` (the macros used in the text) and every cell of every table file;
4. checks that the hypothesis and analysis rules printed in the paper are word for word `main.json` (after undoing LaTeX escaping);
5. strips the prose of the paper to plain text and ties **every** remaining number to either a recomputed claim or a listed constant (plan setting, model constant, cited source, date). Any number left over fails the check.

Last result: **0 mismatches, 0 unchecked prose numbers** (`python3 papers/08-nowhere-to-switch-test/check_numbers.py` exits 0; 168 checks). `make_figures.py` regenerates `tables/*` byte-identically. The PDF was compiled with `latexmk -pdf` (pdflatex + BibTeX, as for the earlier papers): no errors, undefined references or overfull boxes.

## Fixed while checking
- The paper said **two** importers bought nearly all of the bundle from China (South Asia, South Korea). The script found **three** places above 90%: also Other East Asia (Hong Kong and Macao, 93%). Fixed, with a new macro.
- The "stocks bridge the cut" sentence is now labelled as a possible, untraced reason.

## Open doubts
- India is the hardest-hit place in every run though only 10% of its imports of the bundle came from China; not traced (said in the paper).
- "Brazil (mostly niobium)" comes from the question's notes, not from a checked source.
- `RESULTS.md` says USGS gives China 99% "in 2024"; the USGS page states 99% in its 2024 discussion without a year in that sentence, so the paper does not attach a year.
- Figures inspected by eye only. Same-author caveat as in the other papers.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 0 mismatches, 0 unchecked prose numbers (168 checks, exit 0).
