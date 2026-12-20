#!/usr/bin/env node
/*
 * Put the open research questions in research/questions.json into the lab graph.
 *
 *   node research/link-questions.js [--graph FILE]
 *
 * For each question it adds (or updates) a research_question node, an "extends" edge to
 * project:agentcountry, links to the datasets it mentions (existing dataset nodes where they
 * match, new "proposed" dataset nodes otherwise) and validated_by links to validation_event
 * nodes for the real events it names. Safe to run again: it updates instead of duplicating.
 * Then it checks, saves and renders the graph. The full write-up is research/open-questions.md.
 *
 * The dataset and event tables below are hand-made from questions.json. When a new list adds a
 * dataset or event they do not know, the script stops and names it, so you can add a row.
 */
const fs = require("fs"), path = require("path");
const G = require("../lab/graph/lib.js");

const SRC = ["research/questions.json", "research/open-questions.md"];
const NOT_CHECKED = "not checked yet (see research/open-questions.md)";

// Dataset text in questions.json -> dataset node id. Existing nodes first, then proposed ones.
const DATASET_MATCH = [
  [/^BACI\b/i, "dataset:baci"],
  [/^JODI-Oil$/i, "dataset:jodi-oil"],
  [/^EIA international/i, "dataset:eia-intl"],
  [/^JODI-Gas$/i, "dataset:jodi-gas"],
  [/^IEA stock data$/i, "dataset:iea-stocks"],
  [/^IEA gas-crisis report$/i, "dataset:iea-gas-crisis-report"],
  [/^Hormuz Tracker/i, "dataset:hormuz-tracker"],
  [/^UN Comtrade/i, "dataset:un-comtrade"],
  [/^USDA PSD$/i, "dataset:usda-psd"],
  [/^IFPRI/i, "dataset:ifpri-export-restrictions"],
  [/^GIIGNL/i, "dataset:giignl-report"],
  [/^IMF PortWatch$/i, "dataset:imf-portwatch"],
  [/^Verschuur/i, "dataset:verschuur-routing"],
  [/^searoute/i, "dataset:searoute"],
  [/^China customs$/i, "dataset:china-customs"],
  [/^USGS/i, "dataset:usgs-mcs"],
  [/^FAOSTAT$/i, "dataset:faostat"],
  [/^KSE/i, "dataset:kse-trackers"],
  [/^published calibration targets/i, "dataset:payments-calibration-targets"],
  [/^Global Sanctions Database$/i, "dataset:global-sanctions-db"],
];

// New dataset nodes (status "proposed"). URLs only where research/open-questions.md gives one.
const NEW_DATASETS = {
  "dataset:jodi-gas": ["JODI-Gas World Database", "Monthly natural gas and LNG statistics reported by countries.", null],
  "dataset:iea-stocks": ["IEA oil stock data", "Emergency and commercial oil stocks of IEA members; the release of March 2026.", "https://www.iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict/"],
  "dataset:iea-gas-crisis-report": ["IEA report: gas market lessons from 2022-2023", "Analysis of the 2022 LNG crunch in the two largest LNG import regions.", "https://www.iea.org/reports/gas-market-lessons-from-the-2022-2023-energy-crisis/impact-analysis-of-the-two-largest-lng-import-regions"],
  "dataset:hormuz-tracker": ["WTO Hormuz Tracker (AIS-based)", "Ship-tracking estimates of cargo through the Strait of Hormuz in 2026.", "https://datalab.wto.org/sites/default/files/2026-06/Hormuz%20Tracker%20insights_15%20June%202026%20%281%29.pdf"],
  "dataset:un-comtrade": ["UN Comtrade (annual and monthly)", "Country-reported trade by product; monthly data is faster than BACI. Licence restricts republishing.", null],
  "dataset:usda-psd": ["USDA Production, Supply and Distribution (PSD)", "Crop production, use, trade and stocks by country.", null],
  "dataset:ifpri-export-restrictions": ["IFPRI Food & Fertilizer Export Restrictions Tracker", "Which countries restricted which food and fertilizer exports, and when.", null],
  "dataset:giignl-report": ["GIIGNL annual LNG report", "Yearly LNG trade flows between countries.", null],
  "dataset:imf-portwatch": ["IMF PortWatch", "AIS-based port calls and chokepoint transits.", "https://www.imf.org/en/news/articles/2023/11/13/pr23390-imf-university-oxford-launch-portwatch-platform-monitor-simulate-trade-disruptions"],
  "dataset:verschuur-routing": ["Verschuur et al. maritime routing data (Zenodo)", "Ship routes and chokepoint exposure behind the Verschuur et al. chokepoint paper.", "https://link.springer.com/10.1038/s41467-025-65403-w"],
  "dataset:searoute": ["searoute (sea-route calculator)", "Software that computes shipping routes between ports. Marked unverified in the report.", null],
  "dataset:china-customs": ["China customs statistics", "China's own monthly export data, e.g. for gallium.", null],
  "dataset:usgs-mcs": ["USGS Mineral Commodity Summaries", "Yearly production, trade and reserves of critical minerals.", "https://pubs.usgs.gov/publication/ofr20241057/full"],
  "dataset:faostat": ["FAOSTAT", "FAO food and agriculture production and trade data.", null],
  "dataset:kse-trackers": ["KSE Russian Oil and Shadow Fleet Trackers", "Kyiv School of Economics tracking of Russian oil exports and tankers.", "https://institute.kse.ua/news/russian-shadow-fleet-tracker-march-2026-share-of-russian-flagged-shadow-tankers-jumps-from-3-to-21-in-nine-months/"],
  "dataset:payments-calibration-targets": ["Published payments calibration targets (Matvos-Neiman, Jiao-Wei)", "Numbers from published papers on payment networks, used to calibrate a payments layer.", null],
  "dataset:global-sanctions-db": ["Global Sanctions Database", "List of sanctions episodes between countries over time.", null],
};

// Event text -> validation_event ids. One question can name several events.
const EVENTS = {
  "validation:hormuz-2026": ["2026 Strait of Hormuz closure", "Closed 28 February 2026; crude, LNG and fertilizer cargoes collapsed.", /Hormuz/i],
  "validation:iea-release-2026": ["IEA 400 mb coordinated oil stock release (March 2026)", "Largest IEA stock release ever, agreed 11 March 2026.", /IEA 400 mb/i],
  "validation:india-rice-ban-2023": ["India non-basmati rice export ban (July 2023)", "India stopped most rice exports; who went short afterwards is known.", /India.*rice|India 2023 rice/i],
  "validation:food-ban-waves": ["Food export-ban waves: 2007-08 rice, 2010-11 wheat, 2022", "Rounds of food export restrictions, recorded by the IFPRI tracker.", /2007-08 rice|IFPRI tracker 2008/i],
  "validation:lng-crunch-2022": ["2022 LNG crunch (Europe vs South Asia)", "Europe outbid Pakistan, Bangladesh and India for spot LNG.", /LNG crunch/i],
  "validation:red-sea-2024": ["Red Sea shipping attacks (2024 onward)", "Ships avoided the Red Sea and Suez; attacks resumed in 2026.", /Red Sea/i],
  "validation:russia-oil-2022": ["Russia 2022 oil reallocation", "Russian crude moved from Europe to India, China and Turkey after sanctions.", /Russia 2022 oil/i],
  "validation:gallium-controls-2023": ["China gallium export controls (2023-26)", "Licensing from 2023; exports fell about 94% in 2025.", /gallium/i],
  "validation:russia-connector-trade-2022": ["Russia 2022 trade through connector countries", "Exports to Armenia, Kazakhstan, Kyrgyzstan rose as direct trade with Russia fell.", /connector-country/i],
  "validation:potash-2022": ["2022 Russia/Belarus potash shock", "Fertilizer supply loss after sanctions on Belarus and Russia.", /potash/i],
  "validation:ever-given-2021": ["Ever Given blocks the Suez Canal (March 2021)", "Six-day canal blockage.", /Ever Given/i],
  "validation:urals-discount-2023": ["Urals crude discount (2023)", "Price gap between Russian Urals and Brent under the price cap.", /Urals/i],
  "validation:critical-minerals-2025": ["2025 critical-mineral panic buying", "Stockpiling of critical minerals in 2025.", /critical-mineral panic/i],
  "validation:russia-swift-2022": ["Russia SWIFT removals (2022)", "Rounds of Russian banks cut from SWIFT.", /SWIFT/i],
  "validation:sunflower-palm-2022": ["2022 sunflower oil loss and Indonesia palm oil ban", "Vegetable-oil supply shocks in 2022.", /sunflower/i],
  "validation:panama-drought-2023": ["Panama Canal drought (2023-24)", "Transit limits during low water.", /Panama/i],
  "validation:black-sea-grain-2022": ["Black Sea Grain Initiative (July 2022-July 2023)", "Deal that reopened Ukrainian grain exports by sea.", /BSGI/i],
  "validation:sanctions-db-episodes": ["Sanctions episodes in the Global Sanctions Database", "Many past sanctions cases to test against, not a single event.", /Global Sanctions Database episodes/i],
  "validation:graphite-rare-earths-2023": ["China graphite and rare-earth export controls (2023-25)", "Licensing of graphite (2023) and rare earths.", /Graphite/i],
};

function main(argv) {
  const gi = argv.indexOf("--graph");
  const file = gi >= 0 ? path.resolve(argv[gi + 1]) : G.DEFAULT_FILE, root = G.rootOf(file);
  const questions = JSON.parse(fs.readFileSync(path.join(root, "research/questions.json"), "utf8"));
  const graph = G.load(file);
  const upsert = (node) => G.addNode(graph, node, { update: graph.nodes.some((n) => n.id === node.id) });
  const problems = [];

  for (const [id, [title, summary, url]] of Object.entries(NEW_DATASETS)) {
    const old = graph.nodes.find((n) => n.id === id);
    if (old && old.status !== "proposed") continue;      // somebody has already worked on it: leave it alone
    upsert({ id, type: "dataset", title, summary, status: "proposed", source_url: url || NOT_CHECKED, licence: NOT_CHECKED, years: NOT_CHECKED, paths: SRC });
  }
  for (const [id, [title, summary]] of Object.entries(EVENTS)) {
    const old = graph.nodes.find((n) => n.id === id);
    if (old && old.status !== "proposed") continue;
    upsert({ id, type: "validation_event", title, summary, status: "proposed", paths: SRC });
  }

  for (const q of questions) {
    const id = "rq:" + q.id.replace(/^rq-/, "");
    upsert({
      id, type: "research_question", title: q.name, summary: q.summary.replace(/\s+/g, " "), status: q.status || "proposed",
      question: q.title, area: q.area, rank: q.rank, tier: q.tier, architecture_fit: q.architecture_fit,
      feasibility: q.feasibility, novelty: q.novelty, validation_event: q.validation_event,
      changes_needed: q.changes_needed, datasets: q.datasets, source_id: q.id, source: "research/questions.json",
      ...(q.folder ? { folder: q.folder } : {}), paths: q.folder ? [q.folder + "/README.md", ...SRC] : SRC,
    });
    G.addEdge(graph, { from: id, type: "extends", to: "project:agentcountry", note: `architecture fit: ${q.architecture_fit}` });
    for (const d of q.datasets) {
      const m = DATASET_MATCH.find(([re]) => re.test(d.trim()));
      if (!m) { problems.push(`${q.id}: no dataset row for "${d}" (add one to DATASET_MATCH)`); continue; }
      G.addEdge(graph, { from: id, type: "uses_data", to: m[1], note: d });
    }
    const events = Object.entries(EVENTS).filter(([, [, , re]]) => re.test(q.validation_event)).map(([eid]) => eid);
    if (!events.length) problems.push(`${q.id}: no validation event row matches "${q.validation_event}"`);
    for (const eid of events) G.addEdge(graph, { from: id, type: "validated_by", to: eid });
  }
  // A Hormuz-closure question that also names the stock release is the same test case for both.
  G.addEdge(graph, { from: "validation:iea-release-2026", type: "depends_on", to: "validation:hormuz-2026", note: "the release happened during the closure" });

  problems.push(...G.check(graph, root));
  if (problems.length) { problems.forEach((p) => console.error("PROBLEM: " + p)); console.error("Graph NOT saved."); return 1; }
  G.save(graph, file);
  G.render(graph, file);
  console.log(`linked ${questions.length} research questions; graph now has ${graph.nodes.length} nodes and ${graph.edges.length} edges`);
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { main };
