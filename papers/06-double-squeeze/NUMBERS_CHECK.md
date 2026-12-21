# Independent number check: 06 The Double Squeeze (paper draft)

Checked on 20 December 2026 by Claude (AI, Opus 5.5 in Claude Code) as an **independent checker** during the unattended overnight run. The checker did not write the paper, `make_figures.py` or the question's analysis. Pranav Atreya has not read this check yet.

## How it was checked

`check_numbers.py` (in this folder) recomputes everything from the raw run output only: `output/main.csv`, `output/smoke.csv`, `main.json` and the manifests. It does **not** read `analysis/groups.csv`, `analysis/summary.json` or `make_figures.py`. It follows the plan's `analysis` rules: S = lost - lostByExcluded; E(case) = S(case) - S(none) in the same group; R = E(AB) / (E(A) + E(B)); classes R > 1.02 / R < 0.98 / about; "too small" if E(A) + E(B) < 1 million barrels; and the verdict thresholds (80%, more than half at every level, 75% counted, 50% or fewer means not supported). It rebuilds every generated table row in the paper's format and compares it with `tables/*.tex`, and compares every macro in `tables/numbers.tex`.

Run from the repository root: `python3 papers/06-double-squeeze/check_numbers.py`. After the fixes below it prints **0 mismatches** (110 checks).

## What was checked, and the result

| Item | Result |
|---|---|
| Run count: 576 rows = grid size = manifest `runs`; each grid combination once; 144 groups (72 per pair) with 4 cases each | OK |
| Every macro in `numbers.tex` (counts, classes, medians, min/max R, gap median, by-setting medians, half-closure ranges, flow shares, sanity, Suez = Bab-el-Mandeb, exclusions, commit, Node version, all sha256) | OK after fixes (2 fixed, see below) |
| Table 1 flow shares (`flow_rows.tex`), constant within each pair/data/year | OK |
| Table 3 verdict checks (`verdict_rows.tex`): 3 of 36 (8%) more than additive; level check fails (e.g. year 2018 0/12, switching 0.2 0/18, severity 0.5 has 0 counted); 36 of 72 counted (50%); 8% <= 50% | OK. Verdict **NOT SUPPORTED** follows from the rules |
| Table 4 every counted group, both pairs (`pairs_rows.tex`) | 5 R cells wrong in the last digit, fixed |
| Table 5 half closures (`half_rows.tex`); every single half closure E = 0 exactly; all 72 half groups (both pairs) too small, no full-closure group too small | OK |
| Table 6 by setting (`levels_rows.tex`) | OK |
| `main_rows.tex` (generated but not used in `main.tex`) | 2 R cells wrong in the last digit, fixed |
| Text: the 3 "more" groups are all full, 12-month, switching 0.8; lowest R is 2018 / switching 0.2 / 6 months; 2018 has most both-lane overlap and lowest median R; median gap negative (26 of 36 gaps negative); exploratory R rises with switching and length and falls with year; data versions differ by at most 0.011 in R | OK |
| Sanity rule: S(none) = 0 in every group | OK |
| CSV `excludedPlaces` per year = manifest exclusion list = paper's list | OK |
| Hypothesis (`hypothesis.tex`) and all 8 analysis rules (`analysis_rules.tex`) word for word from `main.json` (only `%` escaped for LaTeX) | OK |
| `results_sha256` = sha256 of `output/main.csv`; all 11 code fingerprints match the files at 5897b53, at the results commit c16e217 and now; plan copy in the manifest = `main.json`; `uncommitted_changes: false` | OK |
| Plan commit 5897b53 is an ancestor of the results commit c16e217 (07:31 vs 07:36, 20 Dec 2026 EST); `main.json` and `scenario.js` unchanged since 5897b53 | OK |
| Suez and Bab-el-Mandeb mark the same routes: in `route-tags.js` 424 of 1560 routes carry each tag and **0** routes carry one without the other; in the runs, all 72 B-alone runs of the two pairs agree in every outcome column | OK |
| Smoke check: R = 3601.6 / (3265.0 + 250.5) = 1.0245 (main) and 1.1433 (Malacca + Suez) on total `lost`, as quoted in `hypothesis_status`; smoke.csv sha256 = smoke manifest | OK. See fix 3 |
| Figures: the three PNGs in `figures/` are byte-identical to `research/questions/06-double-squeeze/figures/`; `main.tex` includes exactly these; visually they agree with the recomputed tables | OK |
| Status/authorship: author line exactly "Pranav Atreya, Atreya Labs"; says the hypothesis was drafted by AI (Claude) and approved by Pranav Atreya for an overnight run; unvalidated prototype; "Nothing in this paper is a real-world finding"; AI-use statement present; Malacca + Suez presented as exploratory with no verdict | OK |
| Model facts spot-checked against code: 40 places (19 countries + 21 regions), 197 countries, `ROUTE_GROWTH = 3`, closures multiply per tag and scale capacity, searoute 1.6.2, 66% to 78% graded good | OK, except fix 4 |

## Mismatches found and fixed

1. **R values rounded twice (Table 4 and `main_rows.tex`).** `make_figures.py` took R from `analysis/groups.csv`, where it is already rounded to 4 decimals, and rounded again to 3. Seven cells were off by 0.001: main pair corrected 2022 sw 0.2 6 mo (0.964 -> 0.963), reported 2022 sw 0.2 3 mo (0.969 -> 0.968); Malacca + Suez corrected 2022 sw 0.2 3 mo (1.067 -> 1.068), reported 2020 sw 0.2 3 mo (1.056 -> 1.057), reported 2020 sw 0.2 6 mo (1.058 -> 1.059). No class changes. Fixed in `make_figures.py` (R now computed from the group's E values) and the tables regenerated.
2. **Half-closure joint range rounded inconsistently.** The abstract and text said "9 to 55" million barrels while Table 5 shows 8.9 and 55.0 (and the exploratory pair is given as 1.5 to 8.0). Now 8.9 to 55.0. The Hormuz share range "38% to 41%" was also changed to 38.4% to 41.5% to agree with Table 1 (the true maximum, 41.48%, appears as 41.5 in Table 1).
3. **Smoke ratio basis.** The quoted 1.02 / 1.14 use total `lost` at all places. With the main plan's own outcome (unreliable places left out) the same runs give 1.03 / 1.15. Not an error, but the paper now says both so a reader is not misled about how close to 1.02 the AI's preview was.
4. **Route-tag examples not true of the tags used.** (a) "every Saudi route crosses Hormuz": SAU>MEAST does not (both inside the Gulf); same for MEAST>SAU. Reworded. (b) "Venezuela to China is sent through Panama" (taken from the tag source record): in `route-tags.js` ANDEAN>CHN has **no** tag, because the Andean region (which includes Venezuela) ships from its shortest port, a Pacific one. Reworded to say this.
5. **Layout.** Two overfull lines (present before this check) removed; `\sloppy` added. Compiles with `latexmk -pdf` with no errors, no undefined references or citations, no overfull boxes. Aux files removed.

## Open doubts (not fixed, for Pranav)

- **Smoke manifest was rewritten after the hypothesis.** `output/smoke.manifest.json` was committed in 5897b53 with `git_commit` 783aad7, and changed in the results commit c16e217 to `git_commit` 5897b53. Its `results_sha256` is unchanged and still matches `smoke.csv`, so the smoke numbers the AI saw are the same; most likely the runner re-ran the deterministic smoke plan together with the main plan. Not a problem for the paper, but the manifest no longer records the commit of the run the AI actually saw.
- The "about 6% of 2019 trade" in the verbatim hypothesis is 5.7% in the smoke diagnostic; this is the hypothesis wording and is left unchanged.
- The paper's main claim rests on 36 counted groups only; all half closures are excluded by a rule whose effect (single half closures cut nothing because of `ROUTE_GROWTH = 3`) was not foreseen. The paper says this plainly; the checker agrees the post-hoc explanation is labelled as such.
- Model-mechanism statements (order of steps, `choice` rule formula) were not re-derived from the code line by line; only the closure mechanism (`openShare`, capacity x open share) was checked.
- References were not re-checked here (see `REFERENCES_CHECK.md`).
- Lab rules ask for an AI-use log row and a graph update; this checker was told to change only `papers/06-double-squeeze/`, so neither `research/questions/06-double-squeeze/docs/ai-use-log.md` nor the lab graph was touched. Add a log row if wanted.

Reformatted to IEEE/IMRaD on 2026-12-21; check re-run: 0 number/table/macro mismatches (107 checks OK); the only 3 mismatches are the code-fingerprint-"now" checks for experiment.js, model.js and metrics.js, which already failed before the reformat because those agentcountry files changed after the run (not a paper problem).
