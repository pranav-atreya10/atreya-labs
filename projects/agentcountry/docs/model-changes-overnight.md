# Model changes drafted overnight (20 December 2026)

**Draft, written by an AI (Claude) on branch `overnight/model-changes`. Pranav has not accepted any of it.** The design is in `research/MODEL_CHANGES.md`; each change is an open decision node in the lab graph (`node lab/graph/graph.js find "Model change"`).

**Every change is off by default.** With the new settings left out, or written out at their default, every result is byte-identical to before: `simulation/tests/defaults-identical.test.js` rebuilds `experiments/output/smoke_v4.csv` and compares it byte for byte, and compares whole runs (every frame) with and without the default settings.

No research experiment was run with any of these settings, and nothing here is a result.

| Change | Setting(s) | Default | Status |
|---|---|---|---|
| 1. Several targets in one shock | `alsoTargets` | `[]` | done |
| 2. Chokepoint tags and route closures | `closures` | `[]` | done |
| 3. New commodities | `product`, `production` | `"270900"`, per product | done (afternoon, after Pranav uploaded the data) |
| 4. Stocks by place, and a stock release | `stockDaysByNode`, `stocks`, `release` | `null`, absent, `null` | done |
| 5. Shortage-sharing rule | `allocation`, `priorityOf` | `"proRata"`, `null` | done |
| 6. Export-only shocks and an export-ban rule | `shockKind`, `banRule` | `"output"`, `null` | done |
| 7. Demand shocks | `demandShock` | `null` | done |
| 8. Term-contract shares | `termShare` | `0` | done |

Units: the oil network uses thousand barrels a day; one step is one month.

**Known gaps (for Pranav):**
- `lab/run.js` writes CSV rows without quoting, so a list or object setting in a plan's `"grid"` would break its CSV there. Through the lab runner, keep such settings in `"fixed"`. `experiment.js` quotes them. This session was not allowed to change `lab/`.
- No new CSV columns were added (for example the number of bans, or released barrels). The frames carry `open`, `released`, `banned` and `demandNow` when the matching setting is on, so measures can be added once a question needs them.
- The map page (`simulation/index.html`) does not offer any of these settings yet, and does not load `route-tags.js`.
- Every design detail `research/MODEL_CHANGES.md` left open was chosen by an AI; each is written in its section below.

---

## Change 1. Several targets in one shock: `alsoTargets`

**In plain words.** Normally one place (`target`) is disrupted. `alsoTargets` names more places that are hit by **the same shock at the same time**: same severity, same start, same length, same repair. For example "Saudi Arabia and the rest of the Middle East together".

```json
"fixed": { "year": 2019, "target": "SAU", "alsoTargets": ["MEAST"] }
```

- Shape: a list of node ids (see `simulation/js/geography.js`), no repeats, and not the `target` itself. An unknown id stops the run.
- `target` stays the first disrupted place, so CSV columns and `targetGrade` still refer to it.
- Every hit place is labelled "disrupted" while the shock lasts, and "direct" (not "indirect") afterwards. Buyers of any hit place count as direct buyers.
- Every hit place is left out of "others" (`lostByOthers`, `passedOn`, `relieved`, `hardestHit`, ...), like `target` always was.
- `lostOutput`, `usableSpare` and `spareCoverage` count the output and spare of every hit place. `targetSpare: 0` locks away the spare of every hit place.
- Not built: a different strength for each target (`alsoSeverity`).

**In a grid.** A list can be a grid value, for example `"alsoTargets": [[], ["MEAST"], ["MEAST", "RUS"]]`. `experiment.js` then writes it to the CSV as quoted JSON. **Warning:** `lab/run.js` writes CSV rows itself and does not quote, so through the lab runner keep list settings in `"fixed"` (or fix `lab/run.js`, which this session was not allowed to change).

---

## Change 2. Chokepoint tags on routes, and route closures: `closures`

**In plain words.** Each route now knows which sea lanes ("chokepoints") a tanker on it would pass, for example Saudi Arabia to Japan passes `hormuz` and `malacca`. A closure shuts a lane for a while. The countries at both ends keep producing; only shipping on routes through that lane is cut. What cannot be shipped stays with the seller, who can sell it on its other routes, and buyers move orders away from the closed lane.

```json
"fixed": { "year": 2019, "target": "SAU", "severity": 0,
           "closures": [{ "tag": "hormuz", "severity": 1, "startStep": 2, "duration": 6, "repair": 4 }] }
```

- Shape: a list of closures. Each one needs exactly `tag`, `severity` (0 to 1, the share of the lane closed), `startStep`, `duration` and `repair` (whole steps). The timing is the same rule as the main shock: full closure for `duration` steps, then back to open in a straight line over `repair` steps.
- Tags: `hormuz`, `malacca`, `suez`, `bab-el-mandeb`, `turkish-straits`, `panama`, `danish-straits`, `cape`. An unknown tag stops the run. A "Red Sea" crisis is usually `bab-el-mandeb` (which every Suez route to Asia also crosses), or both.
- A closure-only run still needs a `target` (the runner requires one). Set `severity: 0` so the target loses nothing. Recovery measures (`recoverySteps`) are timed from the main shock, not from the closure.
- Two closures of the same tag multiply: two half closures leave 25% open.

**What happens each step** (only while some closure is listed):
1. Share open on each route = the product, over the route's tags, of (1 − closure now).
2. Shipping: a route carries at most capacity × share open. The seller first shares its exports among its buyers as before, then cuts what does not fit through the lane. It does **not** move that oil to its other buyers in the same step. The oil stays as export room, so buyers can switch to it next step.
3. The seller's reliability (used by `gradual` and `choice`) is what it really delivered.
4. Switching and returning count free room on a route as capacity × share open − order (never below 0), so buyers never move orders onto a closed lane.

**Where the tags come from: computed, with assumed inputs.** `src/build_route_tags.py` uses the `searoute` Python package (version 1.6.2, Apache-2.0), which carries its own sea network and reports the passages a path crosses. Record: `data/route-tags.source.json`. Output: `data/route-tags.json` (tags, ports used, length) and `simulation/js/route-tags.js` (tags only). The oil network gets the tags only when a plan uses `closures` (`buildOilNetwork(year, { routeTags: true })`), so nothing else changes.

**ASSUMED, picked by an AI, to be checked:**
- **Ports.** The map markers sit inland for many nodes and snap to the wrong sea (Russia to the Kara Sea, the United States to Lake Superior). So each node has hand-picked export and import ports (list in the script). Example: Saudi Arabia uses Ras Tanura only, so **every** Saudi route crosses Hormuz. In reality some Saudi crude leaves from Yanbu on the Red Sea, through the East-West pipeline.
- **Shortest pair.** A route uses the export port and import port with the shortest sea path between them.
- **All or nothing per region.** The Middle East region exports through Kharg Island, so all its exports cross Hormuz, although Oman and Fujairah (UAE) are outside it.
- **Pipelines are not ships.** Canada to the United States, Russia to China and to Europe (Druzhba) and Kazakhstan to the Black Sea move largely by pipeline. **The model cannot tell pipeline from tanker flow**: every route gets the tags of a sea path.
- **Tanker size is ignored.** searoute sends Venezuela (Andean region) to China through Panama, where loaded large tankers really go round the Cape of Good Hope.
- **Danish Straits** are found with hand-drawn boxes, because searoute has no such passage.

Share of 2019 crude trade (by volume) on routes with each tag: Hormuz 39%, Malacca 29%, Suez and Bab-el-Mandeb 10% each, Cape 8%, Danish Straits 7%, Turkish Straits 5%, Panama 3%. These are a check of the tags, not a result.

---

## Change 4. Stocks by place, and a stock release: `stockDaysByNode`, `stocks`, `release`

**In plain words.** Until now every place started with the same stocks (`stockDays` days of its normal use). Now a plan can give each place its own stock days, and can let some stock holders **sell from their stocks** for a while (like an IEA collective release).

```json
"fixed": { "year": 2019, "target": "SAU", "stocks": "jodi",
           "release": { "holders": ["USA", "JPN", "KOR", "DEU", "FRA"], "startStep": 3, "steps": 6, "perStep": 0.1 } }
```

- `stockDaysByNode`: `{ "JPN": 127, "USA": 58 }`. Days of normal use, 0 to 365, for the places named. Other places keep `stockDays`. Unknown ids stop the run. `null` = off.
- `stocks: "jodi"` (runner only): fills `stockDaysByNode` from the stock days reported to JODI for 2017-2024 (`quality.stockDays` in the oil data), for the places that have them; the others keep `stockDays`. Use one of `stocks` or `stockDaysByNode`, not both. **Assumed:** that every reported barrel of stock is usable. In 2019 JODI has stock days for 22 of the 40 places (Indonesia reports 0); China, Russia, the Middle East and most of Africa and Latin America have none.
- `release`: `{ holders, startStep, steps, perStep }`. From `startStep`, for `steps` steps, each holder **offers** up to `perStep` × its full stock each step (never more than it still has). `null` = off.
- The offer is added to the holder's supply **and to its export limit**, before the sharing step. From there the normal rules decide where it goes: home first or not, as `homePriority` says, then pro-rata to the holder's buyers, who can also switch orders to it. This is the "pro-rata" version of `research/MODEL_CHANGES.md`. The "highest bidder" and "worst-hit first" versions need change 5's allocation rules.
- **A holder only uses as much of its offer as its output and arrivals cannot cover.** The rest stays in stock. So a release never replaces normal production (otherwise a healthy holder would simply produce less). This is a choice by the AI, written here so it can be changed.
- Each frame gets `released` (one number per place) when `release` is on. The amounts balance every step: produced + arrived + released + drawn = consumed + shipped + unused + stored (tested).
- The runner refuses a `release` when the holders have no stocks at all.

**One thing seen while testing (not a result):** on the synthetic network, when the disrupted place itself is a holder and every place holds 60 days, the release *raised* the total shortage a little: the holder sold its stock abroad early and had less for itself later, while its buyers could have used their own stocks. Who should be a holder matters.

---

## Change 5. How a short seller shares: `allocation`, `priorityOf`

**In plain words.** When a seller cannot fill all its export orders, someone has to be cut. Until now every buyer got the same share of its order ("pro-rata"). `allocation` lets a plan pick another rule.

| `allocation` | Who gets the seller's exports when it is short |
|---|---|
| `"proRata"` (default, the old rule) | every buyer the same share of its order |
| `"history"` | in proportion to each route's **normal** flow (old customers keep their usual share), never above the order. What is left (when some buyers ordered less than their share) goes to the rest in proportion to what they still miss. A buyer with no normal flow on that route is served last |
| `"priority"` | buyers with the highest `priorityOf` score first; equal scores share pro-rata. Places not named score 0 |
| `"needFirst"` | buyers that were shortest **in the step before** (shortage ÷ normal use) first; equal shares pro-rata. Goods take a step to arrive, so this rule reacts with a delay of one to two steps |

```json
"fixed": { "year": 2019, "target": "SAU", "allocation": "priority", "priorityOf": { "JPN": 3, "KOR": 2, "DEU": 1 } }
```

- `priorityOf` is needed with `"priority"` and refused with any other rule. Unknown ids stop the run. **A score is an assumption** (for example a willingness-to-pay rank) and must be stated in the plan.
- The rule only changes how a seller shares what it exports. How much it exports (rationing between home and export, `homePriority`) is unchanged.
- Every rule is one pure function, `allocate(rule, amount, orders, key)` in `model.js`. It always ships exactly the amount the seller exports (or every order in full, if that is less), and never more than an order (tested on 2,000 random cases with a fixed seed).
- With closures (change 2), an order counts only up to what its lane can carry, so the other rules move oil to open routes; `"proRata"` keeps the change-2 behaviour (what does not fit stays with the seller).
- The seller's reliability seen by buyers (`gradual`, `choice`) is still its total delivered ÷ total ordered, the same for all its buyers.

---

## Change 6. Export-only shocks and bans that set each other off: `shockKind`, `banRule`

**`shockKind`.** `"output"` (default) is the old shock: production falls (and with `exportHit`, export ability too). `"export"` is an **export ban**: production is untouched and only export ability falls by the shock's share, so the country keeps its goods at home. It applies to `target` and every place in `alsoTargets`. `exportHit` is ignored with `"export"`.

```json
"fixed": { "year": 2019, "target": "SAU", "shockKind": "export", "severity": 0.5 }
```

**`banRule`.** Places that decide for themselves to ban exports.

```json
"banRule": { "peers": ["RUS", "SAU", "USA", "CAN"], "theta": 0.05, "k": 2, "length": 6, "cut": 0.8 }
```

- `peers`: the places that may ban (node ids, no repeats; unknown ids stop the run).
- After each step, a peer that is not banning **starts a ban from the next step** if
  - its shortage that step is above `theta` × its normal use (the default `trigger: "shortage"`), or, with `trigger: "stock"`, its stock is below `theta` × its full stock (places with no stock never trigger this way), **or**
  - at least `k` **other** peers are banning that step.
- A ban lasts `length` steps and multiplies the peer's export ability by 1 − `cut`. When it ends, the peer can start again at once if the conditions still hold.
- Each frame gets `banned` (true/false for every place) when `banRule` is on, so a measure can count bans and chain size later (no new CSV column was added).
- `theta`, `k`, `length` and `cut` are **assumptions** to sweep, not known values.
- The decision is one function, `decideBans(banLeft, banned, now, rule)` in `model.js`, so another decision maker (robot-diplomat-test) can replace it later.
- A ban does not lower production: the banning place makes only what its home and its remaining exports take.

---

## Change 7. Demand shocks: `demandShock`

**In plain words.** Some places suddenly want more (Europe's LNG rush in 2022, or precautionary buying). `demandShock` raises their demand for a while, and they place extra orders to get it.

```json
"demandShock": { "nodes": ["DEU", "WEUR", "FRA"], "jump": 0.3, "startStep": 2, "duration": 6, "repair": 4 }
```

- `jump` is the share added to normal demand (0.3 = 30% more), from 0 to 10. The timing is the same rule as the main shock. `nodes` are node ids, no repeats; unknown ids stop the run.
- The starting world does not change: production is still worked out from **normal** demand.
- Each step, a shocked place's extra need (normal demand × jump now) is added to its orders, spread over its routes in proportion to their normal flow and never above a route's capacity (so routes with no normal flow get none of it). Extra need that does not fit is tried again next step. When the jump falls, the extra orders are taken back in proportion to its current orders. After that, normal switching and returning apply.
- Home rationing, stock drawing and the shortage use **this step's demand**. **Decision written down:** shortage is measured against the shocked demand, so a place short of its extra demand counts as short. Shares that divide by demand in `measure()` (`hardestShare`, `shortageShare`) still divide by **normal** demand. Change this if a question needs the other choice.
- Each frame gets `demandNow` when on.

---

## Change 8. Term contracts: `termShare`

**In plain words.** Part of what a buyer gets comes on long contracts that cannot be switched (much LNG is sold this way). `termShare` says how much.

```json
"termShare": { "JPN": 0.7, "KOR": 0.7, "DEU": 0.2 }      or      "termShare": 0.5
```

- A number (the same for every buyer) or `{ buyer ID: share }` (places not named: 0). Shares from 0 to 1. Unknown ids stop the run.
- On each route, the contract volume = the buyer's share × the route's **normal** flow. It never changes during the run.
- **Shipping:** a seller fills contract volumes first (pro-rata among them if it cannot fill them all), then spot orders with what is left, by the `allocation` rule (change 5; pro-rata by default).
- **Switching:** only the unfilled **spot** part of an order can move. The contract part never moves, and orders moved onto a route are spot.
- `termShare: 1` gives exactly the same frames as `switching: 0` (tested), and `0` (or `{}`) is the old model.
- **Assumed:** the shares themselves (contract terms are mostly paywalled, see `research/open-questions.md`), and that a contract is a fixed volume on one route.

---

## Change 3. New commodities: `product`, `production` (built 20 December 2026, afternoon)

**Built after Pranav uploaded the data** (20 December 2026). Until then this section said "skipped, waiting for data" and listed the files to download (see git history before this commit). Like changes 1-8, it is a draft by an AI (Claude) that Pranav has not accepted.

**In plain words.** The model never cared what the goods are; only the data did. Now a plan can pick the product:

```json
"fixed": { "year": 2022, "product": "1006", "production": "usda_psd", "data": "corrected", "target": "IND", "shockKind": "export", "severity": 0.4 }
```

| `product` | What | `production` (where output comes from) | Unit (rate / amounts in results) | Grade checked against | Stocks |
|---|---|---|---|---|---|
| `"270900"` (default) | crude oil | `"eia"` (only) | thousand barrels a day / million barrels | JODI-Oil use | `stocks: "jodi"` |
| `"1006"` | rice, milled equivalent (HS 100610-100640) | `"usda_psd"` (PSD milled production) or `"faostat"` (FAOSTAT paddy x PSD milling rate) | tonnes a day / thousand tonnes | USDA PSD domestic consumption | `stocks: "usda_psd"` (PSD ending stocks) |
| `"1001"` | wheat and meslin (HS 100111-100199) | `"usda_psd"` or `"faostat"` | tonnes a day / thousand tonnes | USDA PSD domestic consumption | `stocks: "usda_psd"` |
| `"271111"` | LNG | `"jodi_gas"` (JODI LNG exports, else BACI exports) or `"trade"` | tonnes of LNG a day / thousand tonnes | JODI-Gas LNG imports | none |
| `"310210"` | urea | `"trade"` only: **ASSUMED** rule | tonnes a day / thousand tonnes | nothing to check against | none |
| `"310420"` | potassium chloride (potash) | `"trade"` only: **ASSUMED** rule | tonnes a day / thousand tonnes | nothing to check against | none |
| `"811292"` | **HS 811292 = gallium, germanium, hafnium, indium, niobium, rhenium and vanadium (bundled)** | `"trade"` only: **ASSUMED** rule | kilograms a day / tonnes | nothing to check against | none |

- `product` defaults to `"270900"`. Left out, or written out as `"270900"`, every result is byte-identical to before (tested: `simulation/tests/products.test.js` and `defaults-identical.test.js`).
- A research plan for any other product must state `production` (the runner refuses it otherwise), and `data` must be `"corrected"` (price rule, like crude's baseline) or `"reported"` (BACI quantities as reported, missing ones left out). The oil-only versions (`baseline`, `low_only`, `low_and_missing`) and the oil-only spare placements (`saudi`, `middle_east`) are refused for other products; `spareWhere: "even"` works.
- **Units.** Each data file records its unit and `volumeDivisor`. `metrics.js` now multiplies rates by `stepDays / volumeDivisor` instead of the fixed `/ 1000` (oil's divisor is still 1000, so oil numbers do not change). All result columns (`lost`, `passedOn`, ...) are in the product's `volumeUnit`.
- **Places left out of conclusions** (`net.excluded`): for crude, as before (Turkey, Taiwan and places graded poor). For other products: places graded poor that year in either quantity version. An unreliable place cannot be the disrupted place.
- **Network settings** (spare 3%, route growth 3x, switching speeds, ...) are crude oil's for every product. **ASSUMED**: no source says grain or gas buyers switch like oil buyers.

**Code.**
- `simulation/js/network.js`: `buildNetwork(year, { product, production, data, routeGrowth, routeTags })`. For crude it calls `buildOilNetwork` unchanged. `oil-network.js` is not changed.
- `simulation/js/data/<product>-<production>.js`: one generated file per product and source, with both quantity versions for 2017-2024.
- `src/build_product_network.py --product <code> --production <source>` (or `--all`) builds them and writes `data/products/<product>-<production>/` (node flows, node balances with grades, replaced quantities, yearly summary, manifest with sha256 of every input and output). It is deterministic (same files every time). `--product 270900` runs `src/build_oil_network.py`.
- `simulation/tools/experiment.js`: settings `product`, `production`; `stocks: "usda_psd"`; product-aware plan checks and manifest.
- `src/verify_baci_filtered.py`: the crude check below.

**Data used (all uploaded by Pranav on 20 December 2026, records in `data/raw/<source>/*.source.json`).**
- BACI: `data/raw/baci/BACI_HS17_filtered.csv.gz` (Pranav's filter of the official zip, 13 product codes, committed). **Check:** its 270900 rows, run through the unchanged crude rules, rebuild every node flow, every replaced quantity, every simulator route and every node's use in the committed crude data for all 8 years, to the rounding of the committed files (`BACI_HS17_filtered.csv.gz.verification.json`). The sha256 of the zip Pranav filtered is not known yet: there is a field for it.
- FAOSTAT QCL (CC BY 4.0): raw zip is 25.1 MB, so only a rice and wheat extract is committed (`data/products/faostat_extract.csv`).
- USDA PSD grains (CC BY 4.0): raw zip committed.
- JODI-Gas (freely available, must be cited; no redistribution terms stated): raw file **not** committed; a yearly LNG extract is (`data/products/jodi_gas_lng_extract.csv`). The builder works from the committed extracts, and checks them against the raw files when those are present.

**Data quality (grade = derived use vs the check, the same 15% / 30% limits as crude; share of world use graded good, corrected quantities, 2017-2024).** Rice (PSD) 96-98%, rice (FAOSTAT) 83-99%, wheat 58-74% (Australia, Canada, North Korea and some years Russia, Turkey and Saudi Arabia graded poor), LNG (jodi_gas) 60-78%, LNG (trade) 72-88% (the USA, Turkey and several European nodes graded poor). EU members are "unchecked" for rice and wheat, because PSD reports the EU as one. Urea, potash and HS 811292 have nothing to check against: every place is "nothing to check against". See each `data/products/*/node_balances.csv`.

**ASSUMED (to be checked by Pranav):**
- **Urea, potash, HS 811292 and LNG `"trade"`: production = exports.** No production source is in this repository (USGS or IFA would be one). Each place makes what it exports, so its use equals its imports: goods made and used at home are missing. Shortage shares are therefore shares of *imported* use.
- **HS 811292 is not gallium.** It bundles seven metals. A question about gallium that uses it assumes the bundle behaves like gallium. Flagged in the data file and the graph (`assumption:agentcountry:hs811292-is-gallium`).
- Rice: brown (100620) and broken (100640) rice counted tonne for tonne as milled; BACI paddy (100610) x the PSD world milling rate. FAOSTAT paddy x each country's PSD milling rate (or the world rate).
- USDA PSD: the EU row is shared between members by FAOSTAT production shares; a marketing year is treated as the calendar year it starts in.
- LNG `"jodi_gas"`: LNG production = LNG exports (JODI where all 12 months are reported, else BACI). Million m3 to tonnes uses 1.38 million m3 per thousand tonnes, worked out from JODI rows that report both units. Where JODI and BACI disagree on exports, the gap becomes LNG "use" at the exporter (for example about 30,000 t a day in the USA in 2022); the grade marks it poor.
- The price rule is applied per 6-digit code and year (rice has very different prices for paddy, milled and broken rice). Rice has many replaced rows (5-15% of value a year).

**Not built:** the map page does not offer products yet; no USGS or IFA production data; no feedstock or two-product link (needed for 10 Fertilizer Ripple and refinery-bottleneck).
