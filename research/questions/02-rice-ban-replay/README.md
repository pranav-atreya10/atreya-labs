# The Rice Ban Replay: When India stopped selling rice, which shortage-sharing rule matches what happened?

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:food-bc` (look it up with `node lab/graph/graph.js show rq:food-bc`).

| | |
|---|---|
| Rank | 2 of 10 |
| Area | food |
| Fits agentcountry | small change |
| Feasibility | Easy-Medium |
| Novelty | Medium-High |
| Test against | India non-basmati rice export ban, July 2023 |
| Data | BACI (HS 1006); UN Comtrade; USDA PSD |

**In one line:** Score pro-rata, reserves-first, poorest-cut-first and partner-loyalty allocation rules against observed 2023-24 rice flows after India's July 2023 ban

**What has to change in agentcountry:** New commodity HS 1006; make allocation rule swappable; add a validation script scoring simulated vs observed bilateral changes

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** Every cascade model must decide who gets cut when supply falls, yet the best-known food model's authors say this rule is **"not empirically settled"** ([FSC GitHub](https://github.com/mjpuma/FoodShockCascadeModel)). Earlier work found poorer importers lose more, but looked only at first-round effects ([Distefano et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6082532)). India's July 2023 ban on non-basmati white rice is a clean natural experiment. The Thai benchmark price rose 22%, and importers across Asia and Africa had to find new suppliers ([CGIAR/IFPRI](https://www.cgiar.org/news-events/news/indias-export-restrictions-on-rice-continue-to-disrupt-global-markets-supplies-and-prices)).

**Closest work.** The Food Shock Cascade (FSC) model is structurally close to agentcountry, with country nodes, bans, stocks and three allocation rules ([FSC GitHub](https://github.com/mjpuma/FoodShockCascadeModel)). Credit it as the baseline. Its page shows no licence, so ask before reusing code. Fosch et al. publish code that allocates partly by inverse GDP ([arXiv 2603.01740](https://arxiv.org/html/2603.01740)).

**Data and limits.** BACI or Comtrade rice (HS 1006): 2022 as the baseline, 2023–24 as the outcome. USDA PSD for stocks. Annual data blur monthly dynamics, re-exports through trading hubs muddy who consumed what, and stock data have gaps.

**Architecture fit: small change.** Swap the commodity to HS 1006 and the India export cut runs as an ordinary shock. The smallest change is making the **allocation rule swappable** (pro-rata, reserves-first, poorest-cut-first, loyal-to-old-partners) and adding a **validation script** that scores simulated against observed 2023–24 bilateral changes. That script is the lab's most reusable asset, because every later project can call it.

**Validation, ratings and novelty check.** The observed 2023–24 flows are the test. Feasibility is Easy–Medium and novelty Medium–High, because validation itself is rare. Read existing post-ban analyses first ([USDA ERS](https://www.ers.usda.gov/data-products/charts-of-note/107638); [MPRA 123305](https://mpra.ub.uni-muenchen.de/123305/1/MPRA_paper_123305.pdf)), and check whether the FSC authors have published a hindcast.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20. Question plans run on it through `lab/adapters/agentcountry.js` (see the lab README, "Research questions").

- **Runs now:** nothing on rice. Today's model only has crude oil. The scoring idea (compare simulated and real changes in who buys from whom) could be tried on oil first, as practice.
- **Needs a change inside agentcountry:** rice data (HS 1006) with non-EIA production numbers (change 3), a choice of shortage-sharing rules to compare (change 5), and an export-only shock for India's ban (change 6). See `research/MODEL_CHANGES.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
