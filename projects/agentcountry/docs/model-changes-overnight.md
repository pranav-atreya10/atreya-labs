# Model changes drafted overnight (20 December 2026)

**Draft, written by an AI (Claude) on branch `overnight/model-changes`. Pranav has not accepted any of it.** The design is in `research/MODEL_CHANGES.md`; each change is an open decision node in the lab graph (`node lab/graph/graph.js find "Model change"`).

**Every change is off by default.** With the new settings left out, or written out at their default, every result is byte-identical to before: `simulation/tests/defaults-identical.test.js` rebuilds `experiments/output/smoke_v4.csv` and compares it byte for byte, and compares whole runs (every frame) with and without the default settings.

No research experiment was run with any of these settings, and nothing here is a result.

| Change | Setting(s) | Default | Status |
|---|---|---|---|
| 1. Several targets in one shock | `alsoTargets` | `[]` | done |
| 2. Chokepoint tags and route closures | `closures` | `[]` | done |
| 3. New commodities | (`product`) | | **skipped: needs data, see the end of this file** |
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

## Change 3. New commodities: skipped, waiting for data

**Not built.** Change 3 needs trade and production files for each new product, and none is in the repository: `data/raw/` holds only `.source.json` records (the raw files are not committed because of size and terms), and nothing for rice, wheat, LNG or fertilizer. This session could not download anything (its network reaches only package registries and GitHub), so the files must be downloaded by Pranav. Nothing below was downloaded or checked by this session.

**Where the URLs come from.** The repository records a URL only for BACI (`data/raw/baci/BACI_HS17_V202601.zip.source.json` and the graph node `dataset:baci`). The graph nodes `dataset:faostat`, `dataset:usda-psd`, `dataset:jodi-gas` and `dataset:giignl-report` say "not checked yet", and `research/open-questions.md` gives no URL for them. The other URLs below are **the usual public pages, written from the AI's general knowledge, not from the repository: open each one and check it before downloading.**

| # | What | Dataset and URL | Product codes / items | Years | Put it in |
|---|---|---|---|---|---|
| 1 | Trade for every product | CEPII BACI HS17, release 202601: `https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS17_V202601.zip` (from `dataset:baci`; the **same file** as crude, so one download covers every product below) | rice HS 1006 (100610, 100620, 100630, 100640); wheat HS 1001 (100111, 100119, 100191, 100199); LNG 271111; urea 310210 | 2017-2024 (rice: at least 2022-2024 for the 2023 ban) | `data/raw/baci/` (same name; check the sha256 in its `.source.json`) |
| 2 | Rice and wheat production | FAOSTAT "Crops and livestock products" (domain QCL), bulk file "All Data (Normalized)": `https://www.fao.org/faostat/en/#data/QCL` (check) | items Rice (paddy; convert to milled with a stated factor) and Wheat; element Production | 2017-2024 | `data/raw/faostat/` |
| 3 | Rice and wheat production and stocks (alternative, and the only stock source) | USDA FAS PSD Online, downloads page, file `psd_grains_pulses_csv.zip`: `https://apps.fas.usda.gov/psdonline/app/index.html#/app/downloads` (check) | commodities Rice, Milled and Wheat; attributes Production, Ending Stocks, Domestic Consumption | marketing years 2017/18-2024/25 | `data/raw/usda_psd/` |
| 4 | LNG and gas production | JODI-Gas World Database: `https://www.jodidata.org/gas/` (check; the oil files came from `jodidata.org`, see `dataset:jodi-oil`) | natural gas production, LNG imports and exports, closing stocks | 2017-2024 | `data/raw/jodi_gas/` |
| 5 | LNG contracts (for change 8) | GIIGNL Annual Report: `https://giignl.org/` (check; **its terms must be read first**, `research/MODEL_CHANGES.md` says so) | contract volumes by importer | latest | `data/raw/giignl/` |

For every file: write `<file>.source.json` next to it (url, date retrieved, bytes, sha256, licence, years), like the existing ones. Licences: FAOSTAT and USDA PSD are public (check the exact wording); BACI is Etalab 2.0 (recorded); JODI and GIIGNL terms are not recorded.

**Then** the design in `research/MODEL_CHANGES.md` (section 3) applies: a general `buildNetwork(year, { product })`, a builder that takes `--product` and `--production <source>` (`src/aggregate_baci_network.py` already takes `--product`), a `volumePerStep` per product in place of the fixed `/ 1000` in `metrics.js`, and a plan setting `product` (default `"270900"`).
