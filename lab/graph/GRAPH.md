# Atreya Labs graph

> **Generated file. Do not edit.** The source of truth is `lab/graph/graph.json`.
> Change it with `node lab/graph/graph.js add-node|add-edge`, then run `node lab/graph/graph.js check` and `node lab/graph/graph.js render`.
> Interactive chart: open `lab/graph/index.html`. Schema: `lab/graph/SCHEMA.md`.

**56 nodes, 120 edges.** project: 2, research_question: 1, hypothesis: 1, dataset: 6, assumption: 9, model_component: 11, experiment_plan: 4, result: 2, validation_event: 2, person: 1, agent: 2, decision: 15.

## Projects at a glance

| Project | Status | Summary | Lead | Nodes |
|---|---|---|---|---|
| `project:_template` | toy | Copy this folder to start a project. Toy spread model on an invented 12-node network. Not research. | Pranav | 8 |
| `project:agentcountry` | open | How a loss of crude-oil production in one place leaves other places short as buyers compete for what is left. | Pranav | 43 |

## Diagram

```mermaid
graph LR
  n0["Template project (TOY)"]:::project
  n1["agentcountry: crude-oil cascade simulator"]:::project
  n2["When does switching suppliers reduce shortages, and when does it pass them on?"]:::research_question
  n3["Main-run hypothesis (NOT WRITTEN YET)"]:::hypothesis
  n4["Invented 12-node network (TOY)"]:::dataset
  n5["CEPII BACI (HS17, product 270900 crude oil)"]:::dataset
  n6["U.S. EIA International Energy Data (bulk INTL.zip)"]:::dataset
  n7["JODI-Oil World Database (primary, annual CSVs)"]:::dataset
  n8["Natural Earth 1:50m admin-0 map units"]:::dataset
  n9["UN HS2022/HS2017/HS2012 conversion and correlation tables"]:::dataset
  n10["Threshold share (TOY)"]:::assumption
  n11["Demand is fixed"]:::assumption
  n12["Every month of a year looks the same"]:::assumption
  n13["Rationing between home and exports"]:::assumption
  n14["Repair time"]:::assumption
  n15["Route limits"]:::assumption
  n16["Spare capacity is the same share everywhere"]:::assumption
  n17["Switching speed"]:::assumption
  n18["Usable stocks"]:::assumption
  n19["Toy threshold-spread model"]:::model_component
  n20["Perfect-coordination benchmark"]:::model_component
  n21["Oil data builder (Python)"]:::model_component
  n22["Experiment runner (runOne, combinations)"]:::model_component
  n23["40-node geography"]:::model_component
  n24["Outcome measures (passedOn etc.)"]:::model_component
  n25["Cascade model (simulate)"]:::model_component
  n26["Generated oil data file"]:::model_component
  n27["Real oil network builder"]:::model_component
  n28["Interactive map page"]:::model_component
  n29["Validation harness"]:::model_component
  n30["template main plan (gated example)"]:::experiment_plan
  n31["template smoke plan"]:::experiment_plan
  n32["agentcountry main grid (6,400 runs)"]:::experiment_plan
  n33["agentcountry smoke plan"]:::experiment_plan
  n34["Result: _template/smoke (6 runs)"]:::result
  n35["Result: agentcountry/smoke (3 runs)"]:::result
  n36["Template validation (empty example)"]:::validation_event
  n37["Test against one real production loss (event NOT chosen yet)"]:::validation_event
  n38["Pranav"]:::person
  n39["Claude Code (Claude Opus 5.5)"]:::agent
  n40["GitHub Copilot"]:::agent
  n41["D1: Remove the switching cliff (B1)"]:::decision
  n42["D2: Spare capacity per place, none for the disrupted place (B2)"]:::decision
  n43["D3: Deal with Turkey and Taiwan trade problems (B3)"]:::decision
  n44["D4: Two data versions for 'price too high' and 'missing' rows (B4)"]:::decision
  n45["D5: Fix the 'no crude use' label (B5)"]:::decision
  n46["D6: Reject unknown setting names (B7)"]:::decision
  n47["D7: Redesign the main grid (B7)"]:::decision
  n48["D8: Replace the skipped test"]:::decision
  n49["exportHit is off for oil"]:::decision
  n50["Main runs need a written hypothesis first"]:::decision
  n51["Use 80% switching or less in experiments"]:::decision
  n52["Move agentcountry into atreya-labs with its full Git history"]:::decision
  n53["Use the real 2017-2024 oil network (version 3)"]:::decision
  n54["One shared graph for all of Atreya Labs"]:::decision
  n55["One shared runner for all projects"]:::decision
  n10 -->|part_of| n0
  n11 -->|part_of| n1
  n12 -->|about| n5
  n12 -->|part_of| n1
  n13 -->|part_of| n1
  n14 -->|part_of| n1
  n15 -->|part_of| n1
  n16 -->|part_of| n1
  n17 -->|part_of| n1
  n18 -->|part_of| n1
  n19 -->|assumes| n10
  n19 -->|part_of| n0
  n19 -->|uses_data| n4
  n20 -->|depends_on| n22
  n20 -->|part_of| n1
  n21 -->|part_of| n1
  n21 -->|uses_data| n5
  n21 -->|uses_data| n6
  n21 -->|uses_data| n7
  n21 -->|uses_data| n9
  n22 -->|depends_on| n24
  n22 -->|depends_on| n25
  n22 -->|depends_on| n27
  n22 -->|part_of| n1
  n23 -->|part_of| n1
  n23 -->|uses_data| n8
  n24 -->|depends_on| n25
  n24 -->|part_of| n1
  n25 -->|assumes| n11
  n25 -->|assumes| n12
  n25 -->|part_of| n1
  n26 -->|part_of| n1
  n26 -->|produced_by| n21
  n26 -->|uses_data| n5
  n26 -->|uses_data| n6
  n26 -->|uses_data| n7
  n27 -->|assumes| n13
  n27 -->|assumes| n14
  n27 -->|assumes| n15
  n27 -->|assumes| n16
  n27 -->|assumes| n17
  n27 -->|assumes| n18
  n27 -->|depends_on| n23
  n27 -->|depends_on| n26
  n27 -->|part_of| n1
  n28 -->|depends_on| n25
  n28 -->|depends_on| n27
  n28 -->|part_of| n1
  n29 -->|part_of| n1
  n29 -->|uses_data| n7
  n4 -->|part_of| n0
  n5 -->|part_of| n1
  n6 -->|part_of| n1
  n7 -->|part_of| n1
  n8 -->|part_of| n1
  n9 -->|part_of| n1
  n41 -->|about| n25
  n41 -->|part_of| n1
  n41 -->|produced_by| n39
  n42 -->|about| n16
  n42 -->|part_of| n1
  n42 -->|produced_by| n39
  n43 -->|about| n5
  n43 -->|part_of| n1
  n43 -->|produced_by| n39
  n44 -->|about| n5
  n44 -->|part_of| n1
  n44 -->|produced_by| n39
  n45 -->|about| n21
  n45 -->|part_of| n1
  n45 -->|produced_by| n39
  n46 -->|about| n25
  n46 -->|part_of| n1
  n46 -->|produced_by| n39
  n47 -->|about| n32
  n47 -->|part_of| n1
  n47 -->|produced_by| n39
  n48 -->|about| n1
  n48 -->|part_of| n1
  n48 -->|produced_by| n39
  n49 -->|about| n25
  n49 -->|part_of| n1
  n50 -->|about| n32
  n50 -->|part_of| n1
  n51 -->|about| n17
  n51 -->|part_of| n1
  n52 -->|decided_by| n38
  n52 -->|part_of| n1
  n53 -->|about| n27
  n53 -->|part_of| n1
  n54 -->|decided_by| n38
  n55 -->|decided_by| n38
  n3 -->|answers| n2
  n3 -->|part_of| n1
  n30 -->|depends_on| n19
  n30 -->|part_of| n0
  n31 -->|depends_on| n19
  n31 -->|part_of| n0
  n32 -->|about| n2
  n32 -->|depends_on| n22
  n32 -->|part_of| n1
  n32 -->|tests| n3
  n33 -->|depends_on| n22
  n33 -->|part_of| n1
  n0 -->|extends| n1
  n0 -->|led_by| n38
  n0 -->|produced_by| n39
  n0 -->|validated_by| n36
  n1 -->|led_by| n38
  n1 -->|produced_by| n39
  n1 -->|produced_by| n40
  n1 -->|validated_by| n37
  n34 -->|part_of| n0
  n34 -->|produced_by| n31
  n35 -->|part_of| n1
  n35 -->|produced_by| n33
  n2 -->|part_of| n1
  n36 -->|part_of| n0
  n37 -->|depends_on| n29
  n37 -->|part_of| n1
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
| `project:agentcountry` | agentcountry: crude-oil cascade simulator | open | agentcountry | How a loss of crude-oil production in one place leaves other places short as buyers compete for what is left. | `projects/agentcountry/README.md`<br>`projects/agentcountry/lab.json`<br>`MIGRATION.md` | led_by `person:pranav`<br>produced_by `agent:claude-code`<br>produced_by `agent:github-copilot`<br>validated_by `validation:agentcountry:event`<br>`assumption:agentcountry:fixed-demand` part_of this<br>`assumption:agentcountry:flat-months` part_of this<br>`assumption:agentcountry:rationing` part_of this<br>`assumption:agentcountry:repair-time` part_of this<br>`assumption:agentcountry:route-limits` part_of this<br>`assumption:agentcountry:spare-capacity` part_of this<br>`assumption:agentcountry:switching-speed` part_of this<br>`assumption:agentcountry:usable-stocks` part_of this<br>`component:agentcountry:benchmark` part_of this<br>`component:agentcountry:data-builder` part_of this<br>`component:agentcountry:experiment-runner` part_of this<br>`component:agentcountry:geography` part_of this<br>`component:agentcountry:metrics` part_of this<br>`component:agentcountry:model` part_of this<br>`component:agentcountry:oil-data` part_of this<br>`component:agentcountry:oil-network` part_of this<br>`component:agentcountry:page` part_of this<br>`component:agentcountry:validator` part_of this<br>`dataset:baci` part_of this<br>`dataset:eia-intl` part_of this<br>`dataset:jodi-oil` part_of this<br>`dataset:natural-earth` part_of this<br>`dataset:un-hs-correlation` part_of this<br>`decision:agentcountry:audit-d1` part_of this<br>`decision:agentcountry:audit-d2` part_of this<br>`decision:agentcountry:audit-d3` part_of this<br>`decision:agentcountry:audit-d4` part_of this<br>`decision:agentcountry:audit-d5` part_of this<br>`decision:agentcountry:audit-d6` part_of this<br>`decision:agentcountry:audit-d7` part_of this<br>`decision:agentcountry:audit-d8` about this<br>`decision:agentcountry:audit-d8` part_of this<br>`decision:agentcountry:exporthit-off` part_of this<br>`decision:agentcountry:hypothesis-gate` part_of this<br>`decision:agentcountry:keep-switching-below-100` part_of this<br>`decision:agentcountry:migrate-with-history` part_of this<br>`decision:agentcountry:real-network` part_of this<br>`hypothesis:agentcountry:main` part_of this<br>`plan:agentcountry:main` part_of this<br>`plan:agentcountry:smoke` part_of this<br>`project:_template` extends this<br>`result:agentcountry:smoke` part_of this<br>`rq:agentcountry:switching` part_of this<br>`validation:agentcountry:event` part_of this |

### research_question (1)

_A question the lab wants to answer._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `rq:agentcountry:switching` | When does switching suppliers reduce shortages, and when does it pass them on? | open | agentcountry | The project's question: does supplier switching cut total shortage, or move it to places that never bought from the failed supplier? | `projects/agentcountry/README.md`<br>`projects/agentcountry/experiments/main.json` | part_of `project:agentcountry`<br>`hypothesis:agentcountry:main` answers this<br>`plan:agentcountry:main` about this |

### hypothesis (1)

_A written guess, made before the main runs, that a plan tests._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `hypothesis:agentcountry:main` | Main-run hypothesis (NOT WRITTEN YET) | planned | agentcountry | Must be written in experiments/main.json before the main grid will run. It is empty on purpose until Pranav writes it. | `projects/agentcountry/experiments/main.json` | answers `rq:agentcountry:switching`<br>part_of `project:agentcountry`<br>`plan:agentcountry:main` tests this |

### dataset (6)

_Real data from outside (or invented data, clearly marked)._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `dataset:_template:toy-network` | Invented 12-node network (TOY) | toy | _template | Made-up links between nodes A to L. Not real data. | `projects/_template/data/toy_network.csv`<br>`projects/_template/data/toy_network.source.json` | part_of `project:_template`<br>`component:_template:toy-model` uses_data this |
| `dataset:baci` | CEPII BACI (HS17, product 270900 crude oil) | active | agentcountry | Bilateral trade between places in tonnes; release 202601. Some impossible quantities are replaced by a price rule. | `projects/agentcountry/data/raw/baci/BACI_HS17_V202601.zip.source.json`<br>`projects/agentcountry/data/oil/replaced_quantities.csv` | part_of `project:agentcountry`<br>`assumption:agentcountry:flat-months` about this<br>`component:agentcountry:data-builder` uses_data this<br>`component:agentcountry:oil-data` uses_data this<br>`decision:agentcountry:audit-d3` about this<br>`decision:agentcountry:audit-d4` about this |
| `dataset:eia-intl` | U.S. EIA International Energy Data (bulk INTL.zip) | active | agentcountry | Crude oil production including lease condensate, by country. | `projects/agentcountry/data/raw/eia/INTL.zip.source.json` | part_of `project:agentcountry`<br>`component:agentcountry:data-builder` uses_data this<br>`component:agentcountry:oil-data` uses_data this |
| `dataset:jodi-oil` | JODI-Oil World Database (primary, annual CSVs) | active | agentcountry | Monthly reported oil statistics; used for data-quality grades, reported stocks and the validation test. | `projects/agentcountry/data/raw/jodi/2017.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2018.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2019.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2020.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2021.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2022.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2023.csv.source.json`<br>`projects/agentcountry/data/raw/jodi/2024.csv.source.json` | part_of `project:agentcountry`<br>`component:agentcountry:data-builder` uses_data this<br>`component:agentcountry:oil-data` uses_data this<br>`component:agentcountry:validator` uses_data this |
| `dataset:natural-earth` | Natural Earth 1:50m admin-0 map units | active | agentcountry | Map shapes for the page's world map. | `projects/agentcountry/data/raw/natural_earth/ne_50m_admin_0_map_units.geojson.source.json` | part_of `project:agentcountry`<br>`component:agentcountry:geography` uses_data this |
| `dataset:un-hs-correlation` | UN HS2022/HS2017/HS2012 conversion and correlation tables | active | agentcountry | Maps product codes between HS versions. | `projects/agentcountry/data/raw/hs/HS2017toHS2012.xlsx.source.json`<br>`projects/agentcountry/data/raw/hs/HS2022toHS2017.xlsx.source.json` | part_of `project:agentcountry`<br>`component:agentcountry:data-builder` uses_data this |

### assumption (9)

_Something the model takes as true without data._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `assumption:_template:threshold` | Threshold share (TOY) | assumed | _template | Share of neighbours needed to switch on; placeholder values only. | `projects/_template/model/model.js` | part_of `project:_template`<br>`component:_template:toy-model` assumes this |
| `assumption:agentcountry:fixed-demand` | Demand is fixed | assumed | agentcountry | Demand never drops, so total shortage is the lost supply that spare output and stocks do not replace (simulation/README). | `projects/agentcountry/README.md`<br>`projects/agentcountry/simulation/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:model` assumes this |
| `assumption:agentcountry:flat-months` | Every month of a year looks the same | assumed | agentcountry | BACI gives yearly trade, so monthly flows are the yearly average. | `projects/agentcountry/README.md`<br>`projects/agentcountry/simulation/README.md` | about `dataset:baci`<br>part_of `project:agentcountry`<br>`component:agentcountry:model` assumes this |
| `assumption:agentcountry:rationing` | Rationing between home and exports | assumed | agentcountry | How a short seller splits supply between its own use and export orders (homePriority, default 0.5). | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this |
| `assumption:agentcountry:repair-time` | Repair time | assumed | agentcountry | Steps for the disrupted place to return to normal in a straight line (repair, default 4). | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this |
| `assumption:agentcountry:route-limits` | Route limits | assumed | agentcountry | Each route can grow to 3 times its normal flow and no new route can open (ROUTE_GROWTH = 3). | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this |
| `assumption:agentcountry:spare-capacity` | Spare capacity is the same share everywhere | assumed | agentcountry | Each place can produce and export a bit above normal (spare, default 0.03); in reality a few producers hold most of it. | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this<br>`decision:agentcountry:audit-d2` about this |
| `assumption:agentcountry:switching-speed` | Switching speed | assumed | agentcountry | Share of each unfilled order moved to other sellers per step (switching, default 0.4). Not estimated from data. | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this<br>`decision:agentcountry:keep-switching-below-100` about this |
| `assumption:agentcountry:usable-stocks` | Usable stocks | assumed | agentcountry | Days of use held as stock, only used at home and never exported (stockDays, default 0). | `projects/agentcountry/simulation/js/oil-network.js`<br>`projects/agentcountry/README.md` | part_of `project:agentcountry`<br>`component:agentcountry:oil-network` assumes this |

### model_component (11)

_A part of a model's code._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `component:_template:toy-model` | Toy threshold-spread model | toy | _template | A node turns on when at least `threshold` of its neighbours are on. Deterministic. | `projects/_template/model/model.js`<br>`projects/_template/tests/model.test.js` | assumes `assumption:_template:threshold`<br>part_of `project:_template`<br>uses_data `dataset:_template:toy-network`<br>`plan:_template:main` depends_on this<br>`plan:_template:smoke` depends_on this |
| `component:agentcountry:benchmark` | Perfect-coordination benchmark | prototype | agentcountry | Linear program: the smallest possible total shortage under the same physical limits. | `projects/agentcountry/src/oil_benchmark.py` | depends_on `component:agentcountry:experiment-runner`<br>part_of `project:agentcountry` |
| `component:agentcountry:data-builder` | Oil data builder (Python) | prototype | agentcountry | Builds data/oil/ and oil-data.js from BACI, EIA and JODI raw files. | `projects/agentcountry/src/build_oil_network.py` | part_of `project:agentcountry`<br>uses_data `dataset:baci`<br>uses_data `dataset:eia-intl`<br>uses_data `dataset:jodi-oil`<br>uses_data `dataset:un-hs-correlation`<br>`component:agentcountry:oil-data` produced_by this<br>`decision:agentcountry:audit-d5` about this |
| `component:agentcountry:experiment-runner` | Experiment runner (runOne, combinations) | prototype | agentcountry | Expands a plan grid into runs and writes CSV + manifest; the lab runner reuses runOne. | `projects/agentcountry/simulation/tools/experiment.js` | depends_on `component:agentcountry:metrics`<br>depends_on `component:agentcountry:model`<br>depends_on `component:agentcountry:oil-network`<br>part_of `project:agentcountry`<br>`component:agentcountry:benchmark` depends_on this<br>`plan:agentcountry:main` depends_on this<br>`plan:agentcountry:smoke` depends_on this |
| `component:agentcountry:geography` | 40-node geography | prototype | agentcountry | 19 countries on their own plus 21 regions, based on UN M49. | `projects/agentcountry/simulation/js/geography.js`<br>`projects/agentcountry/simulation/GEOGRAPHY.md` | part_of `project:agentcountry`<br>uses_data `dataset:natural-earth`<br>`component:agentcountry:oil-network` depends_on this |
| `component:agentcountry:metrics` | Outcome measures (passedOn etc.) | prototype | agentcountry | Runs each disruption with and without switching; passedOn = extra loss caused by switching. | `projects/agentcountry/simulation/js/metrics.js` | depends_on `component:agentcountry:model`<br>part_of `project:agentcountry`<br>`component:agentcountry:experiment-runner` depends_on this |
| `component:agentcountry:model` | Cascade model (simulate) | prototype | agentcountry | One product, monthly steps: output, supply, rationing, shipping, switching, returning. Deterministic. | `projects/agentcountry/simulation/js/model.js` | assumes `assumption:agentcountry:fixed-demand`<br>assumes `assumption:agentcountry:flat-months`<br>part_of `project:agentcountry`<br>`component:agentcountry:experiment-runner` depends_on this<br>`component:agentcountry:metrics` depends_on this<br>`component:agentcountry:page` depends_on this<br>`decision:agentcountry:audit-d1` about this<br>`decision:agentcountry:audit-d6` about this<br>`decision:agentcountry:exporthit-off` about this |
| `component:agentcountry:oil-data` | Generated oil data file | prototype | agentcountry | 40-node trade and production per year, built by src/build_oil_network.py. | `projects/agentcountry/simulation/js/oil-data.js`<br>`projects/agentcountry/data/oil/manifest.json` | part_of `project:agentcountry`<br>produced_by `component:agentcountry:data-builder`<br>uses_data `dataset:baci`<br>uses_data `dataset:eia-intl`<br>uses_data `dataset:jodi-oil`<br>`component:agentcountry:oil-network` depends_on this |
| `component:agentcountry:oil-network` | Real oil network builder | prototype | agentcountry | Turns oil-data.js into the model's network; holds the assumed SETTINGS and ROUTE_GROWTH. | `projects/agentcountry/simulation/js/oil-network.js` | assumes `assumption:agentcountry:rationing`<br>assumes `assumption:agentcountry:repair-time`<br>assumes `assumption:agentcountry:route-limits`<br>assumes `assumption:agentcountry:spare-capacity`<br>assumes `assumption:agentcountry:switching-speed`<br>assumes `assumption:agentcountry:usable-stocks`<br>depends_on `component:agentcountry:geography`<br>depends_on `component:agentcountry:oil-data`<br>part_of `project:agentcountry`<br>`component:agentcountry:experiment-runner` depends_on this<br>`component:agentcountry:page` depends_on this<br>`decision:agentcountry:real-network` about this |
| `component:agentcountry:page` | Interactive map page | prototype | agentcountry | Double-click page to run disruptions and see who goes short. | `projects/agentcountry/simulation/index.html`<br>`projects/agentcountry/simulation/js/view.js`<br>`projects/agentcountry/simulation/js/app.js` | depends_on `component:agentcountry:model`<br>depends_on `component:agentcountry:oil-network`<br>part_of `project:agentcountry` |
| `component:agentcountry:validator` | Validation harness | prototype | agentcountry | Compares the model with JODI import changes for one chosen event against two simple rules. | `projects/agentcountry/src/validate_event.py` | part_of `project:agentcountry`<br>uses_data `dataset:jodi-oil`<br>`validation:agentcountry:event` depends_on this |

### experiment_plan (4)

_A plan file in a project's plans folder._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `plan:_template:main` | template main plan (gated example) | planned | _template | Example of a plan that refuses to run until a hypothesis is written. | `projects/_template/experiments/main.json` | depends_on `component:_template:toy-model`<br>part_of `project:_template` |
| `plan:_template:smoke` | template smoke plan | active | _template | 6 toy runs to prove the lab runner works on a second project. | `projects/_template/experiments/smoke.json` | depends_on `component:_template:toy-model`<br>part_of `project:_template`<br>`result:_template:smoke` produced_by this |
| `plan:agentcountry:main` | agentcountry main grid (6,400 runs) | planned | agentcountry | 8 years x 10 targets x 4 spare x 4 stocks x 5 switching. Locked until a hypothesis is written. | `projects/agentcountry/experiments/main.json` | about `rq:agentcountry:switching`<br>depends_on `component:agentcountry:experiment-runner`<br>part_of `project:agentcountry`<br>tests `hypothesis:agentcountry:main`<br>`decision:agentcountry:audit-d7` about this<br>`decision:agentcountry:hypothesis-gate` about this |
| `plan:agentcountry:smoke` | agentcountry smoke plan | active | agentcountry | Software check only: 3 runs (2019, Mexico, switching 0/0.4/0.8). Not a result. | `projects/agentcountry/experiments/smoke.json` | depends_on `component:agentcountry:experiment-runner`<br>part_of `project:agentcountry`<br>`result:agentcountry:smoke` produced_by this |

### result (2)

_The output of a finished plan (CSV + manifest)._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `result:_template:smoke` | Result: _template/smoke (6 runs) | not_validated | _template | 6 runs of projects/_template/experiments/smoke.json. Software check only. Proves the lab runner works on the toy model. Not a result. | `projects/_template/experiments/output/smoke.csv`<br>`projects/_template/experiments/output/smoke.manifest.json` | part_of `project:_template`<br>produced_by `plan:_template:smoke` |
| `result:agentcountry:smoke` | Result: agentcountry/smoke (3 runs) | not_validated | agentcountry | 3 runs of projects/agentcountry/experiments/smoke.json. Software check only. Three runs to prove the runner works. Not a result. | `projects/agentcountry/experiments/output/smoke.csv`<br>`projects/agentcountry/experiments/output/smoke.manifest.json` | part_of `project:agentcountry`<br>produced_by `plan:agentcountry:smoke` |

### validation_event (2)

_A test of a model against one real event._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `validation:_template:event` | Template validation (empty example) | planned | _template | Shows the shape of a validation test; a toy has nothing real to test against. | `projects/_template/validation/README.md`<br>`projects/_template/validation/event.json` | part_of `project:_template`<br>`project:_template` validated_by this |
| `validation:agentcountry:event` | Test against one real production loss (event NOT chosen yet) | planned | agentcountry | Does the model beat 'nothing changes' and 'proportional loss' at predicting which places' imports fell? Event must be chosen and committed first. | `projects/agentcountry/validation/README.md`<br>`projects/agentcountry/validation/event.json` | depends_on `component:agentcountry:validator`<br>part_of `project:agentcountry`<br>`project:agentcountry` validated_by this |

### person (1)

_A human on the team._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `person:pranav` | Pranav | active |  | Runs Atreya Labs (part of Atreya Group); lead of agentcountry and the template. | `README.md`<br>`projects/agentcountry/lab.json` | `decision:agentcountry:migrate-with-history` decided_by this<br>`decision:lab:shared-graph` decided_by this<br>`decision:lab:shared-runner` decided_by this<br>`project:_template` led_by this<br>`project:agentcountry` led_by this |

### agent (2)

_An AI tool or agent that works on the lab._

| id | Title | Status | Project | Summary | Files | Links |
|---|---|---|---|---|---|---|
| `agent:claude-code` | Claude Code (Claude Opus 5.5) | active |  | AI coding agent; wrote most agentcountry code and this lab scaffold. Every session is logged. | `projects/agentcountry/docs/ai-use-log.md`<br>`AGENTS.md` | `decision:agentcountry:audit-d1` produced_by this<br>`decision:agentcountry:audit-d2` produced_by this<br>`decision:agentcountry:audit-d3` produced_by this<br>`decision:agentcountry:audit-d4` produced_by this<br>`decision:agentcountry:audit-d5` produced_by this<br>`decision:agentcountry:audit-d6` produced_by this<br>`decision:agentcountry:audit-d7` produced_by this<br>`decision:agentcountry:audit-d8` produced_by this<br>`project:_template` produced_by this<br>`project:agentcountry` produced_by this |
| `agent:github-copilot` | GitHub Copilot | retired |  | Wrote agentcountry's BACI crude-oil scripts and the PHASE3 documents (2026-12-17). | `projects/agentcountry/docs/ai-use-log.md` | `project:agentcountry` produced_by this |

### decision (15)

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
| `decision:agentcountry:migrate-with-history` | Move agentcountry into atreya-labs with its full Git history | accepted | agentcountry | For now projects/agentcountry is a snapshot; once current agentcountry work is pushed, scripts/import-agentcountry.sh brings in the real repo via git subtree. | `MIGRATION.md`<br>`scripts/import-agentcountry.sh` | decided_by `person:pranav`<br>part_of `project:agentcountry` |
| `decision:agentcountry:real-network` | Use the real 2017-2024 oil network (version 3) | accepted | agentcountry | The page and experiments now use BACI/EIA crude-oil data; the synthetic network stays as an option. | `projects/agentcountry/simulation/README.md` | about `component:agentcountry:oil-network`<br>part_of `project:agentcountry` |
| `decision:lab:shared-graph` | One shared graph for all of Atreya Labs | accepted |  | lab/graph/graph.json is the shared context for every project and agent; GRAPH.md is generated from it. | `LAB_RULES.md`<br>`lab/graph/SCHEMA.md` | decided_by `person:pranav` |
| `decision:lab:shared-runner` | One shared runner for all projects | accepted |  | lab/run.js runs plans from every project across all CPU cores with the same gate, CSV and manifest rules. | `lab/run.js`<br>`LAB_RULES.md` | decided_by `person:pranav` |
