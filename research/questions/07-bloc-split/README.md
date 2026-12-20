# The Bloc Split: Does splitting the world into trade camps make an oil shock better or worse?

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:sanc-q8` (look it up with `node lab/graph/graph.js show rq:sanc-q8`).

| | |
|---|---|
| Rank | 7 of 10 |
| Area | sanctions |
| Fits agentcountry | small change |
| Feasibility | Easy-Medium |
| Novelty | Medium-High |
| Test against | Russia 2022 oil reallocation (partial) |
| Data | BACI (HS 2709) |

**In one line:** Compare shortage propagation for identical oil outages under one-world vs two-bloc networks, incl. connector countries

**What has to change in agentcountry:** Add a bloc list that drops or caps cross-bloc routes when the network is built (no such setting exists yet).

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** The IMF has estimated fragmentation's GDP costs ([IMF SDN 2023/001](https://www.imf.org/en/publications/staff-discussion-notes/issues/2023/01/11/geo-economic-fragmentation-and-the-future-of-multilateralism-527266)). It also warns that connector countries' short-term gains may raise their long-run vulnerability ([IMF WP 2025/129](https://www.imf.org/en/publications/wp/issues/2025/06/27/demystifying-trade-patterns-in-a-fragmenting-world-567071)). The shortage side looks little studied: give the same oil outage to a one-world network and a two-bloc network, and see who runs short.

**Data and limits.** BACI crude plus a bloc assignment per country, which is a judgment call that must be stated openly. There is no clean real-world test.

**Architecture fit: small change** (checked against the code: no bloc setting exists yet). It runs on the same crude network. A new bloc list, applied when the network is built, blocks switching (and routeGrowth) across bloc lines, and the experiment runner compares bloc vs no-bloc runs for identical shocks. Connector countries can be left unblocked to see whether they absorb or spread shortage.

**Validation, ratings and novelty check.** Russia's 2022 oil reallocation is a partial check. Feasibility is Easy–Medium and novelty Medium–High for the shortage framing. Check the ESCB fragmentation report and the WTO World Trade Report 2025, neither of which could be read.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** `scenario.js` + `smoke.json` (a software check, not a result). The scenario reads `data/blocs.assumed.json`, a **PLACEHOLDER bloc list picked by an AI, not sourced**, and either caps cross-bloc routes at their normal flow (`blocs: "cap"`, so nobody can switch more orders across a bloc line) or removes them (`blocs: "drop"`). It adds columns for shortage inside the shocked bloc, in the other blocs and in unaligned (connector) countries. Run it with `node lab/run.js --questions --only 07`.
- **Before any real run:** replace the bloc list with one you choose from a named source, and write that source in the file. Note that `"drop"` changes how much countries produce before the shock even starts (the model works production out from trade), so `"cap"` is the cleaner comparison.
- **Needs a change inside agentcountry:** nothing for the basic comparison. See `research/MODEL_CHANGES.md` for later ideas.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
