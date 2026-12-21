// Generated from graph.json by `node lab/graph/graph.js render`. Do not edit.
window.LAB_GRAPH = {
 "generated": "2026-12-21T12:03:22.609Z",
 "types": {
  "project": "A research project: one folder in projects/",
  "research_question": "A question the lab wants to answer",
  "hypothesis": "A written guess, made before the main runs, that a plan tests",
  "dataset": "Real data from outside (or invented data, clearly marked)",
  "assumption": "Something the model takes as true without data",
  "model_component": "A part of a model's code",
  "experiment_plan": "A plan file in a project's plans folder",
  "result": "The output of a finished plan (CSV + manifest)",
  "validation_event": "A test of a model against one real event",
  "person": "A human on the team",
  "agent": "An AI tool or agent that works on the lab",
  "decision": "A choice that was made, and why"
 },
 "edgeTypes": {
  "part_of": "belongs to (usually a project)",
  "uses_data": "uses this dataset",
  "assumes": "relies on this assumption",
  "tests": "checks this hypothesis or claim",
  "answers": "is (or proposes) an answer to this question",
  "depends_on": "needs this to work",
  "produced_by": "was made by this plan, component or agent",
  "validated_by": "is checked by this validation event",
  "contradicts": "disagrees with",
  "extends": "builds on",
  "led_by": "is run by this person or agent",
  "decided_by": "was decided by this person or agent",
  "about": "is about"
 },
 "colors": {
  "project": "#1f2937",
  "research_question": "#b45309",
  "hypothesis": "#d97706",
  "dataset": "#2563eb",
  "assumption": "#dc2626",
  "model_component": "#059669",
  "experiment_plan": "#7c3aed",
  "result": "#0891b2",
  "validation_event": "#db2777",
  "person": "#4b5563",
  "agent": "#6b7280",
  "decision": "#65a30d"
 },
 "nodes": [
  {
   "last_updated": "2026-12-19",
   "id": "project:_template",
   "type": "project",
   "title": "Template project (TOY)",
   "summary": "Copy this folder to start a project. Toy spread model on an invented 12-node network. Not research.",
   "status": "toy",
   "project": "_template",
   "lead": "Pranav",
   "paths": [
    "projects/_template/README.md",
    "projects/_template/lab.json"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "project:agentcountry",
   "type": "project",
   "title": "agentcountry: crude-oil cascade simulator",
   "summary": "How a loss of crude-oil production in one place leaves other places short as buyers compete for what is left.",
   "status": "prototype",
   "project": "agentcountry",
   "lead": "Pranav",
   "source": "https://github.com/pranav-atreya10/agentcountry",
   "paths": [
    "projects/agentcountry/README.md",
    "projects/agentcountry/lab.json",
    "MIGRATION.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "rq:agentcountry:switching",
   "type": "research_question",
   "title": "When does switching suppliers reduce shortages, and when does it pass them on?",
   "summary": "The project's question: does supplier switching cut total shortage, or move it to places that never bought from the failed supplier?",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/README.md",
    "projects/agentcountry/experiments/main.json"
   ]
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/06-double-squeeze/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:choke-q1",
   "type": "research_question",
   "title": "The Double Squeeze: When two chokepoints jam at once, do shortages add up or explode?",
   "summary": "Do overlapping chokepoint closures compound into superlinear commodity shortages once importers switch suppliers?",
   "question": "When two chokepoints jam at once, do shortages add up or explode?",
   "area": "chokepoints",
   "rank": 6,
   "tier": "top",
   "architecture_fit": "new layer",
   "feasibility": "Medium",
   "novelty": "High",
   "validation_event": "2026 Hormuz closure overlapping impaired Red Sea",
   "changes_needed": "Tag each trade edge with the chokepoints its sea route crosses; closures cut tagged edges; ensure switching/routeGrowth respect closed routes; warm-up exposure-index test",
   "datasets": [
    "BACI (HS6)",
    "IMF PortWatch",
    "Verschuur et al. Zenodo routing data",
    "searoute (unverified)"
   ],
   "source_id": "rq-choke-q1",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/06-double-squeeze"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/10-fertilizer-ripple/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:choke-q2",
   "type": "research_question",
   "title": "The Fertilizer Ripple: Who goes hungry when the Gulf's fertilizer stops, even if they never bought from the Gulf?",
   "summary": "Rank countries exposed indirectly to Gulf fertilizer/sulphur via their food suppliers, with a lagged fertilizer-to-yield link",
   "question": "Who goes hungry when the Gulf's fertilizer stops, even if they never bought from the Gulf?",
   "area": "food / chokepoints",
   "rank": 10,
   "tier": "top",
   "architecture_fit": "new layer",
   "feasibility": "Medium",
   "novelty": "High",
   "validation_event": "2022 Russia/Belarus potash shock; Hormuz 2026 fertilizer collapse",
   "changes_needed": "Run fertilizer and crop networks and link them with a lagged fixed input coefficient that cuts crop output after a fertilizer shortfall",
   "datasets": [
    "BACI (HS 3102-3105, 2510, crops)",
    "FAOSTAT",
    "USDA PSD"
   ],
   "source_id": "rq-choke-q2",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/10-fertilizer-ripple"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/exposure-scorecard/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:choke-q3",
   "type": "research_question",
   "title": "The Exposure Scorecard",
   "summary": "Which simple index predicts real chokepoint damage?",
   "question": "Which simple index predicts real chokepoint damage?",
   "area": "chokepoints",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "new layer",
   "feasibility": "Easy-Medium",
   "novelty": "Medium",
   "validation_event": "Ever Given 2021, Red Sea 2024, Hormuz 2026",
   "changes_needed": "Chokepoint edge tags (shared with The Double Squeeze)",
   "datasets": [
    "BACI",
    "IMF PortWatch"
   ],
   "source_id": "rq-choke-q3",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/exposure-scorecard"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/03-clock-runs-out/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:choke-q4",
   "type": "research_question",
   "title": "The Clock Runs Out: How long can a chokepoint stay shut before stocks stop saving you?",
   "summary": "Find country-level closure-duration thresholds where stock buffers plus switching stop preventing shortage, incl. known vs unknown reopening",
   "question": "How long can a chokepoint stay shut before stocks stop saving you?",
   "area": "chokepoints",
   "rank": 3,
   "tier": "top",
   "architecture_fit": "as-is",
   "feasibility": "Easy-Medium",
   "novelty": "Medium-High",
   "validation_event": "2026 Strait of Hormuz closure (ongoing)",
   "changes_needed": "Plan-file sweep over closure length and reopening pattern; optional flag for unknown end date",
   "datasets": [
    "BACI (HS 2709)",
    "JODI-Oil",
    "IMF PortWatch"
   ],
   "source_id": "rq-choke-q4",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/03-clock-runs-out"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/narrow-canal/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:choke-q5",
   "type": "research_question",
   "title": "The Narrow Canal",
   "summary": "How do throughput caps (Panama drought) differ from full closures in who loses?",
   "question": "How do throughput caps (Panama drought) differ from full closures in who loses?",
   "area": "chokepoints",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "new layer",
   "feasibility": "Easy-Medium",
   "novelty": "Medium-High",
   "validation_event": "Panama 2023-24",
   "changes_needed": "Chokepoint tags plus edge capacities and priority rule",
   "datasets": [
    "BACI",
    "IMF PortWatch"
   ],
   "source_id": "rq-choke-q5",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/narrow-canal"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/01-stockpile-shuffle/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:energy-c1",
   "type": "research_question",
   "title": "The Stockpile Shuffle: Does a coordinated oil stock release cut shortages, or just move them?",
   "summary": "Did the March 2026 IEA 400 mb release during the Hormuz closure reduce global shortage or shift it onto non-IEA importers?",
   "question": "Does a coordinated oil stock release cut shortages, or just move them?",
   "area": "energy",
   "rank": 1,
   "tier": "top",
   "architecture_fit": "small change",
   "feasibility": "Easy-Medium",
   "novelty": "High",
   "validation_event": "2026 Strait of Hormuz closure + IEA 400 mb release (Mar 2026)",
   "changes_needed": "Add a stock-release rule for IEA-member stock holders (pro-rata / highest-bidder / targeted variants) and a Hormuz plan file; split metrics by IEA vs non-IEA importers",
   "datasets": [
    "BACI (HS 2709)",
    "JODI-Oil",
    "EIA international data",
    "IEA stock data",
    "Hormuz Tracker (AIS)"
   ],
   "source_id": "rq-energy-c1",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/01-stockpile-shuffle"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/05-gas-grab/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:energy-c2",
   "type": "research_question",
   "title": "The Gas Grab: When a rich buyer outbids everyone for LNG, who goes dark?",
   "summary": "When does a flexible high-bidding LNG buyer push shortage onto spot-dependent poor importers, and how much do term contracts protect?",
   "question": "When a rich buyer outbids everyone for LNG, who goes dark?",
   "area": "energy",
   "rank": 5,
   "tier": "top",
   "architecture_fit": "small change",
   "feasibility": "Medium",
   "novelty": "Medium-High",
   "validation_event": "2022 LNG crunch: Europe vs Pakistan/Bangladesh/India",
   "changes_needed": "New commodity HS 271111; add a per-importer term-contract share that cannot be switched; model Europe as a demand jump",
   "datasets": [
    "BACI (HS 271111)",
    "JODI-Gas",
    "GIIGNL annual report",
    "IEA gas-crisis report"
   ],
   "source_id": "rq-energy-c2",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/05-gas-grab"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/08-nowhere-to-switch-test/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:energy-c3",
   "type": "research_question",
   "title": "The Nowhere-to-Switch Test: What happens when one country makes almost all of something?",
   "summary": "How far do inventories, capacity growth and rerouting offset a dominant supplier's controls when alternatives cannot scale (gallium)?",
   "question": "What happens when one country makes almost all of something?",
   "area": "critical minerals",
   "rank": 8,
   "tier": "top",
   "architecture_fit": "small change",
   "feasibility": "Medium",
   "novelty": "High",
   "validation_event": "China gallium controls 2023-26 (exports -94% in 2025, price split)",
   "changes_needed": "New commodity code; cap how fast non-Chinese exporters can grow (tune routeGrowth); feedstock two-layer link is a later extension",
   "datasets": [
    "BACI (HS 8112.92, verify)",
    "UN Comtrade",
    "China customs",
    "USGS Mineral Commodity Summaries"
   ],
   "source_id": "rq-energy-c3",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/08-nowhere-to-switch-test"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/panic-pantry/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:energy-c6",
   "type": "research_question",
   "title": "The Panic Pantry",
   "summary": "Does one bloc's stockpiling worsen others' shortages?",
   "question": "Does one bloc's stockpiling worsen others' shortages?",
   "area": "critical minerals",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "small change",
   "feasibility": "Medium",
   "novelty": "High",
   "validation_event": "2025 critical-mineral panic buying",
   "changes_needed": "Precautionary-buying rule for stock holders",
   "datasets": [
    "BACI",
    "USGS MCS"
   ],
   "source_id": "rq-energy-c6",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/panic-pantry"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/refinery-bottleneck/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:energy-c7",
   "type": "research_question",
   "title": "The Refinery Bottleneck",
   "summary": "Do refining-layer controls cascade differently from mine shocks?",
   "question": "Do refining-layer controls cascade differently from mine shocks?",
   "area": "critical minerals",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "new layer",
   "feasibility": "Medium-Hard",
   "novelty": "Medium-High",
   "validation_event": "Graphite / rare earths 2023-25",
   "changes_needed": "Multi-stage ore-refined-product network",
   "datasets": [
    "BACI",
    "USGS MCS"
   ],
   "source_id": "rq-energy-c7",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/refinery-bottleneck"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/payment-detour/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:fin-q1",
   "type": "research_question",
   "title": "The Payment Detour",
   "summary": "When banks are cut off, is trade rerouted via other rails or passed on as shortage?",
   "question": "When banks are cut off, is trade rerouted via other rails or passed on as shortage?",
   "area": "finance",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "new layer",
   "feasibility": "Medium",
   "novelty": "High",
   "validation_event": "Russia 2022 SWIFT rounds; Hormuz 2026 CIPS spike",
   "changes_needed": "Assumption-driven payment-feasibility layer on trade edges",
   "datasets": [
    "BACI",
    "published calibration targets (Matvos-Neiman, Jiao-Wei)"
   ],
   "source_id": "rq-fin-q1",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/payment-detour"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/04-ban-domino/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:food-a",
   "type": "research_question",
   "title": "The Ban Domino: When does one country's export ban set off a chain of bans?",
   "summary": "Make export bans endogenous (stock threshold or peer-ban rule) and find the tipping point between contained bans and cascades",
   "question": "When does one country's export ban set off a chain of bans?",
   "area": "food",
   "rank": 4,
   "tier": "top",
   "architecture_fit": "small change",
   "feasibility": "Medium",
   "novelty": "High",
   "validation_event": "2007-08 rice, 2010-11 wheat, 2022 food bans; India 2023 rice as contained case",
   "changes_needed": "Add one exporter decision rule that triggers a ban shock when stocks fall below theta or k peers have banned; sweep theta and k in plan files",
   "datasets": [
    "BACI (HS 1001, 1005, 1006)",
    "USDA PSD",
    "IFPRI Food & Fertilizer Export Restrictions Tracker"
   ],
   "source_id": "rq-food-a",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/04-ban-domino"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/02-rice-ban-replay/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:food-bc",
   "type": "research_question",
   "title": "The Rice Ban Replay: When India stopped selling rice, which shortage-sharing rule matches what happened?",
   "summary": "Score pro-rata, reserves-first, poorest-cut-first and partner-loyalty allocation rules against observed 2023-24 rice flows after India's July 2023 ban",
   "question": "When India stopped selling rice, which shortage-sharing rule matches what happened?",
   "area": "food",
   "rank": 2,
   "tier": "top",
   "architecture_fit": "small change",
   "feasibility": "Easy-Medium",
   "novelty": "Medium-High",
   "validation_event": "India non-basmati rice export ban, July 2023",
   "changes_needed": "New commodity HS 1006; make allocation rule swappable; add a validation script scoring simulated vs observed bilateral changes",
   "datasets": [
    "BACI (HS 1006)",
    "UN Comtrade",
    "USDA PSD"
   ],
   "source_id": "rq-food-bc",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/02-rice-ban-replay"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/oil-swap/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:food-e",
   "type": "research_question",
   "title": "The Oil Swap",
   "summary": "Does switching products (sunflower to palm oil) relieve or spread shortage?",
   "question": "Does switching products (sunflower to palm oil) relieve or spread shortage?",
   "area": "food",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "new layer",
   "feasibility": "Medium",
   "novelty": "Medium",
   "validation_event": "2022 sunflower oil loss + Indonesia palm ban",
   "changes_needed": "Cross-product substitution matrix",
   "datasets": [
    "BACI (HS 1507, 1511, 1512, 1514)"
   ],
   "source_id": "rq-food-e",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/oil-swap"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/grain-corridor-counterfactual/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:food-f",
   "type": "research_question",
   "title": "The Grain Corridor Counterfactual",
   "summary": "What did the Black Sea Grain Initiative prevent, and for whom?",
   "question": "What did the Black Sea Grain Initiative prevent, and for whom?",
   "area": "food",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "as-is",
   "feasibility": "Medium",
   "novelty": "Medium",
   "validation_event": "BSGI Jul 2022-Jul 2023",
   "changes_needed": "Corridor vs no-corridor plan files",
   "datasets": [
    "BACI",
    "FAOSTAT"
   ],
   "source_id": "rq-food-f",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/grain-corridor-counterfactual"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/robot-diplomat-test/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:methods-1",
   "type": "research_question",
   "title": "The Robot Diplomat Test",
   "summary": "Do LLM country agents beat simple rules at reproducing real export bans?",
   "question": "Do LLM country agents beat simple rules at reproducing real export bans?",
   "area": "methods",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "small change",
   "feasibility": "Medium",
   "novelty": "High",
   "validation_event": "IFPRI tracker 2008 and 2022",
   "changes_needed": "Pluggable decision policy (fixed / estimated / LLM) in the Ban Domino rule slot",
   "datasets": [
    "IFPRI tracker",
    "BACI"
   ],
   "source_id": "rq-methods-1",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/robot-diplomat-test"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/price-cap-puzzle/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:sanc-q1",
   "type": "research_question",
   "title": "The Price Cap Puzzle",
   "summary": "Does an oil price cap cut the target's revenue or shift profit to buyers and shippers?",
   "question": "Does an oil price cap cut the target's revenue or shift profit to buyers and shippers?",
   "area": "sanctions",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "new layer",
   "feasibility": "Medium",
   "novelty": "Medium-High",
   "validation_event": "Urals discount 2023; KSE trackers",
   "changes_needed": "Price and shipping-cost wedge plus shadow-fleet capacity",
   "datasets": [
    "BACI (HS 2709)",
    "KSE Russian Oil / Shadow Fleet Trackers"
   ],
   "source_id": "rq-sanc-q1",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/price-cap-puzzle"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/09-fake-leak-detector/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:sanc-q3",
   "type": "research_question",
   "title": "The Fake Leak Detector: Can trade-data detectives really spot sanctions dodging?",
   "summary": "Use the simulator to plant known rerouting through connector countries, add CIF/FOB and timing noise, and measure detection power and false-alarm rates of mirror-trade methods",
   "question": "Can trade-data detectives really spot sanctions dodging?",
   "area": "sanctions",
   "rank": 9,
   "tier": "top",
   "architecture_fit": "small change",
   "feasibility": "Easy-Medium",
   "novelty": "High",
   "validation_event": "Russia 2022 connector-country trade; gallium 2023-26",
   "changes_needed": "Add a leak rule routing a known share of banned flows via connector nodes; add a noisy mirror-data output generator",
   "datasets": [
    "BACI (HS6)",
    "UN Comtrade monthly",
    "China customs"
   ],
   "source_id": "rq-sanc-q3",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/09-fake-leak-detector"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/also-considered/bystander-tipping-point/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:sanc-q5",
   "type": "research_question",
   "title": "The Bystander Tipping Point",
   "summary": "When do sanctions start hurting third countries?",
   "question": "When do sanctions start hurting third countries?",
   "area": "sanctions",
   "rank": null,
   "tier": "also-considered",
   "architecture_fit": "small change",
   "feasibility": "Medium",
   "novelty": "Medium-High",
   "validation_event": "Global Sanctions Database episodes",
   "changes_needed": "Multi-target sanction shocks swept by count",
   "datasets": [
    "Global Sanctions Database",
    "BACI"
   ],
   "source_id": "rq-sanc-q5",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/also-considered/bystander-tipping-point"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions/07-bloc-split/README.md",
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "rq:sanc-q8",
   "type": "research_question",
   "title": "The Bloc Split: Does splitting the world into trade camps make an oil shock better or worse?",
   "summary": "Compare shortage propagation for identical oil outages under one-world vs two-bloc networks, incl. connector countries",
   "question": "Does splitting the world into trade camps make an oil shock better or worse?",
   "area": "sanctions",
   "rank": 7,
   "tier": "top",
   "architecture_fit": "small change",
   "feasibility": "Easy-Medium",
   "novelty": "Medium-High",
   "validation_event": "Russia 2022 oil reallocation (partial)",
   "changes_needed": "Add a bloc list that drops or caps cross-bloc routes when the network is built (no such setting exists yet).",
   "datasets": [
    "BACI (HS 2709)"
   ],
   "source_id": "rq-sanc-q8",
   "source": "research/questions.json",
   "last_updated": "2026-12-19",
   "folder": "research/questions/07-bloc-split"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/01-stockpile-shuffle/main.json",
    "research/questions/01-stockpile-shuffle/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:01-stockpile-main",
   "type": "hypothesis",
   "title": "Stockpile shuffle: an IEA stock release cuts shortage in a Hormuz closure, not mostly moves it",
   "summary": "Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. Tested 2026-12-20: SUPPORTED by the pre-registered rules (total cut in 54/54 groups, non-IEA not worse in 54/54, cut >= 25% of released in 50/54; median efficiency 0.40). Exception: needFirst 2018 12-month closures, IEA holders worse off. Claim about the unvalidated model, not real countries.",
   "project": "agentcountry",
   "verdict": "supported",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/02-rice-ban-replay/main.json",
    "research/questions/02-rice-ban-replay/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:02-rice-main",
   "type": "hypothesis",
   "title": "Rice ban replay: rules line up with observed import changes but add little over exposure; history best",
   "summary": "AI-drafted, approved by Pranav. NOT SUPPORTED: rho > 0 in 2 of 24 runs; even the exposure baseline has rho -0.06.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/03-clock-runs-out/main.json",
    "research/questions/03-clock-runs-out/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:03-clock-main",
   "type": "hypothesis",
   "title": "03 clock: stocks buy at least their face value (node-shock version)",
   "summary": "AI-drafted, approved for an overnight run: with S days of stocks a Middle East output loss can last at least S/30 months before others short >5% of lost output; half-loss clock >= full-loss clock. Tested 2026-12-20: supported by the fixed rules (34/36, 30/30) in the unvalidated model only.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/03-clock-runs-out/main_strait.json",
    "research/questions/03-clock-runs-out/RESULTS_STRAIT.md"
   ],
   "id": "hypothesis:agentcountry:03-clock-strait",
   "type": "hypothesis",
   "title": "03 clock: stocks buy at least their face value (strait version)",
   "summary": "AI-drafted, approved for an overnight run: with S days of stocks a Hormuz closure (half or full) can last at least S/30 months before shortage outside the Gulf passes 5% of blocked Hormuz flow; no stocks gives clock 0; half-closure clock >= full; strait clock <= node-shock clock. Tested 2026-12-20: MIXED by the fixed rules (Test A 36/36, Test B 30/30, clock(0)=0 only 6/12 because a half closure blocks nothing with routeGrowth 3; Test C mixed 32/48) in the unvalidated model only, with assumed route tags.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/04-ban-domino/main.json",
    "research/questions/04-ban-domino/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:04-ban-domino-main",
   "type": "hypothesis",
   "title": "Ban domino: a tipping point in theta, rice with stocks contained, stocks damp chains",
   "summary": "AI-drafted, approved by Pranav. MIXED: rice tips between theta 0.02 and 0.05; wheat never cascades; stocks never add bans but do not contain the rice chain at 0.02.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/05-gas-grab/main.json",
    "research/questions/05-gas-grab/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:05-gas-grab-main",
   "type": "hypothesis",
   "title": "Gas grab: a priority buyer hurts South Asia, term contracts protect a lot, 2022 direction reproduced",
   "summary": "AI-drafted, approved by Pranav. NOT SUPPORTED: priority hurts South Asia (4/4) and the 2022 direction holds, but 80% term contracts cut South Asia shortage by only 4-51% (H2 fails in 7 of 8 series).",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/06-double-squeeze/main.json",
    "research/questions/06-double-squeeze/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:06-double-main",
   "type": "hypothesis",
   "title": "Double squeeze: Hormuz + Bab-el-Mandeb closed together cause more than the sum",
   "summary": "Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. Tested 2026-12-20: NOT SUPPORTED (3 of 36 counted groups more than additive, median ratio 0.98; 36 half-closure groups too small to count). Claim about the unvalidated model, not real countries.",
   "project": "agentcountry",
   "verdict": "not supported",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/07-bloc-split/main.json",
    "research/questions/07-bloc-split/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:07-bloc-main",
   "type": "hypothesis",
   "title": "Bloc cap: no effect for a Russia shock, shifts shortage to the West otherwise",
   "summary": "Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run. Tested 2026-12-20: NOT SUPPORTED (A 18/24, B1 56/72, B2 24/72). Claim about the unvalidated model, not real countries.",
   "project": "agentcountry",
   "last_updated": "2026-12-20",
   "verdict": "not supported"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/08-nowhere-to-switch-test/main.json",
    "research/questions/08-nowhere-to-switch-test/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:08-nowhere-main",
   "type": "hypothesis",
   "title": "Nowhere to switch (HS 811292 bundle, NOT gallium): most of a Chinese cut passes on; room to grow and stocks help",
   "summary": "AI-drafted, approved by Pranav. MIXED: passShare 0.57-0.72 at growth 1.2; stocks cut shortage 58-99%; room to grow barely helps and once makes it worse.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/10-fertilizer-ripple/main.json",
    "research/questions/10-fertilizer-ripple/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:10-fertilizer-main",
   "type": "hypothesis",
   "title": "Fertilizer ripple (urea part): shortage reaches non-Gulf buyers; food exposure is a different list; longer closure reaches more",
   "summary": "AI-drafted, approved by Pranav. MIXED: 15-16 low-Gulf-share places short under proRata (3-4 under history); food-exposure rank correlation 0.19-0.57 (fails in 2 of 8). Crop link not built.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/also-considered/exposure-scorecard/main.json",
    "research/questions/also-considered/exposure-scorecard/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:exposure-use-index",
   "type": "hypothesis",
   "title": "Exposure scorecard: use exposure ranks simulated chokepoint damage (rho>=0.5), beats import exposure, works best for short closures",
   "summary": "AI-drafted, approved for an overnight run. Tested 2026-12-20: mixed by the fixed rules (H1 86/96 but Malacca only 6/12; H2 76/96, just under 80%; H3 44/48) in the unvalidated model only; damage is simulated shortage, ports behind the tags are assumed.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "hypothesis:agentcountry:main",
   "type": "hypothesis",
   "title": "Main-run hypothesis (NOT WRITTEN YET)",
   "summary": "Must be written in experiments/main.json before the main grid will run. It is empty on purpose until Pranav writes it.",
   "status": "planned",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/experiments/main.json"
   ]
  },
  {
   "status": "done",
   "paths": [
    "projects/agentcountry/experiments/main_v4.json",
    "projects/agentcountry/results/agentcountry-v4/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:main-v4",
   "type": "hypothesis",
   "title": "main_v4: switching passes on more per lost barrel in large disruptions",
   "summary": "AI-drafted (Claude), approved by Pranav for an overnight run: easier switching passes on more shortage per barrel of lost output at a 50% loss than at a 10% loss. Tested 2026-12-20: supported by the fixed rules, only just (136/162 = 84.0% positive; USA 28/54, one short of mixed); MEAST 54/54; side test 15 sign changes in 104, 5 full flips. Unvalidated prototype, claim about the model only.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/also-considered/narrow-canal/main.json",
    "research/questions/also-considered/narrow-canal/RESULTS.md"
   ],
   "id": "hypothesis:agentcountry:narrow-canal-cap",
   "type": "hypothesis",
   "title": "Narrow canal: a cap causes less shortage than a full closure of equal blocked flow, users keep more of it; history/needFirst shift it to/away from users",
   "summary": "AI-drafted, approved for an overnight run. Tested 2026-12-20: not supported by the fixed rules (H1 162/162 and H3 36/36, 50/50 held, but H2 only 42/162; for Malacca a cap pushes more shortage onto bystanders) in the unvalidated model only.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "dataset:_template:toy-network",
   "type": "dataset",
   "title": "Invented 12-node network (TOY)",
   "summary": "Made-up links between nodes A to L. Not real data.",
   "status": "toy",
   "project": "_template",
   "source_url": "none (invented)",
   "licence": "Made up for Atreya Labs",
   "years": "none",
   "paths": [
    "projects/_template/data/toy_network.csv",
    "projects/_template/data/toy_network.source.json"
   ]
  },
  {
   "last_updated": "2026-12-20",
   "id": "dataset:baci",
   "type": "dataset",
   "title": "CEPII BACI trade database (HS17; crude 270900, and since change 3 rice, wheat, LNG, urea, potash, HS 811292)",
   "summary": "Bilateral trade in tonnes; release 202601. Pranav filtered the official zip to 13 product codes (data/raw/baci/BACI_HS17_filtered.csv.gz, committed); its crude rows rebuild the committed crude network exactly (all 8 years). Some impossible quantities are replaced by a price rule.",
   "status": "active",
   "project": "agentcountry",
   "source_url": "https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS17_V202601.zip",
   "licence": "Etalab Open Licence 2.0",
   "years": "2017-2024",
   "paths": [
    "projects/agentcountry/data/raw/baci/BACI_HS17_V202601.zip.source.json",
    "projects/agentcountry/data/raw/baci/BACI_HS17_filtered.csv.gz.source.json",
    "projects/agentcountry/data/raw/baci/BACI_HS17_filtered.csv.gz.verification.json",
    "projects/agentcountry/data/oil/replaced_quantities.csv"
   ]
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:china-customs",
   "type": "dataset",
   "title": "China customs statistics",
   "summary": "China's own monthly export data, e.g. for gallium.",
   "source_url": "not checked yet (see research/open-questions.md)",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "last_updated": "2026-12-19",
   "id": "dataset:eia-intl",
   "type": "dataset",
   "title": "U.S. EIA International Energy Data (bulk INTL.zip)",
   "summary": "Crude oil production including lease condensate, by country.",
   "status": "active",
   "project": "agentcountry",
   "source_url": "https://api.eia.gov/bulk/INTL.zip",
   "licence": "U.S. government data (EIA says its data is public domain; licence not recorded in agentcountry, check before citing)",
   "years": "2017-2024",
   "paths": [
    "projects/agentcountry/data/raw/eia/INTL.zip.source.json"
   ]
  },
  {
   "status": "active",
   "paths": [
    "projects/agentcountry/data/raw/faostat/Production_Crops_Livestock_E_All_Data.zip.source.json",
    "projects/agentcountry/data/products/faostat_extract.csv"
   ],
   "id": "dataset:faostat",
   "type": "dataset",
   "title": "FAOSTAT Crops and livestock products (QCL)",
   "summary": "Rice (paddy) and wheat production by country (element 5510). Bulk wide file uploaded by Pranav 2026-12-20; raw zip (25.1 MB) not committed, a 2015-2024 rice and wheat extract is.",
   "source_url": "https://www.fao.org/faostat/en/#data/QCL",
   "licence": "CC BY 4.0 (FAO Statistical Database Terms of Use, Annex 1; checked 2026-12-20)",
   "years": "1961-2024 (used 2017-2024)",
   "last_updated": "2026-12-20",
   "project": "agentcountry"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:giignl-report",
   "type": "dataset",
   "title": "GIIGNL annual LNG report",
   "summary": "Yearly LNG trade flows between countries.",
   "source_url": "not checked yet (see research/open-questions.md)",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:global-sanctions-db",
   "type": "dataset",
   "title": "Global Sanctions Database",
   "summary": "List of sanctions episodes between countries over time.",
   "source_url": "not checked yet (see research/open-questions.md)",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:hormuz-tracker",
   "type": "dataset",
   "title": "WTO Hormuz Tracker (AIS-based)",
   "summary": "Ship-tracking estimates of cargo through the Strait of Hormuz in 2026.",
   "source_url": "https://datalab.wto.org/sites/default/files/2026-06/Hormuz%20Tracker%20insights_15%20June%202026%20%281%29.pdf",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:iea-gas-crisis-report",
   "type": "dataset",
   "title": "IEA report: gas market lessons from 2022-2023",
   "summary": "Analysis of the 2022 LNG crunch in the two largest LNG import regions.",
   "source_url": "https://www.iea.org/reports/gas-market-lessons-from-the-2022-2023-energy-crisis/impact-analysis-of-the-two-largest-lng-import-regions",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:iea-stocks",
   "type": "dataset",
   "title": "IEA oil stock data",
   "summary": "Emergency and commercial oil stocks of IEA members; the release of March 2026.",
   "source_url": "https://www.iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict/",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:ifpri-export-restrictions",
   "type": "dataset",
   "title": "IFPRI Food & Fertilizer Export Restrictions Tracker",
   "summary": "Which countries restricted which food and fertilizer exports, and when.",
   "source_url": "not checked yet (see research/open-questions.md)",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:imf-portwatch",
   "type": "dataset",
   "title": "IMF PortWatch",
   "summary": "AIS-based port calls and chokepoint transits.",
   "source_url": "https://www.imf.org/en/news/articles/2023/11/13/pr23390-imf-university-oxford-launch-portwatch-platform-monitor-simulate-trade-disruptions",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "active",
   "paths": [
    "projects/agentcountry/data/raw/jodi_gas/GAS_world_NewFormat.zip.source.json",
    "projects/agentcountry/data/products/jodi_gas_lng_extract.csv"
   ],
   "id": "dataset:jodi-gas",
   "type": "dataset",
   "title": "JODI-Gas World Database",
   "summary": "Monthly natural gas balances; agentcountry uses LNG exports and imports (m3 and kt). Uploaded by Pranav 2026-12-20; raw file NOT committed (no redistribution terms stated), only a yearly LNG extract.",
   "source_url": "https://www.jodidata.org/gas/",
   "licence": "No licence named: freely available, cite IEF JODI (JODI-Gas user guide, checked 2026-12-20); redistribution terms not stated",
   "years": "2009-2026 (used 2017-2024)",
   "last_updated": "2026-12-20",
   "project": "agentcountry"
  },
  {
   "last_updated": "2026-12-19",
   "id": "dataset:jodi-oil",
   "type": "dataset",
   "title": "JODI-Oil World Database (primary, annual CSVs)",
   "summary": "Monthly reported oil statistics; used for data-quality grades, reported stocks and the validation test.",
   "status": "active",
   "project": "agentcountry",
   "source_url": "https://www.jodidata.org/_resources/files/downloads/oil-data/annual-csv/primary/",
   "licence": "JODI terms of use (not recorded in agentcountry; check www.jodidata.org)",
   "years": "2017-2024",
   "paths": [
    "projects/agentcountry/data/raw/jodi/2017.csv.source.json",
    "projects/agentcountry/data/raw/jodi/2018.csv.source.json",
    "projects/agentcountry/data/raw/jodi/2019.csv.source.json",
    "projects/agentcountry/data/raw/jodi/2020.csv.source.json",
    "projects/agentcountry/data/raw/jodi/2021.csv.source.json",
    "projects/agentcountry/data/raw/jodi/2022.csv.source.json",
    "projects/agentcountry/data/raw/jodi/2023.csv.source.json",
    "projects/agentcountry/data/raw/jodi/2024.csv.source.json"
   ]
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:kse-trackers",
   "type": "dataset",
   "title": "KSE Russian Oil and Shadow Fleet Trackers",
   "summary": "Kyiv School of Economics tracking of Russian oil exports and tankers.",
   "source_url": "https://institute.kse.ua/news/russian-shadow-fleet-tracker-march-2026-share-of-russian-flagged-shadow-tankers-jumps-from-3-to-21-in-nine-months/",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "last_updated": "2026-12-19",
   "id": "dataset:natural-earth",
   "type": "dataset",
   "title": "Natural Earth 1:50m admin-0 map units",
   "summary": "Map shapes for the page's world map.",
   "status": "active",
   "project": "agentcountry",
   "source_url": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_map_units.geojson",
   "licence": "Public domain",
   "years": "not a time series",
   "paths": [
    "projects/agentcountry/data/raw/natural_earth/ne_50m_admin_0_map_units.geojson.source.json"
   ]
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:payments-calibration-targets",
   "type": "dataset",
   "title": "Published payments calibration targets (Matvos-Neiman, Jiao-Wei)",
   "summary": "Numbers from published papers on payment networks, used to calibrate a payments layer.",
   "source_url": "not checked yet (see research/open-questions.md)",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/07-bloc-split/data/blocs.sanctions2022.source.json"
   ],
   "id": "dataset:russia-unfriendly-list-2022",
   "type": "dataset",
   "title": "Russia unfriendly countries list (March 2022)",
   "summary": "Russian government list (Order 430-r, March 2022) of countries that imposed or joined sanctions on Russia; read via Al Jazeera 8 Mar 2022 and Wikipedia, accessed 2026-12-20.",
   "source_url": "https://www.aljazeera.com/news/2022/3/8/russia-deals-with-unfriendly-countries-require-moscow-approval",
   "source_urls": [
    "https://www.aljazeera.com/news/2022/3/8/russia-deals-with-unfriendly-countries-require-moscow-approval",
    "https://en.wikipedia.org/wiki/Unfriendly_countries_and_territories_list"
   ],
   "licence": "not recorded, check",
   "years": "2022",
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions.json",
    "research/open-questions.md",
    "projects/agentcountry/data/route-tags.source.json"
   ],
   "id": "dataset:searoute",
   "type": "dataset",
   "title": "searoute (sea-route calculator)",
   "summary": "Python package that computes shortest sea paths and the passages they cross. Used overnight (20 Dec 2026) for agentcountry route tags.",
   "source_url": "https://github.com/genthalili/searoute-py (PyPI package searoute 1.6.2)",
   "licence": "Apache-2.0 (package); bundled sea-network data licence not checked separately",
   "years": "not year-specific",
   "last_updated": "2026-12-20"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:un-comtrade",
   "type": "dataset",
   "title": "UN Comtrade (annual and monthly)",
   "summary": "Country-reported trade by product; monthly data is faster than BACI. Licence restricts republishing.",
   "source_url": "not checked yet (see research/open-questions.md)",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "last_updated": "2026-12-19",
   "id": "dataset:un-hs-correlation",
   "type": "dataset",
   "title": "UN HS2022/HS2017/HS2012 conversion and correlation tables",
   "summary": "Maps product codes between HS versions.",
   "status": "active",
   "project": "agentcountry",
   "source_url": "https://unstats.un.org/unsd/classifications/Econ/tables/",
   "licence": "UN Statistics Division (licence not recorded in agentcountry)",
   "years": "not a time series",
   "paths": [
    "projects/agentcountry/data/raw/hs/HS2017toHS2012.xlsx.source.json",
    "projects/agentcountry/data/raw/hs/HS2022toHS2017.xlsx.source.json"
   ]
  },
  {
   "status": "active",
   "paths": [
    "projects/agentcountry/data/raw/usda_psd/psd_grains_pulses_csv.zip.source.json",
    "projects/agentcountry/data/raw/usda_psd/psd_grains_pulses_csv.zip"
   ],
   "id": "dataset:usda-psd",
   "type": "dataset",
   "title": "USDA Production, Supply and Distribution (PSD)",
   "summary": "Rice (milled) and wheat production, domestic consumption, ending stocks and milling rates by country and marketing year. psd_grains_pulses_csv.zip uploaded by Pranav 2026-12-20, committed.",
   "source_url": "https://apps.fas.usda.gov/psdonline/app/index.html#/app/downloads",
   "licence": "CC BY 4.0 (catalog.data.gov, access level public; checked 2026-12-20)",
   "years": "1960-2026 marketing years (used 2017-2024)",
   "last_updated": "2026-12-20",
   "project": "agentcountry"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:usgs-mcs",
   "type": "dataset",
   "title": "USGS Mineral Commodity Summaries",
   "summary": "Yearly production, trade and reserves of critical minerals.",
   "source_url": "https://pubs.usgs.gov/publication/ofr20241057/full",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "dataset:verschuur-routing",
   "type": "dataset",
   "title": "Verschuur et al. maritime routing data (Zenodo)",
   "summary": "Ship routes and chokepoint exposure behind the Verschuur et al. chokepoint paper.",
   "source_url": "https://link.springer.com/10.1038/s41467-025-65403-w",
   "licence": "not checked yet (see research/open-questions.md)",
   "years": "not checked yet (see research/open-questions.md)",
   "last_updated": "2026-12-19"
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:_template:threshold",
   "type": "assumption",
   "title": "Threshold share (TOY)",
   "summary": "Share of neighbours needed to switch on; placeholder values only.",
   "status": "assumed",
   "project": "_template",
   "paths": [
    "projects/_template/model/model.js"
   ]
  },
  {
   "status": "assumed",
   "paths": [
    "research/questions/01-stockpile-shuffle/data/iea-members.json",
    "research/questions/01-stockpile-shuffle/data/iea-members.json.source.json"
   ],
   "id": "assumption:agentcountry:01-iea-membership",
   "type": "assumption",
   "title": "IEA membership mapped to nodes (01 Stockpile Shuffle)",
   "summary": "2026 IEA list (32 members, from general knowledge; count checked by web search, list not checked line by line) applied to all years; region node is IEA if more than half its non-microstate countries are members.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "assumption:agentcountry:allocation-rule",
   "type": "assumption",
   "title": "Shortage-sharing rule",
   "summary": "How a short seller shares its exports among buyers (pro-rata by default). No rule is known to be right; priority scores are chosen per plan.",
   "project": "agentcountry",
   "setting": "allocation",
   "last_updated": "2026-12-20"
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "assumption:agentcountry:ban-trigger",
   "type": "assumption",
   "title": "Export-ban trigger (theta, k, length, cut)",
   "summary": "A peer bans when its shortage share is above theta (or stock share below theta) or k other peers ban; no source for any value.",
   "project": "agentcountry",
   "setting": "banRule",
   "last_updated": "2026-12-20"
  },
  {
   "status": "retired",
   "paths": [
    "research/questions/07-bloc-split/data/blocs.assumed.json",
    "research/questions/07-bloc-split/scenario.js"
   ],
   "id": "assumption:agentcountry:bloc-list-placeholder",
   "type": "assumption",
   "title": "Bloc list for The Bloc Split (PLACEHOLDER)",
   "summary": "REPLACED for research runs by assumption:agentcountry:bloc-list-sanctions2022 (data/blocs.sanctions2022.json). Kept unchanged only for smoke.json and the lab tests; not sourced.",
   "project": "agentcountry",
   "setting": "blocs",
   "last_updated": "2026-12-20"
  },
  {
   "status": "assumed",
   "paths": [
    "research/questions/07-bloc-split/data/blocs.sanctions2022.json",
    "research/questions/07-bloc-split/data/blocs.sanctions2022.source.json",
    "research/questions/07-bloc-split/analysis/check_blocs.js"
   ],
   "id": "assumption:agentcountry:bloc-list-sanctions2022",
   "type": "assumption",
   "title": "Bloc list: 2022 sanctions blocs",
   "summary": "West = nodes where most member countries are on the March 2022 sanctions (unfriendly) list (15 nodes); East = RUS only; all others unaligned. Mapping rule is a judgement call.",
   "project": "agentcountry",
   "setting": "blocList",
   "last_updated": "2026-12-20"
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "assumption:agentcountry:demand-shock-orders",
   "type": "assumption",
   "title": "Extra demand is ordered by normal flow",
   "summary": "During a demand shock, extra need is spread over the buyer routes by normal flow up to capacity; shortage is measured against shocked demand. Picked by an AI.",
   "project": "agentcountry",
   "setting": "demandShock",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:agentcountry:fixed-demand",
   "type": "assumption",
   "title": "Demand is fixed",
   "summary": "Demand never drops, so total shortage is the lost supply that spare output and stocks do not replace (simulation/README).",
   "status": "assumed",
   "project": "agentcountry",
   "source_table": "agentcountry README known data problems / simulation README",
   "paths": [
    "projects/agentcountry/README.md",
    "projects/agentcountry/simulation/README.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:agentcountry:flat-months",
   "type": "assumption",
   "title": "Every month of a year looks the same",
   "summary": "BACI gives yearly trade, so monthly flows are the yearly average.",
   "status": "assumed",
   "project": "agentcountry",
   "source_table": "agentcountry README known data problems / simulation README",
   "paths": [
    "projects/agentcountry/README.md",
    "projects/agentcountry/simulation/README.md"
   ]
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/data/products/811292-trade/manifest.json"
   ],
   "id": "assumption:agentcountry:hs811292-is-gallium",
   "type": "assumption",
   "title": "HS 811292 stands in for gallium (BUNDLES SEVEN METALS)",
   "summary": "HS17 811292 = gallium, germanium, hafnium, indium, niobium, rhenium and vanadium, unwrought, waste, scrap, powders. Using it for gallium assumes the bundle moves like gallium. ASSUMED, flagged in every output.",
   "project": "agentcountry",
   "setting": "product: 811292",
   "last_updated": "2026-12-20"
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/src/build_product_network.py"
   ],
   "id": "assumption:agentcountry:lng-production",
   "type": "assumption",
   "title": "LNG production = LNG exports (JODI-Gas, else BACI)",
   "summary": "With production jodi_gas, a place makes its JODI LNG exports (m3 -> tonnes with a factor from JODI rows reporting both, about 1.38 million m3 per kt), or its BACI exports where JODI lacks 12 months. Where JODI and BACI exports differ, the difference shows up as LNG use at the exporter; the grade (use vs JODI LNG imports) flags it. ASSUMED.",
   "project": "agentcountry",
   "setting": "production: jodi_gas",
   "last_updated": "2026-12-20"
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/src/build_product_network.py",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "assumption:agentcountry:production-from-trade",
   "type": "assumption",
   "title": "Production = exports (urea, potash, HS 811292, LNG trade variant)",
   "summary": "No production source here for urea, potash or HS 811292: each place produces what it exports in BACI, so its use equals its imports and home-made, home-used goods are left out. ASSUMED.",
   "project": "agentcountry",
   "setting": "production: trade",
   "last_updated": "2026-12-20"
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/src/build_product_network.py"
   ],
   "id": "assumption:agentcountry:psd-eu-split",
   "type": "assumption",
   "title": "USDA PSD EU total shared by FAOSTAT production shares; market year = calendar year",
   "summary": "PSD reports the EU as one row. With production usda_psd, EU production is split between members by FAOSTAT shares; EU members are left unchecked. Market year Y is treated as calendar year Y. ASSUMED.",
   "project": "agentcountry",
   "setting": "production: usda_psd",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:agentcountry:rationing",
   "type": "assumption",
   "title": "Rationing between home and exports",
   "summary": "How a short seller splits supply between its own use and export orders (homePriority, default 0.5).",
   "status": "assumed",
   "project": "agentcountry",
   "setting": "homePriority",
   "source_table": "agentcountry README, 'What is data and what is assumed'",
   "paths": [
    "projects/agentcountry/simulation/js/oil-network.js",
    "projects/agentcountry/README.md"
   ]
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "assumption:agentcountry:release-tops-up",
   "type": "assumption",
   "title": "Released stock only tops up output",
   "summary": "A releasing holder uses its offer only for what its own output and arrivals cannot cover; the rest stays in stock. Picked by an AI.",
   "project": "agentcountry",
   "setting": "release",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:agentcountry:repair-time",
   "type": "assumption",
   "title": "Repair time",
   "summary": "Steps for the disrupted place to return to normal in a straight line (repair, default 4).",
   "status": "assumed",
   "project": "agentcountry",
   "setting": "repair",
   "source_table": "agentcountry README, 'What is data and what is assumed'",
   "paths": [
    "projects/agentcountry/simulation/js/oil-network.js",
    "projects/agentcountry/README.md"
   ]
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/src/build_product_network.py"
   ],
   "id": "assumption:agentcountry:rice-milled-equivalent",
   "type": "assumption",
   "title": "Rice in milled equivalent",
   "summary": "FAOSTAT paddy x USDA PSD milling rate (country, or PSD world rate) (data); BACI paddy x PSD world milling rate (data); brown and broken rice counted tonne for tonne as milled (ASSUMED).",
   "project": "agentcountry",
   "setting": "product: 1006",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:agentcountry:route-limits",
   "type": "assumption",
   "title": "Route limits",
   "summary": "Each route can grow to 3 times its normal flow and no new route can open (ROUTE_GROWTH = 3).",
   "status": "assumed",
   "project": "agentcountry",
   "setting": "routeGrowth",
   "source_table": "agentcountry README, 'What is data and what is assumed'",
   "paths": [
    "projects/agentcountry/simulation/js/oil-network.js",
    "projects/agentcountry/README.md"
   ]
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/data/route-tags.source.json",
    "projects/agentcountry/src/build_route_tags.py"
   ],
   "id": "assumption:agentcountry:route-tags",
   "type": "assumption",
   "title": "Route chokepoint tags (ports, shortest pair, sea only)",
   "summary": "Hand-picked ports per node and shortest sea path decide which chokepoints a route crosses; pipelines are treated as sea routes. Picked by an AI, to be checked.",
   "project": "agentcountry",
   "setting": "closures",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:agentcountry:spare-capacity",
   "type": "assumption",
   "title": "Spare capacity is the same share everywhere",
   "summary": "Each place can produce and export a bit above normal (spare, default 0.03); in reality a few producers hold most of it.",
   "status": "assumed",
   "project": "agentcountry",
   "setting": "spare",
   "source_table": "agentcountry README, 'What is data and what is assumed'",
   "paths": [
    "projects/agentcountry/simulation/js/oil-network.js",
    "projects/agentcountry/README.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:agentcountry:switching-speed",
   "type": "assumption",
   "title": "Switching speed",
   "summary": "Share of each unfilled order moved to other sellers per step (switching, default 0.4). Not estimated from data.",
   "status": "assumed",
   "project": "agentcountry",
   "setting": "switching",
   "source_table": "agentcountry README, 'What is data and what is assumed'",
   "paths": [
    "projects/agentcountry/simulation/js/oil-network.js",
    "projects/agentcountry/README.md"
   ]
  },
  {
   "status": "assumed",
   "paths": [
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "assumption:agentcountry:term-shares",
   "type": "assumption",
   "title": "Term-contract shares",
   "summary": "Share of each buyer imports on fixed contracts (termShare); chosen per plan, real terms mostly not public.",
   "project": "agentcountry",
   "setting": "termShare",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "assumption:agentcountry:usable-stocks",
   "type": "assumption",
   "title": "Usable stocks",
   "summary": "Days of use held as stock, only used at home and never exported (stockDays, default 0).",
   "status": "assumed",
   "project": "agentcountry",
   "setting": "stockDays",
   "source_table": "agentcountry README, 'What is data and what is assumed'",
   "paths": [
    "projects/agentcountry/simulation/js/oil-network.js",
    "projects/agentcountry/README.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:_template:toy-model",
   "type": "model_component",
   "title": "Toy threshold-spread model",
   "summary": "A node turns on when at least `threshold` of its neighbours are on. Deterministic.",
   "status": "toy",
   "project": "_template",
   "paths": [
    "projects/_template/model/model.js",
    "projects/_template/tests/model.test.js"
   ]
  },
  {
   "status": "draft",
   "paths": [
    "projects/agentcountry/simulation/js/model.js",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "component:agentcountry:allocation-rule",
   "type": "model_component",
   "title": "Shortage-sharing rule (allocation, priorityOf)",
   "summary": "Swappable rule for how a short seller shares exports: proRata (default), history, priority, needFirst. Draft.",
   "project": "agentcountry",
   "setting": "allocation",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:benchmark",
   "type": "model_component",
   "title": "Perfect-coordination benchmark",
   "summary": "Linear program: the smallest possible total shortage under the same physical limits.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/src/oil_benchmark.py"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:data-builder",
   "type": "model_component",
   "title": "Oil data builder (Python)",
   "summary": "Builds data/oil/ and oil-data.js from BACI, EIA and JODI raw files.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/src/build_oil_network.py"
   ]
  },
  {
   "status": "draft",
   "paths": [
    "projects/agentcountry/simulation/js/model.js",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "component:agentcountry:demand-shock",
   "type": "model_component",
   "title": "Demand shocks (demandShock)",
   "summary": "Demand rises at chosen nodes for a while; they place extra orders spread by normal flow. Off by default; draft.",
   "project": "agentcountry",
   "setting": "demandShock",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:experiment-runner",
   "type": "model_component",
   "title": "Experiment runner (runOne, combinations)",
   "summary": "Expands a plan grid into runs and writes CSV + manifest; the lab runner reuses runOne.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/tools/experiment.js"
   ]
  },
  {
   "status": "draft",
   "paths": [
    "projects/agentcountry/simulation/js/model.js",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "component:agentcountry:export-ban-rule",
   "type": "model_component",
   "title": "Export-only shocks and export-ban rule (shockKind, banRule)",
   "summary": "shockKind export cuts only exports; banRule lets peers ban when short, low on stock or when k others ban. Off by default; draft.",
   "project": "agentcountry",
   "setting": "banRule",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:geography",
   "type": "model_component",
   "title": "40-node geography",
   "summary": "19 countries on their own plus 21 regions, based on UN M49.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/js/geography.js",
    "projects/agentcountry/simulation/GEOGRAPHY.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:metrics",
   "type": "model_component",
   "title": "Outcome measures (passedOn etc.)",
   "summary": "Runs each disruption with and without switching; passedOn = extra loss caused by switching.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/js/metrics.js"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:model",
   "type": "model_component",
   "title": "Cascade model (simulate)",
   "summary": "One product, monthly steps: output, supply, rationing, shipping, switching, returning. Deterministic.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/js/model.js"
   ]
  },
  {
   "status": "draft",
   "paths": [
    "projects/agentcountry/simulation/js/model.js",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "component:agentcountry:multi-target",
   "type": "model_component",
   "title": "Several targets in one shock (alsoTargets)",
   "summary": "Optional list of extra nodes hit by the same shock as target. Off by default (empty list); draft, not accepted.",
   "project": "agentcountry",
   "setting": "alsoTargets",
   "last_updated": "2026-12-20"
  },
  {
   "status": "prototype",
   "paths": [
    "projects/agentcountry/simulation/js/network.js",
    "projects/agentcountry/src/build_product_network.py",
    "projects/agentcountry/simulation/tests/products.test.js"
   ],
   "id": "component:agentcountry:network-builder",
   "type": "model_component",
   "title": "General network builder (buildNetwork, product data files)",
   "summary": "Model change 3. buildNetwork(year, {product, production, data}) loads simulation/js/data/<product>-<production>.js; crude oil (270900, the default) is passed to buildOilNetwork unchanged. Builder src/build_product_network.py.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:oil-data",
   "type": "model_component",
   "title": "Generated oil data file",
   "summary": "40-node trade and production per year, built by src/build_oil_network.py.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/js/oil-data.js",
    "projects/agentcountry/data/oil/manifest.json"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:oil-network",
   "type": "model_component",
   "title": "Real oil network builder",
   "summary": "Turns oil-data.js into the model's network; holds the assumed SETTINGS and ROUTE_GROWTH.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/js/oil-network.js"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:page",
   "type": "model_component",
   "title": "Interactive map page",
   "summary": "Double-click page to run disruptions and see who goes short.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/index.html",
    "projects/agentcountry/simulation/js/view.js",
    "projects/agentcountry/simulation/js/app.js"
   ]
  },
  {
   "status": "draft",
   "paths": [
    "projects/agentcountry/simulation/js/model.js",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "component:agentcountry:route-closures",
   "type": "model_component",
   "title": "Chokepoint tags and route closures (closures)",
   "summary": "Routes carry chokepoint tags (data/route-tags.json); closures cut shipping on tagged routes mid-run without cutting production. Off by default; draft.",
   "project": "agentcountry",
   "setting": "closures",
   "last_updated": "2026-12-20"
  },
  {
   "status": "draft",
   "paths": [
    "projects/agentcountry/simulation/js/model.js",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "component:agentcountry:stock-release",
   "type": "model_component",
   "title": "Stocks by place and stock release (stockDaysByNode, stocks, release)",
   "summary": "Per-place stock days (or JODI-reported ones) and a rule letting holders sell from stocks for a while. Off by default; draft.",
   "project": "agentcountry",
   "setting": "release",
   "last_updated": "2026-12-20"
  },
  {
   "status": "draft",
   "paths": [
    "projects/agentcountry/simulation/js/model.js",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "component:agentcountry:term-contracts",
   "type": "model_component",
   "title": "Term-contract shares (termShare)",
   "summary": "Share of each route normal flow on a fixed contract: filled first, never switched. Off by default (0); draft.",
   "project": "agentcountry",
   "setting": "termShare",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "component:agentcountry:validator",
   "type": "model_component",
   "title": "Validation harness",
   "summary": "Compares the model with JODI import changes for one chosen event against two simple rules.",
   "status": "prototype",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/src/validate_event.py"
   ]
  },
  {
   "status": "prototype",
   "paths": [
    "lab/adapters/agentcountry.js",
    "lab/run.js"
   ],
   "id": "component:lab:agentcountry-adapter",
   "type": "model_component",
   "title": "Lab adapter for agentcountry (question plans, scenario hooks)",
   "summary": "Runs question plans exactly like agentcountry's runOne, plus optional scenario.js hooks (settings, network, measure). Never edits agentcountry.",
   "last_updated": "2026-12-19"
  },
  {
   "last_updated": "2026-12-19",
   "id": "plan:_template:main",
   "type": "experiment_plan",
   "title": "template main plan (gated example)",
   "summary": "Example of a plan that refuses to run until a hypothesis is written.",
   "status": "planned",
   "project": "_template",
   "needs_hypothesis": true,
   "paths": [
    "projects/_template/experiments/main.json"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "plan:_template:smoke",
   "type": "experiment_plan",
   "title": "template smoke plan",
   "summary": "6 toy runs to prove the lab runner works on a second project.",
   "status": "active",
   "project": "_template",
   "paths": [
    "projects/_template/experiments/smoke.json"
   ]
  },
  {
   "status": "active",
   "paths": [
    "research/questions/01-stockpile-shuffle/main.json"
   ],
   "id": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "experiment_plan",
   "title": "01-stockpile-shuffle main plan",
   "summary": "Main plan. During a full closure of the Strait of Hormuz in the model, does a coordinated stock release by IEA-member stock holders cut total shortage, or mostly move it (for example from IEA members onto non-IEA importers)? No release vs release, under three allocation rules (proRata, history, needFirst), three closure lengths, two data versions and three years as in main_v4.json.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/01-stockpile-shuffle/smoke.json"
   ],
   "id": "plan:agentcountry:01-stockpile-shuffle.smoke",
   "type": "experiment_plan",
   "title": "01-stockpile-shuffle smoke plan",
   "summary": "Software check only. Not a result. Four runs on the 2019 oil network: full Hormuz closure for 6 months, JODI stocks, with and without a release by IEA-member nodes, under two allocation rules.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/02-rice-ban-replay/main.json"
   ],
   "id": "plan:agentcountry:02-rice-ban-replay.main",
   "type": "experiment_plan",
   "title": "02-rice-ban-replay main plan",
   "summary": "Main plan. India's 2023-24 rice export restrictions replayed as an export-only shock on the 2022 rice network (model change 3, product 1006; change 6, shockKind export). Which shortage-sharing rule (change 5: proRata, history, needFirst) gives simulated import changes by place that best match the observed 2022 -> 2023-24 changes in BACI, and does any rule beat a simple direct-exposure rule?",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/02-rice-ban-replay/smoke.json"
   ],
   "id": "plan:agentcountry:02-rice-ban-replay.smoke",
   "type": "experiment_plan",
   "title": "02-rice-ban-replay smoke plan",
   "summary": "Software check only. Not a result. Three runs on the 2019 rice network (USDA PSD production): an India export-only shock under three sharing rules, no stocks.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/03-clock-runs-out/main.json"
   ],
   "id": "plan:agentcountry:03-clock-runs-out.main",
   "type": "experiment_plan",
   "title": "03-clock-runs-out main plan",
   "summary": "Node-shock version (not a strait closure): MEAST output loss swept over duration 1-12 months and stockDays 0-90 (same for every place), 2018/2020/2022, both data versions, severity 0.5 and 1. 420 runs.",
   "project": "agentcountry",
   "needs_hypothesis": true,
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/03-clock-runs-out/main_strait.json",
    "research/questions/03-clock-runs-out/scenario_strait.js",
    "research/questions/03-clock-runs-out/RESULTS_STRAIT.md",
    "research/questions/03-clock-runs-out/analysis/analyze_strait.py"
   ],
   "id": "plan:agentcountry:03-clock-runs-out.main_strait",
   "type": "experiment_plan",
   "title": "03-clock-runs-out main_strait plan",
   "summary": "Strait version of The Clock Runs Out: closes routes tagged hormuz (model change 2) for 1-12 months, half or full, with 0-90 days of stocks everywhere; 420 runs; AI-drafted hypothesis approved for an overnight run; committed bdf5b31 before running. Results in RESULTS_STRAIT.md.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/03-clock-runs-out/smoke.json"
   ],
   "id": "plan:agentcountry:03-clock-runs-out.smoke",
   "type": "experiment_plan",
   "title": "03-clock-runs-out smoke plan",
   "summary": "Software check only. Not a result. Six runs to prove that a Middle East (MEAST) closure can be swept over closure length and stock days on the 2023 oil network.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-19"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/04-ban-domino/main.json"
   ],
   "id": "plan:agentcountry:04-ban-domino.main",
   "type": "experiment_plan",
   "title": "04-ban-domino main plan",
   "summary": "Main plan. Does one big exporter's export ban set off a chain of bans by other exporters in the model? Rice (India bans, 2022 network) and wheat (Russia bans, 2021 network), with peers that ban when their own shortage passes theta or when kPeers other peers already ban (model change 6), with and without USDA PSD stocks (change 4), on the new product networks (change 3).",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/04-ban-domino/smoke.json"
   ],
   "id": "plan:agentcountry:04-ban-domino.smoke",
   "type": "experiment_plan",
   "title": "04-ban-domino smoke plan",
   "summary": "Software check only. Not a result. Two runs on the 2019 wheat network: a Russian export ban with the peer ban rule on.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/05-gas-grab/main.json"
   ],
   "id": "plan:agentcountry:05-gas-grab.main",
   "type": "experiment_plan",
   "title": "05-gas-grab main plan",
   "summary": "Main plan. When Europe's LNG demand jumps (a stand-in for lost Russian pipeline gas in 2022), does a rich buyer that is served first push shortage onto spot-dependent South Asian importers (SASIA: Pakistan, Bangladesh and others; IND), and how much do term contracts protect them? LNG network 2021 (model change 3, product 271111), demand jump (change 7), priority sharing (change 5, set by the scenario setting 'rule'), term-contract shares (change 8).",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/05-gas-grab/smoke.json"
   ],
   "id": "plan:agentcountry:05-gas-grab.smoke",
   "type": "experiment_plan",
   "title": "05-gas-grab smoke plan",
   "summary": "Software check only. Not a result. Two runs on the 2019 LNG network (production 'trade'): Europe's demand jumps, proRata vs priority, no term contracts.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/06-double-squeeze/main.json"
   ],
   "id": "plan:agentcountry:06-double-squeeze.main",
   "type": "experiment_plan",
   "title": "06-double-squeeze main plan",
   "summary": "Main plan. When two chokepoints close at the same time, is the extra crude-oil shortage in the model the sum of the shortages from closing each one alone, or more? Main pair: Strait of Hormuz (A) + Bab-el-Mandeb (B). Second pair, exploratory: Malacca (A) + Suez (B). Swept over year, data version, supplier switching, closure severity and closure length.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/06-double-squeeze/smoke.json"
   ],
   "id": "plan:agentcountry:06-double-squeeze.smoke",
   "type": "experiment_plan",
   "title": "06-double-squeeze smoke plan",
   "summary": "Software check only. Not a result. Four runs on the 2019 oil network to prove that a plan can sweep chokepoint closures (model change 2): no closure, Hormuz alone, Bab-el-Mandeb alone, both at once.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/07-bloc-split/main.json"
   ],
   "id": "plan:agentcountry:07-bloc-split.main",
   "type": "experiment_plan",
   "title": "07-bloc-split main plan",
   "summary": "Main plan. For identical oil outages, does a two-bloc network (cross-bloc oil routes capped at their normal flow) change who runs short compared with one world? Blocs from a sourced list: West = nodes where most countries are on Russia's March 2022 'unfriendly countries' (sanctioning) list, East = Russia, everyone else unaligned (data/blocs.sanctions2022.json).",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/07-bloc-split/smoke.json"
   ],
   "id": "plan:agentcountry:07-bloc-split.smoke",
   "type": "experiment_plan",
   "title": "07-bloc-split smoke plan",
   "summary": "Software check only. Not a result. Three runs of the same Russia shock (2023 network) with the ASSUMED placeholder blocs off, capped and dropped, to prove scenario.js works.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-19"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/07-bloc-split/smoke.sanctions.json"
   ],
   "id": "plan:agentcountry:07-bloc-split.smoke.sanctions",
   "type": "experiment_plan",
   "title": "07-bloc-split smoke.sanctions plan",
   "summary": "Software check only. Not a result. Two runs (blocs off and cap) of a Germany shock on the 2019 network with the SOURCED 2022 sanctions bloc list (blocList sanctions2022), to prove the new bloc file and columns work. Germany and 2019 are on purpose NOT in main.json, so this check says nothing about the main plan's shocks.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/08-nowhere-to-switch-test/main.json"
   ],
   "id": "plan:agentcountry:08-nowhere-to-switch-test.main",
   "type": "experiment_plan",
   "title": "08-nowhere-to-switch-test main plan",
   "summary": "Main plan. When China cuts exports of a product it dominates and other sellers can grow only a little, how much of the cut becomes shortage elsewhere, and how much do stocks and room to grow help? Run on HS 811292 (model change 3), which BUNDLES gallium with six other metals and is NOT gallium; export-only shock (change 6); routeGrowth as the cap on how far other sellers' routes can grow.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/08-nowhere-to-switch-test/smoke.json"
   ],
   "id": "plan:agentcountry:08-nowhere-to-switch-test.smoke",
   "type": "experiment_plan",
   "title": "08-nowhere-to-switch-test smoke plan",
   "summary": "Software check only. Not a result. Two runs on the 2019 HS 811292 network (a bundle of seven metals, not gallium): a Chinese export cut, two route-growth caps.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/10-fertilizer-ripple/main.json"
   ],
   "id": "plan:agentcountry:10-fertilizer-ripple.main",
   "type": "experiment_plan",
   "title": "10-fertilizer-ripple main plan",
   "summary": "Main plan, FIRST PART of the question only. A full closure of the Strait of Hormuz on the urea network (model change 3, product 310210; change 2, closures): which places run short of urea, including places that buy little urea from the Gulf, and (as an analysis-side stand-in for the missing crop link) which places are exposed through the places they buy rice and wheat from. The crop-yield link itself is NOT in the model.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/10-fertilizer-ripple/smoke.json"
   ],
   "id": "plan:agentcountry:10-fertilizer-ripple.smoke",
   "type": "experiment_plan",
   "title": "10-fertilizer-ripple smoke plan",
   "summary": "Software check only. Not a result. One run on the 2019 urea network: full Hormuz closure for 3 months.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/also-considered/exposure-scorecard/main.json",
    "research/questions/also-considered/exposure-scorecard/scenario.js"
   ],
   "id": "plan:agentcountry:exposure-scorecard.main",
   "type": "experiment_plan",
   "title": "exposure-scorecard main plan",
   "summary": "Close each of 8 tagged chokepoint lanes fully (model change 2) for 1 or 6 months, 2018/2020/2022, both data versions; compare per-place simulated damage with use exposure and import exposure (Spearman). 96 runs.",
   "project": "agentcountry",
   "needs_hypothesis": true,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/also-considered/exposure-scorecard/smoke.json"
   ],
   "id": "plan:agentcountry:exposure-scorecard.smoke",
   "type": "experiment_plan",
   "title": "exposure-scorecard smoke plan",
   "summary": "Software check only. Not a result. Two runs on the 2019 oil network (software checks may use 2019 only) to prove that scenario.js turns the scalar settings lane and closeMonths into a closure (model change 2) and writes its extra columns. The AI looked only at the column names and the row count before writing main.json.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "plan:agentcountry:main",
   "type": "experiment_plan",
   "title": "agentcountry main grid (6,400 runs)",
   "summary": "8 years x 10 targets x 4 spare x 4 stocks x 5 switching. Locked until a hypothesis is written.",
   "status": "planned",
   "project": "agentcountry",
   "needs_hypothesis": true,
   "paths": [
    "projects/agentcountry/experiments/main.json"
   ]
  },
  {
   "status": "active",
   "paths": [
    "projects/agentcountry/experiments/main_v4.json"
   ],
   "id": "plan:agentcountry:main_v4",
   "type": "experiment_plan",
   "title": "agentcountry main_v4 plan",
   "summary": "Main experiment. When does switching suppliers reduce crude-oil shortages, and when does it pass them on to other places?",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/questions/also-considered/narrow-canal/main.json",
    "research/questions/also-considered/narrow-canal/scenario.js"
   ],
   "id": "plan:agentcountry:narrow-canal.main",
   "type": "experiment_plan",
   "title": "narrow-canal main plan",
   "summary": "Cap Panama, Suez or Malacca at 100/75/50/25% cut of normal lane flow for 3/4/6/12 months (equal blocked flow; model change 2, severity converted for route headroom) x sharing rule proRata/history/needFirst (model change 5), 2018/2020/2022, both data versions. 216 runs.",
   "project": "agentcountry",
   "needs_hypothesis": true,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "research/questions/also-considered/narrow-canal/smoke.json"
   ],
   "id": "plan:agentcountry:narrow-canal.smoke",
   "type": "experiment_plan",
   "title": "narrow-canal smoke plan",
   "summary": "Software check only. Not a result. Four runs on the 2019 oil network (software checks may use 2019 only) to prove that scenario.js turns lane, laneCut and blockedMonths into a closure (model change 2) with the converted severity, that allocation (model change 5) can be set with it, and that the extra columns are written. The AI looked only at the column names, the row count and the closeMonths / closureSeverity columns (which come from the settings, not from the simulation) before writing main.json.",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "status": "active",
   "paths": [
    "projects/agentcountry/experiments/sensitivity_v4.json"
   ],
   "id": "plan:agentcountry:sensitivity_v4",
   "type": "experiment_plan",
   "title": "agentcountry sensitivity_v4 plan",
   "summary": "Side test for the main experiment: would its answer change if one fixed assumption were different?",
   "project": "agentcountry",
   "needs_hypothesis": false,
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "plan:agentcountry:smoke",
   "type": "experiment_plan",
   "title": "agentcountry smoke plan",
   "summary": "Software check only: 3 runs (2019, Mexico, switching 0/0.4/0.8). Not a result.",
   "status": "active",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/experiments/smoke.json"
   ]
  },
  {
   "status": "not_validated",
   "paths": [
    "projects/_template/experiments/output/smoke.csv",
    "projects/_template/experiments/output/smoke.manifest.json"
   ],
   "id": "result:_template:smoke",
   "type": "result",
   "title": "Result: _template/smoke (6 runs)",
   "summary": "6 runs of projects/_template/experiments/smoke.json. Software check only. Proves the lab runner works on the toy model. Not a result.",
   "project": "_template",
   "runs": 6,
   "manifest": "projects/_template/experiments/output/smoke.manifest.json",
   "code_fingerprint": "941b952ab9a06d28cf44e42d66d68d983c457f4a5a147dc2b8e10aec7f5506f2",
   "code_files": {
    "model/model.js": "51df72c5e5328977dfa736fd3f8d87e00c09d1779ea913173acc3ecea682dff6",
    "data/toy_network.csv": "f8666be194f1177b899213f68b6c2733550b783b01e9db94a437f56a23003520"
   },
   "csv_sha256": "bb6a36ac476ada55b44700674301fb2ac6a7e3f6b0f4e0282c176c34e95f50cc",
   "finished": "2026-12-19T21:09:47.904Z",
   "last_updated": "2026-12-19"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/01-stockpile-shuffle/output/main.csv",
    "research/questions/01-stockpile-shuffle/output/main.manifest.json"
   ],
   "id": "result:agentcountry:01-stockpile-shuffle.main",
   "type": "result",
   "title": "Result: 01-stockpile-shuffle/main (108 runs)",
   "summary": "108 runs of research/questions/01-stockpile-shuffle/main.json. Main plan. During a full closure of the Strait of Hormuz in the model, does a coordinated stock release by IEA-member stock holders cut total shortage, or mostly move it (for example from IEA members onto non-IEA importers)? No release vs release, under three allocation rules (proRata, history, needFirst), three closure lengths, two data versions and three years as in main_v4.json.",
   "project": "agentcountry",
   "runs": 108,
   "manifest": "research/questions/01-stockpile-shuffle/output/main.manifest.json",
   "code_fingerprint": "461c56f793ce43a4b943d8fbc25903cd084bdbcfa370b46ccd6a7aab755f655f",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/01-stockpile-shuffle/data/iea-members.json": "d52e5ecda93db5c2479e9566acebcca894591af9e04895f388d2f2a9c159a1fe",
    "research/questions/01-stockpile-shuffle/scenario.js": "d3f3010a34545c6430f50ee4be2e4dfe7d33cccb890cfd790efe959703846ca0"
   },
   "csv_sha256": "5b84f6efce2268a3014d8fefe540e83dccd8e2b67f29814be4493de6108f2524",
   "finished": "2026-12-20T13:02:56.144Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/01-stockpile-shuffle/output/smoke.csv",
    "research/questions/01-stockpile-shuffle/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:01-stockpile-shuffle.smoke",
   "type": "result",
   "title": "Result: 01-stockpile-shuffle/smoke (4 runs)",
   "summary": "4 runs of research/questions/01-stockpile-shuffle/smoke.json. Software check only. Not a result. Four runs on the 2019 oil network: full Hormuz closure for 6 months, JODI stocks, with and without a release by IEA-member nodes, under two allocation rules.",
   "project": "agentcountry",
   "runs": 4,
   "manifest": "research/questions/01-stockpile-shuffle/output/smoke.manifest.json",
   "code_fingerprint": "461c56f793ce43a4b943d8fbc25903cd084bdbcfa370b46ccd6a7aab755f655f",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/01-stockpile-shuffle/data/iea-members.json": "d52e5ecda93db5c2479e9566acebcca894591af9e04895f388d2f2a9c159a1fe",
    "research/questions/01-stockpile-shuffle/scenario.js": "d3f3010a34545c6430f50ee4be2e4dfe7d33cccb890cfd790efe959703846ca0"
   },
   "csv_sha256": "e2352b10358e6f332dcf557eb616c6d24ffbc1aca58afceb5d4bf62fad820b91",
   "finished": "2026-12-20T13:02:10.868Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/02-rice-ban-replay/output/main.csv",
    "research/questions/02-rice-ban-replay/output/main.manifest.json"
   ],
   "id": "result:agentcountry:02-rice-ban-replay.main",
   "type": "result",
   "title": "Result: 02-rice-ban-replay/main (24 runs)",
   "summary": "24 runs of research/questions/02-rice-ban-replay/main.json. Main plan. India's 2023-24 rice export restrictions replayed as an export-only shock on the 2022 rice network (model change 3, product 1006; change 6, shockKind export). Which shortage-sharing rule (change 5: proRata, history, needFirst) gives simulated import changes by place that best match the observed 2022 -> 2023-24 changes in BACI, and does any rule beat a simple direct-exposure rule?",
   "project": "agentcountry",
   "runs": 24,
   "manifest": "research/questions/02-rice-ban-replay/output/main.manifest.json",
   "code_fingerprint": "1e1dbc2db03347d837979d8291b07a036df7f550ac225dd99f42e3f162c8fca1",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/02-rice-ban-replay/scenario.js": "5b8024fee59b5c3f5fc0040032d863340d45b5e863498121a0897d30affef0d2"
   },
   "csv_sha256": "334ef2b5c948c5224e4b3fd149ca696535f7f6d60730dae45b918f7c62c520c3",
   "finished": "2026-12-20T18:43:28.481Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/02-rice-ban-replay/output/smoke.csv",
    "research/questions/02-rice-ban-replay/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:02-rice-ban-replay.smoke",
   "type": "result",
   "title": "Result: 02-rice-ban-replay/smoke (3 runs)",
   "summary": "3 runs of research/questions/02-rice-ban-replay/smoke.json. Software check only. Not a result. Three runs on the 2019 rice network (USDA PSD production): an India export-only shock under three sharing rules, no stocks.",
   "project": "agentcountry",
   "runs": 3,
   "manifest": "research/questions/02-rice-ban-replay/output/smoke.manifest.json",
   "code_fingerprint": "1e1dbc2db03347d837979d8291b07a036df7f550ac225dd99f42e3f162c8fca1",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/02-rice-ban-replay/scenario.js": "5b8024fee59b5c3f5fc0040032d863340d45b5e863498121a0897d30affef0d2"
   },
   "csv_sha256": "c68fa2c93db481a894fac4e2844a6e2aecb3c6c01abe27c42c85f28f23efac9a",
   "finished": "2026-12-20T18:43:20.803Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/03-clock-runs-out/output/main.csv",
    "research/questions/03-clock-runs-out/output/main.manifest.json"
   ],
   "id": "result:agentcountry:03-clock-runs-out.main",
   "type": "result",
   "title": "Result: 03-clock-runs-out/main (420 runs)",
   "summary": "420 runs of research/questions/03-clock-runs-out/main.json. Main plan, NODE-SHOCK VERSION (not a real strait closure). How many months can the whole Middle East (MEAST) node lose its oil output before stocks stop saving the places outside it? Swept over how long the loss lasts and how many days of stocks every place has (one number for every place).",
   "project": "agentcountry",
   "runs": 420,
   "manifest": "research/questions/03-clock-runs-out/output/main.manifest.json",
   "code_fingerprint": "1781dc36d5e62afca24047bd6640f0a1521b1623e22ac6ee46553508c1e5948f",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "5cc2dcece194918d3a56df9fc491da243b203c4a33fff46dee799c4e7df3c59d",
    "projects/agentcountry/simulation/js/model.js": "f58f45aa06943870a5b6492207636f07688ae653c7bf0ef5eaeed4ba8c2bee56",
    "projects/agentcountry/simulation/js/metrics.js": "990e174b91a658bd4e6af09fe3f4655cd659014d2d21ad175688dc52481c4e3c",
    "projects/agentcountry/simulation/js/oil-network.js": "538c1eb05711d49dcb5f2e5c58513cc928c895bce378aff67321a8778cd6c261",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1"
   },
   "csv_sha256": "94276846fb5247de95ead0bc9e73719c1dc251eadf6bc36545b6cec8ed33b18b",
   "finished": "2026-12-20T07:32:10.696Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/03-clock-runs-out/output/main_strait.csv",
    "research/questions/03-clock-runs-out/output/main_strait.manifest.json"
   ],
   "id": "result:agentcountry:03-clock-runs-out.main_strait",
   "type": "result",
   "title": "Result: 03-clock-runs-out/main_strait (420 runs)",
   "summary": "420 runs of research/questions/03-clock-runs-out/main_strait.json. Main plan, STRAIT VERSION. How many months can the Strait of Hormuz stay closed before stocks stop saving the places outside the Gulf? Uses model change 2 (route closures on chokepoint tags): routes tagged 'hormuz' are closed, production everywhere carries on. Swept over how long the closure lasts, how much of the lane is closed, and how many days of stocks every place has (one number for every place).",
   "project": "agentcountry",
   "runs": 420,
   "manifest": "research/questions/03-clock-runs-out/output/main_strait.manifest.json",
   "code_fingerprint": "8552697a15218b00feb840a75d07afdb31eb25a43493950ef9c59840fd06b88d",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/03-clock-runs-out/scenario_strait.js": "e5b156970bf280d6b2a398b460c665741cc1176751692f853e6d00f3685fc44f"
   },
   "csv_sha256": "072daa0e7c9dfba074d12a04d6b5304b1f44cbd047dee47779d794aa6c77a6b0",
   "finished": "2026-12-20T12:32:24.652Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/03-clock-runs-out/output/smoke.csv",
    "research/questions/03-clock-runs-out/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:03-clock-runs-out.smoke",
   "type": "result",
   "title": "Result: 03-clock-runs-out/smoke (6 runs)",
   "summary": "6 runs of research/questions/03-clock-runs-out/smoke.json. Software check only. Not a result. Six runs to prove that a Middle East (MEAST) closure can be swept over closure length and stock days on the 2019 oil network (version 4 runner; software checks may use 2019 only).",
   "project": "agentcountry",
   "runs": 6,
   "manifest": "research/questions/03-clock-runs-out/output/smoke.manifest.json",
   "code_fingerprint": "1781dc36d5e62afca24047bd6640f0a1521b1623e22ac6ee46553508c1e5948f",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "5cc2dcece194918d3a56df9fc491da243b203c4a33fff46dee799c4e7df3c59d",
    "projects/agentcountry/simulation/js/model.js": "f58f45aa06943870a5b6492207636f07688ae653c7bf0ef5eaeed4ba8c2bee56",
    "projects/agentcountry/simulation/js/metrics.js": "990e174b91a658bd4e6af09fe3f4655cd659014d2d21ad175688dc52481c4e3c",
    "projects/agentcountry/simulation/js/oil-network.js": "538c1eb05711d49dcb5f2e5c58513cc928c895bce378aff67321a8778cd6c261",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1"
   },
   "csv_sha256": "a816c69dec445125fd54d8065d734bb9ebb3982035daea60d0d4e3d3dd6fff43",
   "finished": "2026-12-20T07:26:39.648Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/04-ban-domino/output/main.csv",
    "research/questions/04-ban-domino/output/main.manifest.json"
   ],
   "id": "result:agentcountry:04-ban-domino.main",
   "type": "result",
   "title": "Result: 04-ban-domino/main (48 runs)",
   "summary": "48 runs of research/questions/04-ban-domino/main.json. Main plan. Does one big exporter's export ban set off a chain of bans by other exporters in the model? Rice (India bans, 2022 network) and wheat (Russia bans, 2021 network), with peers that ban when their own shortage passes theta or when kPeers other peers already ban (model change 6), with and without USDA PSD stocks (change 4), on the new product networks (change 3).",
   "project": "agentcountry",
   "runs": 48,
   "manifest": "research/questions/04-ban-domino/output/main.manifest.json",
   "code_fingerprint": "11abdd1d97be4312c76aaadebff1ad3140471850bf1e94a6162fcb606e8b6e7c",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/04-ban-domino/scenario.js": "aec7ae5a815a8bdd444b72bd34aefce3b17d61436263a4c2db87dc037a7d4084"
   },
   "csv_sha256": "4f4161169b088385f2b3d3b0ccabb2b06bc84755d95b047438e245135fbd5d5b",
   "finished": "2026-12-20T18:43:30.584Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/04-ban-domino/output/smoke.csv",
    "research/questions/04-ban-domino/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:04-ban-domino.smoke",
   "type": "result",
   "title": "Result: 04-ban-domino/smoke (2 runs)",
   "summary": "2 runs of research/questions/04-ban-domino/smoke.json. Software check only. Not a result. Two runs on the 2019 wheat network: a Russian export ban with the peer ban rule on.",
   "project": "agentcountry",
   "runs": 2,
   "manifest": "research/questions/04-ban-domino/output/smoke.manifest.json",
   "code_fingerprint": "11abdd1d97be4312c76aaadebff1ad3140471850bf1e94a6162fcb606e8b6e7c",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/04-ban-domino/scenario.js": "aec7ae5a815a8bdd444b72bd34aefce3b17d61436263a4c2db87dc037a7d4084"
   },
   "csv_sha256": "c8e351c41deab5b64b16fa3bb1346f7cb31908c937a28dbeb94ae3447db5f0e7",
   "finished": "2026-12-20T18:43:21.099Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/05-gas-grab/output/main.csv",
    "research/questions/05-gas-grab/output/main.manifest.json"
   ],
   "id": "result:agentcountry:05-gas-grab.main",
   "type": "result",
   "title": "Result: 05-gas-grab/main (24 runs)",
   "summary": "24 runs of research/questions/05-gas-grab/main.json. Main plan. When Europe's LNG demand jumps (a stand-in for lost Russian pipeline gas in 2022), does a rich buyer that is served first push shortage onto spot-dependent South Asian importers (SASIA: Pakistan, Bangladesh and others; IND), and how much do term contracts protect them? LNG network 2021 (model change 3, product 271111), demand jump (change 7), priority sharing (change 5, set by the scenario setting 'rule'), term-contract shares (change 8).",
   "project": "agentcountry",
   "runs": 24,
   "manifest": "research/questions/05-gas-grab/output/main.manifest.json",
   "code_fingerprint": "789f2a149004ac47febc0e5dd5c4f3c6ea676d5d35a82e8f24eb447c55017ad1",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/05-gas-grab/scenario.js": "77901864a1facffde175e4b433a8f82751776e3bed5ab13944d1c2a261504a34"
   },
   "csv_sha256": "085121a2dc476b689511a0d0c24874b5a1ef315cba18c3c58a71112bf42ec30a",
   "finished": "2026-12-20T18:43:31.989Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/05-gas-grab/output/smoke.csv",
    "research/questions/05-gas-grab/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:05-gas-grab.smoke",
   "type": "result",
   "title": "Result: 05-gas-grab/smoke (2 runs)",
   "summary": "2 runs of research/questions/05-gas-grab/smoke.json. Software check only. Not a result. Two runs on the 2019 LNG network (production 'trade'): Europe's demand jumps, proRata vs priority, no term contracts.",
   "project": "agentcountry",
   "runs": 2,
   "manifest": "research/questions/05-gas-grab/output/smoke.manifest.json",
   "code_fingerprint": "789f2a149004ac47febc0e5dd5c4f3c6ea676d5d35a82e8f24eb447c55017ad1",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/05-gas-grab/scenario.js": "77901864a1facffde175e4b433a8f82751776e3bed5ab13944d1c2a261504a34"
   },
   "csv_sha256": "d3a0b2b84f99576594ba6ef9167baa58ccf454c467acfa7aa9125625e3a6408c",
   "finished": "2026-12-20T18:43:21.385Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/06-double-squeeze/output/main.csv",
    "research/questions/06-double-squeeze/output/main.manifest.json"
   ],
   "id": "result:agentcountry:06-double-squeeze.main",
   "type": "result",
   "title": "Result: 06-double-squeeze/main (576 runs)",
   "summary": "576 runs of research/questions/06-double-squeeze/main.json. Main plan. When two chokepoints close at the same time, is the extra crude-oil shortage in the model the sum of the shortages from closing each one alone, or more? Main pair: Strait of Hormuz (A) + Bab-el-Mandeb (B). Second pair, exploratory: Malacca (A) + Suez (B). Swept over year, data version, supplier switching, closure severity and closure length.",
   "project": "agentcountry",
   "runs": 576,
   "manifest": "research/questions/06-double-squeeze/output/main.manifest.json",
   "code_fingerprint": "d170c8004da085fd4038613447971516eed5392c9095b639f0cf3681e45720cf",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/06-double-squeeze/scenario.js": "03417db1a65bfea54153fdc2bdb30fa1cb4ef8d0e034b43187d06d7a9f2cdc99"
   },
   "csv_sha256": "21a1e6707155a4a075a6640349da12d7e2a5e29af2ab098cab7984fb45b6df3b",
   "finished": "2026-12-20T12:31:45.074Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/06-double-squeeze/output/smoke.csv",
    "research/questions/06-double-squeeze/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:06-double-squeeze.smoke",
   "type": "result",
   "title": "Result: 06-double-squeeze/smoke (8 runs)",
   "summary": "8 runs of research/questions/06-double-squeeze/smoke.json. Software check only. Not a result. Eight runs on the 2019 oil network to prove that a plan can sweep chokepoint closures (model change 2) through scenario.js: no closure, lane A alone, lane B alone, both at once, for two pairs of lanes.",
   "project": "agentcountry",
   "runs": 8,
   "manifest": "research/questions/06-double-squeeze/output/smoke.manifest.json",
   "code_fingerprint": "d170c8004da085fd4038613447971516eed5392c9095b639f0cf3681e45720cf",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/06-double-squeeze/scenario.js": "03417db1a65bfea54153fdc2bdb30fa1cb4ef8d0e034b43187d06d7a9f2cdc99"
   },
   "csv_sha256": "de68f6318e5516da7fac3598f32b802ddd804010773a7a44d54a7df8ae001c38",
   "finished": "2026-12-20T12:31:24.664Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/07-bloc-split/output/main.csv",
    "research/questions/07-bloc-split/output/main.manifest.json"
   ],
   "id": "result:agentcountry:07-bloc-split.main",
   "type": "result",
   "title": "Result: 07-bloc-split/main (192 runs)",
   "summary": "192 runs of research/questions/07-bloc-split/main.json. Main plan. For identical oil outages, does a two-bloc network (cross-bloc oil routes capped at their normal flow) change who runs short compared with one world? Blocs from a sourced list: West = nodes where most countries are on Russia's March 2022 'unfriendly countries' (sanctioning) list, East = Russia, everyone else unaligned (data/blocs.sanctions2022.json).",
   "project": "agentcountry",
   "runs": 192,
   "manifest": "research/questions/07-bloc-split/output/main.manifest.json",
   "code_fingerprint": "bfc2d0fcac0e2f408629794b9e8e8aef4d39564840b8c5fc3a81965509cafd65",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "5cc2dcece194918d3a56df9fc491da243b203c4a33fff46dee799c4e7df3c59d",
    "projects/agentcountry/simulation/js/model.js": "f58f45aa06943870a5b6492207636f07688ae653c7bf0ef5eaeed4ba8c2bee56",
    "projects/agentcountry/simulation/js/metrics.js": "990e174b91a658bd4e6af09fe3f4655cd659014d2d21ad175688dc52481c4e3c",
    "projects/agentcountry/simulation/js/oil-network.js": "538c1eb05711d49dcb5f2e5c58513cc928c895bce378aff67321a8778cd6c261",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "research/questions/07-bloc-split/data/blocs.assumed.json": "c264b63570695b1687edc8f35601dad92ecd1c87adf89ce77972e0d1374c9fe8",
    "research/questions/07-bloc-split/data/blocs.sanctions2022.json": "506b1ccd13e93e424fcfe719d64d2e4fe29ab3b360a1ea93e77245a52273fc56",
    "research/questions/07-bloc-split/scenario.js": "8870d12d42505acca75954f29c6cf029666c369eb2289ab3854367608b03cad5"
   },
   "csv_sha256": "9e185c562ddfc2e001ef63716add63ca22b69080284012e8cdff14cb3aa3dab2",
   "finished": "2026-12-20T07:41:57.045Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/07-bloc-split/output/smoke.csv",
    "research/questions/07-bloc-split/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:07-bloc-split.smoke",
   "type": "result",
   "title": "Result: 07-bloc-split/smoke (3 runs)",
   "summary": "3 runs of research/questions/07-bloc-split/smoke.json. Software check only. Not a result. Three runs of the same Russia shock (2019 network; version 4 software checks may use 2019 only) with the ASSUMED placeholder blocs off, capped and dropped, to prove scenario.js works.",
   "project": "agentcountry",
   "runs": 3,
   "manifest": "research/questions/07-bloc-split/output/smoke.manifest.json",
   "code_fingerprint": "bfc2d0fcac0e2f408629794b9e8e8aef4d39564840b8c5fc3a81965509cafd65",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "5cc2dcece194918d3a56df9fc491da243b203c4a33fff46dee799c4e7df3c59d",
    "projects/agentcountry/simulation/js/model.js": "f58f45aa06943870a5b6492207636f07688ae653c7bf0ef5eaeed4ba8c2bee56",
    "projects/agentcountry/simulation/js/metrics.js": "990e174b91a658bd4e6af09fe3f4655cd659014d2d21ad175688dc52481c4e3c",
    "projects/agentcountry/simulation/js/oil-network.js": "538c1eb05711d49dcb5f2e5c58513cc928c895bce378aff67321a8778cd6c261",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "research/questions/07-bloc-split/data/blocs.assumed.json": "c264b63570695b1687edc8f35601dad92ecd1c87adf89ce77972e0d1374c9fe8",
    "research/questions/07-bloc-split/data/blocs.sanctions2022.json": "506b1ccd13e93e424fcfe719d64d2e4fe29ab3b360a1ea93e77245a52273fc56",
    "research/questions/07-bloc-split/scenario.js": "8870d12d42505acca75954f29c6cf029666c369eb2289ab3854367608b03cad5"
   },
   "csv_sha256": "592a1a355725a31502befadf6d12c7d07316ff7f8762de727b1d990f3fea628f",
   "finished": "2026-12-20T07:40:23.021Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/07-bloc-split/output/smoke.sanctions.csv",
    "research/questions/07-bloc-split/output/smoke.sanctions.manifest.json"
   ],
   "id": "result:agentcountry:07-bloc-split.smoke.sanctions",
   "type": "result",
   "title": "Result: 07-bloc-split/smoke.sanctions (2 runs)",
   "summary": "2 runs of research/questions/07-bloc-split/smoke.sanctions.json. Software check only. Not a result. Two runs (blocs off and cap) of a Germany shock on the 2019 network with the SOURCED 2022 sanctions bloc list (blocList sanctions2022), to prove the new bloc file and columns work. Germany and 2019 are on purpose NOT in main.json, so this check says nothing about the main plan's shocks.",
   "project": "agentcountry",
   "runs": 2,
   "manifest": "research/questions/07-bloc-split/output/smoke.sanctions.manifest.json",
   "code_fingerprint": "bfc2d0fcac0e2f408629794b9e8e8aef4d39564840b8c5fc3a81965509cafd65",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "5cc2dcece194918d3a56df9fc491da243b203c4a33fff46dee799c4e7df3c59d",
    "projects/agentcountry/simulation/js/model.js": "f58f45aa06943870a5b6492207636f07688ae653c7bf0ef5eaeed4ba8c2bee56",
    "projects/agentcountry/simulation/js/metrics.js": "990e174b91a658bd4e6af09fe3f4655cd659014d2d21ad175688dc52481c4e3c",
    "projects/agentcountry/simulation/js/oil-network.js": "538c1eb05711d49dcb5f2e5c58513cc928c895bce378aff67321a8778cd6c261",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "research/questions/07-bloc-split/data/blocs.assumed.json": "c264b63570695b1687edc8f35601dad92ecd1c87adf89ce77972e0d1374c9fe8",
    "research/questions/07-bloc-split/data/blocs.sanctions2022.json": "506b1ccd13e93e424fcfe719d64d2e4fe29ab3b360a1ea93e77245a52273fc56",
    "research/questions/07-bloc-split/scenario.js": "8870d12d42505acca75954f29c6cf029666c369eb2289ab3854367608b03cad5"
   },
   "csv_sha256": "73113683695d5a4452f14a75a4e70491d27718090966cd2092c6766c9b19e007",
   "finished": "2026-12-20T07:40:23.193Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/08-nowhere-to-switch-test/output/main.csv",
    "research/questions/08-nowhere-to-switch-test/output/main.manifest.json"
   ],
   "id": "result:agentcountry:08-nowhere-to-switch-test.main",
   "type": "result",
   "title": "Result: 08-nowhere-to-switch-test/main (12 runs)",
   "summary": "12 runs of research/questions/08-nowhere-to-switch-test/main.json. Main plan. When China cuts exports of a product it dominates and other sellers can grow only a little, how much of the cut becomes shortage elsewhere, and how much do stocks and room to grow help? Run on HS 811292 (model change 3), which BUNDLES gallium with six other metals and is NOT gallium; export-only shock (change 6); routeGrowth as the cap on how far other sellers' routes can grow.",
   "project": "agentcountry",
   "runs": 12,
   "manifest": "research/questions/08-nowhere-to-switch-test/output/main.manifest.json",
   "code_fingerprint": "b17d124728b564a55fcabb3aa74584bed6f63d2b340b23df0924ca806a178934",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/08-nowhere-to-switch-test/scenario.js": "0bfe20183208194e3baf93bbb1fedee25d14f060fc182ddfd146411ad338e2ec"
   },
   "csv_sha256": "fbf675fd8405522034aaf97927d82f032e63eccd57eba6fb1aded681556ffe9c",
   "finished": "2026-12-20T18:43:32.895Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/08-nowhere-to-switch-test/output/smoke.csv",
    "research/questions/08-nowhere-to-switch-test/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:08-nowhere-to-switch-test.smoke",
   "type": "result",
   "title": "Result: 08-nowhere-to-switch-test/smoke (2 runs)",
   "summary": "2 runs of research/questions/08-nowhere-to-switch-test/smoke.json. Software check only. Not a result. Two runs on the 2019 HS 811292 network (a bundle of seven metals, not gallium): a Chinese export cut, two route-growth caps.",
   "project": "agentcountry",
   "runs": 2,
   "manifest": "research/questions/08-nowhere-to-switch-test/output/smoke.manifest.json",
   "code_fingerprint": "b17d124728b564a55fcabb3aa74584bed6f63d2b340b23df0924ca806a178934",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/08-nowhere-to-switch-test/scenario.js": "0bfe20183208194e3baf93bbb1fedee25d14f060fc182ddfd146411ad338e2ec"
   },
   "csv_sha256": "80d8a751d781b96424d363e55c6872fda52ab90754d08dd604826864911d1250",
   "finished": "2026-12-20T18:43:21.667Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/10-fertilizer-ripple/output/main.csv",
    "research/questions/10-fertilizer-ripple/output/main.manifest.json"
   ],
   "id": "result:agentcountry:10-fertilizer-ripple.main",
   "type": "result",
   "title": "Result: 10-fertilizer-ripple/main (8 runs)",
   "summary": "8 runs of research/questions/10-fertilizer-ripple/main.json. Main plan, FIRST PART of the question only. A full closure of the Strait of Hormuz on the urea network (model change 3, product 310210; change 2, closures): which places run short of urea, including places that buy little urea from the Gulf, and (as an analysis-side stand-in for the missing crop link) which places are exposed through the places they buy rice and wheat from. The crop-yield link itself is NOT in the model.",
   "project": "agentcountry",
   "runs": 8,
   "manifest": "research/questions/10-fertilizer-ripple/output/main.manifest.json",
   "code_fingerprint": "c75ea4325b967f4b92189d19c1484a6d0972a0a085ed3dc0c6aec2512457b702",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/10-fertilizer-ripple/scenario.js": "3669104369ec3f4ad56f283b98d245465bd8ca037eeeb6962f3ebbaf44941a86"
   },
   "csv_sha256": "ff5ef5bd5dafeec10ce7faacfe0bbd688c2d82e11df427a2e57524679b4cda7d",
   "finished": "2026-12-20T18:43:33.620Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/10-fertilizer-ripple/output/smoke.csv",
    "research/questions/10-fertilizer-ripple/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:10-fertilizer-ripple.smoke",
   "type": "result",
   "title": "Result: 10-fertilizer-ripple/smoke (1 runs)",
   "summary": "1 runs of research/questions/10-fertilizer-ripple/smoke.json. Software check only. Not a result. One run on the 2019 urea network: full Hormuz closure for 3 months.",
   "project": "agentcountry",
   "runs": 1,
   "manifest": "research/questions/10-fertilizer-ripple/output/smoke.manifest.json",
   "code_fingerprint": "c75ea4325b967f4b92189d19c1484a6d0972a0a085ed3dc0c6aec2512457b702",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "920b57f778170f10e06e326da8e1c0f8c666f46e12d8cfaec485da3a33261d19",
    "projects/agentcountry/simulation/js/model.js": "1b5477da2ee56832c2444b8edfa1bcf34ad8b5e3728c0cb91670cd558decc9fd",
    "projects/agentcountry/simulation/js/metrics.js": "fe0e335447ef3b488808dc9edc4a5b2ccd8e83d7eb4db4eb04e8562a8b05d475",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "projects/agentcountry/simulation/js/network.js": "b0da9bdb70ad4d04a5a706bf3cb866cc12e6ab713f3310a6539dbb8ce33d2adf",
    "projects/agentcountry/simulation/js/data/1006-usda_psd.js": "9da687b1d8060074b8eefdb56bbed3602fa63e923068650bb16914d7b8872342",
    "projects/agentcountry/simulation/js/data/1006-faostat.js": "156bd2cc9fb8ffcfa2279e12dcd4c7825fe767910e3e2978ef783757e8ced5c1",
    "projects/agentcountry/simulation/js/data/1001-usda_psd.js": "da8253c6537fee35eddefff55f401778df1f24d7460dff1124090fb3b21f3afa",
    "projects/agentcountry/simulation/js/data/1001-faostat.js": "1a335ed034b053ed758a0aa62eb5828b5db34b2ff48a381d84cf51b0302dd471",
    "projects/agentcountry/simulation/js/data/271111-jodi_gas.js": "6f2b5766e2d9eb7b226ff215bf29b7a6af0348980ec842702d9b7992173e0724",
    "projects/agentcountry/simulation/js/data/271111-trade.js": "fde78f7f0c6249d64393de0d70d9c6ceb65eff3048860489aff4691d97335ccc",
    "projects/agentcountry/simulation/js/data/310210-trade.js": "583f9c3b15961ae498f744f74769423fdf33614a04dcb677a071919bb628efda",
    "projects/agentcountry/simulation/js/data/310420-trade.js": "4a099ab7becbc96dba1aa5531b2a003756b699b483b25a993174b0328a72a675",
    "projects/agentcountry/simulation/js/data/811292-trade.js": "76cb67e3bde7540d6242ec75205e855ab6e063465fda96090b2c8727a561696d",
    "research/questions/10-fertilizer-ripple/scenario.js": "3669104369ec3f4ad56f283b98d245465bd8ca037eeeb6962f3ebbaf44941a86"
   },
   "csv_sha256": "1a3f9314257044f9a535d3488a7403add1b66360cd542f70a61df8237034ce7c",
   "finished": "2026-12-20T18:43:21.932Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/also-considered/exposure-scorecard/output/main.csv",
    "research/questions/also-considered/exposure-scorecard/output/main.manifest.json"
   ],
   "id": "result:agentcountry:exposure-scorecard.main",
   "type": "result",
   "title": "Result: exposure-scorecard/main (96 runs)",
   "summary": "96 runs of research/questions/also-considered/exposure-scorecard/main.json. Main plan. Which simple exposure index best predicts which places the MODEL hurts when a chokepoint closes? Each of the 8 tagged chokepoint lanes is fully closed in turn (model change 2), for 1 month or 6 months, and each place's simulated damage is compared with two indices worked out from the normal network alone: use exposure (imports through the lane / normal use) and import exposure (imports through the lane / all imports).",
   "project": "agentcountry",
   "runs": 96,
   "manifest": "research/questions/also-considered/exposure-scorecard/output/main.manifest.json",
   "code_fingerprint": "694867af4dd793d8c895dc5c0717ae891ec8347c9a221fcc5da0c1e101b8bccb",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/also-considered/exposure-scorecard/scenario.js": "875775c9cccb07077b207bad0298469597d53b4288b72a83d4039c16e7020b92"
   },
   "csv_sha256": "9733dcb87858a235f07d4c923e681905a77bc325a086e11d0d00fb6899daf567",
   "finished": "2026-12-20T08:21:57.025Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/also-considered/exposure-scorecard/output/smoke.csv",
    "research/questions/also-considered/exposure-scorecard/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:exposure-scorecard.smoke",
   "type": "result",
   "title": "Result: exposure-scorecard/smoke (2 runs)",
   "summary": "2 runs of research/questions/also-considered/exposure-scorecard/smoke.json. Software check only. Not a result. Two runs on the 2019 oil network (software checks may use 2019 only) to prove that scenario.js turns the scalar settings lane and closeMonths into a closure (model change 2) and writes its extra columns. The AI looked only at the column names and the row count before writing main.json.",
   "project": "agentcountry",
   "runs": 2,
   "manifest": "research/questions/also-considered/exposure-scorecard/output/smoke.manifest.json",
   "code_fingerprint": "694867af4dd793d8c895dc5c0717ae891ec8347c9a221fcc5da0c1e101b8bccb",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/also-considered/exposure-scorecard/scenario.js": "875775c9cccb07077b207bad0298469597d53b4288b72a83d4039c16e7020b92"
   },
   "csv_sha256": "0b2e852f21f074d3ec3559d4805b5365b1b3b165bf15afe1648682aa124e214e",
   "finished": "2026-12-20T08:20:52.920Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "projects/agentcountry/experiments/output/main_v4.csv",
    "projects/agentcountry/experiments/output/main_v4.manifest.json",
    "projects/agentcountry/results/agentcountry-v4/RESULTS.md"
   ],
   "id": "result:agentcountry:main_v4",
   "type": "result",
   "title": "Result: agentcountry/main_v4 (864 runs)",
   "summary": "864 runs of main_v4. By the plan rules the hypothesis is supported, narrowly: D positive in 136/162 (84.0%), USA only 28/54; MEAST 54/54. Model is an unvalidated prototype: not a real-world finding.",
   "project": "agentcountry",
   "runs": 864,
   "manifest": "projects/agentcountry/experiments/output/main_v4.manifest.json",
   "code_fingerprint": "2dce47f1a5bbf6d39e193e4655fee260ca120c76d18d1b85b97ee77325ab95dc",
   "code_files": {
    "simulation/js/model.js": "f58f45aa06943870a5b6492207636f07688ae653c7bf0ef5eaeed4ba8c2bee56",
    "simulation/js/metrics.js": "990e174b91a658bd4e6af09fe3f4655cd659014d2d21ad175688dc52481c4e3c",
    "simulation/js/oil-network.js": "538c1eb05711d49dcb5f2e5c58513cc928c895bce378aff67321a8778cd6c261",
    "simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1"
   },
   "csv_sha256": "4d798024f8916edc739cae77a8948f2e064b5d1be1a91f2b1398269876494fd7",
   "finished": "2026-12-20T07:37:58.658Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/also-considered/narrow-canal/output/main.csv",
    "research/questions/also-considered/narrow-canal/output/main.manifest.json"
   ],
   "id": "result:agentcountry:narrow-canal.main",
   "type": "result",
   "title": "Result: narrow-canal/main (216 runs)",
   "summary": "216 runs of research/questions/also-considered/narrow-canal/main.json. Main plan. In the MODEL, how does a throughput cap on a chokepoint lane (like the 2023-24 Panama drought limits) differ from a full closure in how much shortage there is and who carries it, when both block the same amount of the lane's normal flow? And does the rule a short seller uses to share its exports (model change 5) change who carries it? Lanes: Panama, Suez, Malacca. Cuts of 100% (full closure, 3 months), 75% (4 months), 50% (6 months) and 25% (12 months) of the lane's normal flow: each blocks 3 lane-flow-months.",
   "project": "agentcountry",
   "runs": 216,
   "manifest": "research/questions/also-considered/narrow-canal/output/main.manifest.json",
   "code_fingerprint": "2f055bcf87b1ff8f0a562088cc9f906bccc28c3d2986f68f232b94205eb472d7",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/also-considered/narrow-canal/scenario.js": "ea06c6113960234aa918e2cbfe06fb0160f596b511bfc55f7ababfc8260087fc"
   },
   "csv_sha256": "8aea7d6c04841eccbd2fa083d1e32d957481f5b8acaabef17968a5f8f4a60f3d",
   "finished": "2026-12-20T08:26:13.055Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "research/questions/also-considered/narrow-canal/output/smoke.csv",
    "research/questions/also-considered/narrow-canal/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:narrow-canal.smoke",
   "type": "result",
   "title": "Result: narrow-canal/smoke (4 runs)",
   "summary": "4 runs of research/questions/also-considered/narrow-canal/smoke.json. Software check only. Not a result. Four runs on the 2019 oil network (software checks may use 2019 only) to prove that scenario.js turns lane, laneCut and blockedMonths into a closure (model change 2) with the converted severity, that allocation (model change 5) can be set with it, and that the extra columns are written. The AI looked only at the column names, the row count and the closeMonths / closureSeverity columns (which come from the settings, not from the simulation) before writing main.json.",
   "project": "agentcountry",
   "runs": 4,
   "manifest": "research/questions/also-considered/narrow-canal/output/smoke.manifest.json",
   "code_fingerprint": "2f055bcf87b1ff8f0a562088cc9f906bccc28c3d2986f68f232b94205eb472d7",
   "code_files": {
    "lab/adapters/agentcountry.js": "e7e6add3562c4697fc51e5b55d8c2fe8282c4fcc554b71356749ef4ac18c3d81",
    "projects/agentcountry/simulation/tools/experiment.js": "033ca0ba33aee7abec87e1d3301b5d1b33bef1558fd4ba888af7b5a6bdfe1bba",
    "projects/agentcountry/simulation/js/model.js": "873788c03951e44e102b90dd28f7e1efe51fbac0078493ad364ee878e92e3476",
    "projects/agentcountry/simulation/js/metrics.js": "2844b5c5942bb609505f8137cd341bb978589c3310925f54310fec33b7e64caf",
    "projects/agentcountry/simulation/js/oil-network.js": "368159a4056db106cc55a91844e02ba0c7573ddf2867a0e71929fd33edad2957",
    "projects/agentcountry/simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "projects/agentcountry/simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "projects/agentcountry/simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "projects/agentcountry/simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1",
    "projects/agentcountry/simulation/js/route-tags.js": "6eba5c0e81a3a5fb85b7fabf84ec22fbd94ad705a5baa45b74277fb632ec2705",
    "research/questions/also-considered/narrow-canal/scenario.js": "ea06c6113960234aa918e2cbfe06fb0160f596b511bfc55f7ababfc8260087fc"
   },
   "csv_sha256": "d54a8b77d50a09ef58524a505940c7f80e43280313cc0396ec2bf6c4effe0ef7",
   "finished": "2026-12-20T08:25:24.437Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "projects/agentcountry/experiments/output/sensitivity_v4.csv",
    "projects/agentcountry/experiments/output/sensitivity_v4.manifest.json",
    "projects/agentcountry/results/agentcountry-v4/RESULTS.md"
   ],
   "id": "result:agentcountry:sensitivity_v4",
   "type": "result",
   "title": "Result: agentcountry/sensitivity_v4 (416 runs)",
   "summary": "416 runs of sensitivity_v4. 15 of 104 comparisons change sign vs the unchanged case (5 positive-to-negative), most with spareShare; its keeps-the-same-sign hypothesis does not hold. Prototype only.",
   "project": "agentcountry",
   "runs": 416,
   "manifest": "projects/agentcountry/experiments/output/sensitivity_v4.manifest.json",
   "code_fingerprint": "2dce47f1a5bbf6d39e193e4655fee260ca120c76d18d1b85b97ee77325ab95dc",
   "code_files": {
    "simulation/js/model.js": "f58f45aa06943870a5b6492207636f07688ae653c7bf0ef5eaeed4ba8c2bee56",
    "simulation/js/metrics.js": "990e174b91a658bd4e6af09fe3f4655cd659014d2d21ad175688dc52481c4e3c",
    "simulation/js/oil-network.js": "538c1eb05711d49dcb5f2e5c58513cc928c895bce378aff67321a8778cd6c261",
    "simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "simulation/js/oil-data-v4.js": "9dc28bc035ed55461edd87123864eba07ffd71572561cea8d5768093819c08ae",
    "simulation/js/data-issues.js": "9695b21680c5e07bace494813f5900f5bb1016139603dd6bf26ec515c43345b9",
    "simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1"
   },
   "csv_sha256": "d90b8f09db9bc23c90062d1be590ceb91fb2bb41893170eeba7788b89bd40ed5",
   "finished": "2026-12-20T07:37:49.593Z",
   "last_updated": "2026-12-20"
  },
  {
   "status": "not_validated",
   "paths": [
    "projects/agentcountry/experiments/output/smoke.csv",
    "projects/agentcountry/experiments/output/smoke.manifest.json"
   ],
   "id": "result:agentcountry:smoke",
   "type": "result",
   "title": "Result: agentcountry/smoke (3 runs)",
   "summary": "3 runs of projects/agentcountry/experiments/smoke.json. Software check only. Three runs to prove the runner works. Not a result.",
   "project": "agentcountry",
   "runs": 3,
   "manifest": "projects/agentcountry/experiments/output/smoke.manifest.json",
   "code_fingerprint": "287c99d72f8b1d41afd6be05237c260c69fc834fad5dcc1ba05ccca140a6b5db",
   "code_files": {
    "simulation/js/model.js": "cb2d7a4451ef5cbd7a6c5cf334a2071c4b6ca06c6775d8140d2c087699716b62",
    "simulation/js/metrics.js": "5bb396789a5c5ba8579c1a80dfea832a4359b436444d8d5f4f33876c44dda14d",
    "simulation/js/oil-network.js": "eb0d3394504674e1172d3792ad45f2dbc414c1385cccb4edf63b54cc8807ce4e",
    "simulation/js/oil-data.js": "e5164fe21ede628169cd5e8735b8252f9203da157b85afd6bbd50ba8c58fa507",
    "simulation/js/geography.js": "4602b0285e074a9763c373d4f75cb71a6aba1be2a8bd020102287e24296b1ce1"
   },
   "csv_sha256": "8a90aae528824a355ee330982923ab74199600cf35fc0a8089ddf5274800e3d4",
   "finished": "2026-12-19T21:09:47.931Z",
   "last_updated": "2026-12-19"
  },
  {
   "last_updated": "2026-12-19",
   "id": "validation:_template:event",
   "type": "validation_event",
   "title": "Template validation (empty example)",
   "summary": "Shows the shape of a validation test; a toy has nothing real to test against.",
   "status": "planned",
   "project": "_template",
   "paths": [
    "projects/_template/validation/README.md",
    "projects/_template/validation/event.json"
   ]
  },
  {
   "status": "failed",
   "paths": [
    "research/questions/02-rice-ban-replay/validation/README.md",
    "research/questions/02-rice-ban-replay/RESULTS.md"
   ],
   "id": "validation:agentcountry:02-india-rice-ban-2023",
   "type": "validation_event",
   "title": "India rice export restrictions July 2023 - Sept 2024 (BACI import changes 2022 -> 2023-24)",
   "summary": "Real-event test for rice, rules written before the run: the model FAILED (best rule beat the exposure baseline in 2 of 8 cells; 5 needed). First real-event test for any agentcountry product.",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "failed",
   "paths": [
    "research/questions/05-gas-grab/validation/README.md",
    "research/questions/05-gas-grab/RESULTS.md"
   ],
   "id": "validation:agentcountry:05-lng-2022",
   "type": "validation_event",
   "title": "LNG 2022: Europe +65%, India+Pakistan+Bangladesh -18% (EIA)",
   "summary": "Check written before the run: South Asia imports must fall 9-36% in more than half the 65%-jump runs. Model FAILED narrowly (6 of 12).",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "validation:agentcountry:event",
   "type": "validation_event",
   "title": "Test against one real production loss (event NOT chosen yet)",
   "summary": "Does the model beat 'nothing changes' and 'proportional loss' at predicting which places' imports fell? Event must be chosen and committed first.",
   "status": "planned",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/validation/README.md",
    "projects/agentcountry/validation/event.json"
   ]
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:black-sea-grain-2022",
   "type": "validation_event",
   "title": "Black Sea Grain Initiative (July 2022-July 2023)",
   "summary": "Deal that reopened Ukrainian grain exports by sea.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:critical-minerals-2025",
   "type": "validation_event",
   "title": "2025 critical-mineral panic buying",
   "summary": "Stockpiling of critical minerals in 2025.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:ever-given-2021",
   "type": "validation_event",
   "title": "Ever Given blocks the Suez Canal (March 2021)",
   "summary": "Six-day canal blockage.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:food-ban-waves",
   "type": "validation_event",
   "title": "Food export-ban waves: 2007-08 rice, 2010-11 wheat, 2022",
   "summary": "Rounds of food export restrictions, recorded by the IFPRI tracker.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:gallium-controls-2023",
   "type": "validation_event",
   "title": "China gallium export controls (2023-26)",
   "summary": "Licensing from 2023; exports fell about 94% in 2025.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:graphite-rare-earths-2023",
   "type": "validation_event",
   "title": "China graphite and rare-earth export controls (2023-25)",
   "summary": "Licensing of graphite (2023) and rare earths.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:hormuz-2026",
   "type": "validation_event",
   "title": "2026 Strait of Hormuz closure",
   "summary": "Closed 28 February 2026; crude, LNG and fertilizer cargoes collapsed.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:iea-release-2026",
   "type": "validation_event",
   "title": "IEA 400 mb coordinated oil stock release (March 2026)",
   "summary": "Largest IEA stock release ever, agreed 11 March 2026.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:india-rice-ban-2023",
   "type": "validation_event",
   "title": "India non-basmati rice export ban (July 2023)",
   "summary": "India stopped most rice exports; who went short afterwards is known.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:lng-crunch-2022",
   "type": "validation_event",
   "title": "2022 LNG crunch (Europe vs South Asia)",
   "summary": "Europe outbid Pakistan, Bangladesh and India for spot LNG.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:panama-drought-2023",
   "type": "validation_event",
   "title": "Panama Canal drought (2023-24)",
   "summary": "Transit limits during low water.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:potash-2022",
   "type": "validation_event",
   "title": "2022 Russia/Belarus potash shock",
   "summary": "Fertilizer supply loss after sanctions on Belarus and Russia.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:red-sea-2024",
   "type": "validation_event",
   "title": "Red Sea shipping attacks (2024 onward)",
   "summary": "Ships avoided the Red Sea and Suez; attacks resumed in 2026.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:russia-connector-trade-2022",
   "type": "validation_event",
   "title": "Russia 2022 trade through connector countries",
   "summary": "Exports to Armenia, Kazakhstan, Kyrgyzstan rose as direct trade with Russia fell.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:russia-oil-2022",
   "type": "validation_event",
   "title": "Russia 2022 oil reallocation",
   "summary": "Russian crude moved from Europe to India, China and Turkey after sanctions.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:russia-swift-2022",
   "type": "validation_event",
   "title": "Russia SWIFT removals (2022)",
   "summary": "Rounds of Russian banks cut from SWIFT.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:sanctions-db-episodes",
   "type": "validation_event",
   "title": "Sanctions episodes in the Global Sanctions Database",
   "summary": "Many past sanctions cases to test against, not a single event.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:sunflower-palm-2022",
   "type": "validation_event",
   "title": "2022 sunflower oil loss and Indonesia palm oil ban",
   "summary": "Vegetable-oil supply shocks in 2022.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "proposed",
   "paths": [
    "research/questions.json",
    "research/open-questions.md"
   ],
   "id": "validation:urals-discount-2023",
   "type": "validation_event",
   "title": "Urals crude discount (2023)",
   "summary": "Price gap between Russian Urals and Brent under the price cap.",
   "last_updated": "2026-12-19"
  },
  {
   "last_updated": "2026-12-19",
   "id": "person:pranav",
   "type": "person",
   "title": "Pranav",
   "summary": "Runs Atreya Labs (part of Atreya Group); lead of agentcountry and the template.",
   "status": "active",
   "paths": [
    "README.md",
    "projects/agentcountry/lab.json"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "agent:claude-code",
   "type": "agent",
   "title": "Claude Code (Claude Opus 5.5)",
   "summary": "AI coding agent; wrote most agentcountry code and this lab scaffold. Every session is logged.",
   "status": "active",
   "paths": [
    "projects/agentcountry/docs/ai-use-log.md",
    "docs/ai-use-log.md",
    "AGENTS.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "agent:github-copilot",
   "type": "agent",
   "title": "GitHub Copilot",
   "summary": "Wrote agentcountry's BACI crude-oil scripts and the PHASE3 documents (2026-12-17).",
   "status": "retired",
   "paths": [
    "projects/agentcountry/docs/ai-use-log.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:audit-d1",
   "type": "decision",
   "title": "D1: Remove the switching cliff (B1)",
   "summary": "Fix proposed by the data and model audit; waiting for Pranav's decision.",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/docs/DATA_MODEL_AUDIT.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:audit-d2",
   "type": "decision",
   "title": "D2: Spare capacity per place, none for the disrupted place (B2)",
   "summary": "Fix proposed by the data and model audit; waiting for Pranav's decision.",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/docs/DATA_MODEL_AUDIT.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:audit-d3",
   "type": "decision",
   "title": "D3: Deal with Turkey and Taiwan trade problems (B3)",
   "summary": "Fix proposed by the data and model audit; waiting for Pranav's decision.",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/docs/DATA_MODEL_AUDIT.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:audit-d4",
   "type": "decision",
   "title": "D4: Two data versions for 'price too high' and 'missing' rows (B4)",
   "summary": "Fix proposed by the data and model audit; waiting for Pranav's decision.",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/docs/DATA_MODEL_AUDIT.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:audit-d5",
   "type": "decision",
   "title": "D5: Fix the 'no crude use' label (B5)",
   "summary": "Fix proposed by the data and model audit; waiting for Pranav's decision.",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/docs/DATA_MODEL_AUDIT.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:audit-d6",
   "type": "decision",
   "title": "D6: Reject unknown setting names (B7)",
   "summary": "Fix proposed by the data and model audit; waiting for Pranav's decision.",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/docs/DATA_MODEL_AUDIT.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:audit-d7",
   "type": "decision",
   "title": "D7: Redesign the main grid (B7)",
   "summary": "Fix proposed by the data and model audit; waiting for Pranav's decision.",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/docs/DATA_MODEL_AUDIT.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:audit-d8",
   "type": "decision",
   "title": "D8: Replace the skipped test",
   "summary": "Fix proposed by the data and model audit; waiting for Pranav's decision.",
   "status": "open",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/docs/DATA_MODEL_AUDIT.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:exporthit-off",
   "type": "decision",
   "title": "exportHit is off for oil",
   "summary": "Version 2 cut a disrupted seller's exports twice; that fits a closed port, not lost production.",
   "status": "accepted",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/README.md",
    "projects/agentcountry/simulation/js/oil-network.js"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:hypothesis-gate",
   "type": "decision",
   "title": "Main runs need a written hypothesis first",
   "summary": "experiment.js refuses main.json while 'hypothesis' is empty, so nobody can choose it after seeing results.",
   "status": "accepted",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/experiments/main.json",
    "projects/agentcountry/simulation/tools/experiment.js"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:keep-switching-below-100",
   "type": "decision",
   "title": "Use 80% switching or less in experiments",
   "summary": "At exactly 100% switching a buyer that moved every order away retries the failed seller.",
   "status": "accepted",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/README.md"
   ]
  },
  {
   "status": "open",
   "paths": [
    "research/MODEL_CHANGES.md",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "decision:agentcountry:mc1-multi-target",
   "type": "decision",
   "title": "Model change 1: several targets in one shock",
   "summary": "Let one shock hit several nodes at once (alsoTargets), so Gulf-wide, multi-ban and multi-sanction scenarios can run. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject.",
   "project": "agentcountry",
   "order": 1,
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "research/MODEL_CHANGES.md",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "decision:agentcountry:mc2-chokepoint-tags",
   "type": "decision",
   "title": "Model change 2: chokepoint tags on routes and route closures",
   "summary": "Tag each route with the sea lanes it crosses and let a closure cut tagged routes mid-run, without cutting production. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject.",
   "project": "agentcountry",
   "order": 2,
   "last_updated": "2026-12-20"
  },
  {
   "status": "done",
   "paths": [
    "research/MODEL_CHANGES.md",
    "projects/agentcountry/docs/model-changes-overnight.md",
    "projects/agentcountry/simulation/js/network.js"
   ],
   "id": "decision:agentcountry:mc3-commodities",
   "type": "decision",
   "title": "Model change 3: new commodities",
   "summary": "Built 20 Dec 2026 (afternoon) by Claude after Pranav uploaded the data: product and production settings (default 270900, byte-identical for every existing plan), buildNetwork, src/build_product_network.py for rice, wheat (FAOSTAT or USDA PSD), LNG (JODI-Gas or trade), urea, potash and HS 811292 (trade rule, ASSUMED), per-product units and grades, tests. Pranav still to accept or reject, like changes 1-8.",
   "project": "agentcountry",
   "order": 3,
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "research/MODEL_CHANGES.md",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "decision:agentcountry:mc4-stocks-release",
   "type": "decision",
   "title": "Model change 4: per-country stocks and a stock-release rule",
   "summary": "Stock days per country (for example from JODI) and a rule that lets holders release stocks onto the market. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject.",
   "project": "agentcountry",
   "order": 4,
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "research/MODEL_CHANGES.md",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "decision:agentcountry:mc5-allocation-rule",
   "type": "decision",
   "title": "Model change 5: swappable allocation rule",
   "summary": "Choose how a short seller shares out its exports (pro-rata today; history, priority, need-first). To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject.",
   "project": "agentcountry",
   "order": 5,
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "research/MODEL_CHANGES.md",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "decision:agentcountry:mc6-export-ban-rule",
   "type": "decision",
   "title": "Model change 6: export-only shocks and an export-ban trigger rule",
   "summary": "Cut exports without cutting production, and let countries start bans when short or when k peers have banned. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject.",
   "project": "agentcountry",
   "order": 6,
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "research/MODEL_CHANGES.md",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "decision:agentcountry:mc7-demand-shock",
   "type": "decision",
   "title": "Model change 7: demand shocks",
   "summary": "Let a node's demand jump during a run (demand is fixed today), with production still worked out from normal demand. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject.",
   "project": "agentcountry",
   "order": 7,
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "research/MODEL_CHANGES.md",
    "projects/agentcountry/docs/model-changes-overnight.md"
   ],
   "id": "decision:agentcountry:mc8-term-contracts",
   "type": "decision",
   "title": "Model change 8: term-contract shares",
   "summary": "A share of each route's normal flow is a contract that is served first and cannot be switched. To do in the agentcountry repo after migration. Implemented overnight 20 Dec 2026 by Claude on branch overnight/model-changes, off by default; Pranav to accept or reject.",
   "project": "agentcountry",
   "order": 8,
   "last_updated": "2026-12-20"
  },
  {
   "status": "accepted",
   "paths": [
    "MIGRATION.md",
    "scripts/import-agentcountry.sh"
   ],
   "id": "decision:agentcountry:migrate-with-history",
   "type": "decision",
   "title": "Move agentcountry into atreya-labs with its full Git history",
   "summary": "For now projects/agentcountry is a snapshot; once current agentcountry work is pushed, scripts/import-agentcountry.sh brings in the real repo via git subtree.",
   "project": "agentcountry",
   "last_updated": "2026-12-19"
  },
  {
   "status": "open",
   "paths": [
    "papers/01-stockpile-shuffle/main.tex",
    "papers/01-stockpile-shuffle/main.pdf",
    "papers/01-stockpile-shuffle/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-01-stockpile-shuffle",
   "type": "decision",
   "title": "Publish paper draft: 01 Stockpile Shuffle",
   "summary": "AI-drafted paper (papers/01-stockpile-shuffle/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "papers/02-rice-ban-replay/main.tex",
    "papers/02-rice-ban-replay/main.pdf",
    "papers/02-rice-ban-replay/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-02-rice-ban-replay",
   "type": "decision",
   "title": "Publish paper draft: 02 Rice Ban Replay",
   "summary": "AI-drafted paper (papers/02-rice-ban-replay/), every number rechecked by a script from the raw outputs; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-21"
  },
  {
   "status": "open",
   "paths": [
    "papers/03-clock-runs-out/main.tex",
    "papers/03-clock-runs-out/main.pdf",
    "papers/03-clock-runs-out/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-03-clock-runs-out",
   "type": "decision",
   "title": "Publish paper draft: 03 Clock Runs Out",
   "summary": "AI-drafted paper (papers/03-clock-runs-out/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "papers/04-ban-domino/main.tex",
    "papers/04-ban-domino/main.pdf",
    "papers/04-ban-domino/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-04-ban-domino",
   "type": "decision",
   "title": "Publish paper draft: 04 Ban Domino",
   "summary": "AI-drafted paper (papers/04-ban-domino/), every number rechecked by a script from the raw outputs; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-21"
  },
  {
   "status": "open",
   "paths": [
    "papers/05-gas-grab/main.tex",
    "papers/05-gas-grab/main.pdf",
    "papers/05-gas-grab/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-05-gas-grab",
   "type": "decision",
   "title": "Publish paper draft: 05 Gas Grab",
   "summary": "AI-drafted paper (papers/05-gas-grab/), every number rechecked by a script from the raw outputs; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-21"
  },
  {
   "status": "open",
   "paths": [
    "papers/06-double-squeeze/main.tex",
    "papers/06-double-squeeze/main.pdf",
    "papers/06-double-squeeze/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-06-double-squeeze",
   "type": "decision",
   "title": "Publish paper draft: 06 Double Squeeze",
   "summary": "AI-drafted paper (papers/06-double-squeeze/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "papers/07-bloc-split/main.tex",
    "papers/07-bloc-split/main.pdf",
    "papers/07-bloc-split/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-07-bloc-split",
   "type": "decision",
   "title": "Publish paper draft: 07 Bloc Split",
   "summary": "AI-drafted paper (papers/07-bloc-split/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "status": "open",
   "paths": [
    "papers/08-nowhere-to-switch-test/main.tex",
    "papers/08-nowhere-to-switch-test/main.pdf",
    "papers/08-nowhere-to-switch-test/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-08-nowhere-to-switch-test",
   "type": "decision",
   "title": "Publish paper draft: 08 Nowhere to Switch (HS 811292, not gallium)",
   "summary": "AI-drafted paper (papers/08-nowhere-to-switch-test/), every number rechecked by a script from the raw outputs; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-21"
  },
  {
   "status": "open",
   "paths": [
    "papers/10-fertilizer-ripple/main.tex",
    "papers/10-fertilizer-ripple/main.pdf",
    "papers/10-fertilizer-ripple/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-10-fertilizer-ripple",
   "type": "decision",
   "title": "Publish paper draft: 10 Fertilizer Ripple (urea part only)",
   "summary": "AI-drafted paper (papers/10-fertilizer-ripple/), every number rechecked by a script from the raw outputs; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-21"
  },
  {
   "status": "open",
   "paths": [
    "papers/agentcountry-v4/main.tex",
    "papers/agentcountry-v4/main.pdf",
    "papers/agentcountry-v4/NUMBERS_CHECK.md"
   ],
   "id": "decision:agentcountry:publish-paper-agentcountry-v4",
   "type": "decision",
   "title": "Publish paper draft: agentcountry v4 main experiment",
   "summary": "AI-drafted paper (papers/agentcountry-v4/), numbers checked by a separate AI session; Pranav to read, edit and decide whether and where to post",
   "project": "agentcountry",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:agentcountry:real-network",
   "type": "decision",
   "title": "Use the real 2017-2024 oil network (version 3)",
   "summary": "The page and experiments now use BACI/EIA crude-oil data; the synthetic network stays as an option.",
   "status": "accepted",
   "project": "agentcountry",
   "paths": [
    "projects/agentcountry/simulation/README.md"
   ]
  },
  {
   "status": "open",
   "paths": [
    "scripts/sync-papers.sh",
    "papers/all/README.md",
    "lab/tests/papers.test.js"
   ],
   "id": "decision:lab:paper-copies",
   "type": "decision",
   "title": "Paper PDFs: one source, synced copies",
   "summary": "papers/<name>/main.pdf is the source; scripts/sync-papers.sh copies it to papers/all/ and to each folder as paper.pdf; lab/tests/papers.test.js checks they match",
   "last_updated": "2026-12-21"
  },
  {
   "status": "accepted",
   "paths": [
    "lab/run.js",
    "scripts/new-workspace.sh",
    ".github/workflows/questions.yml",
    "README.md"
   ],
   "id": "decision:lab:run-questions-together",
   "type": "decision",
   "title": "Run all research questions at the same time",
   "summary": "node lab/run.js --questions runs every question's plans on one worker pool; GitHub Actions runs one runner per question; one git worktree per question for AI sessions.",
   "last_updated": "2026-12-19"
  },
  {
   "status": "accepted",
   "paths": [
    "lab/run.js",
    "lab/adapters/agentcountry.js",
    "projects/agentcountry/simulation/tools/experiment.js"
   ],
   "id": "decision:lab:runner-v4",
   "type": "decision",
   "title": "The lab runs agentcountry version 4 plans with agentcountry's own rules",
   "summary": "lab/run.js and lab/adapters/agentcountry.js call experiment.js planProblems, runsOf, runOne and manifest, so the lab refuses exactly what agentcountry refuses (version 3 plans, no hypothesis, not approved, unstated choices) and writes the same CSV and manifest. Scenario network hooks go through a new optional hooks argument of runOne. Done overnight by Claude on 20 December 2026.",
   "last_updated": "2026-12-20"
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:lab:shared-graph",
   "type": "decision",
   "title": "One shared graph for all of Atreya Labs",
   "summary": "lab/graph/graph.json is the shared context for every project and agent; GRAPH.md is generated from it.",
   "status": "accepted",
   "paths": [
    "LAB_RULES.md",
    "lab/graph/SCHEMA.md"
   ]
  },
  {
   "last_updated": "2026-12-19",
   "id": "decision:lab:shared-runner",
   "type": "decision",
   "title": "One shared runner for all projects",
   "summary": "lab/run.js runs plans from every project across all CPU cores with the same gate, CSV and manifest rules.",
   "status": "accepted",
   "paths": [
    "lab/run.js",
    "LAB_RULES.md"
   ]
  }
 ],
 "edges": [
  {
   "from": "assumption:_template:threshold",
   "type": "part_of",
   "to": "project:_template"
  },
  {
   "from": "assumption:agentcountry:bloc-list-sanctions2022",
   "type": "uses_data",
   "to": "dataset:russia-unfriendly-list-2022"
  },
  {
   "from": "assumption:agentcountry:fixed-demand",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "assumption:agentcountry:flat-months",
   "type": "about",
   "to": "dataset:baci"
  },
  {
   "from": "assumption:agentcountry:flat-months",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "assumption:agentcountry:rationing",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "assumption:agentcountry:repair-time",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "assumption:agentcountry:route-limits",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "assumption:agentcountry:spare-capacity",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "assumption:agentcountry:switching-speed",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "assumption:agentcountry:usable-stocks",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:_template:toy-model",
   "type": "assumes",
   "to": "assumption:_template:threshold"
  },
  {
   "from": "component:_template:toy-model",
   "type": "part_of",
   "to": "project:_template"
  },
  {
   "from": "component:_template:toy-model",
   "type": "uses_data",
   "to": "dataset:_template:toy-network"
  },
  {
   "from": "component:agentcountry:allocation-rule",
   "type": "assumes",
   "to": "assumption:agentcountry:allocation-rule"
  },
  {
   "from": "component:agentcountry:allocation-rule",
   "type": "part_of",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:allocation-rule",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:benchmark",
   "type": "depends_on",
   "to": "component:agentcountry:experiment-runner"
  },
  {
   "from": "component:agentcountry:benchmark",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:data-builder",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:data-builder",
   "type": "uses_data",
   "to": "dataset:baci"
  },
  {
   "from": "component:agentcountry:data-builder",
   "type": "uses_data",
   "to": "dataset:eia-intl"
  },
  {
   "from": "component:agentcountry:data-builder",
   "type": "uses_data",
   "to": "dataset:jodi-oil"
  },
  {
   "from": "component:agentcountry:data-builder",
   "type": "uses_data",
   "to": "dataset:un-hs-correlation"
  },
  {
   "from": "component:agentcountry:demand-shock",
   "type": "assumes",
   "to": "assumption:agentcountry:demand-shock-orders"
  },
  {
   "from": "component:agentcountry:demand-shock",
   "type": "part_of",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:demand-shock",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:experiment-runner",
   "type": "depends_on",
   "to": "component:agentcountry:metrics"
  },
  {
   "from": "component:agentcountry:experiment-runner",
   "type": "depends_on",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:experiment-runner",
   "type": "depends_on",
   "to": "component:agentcountry:oil-network"
  },
  {
   "from": "component:agentcountry:experiment-runner",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:export-ban-rule",
   "type": "assumes",
   "to": "assumption:agentcountry:ban-trigger"
  },
  {
   "from": "component:agentcountry:export-ban-rule",
   "type": "part_of",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:export-ban-rule",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:geography",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:geography",
   "type": "uses_data",
   "to": "dataset:natural-earth",
   "note": "map shapes"
  },
  {
   "from": "component:agentcountry:metrics",
   "type": "depends_on",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:metrics",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:model",
   "type": "assumes",
   "to": "assumption:agentcountry:fixed-demand"
  },
  {
   "from": "component:agentcountry:model",
   "type": "assumes",
   "to": "assumption:agentcountry:flat-months"
  },
  {
   "from": "component:agentcountry:model",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:multi-target",
   "type": "part_of",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:multi-target",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "assumes",
   "to": "assumption:agentcountry:hs811292-is-gallium"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "assumes",
   "to": "assumption:agentcountry:lng-production"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "assumes",
   "to": "assumption:agentcountry:production-from-trade"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "assumes",
   "to": "assumption:agentcountry:psd-eu-split"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "assumes",
   "to": "assumption:agentcountry:rice-milled-equivalent"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "uses_data",
   "to": "dataset:baci"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "uses_data",
   "to": "dataset:faostat"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "uses_data",
   "to": "dataset:jodi-gas"
  },
  {
   "from": "component:agentcountry:network-builder",
   "type": "uses_data",
   "to": "dataset:usda-psd"
  },
  {
   "from": "component:agentcountry:oil-data",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:oil-data",
   "type": "produced_by",
   "to": "component:agentcountry:data-builder"
  },
  {
   "from": "component:agentcountry:oil-data",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "trade between places"
  },
  {
   "from": "component:agentcountry:oil-data",
   "type": "uses_data",
   "to": "dataset:eia-intl",
   "note": "production"
  },
  {
   "from": "component:agentcountry:oil-data",
   "type": "uses_data",
   "to": "dataset:jodi-oil",
   "note": "data-quality grades, reported stocks"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "assumes",
   "to": "assumption:agentcountry:rationing"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "assumes",
   "to": "assumption:agentcountry:repair-time"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "assumes",
   "to": "assumption:agentcountry:route-limits"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "assumes",
   "to": "assumption:agentcountry:spare-capacity"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "assumes",
   "to": "assumption:agentcountry:switching-speed"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "assumes",
   "to": "assumption:agentcountry:usable-stocks"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "depends_on",
   "to": "component:agentcountry:geography"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "depends_on",
   "to": "component:agentcountry:oil-data"
  },
  {
   "from": "component:agentcountry:oil-network",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:page",
   "type": "depends_on",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:page",
   "type": "depends_on",
   "to": "component:agentcountry:oil-network"
  },
  {
   "from": "component:agentcountry:page",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:route-closures",
   "type": "assumes",
   "to": "assumption:agentcountry:route-tags"
  },
  {
   "from": "component:agentcountry:route-closures",
   "type": "part_of",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:route-closures",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:route-closures",
   "type": "uses_data",
   "to": "dataset:searoute"
  },
  {
   "from": "component:agentcountry:stock-release",
   "type": "assumes",
   "to": "assumption:agentcountry:release-tops-up"
  },
  {
   "from": "component:agentcountry:stock-release",
   "type": "part_of",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:stock-release",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:stock-release",
   "type": "uses_data",
   "to": "dataset:jodi-oil"
  },
  {
   "from": "component:agentcountry:term-contracts",
   "type": "assumes",
   "to": "assumption:agentcountry:term-shares"
  },
  {
   "from": "component:agentcountry:term-contracts",
   "type": "part_of",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:agentcountry:term-contracts",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:validator",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "component:agentcountry:validator",
   "type": "uses_data",
   "to": "dataset:jodi-oil"
  },
  {
   "from": "component:lab:agentcountry-adapter",
   "type": "depends_on",
   "to": "component:agentcountry:experiment-runner"
  },
  {
   "from": "component:lab:agentcountry-adapter",
   "type": "depends_on",
   "to": "component:agentcountry:metrics"
  },
  {
   "from": "component:lab:agentcountry-adapter",
   "type": "depends_on",
   "to": "component:agentcountry:model"
  },
  {
   "from": "component:lab:agentcountry-adapter",
   "type": "depends_on",
   "to": "component:agentcountry:oil-network"
  },
  {
   "from": "component:lab:agentcountry-adapter",
   "type": "produced_by",
   "to": "agent:claude-code"
  },
  {
   "from": "dataset:_template:toy-network",
   "type": "part_of",
   "to": "project:_template"
  },
  {
   "from": "dataset:baci",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "dataset:eia-intl",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "dataset:jodi-oil",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "dataset:natural-earth",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "dataset:un-hs-correlation",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d1",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:audit-d1",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d1",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "proposed by the audit; decision is Pranav's"
  },
  {
   "from": "decision:agentcountry:audit-d2",
   "type": "about",
   "to": "assumption:agentcountry:spare-capacity"
  },
  {
   "from": "decision:agentcountry:audit-d2",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d2",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "proposed by the audit; decision is Pranav's"
  },
  {
   "from": "decision:agentcountry:audit-d3",
   "type": "about",
   "to": "dataset:baci"
  },
  {
   "from": "decision:agentcountry:audit-d3",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d3",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "proposed by the audit; decision is Pranav's"
  },
  {
   "from": "decision:agentcountry:audit-d4",
   "type": "about",
   "to": "dataset:baci"
  },
  {
   "from": "decision:agentcountry:audit-d4",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d4",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "proposed by the audit; decision is Pranav's"
  },
  {
   "from": "decision:agentcountry:audit-d5",
   "type": "about",
   "to": "component:agentcountry:data-builder"
  },
  {
   "from": "decision:agentcountry:audit-d5",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d5",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "proposed by the audit; decision is Pranav's"
  },
  {
   "from": "decision:agentcountry:audit-d6",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:audit-d6",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d6",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "proposed by the audit; decision is Pranav's"
  },
  {
   "from": "decision:agentcountry:audit-d7",
   "type": "about",
   "to": "plan:agentcountry:main"
  },
  {
   "from": "decision:agentcountry:audit-d7",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d7",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "proposed by the audit; decision is Pranav's"
  },
  {
   "from": "decision:agentcountry:audit-d8",
   "type": "about",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d8",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:audit-d8",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "proposed by the audit; decision is Pranav's"
  },
  {
   "from": "decision:agentcountry:exporthit-off",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:exporthit-off",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:hypothesis-gate",
   "type": "about",
   "to": "plan:agentcountry:main"
  },
  {
   "from": "decision:agentcountry:hypothesis-gate",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:keep-switching-below-100",
   "type": "about",
   "to": "assumption:agentcountry:switching-speed"
  },
  {
   "from": "decision:agentcountry:keep-switching-below-100",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:mc1-multi-target",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:mc1-multi-target",
   "type": "about",
   "to": "component:agentcountry:multi-target"
  },
  {
   "from": "decision:agentcountry:mc2-chokepoint-tags",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:mc2-chokepoint-tags",
   "type": "about",
   "to": "component:agentcountry:route-closures"
  },
  {
   "from": "decision:agentcountry:mc3-commodities",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:mc3-commodities",
   "type": "about",
   "to": "component:agentcountry:network-builder"
  },
  {
   "from": "decision:agentcountry:mc4-stocks-release",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:mc4-stocks-release",
   "type": "about",
   "to": "component:agentcountry:stock-release"
  },
  {
   "from": "decision:agentcountry:mc5-allocation-rule",
   "type": "about",
   "to": "component:agentcountry:allocation-rule"
  },
  {
   "from": "decision:agentcountry:mc5-allocation-rule",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:mc6-export-ban-rule",
   "type": "about",
   "to": "component:agentcountry:export-ban-rule"
  },
  {
   "from": "decision:agentcountry:mc6-export-ban-rule",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:mc7-demand-shock",
   "type": "about",
   "to": "component:agentcountry:demand-shock"
  },
  {
   "from": "decision:agentcountry:mc7-demand-shock",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:mc8-term-contracts",
   "type": "about",
   "to": "component:agentcountry:model"
  },
  {
   "from": "decision:agentcountry:mc8-term-contracts",
   "type": "about",
   "to": "component:agentcountry:term-contracts"
  },
  {
   "from": "decision:agentcountry:migrate-with-history",
   "type": "decided_by",
   "to": "person:pranav"
  },
  {
   "from": "decision:agentcountry:migrate-with-history",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:agentcountry:publish-paper-01-stockpile-shuffle",
   "type": "about",
   "to": "result:agentcountry:01-stockpile-shuffle.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-02-rice-ban-replay",
   "type": "about",
   "to": "result:agentcountry:02-rice-ban-replay.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-03-clock-runs-out",
   "type": "about",
   "to": "result:agentcountry:03-clock-runs-out.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-03-clock-runs-out",
   "type": "about",
   "to": "result:agentcountry:03-clock-runs-out.main_strait"
  },
  {
   "from": "decision:agentcountry:publish-paper-04-ban-domino",
   "type": "about",
   "to": "result:agentcountry:04-ban-domino.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-05-gas-grab",
   "type": "about",
   "to": "result:agentcountry:05-gas-grab.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-06-double-squeeze",
   "type": "about",
   "to": "result:agentcountry:06-double-squeeze.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-07-bloc-split",
   "type": "about",
   "to": "result:agentcountry:07-bloc-split.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-08-nowhere-to-switch-test",
   "type": "about",
   "to": "result:agentcountry:08-nowhere-to-switch-test.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-10-fertilizer-ripple",
   "type": "about",
   "to": "result:agentcountry:10-fertilizer-ripple.main"
  },
  {
   "from": "decision:agentcountry:publish-paper-agentcountry-v4",
   "type": "about",
   "to": "result:agentcountry:main_v4"
  },
  {
   "from": "decision:agentcountry:publish-paper-agentcountry-v4",
   "type": "about",
   "to": "result:agentcountry:sensitivity_v4"
  },
  {
   "from": "decision:agentcountry:real-network",
   "type": "about",
   "to": "component:agentcountry:oil-network"
  },
  {
   "from": "decision:agentcountry:real-network",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "decision:lab:run-questions-together",
   "type": "about",
   "to": "decision:lab:shared-runner"
  },
  {
   "from": "decision:lab:run-questions-together",
   "type": "decided_by",
   "to": "person:pranav",
   "note": "asked for the infrastructure to run the questions at the same time; the design was written by Claude"
  },
  {
   "from": "decision:lab:runner-v4",
   "type": "about",
   "to": "decision:lab:shared-runner"
  },
  {
   "from": "decision:lab:shared-graph",
   "type": "decided_by",
   "to": "person:pranav"
  },
  {
   "from": "decision:lab:shared-runner",
   "type": "decided_by",
   "to": "person:pranav"
  },
  {
   "from": "hypothesis:agentcountry:01-stockpile-main",
   "type": "answers",
   "to": "rq:energy-c1"
  },
  {
   "from": "hypothesis:agentcountry:02-rice-main",
   "type": "answers",
   "to": "rq:food-bc"
  },
  {
   "from": "hypothesis:agentcountry:03-clock-main",
   "type": "answers",
   "to": "rq:choke-q4",
   "note": "AI-drafted, approved by Pranav for overnight run; prototype model"
  },
  {
   "from": "hypothesis:agentcountry:03-clock-strait",
   "type": "answers",
   "to": "rq:choke-q4",
   "note": "AI-drafted, approved by Pranav for overnight run; prototype model, assumed route tags"
  },
  {
   "from": "hypothesis:agentcountry:04-ban-domino-main",
   "type": "answers",
   "to": "rq:food-a"
  },
  {
   "from": "hypothesis:agentcountry:05-gas-grab-main",
   "type": "answers",
   "to": "rq:energy-c2"
  },
  {
   "from": "hypothesis:agentcountry:06-double-main",
   "type": "answers",
   "to": "rq:choke-q1"
  },
  {
   "from": "hypothesis:agentcountry:07-bloc-main",
   "type": "answers",
   "to": "rq:sanc-q8"
  },
  {
   "from": "hypothesis:agentcountry:08-nowhere-main",
   "type": "answers",
   "to": "rq:energy-c3"
  },
  {
   "from": "hypothesis:agentcountry:10-fertilizer-main",
   "type": "answers",
   "to": "rq:choke-q2"
  },
  {
   "from": "hypothesis:agentcountry:exposure-use-index",
   "type": "answers",
   "to": "rq:choke-q3"
  },
  {
   "from": "hypothesis:agentcountry:main",
   "type": "answers",
   "to": "rq:agentcountry:switching"
  },
  {
   "from": "hypothesis:agentcountry:main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "hypothesis:agentcountry:main-v4",
   "type": "answers",
   "to": "rq:agentcountry:switching",
   "note": "AI-drafted, approved by Pranav for overnight run; prototype model"
  },
  {
   "from": "hypothesis:agentcountry:narrow-canal-cap",
   "type": "answers",
   "to": "rq:choke-q5"
  },
  {
   "from": "plan:_template:main",
   "type": "depends_on",
   "to": "component:_template:toy-model"
  },
  {
   "from": "plan:_template:main",
   "type": "part_of",
   "to": "project:_template"
  },
  {
   "from": "plan:_template:smoke",
   "type": "depends_on",
   "to": "component:_template:toy-model"
  },
  {
   "from": "plan:_template:smoke",
   "type": "part_of",
   "to": "project:_template"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "about",
   "to": "rq:energy-c1"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "assumes",
   "to": "assumption:agentcountry:01-iea-membership"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "assumes",
   "to": "assumption:agentcountry:allocation-rule"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "assumes",
   "to": "assumption:agentcountry:release-tops-up"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "assumes",
   "to": "assumption:agentcountry:route-tags"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "assumes",
   "to": "assumption:agentcountry:usable-stocks"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:01-stockpile-main"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.smoke",
   "type": "about",
   "to": "rq:energy-c1"
  },
  {
   "from": "plan:agentcountry:01-stockpile-shuffle.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:02-rice-ban-replay.main",
   "type": "about",
   "to": "rq:food-bc"
  },
  {
   "from": "plan:agentcountry:02-rice-ban-replay.main",
   "type": "assumes",
   "to": "assumption:agentcountry:allocation-rule"
  },
  {
   "from": "plan:agentcountry:02-rice-ban-replay.main",
   "type": "assumes",
   "to": "assumption:agentcountry:rice-milled-equivalent"
  },
  {
   "from": "plan:agentcountry:02-rice-ban-replay.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:02-rice-ban-replay.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:02-rice-main"
  },
  {
   "from": "plan:agentcountry:02-rice-ban-replay.smoke",
   "type": "about",
   "to": "rq:food-bc"
  },
  {
   "from": "plan:agentcountry:02-rice-ban-replay.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:03-clock-runs-out.main",
   "type": "about",
   "to": "rq:choke-q4"
  },
  {
   "from": "plan:agentcountry:03-clock-runs-out.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:03-clock-runs-out.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:03-clock-main"
  },
  {
   "from": "plan:agentcountry:03-clock-runs-out.main_strait",
   "type": "about",
   "to": "rq:choke-q4"
  },
  {
   "from": "plan:agentcountry:03-clock-runs-out.main_strait",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:03-clock-runs-out.main_strait",
   "type": "tests",
   "to": "hypothesis:agentcountry:03-clock-strait"
  },
  {
   "from": "plan:agentcountry:03-clock-runs-out.smoke",
   "type": "about",
   "to": "rq:choke-q4"
  },
  {
   "from": "plan:agentcountry:03-clock-runs-out.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:04-ban-domino.main",
   "type": "about",
   "to": "rq:food-a"
  },
  {
   "from": "plan:agentcountry:04-ban-domino.main",
   "type": "assumes",
   "to": "assumption:agentcountry:ban-trigger"
  },
  {
   "from": "plan:agentcountry:04-ban-domino.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:04-ban-domino.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:04-ban-domino-main"
  },
  {
   "from": "plan:agentcountry:04-ban-domino.smoke",
   "type": "about",
   "to": "rq:food-a"
  },
  {
   "from": "plan:agentcountry:04-ban-domino.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:05-gas-grab.main",
   "type": "about",
   "to": "rq:energy-c2"
  },
  {
   "from": "plan:agentcountry:05-gas-grab.main",
   "type": "assumes",
   "to": "assumption:agentcountry:lng-production"
  },
  {
   "from": "plan:agentcountry:05-gas-grab.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:05-gas-grab.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:05-gas-grab-main"
  },
  {
   "from": "plan:agentcountry:05-gas-grab.smoke",
   "type": "about",
   "to": "rq:energy-c2"
  },
  {
   "from": "plan:agentcountry:05-gas-grab.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:06-double-squeeze.main",
   "type": "about",
   "to": "rq:choke-q1"
  },
  {
   "from": "plan:agentcountry:06-double-squeeze.main",
   "type": "assumes",
   "to": "assumption:agentcountry:route-tags"
  },
  {
   "from": "plan:agentcountry:06-double-squeeze.main",
   "type": "depends_on",
   "to": "component:agentcountry:route-closures"
  },
  {
   "from": "plan:agentcountry:06-double-squeeze.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:06-double-squeeze.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:06-double-main"
  },
  {
   "from": "plan:agentcountry:06-double-squeeze.smoke",
   "type": "about",
   "to": "rq:choke-q1"
  },
  {
   "from": "plan:agentcountry:06-double-squeeze.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.main",
   "type": "about",
   "to": "rq:sanc-q8"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.main",
   "type": "assumes",
   "to": "assumption:agentcountry:bloc-list-sanctions2022"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:07-bloc-main"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.smoke",
   "type": "about",
   "to": "rq:sanc-q8"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.smoke",
   "type": "assumes",
   "to": "assumption:agentcountry:bloc-list-placeholder"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.smoke.sanctions",
   "type": "about",
   "to": "rq:sanc-q8"
  },
  {
   "from": "plan:agentcountry:07-bloc-split.smoke.sanctions",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:08-nowhere-to-switch-test.main",
   "type": "about",
   "to": "rq:energy-c3"
  },
  {
   "from": "plan:agentcountry:08-nowhere-to-switch-test.main",
   "type": "assumes",
   "to": "assumption:agentcountry:hs811292-is-gallium"
  },
  {
   "from": "plan:agentcountry:08-nowhere-to-switch-test.main",
   "type": "assumes",
   "to": "assumption:agentcountry:production-from-trade"
  },
  {
   "from": "plan:agentcountry:08-nowhere-to-switch-test.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:08-nowhere-to-switch-test.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:08-nowhere-main"
  },
  {
   "from": "plan:agentcountry:08-nowhere-to-switch-test.smoke",
   "type": "about",
   "to": "rq:energy-c3"
  },
  {
   "from": "plan:agentcountry:08-nowhere-to-switch-test.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:10-fertilizer-ripple.main",
   "type": "about",
   "to": "rq:choke-q2"
  },
  {
   "from": "plan:agentcountry:10-fertilizer-ripple.main",
   "type": "assumes",
   "to": "assumption:agentcountry:production-from-trade"
  },
  {
   "from": "plan:agentcountry:10-fertilizer-ripple.main",
   "type": "assumes",
   "to": "assumption:agentcountry:route-tags"
  },
  {
   "from": "plan:agentcountry:10-fertilizer-ripple.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:10-fertilizer-ripple.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:10-fertilizer-main"
  },
  {
   "from": "plan:agentcountry:10-fertilizer-ripple.smoke",
   "type": "about",
   "to": "rq:choke-q2"
  },
  {
   "from": "plan:agentcountry:10-fertilizer-ripple.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:exposure-scorecard.main",
   "type": "about",
   "to": "rq:choke-q3"
  },
  {
   "from": "plan:agentcountry:exposure-scorecard.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:exposure-scorecard.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:exposure-use-index"
  },
  {
   "from": "plan:agentcountry:exposure-scorecard.smoke",
   "type": "about",
   "to": "rq:choke-q3"
  },
  {
   "from": "plan:agentcountry:exposure-scorecard.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:main",
   "type": "about",
   "to": "rq:agentcountry:switching"
  },
  {
   "from": "plan:agentcountry:main",
   "type": "depends_on",
   "to": "component:agentcountry:experiment-runner"
  },
  {
   "from": "plan:agentcountry:main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:main",
   "type": "tests",
   "to": "hypothesis:agentcountry:main"
  },
  {
   "from": "plan:agentcountry:main_v4",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:main_v4",
   "type": "tests",
   "to": "hypothesis:agentcountry:main-v4",
   "note": "AI-drafted hypothesis, approved by Pranav for an overnight run"
  },
  {
   "from": "plan:agentcountry:narrow-canal.main",
   "type": "about",
   "to": "rq:choke-q5"
  },
  {
   "from": "plan:agentcountry:narrow-canal.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:narrow-canal.main",
   "type": "tests",
   "to": "hypothesis:agentcountry:narrow-canal-cap"
  },
  {
   "from": "plan:agentcountry:narrow-canal.smoke",
   "type": "about",
   "to": "rq:choke-q5"
  },
  {
   "from": "plan:agentcountry:narrow-canal.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:sensitivity_v4",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "plan:agentcountry:smoke",
   "type": "depends_on",
   "to": "component:agentcountry:experiment-runner"
  },
  {
   "from": "plan:agentcountry:smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "project:_template",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "same folder shape and plan format"
  },
  {
   "from": "project:_template",
   "type": "led_by",
   "to": "person:pranav"
  },
  {
   "from": "project:_template",
   "type": "produced_by",
   "to": "agent:claude-code"
  },
  {
   "from": "project:_template",
   "type": "validated_by",
   "to": "validation:_template:event"
  },
  {
   "from": "project:agentcountry",
   "type": "led_by",
   "to": "person:pranav"
  },
  {
   "from": "project:agentcountry",
   "type": "produced_by",
   "to": "agent:claude-code",
   "note": "much of the code; see docs/ai-use-log.md"
  },
  {
   "from": "project:agentcountry",
   "type": "produced_by",
   "to": "agent:github-copilot",
   "note": "BACI scripts and PHASE3 docs"
  },
  {
   "from": "project:agentcountry",
   "type": "validated_by",
   "to": "validation:agentcountry:02-india-rice-ban-2023"
  },
  {
   "from": "project:agentcountry",
   "type": "validated_by",
   "to": "validation:agentcountry:05-lng-2022"
  },
  {
   "from": "project:agentcountry",
   "type": "validated_by",
   "to": "validation:agentcountry:event"
  },
  {
   "from": "result:_template:smoke",
   "type": "part_of",
   "to": "project:_template"
  },
  {
   "from": "result:_template:smoke",
   "type": "produced_by",
   "to": "plan:_template:smoke"
  },
  {
   "from": "result:agentcountry:01-stockpile-shuffle.main",
   "type": "about",
   "to": "hypothesis:agentcountry:01-stockpile-main"
  },
  {
   "from": "result:agentcountry:01-stockpile-shuffle.main",
   "type": "answers",
   "to": "rq:energy-c1",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:01-stockpile-shuffle.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:01-stockpile-shuffle.main",
   "type": "produced_by",
   "to": "plan:agentcountry:01-stockpile-shuffle.main"
  },
  {
   "from": "result:agentcountry:01-stockpile-shuffle.smoke",
   "type": "about",
   "to": "rq:energy-c1",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:01-stockpile-shuffle.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:01-stockpile-shuffle.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:01-stockpile-shuffle.smoke"
  },
  {
   "from": "result:agentcountry:02-rice-ban-replay.main",
   "type": "answers",
   "to": "rq:food-bc",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:02-rice-ban-replay.main",
   "type": "contradicts",
   "to": "hypothesis:agentcountry:02-rice-main"
  },
  {
   "from": "result:agentcountry:02-rice-ban-replay.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:02-rice-ban-replay.main",
   "type": "produced_by",
   "to": "plan:agentcountry:02-rice-ban-replay.main"
  },
  {
   "from": "result:agentcountry:02-rice-ban-replay.smoke",
   "type": "about",
   "to": "rq:food-bc",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:02-rice-ban-replay.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:02-rice-ban-replay.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:02-rice-ban-replay.smoke"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.main",
   "type": "about",
   "to": "hypothesis:agentcountry:03-clock-main",
   "note": "supported by the pre-registered rules; prototype, node-shock version"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.main",
   "type": "answers",
   "to": "rq:choke-q4",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.main",
   "type": "produced_by",
   "to": "plan:agentcountry:03-clock-runs-out.main"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.main_strait",
   "type": "about",
   "to": "hypothesis:agentcountry:03-clock-strait",
   "note": "mixed by the pre-registered rules; half closure blocks nothing (capacity headroom); prototype"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.main_strait",
   "type": "answers",
   "to": "rq:choke-q4",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.main_strait",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.main_strait",
   "type": "produced_by",
   "to": "plan:agentcountry:03-clock-runs-out.main_strait"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.smoke",
   "type": "about",
   "to": "rq:choke-q4",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:03-clock-runs-out.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:03-clock-runs-out.smoke"
  },
  {
   "from": "result:agentcountry:04-ban-domino.main",
   "type": "answers",
   "to": "rq:food-a",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:04-ban-domino.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:04-ban-domino.main",
   "type": "produced_by",
   "to": "plan:agentcountry:04-ban-domino.main"
  },
  {
   "from": "result:agentcountry:04-ban-domino.smoke",
   "type": "about",
   "to": "rq:food-a",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:04-ban-domino.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:04-ban-domino.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:04-ban-domino.smoke"
  },
  {
   "from": "result:agentcountry:05-gas-grab.main",
   "type": "answers",
   "to": "rq:energy-c2",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:05-gas-grab.main",
   "type": "contradicts",
   "to": "hypothesis:agentcountry:05-gas-grab-main"
  },
  {
   "from": "result:agentcountry:05-gas-grab.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:05-gas-grab.main",
   "type": "produced_by",
   "to": "plan:agentcountry:05-gas-grab.main"
  },
  {
   "from": "result:agentcountry:05-gas-grab.smoke",
   "type": "about",
   "to": "rq:energy-c2",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:05-gas-grab.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:05-gas-grab.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:05-gas-grab.smoke"
  },
  {
   "from": "result:agentcountry:06-double-squeeze.main",
   "type": "answers",
   "to": "rq:choke-q1",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:06-double-squeeze.main",
   "type": "contradicts",
   "to": "hypothesis:agentcountry:06-double-main",
   "note": "NOT SUPPORTED by the pre-registered rules; prototype result"
  },
  {
   "from": "result:agentcountry:06-double-squeeze.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:06-double-squeeze.main",
   "type": "produced_by",
   "to": "plan:agentcountry:06-double-squeeze.main"
  },
  {
   "from": "result:agentcountry:06-double-squeeze.smoke",
   "type": "about",
   "to": "rq:choke-q1",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:06-double-squeeze.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:06-double-squeeze.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:06-double-squeeze.smoke"
  },
  {
   "from": "result:agentcountry:07-bloc-split.main",
   "type": "answers",
   "to": "rq:sanc-q8",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:07-bloc-split.main",
   "type": "contradicts",
   "to": "hypothesis:agentcountry:07-bloc-main"
  },
  {
   "from": "result:agentcountry:07-bloc-split.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:07-bloc-split.main",
   "type": "produced_by",
   "to": "plan:agentcountry:07-bloc-split.main"
  },
  {
   "from": "result:agentcountry:07-bloc-split.smoke",
   "type": "about",
   "to": "rq:sanc-q8",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:07-bloc-split.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:07-bloc-split.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:07-bloc-split.smoke"
  },
  {
   "from": "result:agentcountry:07-bloc-split.smoke.sanctions",
   "type": "about",
   "to": "rq:sanc-q8",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:07-bloc-split.smoke.sanctions",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:07-bloc-split.smoke.sanctions",
   "type": "produced_by",
   "to": "plan:agentcountry:07-bloc-split.smoke.sanctions"
  },
  {
   "from": "result:agentcountry:08-nowhere-to-switch-test.main",
   "type": "answers",
   "to": "rq:energy-c3",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:08-nowhere-to-switch-test.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:08-nowhere-to-switch-test.main",
   "type": "produced_by",
   "to": "plan:agentcountry:08-nowhere-to-switch-test.main"
  },
  {
   "from": "result:agentcountry:08-nowhere-to-switch-test.smoke",
   "type": "about",
   "to": "rq:energy-c3",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:08-nowhere-to-switch-test.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:08-nowhere-to-switch-test.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:08-nowhere-to-switch-test.smoke"
  },
  {
   "from": "result:agentcountry:10-fertilizer-ripple.main",
   "type": "answers",
   "to": "rq:choke-q2",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:10-fertilizer-ripple.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:10-fertilizer-ripple.main",
   "type": "produced_by",
   "to": "plan:agentcountry:10-fertilizer-ripple.main"
  },
  {
   "from": "result:agentcountry:10-fertilizer-ripple.smoke",
   "type": "about",
   "to": "rq:choke-q2",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:10-fertilizer-ripple.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:10-fertilizer-ripple.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:10-fertilizer-ripple.smoke"
  },
  {
   "from": "result:agentcountry:exposure-scorecard.main",
   "type": "about",
   "to": "hypothesis:agentcountry:exposure-use-index",
   "note": "mixed by the pre-registered rules; prototype, simulated damage only"
  },
  {
   "from": "result:agentcountry:exposure-scorecard.main",
   "type": "answers",
   "to": "rq:choke-q3",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:exposure-scorecard.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:exposure-scorecard.main",
   "type": "produced_by",
   "to": "plan:agentcountry:exposure-scorecard.main"
  },
  {
   "from": "result:agentcountry:exposure-scorecard.smoke",
   "type": "about",
   "to": "rq:choke-q3",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:exposure-scorecard.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:exposure-scorecard.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:exposure-scorecard.smoke"
  },
  {
   "from": "result:agentcountry:main_v4",
   "type": "about",
   "to": "hypothesis:agentcountry:main-v4",
   "note": "supported by the pre-registered rules, by a narrow margin; prototype, not validated"
  },
  {
   "from": "result:agentcountry:main_v4",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:main_v4",
   "type": "produced_by",
   "to": "plan:agentcountry:main_v4"
  },
  {
   "from": "result:agentcountry:narrow-canal.main",
   "type": "about",
   "to": "hypothesis:agentcountry:narrow-canal-cap",
   "note": "not supported by the pre-registered rules (H2 failed); prototype"
  },
  {
   "from": "result:agentcountry:narrow-canal.main",
   "type": "answers",
   "to": "rq:choke-q5",
   "note": "prototype result, not validated"
  },
  {
   "from": "result:agentcountry:narrow-canal.main",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:narrow-canal.main",
   "type": "produced_by",
   "to": "plan:agentcountry:narrow-canal.main"
  },
  {
   "from": "result:agentcountry:narrow-canal.smoke",
   "type": "about",
   "to": "rq:choke-q5",
   "note": "software check only, not an answer"
  },
  {
   "from": "result:agentcountry:narrow-canal.smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:narrow-canal.smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:narrow-canal.smoke"
  },
  {
   "from": "result:agentcountry:sensitivity_v4",
   "type": "about",
   "to": "hypothesis:agentcountry:main-v4",
   "note": "side test: 15 of 104 comparisons change sign, 5 full flips; cannot rescue or replace the main result"
  },
  {
   "from": "result:agentcountry:sensitivity_v4",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:sensitivity_v4",
   "type": "produced_by",
   "to": "plan:agentcountry:sensitivity_v4"
  },
  {
   "from": "result:agentcountry:smoke",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "result:agentcountry:smoke",
   "type": "produced_by",
   "to": "plan:agentcountry:smoke"
  },
  {
   "from": "rq:agentcountry:switching",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "rq:choke-q1",
   "type": "depends_on",
   "to": "decision:agentcountry:mc1-multi-target",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:choke-q1",
   "type": "depends_on",
   "to": "decision:agentcountry:mc2-chokepoint-tags",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:choke-q1",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: new layer"
  },
  {
   "from": "rq:choke-q1",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS6)"
  },
  {
   "from": "rq:choke-q1",
   "type": "uses_data",
   "to": "dataset:imf-portwatch",
   "note": "IMF PortWatch"
  },
  {
   "from": "rq:choke-q1",
   "type": "uses_data",
   "to": "dataset:searoute",
   "note": "searoute (unverified)"
  },
  {
   "from": "rq:choke-q1",
   "type": "uses_data",
   "to": "dataset:verschuur-routing",
   "note": "Verschuur et al. Zenodo routing data"
  },
  {
   "from": "rq:choke-q1",
   "type": "validated_by",
   "to": "validation:hormuz-2026"
  },
  {
   "from": "rq:choke-q1",
   "type": "validated_by",
   "to": "validation:red-sea-2024"
  },
  {
   "from": "rq:choke-q2",
   "type": "depends_on",
   "to": "decision:agentcountry:mc3-commodities",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:choke-q2",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: new layer"
  },
  {
   "from": "rq:choke-q2",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 3102-3105, 2510, crops)"
  },
  {
   "from": "rq:choke-q2",
   "type": "uses_data",
   "to": "dataset:faostat",
   "note": "FAOSTAT"
  },
  {
   "from": "rq:choke-q2",
   "type": "uses_data",
   "to": "dataset:usda-psd",
   "note": "USDA PSD"
  },
  {
   "from": "rq:choke-q2",
   "type": "validated_by",
   "to": "validation:hormuz-2026"
  },
  {
   "from": "rq:choke-q2",
   "type": "validated_by",
   "to": "validation:potash-2022"
  },
  {
   "from": "rq:choke-q3",
   "type": "depends_on",
   "to": "decision:agentcountry:mc2-chokepoint-tags",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:choke-q3",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: new layer"
  },
  {
   "from": "rq:choke-q3",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI"
  },
  {
   "from": "rq:choke-q3",
   "type": "uses_data",
   "to": "dataset:imf-portwatch",
   "note": "IMF PortWatch"
  },
  {
   "from": "rq:choke-q3",
   "type": "validated_by",
   "to": "validation:ever-given-2021"
  },
  {
   "from": "rq:choke-q3",
   "type": "validated_by",
   "to": "validation:hormuz-2026"
  },
  {
   "from": "rq:choke-q3",
   "type": "validated_by",
   "to": "validation:red-sea-2024"
  },
  {
   "from": "rq:choke-q4",
   "type": "depends_on",
   "to": "decision:agentcountry:mc2-chokepoint-tags",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:choke-q4",
   "type": "depends_on",
   "to": "decision:agentcountry:mc4-stocks-release",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:choke-q4",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: as-is"
  },
  {
   "from": "rq:choke-q4",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 2709)"
  },
  {
   "from": "rq:choke-q4",
   "type": "uses_data",
   "to": "dataset:imf-portwatch",
   "note": "IMF PortWatch"
  },
  {
   "from": "rq:choke-q4",
   "type": "uses_data",
   "to": "dataset:jodi-oil",
   "note": "JODI-Oil"
  },
  {
   "from": "rq:choke-q4",
   "type": "validated_by",
   "to": "validation:hormuz-2026"
  },
  {
   "from": "rq:choke-q5",
   "type": "depends_on",
   "to": "decision:agentcountry:mc2-chokepoint-tags",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:choke-q5",
   "type": "depends_on",
   "to": "decision:agentcountry:mc5-allocation-rule",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:choke-q5",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: new layer"
  },
  {
   "from": "rq:choke-q5",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI"
  },
  {
   "from": "rq:choke-q5",
   "type": "uses_data",
   "to": "dataset:imf-portwatch",
   "note": "IMF PortWatch"
  },
  {
   "from": "rq:choke-q5",
   "type": "validated_by",
   "to": "validation:panama-drought-2023"
  },
  {
   "from": "rq:energy-c1",
   "type": "depends_on",
   "to": "decision:agentcountry:mc1-multi-target",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c1",
   "type": "depends_on",
   "to": "decision:agentcountry:mc2-chokepoint-tags",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c1",
   "type": "depends_on",
   "to": "decision:agentcountry:mc4-stocks-release",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c1",
   "type": "depends_on",
   "to": "decision:agentcountry:mc5-allocation-rule",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c1",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:energy-c1",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 2709)"
  },
  {
   "from": "rq:energy-c1",
   "type": "uses_data",
   "to": "dataset:eia-intl",
   "note": "EIA international data"
  },
  {
   "from": "rq:energy-c1",
   "type": "uses_data",
   "to": "dataset:hormuz-tracker",
   "note": "Hormuz Tracker (AIS)"
  },
  {
   "from": "rq:energy-c1",
   "type": "uses_data",
   "to": "dataset:iea-stocks",
   "note": "IEA stock data"
  },
  {
   "from": "rq:energy-c1",
   "type": "uses_data",
   "to": "dataset:jodi-oil",
   "note": "JODI-Oil"
  },
  {
   "from": "rq:energy-c1",
   "type": "validated_by",
   "to": "validation:hormuz-2026"
  },
  {
   "from": "rq:energy-c1",
   "type": "validated_by",
   "to": "validation:iea-release-2026"
  },
  {
   "from": "rq:energy-c2",
   "type": "depends_on",
   "to": "decision:agentcountry:mc3-commodities",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c2",
   "type": "depends_on",
   "to": "decision:agentcountry:mc5-allocation-rule",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c2",
   "type": "depends_on",
   "to": "decision:agentcountry:mc7-demand-shock",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c2",
   "type": "depends_on",
   "to": "decision:agentcountry:mc8-term-contracts",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c2",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:energy-c2",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 271111)"
  },
  {
   "from": "rq:energy-c2",
   "type": "uses_data",
   "to": "dataset:giignl-report",
   "note": "GIIGNL annual report"
  },
  {
   "from": "rq:energy-c2",
   "type": "uses_data",
   "to": "dataset:iea-gas-crisis-report",
   "note": "IEA gas-crisis report"
  },
  {
   "from": "rq:energy-c2",
   "type": "uses_data",
   "to": "dataset:jodi-gas",
   "note": "JODI-Gas"
  },
  {
   "from": "rq:energy-c2",
   "type": "validated_by",
   "to": "validation:lng-crunch-2022"
  },
  {
   "from": "rq:energy-c3",
   "type": "depends_on",
   "to": "decision:agentcountry:mc3-commodities",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c3",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:energy-c3",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 8112.92, verify)"
  },
  {
   "from": "rq:energy-c3",
   "type": "uses_data",
   "to": "dataset:china-customs",
   "note": "China customs"
  },
  {
   "from": "rq:energy-c3",
   "type": "uses_data",
   "to": "dataset:un-comtrade",
   "note": "UN Comtrade"
  },
  {
   "from": "rq:energy-c3",
   "type": "uses_data",
   "to": "dataset:usgs-mcs",
   "note": "USGS Mineral Commodity Summaries"
  },
  {
   "from": "rq:energy-c3",
   "type": "validated_by",
   "to": "validation:gallium-controls-2023"
  },
  {
   "from": "rq:energy-c6",
   "type": "depends_on",
   "to": "decision:agentcountry:mc4-stocks-release",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c6",
   "type": "depends_on",
   "to": "decision:agentcountry:mc7-demand-shock",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c6",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:energy-c6",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI"
  },
  {
   "from": "rq:energy-c6",
   "type": "uses_data",
   "to": "dataset:usgs-mcs",
   "note": "USGS MCS"
  },
  {
   "from": "rq:energy-c6",
   "type": "validated_by",
   "to": "validation:critical-minerals-2025"
  },
  {
   "from": "rq:energy-c7",
   "type": "depends_on",
   "to": "decision:agentcountry:mc3-commodities",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:energy-c7",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: new layer"
  },
  {
   "from": "rq:energy-c7",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI"
  },
  {
   "from": "rq:energy-c7",
   "type": "uses_data",
   "to": "dataset:usgs-mcs",
   "note": "USGS MCS"
  },
  {
   "from": "rq:energy-c7",
   "type": "validated_by",
   "to": "validation:graphite-rare-earths-2023"
  },
  {
   "from": "rq:fin-q1",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: new layer"
  },
  {
   "from": "rq:fin-q1",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI"
  },
  {
   "from": "rq:fin-q1",
   "type": "uses_data",
   "to": "dataset:payments-calibration-targets",
   "note": "published calibration targets (Matvos-Neiman, Jiao-Wei)"
  },
  {
   "from": "rq:fin-q1",
   "type": "validated_by",
   "to": "validation:hormuz-2026"
  },
  {
   "from": "rq:fin-q1",
   "type": "validated_by",
   "to": "validation:russia-swift-2022"
  },
  {
   "from": "rq:food-a",
   "type": "depends_on",
   "to": "decision:agentcountry:mc1-multi-target",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-a",
   "type": "depends_on",
   "to": "decision:agentcountry:mc3-commodities",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-a",
   "type": "depends_on",
   "to": "decision:agentcountry:mc4-stocks-release",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-a",
   "type": "depends_on",
   "to": "decision:agentcountry:mc6-export-ban-rule",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-a",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:food-a",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 1001, 1005, 1006)"
  },
  {
   "from": "rq:food-a",
   "type": "uses_data",
   "to": "dataset:ifpri-export-restrictions",
   "note": "IFPRI Food & Fertilizer Export Restrictions Tracker"
  },
  {
   "from": "rq:food-a",
   "type": "uses_data",
   "to": "dataset:usda-psd",
   "note": "USDA PSD"
  },
  {
   "from": "rq:food-a",
   "type": "validated_by",
   "to": "validation:food-ban-waves"
  },
  {
   "from": "rq:food-a",
   "type": "validated_by",
   "to": "validation:india-rice-ban-2023"
  },
  {
   "from": "rq:food-bc",
   "type": "depends_on",
   "to": "decision:agentcountry:mc3-commodities",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-bc",
   "type": "depends_on",
   "to": "decision:agentcountry:mc5-allocation-rule",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-bc",
   "type": "depends_on",
   "to": "decision:agentcountry:mc6-export-ban-rule",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-bc",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:food-bc",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 1006)"
  },
  {
   "from": "rq:food-bc",
   "type": "uses_data",
   "to": "dataset:un-comtrade",
   "note": "UN Comtrade"
  },
  {
   "from": "rq:food-bc",
   "type": "uses_data",
   "to": "dataset:usda-psd",
   "note": "USDA PSD"
  },
  {
   "from": "rq:food-bc",
   "type": "validated_by",
   "to": "validation:india-rice-ban-2023"
  },
  {
   "from": "rq:food-e",
   "type": "depends_on",
   "to": "decision:agentcountry:mc3-commodities",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-e",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: new layer"
  },
  {
   "from": "rq:food-e",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 1507, 1511, 1512, 1514)"
  },
  {
   "from": "rq:food-e",
   "type": "validated_by",
   "to": "validation:sunflower-palm-2022"
  },
  {
   "from": "rq:food-f",
   "type": "depends_on",
   "to": "decision:agentcountry:mc3-commodities",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:food-f",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: as-is"
  },
  {
   "from": "rq:food-f",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI"
  },
  {
   "from": "rq:food-f",
   "type": "uses_data",
   "to": "dataset:faostat",
   "note": "FAOSTAT"
  },
  {
   "from": "rq:food-f",
   "type": "validated_by",
   "to": "validation:black-sea-grain-2022"
  },
  {
   "from": "rq:methods-1",
   "type": "depends_on",
   "to": "decision:agentcountry:mc6-export-ban-rule",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:methods-1",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:methods-1",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI"
  },
  {
   "from": "rq:methods-1",
   "type": "uses_data",
   "to": "dataset:ifpri-export-restrictions",
   "note": "IFPRI tracker"
  },
  {
   "from": "rq:methods-1",
   "type": "validated_by",
   "to": "validation:food-ban-waves"
  },
  {
   "from": "rq:sanc-q1",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: new layer"
  },
  {
   "from": "rq:sanc-q1",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 2709)"
  },
  {
   "from": "rq:sanc-q1",
   "type": "uses_data",
   "to": "dataset:kse-trackers",
   "note": "KSE Russian Oil / Shadow Fleet Trackers"
  },
  {
   "from": "rq:sanc-q1",
   "type": "validated_by",
   "to": "validation:urals-discount-2023"
  },
  {
   "from": "rq:sanc-q3",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:sanc-q3",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS6)"
  },
  {
   "from": "rq:sanc-q3",
   "type": "uses_data",
   "to": "dataset:china-customs",
   "note": "China customs"
  },
  {
   "from": "rq:sanc-q3",
   "type": "uses_data",
   "to": "dataset:un-comtrade",
   "note": "UN Comtrade monthly"
  },
  {
   "from": "rq:sanc-q3",
   "type": "validated_by",
   "to": "validation:gallium-controls-2023"
  },
  {
   "from": "rq:sanc-q3",
   "type": "validated_by",
   "to": "validation:russia-connector-trade-2022"
  },
  {
   "from": "rq:sanc-q5",
   "type": "depends_on",
   "to": "decision:agentcountry:mc1-multi-target",
   "note": "see research/MODEL_CHANGES.md"
  },
  {
   "from": "rq:sanc-q5",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:sanc-q5",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI"
  },
  {
   "from": "rq:sanc-q5",
   "type": "uses_data",
   "to": "dataset:global-sanctions-db",
   "note": "Global Sanctions Database"
  },
  {
   "from": "rq:sanc-q5",
   "type": "validated_by",
   "to": "validation:sanctions-db-episodes"
  },
  {
   "from": "rq:sanc-q8",
   "type": "depends_on",
   "to": "assumption:agentcountry:bloc-list-placeholder",
   "note": "the scenario uses it; replace before any main run"
  },
  {
   "from": "rq:sanc-q8",
   "type": "depends_on",
   "to": "assumption:agentcountry:bloc-list-sanctions2022"
  },
  {
   "from": "rq:sanc-q8",
   "type": "extends",
   "to": "project:agentcountry",
   "note": "architecture fit: small change"
  },
  {
   "from": "rq:sanc-q8",
   "type": "uses_data",
   "to": "dataset:baci",
   "note": "BACI (HS 2709)"
  },
  {
   "from": "rq:sanc-q8",
   "type": "validated_by",
   "to": "validation:russia-oil-2022"
  },
  {
   "from": "validation:_template:event",
   "type": "part_of",
   "to": "project:_template"
  },
  {
   "from": "validation:agentcountry:event",
   "type": "depends_on",
   "to": "component:agentcountry:validator"
  },
  {
   "from": "validation:agentcountry:event",
   "type": "part_of",
   "to": "project:agentcountry"
  },
  {
   "from": "validation:iea-release-2026",
   "type": "depends_on",
   "to": "validation:hormuz-2026",
   "note": "the release happened during the closure"
  }
 ]
};
