# Ten open questions agentcountry can answer next

The best next projects for Atreya Labs all ask agentcountry's own question in a new setting: **when does switching suppliers reduce a shortage, and when does it just pass the shortage on?** Most of them run on the existing architecture: the BACI-built country network, monthly steps, shocks, supplier switching, stocks, routeGrowth, plan files and the switching-vs-no-switching metrics. Each needs at most one new rule or one new commodity code. Recent work in energy, shipping chokepoints, food, sanctions and payments measures first-round damage well. It rarely models how buyers switch or who ends up short, and it almost never checks whether a model reproduces what actually happened. The first pick is **"The Stockpile Shuffle"**: did the record 400-million-barrel IEA oil release during the 2026 Strait of Hormuz closure cut shortages worldwide, or mostly move them to countries outside the IEA? It reuses the crude model almost unchanged and is too recent to have a literature. The second, **"The Rice Ban Replay"**, tests which shortage-sharing rule matches what really happened after India's 2023 rice export ban. It is the cleanest way to give the lab a validation harness, meaning a script that scores the model against real data. These two can run side by side on one code base. A third, **"The Clock Runs Out"**, reuses the Hormuz scenario to find how long a closure can last before stocks stop protecting importers. Three warnings apply. Close work appeared in 2026, especially in food and chokepoints. Stock and inventory data are the weakest input everywhere. And every "this looks new" judgment comes from a limited search that must be redone before the lab claims it is first.

## Terms used in this report

| Term | Plain meaning |
|---|---|
| **ABM (agent-based model)** | A simulation where each actor (a country, a buyer) follows its own rules, and the big picture emerges from how they interact |
| **BACI** | A free, cleaned version of UN trade data from the French institute CEPII. It covers about 200 countries, by product and year, and runs about 1–2 years behind |
| **HS code** | The product code customs offices use (e.g. 1006 = rice, 2709 = crude oil). HS6 means the six-digit level |
| **Mirror trade data** | What country A says it exported to B, set against what B says it imported from A. Gaps can hint at rerouting, but also come from accounting differences |
| **CIF / FOB** | Two ways to value goods. CIF includes shipping and insurance and FOB does not, so mirror data never match exactly |
| **AIS** | Ship radio transponders. Trackers such as IMF PortWatch use them, but ships can switch them off |
| **Chokepoint** | A narrow sea passage that much trade must use (Hormuz, Suez, Bab el-Mandeb, Malacca, Panama) |
| **Strategic stocks** | Government emergency reserves, e.g. oil held to release in a crisis |
| **Spot vs term contract** | Spot means buying one cargo now at today's price. Term means a long contract with fixed volumes |
| **Allocation rule** | Who gets cut when supply is short. Pro-rata cuts everyone by the same percentage |
| **Validation / hindcast** | Running the model on a past event and checking whether it reproduces what really happened |
| **Connector country** | A country between blocs that trades with both (e.g. Kazakhstan, Vietnam) |
| **LLM agent** | An agent whose decisions come from a large language model instead of a written rule |

## Three patterns that make agentcountry's niche real

### Switching is weaker than standard models assume

Most standard models of trade fragmentation assume buyers can switch to new suppliers smoothly. Real episodes keep showing they cannot, at least not quickly. After US export controls, US suppliers **formed no new ties with domestic or allied customers over three years** ([NY Fed](https://libertystreeteconomics.newyorkfed.org/2024/04/the-anatomy-of-export-controls)). After China's 2023 gallium, germanium and graphite licensing, US imports from China fell by about a third, with **no significant diversion to other suppliers** ([ADB](https://www.adb.org/sites/default/files/institutional-document/1156756/adpr2026bp-7-impact-prc-export-licensing.pdf)). When the West cut sanctioned exports to Russia, rising exports to Armenia, Kazakhstan and Kyrgyzstan offset **under 10%** of the drop, though more than 230 individual products showed offsets above 50% ([Oxford](https://users.ox.ac.uk/~econ0247/Roundabout.pdf)). During the 2023 Panama drought, canal voyages ran about 12% longer, **with no significant rerouting** ([ADB WP822](https://www.adb.org/sites/default/files/publication/1100531/ewp-822-panama-canal-drought-asia-us-trade.pdf)). A model that treats switching as slow, costly and capacity-limited, and measures it against "no switching", is built for exactly this gap. agentcountry's switching-vs-no-switching metrics already do that.

### Validation is the common gap

Most models are never tested against reality. A leading oil trade network study models **"no rerouting, substitution, price response, or other adaptive behavior"** and compares with real crises only qualitatively ([Wei et al.](https://arxiv.org/html/2406.11467v1)). The top 2026 food-shock paper calls its results **"stress tests, not forecasts"** ([Fosch et al.](https://arxiv.org/html/2603.01740)). The main chokepoint paper says its loss parameters are assumed, not validated ([Verschuur et al.](https://link.springer.com/10.1038/s41467-025-65403-w)). For LLM-agent simulations, a review of 35 papers found **15 were validated only by subjective judgment** and none ran proper sensitivity analysis ([Larooij & Törnberg](https://arxiv.org/pdf/2504.03274)). For a student lab, "we checked it against a real event, and here is where it fails" can matter more than a fancier model.

### The 2026 Hormuz closure is one test case for four fields

The Strait of Hormuz closed on 28 February 2026. By early March, outbound crude was down about 95%, LNG about 99% and fertilizer-related cargoes about 94%. The Gulf had supplied about **50% of seaborne sulphur and 25% of urea** ([Hormuz Tracker](https://datalab.wto.org/sites/default/files/2026-06/Hormuz%20Tracker%20insights_15%20June%202026%20%281%29.pdf)). On 11 March, the 32 IEA members agreed to release **400 million barrels**, the largest release in IEA history ([IEA](https://www.iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict/)). China's CIPS payment system hit a record daily volume in March ([Carnegie](https://carnegieendowment.org/research/2026/06/renminbi-internationalization-hormuz-iran-war-limits)). In July, transits were still low and the Red Sea was again under attack ([USNI News](https://news.usni.org/2026/07/24/hormuz-transits-remain-low-houthis-resume-attacks-in-red-sea)). Building one Hormuz plan file and reusing it across questions is therefore the most efficient move the lab can make.

Passed-on shortages also tend to land on the poorest, price-taking importers. In 2022, while Europe bid heavily for spot LNG, Bangladesh shed nearly 20% of peak summer electricity load ([IEA](https://www.iea.org/reports/gas-market-lessons-from-the-2022-2023-energy-crisis/impact-analysis-of-the-two-largest-lng-import-regions)). Poorer food importers lose more imports after shocks ([Distefano et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6082532)). And chokepoint costs fall hardest on small economies along routes with few alternatives ([Dallas Fed WP2641](https://www.dallasfed.org/~/media/documents/research/papers/2026/wp2641.pdf)). "Who ends up short?" is the common output metric.

## The top ten, ranked with architecture fit as a major factor

The ranking weighs four things: how well each question fits the existing architecture, whether a clean real event exists to test against, whether free data suffice, and how much close work exists. "As-is" means the question runs with a new plan file and existing features. "Small change" means one new rule or one new commodity code. "New layer" means a new kind of data attached to the network. The ratings are the research team's judgment. **The notes did not inspect agentcountry's code**, so the fit judgments rely on the architecture as described: BACI country nodes, monthly steps, shocks, switching, stocks, routeGrowth, plan files with an experiment runner, and switching-vs-no-switching metrics.

**Checked against the code afterwards** (`simulation/js/model.js`, `oil-network.js`, `src/build_oil_network.py`):
- **Confirmed:** monthly steps, `stockDays`, `routeGrowth`, `switching`, `spare`, `duration`/`repair`, and a custom `shockPath` all exist, so The Clock Runs Out really does run as-is (sweep `duration`, `stockDays` and `shockPath` in a plan file).
- **One target per run:** a shock hits one `target` node (a country or a built-in region such as `MEAST`). A Hormuz closure can use the Gulf region as the target, but The Double Squeeze and any multi-country shock need a small change to accept several targets.
- **New commodities are more than a new code:** the build script hardcodes crude (`PRODUCT = "270900"`) and takes production from EIA, which covers oil only. Rice, LNG, gallium and fertilizer each need the product code made a setting **and** a new production source (for example FAOSTAT or USDA PSD for rice, USGS for gallium). Count that as a small-to-medium change, done once and then reused.
- **The Bloc Split is a small change, not as-is:** there is no setting that blocks switching between camps. Buyers can only switch along routes that already exist, so the fix is a bloc list that drops or caps cross-bloc routes when the network is built.
- **Stocks are never exported** in the model, which is why The Stockpile Shuffle needs its new release rule.

| Rank | Name | Fit | Feasibility | Novelty | Validation event |
|---|---|---|---|---|---|
| 1 | The Stockpile Shuffle | Small change | Easy–Medium | High | Hormuz 2026 + 400 mb IEA release |
| 2 | The Rice Ban Replay | Small change | Easy–Medium | Medium–High | India rice ban, July 2023 |
| 3 | The Clock Runs Out | As-is | Easy–Medium | Medium–High | Hormuz 2026 (still unfolding) |
| 4 | The Ban Domino | Small change | Medium | High | 2008 rice, 2010–11 wheat, 2022 bans; 2023 as contained case |
| 5 | The Gas Grab | Small change | Medium | Medium–High | 2022 LNG crunch, Europe vs Pakistan/Bangladesh |
| 6 | The Double Squeeze | New layer | Medium | High | Hormuz 2026 + impaired Red Sea |
| 7 | The Bloc Split | Small change | Easy–Medium | Medium–High | Russia 2022 oil reallocation (partial) |
| 8 | The Nowhere-to-Switch Test | Small change | Medium | High | Gallium 2023–26 |
| 9 | The Fake Leak Detector | Small change | Easy–Medium | High | Russia 2022 connector trade; gallium |
| 10 | The Fertilizer Ripple | New layer | Medium | High | 2022 potash shock; Hormuz 2026 fertilizer |

### 1. The Stockpile Shuffle: does a coordinated oil release cut shortages, or just move them? (rq-energy-c1)

**Why it is still open.** The IEA's March 2026 release was only its sixth collective action ever, and it left each member's share to "national circumstances" ([IEA](https://www.iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict/)). The hole was huge. About 20 million barrels a day, roughly a quarter of seaborne oil, crossed Hormuz in 2025, and flows fell below 10% of normal ([IEA](https://www.iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict/)). Commentators doubted the release would do much ([Al Jazeera](https://www.aljazeera.com/amp/economy/2026/3/12/why-historic-oil-reserves-release-may-do-little-to-bring-down-rising-prices)). The unmodeled question is distribution. Released barrels can go to the highest bidder, and many of the most Hormuz-dependent importers are not IEA members. Hormuz carried about **20% of Pakistan's imports and 12% of India's**, against about 1% of US imports ([BCG](https://www.bcg.com/publications/2026/strait-of-hormuz-disruption-lessons)). The team found no network or agent model of this release, which is unsurprising for an event only nine months old.

**Closest work.** Oil-network studies that remove countries mechanically ([Wei et al.](https://arxiv.org/html/2406.11467v1); [Kang et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC10906889/)). An agent-based shipping model showing Hormuz losses grow faster than closure length because ships cannot reroute ([Devetak et al.](https://arxiv.org/html/2606.13431)). A Dallas Fed estimate of US inflation effects ([WP2638](https://www.dallasfed.org/research/papers/2026/wp2638)). None models stocks, release rules and switching buyers together.

**Data and limits.** BACI crude (HS 2709) for the 2023–24 network, because 2026 BACI is not out. Monthly JODI-Oil and EIA data to track 2026; their availability is stated from general knowledge and was not checked. IEA member stocks are documented, but non-IEA stocks are opaque. AIS undercounts ships with transponders switched off ([Hormuz Tracker](https://datalab.wto.org/sites/default/files/2026-06/Hormuz%20Tracker%20insights_15%20June%202026%20%281%29.pdf)).

**Architecture fit: small change.** The crude network, monthly steps, Gulf exporter shocks, switching and stocks all run as-is. The smallest change is a **release rule** that lets IEA members' stocks flow out on a schedule, with three variants in plan files: pro-rata to the holder's own market, sold to the highest bidder, or targeted to the worst-hit importers. The existing switching-vs-no-switching metric becomes release-vs-no-release, broken down by IEA and non-IEA importers.

**Validation, ratings and novelty check.** Compare simulated 2026 import drops with JODI monthly data, keeping in mind that governments took more than 200 demand and supply measures ([BCG](https://www.bcg.com/publications/2026/strait-of-hormuz-disruption-lessons)). Feasibility is Easy–Medium and novelty High. Before claiming novelty, search Scholar, arXiv and SSRN for "Hormuz 2026" with "stock release", and check for IEA or Oxford Institute for Energy Studies post-mortems.

### 2. The Rice Ban Replay: when India stopped selling rice, which shortage-sharing rule matches what happened? (rq-food-bc)

**Why it is still open.** Every cascade model must decide who gets cut when supply falls, yet the best-known food model's authors say this rule is **"not empirically settled"** ([FSC GitHub](https://github.com/mjpuma/FoodShockCascadeModel)). Earlier work found poorer importers lose more, but looked only at first-round effects ([Distefano et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6082532)). India's July 2023 ban on non-basmati white rice is a clean natural experiment. The Thai benchmark price rose 22%, and importers across Asia and Africa had to find new suppliers ([CGIAR/IFPRI](https://www.cgiar.org/news-events/news/indias-export-restrictions-on-rice-continue-to-disrupt-global-markets-supplies-and-prices)).

**Closest work.** The Food Shock Cascade (FSC) model is structurally close to agentcountry, with country nodes, bans, stocks and three allocation rules ([FSC GitHub](https://github.com/mjpuma/FoodShockCascadeModel)). Credit it as the baseline. Its page shows no licence, so ask before reusing code. Fosch et al. publish code that allocates partly by inverse GDP ([arXiv 2603.01740](https://arxiv.org/html/2603.01740)).

**Data and limits.** BACI or Comtrade rice (HS 1006): 2022 as the baseline, 2023–24 as the outcome. USDA PSD for stocks. Annual data blur monthly dynamics, re-exports through trading hubs muddy who consumed what, and stock data have gaps.

**Architecture fit: small change.** Swap the commodity to HS 1006 and the India export cut runs as an ordinary shock. The smallest change is making the **allocation rule swappable** (pro-rata, reserves-first, poorest-cut-first, loyal-to-old-partners) and adding a **validation script** that scores simulated against observed 2023–24 bilateral changes. That script is the lab's most reusable asset, because every later project can call it.

**Validation, ratings and novelty check.** The observed 2023–24 flows are the test. Feasibility is Easy–Medium and novelty Medium–High, because validation itself is rare. Read existing post-ban analyses first ([USDA ERS](https://www.ers.usda.gov/data-products/charts-of-note/107638); [MPRA 123305](https://mpra.ub.uni-muenchen.de/123305/1/MPRA_paper_123305.pdf)), and check whether the FSC authors have published a hindcast.

### 3. The Clock Runs Out: how long can a chokepoint stay shut before stocks stop saving you? (rq-choke-q4)

**Why it is still open.** BCG argues that a months-long closure turns a temporary shock into a structural one, and warns of repeat closures ([BCG](https://www.bcg.com/publications/2026/strait-of-hormuz-disruption-lessons)). Devetak et al. show that knowing when a closure will end cuts losses, from 4.62 to 3.54 shipping days for a 50-day closure. They also show Hormuz losses rise faster than its closure length ([arXiv 2606.13431](https://arxiv.org/html/2606.13431)). The chokepoint model of Verschuur et al. assumes its durations rather than validating them ([Nature Comms](https://link.springer.com/10.1038/s41467-025-65403-w)). Nobody has computed, country by country, the closure length at which stock buffers plus switching stop preventing shortage.

**Data and limits.** The same as The Stockpile Shuffle. Good inventory data exist only for oil, so start with crude before trying LNG or urea.

**Architecture fit: as-is.** Monthly steps, stocks and shocks already exist. The experiment is a **plan-file sweep** over closure length (1–12 months) and reopening pattern (one closure, or close-reopen-close), run with and without switching. An optional small addition is an "unknown end date" switch, where agents cannot plan for reopening.

**Validation, ratings and novelty check.** Hormuz 2026 is still unfolding, and transits were only 78 a week in mid-July ([USNI News](https://news.usni.org/2026/07/24/hormuz-transits-remain-low-houthis-resume-attacks-in-red-sea)). Validation is partial until 2026 monthly data mature. Feasibility is Easy–Medium and novelty Medium–High. It shares almost all its code with The Stockpile Shuffle, which makes it the cheapest third project. Check for Devetak follow-ups before claiming the commodity-level threshold result.

### 4. The Ban Domino: when does one country's export ban set off a chain of bans? (rq-food-a)

**Why it is still open.** Bans spread. From January to early June 2022 the World Bank counted 135 food and fertilizer trade measures, 74 of them export restrictions, and warned of a "multiplier effect" ([World Bank](https://blogs.worldbank.org/en/psd/how-export-restrictions-are-impacting-global-food-prices)). In IFPRI's tracker, countries with food export restrictions rose **from 3 to 16 by early April 2022**, covering about 17% of traded calories. In 2008 the count went from 8 to 35 by summer ([IFPRI](https://www.ifpri.org/blog/bad-worse-how-export-restrictions-exacerbate-global-food-security)). Yet the cascade models the team found treat bans as fixed inputs, not decisions that react to prices and to other countries' bans ([FSC GitHub](https://github.com/mjpuma/FoodShockCascadeModel)). A pharmaceutical model triggers bans at a supply threshold, but that threshold is **"not calibrated to observed history"** ([arXiv 2606.00896](https://arxiv.org/pdf/2606.00896)).

**Closest work.** The regression evidence of Giordani, Rocha and Ruta that bans beget bans ([WTO ERSD-2012-08](https://www.wto.org/english/res_e/reser_e/ersd201208_e.htm)). It measures contagion but does not simulate it on the real network.

**Data and limits.** BACI wheat, maize and rice; USDA PSD stocks; IFPRI tracker ban dates (strong from 2022, licence and format not checked). An unread paper suggests ban triggers can be estimated from prices and inflation ([AGRIS](https://agris.fao.org/search/en/records/67237ee7b605bda15e0b6965)).

**Architecture fit: small change.** It uses the commodity swap from The Rice Ban Replay plus **one new exporter rule**: ban (convert the exports to a shock) when domestic stocks fall below θ, or when k peer exporters have already banned. Plan files sweep θ and k to find the tipping point between a contained ban and a cascade.

**Validation, ratings and novelty check.** Validate on 2007–08 rice, 2010–11 wheat and 2022. India's 2023 rice ban is the contained case the model must *not* blow up. Feasibility is Medium and novelty High. This is the biggest novelty risk in the food area: search "endogenous export restrictions agent-based" and read "When Policy Responses Make Things Worse" ([ADB](https://www.adb.org/publications/when-policy-responses-make-things-worse-the-case-of-export-restrictions-on-agricultural-products)) before committing.

### 5. The Gas Grab: when a rich buyer outbids everyone for LNG, who goes dark? (rq-energy-c2)

**Why it is still open.** This is agentcountry's core question applied to gas. In 2022, Pakistan's LNG imports fell about 18%, with rolling blackouts and more than a dozen term-cargo defaults. Bangladesh shed nearly 20% of peak load. India's LNG imports fell 17%. **Japan and Korea were cushioned by oil-indexed long-term contracts** ([IEA](https://www.iea.org/reports/gas-market-lessons-from-the-2022-2023-energy-crisis/impact-analysis-of-the-two-largest-lng-import-regions)). The IEA account is descriptive. The team found no network or agent model validated on these country outcomes, but did not search the gas literature systematically.

**Data and limits.** BACI LNG (HS 271111); JODI-Gas; the GIIGNL annual report (not checked). Contract terms are mostly paywalled, so each importer's term-contract share will be approximate.

**Architecture fit: small change.** It needs a new commodity code plus **one buyer attribute**, the share of imports locked in term contracts. That share cannot be switched away; the rest goes to the highest bidder. The shock is Russian pipeline gas cut to Europe, approximated as a sudden jump in European LNG demand.

**Validation, ratings and novelty check.** The 2022 country import and demand drops above. Feasibility is Medium and novelty Medium–High. Check Oxford Institute for Energy Studies gas papers and *Energy Policy* 2023–25 first.

### 6. The Double Squeeze: when two chokepoints jam at once, do shortages add up or explode? (rq-choke-q1)

**Why it is still open.** The 2025 Nature Communications chokepoint paper assumes disruptions never happen together, and lists joint closures as future work ([Verschuur et al.](https://link.springer.com/10.1038/s41467-025-65403-w)). Devetak et al. find joint Suez, Panama and Malacca closures cut ship arrivals roughly additively ([arXiv 2606.13431](https://arxiv.org/html/2606.13431)). The Dallas Fed finds China is badly hurt only when several Asian straits close together ([WP2641](https://www.dallasfed.org/~/media/documents/research/papers/2026/wp2641.pdf)). All three count ships or trade value, not who runs short once buyers switch. A concrete case of the gap: buyers fleeing Gulf urea may switch to suppliers whose cargoes cross the Red Sea, so a second disruption could hurt more than additively.

**Data and limits.** Each BACI flow needs to know which chokepoints its sea route crosses. One option is the Verschuur code on Zenodo (DOI 10.5281/zenodo.13841881, licence not checked). Another is a sea-routing tool such as `searoute` (not verified). PortWatch supplies free transit counts ([IMF](https://www.imf.org/en/news/articles/2023/11/13/pr23390-imf-university-oxford-launch-portwatch-platform-monitor-simulate-trade-disruptions)), but its terms were not checked.

**Architecture fit: new layer.** It needs a **chokepoint tag on every trade edge**. Once tags exist, a closure is just a shock that cuts every edge carrying a given tag, and switching runs unchanged. One check matters: switching and routeGrowth must not let buyers move to a supplier whose route is also closed. A good warm-up is a simple exposure index (trade through a chokepoint × detour options × how easily suppliers can be swapped), tested on Ever Given 2021, Red Sea 2024 and Hormuz 2026. That tests the tags before the main experiment.

**Validation, ratings and novelty check.** Hormuz from February 2026 overlapped with a Red Sea where traffic "never returned to pre-2023 levels" ([USNI News](https://news.usni.org/2026/07/24/hormuz-transits-remain-low-houthis-resume-attacks-in-red-sea)). Feasibility is Medium and novelty High at the commodity-and-switching level. Position it honestly as extending Verschuur et al. and Devetak et al. from ships to shortages, and check for their follow-ups.

### 7. The Bloc Split: does splitting the world into trade camps make an oil shock better or worse? (rq-sanc-q8)

**Why it is still open.** The IMF has estimated fragmentation's GDP costs ([IMF SDN 2023/001](https://www.imf.org/en/publications/staff-discussion-notes/issues/2023/01/11/geo-economic-fragmentation-and-the-future-of-multilateralism-527266)). It also warns that connector countries' short-term gains may raise their long-run vulnerability ([IMF WP 2025/129](https://www.imf.org/en/publications/wp/issues/2025/06/27/demystifying-trade-patterns-in-a-fragmenting-world-567071)). The shortage side looks little studied: give the same oil outage to a one-world network and a two-bloc network, and see who runs short.

**Data and limits.** BACI crude plus a bloc assignment per country, which is a judgment call that must be stated openly. There is no clean real-world test.

**Architecture fit: small change** (checked against the code: no bloc setting exists yet). It runs on the same crude network. A new bloc list, applied when the network is built, blocks switching (and routeGrowth) across bloc lines, and the experiment runner compares bloc vs no-bloc runs for identical shocks. Connector countries can be left unblocked to see whether they absorb or spread shortage.

**Validation, ratings and novelty check.** Russia's 2022 oil reallocation is a partial check. Feasibility is Easy–Medium and novelty Medium–High for the shortage framing. Check the ESCB fragmentation report and the WTO World Trade Report 2025, neither of which could be read.

### 8. The Nowhere-to-Switch Test: what happens when one country makes almost all of something? (rq-energy-c3)

**Why it is still open.** Gallium is the extreme case for agentcountry's switching logic. China's unwrought gallium exports **fell 94% in 2025**, and the US import share from China dropped from about 38% to under 5%. Prices outside China hit **$1,850/kg in April 2026 while staying flat inside China**. Some "alternative" recycled supply probably started as Chinese feedstock ([CSIS](https://www.csis.org/analysis/us-china-trade-truce-has-not-solved-gallium-problem)). The USGS loss estimate omits switching entirely ([USGS OFR 2024-1057](https://pubs.usgs.gov/publication/ofr20241057/full)). The ADB study found no diversion, but its data end before China's December 2024 ban ([ADB](https://www.adb.org/sites/default/files/institutional-document/1156756/adpr2026bp-7-impact-prc-export-licensing.pdf)).

**Data and limits.** Volumes are tiny, and the relevant HS code (8112.92) lumps gallium with other minor metals, so it should be confirmed before use. Prices sit behind paywalls, and inventories are opaque.

**Architecture fit: small change.** Swap in the new commodity and add a **capacity cap on how fast non-Chinese exporters can grow output**, which mostly means tuning routeGrowth. Run with and without that cap. The "recycled supply is really Chinese" twist would need a two-layer feedstock link, which is a later extension.

**Validation, ratings and novelty check.** The 2023–26 export collapse and US import-share shift. Feasibility is Medium and novelty High. Several possibly overlapping works were found but not read: [ECB OP384](https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op384.en.pdf), [Klimek et al.](https://arxiv.org/pdf/1504.03508), [UI 2025](https://ui.se/globalassets/ui.se-eng/publications/other-publications/chinas-mineral-export-restrictions_market-impacts-and-implications_nkk_2025.pdf), [PNNL](https://www.pnnl.gov/publications/critical-minerals-and-global-supply-chain) and [arXiv 2607.17491](https://arxiv.org/pdf/2607.17491). Read them first.

### 9. The Fake Leak Detector: can trade-data detectives really spot sanctions dodging? (rq-sanc-q3)

**Why it is still open.** Researchers flag sanctions evasion using gaps between export and import records. The authors who use this method warn that the gaps may just reflect valuation and timing differences ([Oxford](https://users.ox.ac.uk/~econ0247/Roundabout.pdf)). HS6 data cannot separate re-exports from local production ([RIETI](https://www.rieti.go.jp/jp/publications/dp/26e036.pdf)). For gallium, the smuggled volume is simply unknown ([CSIS](https://www.csis.org/analysis/us-china-trade-truce-has-not-solved-gallium-problem)). Because no ground truth exists, nobody knows how often these detectors raise false alarms.

**Architecture fit: small change.** The simulator becomes a test-data generator. Add a **"leak" rule** that sends a known share of a banned flow through connector countries, then add realistic CIF/FOB and timing noise to produce fake mirror data. Run existing detection methods on the output and score how often they catch the planted leaks.

**Data, validation, ratings and novelty check.** Calibrate to Russia 2022 connector trade. Feasibility is Easy–Medium and novelty High. One honest caution: the notes did not search the long-running trade-misinvoicing literature, which has its own mirror-statistics methods. Check it first. This suits a member who likes data science more than simulation.

### 10. The Fertilizer Ripple: who goes hungry when the Gulf's fertilizer stops, even if they never bought from the Gulf? (rq-choke-q2)

**Why it is still open.** The Hormuz tracker reports collapsing fertilizer cargoes but names **no indirect importing countries** ([Hormuz Tracker](https://datalab.wto.org/sites/default/files/2026-06/Hormuz%20Tracker%20insights_15%20June%202026%20%281%29.pdf)). BCG says shocks travel several tiers but does not count them by country ([BCG](https://www.bcg.com/publications/2026/strait-of-hormuz-disruption-lessons)). Analysts flagged US and Brazilian fertilizer dependence in 2026 ([farmdoc daily](https://farmdocdaily.illinois.edu/2026/04/middle-east-conflict-revives-concerns-over-fertilizer-dependence-in-the-u-s-and-brazil.html)). The missing product is a ranked list of countries whose food suppliers depend on Gulf inputs.

**Closest work.** Kiparisov and Folberth's 2026 gas → fertilizer → crops model finds that full isolation could cut up to **22% of global calories**, and that half of humanity lives in countries with under three months of stocks ([RePEc](https://ideas.repec.org/p/arx/papers/2605.06411.html)). It is a static isolation test, not a lagged, realistic, validated shock.

**Architecture fit: new layer.** Run two networks, fertilizer (HS 3102–3105) and a crop, joined by **one link**: a fertilizer shortfall cuts the importing country's crop output a few months later through a fixed input coefficient. Both networks reuse the engine as-is. The link is the new part, and it is crude because yield-response data are thin.

**Validation, ratings and novelty check.** Validate on the 2022 Russia/Belarus potash shock, then on Hormuz 2026 once data arrive. Feasibility is Medium and novelty High. Read Kiparisov and Folberth's supplementary material first.

## Also considered

These questions are real and open but rank lower, mainly because they fit the architecture less well or lack a clean test.

| Name | Question | Why lower |
|---|---|---|
| The Exposure Scorecard (rq-choke-q3) | Which simple index predicts real chokepoint damage? | Folded into The Double Squeeze as its warm-up; trade value and detour length are "barely correlated" ([WP2641](https://www.dallasfed.org/~/media/documents/research/papers/2026/wp2641.pdf)) |
| The Robot Diplomat Test (rq-methods-1) | Do LLM "country agents" beat simple rules at reproducing real export bans? | Needs The Ban Domino's rule as a baseline first; models recall history when given real country names ([WarAgent](https://arxiv.org/pdf/2311.17227v2)) |
| The Price Cap Puzzle (rq-sanc-q1) | Does an oil price cap cut the target's revenue or shift profit to buyers? | Needs price and shipping-cost layers; 17% of Russian shadow-fleet crude destinations are unknown ([KSE](https://institute.kse.ua/news/russian-shadow-fleet-tracker-march-2026-share-of-russian-flagged-shadow-tankers-jumps-from-3-to-21-in-nine-months/)) |
| The Panic Pantry (rq-energy-c6) | Does one bloc's stockpiling worsen others' shortages? | Weak validation; mineral prices and inventories are paywalled |
| The Payment Detour (rq-fin-q1) | When banks are cut off, is trade rerouted via other payment rails or passed on as shortage? | Needs a payment layer built from assumptions; bank data are licensed ([BFI](https://bfi.uchicago.edu/wp-content/uploads/2026/07/Financial-Sanctions-and-the-Global-Payments-Network.pdf)) |
| The Oil Swap (rq-food-e) | Does switching products (sunflower → palm oil) relieve or spread shortage? | Needs cross-product substitution; close theory exists ([Guo et al.](https://arxiv.org/abs/2604.25492)) |
| The Narrow Canal (rq-choke-q5) | How do throughput caps differ from full closures? | Needs the chokepoint layer plus edge capacities ([ADB WP822](https://www.adb.org/sites/default/files/publication/1100531/ewp-822-panama-canal-drought-asia-us-trade.pdf)) |
| The Grain Corridor Counterfactual (rq-food-f) | What did the Black Sea Grain Initiative prevent, and for whom? | Existing studies were not read, so the gap is only "probably" open ([UNCTAD](https://unctad.org/publication/trade-hope-impact-black-sea-grain-initiative)) |
| The Bystander Tipping Point (rq-sanc-q5) | When do sanctions start hurting third countries? | Based on gravity regressions; threshold not visible in the abstract ([Drexel](https://www.lebow.drexel.edu/file/cgpa-working-papers-back-sender-sanctions-effects-bilateral-trade-third-party-countries)) |
| The Refinery Bottleneck (rq-energy-c7) | Do refining-layer controls cascade differently from mine shocks? | Needs a multi-stage network and ownership data |

The team set aside undersea cables (licensed data, and ethical care about ranking weak points), uranium enrichment (flows not visible in trade codes), food-shortage-to-unrest links (needs event data and causal methods), and reserve and gold shifts (heavily studied, not a network question). One easy training exercise: replicate Fosch et al.'s food "diversification paradox" with BACI using their public code ([arXiv 2603.01740](https://arxiv.org/html/2603.01740)). It is low in novelty but a good way to learn the pipeline.

## Start with two projects side by side, then a cheap third

**Run The Stockpile Shuffle and The Rice Ban Replay in parallel.** They use different data (crude vs rice) and will not conflict. They should live in one code base, because each adds a piece the other needs. The Rice Ban Replay builds the swappable allocation rule and the validation script, which then rescores the Stockpile Shuffle against JODI 2026 data. The Stockpile Shuffle builds the stock-release rule and the Hormuz plan file. **The Clock Runs Out comes third** and is nearly free: it reuses the Hormuz plan file and only sweeps closure length.

| Project | Architecture change | Shares with |
|---|---|---|
| The Stockpile Shuffle | Stock-release rule; Hormuz plan file | Clock Runs Out (same scenario); Bloc Split (same crude network) |
| The Rice Ban Replay | HS 1006; swappable allocation rule; validation script | Ban Domino (same data, adds a ban rule); every project (validation script) |
| The Clock Runs Out | None (plan-file sweep) | Stockpile Shuffle |

After that, The Ban Domino extends the rice code with one rule, The Gas Grab adds one buyer attribute, and The Double Squeeze adds the one genuinely new layer (chokepoint tags). The tags then unlock The Fertilizer Ripple and several "also considered" questions. Building in this order means each project leaves behind a reusable piece instead of a one-off model.

## What must be checked before claiming anything is new

**"Not found" is not "does not exist."** Each area got about 20 searches, and several key pages could not be opened: VoxEU columns, OECD export-restriction counts, CEPR DP20097 and the ESCB report. Before each project, rerun the search on Scholar, arXiv, SSRN and NBER, and keep a dated log. This matters most in food and chokepoints, where several close preprints appeared in 2026 alone ([Li et al.](https://www.arxiv.org/abs/2601.12710); [Guo et al.](https://arxiv.org/abs/2604.25492)). **Some sources are shaky.** The Verschuur paper gives two different freight-cost figures in different sections ([Nature Comms](https://link.springer.com/10.1038/s41467-025-65403-w)). Reports of renminbi "tolls" at Hormuz are unconfirmed ([Carnegie](https://carnegieendowment.org/research/2026/06/renminbi-internationalization-hormuz-iran-war-limits)). Several sanctions effect sizes come from abstracts only. **Data claims need checking.** BACI's release lag, Comtrade's free-tier limits, the licences for PortWatch, Zenodo and FSC, the IFPRI tracker format, and the gallium HS code were all stated from general knowledge or left unverified. And because the agentcountry code itself was not inspected, each "architecture fit" line should be confirmed against the repo before work is assigned. The safest positioning for every paper is the same: name the closest work, say exactly what is added (switching behavior, stocks, a specific event, validation), and report where the model fails.

## Conclusion

The research reframes agentcountry. It is not a one-off oil model. It is a reusable testbed whose single question (does switching reduce a shortage or pass it on?) is the piece missing from several literatures that stop at first-round damage. Real episodes keep showing that substitution is weaker than standard models assume, so a lab that measures switching frictions against real events tests an assumption the big institutions mostly leave alone. Crisis-specific results will be overtaken quickly in a field moving this fast. What keeps its value is the reusable machinery: the validation script, the swappable rules and the Hormuz plan file. Those let Atreya Labs score any new idea, including LLM agents, against the same real events, and they turn each finished project into infrastructure for the next one.
