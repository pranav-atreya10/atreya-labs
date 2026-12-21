# Morning summary (20 December 2026)

Hi Pranav. Here is what happened overnight, in plain words.

**First, the honest bit:** the work was meant to be finished and pushed by 09:45. It was not. The second run stopped at about 08:06 without writing this summary, and the last pieces (the Stockpile Shuffle paper, this file, the final push) were finished in a third run at about 12:30. Another session also pushed some late work at about 12:24 (see below). Nothing was lost, it is just late.

**Second, the important caveat:** agentcountry is an **unvalidated prototype**. It has never been checked against a real oil crisis. Every result below is about how *the model* behaves, not about real countries. None of it is a real-world finding yet. Also, every hypothesis was **drafted by AI (Claude) and approved by you for an overnight run** (you decided that in advance). Every plan, result and paper says this.

## Afternoon update (20 December 2026, about 13:10-13:55)

Pranav uploaded the missing data (BACI filtered to 13 products, FAOSTAT, USDA PSD, JODI-Gas). One AI session (Claude) then did the rest. **Same caveats as above:** the model is an **unvalidated prototype**, every hypothesis was **drafted by AI (Claude) and approved by Pranav Atreya** (his standing decision), and nothing below is a real-world finding.

**Data checks.**
- Pranav's filtered BACI file was checked against the crude-oil data already in the repository: its crude rows rebuild **every** route, replaced quantity and node use for all 8 years, to the last rounded digit (`projects/agentcountry/data/raw/baci/BACI_HS17_filtered.csv.gz.verification.json`). There is an empty field for the sha256 of the original zip, for when Pranav sends it.
- Licences (checked by web search): FAOSTAT and USDA PSD are CC BY 4.0; BACI is Etalab 2.0; JODI-Gas is "freely available" but names no licence and no redistribution terms. So the PSD and BACI files are committed; the JODI-Gas file is **not** (only a small yearly extract), and the FAOSTAT zip is not either (25.1 MB, over the size limit; a rice and wheat extract is committed).

**What the new data unlocked: model change 3 (new products).** A plan can now say `"product"`: rice, wheat, LNG, urea, potash or HS 811292, with `"production"` saying where output comes from (FAOSTAT or USDA PSD for rice and wheat; JODI-Gas or trade for LNG). Crude oil stays the default and every old result is byte-identical. Each product has its own unit and data-quality grades. **Assumed and flagged:** urea, potash and HS 811292 have no production data here, so production = exports; **HS 811292 bundles seven metals and is not gallium**; the network settings (spare output, route growth, switching) are crude oil's for every product. Details: `projects/agentcountry/docs/model-changes-overnight.md`, "Change 3".

**Verdicts (each plan was written and committed before it ran):**

| Question | Verdict | In plain words (model only) |
|---|---|---|
| 02 Rice Ban Replay | **Not supported; failed its real-event test** | No sharing rule reproduces which places lost rice imports in 2023-24 (rank correlations around -0.1). Even "you lose what you used to buy from India" fails: other things (El Nino, Indonesia buying nine times more, China buying less) drove the real changes. This was the first time agentcountry was compared with a real event for any product, and it lost. |
| 04 Ban Domino | **Mixed** | Rice has a sharp tipping point: if exporters ban when they are 2% short and copy each other easily, all 8 ban; at 5% none do. Wheat never cascades. Stocks never add bans but do not stop the rice chain. The ban rule's numbers are invented, not measured. |
| 05 Gas Grab | **Not supported; narrowly failed its 2022 check** | When Europe is served first, South Asia's LNG shortage is about four times bigger. But term contracts protect far less than predicted (80% contracts cut South Asia's shortage by only 4-51%). South Asia's imports fell 9-36% in exactly half the runs with Europe's 65% jump (more than half was needed to match the EIA's -18%). |
| 08 Nowhere-to-Switch (HS 811292, **not gallium**) | **Mixed** | Most of a Chinese export cut becomes shortage elsewhere, more room for other sellers' routes barely helps, and two months of stocks help a lot. On this bundle China is only 27% of exports, so it is not a real "one country makes almost all" case. |
| 10 Fertilizer Ripple (urea part only) | **Mixed** | A Hormuz closure leaves 15-16 places short of urea that buy almost none from the Gulf (when sellers share pro-rata), but only 3-4 when sellers keep their old customers first. The food link (fertilizer -> crops) is not built. |

**What still cannot run:** the fertilizer-to-crop link (a two-network layer); gallium itself (needs gallium-only trade and USGS production data); a "poorest cut first" rule (needs income data); prices and contract defaults for LNG; real ban dates (IFPRI tracker) to test the Ban Domino; maize. The map page does not offer the new products yet.

**How it was run.** This session had no tool for starting separate AI helpers, so one session did the five questions one after another, each in its own git worktree and branch (`q/<question>`), then merged them. All tests pass (lab 21, template 5, agentcountry 95 JavaScript + 55 Python, graph check OK).

**For Pranav:** read and accept or reject change 3 (like changes 1-8), check the assumed rules above, and send the sha256 of the BACI zip you filtered.

## What got done

- **agentcountry moved into the lab**, with its full history, and the lab now runs its version 4 plans exactly like agentcountry's own runner does.
- **Seven model changes** were added to agentcountry (several things shocked at once, closing sea lanes like Hormuz, stocks per place and stock releases, different rules for sharing a shortage, export bans, demand jumps, term contracts). Each is **off by default**, so old results come out byte-for-byte the same. agentcountry's tests went from 51 to 86.
- **Experiments run** (all with plans committed *before* running, so the prediction could not be changed after seeing the answer):
  - agentcountry v4 main experiment (864 runs) and its sensitivity check
  - 03 The Clock Runs Out, two versions: Gulf production lost (420 runs) and Strait of Hormuz closed (420 runs)
  - 07 The Bloc Split (192 runs)
  - 06 The Double Squeeze (576 runs)
  - 01 The Stockpile Shuffle (108 runs)
- **Five paper drafts** in LaTeX, each with a compiled PDF. Each one was checked by a **separate** AI session that did not write it: it recomputed every number from the raw result files and fixed any mismatches (see each paper's `NUMBERS_CHECK.md`). References were checked by web search (`REFERENCES_CHECK.md`).
- All tests pass (lab 21, template 5, agentcountry 86, graph check OK), and everything is pushed to `main`.

## Key results (in the model only)

| Experiment | Verdict by the rules written beforehand | In one sentence |
|---|---|---|
| agentcountry v4 main | **Supported, only just** | When buyers can switch suppliers easily, a big shock passes on more shortage per lost barrel than a small one. 84% of comparisons agreed, but the USA was exactly on the line (28 of 54). The side test failed: 15 of 104 comparisons flipped when one assumption was changed. |
| 03 Clock Runs Out (production lost) | **Supported** (but it was an easy test) | Stocks protect other importers for roughly as long as they last: with a full Gulf loss, 30 days of stocks buys 0-1 month, 60 days buys 4-6 months, 90 days buys 9-12+ months. |
| 03 Clock Runs Out (Hormuz closed) | **Mixed** | The stocks part held, but a *half* closure caused no shortage at all in the model, because routes can grow to 3× their normal size. That is a model assumption, not reality. |
| 06 Double Squeeze | **Not supported** | Closing Hormuz and Bab-el-Mandeb together was usually *not* worse than the two added up: of 36 groups, 3 were more, 12 about equal, 21 less (median ratio 0.98). |
| 07 Bloc Split | **Not supported** | Splitting the network into sanctions blocs barely changed total shortage (+0.6%), and the pre-set rules for "supported" were not met. |
| 01 Stockpile Shuffle | **Supported** | A coordinated IEA stock release cut total shortage in all 54 groups and did not push shortage onto non-members. But only about 0.4 barrels of shortage was cut per barrel released, and in a few 2018 settings the IEA holders themselves ended up worse off. |
| Exposure Scorecard (an "also considered" idea) | **Mixed** | Run by Run 1 and merged late by another session at 12:23. No paper. See `research/questions/also-considered/exposure-scorecard/RESULTS.md`. |
| Narrow Canal (an "also considered" idea) | **Not supported** | Same: run in Run 1, merged at 12:23, no paper. Its own RESULTS says one of its rules was partly impossible to pass (a design mistake). |

## The papers

Every paper has author line "Pranav Atreya, Atreya Labs" and an AI-use statement. **You have not read any of them yet, and each one says so.** Ten papers now (five overnight, five added on 21 December for the afternoon questions). All ten PDFs are also in **`papers/all/`** with readable names (see its `README.md`), and each is copied as `paper.pdf` into its own question folder (and `projects/agentcountry/paper.pdf`). Never edit a copy: after recompiling a paper run `scripts/sync-papers.sh`; `lab/tests/papers.test.js` fails if a copy drifts.

| Paper | Source PDF | Verdict | Pages |
|---|---|---|---|
| When Does Supplier Switching Pass On Crude-Oil Shortages? (agentcountry v4) | `papers/agentcountry-v4/main.pdf` | Supported, only just | 11 |
| The Stockpile Shuffle (01) | `papers/01-stockpile-shuffle/main.pdf` | Supported | 9 |
| Replaying India's 2023 Rice Export Ban: a real-event test the model failed (02) | `papers/02-rice-ban-replay/main.pdf` | Not supported; real-event test **failed** | 8 |
| How Long Do Oil Stocks Protect Importers When Gulf Oil Stops? (03) | `papers/03-clock-runs-out/main.pdf` | Supported / Mixed (strait) | 16 |
| The Ban Domino (04) | `papers/04-ban-domino/main.pdf` | Mixed (one run from "not supported") | 7 |
| The Gas Grab: a 2022 check the model narrowly failed (05) | `papers/05-gas-grab/main.pdf` | Not supported; 2022 check **failed** narrowly | 7 |
| The Double Squeeze (06) | `papers/06-double-squeeze/main.pdf` | Not supported | 10 |
| Splitting an Oil-Trade Network into Sanctions Blocs (07) | `papers/07-bloc-split/main.pdf` | Not supported | 9 |
| Nowhere to Switch? HS 811292, a bundle of seven metals, **not gallium** (08) | `papers/08-nowhere-to-switch-test/main.pdf` | Mixed | 6 |
| The Fertilizer Ripple, Part One: urea only, **crop link not built** (10) | `papers/10-fertilizer-ripple/main.pdf` | Mixed | 7 |

Each folder also has `main.tex` (the source), `references.bib`, the figures, `NUMBERS_CHECK.md` (what the check found and fixed, and its open doubts) and `REFERENCES_CHECK.md` (how each source was checked). For the five new papers the number check is a script (`check_numbers.py`) that recomputes every number in the text from the raw output files and fails on any mismatch or any number it cannot tie to a source; all five pass. It was written by the same AI session that wrote the papers (no separate helper agent was available), so it is independent in code, not in author. It found and fixed a few mistakes (for example, 08 said two importers bought almost all of the bundle from China; there are three), and it lists small slips in the 04 and 10 `RESULTS.md` files, which were left unchanged.

## What failed, was skipped, or needs you

- **Two studies of the same question, three times.** Run 1 had already run its own separate studies of 01, 03 (strait) and 06, but never merged them, so Run 2 did not know and ran new ones. The Run 1 versions are kept unchanged on the branches `archive/run1-01-stockpile-shuffle`, `archive/run1-03-strait` and `archive/run1-06-double-squeeze`. Their verdicts: 01 **mixed**, 03 strait **mixed** (same as Run 2), 06 **mixed** (its hypothesis was the opposite one, and it agrees that two closures were not worse than the sum). Each RESULTS file and paper now mentions the other study. **If you publish one, mention both**: picking only the one whose verdict you like would be unfair to readers.

- **One push went out with a failing test.** After merging the other session's 12:23 work, one lab test broke (it used the narrow-canal folder as an example of "nothing runnable", and that folder became runnable). Run 3 pushed once before noticing, then fixed the test (it now uses `oil-swap`) and pushed again with everything passing. The model itself was not affected.
- **(Done in the afternoon, see "Afternoon update" above.)** **Model change 3 (new products: rice, wheat, LNG, fertilizer) was skipped.** It needs raw data files that this computer cannot download. The exact list of files, where to get them and which folder to put them in is in `projects/agentcountry/docs/model-changes-overnight.md` (section "Change 3"). The URLs there were written from general knowledge, so open each one and check it first.
- **(They ran in the afternoon, see above.)** **Because of that, questions 02, 04, 05, 08 and 10 did not run.** They all need a product other than crude oil. Question 09 could partly run, but it was not started (there was not enough time before the cut-off for new work).
- **Question 07's plan had a counting mistake**: it said 48 pairs, but the grid gives 96. The results were read as shares, and this is written in its `RESULTS.md`.
- **Some AI-seen-first problems**: for 01 and 03 the AI had seen a smoke run (and for 03, one real run by accident) before it wrote the hypothesis. This is disclosed in each plan and paper, but it means those hypotheses were not written fully blind.
- **The IEA member list** (question 01) was written by the AI from memory before the runs. Afterwards it was checked against the IEA website and all 32 names match. The source note in `research/questions/01-stockpile-shuffle/data/` now records that check (fixed 12:55).
- **The repository is private**, and each paper links to it. If you publish a paper, make the repo (or a copy of it) public first, or the links will not work.

## Fixed after the overnight runs (12:55)

- IEA member list source note updated: checked line by line against the IEA page, all 32 match.
- The leftover branch `overnight/import` is fully merged into `main` and safe to delete, but this session is not allowed to delete branches. Delete it on GitHub (Branches page, trash icon) if you want.
- Not changed on purpose: question 07's plan still says 48 pairs. It is the plan written before the run, so it stays as it was; the correction is in its `RESULTS.md`.

## To publish (checklist)

1. **Read each paper all the way through.** Change anything that does not say what *you* believe or would say. You are the author, so you are responsible for every sentence, even the ones the AI wrote.
2. Read each `NUMBERS_CHECK.md` "Open doubts" section and decide what to do about each one.
3. Open every link in each `REFERENCES_CHECK.md` once in a browser.
4. Make sure the "prototype, not validated" and "hypothesis drafted by AI" sentences stay in. Do not let any version call the results real-world findings.
5. Decide whether to publish each one at all (each has an open "Publish paper draft" decision in the lab graph).
6. Choose where:
   - **GitHub release** on `pranav-atreya10/atreya-labs`: easy, but the repo must be public for others to see it.
   - **Your site, atreyapranav.com**: you control it, and it is good for drafts.
   - **arXiv**: a first-time poster needs an **endorser** (someone already publishing in that area), and arXiv expects a human author who takes full responsibility for the paper. Check its rules on AI-assisted writing first.
   - Talk to a parent or teacher before posting anything publicly under your name.
7. Nothing has been submitted anywhere. That is your call.

## Where to look next

- Plan and final status: `OVERNIGHT_PLAN.md`
- Each experiment's full results: `projects/agentcountry/results/agentcountry-v4/RESULTS.md` and `research/questions/<number>-<name>/RESULTS.md`
- Everything connected together: `lab/graph/GRAPH.md`
