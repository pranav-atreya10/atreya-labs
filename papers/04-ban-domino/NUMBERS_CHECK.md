# Numbers check: 04-ban-domino paper

Done on 20-21 December 2026.

## How the check was done
Separate pass, after the paper was written, by Claude (the same AI session that wrote the paper; this session had no tool for starting a separate helper agent, so the check is independent in **code**, not in author). Script: `check_numbers.py` (with `check_lib.py`), run from the repo root. It shares no code with `make_figures.py`: it reads the raw files itself (output CSV, its manifest, `main.json`, `scenario.js`, the BACI node-flow files, `geography.js`), uses its own CSV reading and (where needed) its own Spearman/Pearson code, and then:
1. checks the CSV's sha256 against the run manifest;
2. recomputes every pre-registered test and the verdict from the plan's own rules;
3. recomputes every value in `tables/numbers.tex` (the macros used in the text) and every cell of every table file;
4. checks that the hypothesis and analysis rules printed in the paper are word for word `main.json` (after undoing LaTeX escaping);
5. strips the prose of the paper to plain text and ties **every** remaining number to either a recomputed claim or a listed constant (plan setting, model constant, cited source, date). Any number left over fails the check.

Last result: **0 mismatches, 0 unchecked prose numbers** (`python3 papers/04-ban-domino/check_numbers.py` exits 0; 186 checks). `make_figures.py` regenerates `tables/*` byte-identically. The PDF was compiled with `latexmk -pdf` (pdflatex + BibTeX, as for the earlier papers): no errors, undefined references or overfull boxes.

## Fixed while checking
- Discussion said a contained outcome appears "only at theta 0.05, or with k of 3 or more". Wrong: at theta 0.005 with no stocks and k = 3 all 8 peers ban. Now: no peer bans only at theta 0.05; at 0.005/0.02 at least two ban in every setting, all eight when k is 1 or 2.
- H2 explanation was imprecise; now says H2 failed in all four theta-0.02 runs (8 bans with k 1/2; 2 own-shortage bans with k 3/99).

## Open doubts
- **`RESULTS.md` (not edited, outside this folder) has three slips** the paper does not repeat: (1) "first ban 4 to 6 months after India's" - the first peer ban is in step 4 or 6 and India's starts in step 2, so it is 2 to 4 months after; (2) "stocks ... do not stop the chain" - at theta 0.005, k = 3 they cut bans from 8 to 2; (3) "matches only theta 0.05 (or kPeers 3 or more)" - see the fix above. It also names only Australia as a poorly graded wheat peer; the Southern Cone is graded poor too (the paper says so).
- Which peers banned on their own is not in the output, so "two peers became short enough" cannot be named.
- The Discussion's possible reason why wheat does not cascade is untested and labelled as such.
- Figures inspected by eye, not machine-checked. Same-author caveat as in the other papers.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 0 mismatches, 0 unchecked prose numbers (exits 0; 186 checks). check_numbers.py unchanged.
