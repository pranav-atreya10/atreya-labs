# The Fake Leak Detector: Can trade-data detectives really spot sanctions dodging?

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:sanc-q3` (look it up with `node lab/graph/graph.js show rq:sanc-q3`).

| | |
|---|---|
| Rank | 9 of 10 |
| Area | sanctions |
| Fits agentcountry | small change |
| Feasibility | Easy-Medium |
| Novelty | High |
| Test against | Russia 2022 connector-country trade; gallium 2023-26 |
| Data | BACI (HS6); UN Comtrade monthly; China customs |

**In one line:** Use the simulator to plant known rerouting through connector countries, add CIF/FOB and timing noise, and measure detection power and false-alarm rates of mirror-trade methods

**What has to change in agentcountry:** Add a leak rule routing a known share of banned flows via connector nodes; add a noisy mirror-data output generator

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** Researchers flag sanctions evasion using gaps between export and import records. The authors who use this method warn that the gaps may just reflect valuation and timing differences ([Oxford](https://users.ox.ac.uk/~econ0247/Roundabout.pdf)). HS6 data cannot separate re-exports from local production ([RIETI](https://www.rieti.go.jp/jp/publications/dp/26e036.pdf)). For gallium, the smuggled volume is simply unknown ([CSIS](https://www.csis.org/analysis/us-china-trade-truce-has-not-solved-gallium-problem)). Because no ground truth exists, nobody knows how often these detectors raise false alarms.

**Architecture fit: small change.** The simulator becomes a test-data generator. Add a **"leak" rule** that sends a known share of a banned flow through connector countries, then add realistic CIF/FOB and timing noise to produce fake mirror data. Run existing detection methods on the output and score how often they catch the planted leaks.

**Data, validation, ratings and novelty check.** Calibrate to Russia 2022 connector trade. Feasibility is Easy–Medium and novelty High. One honest caution: the notes did not search the long-running trade-misinvoicing literature, which has its own mirror-statistics methods. Check it first. This suits a member who likes data science more than simulation.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now, partly, with a `scenario.js`:** a **static** leak (before the run, move a known share of a banned exporter's flow so it goes through a connector country instead) and a noisy "mirror data" output (extra result columns, made with a fixed random seed so runs repeat). No model change is needed for that.
- **Needs a change inside agentcountry:** a **dynamic** leak, where rerouting starts only when a ban starts, needs a rule inside the run (best built on change 6). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
