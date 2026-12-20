# Model changes drafted overnight (20 December 2026)

**Draft, written by an AI (Claude) on branch `overnight/model-changes`. Pranav has not accepted any of it.** The design is in `research/MODEL_CHANGES.md`; each change is an open decision node in the lab graph (`node lab/graph/graph.js find "Model change"`).

**Every change is off by default.** With the new settings left out, or written out at their default, every result is byte-identical to before: `simulation/tests/defaults-identical.test.js` rebuilds `experiments/output/smoke_v4.csv` and compares it byte for byte, and compares whole runs (every frame) with and without the default settings.

No research experiment was run with any of these settings, and nothing here is a result.

| Change | Setting(s) | Default | Status |
|---|---|---|---|
| 1. Several targets in one shock | `alsoTargets` | `[]` | done |
| 2. Chokepoint tags and route closures | `closures` | `[]` | done |

Units: the oil network uses thousand barrels a day; one step is one month.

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
