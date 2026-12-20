# Overnight plan (20 December 2026)

The task list for the two scheduled runs. **Run 1 starts 02:21, Run 2 starts 07:23 (America/New_York). Everything done and pushed by 09:45.** Pranav is asleep and cannot answer: take the most reasonable reading, write the decision under "Decisions made overnight", and carry on.

Tick items (`[x]`) as they finish, add blockers under each item, and push this file at least every hour.

## Pranav's decisions (already made, do not ask)
- AI-drafted hypotheses may be used, and plans may be approved and run. Every plan, result and paper must say: **"Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run."** The model is an **unvalidated prototype**: never present simulation output as a real-world finding.
- Push straight to `main` of `pranav-atreya10/atreya-labs`, only after all tests pass: `node --test lab/tests/*.test.js`, `node --test projects/_template/tests/*.test.js`, `cd projects/agentcountry && node --test simulation/tests/*.test.js`, `node lab/graph/graph.js check`. Never force-push. Commit with `-c user.name="Atreya Labs" -c user.email="lab@atreya.invalid"`.
- Papers: author line "Pranav Atreya, Atreya Labs", with a plain AI-assistance statement. Do not submit anything anywhere.
- Data downloads: the workspace shell only reaches package registries and GitHub. If a raw data file (for example CEPII BACI for a new product) cannot be fetched, do not try other routes (no Playwright, browser or mirror workarounds). Skip that item and list in `MORNING_SUMMARY.md` exactly which files Pranav should download and where to put them.
- Work in parallel: one subagent per independent item, each in its own worktree (`scripts/new-workspace.sh`), touching only its own files plus the graph. Turn on the graph merge driver first (`scripts/setup-graph-merge.sh`), merge branches, re-run all tests, then push.

## Done before the runs (01:30)
- [x] agentcountry version 4 is finished in its own repo (main at `dbc4ddb`).
- [x] agentcountry moved into the lab **with full history** on branch **`overnight/import`** (pushed). Its own 51 tests pass there.
- [x] (merged in Run 1) **Not merged into main yet:** 2 lab tests fail on that branch because `lab/adapters/agentcountry.js` still copies version 3's runner. Version 4's `simulation/tools/experiment.js` requires `approved: true` and a hypothesis, stated `data`, `sellerRule`, `spareWhere`, `spareShare`, `targetSpare`, supports `"vary"`, refuses version 3 plans (`main.json`), and records more in its manifest.

## Run 1 (02:21 to about 06:45)
1. [x] **Finish the move.** (Run 1, 02:50: done. The lab calls agentcountry's own `planProblems`, `runsOf`, `runOne`, `manifest`; `runOne` got an optional `hooks.network` argument for scenarios. Merged into main.) Check out `overnight/import`. Update `lab/adapters/agentcountry.js` (and `lab/run.js` if needed) so the lab runs version 4 plans exactly as `projects/agentcountry/simulation/tools/experiment.js` does: same checks, same refusals, same `vary` handling, same CSV bytes and manifest fields, with scenario hooks still working. Prefer calling agentcountry's own exported functions over copying logic. Update the two failing tests to use version 4 plans (agentcountry's smoke plan, and question smoke plans with the now-required settings). Make 03's and 07's `smoke.json` valid version 4 plans. All tests pass, then merge `overnight/import` into `main` and push.
2. [x] **agentcountry main experiment.** (Run 1: done. Main test SUPPORTED, but only just: 136 of 162 positive (84%); USA exactly at the >half line (28/54). MEAST 54/54. Sensitivity: 15 of 104 comparisons changed sign, so the side test's own hypothesis does not hold. `projects/agentcountry/results/agentcountry-v4/RESULTS.md`.) Set `"approved": true` in `experiments/main_v4.json` and `sensitivity_v4.json`, adding the AI-drafted label to `hypothesis_status`. Run both through `node lab/run.js` with all cores. Analyze **exactly** by the rules in the plan's `analysis` list (supported / not supported / mixed, every strength and placement reported). Write `results/agentcountry-v4/RESULTS.md` with tables and figures, add result nodes to the graph.
3. [x] **03 The Clock Runs Out.** (Run 1: node-shock version (MEAST production loss) done, 420 runs, SUPPORTED by its rules (but the test was easy, said in RESULTS.md). Strait version: see item 6.) Draft hypothesis and analysis rules (labeled), approve, write and run `main.json`, write `RESULTS.md` in the folder.
4. [x] **07 The Bloc Split.** (Run 1: bloc list from Russia's March 2022 'unfriendly countries' list (Al Jazeera + Wikipedia), region rule = majority of members. 192 runs, cap vs off. NOT SUPPORTED by its rules. Pre-registered plan said 48 pairs but the grid gives 96; read as shares, documented.) Replace `data/blocs.assumed.json` with a sourced list (for example: countries that imposed sanctions on Russia in 2022 versus not, with source URLs from a web search) and record the source. Prefer `"cap"` mode. Draft hypothesis (labeled), approve, run, write `RESULTS.md`.
5. [x] **Model changes** (Run 1: changes 1, 2, 4, 5, 6, 7, 8 done, each off by default with byte-identical tests; agentcountry tests 51 -> 86. Change 3 SKIPPED: needs raw data for new products; download list in `projects/agentcountry/docs/model-changes-overnight.md`. Route tags computed with the `searoute` package from hand-picked ports (ASSUMED).) from `research/MODEL_CHANGES.md`, in its priority order, inside `projects/agentcountry`. Each one: off by default, byte-identical results when off (test it), its own tests, docs and changelog entry. If one needs raw data that cannot be downloaded here (the shell's network is restricted, BACI raw files may be unreachable), skip it and say why.
6. [ ] **Unlocked questions.** For each question a finished change unlocks: write its plan (labeled AI-drafted hypothesis), run, write `RESULTS.md`, update its README's "What runs today".
7. [ ] Before stopping: push, update this file's "Next up for Run 2", and send a short status message.

## Run 2 (07:23 to 09:45)
1. [ ] Finish anything left from Run 1 (stop starting new model work by 08:45).
2. [ ] **Papers** in `papers/<name>/` (`main.tex`, `references.bib`, `main.pdf` if a TeX engine can be installed; else leave the `.tex` ready and say so). One for agentcountry v4's main experiment, one for each question with real results. Sections: abstract, introduction and related work (only sources checked by web search, or already linked in `research/open-questions.md`; every reference must resolve), model and data, design (the pre-registered hypothesis and analysis rules, and that AI drafted them), results with figures from the real output files, limitations, AI-use statement. One subagent per paper; then a different subagent checks every number against the output CSVs.
3. [ ] **`MORNING_SUMMARY.md`** at the repo root, in plain English for a 15-year-old: what got done, key results (with the prototype caveat), every paper and its PDF, what failed or was skipped and why, and a "to publish" checklist (read and edit each paper so it says what he believes; where to post: GitHub release, atreyapranav.com; arXiv needs an endorser and a human author who takes responsibility).
4. [ ] Push everything by 09:45 and send a short status message pointing to `MORNING_SUMMARY.md`.

## Next up for Run 2
(Run 1 fills this in.)

## Decisions made overnight
(Each run adds one line per judgment call: what, why.)
- Run 1: question smoke plans now use 2019, because agentcountry version 4 allows software checks on 2019 only. 07's smoke plan still uses the placeholder blocs; that is fine for a software check.
- Run 1: model changes were done by ONE worker in order, not one per change, because every change edits the same function (`simulate()` in model.js) and parallel branches would have conflicted.
- Run 1: updated agentcountry's v4 test that asserted main_v4/sensitivity_v4 were unapproved; it now checks the approval label and still checks that an unapproved copy is refused.
- Run 1: fixed `experiment.js` manifest's `uncommitted_changes` check (pattern `experiments/*.json` also matched files in `experiments/output/`, so main_v4.manifest.json says `true` wrongly; the code was committed at 31a4f61, see RESULTS.md).
- Run 1: instead of copying agentcountry's runner into the adapter, added an optional `hooks` argument to `experiment.js` `runOne` (only `network`). Without hooks the code path and results are unchanged (51 agentcountry tests pass, smoke_v4 CSV byte-identical).
