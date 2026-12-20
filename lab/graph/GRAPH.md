# Atreya Labs graph

> **Generated file. Do not edit.** The source of truth is `lab/graph/graph.json`.
> Change it with `node lab/graph/graph.js add-node|add-edge`, then run `node lab/graph/graph.js check` and `node lab/graph/graph.js render`.
> Interactive chart: open `lab/graph/index.html`. Schema: `lab/graph/SCHEMA.md`.

**197 nodes, 444 edges.** project: 2, research_question: 21, hypothesis: 10, dataset: 24, assumption: 23, model_component: 20, experiment_plan: 22, result: 20, validation_event: 22, person: 1, agent: 2, decision: 30.

## Projects at a glance

| Project | Status | Summary | Lead | Nodes |
|---|---|---|---|---|
| `project:_template` | toy | Copy this folder to start a project. Toy spread model on an invented 12-node network. Not research. | Pranav | 8 |
| `project:agentcountry` | prototype | How a loss of crude-oil production in one place leaves other places short as buyers compete for what is left. | Pranav | 127 |

## Diagram

```mermaid
graph LR
  n0["Template project (TOY)"]:::project
  n1["agentcountry: crude-oil cascade simulator"]:::project
  n2["When does switching suppliers reduce shortages, and when does it pass them on?"]:::research_question
  n3["The Double Squeeze: When two chokepoints jam at once, do shortages add up or explode?"]:::research_question
  n4["The Fertilizer Ripple: Who goes hungry when the Gulf's fertilizer stops, even if they never bought from the Gulf?"]:::research_question
  n5["The Exposure Scorecard"]:::research_question
  n6["The Clock Runs Out: How long can a chokepoint stay shut before stocks stop saving you?"]:::research_question
  n7["The Narrow Canal"]:::research_question
  n8["The Stockpile Shuffle: Does a coordinated oil stock release cut shortages, or just move them?"]:::research_question
  n9["The Gas Grab: When a rich buyer outbids everyone for LNG, who goes dark?"]:::research_question
  n10["The Nowhere-to-Switch Test: What happens when one country makes almost all of something?"]:::research_question
  n11["The Panic Pantry"]:::research_question
  n12["The Refinery Bottleneck"]:::research_question
  n13["The Payment Detour"]:::research_question
  n14["The Ban Domino: When does one country's export ban set off a chain of bans?"]:::research_question
  n15["The Rice Ban Replay: When India stopped selling rice, which shortage-sharing rule matches what happened?"]:::research_question
  n16["The Oil Swap"]:::research_question
  n17["The Grain Corridor Counterfactual"]:::research_question
  n18["The Robot Diplomat Test"]:::research_question
  n19["The Price Cap Puzzle"]:::research_question
  n20["The Fake Leak Detector: Can trade-data detectives really spot sanctions dodging?"]:::research_question
  n21["The Bystander Tipping Point"]:::research_question
  n22["The Bloc Split: Does splitting the world into trade camps make an oil shock better or worse?"]:::research_question
  n23["Stockpile shuffle: an IEA stock release cuts shortage in a Hormuz closure, not mostly moves it"]:::hypothesis
  n24["Rice ban replay: rules line up with observed import changes but add little over exposure; history best"]:::hypothesis
  n25["03 clock: stocks buy at least their face value (node-shock version)"]:::hypothesis
  n26["03 clock: stocks buy at least their face value (strait version)"]:::hypothesis
  n27["Double squeeze: Hormuz + Bab-el-Mandeb closed together cause more than the sum"]:::hypothesis
  n28["Bloc cap: no effect for a Russia shock, shifts shortage to the West otherwise"]:::hypothesis
  n29["Exposure scorecard: use exposure ranks simulated chokepoint damage (rho =0.5), beats import exposure, works best for short closures"]:::hypothesis
  n30["Main-run hypothesis (NOT WRITTEN YET)"]:::hypothesis
  n31["main_v4: switching passes on more per lost barrel in large disruptions"]:::hypothesis
  n32["Narrow canal: a cap causes less shortage than a full closure of equal blocked flow, users keep more of it; history/needFirst shift it to/away from users"]:::hypothesis
  n33["Invented 12-node network (TOY)"]:::dataset
  n34["CEPII BACI trade database (HS17; crude 270900, and since change 3 rice, wheat, LNG, urea, potash, HS 811292)"]:::dataset
  n35["China customs statistics"]:::dataset
  n36["U.S. EIA International Energy Data (bulk INTL.zip)"]:::dataset
  n37["FAOSTAT Crops and livestock products (QCL)"]:::dataset
  n38["GIIGNL annual LNG report"]:::dataset
  n39["Global Sanctions Database"]:::dataset
  n40["WTO Hormuz Tracker (AIS-based)"]:::dataset
  n41["IEA report: gas market lessons from 2022-2023"]:::dataset
  n42["IEA oil stock data"]:::dataset
  n43["IFPRI Food & Fertilizer Export Restrictions Tracker"]:::dataset
  n44["IMF PortWatch"]:::dataset
  n45["JODI-Gas World Database"]:::dataset
  n46["JODI-Oil World Database (primary, annual CSVs)"]:::dataset
  n47["KSE Russian Oil and Shadow Fleet Trackers"]:::dataset
  n48["Natural Earth 1:50m admin-0 map units"]:::dataset
  n49["Published payments calibration targets (Matvos-Neiman, Jiao-Wei)"]:::dataset
  n50["Russia unfriendly countries list (March 2022)"]:::dataset
  n51["searoute (sea-route calculator)"]:::dataset
  n52["UN Comtrade (annual and monthly)"]:::dataset
  n53["UN HS2022/HS2017/HS2012 conversion and correlation tables"]:::dataset
  n54["USDA Production, Supply and Distribution (PSD)"]:::dataset
  n55["USGS Mineral Commodity Summaries"]:::dataset
  n56["Verschuur et al. maritime routing data (Zenodo)"]:::dataset
  n57["Threshold share (TOY)"]:::assumption
  n58["IEA membership mapped to nodes (01 Stockpile Shuffle)"]:::assumption
  n59["Shortage-sharing rule"]:::assumption
  n60["Export-ban trigger (theta, k, length, cut)"]:::assumption
  n61["Bloc list for The Bloc Split (PLACEHOLDER)"]:::assumption
  n62["Bloc list: 2022 sanctions blocs"]:::assumption
  n63["Extra demand is ordered by normal flow"]:::assumption
  n64["Demand is fixed"]:::assumption
  n65["Every month of a year looks the same"]:::assumption
  n66["HS 811292 stands in for gallium (BUNDLES SEVEN METALS)"]:::assumption
  n67["LNG production = LNG exports (JODI-Gas, else BACI)"]:::assumption
  n68["Production = exports (urea, potash, HS 811292, LNG trade variant)"]:::assumption
  n69["USDA PSD EU total shared by FAOSTAT production shares; market year = calendar year"]:::assumption
  n70["Rationing between home and exports"]:::assumption
  n71["Released stock only tops up output"]:::assumption
  n72["Repair time"]:::assumption
  n73["Rice in milled equivalent"]:::assumption
  n74["Route limits"]:::assumption
  n75["Route chokepoint tags (ports, shortest pair, sea only)"]:::assumption
  n76["Spare capacity is the same share everywhere"]:::assumption
  n77["Switching speed"]:::assumption
  n78["Term-contract shares"]:::assumption
  n79["Usable stocks"]:::assumption
  n80["Toy threshold-spread model"]:::model_component
  n81["Shortage-sharing rule (allocation, priorityOf)"]:::model_component
  n82["Perfect-coordination benchmark"]:::model_component
  n83["Oil data builder (Python)"]:::model_component
  n84["Demand shocks (demandShock)"]:::model_component
  n85["Experiment runner (runOne, combinations)"]:::model_component
  n86["Export-only shocks and export-ban rule (shockKind, banRule)"]:::model_component
  n87["40-node geography"]:::model_component
  n88["Outcome measures (passedOn etc.)"]:::model_component
  n89["Cascade model (simulate)"]:::model_component
  n90["Several targets in one shock (alsoTargets)"]:::model_component
  n91["General network builder (buildNetwork, product data files)"]:::model_component
  n92["Generated oil data file"]:::model_component
  n93["Real oil network builder"]:::model_component
  n94["Interactive map page"]:::model_component
  n95["Chokepoint tags and route closures (closures)"]:::model_component
  n96["Stocks by place and stock release (stockDaysByNode, stocks, release)"]:::model_component
  n97["Term-contract shares (termShare)"]:::model_component
  n98["Validation harness"]:::model_component
  n99["Lab adapter for agentcountry (question plans, scenario hooks)"]:::model_component
  n100["template main plan (gated example)"]:::experiment_plan
  n101["template smoke plan"]:::experiment_plan
  n102["01-stockpile-shuffle main plan"]:::experiment_plan
  n103["01-stockpile-shuffle smoke plan"]:::experiment_plan
  n104["02-rice-ban-replay main plan"]:::experiment_plan
  n105["02-rice-ban-replay smoke plan"]:::experiment_plan
  n106["03-clock-runs-out main plan"]:::experiment_plan
  n107["03-clock-runs-out main_strait plan"]:::experiment_plan
  n108["03-clock-runs-out smoke plan"]:::experiment_plan
  n109["06-double-squeeze main plan"]:::experiment_plan
  n110["06-double-squeeze smoke plan"]:::experiment_plan
  n111["07-bloc-split main plan"]:::experiment_plan
  n112["07-bloc-split smoke plan"]:::experiment_plan
  n113["07-bloc-split smoke.sanctions plan"]:::experiment_plan
  n114["exposure-scorecard main plan"]:::experiment_plan
  n115["exposure-scorecard smoke plan"]:::experiment_plan
  n116["agentcountry main grid (6,400 runs)"]:::experiment_plan
  n117["agentcountry main_v4 plan"]:::experiment_plan
  n118["narrow-canal main plan"]:::experiment_plan
  n119["narrow-canal smoke plan"]:::experiment_plan
  n120["agentcountry sensitivity_v4 plan"]:::experiment_plan
  n121["agentcountry smoke plan"]:::experiment_plan
  n122["Result: _template/smoke (6 runs)"]:::result
  n123["Result: 01-stockpile-shuffle/main (108 runs)"]:::result
  n124["Result: 01-stockpile-shuffle/smoke (4 runs)"]:::result
  n125["Result: 02-rice-ban-replay/main (24 runs)"]:::result
  n126["Result: 02-rice-ban-replay/smoke (3 runs)"]:::result
  n127["Result: 03-clock-runs-out/main (420 runs)"]:::result
  n128["Result: 03-clock-runs-out/main_strait (420 runs)"]:::result
  n129["Result: 03-clock-runs-out/smoke (6 runs)"]:::result
  n130["Result: 06-double-squeeze/main (576 runs)"]:::result
  n131["Result: 06-double-squeeze/smoke (8 runs)"]:::result
  n132["Result: 07-bloc-split/main (192 runs)"]:::result
  n133["Result: 07-bloc-split/smoke (3 runs)"]:::result
  n134["Result: 07-bloc-split/smoke.sanctions (2 runs)"]:::result
  n135["Result: exposure-scorecard/main (96 runs)"]:::result
  n136["Result: exposure-scorecard/smoke (2 runs)"]:::result
  n137["Result: agentcountry/main_v4 (864 runs)"]:::result
  n138["Result: narrow-canal/main (216 runs)"]:::result
  n139["Result: narrow-canal/smoke (4 runs)"]:::result
  n140["Result: agentcountry/sensitivity_v4 (416 runs)"]:::result
  n141["Result: agentcountry/smoke (3 runs)"]:::result
  n142["Template validation (empty example)"]:::validation_event
  n143["India rice export restrictions July 2023 - Sept 2024 (BACI import changes 2022 -  2023-24)"]:::validation_event
  n144["Test against one real production loss (event NOT chosen yet)"]:::validation_event
  n145["Black Sea Grain Initiative (July 2022-July 2023)"]:::validation_event
  n146["2025 critical-mineral panic buying"]:::validation_event
  n147["Ever Given blocks the Suez Canal (March 2021)"]:::validation_event
  n148["Food export-ban waves: 2007-08 rice, 2010-11 wheat, 2022"]:::validation_event
  n149["China gallium export controls (2023-26)"]:::validation_event
  n150["China graphite and rare-earth export controls (2023-25)"]:::validation_event
  n151["2026 Strait of Hormuz closure"]:::validation_event
  n152["IEA 400 mb coordinated oil stock release (March 2026)"]:::validation_event
  n153["India non-basmati rice export ban (July 2023)"]:::validation_event
  n154["2022 LNG crunch (Europe vs South Asia)"]:::validation_event
  n155["Panama Canal drought (2023-24)"]:::validation_event
  n156["2022 Russia/Belarus potash shock"]:::validation_event
  n157["Red Sea shipping attacks (2024 onward)"]:::validation_event
  n158["Russia 2022 trade through connector countries"]:::validation_event
  n159["Russia 2022 oil reallocation"]:::validation_event
  n160["Russia SWIFT removals (2022)"]:::validation_event
  n161["Sanctions episodes in the Global Sanctions Database"]:::validation_event
  n162["2022 sunflower oil loss and Indonesia palm oil ban"]:::validation_event
  n163["Urals crude discount (2023)"]:::validation_event
  n164["Pranav"]:::person
  n165["Claude Code (Claude Opus 5.5)"]:::agent
  n166["GitHub Copilot"]:::agent
  n167["D1: Remove the switching cliff (B1)"]:::decision
  n168["D2: Spare capacity per place, none for the disrupted place (B2)"]:::decision
  n169["D3: Deal with Turkey and Taiwan trade problems (B3)"]:::decision
  n170["D4: Two data versions for 'price too high' and 'missing' rows (B4)"]:::decision
  n171["D5: Fix the 'no crude use' label (B5)"]:::decision
  n172["D6: Reject unknown setting names (B7)"]:::decision
  n173["D7: Redesign the main grid (B7)"]:::decision
  n174["D8: Replace the skipped test"]:::decision
  n175["exportHit is off for oil"]:::decision
  n176["Main runs need a written hypothesis first"]:::decision
  n177["Use 80% switching or less in experiments"]:::decision
  n178["Model change 1: several targets in one shock"]:::decision
  n179["Model change 2: chokepoint tags on routes and route closures"]:::decision
  n180["Model change 3: new commodities"]:::decision
  n181["Model change 4: per-country stocks and a stock-release rule"]:::decision
  n182["Model change 5: swappable allocation rule"]:::decision
  n183["Model change 6: export-only shocks and an export-ban trigger rule"]:::decision
  n184["Model change 7: demand shocks"]:::decision
  n185["Model change 8: term-contract shares"]:::decision
  n186["Move agentcountry into atreya-labs with its full Git history"]:::decision
  n187["Publish paper draft: 01 Stockpile Shuffle"]:::decision
  n188["Publish paper draft: 03 Clock Runs Out"]:::decision
  n189["Publish paper draft: 06 Double Squeeze"]:::decision
  n190["Publish paper draft: 07 Bloc Split"]:::decision
  n191["Publish paper draft: agentcountry v4 main experiment"]:::decision
  n192["Use the real 2017-2024 oil network (version 3)"]:::decision
  n193["Run all research questions at the same time"]:::decision
  n194["The lab runs agentcountry version 4 plans with agentcountry's own rules"]:::decision
  n195["One shared graph for all of Atreya Labs"]:::decision
  n196["One shared runner for all projects"]:::decision
  n57 -->|part_of| n0
  n62 -->|uses_data| n50
  n64 -->|part_of| n1
  n65 -->|about| n34
  n65 -->|part_of| n1
  n70 -->|part_of| n1
  n72 -->|part_of| n1
  n74 -->|part_of| n1
  n76 -->|part_of| n1
  n77 -->|part_of| n1
  n79 -->|part_of| n1
  n80 -->|assumes| n57
  n80 -->|part_of| n0
  n80 -->|uses_data| n33
  n81 -->|assumes| n59
  n81 -->|part_of| n89
  n81 -->|part_of| n1
  n82 -->|depends_on| n85
  n82 -->|part_of| n1
  n83 -->|part_of| n1
  n83 -->|uses_data| n34
  n83 -->|uses_data| n36
  n83 -->|uses_data| n46
  n83 -->|uses_data| n53
  n84 -->|assumes| n63
  n84 -->|part_of| n89
  n84 -->|part_of| n1
  n85 -->|depends_on| n88
  n85 -->|depends_on| n89
  n85 -->|depends_on| n93
  n85 -->|part_of| n1
  n86 -->|assumes| n60
  n86 -->|part_of| n89
  n86 -->|part_of| n1
  n87 -->|part_of| n1
  n87 -->|uses_data| n48
  n88 -->|depends_on| n89
  n88 -->|part_of| n1
  n89 -->|assumes| n64
  n89 -->|assumes| n65
  n89 -->|part_of| n1
  n90 -->|part_of| n89
  n90 -->|part_of| n1
  n91 -->|assumes| n66
  n91 -->|assumes| n67
  n91 -->|assumes| n68
  n91 -->|assumes| n69
  n91 -->|assumes| n73
  n91 -->|part_of| n1
  n91 -->|uses_data| n34
  n91 -->|uses_data| n37
  n91 -->|uses_data| n45
  n91 -->|uses_data| n54
  n92 -->|part_of| n1
  n92 -->|produced_by| n83
  n92 -->|uses_data| n34
  n92 -->|uses_data| n36
  n92 -->|uses_data| n46
  n93 -->|assumes| n70
  n93 -->|assumes| n72
  n93 -->|assumes| n74
  n93 -->|assumes| n76
  n93 -->|assumes| n77
  n93 -->|assumes| n79
  n93 -->|depends_on| n87
  n93 -->|depends_on| n92
  n93 -->|part_of| n1
  n94 -->|depends_on| n89
  n94 -->|depends_on| n93
  n94 -->|part_of| n1
  n95 -->|assumes| n75
  n95 -->|part_of| n89
  n95 -->|part_of| n1
  n95 -->|uses_data| n51
  n96 -->|assumes| n71
  n96 -->|part_of| n89
  n96 -->|part_of| n1
  n96 -->|uses_data| n46
  n97 -->|assumes| n78
  n97 -->|part_of| n89
  n97 -->|part_of| n1
  n98 -->|part_of| n1
  n98 -->|uses_data| n46
  n99 -->|depends_on| n85
  n99 -->|depends_on| n88
  n99 -->|depends_on| n89
  n99 -->|depends_on| n93
  n99 -->|produced_by| n165
  n33 -->|part_of| n0
  n34 -->|part_of| n1
  n36 -->|part_of| n1
  n46 -->|part_of| n1
  n48 -->|part_of| n1
  n53 -->|part_of| n1
  n167 -->|about| n89
  n167 -->|part_of| n1
  n167 -->|produced_by| n165
  n168 -->|about| n76
  n168 -->|part_of| n1
  n168 -->|produced_by| n165
  n169 -->|about| n34
  n169 -->|part_of| n1
  n169 -->|produced_by| n165
  n170 -->|about| n34
  n170 -->|part_of| n1
  n170 -->|produced_by| n165
  n171 -->|about| n83
  n171 -->|part_of| n1
  n171 -->|produced_by| n165
  n172 -->|about| n89
  n172 -->|part_of| n1
  n172 -->|produced_by| n165
  n173 -->|about| n116
  n173 -->|part_of| n1
  n173 -->|produced_by| n165
  n174 -->|about| n1
  n174 -->|part_of| n1
  n174 -->|produced_by| n165
  n175 -->|about| n89
  n175 -->|part_of| n1
  n176 -->|about| n116
  n176 -->|part_of| n1
  n177 -->|about| n77
  n177 -->|part_of| n1
  n178 -->|about| n89
  n178 -->|about| n90
  n179 -->|about| n89
  n179 -->|about| n95
  n180 -->|about| n89
  n180 -->|about| n91
  n181 -->|about| n89
  n181 -->|about| n96
  n182 -->|about| n81
  n182 -->|about| n89
  n183 -->|about| n86
  n183 -->|about| n89
  n184 -->|about| n84
  n184 -->|about| n89
  n185 -->|about| n89
  n185 -->|about| n97
  n186 -->|decided_by| n164
  n186 -->|part_of| n1
  n187 -->|about| n123
  n188 -->|about| n127
  n188 -->|about| n128
  n189 -->|about| n130
  n190 -->|about| n132
  n191 -->|about| n137
  n191 -->|about| n140
  n192 -->|about| n93
  n192 -->|part_of| n1
  n193 -->|about| n196
  n193 -->|decided_by| n164
  n194 -->|about| n196
  n195 -->|decided_by| n164
  n196 -->|decided_by| n164
  n23 -->|answers| n8
  n24 -->|answers| n15
  n25 -->|answers| n6
  n26 -->|answers| n6
  n27 -->|answers| n3
  n28 -->|answers| n22
  n29 -->|answers| n5
  n30 -->|answers| n2
  n30 -->|part_of| n1
  n31 -->|answers| n2
  n32 -->|answers| n7
  n100 -->|depends_on| n80
  n100 -->|part_of| n0
  n101 -->|depends_on| n80
  n101 -->|part_of| n0
  n102 -->|about| n8
  n102 -->|assumes| n58
  n102 -->|assumes| n59
  n102 -->|assumes| n71
  n102 -->|assumes| n75
  n102 -->|assumes| n79
  n102 -->|part_of| n1
  n102 -->|tests| n23
  n103 -->|about| n8
  n103 -->|part_of| n1
  n104 -->|about| n15
  n104 -->|assumes| n59
  n104 -->|assumes| n73
  n104 -->|part_of| n1
  n104 -->|tests| n24
  n105 -->|about| n15
  n105 -->|part_of| n1
  n106 -->|about| n6
  n106 -->|part_of| n1
  n106 -->|tests| n25
  n107 -->|about| n6
  n107 -->|part_of| n1
  n107 -->|tests| n26
  n108 -->|about| n6
  n108 -->|part_of| n1
  n109 -->|about| n3
  n109 -->|assumes| n75
  n109 -->|depends_on| n95
  n109 -->|part_of| n1
  n109 -->|tests| n27
  n110 -->|about| n3
  n110 -->|part_of| n1
  n111 -->|about| n22
  n111 -->|assumes| n62
  n111 -->|part_of| n1
  n111 -->|tests| n28
  n112 -->|about| n22
  n112 -->|assumes| n61
  n112 -->|part_of| n1
  n113 -->|about| n22
  n113 -->|part_of| n1
  n114 -->|about| n5
  n114 -->|part_of| n1
  n114 -->|tests| n29
  n115 -->|about| n5
  n115 -->|part_of| n1
  n116 -->|about| n2
  n116 -->|depends_on| n85
  n116 -->|part_of| n1
  n116 -->|tests| n30
  n117 -->|part_of| n1
  n117 -->|tests| n31
  n118 -->|about| n7
  n118 -->|part_of| n1
  n118 -->|tests| n32
  n119 -->|about| n7
  n119 -->|part_of| n1
  n120 -->|part_of| n1
  n121 -->|depends_on| n85
  n121 -->|part_of| n1
  n0 -->|extends| n1
  n0 -->|led_by| n164
  n0 -->|produced_by| n165
  n0 -->|validated_by| n142
  n1 -->|led_by| n164
  n1 -->|produced_by| n165
  n1 -->|produced_by| n166
  n1 -->|validated_by| n143
  n1 -->|validated_by| n144
  n122 -->|part_of| n0
  n122 -->|produced_by| n101
  n123 -->|about| n23
  n123 -->|answers| n8
  n123 -->|part_of| n1
  n123 -->|produced_by| n102
  n124 -->|about| n8
  n124 -->|part_of| n1
  n124 -->|produced_by| n103
  n125 -->|answers| n15
  n125 -->|contradicts| n24
  n125 -->|part_of| n1
  n125 -->|produced_by| n104
  n126 -->|about| n15
  n126 -->|part_of| n1
  n126 -->|produced_by| n105
  n127 -->|about| n25
  n127 -->|answers| n6
  n127 -->|part_of| n1
  n127 -->|produced_by| n106
  n128 -->|about| n26
  n128 -->|answers| n6
  n128 -->|part_of| n1
  n128 -->|produced_by| n107
  n129 -->|about| n6
  n129 -->|part_of| n1
  n129 -->|produced_by| n108
  n130 -->|answers| n3
  n130 -->|contradicts| n27
  n130 -->|part_of| n1
  n130 -->|produced_by| n109
  n131 -->|about| n3
  n131 -->|part_of| n1
  n131 -->|produced_by| n110
  n132 -->|answers| n22
  n132 -->|contradicts| n28
  n132 -->|part_of| n1
  n132 -->|produced_by| n111
  n133 -->|about| n22
  n133 -->|part_of| n1
  n133 -->|produced_by| n112
  n134 -->|about| n22
  n134 -->|part_of| n1
  n134 -->|produced_by| n113
  n135 -->|about| n29
  n135 -->|answers| n5
  n135 -->|part_of| n1
  n135 -->|produced_by| n114
  n136 -->|about| n5
  n136 -->|part_of| n1
  n136 -->|produced_by| n115
  n137 -->|about| n31
  n137 -->|part_of| n1
  n137 -->|produced_by| n117
  n138 -->|about| n32
  n138 -->|answers| n7
  n138 -->|part_of| n1
  n138 -->|produced_by| n118
  n139 -->|about| n7
  n139 -->|part_of| n1
  n139 -->|produced_by| n119
  n140 -->|about| n31
  n140 -->|part_of| n1
  n140 -->|produced_by| n120
  n141 -->|part_of| n1
  n141 -->|produced_by| n121
  n2 -->|part_of| n1
  n3 -->|depends_on| n178
  n3 -->|depends_on| n179
  n3 -->|extends| n1
  n3 -->|uses_data| n34
  n3 -->|uses_data| n44
  n3 -->|uses_data| n51
  n3 -->|uses_data| n56
  n3 -->|validated_by| n151
  n3 -->|validated_by| n157
  n4 -->|depends_on| n180
  n4 -->|extends| n1
  n4 -->|uses_data| n34
  n4 -->|uses_data| n37
  n4 -->|uses_data| n54
  n4 -->|validated_by| n151
  n4 -->|validated_by| n156
  n5 -->|depends_on| n179
  n5 -->|extends| n1
  n5 -->|uses_data| n34
  n5 -->|uses_data| n44
  n5 -->|validated_by| n147
  n5 -->|validated_by| n151
  n5 -->|validated_by| n157
  n6 -->|depends_on| n179
  n6 -->|depends_on| n181
  n6 -->|extends| n1
  n6 -->|uses_data| n34
  n6 -->|uses_data| n44
  n6 -->|uses_data| n46
  n6 -->|validated_by| n151
  n7 -->|depends_on| n179
  n7 -->|depends_on| n182
  n7 -->|extends| n1
  n7 -->|uses_data| n34
  n7 -->|uses_data| n44
  n7 -->|validated_by| n155
  n8 -->|depends_on| n178
  n8 -->|depends_on| n179
  n8 -->|depends_on| n181
  n8 -->|depends_on| n182
  n8 -->|extends| n1
  n8 -->|uses_data| n34
  n8 -->|uses_data| n36
  n8 -->|uses_data| n40
  n8 -->|uses_data| n42
  n8 -->|uses_data| n46
  n8 -->|validated_by| n151
  n8 -->|validated_by| n152
  n9 -->|depends_on| n180
  n9 -->|depends_on| n182
  n9 -->|depends_on| n184
  n9 -->|depends_on| n185
  n9 -->|extends| n1
  n9 -->|uses_data| n34
  n9 -->|uses_data| n38
  n9 -->|uses_data| n41
  n9 -->|uses_data| n45
  n9 -->|validated_by| n154
  n10 -->|depends_on| n180
  n10 -->|extends| n1
  n10 -->|uses_data| n34
  n10 -->|uses_data| n35
  n10 -->|uses_data| n52
  n10 -->|uses_data| n55
  n10 -->|validated_by| n149
  n11 -->|depends_on| n181
  n11 -->|depends_on| n184
  n11 -->|extends| n1
  n11 -->|uses_data| n34
  n11 -->|uses_data| n55
  n11 -->|validated_by| n146
  n12 -->|depends_on| n180
  n12 -->|extends| n1
  n12 -->|uses_data| n34
  n12 -->|uses_data| n55
  n12 -->|validated_by| n150
  n13 -->|extends| n1
  n13 -->|uses_data| n34
  n13 -->|uses_data| n49
  n13 -->|validated_by| n151
  n13 -->|validated_by| n160
  n14 -->|depends_on| n178
  n14 -->|depends_on| n180
  n14 -->|depends_on| n181
  n14 -->|depends_on| n183
  n14 -->|extends| n1
  n14 -->|uses_data| n34
  n14 -->|uses_data| n43
  n14 -->|uses_data| n54
  n14 -->|validated_by| n148
  n14 -->|validated_by| n153
  n15 -->|depends_on| n180
  n15 -->|depends_on| n182
  n15 -->|depends_on| n183
  n15 -->|extends| n1
  n15 -->|uses_data| n34
  n15 -->|uses_data| n52
  n15 -->|uses_data| n54
  n15 -->|validated_by| n153
  n16 -->|depends_on| n180
  n16 -->|extends| n1
  n16 -->|uses_data| n34
  n16 -->|validated_by| n162
  n17 -->|depends_on| n180
  n17 -->|extends| n1
  n17 -->|uses_data| n34
  n17 -->|uses_data| n37
  n17 -->|validated_by| n145
  n18 -->|depends_on| n183
  n18 -->|extends| n1
  n18 -->|uses_data| n34
  n18 -->|uses_data| n43
  n18 -->|validated_by| n148
  n19 -->|extends| n1
  n19 -->|uses_data| n34
  n19 -->|uses_data| n47
  n19 -->|validated_by| n163
  n20 -->|extends| n1
  n20 -->|uses_data| n34
  n20 -->|uses_data| n35
  n20 -->|uses_data| n52
  n20 -->|validated_by| n149
  n20 -->|validated_by| n158
  n21 -->|depends_on| n178
  n21 -->|extends| n1
  n21 -->|uses_data| n34
  n21 -->|uses_data| n39
  n21 -->|validated_by| n161
  n22 -->|depends_on| n61
  n22 -->|depends_on| n62
  n22 -->|extends| n1
  n22 -->|uses_data| n34
  n22 -->|validated_by| n159
  n142 -->|part_of| n0
  n144 -->|depends_on| n98
  n144 -->|part_of| n1
  n152 -->|depends_on| n151
  classDef project fill:#1f2937,color:#fff,stroke:#111
  classDef research_question fill:#b45309,color:#fff,stroke:#111
  classDef hypothesis fill:#d97706,color:#fff,stroke:#111
  classDef dataset fill:#2563eb,color:#fff,stroke:#111
  classDef assumption fill:#dc2626,color:#fff,stroke:#111
  classDef model_component fill:#059669,color:#fff,stroke:#111
  classDef experiment_plan fill:#7c3aed,color:#fff,stroke:#111
  classDef result fill:#0891b2,color:#fff,stroke:#111
  classDef validation_event fill:#db2777,color:#fff,stroke:#111
  classDef person fill:#4b5563,color:#fff,stroke:#111
  classDef agent fill:#6b7280,color:#fff,stroke:#111
  classDef decision fill:#65a30d,color:#fff,stroke:#111
```

## Nodes by type

### project (2)

_A research project: one folder in projects/._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `project:_template` | Template project (TOY) | toy | _template | Copy this folder to start a project. Toy spread model on an invented 12-node network. Not research. | `projects/_template/README.md`<br>`projects/_template/lab.json` | extends `project:agentcountry`<br>led_by `person:pranav`<br>produced_by `agent:claude-code`<br>validated_by `validation:_template:event`<br>`assumption:_template:threshold` part_of this<br>`component:_template:toy-model` part_of this<br>`dataset:_template:toy-network` part_of this<br>`plan:_template:main` part_of this<br>`plan:_template:smoke` part_of this<br>`result:_template:smoke` part_of this<br>`validation:_template:event` part_of this |
| `project:agentcountry` | agentcountry: crude-oil cascade simulator | prototype | agentcountry | How a loss of crude-oil production in one place leaves other places short as buyers compete for what is left. | `projects/agentcountry/README.md`<br>`projects/agentcountry/lab.json`<br>`MIGRATION.md` | led_by `person:pranav`<br>produced_by `agent:claude-code`<br>produced_by `agent:github-copilot`<br>validated_by `validation:agentcountry:02-india-rice-ban-2023`<br>validated_by `validation:agentcountry:event`<br>`assumption:agentcountry:fixed-demand` part_of this<br>`assumption:agentcountry:flat-months` part_of this<br>`assumption:agentcountry:rationing` part_of this<br>`assumption:agentcountry:repair-time` part_of this<br>`assumption:agentcountry:route-limits` part_of this<br>`assumption:agentcountry:spare-capacity` part_of this<br>`assumption:agentcountry:switching-speed` part_of this<br>`assumption:agentcountry:usable-stocks` part_of this<br>`component:agentcountry:allocation-rule` part_of this<br>`component:agentcountry:benchmark` part_of this<br>`component:agentcountry:data-builder` part_of this<br>`component:agentcountry:demand-shock` part_of this<br>`component:agentcountry:experiment-runner` part_of this<br>`component:agentcountry:export-ban-rule` part_of this<br>`component:agentcountry:geography` part_of this<br>`component:agentcountry:metrics` part_of this<br>`component:agentcountry:model` part_of this<br>`component:agentcountry:multi-target` part_of this<br>`component:agentcountry:network-builder` part_of this<br>`component:agentcountry:oil-data` part_of this<br>`component:agentcountry:oil-network` part_of this<br>`component:agentcountry:page` part_of this<br>`component:agentcountry:route-closures` part_of this<br>`component:agentcountry:stock-release` part_of this<br>`component:agentcountry:term-contracts` part_of this<br>`component:agentcountry:validator` part_of this<br>`dataset:baci` part_of this<br>`dataset:eia-intl` part_of this<br>`dataset:jodi-oil` part_of this<br>`dataset:natural-earth` part_of this<br>`dataset:un-hs-correlation` part_of this<br>`decision:agentcountry:audit-d1` part_of this<br>`decision:agentcountry:audit-d2` part_of this<br>`decision:agentcountry:audit-d3` part_of this<br>`decision:agentcountry:audit-d4` part_of this<br>`decision:agentcountry:audit-d5` part_of this<br>`decision:agentcountry:audit-d6` part_of this<br>`decision:agentcountry:audit-d7` part_of this<br>`decision:agentcountry:audit-d8` about this<br>`decision:agentcountry:audit-d8` part_of this<br>`decision:agentcountry:exporthit-off` part_of this<br>`decision:agentcountry:hypothesis-gate` part_of this<br>`decision:agentcountry:keep-switching-below-100` part_of this<br>`decision:agentcountry:migrate-with-history` part_of this<br>`decision:agentcountry:real-network` part_of this<br>`hypothesis:agentcountry:main` part_of this<br>`plan:agentcountry:01-stockpile-shuffle.main` part_of this<br>`plan:agentcountry:01-stockpile-shuffle.smoke` part_of this<br>`plan:agentcountry:02-rice-ban-replay.main` part_of this<br>`plan:agentcountry:02-rice-ban-replay.smoke` part_of this<br>`plan:agentcountry:03-clock-runs-out.main` part_of this<br>`plan:agentcountry:03-clock-runs-out.main_strait` part_of this<br>`plan:agentcountry:03-clock-runs-out.smoke` part_of this<br>`plan:agentcountry:06-double-squeeze.main` part_of this<br>`plan:agentcountry:06-double-squeeze.smoke` part_of this<br>`plan:agentcountry:07-bloc-split.main` part_of this<br>`plan:agentcountry:07-bloc-split.smoke` part_of this<br>`plan:agentcountry:07-bloc-split.smoke.sanctions` part_of this<br>`plan:agentcountry:exposure-scorecard.main` part_of this<br>`plan:agentcountry:exposure-scorecard.smoke` part_of this<br>`plan:agentcountry:main` part_of this<br>`plan:agentcountry:main_v4` part_of this<br>`plan:agentcountry:narrow-canal.main` part_of this<br>`plan:agentcountry:narrow-canal.smoke` part_of this<br>`plan:agentcountry:sensitivity_v4` part_of this<br>`plan:agentcountry:smoke` part_of this<br>`project:_template` extends this<br>`result:agentcountry:01-stockpile-shuffle.main` part_of this<br>`result:agentcountry:01-stockpile-shuffle.smoke` part_of this<br>`result:agentcountry:02-rice-ban-replay.main` part_of this<br>`result:agentcountry:02-rice-ban-replay.smoke` part_of this<br>`result:agentcountry:03-clock-runs-out.main` part_of this<br>`result:agentcountry:03-clock-runs-out.main_strait` part_of this<br>`result:agentcountry:03-clock-runs-out.smoke` part_of this<br>`result:agentcountry:06-double-squeeze.main` part_of this<br>`result:agentcountry:06-double-squeeze.smoke` part_of this<br>`result:agentcountry:07-bloc-split.main` part_of this<br>`result:agentcountry:07-bloc-split.smoke` part_of this<br>`result:agentcountry:07-bloc-split.smoke.sanctions` part_of this<br>`result:agentcountry:exposure-scorecard.main` part_of this<br>`result:agentcountry:exposure-scorecard.smoke` part_of this<br>`result:agentcountry:main_v4` part_of this<br>`result:agentcountry:narrow-canal.main` part_of this<br>`result:agentcountry:narrow-canal.smoke` part_of this<br>`result:agentcountry:sensitivity_v4` part_of this<br>`result:agentcountry:smoke` part_of this<br>`rq:agentcountry:switching` part_of this<br>`rq:choke-q1` extends this<br>`rq:choke-q2` extends this<br>`rq:choke-q3` extends this<br>`rq:choke-q4` extends this<br>`rq:choke-q5` extends this<br>`rq:energy-c1` extends this<br>`rq:energy-c2` extends this<br>`rq:energy-c3` extends this<br>`rq:energy-c6` extends this<br>`rq:energy-c7` extends this<br>`rq:fin-q1` extends this<br>`rq:food-a` extends this<br>`rq:food-bc` extends this<br>`rq:food-e` extends this<br>`rq:food-f` extends this<br>`rq:methods-1` extends this<br>`rq:sanc-q1` extends this<br>`rq:sanc-q3` extends this<br>`rq:sanc-q5` extends this<br>`rq:sanc-q8` extends this<br>`validation:agentcountry:event` part_of this |

### research_question (21)

_A question the lab wants to answer._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `rq:agentcountry:switching` | When does switching suppliers reduce shortages, and when does it pass them on? | open | agentcountry | The project's question: does supplier switching cut total shortage, or move it to places that never bought from the failed supplier? | `projects/agentcountry/README.md`<br>`projects/agentcountry/experiments/main.json` | part_of `project:agentcountry`<br>`hypothesis:agentcountry:main` answers this<br>`hypothesis:agentcountry:main-v4` answers this<br>`plan:agentcountry:main` about this |
| `rq:choke-q1` | The Double Squeeze: When two chokepoints jam at once, do shortages add up or explode? | proposed |  | Do overlapping chokepoint closures compound into superlinear commodity shortages once importers switch suppliers? | `research/questions/06-double-squeeze/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc1-multi-target`<br>depends_on `decision:agentcountry:mc2-chokepoint-tags`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:imf-portwatch`<br>uses_data `dataset:searoute`<br>uses_data `dataset:verschuur-routing`<br>validated_by `validation:hormuz-2026`<br>validated_by `validation:red-sea-2024`<br>`hypothesis:agentcountry:06-double-main` answers this<br>`plan:agentcountry:06-double-squeeze.main` about this<br>`plan:agentcountry:06-double-squeeze.smoke` about this<br>`result:agentcountry:06-double-squeeze.main` answers this<br>`result:agentcountry:06-double-squeeze.smoke` about this |
| `rq:choke-q2` | The Fertilizer Ripple: Who goes hungry when the Gulf's fertilizer stops, even if they never bought from the Gulf? | proposed |  | Rank countries exposed indirectly to Gulf fertilizer/sulphur via their food suppliers, with a lagged fertilizer-to-yield link | `research/questions/10-fertilizer-ripple/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc3-commodities`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:faostat`<br>uses_data `dataset:usda-psd`<br>validated_by `validation:hormuz-2026`<br>validated_by `validation:potash-2022` |
| `rq:choke-q3` | The Exposure Scorecard | proposed |  | Which simple index predicts real chokepoint damage? | `research/questions/also-considered/exposure-scorecard/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc2-chokepoint-tags`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:imf-portwatch`<br>validated_by `validation:ever-given-2021`<br>validated_by `validation:hormuz-2026`<br>validated_by `validation:red-sea-2024`<br>`hypothesis:agentcountry:exposure-use-index` answers this<br>`plan:agentcountry:exposure-scorecard.main` about this<br>`plan:agentcountry:exposure-scorecard.smoke` about this<br>`result:agentcountry:exposure-scorecard.main` answers this<br>`result:agentcountry:exposure-scorecard.smoke` about this |
| `rq:choke-q4` | The Clock Runs Out: How long can a chokepoint stay shut before stocks stop saving you? | proposed |  | Find country-level closure-duration thresholds where stock buffers plus switching stop preventing shortage, incl. known vs unknown reopening | `research/questions/03-clock-runs-out/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc2-chokepoint-tags`<br>depends_on `decision:agentcountry:mc4-stocks-release`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:imf-portwatch`<br>uses_data `dataset:jodi-oil`<br>validated_by `validation:hormuz-2026`<br>`hypothesis:agentcountry:03-clock-main` answers this<br>`hypothesis:agentcountry:03-clock-strait` answers this<br>`plan:agentcountry:03-clock-runs-out.main` about this<br>`plan:agentcountry:03-clock-runs-out.main_strait` about this<br>`plan:agentcountry:03-clock-runs-out.smoke` about this<br>`result:agentcountry:03-clock-runs-out.main` answers this<br>`result:agentcountry:03-clock-runs-out.main_strait` answers this<br>`result:agentcountry:03-clock-runs-out.smoke` about this |
| `rq:choke-q5` | The Narrow Canal | proposed |  | How do throughput caps (Panama drought) differ from full closures in who loses? | `research/questions/also-considered/narrow-canal/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc2-chokepoint-tags`<br>depends_on `decision:agentcountry:mc5-allocation-rule`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:imf-portwatch`<br>validated_by `validation:panama-drought-2023`<br>`hypothesis:agentcountry:narrow-canal-cap` answers this<br>`plan:agentcountry:narrow-canal.main` about this<br>`plan:agentcountry:narrow-canal.smoke` about this<br>`result:agentcountry:narrow-canal.main` answers this<br>`result:agentcountry:narrow-canal.smoke` about this |
| `rq:energy-c1` | The Stockpile Shuffle: Does a coordinated oil stock release cut shortages, or just move them? | proposed |  | Did the March 2026 IEA 400 mb release during the Hormuz closure reduce global shortage or shift it onto non-IEA importers? | `research/questions/01-stockpile-shuffle/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc1-multi-target`<br>depends_on `decision:agentcountry:mc2-chokepoint-tags`<br>depends_on `decision:agentcountry:mc4-stocks-release`<br>depends_on `decision:agentcountry:mc5-allocation-rule`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:eia-intl`<br>uses_data `dataset:hormuz-tracker`<br>uses_data `dataset:iea-stocks`<br>uses_data `dataset:jodi-oil`<br>validated_by `validation:hormuz-2026`<br>validated_by `validation:iea-release-2026`<br>`hypothesis:agentcountry:01-stockpile-main` answers this<br>`plan:agentcountry:01-stockpile-shuffle.main` about this<br>`plan:agentcountry:01-stockpile-shuffle.smoke` about this<br>`result:agentcountry:01-stockpile-shuffle.main` answers this<br>`result:agentcountry:01-stockpile-shuffle.smoke` about this |
| `rq:energy-c2` | The Gas Grab: When a rich buyer outbids everyone for LNG, who goes dark? | proposed |  | When does a flexible high-bidding LNG buyer push shortage onto spot-dependent poor importers, and how much do term contracts protect? | `research/questions/05-gas-grab/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc3-commodities`<br>depends_on `decision:agentcountry:mc5-allocation-rule`<br>depends_on `decision:agentcountry:mc7-demand-shock`<br>depends_on `decision:agentcountry:mc8-term-contracts`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:giignl-report`<br>uses_data `dataset:iea-gas-crisis-report`<br>uses_data `dataset:jodi-gas`<br>validated_by `validation:lng-crunch-2022` |
| `rq:energy-c3` | The Nowhere-to-Switch Test: What happens when one country makes almost all of something? | proposed |  | How far do inventories, capacity growth and rerouting offset a dominant supplier's controls when alternatives cannot scale (gallium)? | `research/questions/08-nowhere-to-switch-test/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc3-commodities`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:china-customs`<br>uses_data `dataset:un-comtrade`<br>uses_data `dataset:usgs-mcs`<br>validated_by `validation:gallium-controls-2023` |
| `rq:energy-c6` | The Panic Pantry | proposed |  | Does one bloc's stockpiling worsen others' shortages? | `research/questions/also-considered/panic-pantry/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc4-stocks-release`<br>depends_on `decision:agentcountry:mc7-demand-shock`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:usgs-mcs`<br>validated_by `validation:critical-minerals-2025` |
| `rq:energy-c7` | The Refinery Bottleneck | proposed |  | Do refining-layer controls cascade differently from mine shocks? | `research/questions/also-considered/refinery-bottleneck/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc3-commodities`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:usgs-mcs`<br>validated_by `validation:graphite-rare-earths-2023` |
| `rq:fin-q1` | The Payment Detour | proposed |  | When banks are cut off, is trade rerouted via other rails or passed on as shortage? | `research/questions/also-considered/payment-detour/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:payments-calibration-targets`<br>validated_by `validation:hormuz-2026`<br>validated_by `validation:russia-swift-2022` |
| `rq:food-a` | The Ban Domino: When does one country's export ban set off a chain of bans? | proposed |  | Make export bans endogenous (stock threshold or peer-ban rule) and find the tipping point between contained bans and cascades | `research/questions/04-ban-domino/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc1-multi-target`<br>depends_on `decision:agentcountry:mc3-commodities`<br>depends_on `decision:agentcountry:mc4-stocks-release`<br>depends_on `decision:agentcountry:mc6-export-ban-rule`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:ifpri-export-restrictions`<br>uses_data `dataset:usda-psd`<br>validated_by `validation:food-ban-waves`<br>validated_by `validation:india-rice-ban-2023` |
| `rq:food-bc` | The Rice Ban Replay: When India stopped selling rice, which shortage-sharing rule matches what happened? | proposed |  | Score pro-rata, reserves-first, poorest-cut-first and partner-loyalty allocation rules against observed 2023-24 rice flows after India's July 2023 ban | `research/questions/02-rice-ban-replay/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc3-commodities`<br>depends_on `decision:agentcountry:mc5-allocation-rule`<br>depends_on `decision:agentcountry:mc6-export-ban-rule`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:un-comtrade`<br>uses_data `dataset:usda-psd`<br>validated_by `validation:india-rice-ban-2023`<br>`hypothesis:agentcountry:02-rice-main` answers this<br>`plan:agentcountry:02-rice-ban-replay.main` about this<br>`plan:agentcountry:02-rice-ban-replay.smoke` about this<br>`result:agentcountry:02-rice-ban-replay.main` answers this<br>`result:agentcountry:02-rice-ban-replay.smoke` about this |
| `rq:food-e` | The Oil Swap | proposed |  | Does switching products (sunflower to palm oil) relieve or spread shortage? | `research/questions/also-considered/oil-swap/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc3-commodities`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>validated_by `validation:sunflower-palm-2022` |
| `rq:food-f` | The Grain Corridor Counterfactual | proposed |  | What did the Black Sea Grain Initiative prevent, and for whom? | `research/questions/also-considered/grain-corridor-counterfactual/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc3-commodities`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:faostat`<br>validated_by `validation:black-sea-grain-2022` |
| `rq:methods-1` | The Robot Diplomat Test | proposed |  | Do LLM country agents beat simple rules at reproducing real export bans? | `research/questions/also-considered/robot-diplomat-test/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc6-export-ban-rule`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:ifpri-export-restrictions`<br>validated_by `validation:food-ban-waves` |
| `rq:sanc-q1` | The Price Cap Puzzle | proposed |  | Does an oil price cap cut the target's revenue or shift profit to buyers and shippers? | `research/questions/also-considered/price-cap-puzzle/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:kse-trackers`<br>validated_by `validation:urals-discount-2023` |
| `rq:sanc-q3` | The Fake Leak Detector: Can trade-data detectives really spot sanctions dodging? | proposed |  | Use the simulator to plant known rerouting through connector countries, add CIF/FOB and timing noise, and measure detection power and false-alarm rates of mirror-trade methods | `research/questions/09-fake-leak-detector/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:china-customs`<br>uses_data `dataset:un-comtrade`<br>validated_by `validation:gallium-controls-2023`<br>validated_by `validation:russia-connector-trade-2022` |
| `rq:sanc-q5` | The Bystander Tipping Point | proposed |  | When do sanctions start hurting third countries? | `research/questions/also-considered/bystander-tipping-point/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `decision:agentcountry:mc1-multi-target`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:global-sanctions-db`<br>validated_by `validation:sanctions-db-episodes` |
| `rq:sanc-q8` | The Bloc Split: Does splitting the world into trade camps make an oil shock better or worse? | proposed |  | Compare shortage propagation for identical oil outages under one-world vs two-bloc networks, incl. connector countries | `research/questions/07-bloc-split/README.md`<br>`research/questions.json`<br>`research/open-questions.md` | depends_on `assumption:agentcountry:bloc-list-placeholder`<br>depends_on `assumption:agentcountry:bloc-list-sanctions2022`<br>extends `project:agentcountry`<br>uses_data `dataset:baci`<br>validated_by `validation:russia-oil-2022`<br>`hypothesis:agentcountry:07-bloc-main` answers this<br>`plan:agentcountry:07-bloc-split.main` about this<br>`plan:agentcountry:07-bloc-split.smoke` about this<br>`plan:agentcountry:07-bloc-split.smoke.sanctions` about this<br>`result:agentcountry:07-bloc-split.main` answers this<br>`result:agentcountry:07-bloc-split.smoke` about this<br>`result:agentcountry:07-bloc-split.smoke.sanctions` about this |

### hypothesis (10)

_A written guess, made before the main runs, that a plan tests._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `hypothesis:agentcountry:01-stockpile-main` | Stockpile shuffle: an IEA stock release cuts shortage in a Hormuz closure, not mostly moves it | done | agentcountry | Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. Tested 2026-12-20: SUPPORTED by the pre-registered rules (total cut in 54/54 groups, non-IEA not worse in 54/54, cut >= 25% of released in 50/54; median efficiency 0.40). Exception: needFirst 2018 12-month closures, IEA holders worse off. Claim about the unvalidated model, not real countries. | `research/questions/01-stockpile-shuffle/main.json`<br>`research/questions/01-stockpile-shuffle/RESULTS.md` | answers `rq:energy-c1`<br>`plan:agentcountry:01-stockpile-shuffle.main` tests this<br>`result:agentcountry:01-stockpile-shuffle.main` about this |
| `hypothesis:agentcountry:02-rice-main` | Rice ban replay: rules line up with observed import changes but add little over exposure; history best | done | agentcountry | AI-drafted, approved by Pranav. NOT SUPPORTED: rho > 0 in 2 of 24 runs; even the exposure baseline has rho -0.06. | `research/questions/02-rice-ban-replay/main.json`<br>`research/questions/02-rice-ban-replay/RESULTS.md` | answers `rq:food-bc`<br>`plan:agentcountry:02-rice-ban-replay.main` tests this<br>`result:agentcountry:02-rice-ban-replay.main` contradicts this |
| `hypothesis:agentcountry:03-clock-main` | 03 clock: stocks buy at least their face value (node-shock version) | done | agentcountry | AI-drafted, approved for an overnight run: with S days of stocks a Middle East output loss can last at least S/30 months before others short >5% of lost output; half-loss clock >= full-loss clock. Tested 2026-12-20: supported by the fixed rules (34/36, 30/30) in the unvalidated model only. | `research/questions/03-clock-runs-out/main.json`<br>`research/questions/03-clock-runs-out/RESULTS.md` | answers `rq:choke-q4`<br>`plan:agentcountry:03-clock-runs-out.main` tests this<br>`result:agentcountry:03-clock-runs-out.main` about this |
| `hypothesis:agentcountry:03-clock-strait` | 03 clock: stocks buy at least their face value (strait version) | done | agentcountry | AI-drafted, approved for an overnight run: with S days of stocks a Hormuz closure (half or full) can last at least S/30 months before shortage outside the Gulf passes 5% of blocked Hormuz flow; no stocks gives clock 0; half-closure clock >= full; strait clock <= node-shock clock. Tested 2026-12-20: MIXED by the fixed rules (Test A 36/36, Test B 30/30, clock(0)=0 only 6/12 because a half closure blocks nothing with routeGrowth 3; Test C mixed 32/48) in the unvalidated model only, with assumed route tags. | `research/questions/03-clock-runs-out/main_strait.json`<br>`research/questions/03-clock-runs-out/RESULTS_STRAIT.md` | answers `rq:choke-q4`<br>`plan:agentcountry:03-clock-runs-out.main_strait` tests this<br>`result:agentcountry:03-clock-runs-out.main_strait` about this |
| `hypothesis:agentcountry:06-double-main` | Double squeeze: Hormuz + Bab-el-Mandeb closed together cause more than the sum | done | agentcountry | Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. Tested 2026-12-20: NOT SUPPORTED (3 of 36 counted groups more than additive, median ratio 0.98; 36 half-closure groups too small to count). Claim about the unvalidated model, not real countries. | `research/questions/06-double-squeeze/main.json`<br>`research/questions/06-double-squeeze/RESULTS.md` | answers `rq:choke-q1`<br>`plan:agentcountry:06-double-squeeze.main` tests this<br>`result:agentcountry:06-double-squeeze.main` contradicts this |
| `hypothesis:agentcountry:07-bloc-main` | Bloc cap: no effect for a Russia shock, shifts shortage to the West otherwise | done | agentcountry | Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. Tested 2026-12-20: NOT SUPPORTED (A 18/24, B1 56/72, B2 24/72). Claim about the unvalidated model, not real countries. | `research/questions/07-bloc-split/main.json`<br>`research/questions/07-bloc-split/RESULTS.md` | answers `rq:sanc-q8`<br>`plan:agentcountry:07-bloc-split.main` tests this<br>`result:agentcountry:07-bloc-split.main` contradicts this |
| `hypothesis:agentcountry:exposure-use-index` | Exposure scorecard: use exposure ranks simulated chokepoint damage (rho>=0.5), beats import exposure, works best for short closures | done | agentcountry | AI-drafted, approved for an overnight run. Tested 2026-12-20: mixed by the fixed rules (H1 86/96 but Malacca only 6/12; H2 76/96, just under 80%; H3 44/48) in the unvalidated model only; damage is simulated shortage, ports behind the tags are assumed. | `research/questions/also-considered/exposure-scorecard/main.json`<br>`research/questions/also-considered/exposure-scorecard/RESULTS.md` | answers `rq:choke-q3`<br>`plan:agentcountry:exposure-scorecard.main` tests this<br>`result:agentcountry:exposure-scorecard.main` about this |
| `hypothesis:agentcountry:main` | Main-run hypothesis (NOT WRITTEN YET) | planned | agentcountry | Must be written in experiments/main.json before the main grid will run. It is empty on purpose until Pranav writes it. | `projects/agentcountry/experiments/main.json` | answers `rq:agentcountry:switching`<br>part_of `project:agentcountry`<br>`plan:agentcountry:main` tests this |
| `hypothesis:agentcountry:main-v4` | main_v4: switching passes on more per lost barrel in large disruptions | done | agentcountry | AI-drafted (Claude), approved by Pranav for an overnight run: easier switching passes on more shortage per barrel of lost output at a 50% loss than at a 10% loss. Tested 2026-12-20: supported by the fixed rules, only just (136/162 = 84.0% positive; USA 28/54, one short of mixed); MEAST 54/54; side test 15 sign changes in 104, 5 full flips. Unvalidated prototype, claim about the model only. | `projects/agentcountry/experiments/main_v4.json`<br>`projects/agentcountry/results/agentcountry-v4/RESULTS.md` | answers `rq:agentcountry:switching`<br>`plan:agentcountry:main_v4` tests this<br>`result:agentcountry:main_v4` about this<br>`result:agentcountry:sensitivity_v4` about this |
| `hypothesis:agentcountry:narrow-canal-cap` | Narrow canal: a cap causes less shortage than a full closure of equal blocked flow, users keep more of it; history/needFirst shift it to/away from users | done | agentcountry | AI-drafted, approved for an overnight run. Tested 2026-12-20: not supported by the fixed rules (H1 162/162 and H3 36/36, 50/50 held, but H2 only 42/162; for Malacca a cap pushes more shortage onto bystanders) in the unvalidated model only. | `research/questions/also-considered/narrow-canal/main.json`<br>`research/questions/also-considered/narrow-canal/RESULTS.md` | answers `rq:choke-q5`<br>`plan:agentcountry:narrow-canal.main` tests this<br>`result:agentcountry:narrow-canal.main` about this |

### dataset (24)

_Real data from outside (or invented data, clearly marked)._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `dataset:_template:toy-network` | Invented 12-node network (TOY) | toy | _template | Made-up links between nodes A to L. Not real data. | `projects/_template/data/toy_network.csv`<br>`projects/_template/data/toy_network.source.json` | part_of `project:_template`<br>`component:_template:toy-model` uses_data this |
| `dataset:baci` | CEPII BACI trade database (HS17; crude 270900, and since change 3 rice, wheat, LNG, urea, potash, HS 811292) | active | agentcountry | Bilateral trade in tonnes; release 202601. Pranav filtered the official zip to 13 product codes (data/raw/baci/BACI_HS17_filtered.csv.gz, committed); its crude rows rebuild the committed crude network exactly (all 8 years). Some impossible quantities are replaced by a price rule. | `projects/agentcountry/data/raw/baci/BACI_HS17_V202601.zip.source.json`<br>`projects/agentcountry/data/raw/baci/BACI_HS17_filtered.csv.gz.source.json`<br>`projects/agentcountry/data/raw/baci/BACI_HS17_filtered.csv.gz.verification.json`<br>`projects/agentcountry/data/oil/replaced_quantities.csv` | part_of `project:agentcountry`<br>`assumption:agentcountry:flat-months` about this<br>`component:agentcountry:data-builder` uses_data this<br>`component:agentcountry:network-builder` uses_data this<br>`component:agentcountry:oil-data` uses_data this<br>`decision:agentcountry:audit-d3` about this<br>`decision:agentcountry:audit-d4` about this<br>`rq:choke-q1` uses_data this<br>`rq:choke-q2` uses_data this<br>`rq:choke-q3` uses_data this<br>`rq:choke-q4` uses_data this<br>`rq:choke-q5` uses_data this<br>`rq:energy-c1` uses_data this<br>`rq:energy-c2` uses_data this<br>`rq:energy-c3` uses_data this<br>`rq:energy-c6` uses_data this<br>`rq:energy-c7` uses_data this<br>`rq:fin-q1` uses_data this<br>`rq:food-a` uses_data this<br>`rq:food-bc` uses_data this<br>`rq:food-e` uses_data this<br>`rq:food-f` uses_data this<br>`rq:methods-1` uses_data this<br>`rq:sanc-q1` uses_data this<br>`rq:sanc-q3` uses_data this<br>`rq:sanc-q5` uses_data this<br>`rq:sanc-q8` uses_data this |
| `dataset:china-customs` | China customs statistics | proposed |  | China's own monthly export data, e.g. for gallium. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c3` uses_data this<br>`rq:sanc-q3` uses_data this |
| `dataset:eia-intl` | U.S. EIA International Energy Data (bulk INTL.zip) | active | agentcountry | Crude oil production including lease condensate, by country. | `projects/agentcountry/data/raw/eia/INTL.zip.source.json` | part_of `project:agentcountry`<br>`component:agentcountry:data-builder` uses_data this<br>`component:agentcountry:oil-data` uses_data this<br>`rq:energy-c1` uses_data this |
| `dataset:faostat` | FAOSTAT Crops and livestock products (QCL) | active | agentcountry | Rice (paddy) and wheat production by country (element 5510). Bulk wide file uploaded by Pranav 2026-12-20; raw zip (25.1 MB) not committed, a 2015-2024 rice and wheat extract is. | `projects/agentcountry/data/raw/faostat/Production_Crops_Livestock_E_All_Data.zip.source.json`<br>`projects/agentcountry/data/products/faostat_extract.csv` | `component:agentcountry:network-builder` uses_data this<br>`rq:choke-q2` uses_data this<br>`rq:food-f` uses_data this |
| `dataset:giignl-report` | GIIGNL annual LNG report | proposed |  | Yearly LNG trade flows between countries. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c2` uses_data this |
| `dataset:global-sanctions-db` | Global Sanctions Database | proposed |  | List of sanctions episodes between countries over time. | `research/questions.json`<br>`research/open-questions.md` | `rq:sanc-q5` uses_data this |
| `dataset:hormuz-tracker` | WTO Hormuz Tracker (AIS-based) | proposed |  | Ship-tracking estimates of cargo through the Strait of Hormuz in 2026. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c1` uses_data this |
| `dataset:iea-gas-crisis-report` | IEA report: gas market lessons from 2022-2023 | proposed |  | Analysis of the 2022 LNG crunch in the two largest LNG import regions. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c2` uses_data this |
| `dataset:iea-stocks` | IEA oil stock data | proposed |  | Emergency and commercial oil stocks of IEA members; the release of March 2026. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c1` uses_data this |
| `dataset:ifpri-export-restrictions` | IFPRI Food & Fertilizer Export Restrictions Tracker | proposed |  | Which countries restricted which food and fertilizer exports, and when. | `research/questions.json`<br>`research/open-questions.md` | `rq:food-a` uses_data this<br>`rq:methods-1` uses_data this |
| `dataset:imf-portwatch` | IMF PortWatch | proposed |  | AIS-based port calls and chokepoint transits. | `research/questions.json`<br>`research/open-questions.md` | `rq:choke-q1` uses_data this<br>`rq:choke-q3` uses_data this<br>`rq:choke-q4` uses_data this<br>`rq:choke-q5` uses_data this |
| `dataset:jodi-gas` | JODI-Gas World Database | active | agentcountry | Monthly natural gas balances; agentcountry uses LNG exports and imports (m3 and kt). Uploaded by Pranav 2026-12-20; raw file NOT committed (no redistribution terms stated), only a yearly LNG extract. | `projects/agentcountry/data/raw/jodi_gas/GAS_world_NewFormat.zip.source.json`<br>`projects/agentcountry/data/products/jodi_gas_lng_extract.csv` | `component:agentcountry:network-builder` uses_data this<br>`rq:energy-c2` uses_data this |
| `dataset:jodi-oil` | JODI-Oil World Database (primary, annual CSVs) | active | agentcountry | Monthly reported oil statistics; used for data-quality grades, reported stocks and the validation test. | `projects/agentcountry/data/raw/jodi/2017.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2018.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2019.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2020.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2021.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2022.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2023.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2024.csv.source.json` | part_of `project:agentcountry`<br>`component:agentcountry:data-builder` uses_data this<br>`component:agentcountry:oil-data` uses_data this<br>`component:agentcountry:stock-release` uses_data this<br>`component:agentcountry:validator` uses_data this<br>`rq:choke-q4` uses_data this<br>`rq:energy-c1` uses_data this |
| `dataset:kse-trackers` | KSE Russian Oil and Shadow Fleet Trackers | proposed |  | Kyiv School of Economics tracking of Russian oil exports and tankers. | `research/questions.json`<br>`research/open-questions.md` | `rq:sanc-q1` uses_data this |
| `dataset:natural-earth` | Natural Earth 1:50m admin-0 map units | active | agentcountry | Map shapes for the page's world map. | `projects/agentcountry/data/raw/natural_earth/ne_50m_admin_0_map_units.geojson.source.json` | part_of `project:agentcountry`<br>`component:agentcountry:geography` uses_data this |
| `dataset:payments-calibration-targets` | Published payments calibration targets (Matvos-Neiman, Jiao-Wei) | proposed |  | Numbers from published papers on payment networks, used to calibrate a payments layer. | `research/questions.json`<br>`research/open-questions.md` | `rq:fin-q1` uses_data this |
| `dataset:russia-unfriendly-list-2022` | Russia unfriendly countries list (March 2022) | active |  | Russian government list (Order 430-r, March 2022) of countries that imposed or joined sanctions on Russia; read via Al Jazeera 8 Mar 2022 and Wikipedia, accessed 2026-12-20. | `research/questions/07-bloc-split/data/blocs.sanctions2022.source.json` | `assumption:agentcountry:bloc-list-sanctions2022` uses_data this |
| `dataset:searoute` | searoute (sea-route calculator) | active |  | Python package that computes shortest sea paths and the passages they cross. Used overnight (20 Dec 2026) for agentcountry route tags. | `research/questions.json`<br>`research/open-questions.md`<br>`projects/agentcountry/data/route-tags.source.json` | `component:agentcountry:route-closures` uses_data this<br>`rq:choke-q1` uses_data this |
| `dataset:un-comtrade` | UN Comtrade (annual and monthly) | proposed |  | Country-reported trade by product; monthly data is faster than BACI. Licence restricts republishing. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c3` uses_data this<br>`rq:food-bc` uses_data this<br>`rq:sanc-q3` uses_data this |
| `dataset:un-hs-correlation` | UN HS2022/HS2017/HS2012 conversion and correlation tables | active | agentcountry | Maps product codes between HS versions. | `projects/agentcountry/data/raw/hs/HS2017toHS2012.xlsx.source.json`<br>`projects/agentcountry/data/raw/hs/HS2022toHS2017.xlsx.source.json` | part_of `project:agentcountry`<br>`component:agentcountry:data-builder` uses_data this |
| `dataset:usda-psd` | USDA Production, Supply and Distribution (PSD) | active | agentcountry | Rice (milled) and wheat production, domestic consumption, ending stocks and milling rates by country and marketing year. psd_grains_pulses_csv.zip uploaded by Pranav 2026-12-20, committed. | `projects/agentcountry/data/raw/usda_psd/psd_grains_pulses_csv.zip.source.json`<br>`projects/agentcountry/data/raw/usda_psd/psd_grains_pulses_csv.zip` | `component:agentcountry:network-builder` uses_data this<br>`rq:choke-q2` uses_data this<br>`rq:food-a` uses_data this<br>`rq:food-bc` uses_data this |
| `dataset:usgs-mcs` | USGS Mineral Commodity Summaries | proposed |  | Yearly production, trade and reserves of critical minerals. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c3` uses_data this<br>`rq:energy-c6` uses_data this<br>`rq:energy-c7` uses_data this |
| `dataset:verschuur-routing` | Verschuur et al. maritime routing data (Zenodo) | proposed |  | Ship routes and chokepoint exposure behind the Verschuur et al. chokepoint paper. | `research/questions.json`<br>`research/open-questions.md` | `rq:choke-q1` uses_data this |

### assumption (23)

_Something the model takes as true without data._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `assumption:_template:threshold` | Threshold share (TOY) | assumed | _template | Share of neighbours needed to switch on; placeholder values only. | `projects/_template/model/model.js` | part_of `project:_template`<br>`component:_template:toy-model` assumes this |
| `assumption:agentcountry:01-iea-membership` | IEA membership mapped to nodes (01 Stockpile Shuffle) | assumed | agentcountry | 2026 IEA list (32 members, from general knowledge; count checked by web search, list not checked line by line) applied to all years; region node is IEA if more than half its non-microstate countries are members. | `research/questions/01-stockpile-shuffle/data/iea-members.json`<br>`research/questions/01-stockpile-shuffle/data/iea-members.json.source.json` | `plan:agentcountry:01-stockpile-shuffle.main` assumes this |
| `assumption:agentcountry:allocation-rule` | Shortage-sharing rule | assumed | agentcountry | How a short seller shares its exports among buyers (pro-rata by default). No rule is known to be right; priority scores are chosen per plan. | `projects/agentcountry/docs/model-changes-overnight.md` | `component:agentcountry:allocation-rule` assumes this<br>`plan:agentcountry:01-stockpile-shuffle.main` assumes this<br>`plan:agentcountry:02-rice-ban-replay.main` assumes this |
| `assumption:agentcountry:ban-trigger` | Export-ban trigger (theta, k, length, cut) | assumed | agentcountry | A peer bans when its shortage share is above theta (or stock share below theta) or k other peers ban; no source for any value. | `projects/agentcountry/docs/model-changes-overnight.md` | `component:agentcountry:export-ban-rule` assumes this |
| `assumption:agentcountry:bloc-list-placeholder` | Bloc list for The Bloc Split (PLACEHOLDER) | retired | agentcountry | REPLACED for research runs by assumption:agentcountry:bloc-list-sanctions2022 (data/blocs.sanctions2022.json). Kept unchanged only for smoke.json and the lab tests; not sourced. | `research/questions/07-bloc-split/data/blocs.assumed.json`<br>`research/questions/07-bloc-split/scenario.js` | `plan:agentcountry:07-bloc-split.smoke` assumes this<br>`rq:sanc-q8` depends_on this |
| `assumption:agentcountry:bloc-list-sanctions2022` | Bloc list: 2022 sanctions blocs | assumed | agentcountry | West = nodes where most member countries are on the March 2022 sanctions (unfriendly) list (15 nodes); East = RUS only; all others unaligned. Mapping rule is a judgement call. | `research/questions/07-bloc-split/data/blocs.sanctions2022.json`<br>`research/questions/07-bloc-split/data/blocs.sanctions2022.source.json`<br>`research/questions/07-bloc-split/analysis/check_blocs.js` | uses_data `dataset:russia-unfriendly-list-2022`<br>`plan:agentcountry:07-bloc-split.main` assumes this<br>`rq:sanc-q8` depends_on this |
| `assumption:agentcountry:demand-shock-orders` | Extra demand is ordered by normal flow | assumed | agentcountry | During a demand shock, extra need is spread over the buyer routes by normal flow up to capacity; shortage is measured against shocked demand. Picked by an AI. | `projects/agentcountry/docs/model-changes-overnight.md` | `component:agentcountry:demand-shock` assumes this |
| `assumption:agentcountry:fixed-demand` | Demand is fixed | assumed | agentcountry | Demand never drops, so total shortage is the lost supply that spare output and stocks do not replace (simulation/README). | `projects/agentcountry/README.md`<br>`projects/agentcountry/simulation/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:model` assumes this |
| `assumption:agentcountry:flat-months` | Every month of a year looks the same | assumed | agentcountry | BACI gives yearly trade, so monthly flows are the yearly average. | `projects/agentcountry/README.md`<br>`projects/agentcountry/simulation/README.md` | about `dataset:baci`<br>part_of `project:agentcountry`<br>`component:agentcountry:model` assumes this |
| `assumption:agentcountry:hs811292-is-gallium` | HS 811292 stands in for gallium (BUNDLES SEVEN METALS) | assumed | agentcountry | HS17 811292 = gallium, germanium, hafnium, indium, niobium, rhenium and vanadium, unwrought, waste, scrap, powders. Using it for gallium assumes the bundle moves like gallium. ASSUMED, flagged in every output. | `projects/agentcountry/data/products/811292-trade/manifest.json` | `component:agentcountry:network-builder` assumes this |
| `assumption:agentcountry:lng-production` | LNG production = LNG exports (JODI-Gas, else BACI) | assumed | agentcountry | With production jodi_gas, a place makes its JODI LNG exports (m3 -> tonnes with a factor from JODI rows reporting both, about 1.38 million m3 per kt), or its BACI exports where JODI lacks 12 months. Where JODI and BACI exports differ, the difference shows up as LNG use at the exporter; the grade (use vs JODI LNG imports) flags it. ASSUMED. | `projects/agentcountry/src/build_product_network.py` | `component:agentcountry:network-builder` assumes this |
| `assumption:agentcountry:production-from-trade` | Production = exports (urea, potash, HS 811292, LNG trade variant) | assumed | agentcountry | No production source here for urea, potash or HS 811292: each place produces what it exports in BACI, so its use equals its imports and home-made, home-used goods are left out. ASSUMED. | `projects/agentcountry/src/build_product_network.py`<br>`projects/agentcountry/docs/model-changes-overnight.md` | `component:agentcountry:network-builder` assumes this |
| `assumption:agentcountry:psd-eu-split` | USDA PSD EU total shared by FAOSTAT production shares; market year = calendar year | assumed | agentcountry | PSD reports the EU as one row. With production usda_psd, EU production is split between members by FAOSTAT shares; EU members are left unchecked. Market year Y is treated as calendar year Y. ASSUMED. | `projects/agentcountry/src/build_product_network.py` | `component:agentcountry:network-builder` assumes this |
| `assumption:agentcountry:rationing` | Rationing between home and exports | assumed | agentcountry | How a short seller splits supply between its own use and export orders (homePriority, default 0.5). | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this |
| `assumption:agentcountry:release-tops-up` | Released stock only tops up output | assumed | agentcountry | A releasing holder uses its offer only for what its own output and arrivals cannot cover; the rest stays in stock. Picked by an AI. | `projects/agentcountry/docs/model-changes-overnight.md` | `component:agentcountry:stock-release` assumes this<br>`plan:agentcountry:01-stockpile-shuffle.main` assumes this |
| `assumption:agentcountry:repair-time` | Repair time | assumed | agentcountry | Steps for the disrupted place to return to normal in a straight line (repair, default 4). | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this |
| `assumption:agentcountry:rice-milled-equivalent` | Rice in milled equivalent | assumed | agentcountry | FAOSTAT paddy x USDA PSD milling rate (country, or PSD world rate) (data); BACI paddy x PSD world milling rate (data); brown and broken rice counted tonne for tonne as milled (ASSUMED). | `projects/agentcountry/src/build_product_network.py` | `component:agentcountry:network-builder` assumes this<br>`plan:agentcountry:02-rice-ban-replay.main` assumes this |
| `assumption:agentcountry:route-limits` | Route limits | assumed | agentcountry | Each route can grow to 3 times its normal flow and no new route can open (ROUTE_GROWTH = 3). | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this |
| `assumption:agentcountry:route-tags` | Route chokepoint tags (ports, shortest pair, sea only) | assumed | agentcountry | Hand-picked ports per node and shortest sea path decide which chokepoints a route crosses; pipelines are treated as sea routes. Picked by an AI, to be checked. | `projects/agentcountry/data/route-tags.source.json`<br>`projects/agentcountry/src/build_route_tags.py` | `component:agentcountry:route-closures` assumes this<br>`plan:agentcountry:01-stockpile-shuffle.main` assumes this<br>`plan:agentcountry:06-double-squeeze.main` assumes this |
| `assumption:agentcountry:spare-capacity` | Spare capacity is the same share everywhere | assumed | agentcountry | Each place can produce and export a bit above normal (spare, default 0.03); in reality a few producers hold most of it. | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this<br>`decision:agentcountry:audit-d2` about this |
| `assumption:agentcountry:switching-speed` | Switching speed | assumed | agentcountry | Share of each unfilled order moved to other sellers per step (switching, default 0.4). Not estimated from data. | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this<br>`decision:agentcountry:keep-switching-below-100` about this |
| `assumption:agentcountry:term-shares` | Term-contract shares | assumed | agentcountry | Share of each buyer imports on fixed contracts (termShare); chosen per plan, real terms mostly not public. | `projects/agentcountry/docs/model-changes-overnight.md` | `component:agentcountry:term-contracts` assumes this |
| `assumption:agentcountry:usable-stocks` | Usable stocks | assumed | agentcountry | Days of use held as stock, only used at home and never exported (stockDays, default 0). | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this<br>`plan:agentcountry:01-stockpile-shuffle.main` assumes this |

### model_component (20)

_A part of a model's code._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `component:_template:toy-model` | Toy threshold-spread model | toy | _template | A node turns on when at least `threshold` of its neighbours are on. Deterministic. | `projects/_template/model/model.js`<br>`projects/_template/tests/model.test.js` | assumes `assumption:_template:threshold`<br>part_of `project:_template`<br>uses_data `dataset:_template:toy-network`<br>`plan:_template:main` depends_on this<br>`plan:_template:smoke` depends_on this |
| `component:agentcountry:allocation-rule` | Shortage-sharing rule (allocation, priorityOf) | draft | agentcountry | Swappable rule for how a short seller shares exports: proRata (default), history, priority, needFirst. Draft. | `projects/agentcountry/simulation/js/model.js`<br>`projects/agentcountry/docs/model-changes-overnight.md` | assumes `assumption:agentcountry:allocation-rule`<br>part_of `component:agentcountry:model`<br>part_of `project:agentcountry`<br>`decision:agentcountry:mc5-allocation-rule` about this |
| `component:agentcountry:benchmark` | Perfect-coordination benchmark | prototype | agentcountry | Linear program: the smallest possible total shortage under the same physical limits. | `projects/agentcountry/src/oil_benchmark.py` | depends_on `component:agentcountry:experiment-runner`<br>part_of `project:agentcountry` |
| `component:agentcountry:data-builder` | Oil data builder (Python) | prototype | agentcountry | Builds data/oil/ and oil-data.js from BACI, EIA and JODI raw files. | `projects/agentcountry/src/build_oil_network.py` | part_of `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:eia-intl`<br>uses_data `dataset:jodi-oil`<br>uses_data `dataset:un-hs-correlation`<br>`component:agentcountry:oil-data` produced_by this<br>`decision:agentcountry:audit-d5` about this |
| `component:agentcountry:demand-shock` | Demand shocks (demandShock) | draft | agentcountry | Demand rises at chosen nodes for a while; they place extra orders spread by normal flow. Off by default; draft. | `projects/agentcountry/simulation/js/model.js`<br>`projects/agentcountry/docs/model-changes-overnight.md` | assumes `assumption:agentcountry:demand-shock-orders`<br>part_of `component:agentcountry:model`<br>part_of `project:agentcountry`<br>`decision:agentcountry:mc7-demand-shock` about this |
| `component:agentcountry:experiment-runner` | Experiment runner (runOne, combinations) | prototype | agentcountry | Expands a plan grid into runs and writes CSV + manifest; the lab runner reuses runOne. | `projects/agentcountry/simulation/tools/experiment.js` | depends_on `component:agentcountry:metrics`<br>depends_on `component:agentcountry:model`<br>depends_on `component:agentcountry:oil-network`<br>part_of `project:agentcountry`<br>`component:agentcountry:benchmark` depends_on this<br>`component:lab:agentcountry-adapter` depends_on this<br>`plan:agentcountry:main` depends_on this<br>`plan:agentcountry:smoke` depends_on this |
| `component:agentcountry:export-ban-rule` | Export-only shocks and export-ban rule (shockKind, banRule) | draft | agentcountry | shockKind export cuts only exports; banRule lets peers ban when short, low on stock or when k others ban. Off by default; draft. | `projects/agentcountry/simulation/js/model.js`<br>`projects/agentcountry/docs/model-changes-overnight.md` | assumes `assumption:agentcountry:ban-trigger`<br>part_of `component:agentcountry:model`<br>part_of `project:agentcountry`<br>`decision:agentcountry:mc6-export-ban-rule` about this |
| `component:agentcountry:geography` | 40-node geography | prototype | agentcountry | 19 countries on their own plus 21 regions, based on UN M49. | `projects/agentcountry/simulation/js/geography.js`<br>`projects/agentcountry/simulation/GEOGRAPHY.md` | part_of `project:agentcountry`<br>uses_data `dataset:natural-earth`<br>`component:agentcountry:oil-network` depends_on this |
| `component:agentcountry:metrics` | Outcome measures (passedOn etc.) | prototype | agentcountry | Runs each disruption with and without switching; passedOn = extra loss caused by switching. | `projects/agentcountry/simulation/js/metrics.js` | depends_on `component:agentcountry:model`<br>part_of `project:agentcountry`<br>`component:agentcountry:experiment-runner` depends_on this<br>`component:lab:agentcountry-adapter` depends_on this |
| `component:agentcountry:model` | Cascade model (simulate) | prototype | agentcountry | One product, monthly steps: output, supply, rationing, shipping, switching, returning. Deterministic. | `projects/agentcountry/simulation/js/model.js` | assumes `assumption:agentcountry:fixed-demand`<br>assumes `assumption:agentcountry:flat-months`<br>part_of `project:agentcountry`<br>`component:agentcountry:allocation-rule` part_of this<br>`component:agentcountry:demand-shock` part_of this<br>`component:agentcountry:experiment-runner` depends_on this<br>`component:agentcountry:export-ban-rule` part_of this<br>`component:agentcountry:metrics` depends_on this<br>`component:agentcountry:multi-target` part_of this<br>`component:agentcountry:page` depends_on this<br>`component:agentcountry:route-closures` part_of this<br>`component:agentcountry:stock-release` part_of this<br>`component:agentcountry:term-contracts` part_of this<br>`component:lab:agentcountry-adapter` depends_on this<br>`decision:agentcountry:audit-d1` about this<br>`decision:agentcountry:audit-d6` about this<br>`decision:agentcountry:exporthit-off` about this<br>`decision:agentcountry:mc1-multi-target` about this<br>`decision:agentcountry:mc2-chokepoint-tags` about this<br>`decision:agentcountry:mc3-commodities` about this<br>`decision:agentcountry:mc4-stocks-release` about this<br>`decision:agentcountry:mc5-allocation-rule` about this<br>`decision:agentcountry:mc6-export-ban-rule` about this<br>`decision:agentcountry:mc7-demand-shock` about this<br>`decision:agentcountry:mc8-term-contracts` about this |
| `component:agentcountry:multi-target` | Several targets in one shock (alsoTargets) | draft | agentcountry | Optional list of extra nodes hit by the same shock as target. Off by default (empty list); draft, not accepted. | `projects/agentcountry/simulation/js/model.js`<br>`projects/agentcountry/docs/model-changes-overnight.md` | part_of `component:agentcountry:model`<br>part_of `project:agentcountry`<br>`decision:agentcountry:mc1-multi-target` about this |
| `component:agentcountry:network-builder` | General network builder (buildNetwork, product data files) | prototype | agentcountry | Model change 3. buildNetwork(year, {product, production, data}) loads simulation/js/data/<product>-<production>.js; crude oil (270900, the default) is passed to buildOilNetwork unchanged. Builder src/build_product_network.py. | `projects/agentcountry/simulation/js/network.js`<br>`projects/agentcountry/src/build_product_network.py`<br>`projects/agentcountry/simulation/tests/products.test.js` | assumes `assumption:agentcountry:hs811292-is-gallium`<br>assumes `assumption:agentcountry:lng-production`<br>assumes `assumption:agentcountry:production-from-trade`<br>assumes `assumption:agentcountry:psd-eu-split`<br>assumes `assumption:agentcountry:rice-milled-equivalent`<br>part_of `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:faostat`<br>uses_data `dataset:jodi-gas`<br>uses_data `dataset:usda-psd`<br>`decision:agentcountry:mc3-commodities` about this |
| `component:agentcountry:oil-data` | Generated oil data file | prototype | agentcountry | 40-node trade and production per year, built by src/build_oil_network.py. | `projects/agentcountry/simulation/js/oil-data.js`<br>`projects/agentcountry/data/oil/manifest.json` | part_of `project:agentcountry`<br>produced_by `component:agentcountry:data-builder`<br>uses_data `dataset:baci`<br>uses_data `dataset:eia-intl`<br>uses_data `dataset:jodi-oil`<br>`component:agentcountry:oil-network` depends_on this |
| `component:agentcountry:oil-network` | Real oil network builder | prototype | agentcountry | Turns oil-data.js into the model's network; holds the assumed SETTINGS and ROUTE_GROWTH. | `projects/agentcountry/simulation/js/oil-network.js` | assumes `assumption:agentcountry:rationing`<br>assumes `assumption:agentcountry:repair-time`<br>assumes `assumption:agentcountry:route-limits`<br>assumes `assumption:agentcountry:spare-capacity`<br>assumes `assumption:agentcountry:switching-speed`<br>assumes `assumption:agentcountry:usable-stocks`<br>depends_on `component:agentcountry:geography`<br>depends_on `component:agentcountry:oil-data`<br>part_of `project:agentcountry`<br>`component:agentcountry:experiment-runner` depends_on this<br>`component:agentcountry:page` depends_on this<br>`component:lab:agentcountry-adapter` depends_on this<br>`decision:agentcountry:real-network` about this |
| `component:agentcountry:page` | Interactive map page | prototype | agentcountry | Double-click page to run disruptions and see who goes short. | `projects/agentcountry/simulation/index.html`<br>`projects/agentcountry/simulation/js/view.js`<br>`projects/agentcountry/simulation/js/app.js` | depends_on `component:agentcountry:model`<br>depends_on `component:agentcountry:oil-network`<br>part_of `project:agentcountry` |
| `component:agentcountry:route-closures` | Chokepoint tags and route closures (closures) | draft | agentcountry | Routes carry chokepoint tags (data/route-tags.json); closures cut shipping on tagged routes mid-run without cutting production. Off by default; draft. | `projects/agentcountry/simulation/js/model.js`<br>`projects/agentcountry/docs/model-changes-overnight.md` | assumes `assumption:agentcountry:route-tags`<br>part_of `component:agentcountry:model`<br>part_of `project:agentcountry`<br>uses_data `dataset:searoute`<br>`decision:agentcountry:mc2-chokepoint-tags` about this<br>`plan:agentcountry:06-double-squeeze.main` depends_on this |
| `component:agentcountry:stock-release` | Stocks by place and stock release (stockDaysByNode, stocks, release) | draft | agentcountry | Per-place stock days (or JODI-reported ones) and a rule letting holders sell from stocks for a while. Off by default; draft. | `projects/agentcountry/simulation/js/model.js`<br>`projects/agentcountry/docs/model-changes-overnight.md` | assumes `assumption:agentcountry:release-tops-up`<br>part_of `component:agentcountry:model`<br>part_of `project:agentcountry`<br>uses_data `dataset:jodi-oil`<br>`decision:agentcountry:mc4-stocks-release` about this |
| `component:agentcountry:term-contracts` | Term-contract shares (termShare) | draft | agentcountry | Share of each route normal flow on a fixed contract: filled first, never switched. Off by default (0); draft. | `projects/agentcountry/simulation/js/model.js`<br>`projects/agentcountry/docs/model-changes-overnight.md` | assumes `assumption:agentcountry:term-shares`<br>part_of `component:agentcountry:model`<br>part_of `project:agentcountry`<br>`decision:agentcountry:mc8-term-contracts` about this |
| `component:agentcountry:validator` | Validation harness | prototype | agentcountry | Compares the model with JODI import changes for one chosen event against two simple rules. | `projects/agentcountry/src/validate_event.py` | part_of `project:agentcountry`<br>uses_data `dataset:jodi-oil`<br>`validation:agentcountry:event` depends_on this |
| `component:lab:agentcountry-adapter` | Lab adapter for agentcountry (question plans, scenario hooks) | prototype |  | Runs question plans exactly like agentcountry's runOne, plus optional scenario.js hooks (settings, network, measure). Never edits agentcountry. | `lab/adapters/agentcountry.js`<br>`lab/run.js` | depends_on `component:agentcountry:experiment-runner`<br>depends_on `component:agentcountry:metrics`<br>depends_on `component:agentcountry:model`<br>depends_on `component:agentcountry:oil-network`<br>produced_by `agent:claude-code` |

### experiment_plan (22)

_A plan file in a project's plans folder._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `plan:_template:main` | template main plan (gated example) | planned | _template | Example of a plan that refuses to run until a hypothesis is written. | `projects/_template/experiments/main.json` | depends_on `component:_template:toy-model`<br>part_of `project:_template` |
| `plan:_template:smoke` | template smoke plan | active | _template | 6 toy runs to prove the lab runner works on a second project. | `projects/_template/experiments/smoke.json` | depends_on `component:_template:toy-model`<br>part_of `project:_template`<br>`result:_template:smoke` produced_by this |
| `plan:agentcountry:01-stockpile-shuffle.main` | 01-stockpile-shuffle main plan | active | agentcountry | Main plan. During a full closure of the Strait of Hormuz in the model, does a coordinated stock release by IEA-member stock holders cut total shortage, or mostly move it (for example from IEA members onto non-IEA importers)? No release vs release, under three allocation rules (proRata, history, needFirst), three closure lengths, two data versions and three years as in main_v4.json. | `research/questions/01-stockpile-shuffle/main.json` | about `rq:energy-c1`<br>assumes `assumption:agentcountry:01-iea-membership`<br>assumes `assumption:agentcountry:allocation-rule`<br>assumes `assumption:agentcountry:release-tops-up`<br>assumes `assumption:agentcountry:route-tags`<br>assumes `assumption:agentcountry:usable-stocks`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:01-stockpile-main`<br>`result:agentcountry:01-stockpile-shuffle.main` produced_by this |
| `plan:agentcountry:01-stockpile-shuffle.smoke` | 01-stockpile-shuffle smoke plan | active | agentcountry | Software check only. Not a result. Four runs on the 2019 oil network: full Hormuz closure for 6 months, JODI stocks, with and without a release by IEA-member nodes, under two allocation rules. | `research/questions/01-stockpile-shuffle/smoke.json` | about `rq:energy-c1`<br>part_of `project:agentcountry`<br>`result:agentcountry:01-stockpile-shuffle.smoke` produced_by this |
| `plan:agentcountry:02-rice-ban-replay.main` | 02-rice-ban-replay main plan | active | agentcountry | Main plan. India's 2023-24 rice export restrictions replayed as an export-only shock on the 2022 rice network (model change 3, product 1006; change 6, shockKind export). Which shortage-sharing rule (change 5: proRata, history, needFirst) gives simulated import changes by place that best match the observed 2022 -> 2023-24 changes in BACI, and does any rule beat a simple direct-exposure rule? | `research/questions/02-rice-ban-replay/main.json` | about `rq:food-bc`<br>assumes `assumption:agentcountry:allocation-rule`<br>assumes `assumption:agentcountry:rice-milled-equivalent`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:02-rice-main`<br>`result:agentcountry:02-rice-ban-replay.main` produced_by this |
| `plan:agentcountry:02-rice-ban-replay.smoke` | 02-rice-ban-replay smoke plan | active | agentcountry | Software check only. Not a result. Three runs on the 2019 rice network (USDA PSD production): an India export-only shock under three sharing rules, no stocks. | `research/questions/02-rice-ban-replay/smoke.json` | about `rq:food-bc`<br>part_of `project:agentcountry`<br>`result:agentcountry:02-rice-ban-replay.smoke` produced_by this |
| `plan:agentcountry:03-clock-runs-out.main` | 03-clock-runs-out main plan | done | agentcountry | Node-shock version (not a strait closure): MEAST output loss swept over duration 1-12 months and stockDays 0-90 (same for every place), 2018/2020/2022, both data versions, severity 0.5 and 1. 420 runs. | `research/questions/03-clock-runs-out/main.json` | about `rq:choke-q4`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:03-clock-main`<br>`result:agentcountry:03-clock-runs-out.main` produced_by this |
| `plan:agentcountry:03-clock-runs-out.main_strait` | 03-clock-runs-out main_strait plan | done | agentcountry | Strait version of The Clock Runs Out: closes routes tagged hormuz (model change 2) for 1-12 months, half or full, with 0-90 days of stocks everywhere; 420 runs; AI-drafted hypothesis approved for an overnight run; committed bdf5b31 before running. Results in RESULTS_STRAIT.md. | `research/questions/03-clock-runs-out/main_strait.json`<br>`research/questions/03-clock-runs-out/scenario_strait.js`<br>`research/questions/03-clock-runs-out/RESULTS_STRAIT.md`<br>`research/questions/03-clock-runs-out/analysis/analyze_strait.py` | about `rq:choke-q4`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:03-clock-strait`<br>`result:agentcountry:03-clock-runs-out.main_strait` produced_by this |
| `plan:agentcountry:03-clock-runs-out.smoke` | 03-clock-runs-out smoke plan | active | agentcountry | Software check only. Not a result. Six runs to prove that a Middle East (MEAST) closure can be swept over closure length and stock days on the 2023 oil network. | `research/questions/03-clock-runs-out/smoke.json` | about `rq:choke-q4`<br>part_of `project:agentcountry`<br>`result:agentcountry:03-clock-runs-out.smoke` produced_by this |
| `plan:agentcountry:06-double-squeeze.main` | 06-double-squeeze main plan | active | agentcountry | Main plan. When two chokepoints close at the same time, is the extra crude-oil shortage in the model the sum of the shortages from closing each one alone, or more? Main pair: Strait of Hormuz (A) + Bab-el-Mandeb (B). Second pair, exploratory: Malacca (A) + Suez (B). Swept over year, data version, supplier switching, closure severity and closure length. | `research/questions/06-double-squeeze/main.json` | about `rq:choke-q1`<br>assumes `assumption:agentcountry:route-tags`<br>depends_on `component:agentcountry:route-closures`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:06-double-main`<br>`result:agentcountry:06-double-squeeze.main` produced_by this |
| `plan:agentcountry:06-double-squeeze.smoke` | 06-double-squeeze smoke plan | active | agentcountry | Software check only. Not a result. Four runs on the 2019 oil network to prove that a plan can sweep chokepoint closures (model change 2): no closure, Hormuz alone, Bab-el-Mandeb alone, both at once. | `research/questions/06-double-squeeze/smoke.json` | about `rq:choke-q1`<br>part_of `project:agentcountry`<br>`result:agentcountry:06-double-squeeze.smoke` produced_by this |
| `plan:agentcountry:07-bloc-split.main` | 07-bloc-split main plan | active | agentcountry | Main plan. For identical oil outages, does a two-bloc network (cross-bloc oil routes capped at their normal flow) change who runs short compared with one world? Blocs from a sourced list: West = nodes where most countries are on Russia's March 2022 'unfriendly countries' (sanctioning) list, East = Russia, everyone else unaligned (data/blocs.sanctions2022.json). | `research/questions/07-bloc-split/main.json` | about `rq:sanc-q8`<br>assumes `assumption:agentcountry:bloc-list-sanctions2022`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:07-bloc-main`<br>`result:agentcountry:07-bloc-split.main` produced_by this |
| `plan:agentcountry:07-bloc-split.smoke` | 07-bloc-split smoke plan | active | agentcountry | Software check only. Not a result. Three runs of the same Russia shock (2023 network) with the ASSUMED placeholder blocs off, capped and dropped, to prove scenario.js works. | `research/questions/07-bloc-split/smoke.json` | about `rq:sanc-q8`<br>assumes `assumption:agentcountry:bloc-list-placeholder`<br>part_of `project:agentcountry`<br>`result:agentcountry:07-bloc-split.smoke` produced_by this |
| `plan:agentcountry:07-bloc-split.smoke.sanctions` | 07-bloc-split smoke.sanctions plan | active | agentcountry | Software check only. Not a result. Two runs (blocs off and cap) of a Germany shock on the 2019 network with the SOURCED 2022 sanctions bloc list (blocList sanctions2022), to prove the new bloc file and columns work. Germany and 2019 are on purpose NOT in main.json, so this check says nothing about the main plan's shocks. | `research/questions/07-bloc-split/smoke.sanctions.json` | about `rq:sanc-q8`<br>part_of `project:agentcountry`<br>`result:agentcountry:07-bloc-split.smoke.sanctions` produced_by this |
| `plan:agentcountry:exposure-scorecard.main` | exposure-scorecard main plan | done | agentcountry | Close each of 8 tagged chokepoint lanes fully (model change 2) for 1 or 6 months, 2018/2020/2022, both data versions; compare per-place simulated damage with use exposure and import exposure (Spearman). 96 runs. | `research/questions/also-considered/exposure-scorecard/main.json`<br>`research/questions/also-considered/exposure-scorecard/scenario.js` | about `rq:choke-q3`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:exposure-use-index`<br>`result:agentcountry:exposure-scorecard.main` produced_by this |
| `plan:agentcountry:exposure-scorecard.smoke` | exposure-scorecard smoke plan | active | agentcountry | Software check only. Not a result. Two runs on the 2019 oil network (software checks may use 2019 only) to prove that scenario.js turns the scalar settings lane and closeMonths into a closure (model change 2) and writes its extra columns. The AI looked only at the column names and the row count before writing main.json. | `research/questions/also-considered/exposure-scorecard/smoke.json` | about `rq:choke-q3`<br>part_of `project:agentcountry`<br>`result:agentcountry:exposure-scorecard.smoke` produced_by this |
| `plan:agentcountry:main` | agentcountry main grid (6,400 runs) | planned | agentcountry | 8 years x 10 targets x 4 spare x 4 stocks x 5 switching. Locked until a hypothesis is written. | `projects/agentcountry/experiments/main.json` | about `rq:agentcountry:switching`<br>depends_on `component:agentcountry:experiment-runner`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:main`<br>`decision:agentcountry:audit-d7` about this<br>`decision:agentcountry:hypothesis-gate` about this |
| `plan:agentcountry:main_v4` | agentcountry main_v4 plan | active | agentcountry | Main experiment. When does switching suppliers reduce crude-oil shortages, and when does it pass them on to other places? | `projects/agentcountry/experiments/main_v4.json` | part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:main-v4`<br>`result:agentcountry:main_v4` produced_by this |
| `plan:agentcountry:narrow-canal.main` | narrow-canal main plan | done | agentcountry | Cap Panama, Suez or Malacca at 100/75/50/25% cut of normal lane flow for 3/4/6/12 months (equal blocked flow; model change 2, severity converted for route headroom) x sharing rule proRata/history/needFirst (model change 5), 2018/2020/2022, both data versions. 216 runs. | `research/questions/also-considered/narrow-canal/main.json`<br>`research/questions/also-considered/narrow-canal/scenario.js` | about `rq:choke-q5`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:narrow-canal-cap`<br>`result:agentcountry:narrow-canal.main` produced_by this |
| `plan:agentcountry:narrow-canal.smoke` | narrow-canal smoke plan | active | agentcountry | Software check only. Not a result. Four runs on the 2019 oil network (software checks may use 2019 only) to prove that scenario.js turns lane, laneCut and blockedMonths into a closure (model change 2) with the converted severity, that allocation (model change 5) can be set with it, and that the extra columns are written. The AI looked only at the column names, the row count and the closeMonths / closureSeverity columns (which come from the settings, not from the simulation) before writing main.json. | `research/questions/also-considered/narrow-canal/smoke.json` | about `rq:choke-q5`<br>part_of `project:agentcountry`<br>`result:agentcountry:narrow-canal.smoke` produced_by this |
| `plan:agentcountry:sensitivity_v4` | agentcountry sensitivity_v4 plan | active | agentcountry | Side test for the main experiment: would its answer change if one fixed assumption were different? | `projects/agentcountry/experiments/sensitivity_v4.json` | part_of `project:agentcountry`<br>`result:agentcountry:sensitivity_v4` produced_by this |
| `plan:agentcountry:smoke` | agentcountry smoke plan | active | agentcountry | Software check only: 3 runs (2019, Mexico, switching 0/0.4/0.8). Not a result. | `projects/agentcountry/experiments/smoke.json` | depends_on `component:agentcountry:experiment-runner`<br>part_of `project:agentcountry`<br>`result:agentcountry:smoke` produced_by this |

### result (20)

_The output of a finished plan (CSV + manifest)._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `result:_template:smoke` | Result: _template/smoke (6 runs) | not_validated | _template | 6 runs of projects/_template/experiments/smoke.json. Software check only. Proves the lab runner works on the toy model. Not a result. | `projects/_template/experiments/output/smoke.csv`<br>`projects/_template/experiments/output/smoke.manifest.json` | part_of `project:_template`<br>produced_by `plan:_template:smoke` |
| `result:agentcountry:01-stockpile-shuffle.main` | Result: 01-stockpile-shuffle/main (108 runs) | not_validated | agentcountry | 108 runs of research/questions/01-stockpile-shuffle/main.json. Main plan. During a full closure of the Strait of Hormuz in the model, does a coordinated stock release by IEA-member stock holders cut total shortage, or mostly move it (for example from IEA members onto non-IEA importers)? No release vs release, under three allocation rules (proRata, history, needFirst), three closure lengths, two data versions and three years as in main_v4.json. | `research/questions/01-stockpile-shuffle/output/main.csv`<br>`research/questions/01-stockpile-shuffle/output/main.manifest.json` | about `hypothesis:agentcountry:01-stockpile-main`<br>answers `rq:energy-c1`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:01-stockpile-shuffle.main`<br>`decision:agentcountry:publish-paper-01-stockpile-shuffle` about this |
| `result:agentcountry:01-stockpile-shuffle.smoke` | Result: 01-stockpile-shuffle/smoke (4 runs) | not_validated | agentcountry | 4 runs of research/questions/01-stockpile-shuffle/smoke.json. Software check only. Not a result. Four runs on the 2019 oil network: full Hormuz closure for 6 months, JODI stocks, with and without a release by IEA-member nodes, under two allocation rules. | `research/questions/01-stockpile-shuffle/output/smoke.csv`<br>`research/questions/01-stockpile-shuffle/output/smoke.manifest.json` | about `rq:energy-c1`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:01-stockpile-shuffle.smoke` |
| `result:agentcountry:02-rice-ban-replay.main` | Result: 02-rice-ban-replay/main (24 runs) | not_validated | agentcountry | 24 runs of research/questions/02-rice-ban-replay/main.json. Main plan. India's 2023-24 rice export restrictions replayed as an export-only shock on the 2022 rice network (model change 3, product 1006; change 6, shockKind export). Which shortage-sharing rule (change 5: proRata, history, needFirst) gives simulated import changes by place that best match the observed 2022 -> 2023-24 changes in BACI, and does any rule beat a simple direct-exposure rule? | `research/questions/02-rice-ban-replay/output/main.csv`<br>`research/questions/02-rice-ban-replay/output/main.manifest.json` | answers `rq:food-bc`<br>contradicts `hypothesis:agentcountry:02-rice-main`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:02-rice-ban-replay.main` |
| `result:agentcountry:02-rice-ban-replay.smoke` | Result: 02-rice-ban-replay/smoke (3 runs) | not_validated | agentcountry | 3 runs of research/questions/02-rice-ban-replay/smoke.json. Software check only. Not a result. Three runs on the 2019 rice network (USDA PSD production): an India export-only shock under three sharing rules, no stocks. | `research/questions/02-rice-ban-replay/output/smoke.csv`<br>`research/questions/02-rice-ban-replay/output/smoke.manifest.json` | about `rq:food-bc`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:02-rice-ban-replay.smoke` |
| `result:agentcountry:03-clock-runs-out.main` | Result: 03-clock-runs-out/main (420 runs) | not_validated | agentcountry | 420 runs of research/questions/03-clock-runs-out/main.json. Main plan, NODE-SHOCK VERSION (not a real strait closure). How many months can the whole Middle East (MEAST) node lose its oil output before stocks stop saving the places outside it? Swept over how long the loss lasts and how many days of stocks every place has (one number for every place). | `research/questions/03-clock-runs-out/output/main.csv`<br>`research/questions/03-clock-runs-out/output/main.manifest.json` | about `hypothesis:agentcountry:03-clock-main`<br>answers `rq:choke-q4`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:03-clock-runs-out.main`<br>`decision:agentcountry:publish-paper-03-clock-runs-out` about this |
| `result:agentcountry:03-clock-runs-out.main_strait` | Result: 03-clock-runs-out/main_strait (420 runs) | not_validated | agentcountry | 420 runs of research/questions/03-clock-runs-out/main_strait.json. Main plan, STRAIT VERSION. How many months can the Strait of Hormuz stay closed before stocks stop saving the places outside the Gulf? Uses model change 2 (route closures on chokepoint tags): routes tagged 'hormuz' are closed, production everywhere carries on. Swept over how long the closure lasts, how much of the lane is closed, and how many days of stocks every place has (one number for every place). | `research/questions/03-clock-runs-out/output/main_strait.csv`<br>`research/questions/03-clock-runs-out/output/main_strait.manifest.json` | about `hypothesis:agentcountry:03-clock-strait`<br>answers `rq:choke-q4`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:03-clock-runs-out.main_strait`<br>`decision:agentcountry:publish-paper-03-clock-runs-out` about this |
| `result:agentcountry:03-clock-runs-out.smoke` | Result: 03-clock-runs-out/smoke (6 runs) | not_validated | agentcountry | 6 runs of research/questions/03-clock-runs-out/smoke.json. Software check only. Not a result. Six runs to prove that a Middle East (MEAST) closure can be swept over closure length and stock days on the 2019 oil network (version 4 runner; software checks may use 2019 only). | `research/questions/03-clock-runs-out/output/smoke.csv`<br>`research/questions/03-clock-runs-out/output/smoke.manifest.json` | about `rq:choke-q4`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:03-clock-runs-out.smoke` |
| `result:agentcountry:06-double-squeeze.main` | Result: 06-double-squeeze/main (576 runs) | not_validated | agentcountry | 576 runs of research/questions/06-double-squeeze/main.json. Main plan. When two chokepoints close at the same time, is the extra crude-oil shortage in the model the sum of the shortages from closing each one alone, or more? Main pair: Strait of Hormuz (A) + Bab-el-Mandeb (B). Second pair, exploratory: Malacca (A) + Suez (B). Swept over year, data version, supplier switching, closure severity and closure length. | `research/questions/06-double-squeeze/output/main.csv`<br>`research/questions/06-double-squeeze/output/main.manifest.json` | answers `rq:choke-q1`<br>contradicts `hypothesis:agentcountry:06-double-main`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:06-double-squeeze.main`<br>`decision:agentcountry:publish-paper-06-double-squeeze` about this |
| `result:agentcountry:06-double-squeeze.smoke` | Result: 06-double-squeeze/smoke (8 runs) | not_validated | agentcountry | 8 runs of research/questions/06-double-squeeze/smoke.json. Software check only. Not a result. Eight runs on the 2019 oil network to prove that a plan can sweep chokepoint closures (model change 2) through scenario.js: no closure, lane A alone, lane B alone, both at once, for two pairs of lanes. | `research/questions/06-double-squeeze/output/smoke.csv`<br>`research/questions/06-double-squeeze/output/smoke.manifest.json` | about `rq:choke-q1`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:06-double-squeeze.smoke` |
| `result:agentcountry:07-bloc-split.main` | Result: 07-bloc-split/main (192 runs) | not_validated | agentcountry | 192 runs of research/questions/07-bloc-split/main.json. Main plan. For identical oil outages, does a two-bloc network (cross-bloc oil routes capped at their normal flow) change who runs short compared with one world? Blocs from a sourced list: West = nodes where most countries are on Russia's March 2022 'unfriendly countries' (sanctioning) list, East = Russia, everyone else unaligned (data/blocs.sanctions2022.json). | `research/questions/07-bloc-split/output/main.csv`<br>`research/questions/07-bloc-split/output/main.manifest.json` | answers `rq:sanc-q8`<br>contradicts `hypothesis:agentcountry:07-bloc-main`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:07-bloc-split.main`<br>`decision:agentcountry:publish-paper-07-bloc-split` about this |
| `result:agentcountry:07-bloc-split.smoke` | Result: 07-bloc-split/smoke (3 runs) | not_validated | agentcountry | 3 runs of research/questions/07-bloc-split/smoke.json. Software check only. Not a result. Three runs of the same Russia shock (2019 network; version 4 software checks may use 2019 only) with the ASSUMED placeholder blocs off, capped and dropped, to prove scenario.js works. | `research/questions/07-bloc-split/output/smoke.csv`<br>`research/questions/07-bloc-split/output/smoke.manifest.json` | about `rq:sanc-q8`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:07-bloc-split.smoke` |
| `result:agentcountry:07-bloc-split.smoke.sanctions` | Result: 07-bloc-split/smoke.sanctions (2 runs) | not_validated | agentcountry | 2 runs of research/questions/07-bloc-split/smoke.sanctions.json. Software check only. Not a result. Two runs (blocs off and cap) of a Germany shock on the 2019 network with the SOURCED 2022 sanctions bloc list (blocList sanctions2022), to prove the new bloc file and columns work. Germany and 2019 are on purpose NOT in main.json, so this check says nothing about the main plan's shocks. | `research/questions/07-bloc-split/output/smoke.sanctions.csv`<br>`research/questions/07-bloc-split/output/smoke.sanctions.manifest.json` | about `rq:sanc-q8`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:07-bloc-split.smoke.sanctions` |
| `result:agentcountry:exposure-scorecard.main` | Result: exposure-scorecard/main (96 runs) | not_validated | agentcountry | 96 runs of research/questions/also-considered/exposure-scorecard/main.json. Main plan. Which simple exposure index best predicts which places the MODEL hurts when a chokepoint closes? Each of the 8 tagged chokepoint lanes is fully closed in turn (model change 2), for 1 month or 6 months, and each place's simulated damage is compared with two indices worked out from the normal network alone: use exposure (imports through the lane / normal use) and import exposure (imports through the lane / all imports). | `research/questions/also-considered/exposure-scorecard/output/main.csv`<br>`research/questions/also-considered/exposure-scorecard/output/main.manifest.json` | about `hypothesis:agentcountry:exposure-use-index`<br>answers `rq:choke-q3`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:exposure-scorecard.main` |
| `result:agentcountry:exposure-scorecard.smoke` | Result: exposure-scorecard/smoke (2 runs) | not_validated | agentcountry | 2 runs of research/questions/also-considered/exposure-scorecard/smoke.json. Software check only. Not a result. Two runs on the 2019 oil network (software checks may use 2019 only) to prove that scenario.js turns the scalar settings lane and closeMonths into a closure (model change 2) and writes its extra columns. The AI looked only at the column names and the row count before writing main.json. | `research/questions/also-considered/exposure-scorecard/output/smoke.csv`<br>`research/questions/also-considered/exposure-scorecard/output/smoke.manifest.json` | about `rq:choke-q3`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:exposure-scorecard.smoke` |
| `result:agentcountry:main_v4` | Result: agentcountry/main_v4 (864 runs) | not_validated | agentcountry | 864 runs of main_v4. By the plan rules the hypothesis is supported, narrowly: D positive in 136/162 (84.0%), USA only 28/54; MEAST 54/54. Model is an unvalidated prototype: not a real-world finding. | `projects/agentcountry/experiments/output/main_v4.csv`<br>`projects/agentcountry/experiments/output/main_v4.manifest.json`<br>`projects/agentcountry/results/agentcountry-v4/RESULTS.md` | about `hypothesis:agentcountry:main-v4`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:main_v4`<br>`decision:agentcountry:publish-paper-agentcountry-v4` about this |
| `result:agentcountry:narrow-canal.main` | Result: narrow-canal/main (216 runs) | not_validated | agentcountry | 216 runs of research/questions/also-considered/narrow-canal/main.json. Main plan. In the MODEL, how does a throughput cap on a chokepoint lane (like the 2023-24 Panama drought limits) differ from a full closure in how much shortage there is and who carries it, when both block the same amount of the lane's normal flow? And does the rule a short seller uses to share its exports (model change 5) change who carries it? Lanes: Panama, Suez, Malacca. Cuts of 100% (full closure, 3 months), 75% (4 months), 50% (6 months) and 25% (12 months) of the lane's normal flow: each blocks 3 lane-flow-months. | `research/questions/also-considered/narrow-canal/output/main.csv`<br>`research/questions/also-considered/narrow-canal/output/main.manifest.json` | about `hypothesis:agentcountry:narrow-canal-cap`<br>answers `rq:choke-q5`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:narrow-canal.main` |
| `result:agentcountry:narrow-canal.smoke` | Result: narrow-canal/smoke (4 runs) | not_validated | agentcountry | 4 runs of research/questions/also-considered/narrow-canal/smoke.json. Software check only. Not a result. Four runs on the 2019 oil network (software checks may use 2019 only) to prove that scenario.js turns lane, laneCut and blockedMonths into a closure (model change 2) with the converted severity, that allocation (model change 5) can be set with it, and that the extra columns are written. The AI looked only at the column names, the row count and the closeMonths / closureSeverity columns (which come from the settings, not from the simulation) before writing main.json. | `research/questions/also-considered/narrow-canal/output/smoke.csv`<br>`research/questions/also-considered/narrow-canal/output/smoke.manifest.json` | about `rq:choke-q5`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:narrow-canal.smoke` |
| `result:agentcountry:sensitivity_v4` | Result: agentcountry/sensitivity_v4 (416 runs) | not_validated | agentcountry | 416 runs of sensitivity_v4. 15 of 104 comparisons change sign vs the unchanged case (5 positive-to-negative), most with spareShare; its keeps-the-same-sign hypothesis does not hold. Prototype only. | `projects/agentcountry/experiments/output/sensitivity_v4.csv`<br>`projects/agentcountry/experiments/output/sensitivity_v4.manifest.json`<br>`projects/agentcountry/results/agentcountry-v4/RESULTS.md` | about `hypothesis:agentcountry:main-v4`<br>part_of `project:agentcountry`<br>produced_by `plan:agentcountry:sensitivity_v4`<br>`decision:agentcountry:publish-paper-agentcountry-v4` about this |
| `result:agentcountry:smoke` | Result: agentcountry/smoke (3 runs) | not_validated | agentcountry | 3 runs of projects/agentcountry/experiments/smoke.json. Software check only. Three runs to prove the runner works. Not a result. | `projects/agentcountry/experiments/output/smoke.csv`<br>`projects/agentcountry/experiments/output/smoke.manifest.json` | part_of `project:agentcountry`<br>produced_by `plan:agentcountry:smoke` |

### validation_event (22)

_A test of a model against one real event._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `validation:_template:event` | Template validation (empty example) | planned | _template | Shows the shape of a validation test; a toy has nothing real to test against. | `projects/_template/validation/README.md`<br>`projects/_template/validation/event.json` | part_of `project:_template`<br>`project:_template` validated_by this |
| `validation:agentcountry:02-india-rice-ban-2023` | India rice export restrictions July 2023 - Sept 2024 (BACI import changes 2022 -> 2023-24) | failed | agentcountry | Real-event test for rice, rules written before the run: the model FAILED (best rule beat the exposure baseline in 2 of 8 cells; 5 needed). First real-event test for any agentcountry product. | `research/questions/02-rice-ban-replay/validation/README.md`<br>`research/questions/02-rice-ban-replay/RESULTS.md` | `project:agentcountry` validated_by this |
| `validation:agentcountry:event` | Test against one real production loss (event NOT chosen yet) | planned | agentcountry | Does the model beat 'nothing changes' and 'proportional loss' at predicting which places' imports fell? Event must be chosen and committed first. | `projects/agentcountry/validation/README.md`<br>`projects/agentcountry/validation/event.json` | depends_on `component:agentcountry:validator`<br>part_of `project:agentcountry`<br>`project:agentcountry` validated_by this |
| `validation:black-sea-grain-2022` | Black Sea Grain Initiative (July 2022-July 2023) | proposed |  | Deal that reopened Ukrainian grain exports by sea. | `research/questions.json`<br>`research/open-questions.md` | `rq:food-f` validated_by this |
| `validation:critical-minerals-2025` | 2025 critical-mineral panic buying | proposed |  | Stockpiling of critical minerals in 2025. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c6` validated_by this |
| `validation:ever-given-2021` | Ever Given blocks the Suez Canal (March 2021) | proposed |  | Six-day canal blockage. | `research/questions.json`<br>`research/open-questions.md` | `rq:choke-q3` validated_by this |
| `validation:food-ban-waves` | Food export-ban waves: 2007-08 rice, 2010-11 wheat, 2022 | proposed |  | Rounds of food export restrictions, recorded by the IFPRI tracker. | `research/questions.json`<br>`research/open-questions.md` | `rq:food-a` validated_by this<br>`rq:methods-1` validated_by this |
| `validation:gallium-controls-2023` | China gallium export controls (2023-26) | proposed |  | Licensing from 2023; exports fell about 94% in 2025. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c3` validated_by this<br>`rq:sanc-q3` validated_by this |
| `validation:graphite-rare-earths-2023` | China graphite and rare-earth export controls (2023-25) | proposed |  | Licensing of graphite (2023) and rare earths. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c7` validated_by this |
| `validation:hormuz-2026` | 2026 Strait of Hormuz closure | proposed |  | Closed 28 February 2026; crude, LNG and fertilizer cargoes collapsed. | `research/questions.json`<br>`research/open-questions.md` | `rq:choke-q1` validated_by this<br>`rq:choke-q2` validated_by this<br>`rq:choke-q3` validated_by this<br>`rq:choke-q4` validated_by this<br>`rq:energy-c1` validated_by this<br>`rq:fin-q1` validated_by this<br>`validation:iea-release-2026` depends_on this |
| `validation:iea-release-2026` | IEA 400 mb coordinated oil stock release (March 2026) | proposed |  | Largest IEA stock release ever, agreed 11 March 2026. | `research/questions.json`<br>`research/open-questions.md` | depends_on `validation:hormuz-2026`<br>`rq:energy-c1` validated_by this |
| `validation:india-rice-ban-2023` | India non-basmati rice export ban (July 2023) | proposed |  | India stopped most rice exports; who went short afterwards is known. | `research/questions.json`<br>`research/open-questions.md` | `rq:food-a` validated_by this<br>`rq:food-bc` validated_by this |
| `validation:lng-crunch-2022` | 2022 LNG crunch (Europe vs South Asia) | proposed |  | Europe outbid Pakistan, Bangladesh and India for spot LNG. | `research/questions.json`<br>`research/open-questions.md` | `rq:energy-c2` validated_by this |
| `validation:panama-drought-2023` | Panama Canal drought (2023-24) | proposed |  | Transit limits during low water. | `research/questions.json`<br>`research/open-questions.md` | `rq:choke-q5` validated_by this |
| `validation:potash-2022` | 2022 Russia/Belarus potash shock | proposed |  | Fertilizer supply loss after sanctions on Belarus and Russia. | `research/questions.json`<br>`research/open-questions.md` | `rq:choke-q2` validated_by this |
| `validation:red-sea-2024` | Red Sea shipping attacks (2024 onward) | proposed |  | Ships avoided the Red Sea and Suez; attacks resumed in 2026. | `research/questions.json`<br>`research/open-questions.md` | `rq:choke-q1` validated_by this<br>`rq:choke-q3` validated_by this |
| `validation:russia-connector-trade-2022` | Russia 2022 trade through connector countries | proposed |  | Exports to Armenia, Kazakhstan, Kyrgyzstan rose as direct trade with Russia fell. | `research/questions.json`<br>`research/open-questions.md` | `rq:sanc-q3` validated_by this |
| `validation:russia-oil-2022` | Russia 2022 oil reallocation | proposed |  | Russian crude moved from Europe to India, China and Turkey after sanctions. | `research/questions.json`<br>`research/open-questions.md` | `rq:sanc-q8` validated_by this |
| `validation:russia-swift-2022` | Russia SWIFT removals (2022) | proposed |  | Rounds of Russian banks cut from SWIFT. | `research/questions.json`<br>`research/open-questions.md` | `rq:fin-q1` validated_by this |
| `validation:sanctions-db-episodes` | Sanctions episodes in the Global Sanctions Database | proposed |  | Many past sanctions cases to test against, not a single event. | `research/questions.json`<br>`research/open-questions.md` | `rq:sanc-q5` validated_by this |
| `validation:sunflower-palm-2022` | 2022 sunflower oil loss and Indonesia palm oil ban | proposed |  | Vegetable-oil supply shocks in 2022. | `research/questions.json`<br>`research/open-questions.md` | `rq:food-e` validated_by this |
| `validation:urals-discount-2023` | Urals crude discount (2023) | proposed |  | Price gap between Russian Urals and Brent under the price cap. | `research/questions.json`<br>`research/open-questions.md` | `rq:sanc-q1` validated_by this |

### person (1)

_A human on the team._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `person:pranav` | Pranav | active |  | Runs Atreya Labs (part of Atreya Group); lead of agentcountry and the template. | `README.md`<br>`projects/agentcountry/lab.json` | `decision:agentcountry:migrate-with-history` decided_by this<br>`decision:lab:run-questions-together` decided_by this<br>`decision:lab:shared-graph` decided_by this<br>`decision:lab:shared-runner` decided_by this<br>`project:_template` led_by this<br>`project:agentcountry` led_by this |

### agent (2)

_An AI tool or agent that works on the lab._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `agent:claude-code` | Claude Code (Claude Opus 5.5) | active |  | AI coding agent; wrote most agentcountry code and this lab scaffold. Every session is logged. | `projects/agentcountry/docs/ai-use-log.md`<br>`docs/ai-use-log.md`<br>`AGENTS.md` | `component:lab:agentcountry-adapter` produced_by this<br>`decision:agentcountry:audit-d1` produced_by this<br>`decision:agentcountry:audit-d2` produced_by this<br>`decision:agentcountry:audit-d3` produced_by this<br>`decision:agentcountry:audit-d4` produced_by this<br>`decision:agentcountry:audit-d5` produced_by this<br>`decision:agentcountry:audit-d6` produced_by this<br>`decision:agentcountry:audit-d7` produced_by this<br>`decision:agentcountry:audit-d8` produced_by this<br>`project:_template` produced_by this<br>`project:agentcountry` produced_by this |
| `agent:github-copilot` | GitHub Copilot | retired |  | Wrote agentcountry's BACI crude-oil scripts and the PHASE3 documents (2026-12-17). | `projects/agentcountry/docs/ai-use-log.md` | `project:agentcountry` produced_by this |

### decision (30)

_A choice that was made, and why._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `decision:agentcountry:audit-d1` | D1: Remove the switching cliff (B1) | open | agentcountry | Fix proposed by the data and model audit; waiting for Pranav's decision. | `projects/agentcountry/docs/DATA_MODEL_AUDIT.md` | about `component:agentcountry:model`<br>part_of `project:agentcountry`<br>produced_by `agent:claude-code` |
| `decision:agentcountry:audit-d2` | D2: Spare capacity per place, none for the disrupted place (B2) | open | agentcountry | Fix proposed by the data and model audit; waiting for Pranav's decision. | `projects/agentcountry/docs/DATA_MODEL_AUDIT.md` | about `assumption:agentcountry:spare-capacity`<br>part_of `project:agentcountry`<br>produced_by `agent:claude-code` |
| `decision:agentcountry:audit-d3` | D3: Deal with Turkey and Taiwan trade problems (B3) | open | agentcountry | Fix proposed by the data and model audit; waiting for Pranav's decision. | `projects/agentcountry/docs/DATA_MODEL_AUDIT.md` | about `dataset:baci`<br>part_of `project:agentcountry`<br>produced_by `agent:claude-code` |
| `decision:agentcountry:audit-d4` | D4: Two data versions for 'price too high' and 'missing' rows (B4) | open | agentcountry | Fix proposed by the data and model audit; waiting for Pranav's decision. | `projects/agentcountry/docs/DATA_MODEL_AUDIT.md` | about `dataset:baci`<br>part_of `project:agentcountry`<br>produced_by `agent:claude-code` |
| `decision:agentcountry:audit-d5` | D5: Fix the 'no crude use' label (B5) | open | agentcountry | Fix proposed by the data and model audit; waiting for Pranav's decision. | `projects/agentcountry/docs/DATA_MODEL_AUDIT.md` | about `component:agentcountry:data-builder`<br>part_of `project:agentcountry`<br>produced_by `agent:claude-code` |
| `decision:agentcountry:audit-d6` | D6: Reject unknown setting names (B7) | open | agentcountry | Fix proposed by the data and model audit; waiting for Pranav's decision. | `projects/agentcountry/docs/DATA_MODEL_AUDIT.md` | about `component:agentcountry:model`<br>part_of `project:agentcountry`<br>produced_by `agent:claude-code` |
| `decision:agentcountry:audit-d7` | D7: Redesign the main grid (B7) | open | agentcountry | Fix proposed by the data and model audit; waiting for Pranav's decision. | `projects/agentcountry/docs/DATA_MODEL_AUDIT.md` | about `plan:agentcountry:main`<br>part_of `project:agentcountry`<br>produced_by `agent:claude-code` |
| `decision:agentcountry:audit-d8` | D8: Replace the skipped test | open | agentcountry | Fix proposed by the data and model audit; waiting for Pranav's decision. | `projects/agentcountry/docs/DATA_MODEL_AUDIT.md` | about `project:agentcountry`<br>part_of `project:agentcountry`<br>produced_by `agent:claude-code` |
| `decision:agentcountry:exporthit-off` | exportHit is off for oil | accepted | agentcountry | Version 2 cut a disrupted seller's exports twice; that fits a closed port, not lost production. | `projects/agentcountry/simulation/README.md`<br>`projects/agentcountry/simulation/js/oil-network.js` | about `component:agentcountry:model`<br>part_of `project:agentcountry` |
| `decision:agentcountry:hypothesis-gate` | Main runs need a written hypothesis first | accepted | agentcountry | experiment.js refuses main.json while 'hypothesis' is empty, so nobody can choose it after seeing results. | `projects/agentcountry/experiments/main.json`<br>`projects/agentcountry/simulation/tools/experiment.js` | about `plan:agentcountry:main`<br>part_of `project:agentcountry` |
| `decision:agentcountry:keep-switching-below-100` | Use 80% switching or less in experiments | accepted | agentcountry | At exactly 100% switching a buyer that moved every order away retries the failed seller. | `projects/agentcountry/simulation/README.md` | about `assumption:agentcountry:switching-speed`<br>part_of `project:agentcountry` |
| `decision:agentcountry:mc1-multi-target` | Model change 1: several targets in one shock | open | agentcountry | Let one shock hit several nodes at once (alsoTargets), so Gulf-wide, multi-ban and multi-sanction scenarios can run. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject. | `research/MODEL_CHANGES.md`<br>`projects/agentcountry/docs/model-changes-overnight.md` | about `component:agentcountry:model`<br>about `component:agentcountry:multi-target`<br>`rq:choke-q1` depends_on this<br>`rq:energy-c1` depends_on this<br>`rq:food-a` depends_on this<br>`rq:sanc-q5` depends_on this |
| `decision:agentcountry:mc2-chokepoint-tags` | Model change 2: chokepoint tags on routes and route closures | open | agentcountry | Tag each route with the sea lanes it crosses and let a closure cut tagged routes mid-run, without cutting production. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject. | `research/MODEL_CHANGES.md`<br>`projects/agentcountry/docs/model-changes-overnight.md` | about `component:agentcountry:model`<br>about `component:agentcountry:route-closures`<br>`rq:choke-q1` depends_on this<br>`rq:choke-q3` depends_on this<br>`rq:choke-q4` depends_on this<br>`rq:choke-q5` depends_on this<br>`rq:energy-c1` depends_on this |
| `decision:agentcountry:mc3-commodities` | Model change 3: new commodities | done | agentcountry | Built 20 Dec 2026 (afternoon) by Claude after Pranav uploaded the data: product and production settings (default 270900, byte-identical for every existing plan), buildNetwork, src/build_product_network.py for rice, wheat (FAOSTAT or USDA PSD), LNG (JODI-Gas or trade), urea, potash and HS 811292 (trade rule, ASSUMED), per-product units and grades, tests. Pranav still to accept or reject, like changes 1-8. | `research/MODEL_CHANGES.md`<br>`projects/agentcountry/docs/model-changes-overnight.md`<br>`projects/agentcountry/simulation/js/network.js` | about `component:agentcountry:model`<br>about `component:agentcountry:network-builder`<br>`rq:choke-q2` depends_on this<br>`rq:energy-c2` depends_on this<br>`rq:energy-c3` depends_on this<br>`rq:energy-c7` depends_on this<br>`rq:food-a` depends_on this<br>`rq:food-bc` depends_on this<br>`rq:food-e` depends_on this<br>`rq:food-f` depends_on this |
| `decision:agentcountry:mc4-stocks-release` | Model change 4: per-country stocks and a stock-release rule | open | agentcountry | Stock days per country (for example from JODI) and a rule that lets holders release stocks onto the market. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject. | `research/MODEL_CHANGES.md`<br>`projects/agentcountry/docs/model-changes-overnight.md` | about `component:agentcountry:model`<br>about `component:agentcountry:stock-release`<br>`rq:choke-q4` depends_on this<br>`rq:energy-c1` depends_on this<br>`rq:energy-c6` depends_on this<br>`rq:food-a` depends_on this |
| `decision:agentcountry:mc5-allocation-rule` | Model change 5: swappable allocation rule | open | agentcountry | Choose how a short seller shares out its exports (pro-rata today; history, priority, need-first). To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject. | `research/MODEL_CHANGES.md`<br>`projects/agentcountry/docs/model-changes-overnight.md` | about `component:agentcountry:allocation-rule`<br>about `component:agentcountry:model`<br>`rq:choke-q5` depends_on this<br>`rq:energy-c1` depends_on this<br>`rq:energy-c2` depends_on this<br>`rq:food-bc` depends_on this |
| `decision:agentcountry:mc6-export-ban-rule` | Model change 6: export-only shocks and an export-ban trigger rule | open | agentcountry | Cut exports without cutting production, and let countries start bans when short or when k peers have banned. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject. | `research/MODEL_CHANGES.md`<br>`projects/agentcountry/docs/model-changes-overnight.md` | about `component:agentcountry:export-ban-rule`<br>about `component:agentcountry:model`<br>`rq:food-a` depends_on this<br>`rq:food-bc` depends_on this<br>`rq:methods-1` depends_on this |
| `decision:agentcountry:mc7-demand-shock` | Model change 7: demand shocks | open | agentcountry | Let a node's demand jump during a run (demand is fixed today), with production still worked out from normal demand. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject. | `research/MODEL_CHANGES.md`<br>`projects/agentcountry/docs/model-changes-overnight.md` | about `component:agentcountry:demand-shock`<br>about `component:agentcountry:model`<br>`rq:energy-c2` depends_on this<br>`rq:energy-c6` depends_on this |
| `decision:agentcountry:mc8-term-contracts` | Model change 8: term-contract shares | open | agentcountry | A share of each route's normal flow is a contract that is served first and cannot be switched. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject. | `research/MODEL_CHANGES.md`<br>`projects/agentcountry/docs/model-changes-overnight.md` | about `component:agentcountry:model`<br>about `component:agentcountry:term-contracts`<br>`rq:energy-c2` depends_on this |
| `decision:agentcountry:migrate-with-history` | Move agentcountry into atreya-labs with its full Git history | accepted | agentcountry | For now projects/agentcountry is a snapshot; once current agentcountry work is pushed, scripts/import-agentcountry.sh brings in the real repo via git subtree. | `MIGRATION.md`<br>`scripts/import-agentcountry.sh` | decided_by `person:pranav`<br>part_of `project:agentcountry` |
| `decision:agentcountry:publish-paper-01-stockpile-shuffle` | Publish paper draft: 01 Stockpile Shuffle | open | agentcountry | AI-drafted paper (papers/01-stockpile-shuffle/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post | `papers/01-stockpile-shuffle/main.tex`<br>`papers/01-stockpile-shuffle/main.pdf`<br>`papers/01-stockpile-shuffle/NUMBERS_CHECK.md` | about `result:agentcountry:01-stockpile-shuffle.main` |
| `decision:agentcountry:publish-paper-03-clock-runs-out` | Publish paper draft: 03 Clock Runs Out | open | agentcountry | AI-drafted paper (papers/03-clock-runs-out/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post | `papers/03-clock-runs-out/main.tex`<br>`papers/03-clock-runs-out/main.pdf`<br>`papers/03-clock-runs-out/NUMBERS_CHECK.md` | about `result:agentcountry:03-clock-runs-out.main`<br>about `result:agentcountry:03-clock-runs-out.main_strait` |
| `decision:agentcountry:publish-paper-06-double-squeeze` | Publish paper draft: 06 Double Squeeze | open | agentcountry | AI-drafted paper (papers/06-double-squeeze/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post | `papers/06-double-squeeze/main.tex`<br>`papers/06-double-squeeze/main.pdf`<br>`papers/06-double-squeeze/NUMBERS_CHECK.md` | about `result:agentcountry:06-double-squeeze.main` |
| `decision:agentcountry:publish-paper-07-bloc-split` | Publish paper draft: 07 Bloc Split | open | agentcountry | AI-drafted paper (papers/07-bloc-split/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post | `papers/07-bloc-split/main.tex`<br>`papers/07-bloc-split/main.pdf`<br>`papers/07-bloc-split/NUMBERS_CHECK.md` | about `result:agentcountry:07-bloc-split.main` |
| `decision:agentcountry:publish-paper-agentcountry-v4` | Publish paper draft: agentcountry v4 main experiment | open | agentcountry | AI-drafted paper (papers/agentcountry-v4/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post | `papers/agentcountry-v4/main.tex`<br>`papers/agentcountry-v4/main.pdf`<br>`papers/agentcountry-v4/NUMBERS_CHECK.md` | about `result:agentcountry:main_v4`<br>about `result:agentcountry:sensitivity_v4` |
| `decision:agentcountry:real-network` | Use the real 2017-2024 oil network (version 3) | accepted | agentcountry | The page and experiments now use BACI/EIA crude-oil data; the synthetic network stays as an option. | `projects/agentcountry/simulation/README.md` | about `component:agentcountry:oil-network`<br>part_of `project:agentcountry` |
| `decision:lab:run-questions-together` | Run all research questions at the same time | accepted |  | node lab/run.js --questions runs every question's plans on one worker pool; GitHub Actions runs one runner per question; one git worktree per question for AI sessions. | `lab/run.js`<br>`scripts/new-workspace.sh`<br>`.github/workflows/questions.yml`<br>`README.md` | about `decision:lab:shared-runner`<br>decided_by `person:pranav` |
| `decision:lab:runner-v4` | The lab runs agentcountry version 4 plans with agentcountry's own rules | accepted |  | lab/run.js and lab/adapters/agentcountry.js call experiment.js planProblems, runsOf, runOne and manifest, so the lab refuses exactly what agentcountry refuses (version 3 plans, no hypothesis, not approved, unstated choices) and writes the same CSV and manifest. Scenario network hooks go through a new optional hooks argument of runOne. Done overnight by Claude on 20 December 2026. | `lab/run.js`<br>`lab/adapters/agentcountry.js`<br>`projects/agentcountry/simulation/tools/experiment.js` | about `decision:lab:shared-runner` |
| `decision:lab:shared-graph` | One shared graph for all of Atreya Labs | accepted |  | lab/graph/graph.json is the shared context for every project and agent; GRAPH.md is generated from it. | `LAB_RULES.md`<br>`lab/graph/SCHEMA.md` | decided_by `person:pranav` |
| `decision:lab:shared-runner` | One shared runner for all projects | accepted |  | lab/run.js runs plans from every project across all CPU cores with the same gate, CSV and manifest rules. | `lab/run.js`<br>`LAB_RULES.md` | decided_by `person:pranav`<br>`decision:lab:run-questions-together` about this<br>`decision:lab:runner-v4` about this |
