# The Nowhere-to-Switch Test: What happens when one country makes almost all of something?

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:energy-c3` (look it up with `node lab/graph/graph.js show rq:energy-c3`).

| | |
|---|---|
| Rank | 8 of 10 |
| Area | critical minerals |
| Fits agentcountry | small change |
| Feasibility | Medium |
| Novelty | High |
| Test against | China gallium controls 2023-26 (exports -94% in 2025, price split) |
| Data | BACI (HS 8112.92, verify); UN Comtrade; China customs; USGS Mineral Commodity Summaries |

**In one line:** How far do inventories, capacity growth and rerouting offset a dominant supplier's controls when alternatives cannot scale (gallium)?

**What has to change in agentcountry:** New commodity code; cap how fast non-Chinese exporters can grow (tune routeGrowth); feedstock two-layer link is a later extension

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** Gallium is the extreme case for agentcountry's switching logic. China's unwrought gallium exports **fell 94% in 2025**, and the US import share from China dropped from about 38% to under 5%. Prices outside China hit **$1,850/kg in April 2026 while staying flat inside China**. Some "alternative" recycled supply probably started as Chinese feedstock ([CSIS](https://www.csis.org/analysis/us-china-trade-truce-has-not-solved-gallium-problem)). The USGS loss estimate omits switching entirely ([USGS OFR 2024-1057](https://pubs.usgs.gov/publication/ofr20241057/full)). The ADB study found no diversion, but its data end before China's December 2024 ban ([ADB](https://www.adb.org/sites/default/files/institutional-document/1156756/adpr2026bp-7-impact-prc-export-licensing.pdf)).

**Data and limits.** Volumes are tiny, and the relevant HS code (8112.92) lumps gallium with other minor metals, so it should be confirmed before use. Prices sit behind paywalls, and inventories are opaque.

**Architecture fit: small change.** Swap in the new commodity and add a **capacity cap on how fast non-Chinese exporters can grow output**, which mostly means tuning routeGrowth. Run with and without that cap. The "recycled supply is really Chinese" twist would need a two-layer feedstock link, which is a later extension.

**Validation, ratings and novelty check.** The 2023–26 export collapse and US import-share shift. Feasibility is Medium and novelty High. Several possibly overlapping works were found but not read: [ECB OP384](https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op384.en.pdf), [Klimek et al.](https://arxiv.org/pdf/1504.03508), [UI 2025](https://ui.se/globalassets/ui.se-eng/publications/other-publications/chinas-mineral-export-restrictions_market-impacts-and-implications_nkk_2025.pdf), [PNNL](https://www.pnnl.gov/publications/critical-minerals-and-global-supply-chain) and [arXiv 2607.17491](https://arxiv.org/pdf/2607.17491). Read them first.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** the switching side can be practised on oil: `routeGrowth` (how far a route may grow) is already a plan setting, so a plan can sweep it for a big exporter's shock. That is practice, not this question.
- **Needs a change inside agentcountry:** the real product (a new commodity code and its production data, change 3). The feedstock link is a later, bigger step. See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
