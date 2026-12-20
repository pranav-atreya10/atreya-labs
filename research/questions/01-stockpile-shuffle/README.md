# The Stockpile Shuffle: Does a coordinated oil stock release cut shortages, or just move them?

> **Status: main plan run, prototype, not validated.** `main.json` (288 runs) was pre-registered and run on 2026-12-20 with an AI-drafted hypothesis that Pranav approved in advance for an overnight run. By its fixed rules the verdict is *mixed* in the model: an IEA-sized release always lowered total shortage outside the Gulf and non-members gained in 95 of 96 cases, but the guess about sharing rules failed (0 of 24); see `RESULTS.md`. This is not a real-world finding. It uses overnight model changes 1, 2, 4 and 5, which are not accepted yet, and an IEA member list from general knowledge that must be checked. Ratings are the research team's judgment, not results.
> Graph node: `rq:energy-c1` (look it up with `node lab/graph/graph.js show rq:energy-c1`).

| | |
|---|---|
| Rank | 1 of 10 |
| Area | energy |
| Fits agentcountry | small change |
| Feasibility | Easy-Medium |
| Novelty | High |
| Test against | 2026 Strait of Hormuz closure + IEA 400 mb release (Mar 2026) |
| Data | BACI (HS 2709); JODI-Oil; EIA international data; IEA stock data; Hormuz Tracker (AIS) |

**In one line:** Did the March 2026 IEA 400 mb release during the Hormuz closure reduce global shortage or shift it onto non-IEA importers?

**What has to change in agentcountry:** Add a stock-release rule for IEA-member stock holders (pro-rata / highest-bidder / targeted variants) and a Hormuz plan file; split metrics by IEA vs non-IEA importers

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** The IEA's March 2026 release was only its sixth collective action ever, and it left each member's share to "national circumstances" ([IEA](https://www.iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict/)). The hole was huge. About 20 million barrels a day, roughly a quarter of seaborne oil, crossed Hormuz in 2025, and flows fell below 10% of normal ([IEA](https://www.iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict/)). Commentators doubted the release would do much ([Al Jazeera](https://www.aljazeera.com/amp/economy/2026/3/12/why-historic-oil-reserves-release-may-do-little-to-bring-down-rising-prices)). The unmodeled question is distribution. Released barrels can go to the highest bidder, and many of the most Hormuz-dependent importers are not IEA members. Hormuz carried about **20% of Pakistan's imports and 12% of India's**, against about 1% of US imports ([BCG](https://www.bcg.com/publications/2026/strait-of-hormuz-disruption-lessons)). The team found no network or agent model of this release, which is unsurprising for an event only nine months old.

**Closest work.** Oil-network studies that remove countries mechanically ([Wei et al.](https://arxiv.org/html/2406.11467v1); [Kang et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC10906889/)). An agent-based shipping model showing Hormuz losses grow faster than closure length because ships cannot reroute ([Devetak et al.](https://arxiv.org/html/2606.13431)). A Dallas Fed estimate of US inflation effects ([WP2638](https://www.dallasfed.org/research/papers/2026/wp2638)). None models stocks, release rules and switching buyers together.

**Data and limits.** BACI crude (HS 2709) for the 2023–24 network, because 2026 BACI is not out. Monthly JODI-Oil and EIA data to track 2026; their availability is stated from general knowledge and was not checked. IEA member stocks are documented, but non-IEA stocks are opaque. AIS undercounts ships with transponders switched off ([Hormuz Tracker](https://datalab.wto.org/sites/default/files/2026-06/Hormuz%20Tracker%20insights_15%20June%202026%20%281%29.pdf)).

**Architecture fit: small change.** The crude network, monthly steps, Gulf exporter shocks, switching and stocks all run as-is. The smallest change is a **release rule** that lets IEA members' stocks flow out on a schedule, with three variants in plan files: pro-rata to the holder's own market, sold to the highest bidder, or targeted to the worst-hit importers. The existing switching-vs-no-switching metric becomes release-vs-no-release, broken down by IEA and non-IEA importers.

**Validation, ratings and novelty check.** Compare simulated 2026 import drops with JODI monthly data, keeping in mind that governments took more than 200 demand and supply measures ([BCG](https://www.bcg.com/publications/2026/strait-of-hormuz-disruption-lessons)). Feasibility is Easy–Medium and novelty High. Before claiming novelty, search Scholar, arXiv and SSRN for "Hormuz 2026" with "stock release", and check for IEA or Oxford Institute for Energy Studies post-mortems.

## What runs today

Checked against the agentcountry snapshot in `projects/agentcountry/` on 2026-12-20, with the overnight model changes (off by default, not accepted yet; see `projects/agentcountry/docs/model-changes-overnight.md`). Question plans run on it through `lab/adapters/agentcountry.js`.

- **Runs now (`main.json`, `scenario.js`):** a Gulf shock in two versions: Saudi Arabia plus the rest of the Middle East losing output together (`alsoTargets`, change 1), or a Hormuz lane closure (`closures`, change 2). JODI stock days for the places that report them (`stocks: "jodi"`, change 4). A stock release by the 15 IEA-member nodes (`release`, change 4). Four sharing rules: `proRata`, `history`, `needFirst` and `membersFirst` (`allocation`/`priorityOf`, change 5). Result columns split shortage into IEA holders and non-holders. `scenario.js` turns scalar plan settings (`shock`, `releaseSize`, `releaseStart`, `releaseSteps`, `sharing`) into the list and object settings, because `lab/run.js` cannot write those to its CSV.
- **Still missing:** 2026 networks (BACI ends before 2026), prices or real bidding ("highest bidder" is only the `membersFirst` stand-in), a sharing rule that applies to released barrels only, stocks for places without JODI data (China etc.), a checked IEA member list, and the validation test in `validation/`. See `notes/README.md`.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
