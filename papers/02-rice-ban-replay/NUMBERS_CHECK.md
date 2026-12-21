# Numbers check: 02-rice-ban-replay paper

Done on 20-21 December 2026.

## How the check was done
Separate pass, after the paper was written, by Claude (the same AI session that wrote the paper; this session had no tool for starting a separate helper agent, so the check is independent in **code**, not in author). Script: `check_numbers.py` (with `check_lib.py`), run from the repo root. It shares no code with `make_figures.py`: it reads the raw files itself (output CSV, its manifest, `main.json`, `scenario.js`, the BACI node-flow files, `geography.js`), uses its own CSV reading and (where needed) its own Spearman/Pearson code, and then:
1. checks the CSV's sha256 against the run manifest;
2. recomputes every pre-registered test and the verdict from the plan's own rules;
3. recomputes every value in `tables/numbers.tex` (the macros used in the text) and every cell of every table file;
4. checks that the hypothesis and analysis rules printed in the paper are word for word `main.json` (after undoing LaTeX escaping);
5. strips the prose of the paper to plain text and ties **every** remaining number to either a recomputed claim or a listed constant (plan setting, model constant, cited source, date). Any number left over fails the check.

Last result: **0 mismatches, 0 unchecked prose numbers** (`python3 papers/02-rice-ban-replay/check_numbers.py` exits 0; 263 checks). `make_figures.py` regenerates `tables/*` byte-identically. The PDF was compiled with `latexmk -pdf` (pdflatex + BibTeX, as for the earlier papers): no errors, undefined references or overfull boxes.

## Fixed while checking
- Wording with double negatives ("fell by -64%", "falls by -28%") was changed to "changed by".
- "at most -11%" for the largest simulated fall was reworded ("the largest are -11% ... and -17%").
- The prose now only states things the script confirms: the six places with zero change under `history` all bought under 1% of their rice from India; West Africa is the largest importer and gets over half from India; Australia (the only FAOSTAT exclusion) is below the 1,000 t/day size limit.

## Open doubts
- **Figures are not machine-checked.** They are drawn by `make_figures.py` from the same raw files and were inspected by eye only.
- The explanations in the Discussion (El Niño, Indonesian and Philippine buying, China buying less, prices, re-exports) come from the question's own hypothesis and `RESULTS.md`; they were not checked against a source and are labelled as such.
- "India sold about 40% of the rice traded" is a share of trade **between the model's 40 places** (trade inside a region, e.g. inside Southeast Asia, is not counted), not of world trade.
- The FSC quote ("not an empirically settled winner") refers to its preferred mode for flood runs; the paper uses it as "its preferred one". Pranav should decide if that is fair.
- "First comparison of agentcountry with a real rice event": true by the repository history; 05's LNG check ran the same afternoon.
- The checker was written by the same AI session as the paper (see above). A truly independent reviewer (Pranav or another session) should still read it.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 0 mismatches, 0 unchecked prose numbers (exits 0; 263 checks). check_numbers.py unchanged.
