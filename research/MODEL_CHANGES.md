# Model changes the research questions need

Most research questions can only partly run on today's agentcountry model. This file lists the changes **inside the model** that would unlock them, in the order to build them.

> **Where to do this work:** in the **agentcountry repository**, after it has been migrated into `projects/agentcountry/` with its full history (see `MIGRATION.md`). Do **not** do it in the current snapshot: the migration replaces that folder, and another session is editing the real agentcountry right now.
>
> **Line numbers** below are from the snapshot in `projects/agentcountry/simulation/js/` (December 2026). Check them again after the migration: the function names are the safer guide.
>
> **Nothing here is a result.** These are designs, written by an AI, for Pranav to accept, change or reject. Each one is an open `decision` node in the lab graph (`node lab/graph/graph.js find "Model change"`), and each question that needs it is linked to it with `depends_on`.

## What can already be done without any model change

`lab/adapters/agentcountry.js` lets a question folder add a `scenario.js` (see the README, "Research questions"). A scenario can, **before the run starts**: change settings, drop or cap routes, add or rewire routes, and add result columns. It **cannot** change what happens during the run (the six steps in `model.js`). So:

- Anything that is a different starting network (bloc splits, a static "leak" route through a connector country, a cap on route growth) runs today.
- Anything that happens part-way through a run (a strait closing in month 3, a stock release, a ban that is triggered by a shortage, a demand jump) needs a change below.

Two traps when changing the network in a scenario:
1. `prepare()` (`model.js` lines 45-67) works out each node's production as **demand + exports - imports**. Removing a route before the run therefore changes how much the countries at both ends produce. That is a different world, not a shock.
2. If decision D6 ("Reject unknown setting names") is accepted, `simulate()` will refuse settings it does not know. Scenario settings are safe, because the adapter takes them out first (`params` in `scenario.js`).

## Build order

The order puts first the changes that unlock the most questions, counting small changes that later changes build on.

| Order | Change | Graph node | Size | Questions that need it | Questions it completes (with the changes above it) |
|---|---|---|---|---|---|
| 1 | Several targets in one shock | `decision:agentcountry:mc1-multi-target` | small | 01, 04, 06, bystander-tipping-point | bystander-tipping-point |
| 2 | Chokepoint tags on routes, and route closures | `decision:agentcountry:mc2-chokepoint-tags` | medium | 01, 03, 06, exposure-scorecard, narrow-canal | 06, exposure-scorecard, 03 (strait version) |
| 3 | New commodities (product-code setting, non-EIA production data) | `decision:agentcountry:mc3-commodities` | large (mostly data) | 02, 04, 05, 08, 10, grain-corridor-counterfactual, refinery-bottleneck, oil-swap | 08, grain-corridor-counterfactual |
| 4 | Per-country stocks and a stock-release rule | `decision:agentcountry:mc4-stocks-release` | medium | 01, 03, 04, panic-pantry | 01 (pro-rata version) |
| 5 | Swappable allocation (shortage-sharing) rule | `decision:agentcountry:mc5-allocation-rule` | medium | 01, 02, 05, narrow-canal | 02, 01 (all versions), narrow-canal |
| 6 | Export-only shocks and an export-ban trigger rule | `decision:agentcountry:mc6-export-ban-rule` | medium | 02, 04, robot-diplomat-test | 04 |
| 7 | Demand shocks | `decision:agentcountry:mc7-demand-shock` | small | 05, panic-pantry | panic-pantry (with a buying rule, see "Bigger changes") |
| 8 | Term-contract shares | `decision:agentcountry:mc8-term-contracts` | small | 05 | 05 |

Questions not completed by any of these need a bigger new layer: see the last section.

For **every** change, the first test is the same: **with the new setting left at its default, every existing test passes and `experiments/smoke.json` gives a byte-identical CSV.** The lab test "without a scenario, a question plan's CSV is byte-identical to agentcountry's own experiment.js" will also catch a change in default behaviour.

---

## 1. Several targets in one shock

**Needed by:** 01 Stockpile Shuffle (Saudi Arabia and the rest of the Gulf, MEAST, together), 04 Ban Domino (several countries banning at once), 06 Double Squeeze (two exporter groups at once, before chokepoint tags exist), bystander-tipping-point (sanctions swept by how many countries join).

**Today:** `simulate()` has one `target` (`DEFAULTS`, line 26). It becomes one index at lines 85-86, and only that node is hit at line 115 (`const working = i === target ? 1 - shock : 1`). Line 95 (`directBuyers`) and lines 149-151 (the "disrupted" and "direct" labels) also use the single target. In `metrics.js`, `measure()` leaves only `run.target` out of "others" (`metrics.js` line 19).

**Smallest design:**
- New setting `alsoTargets: []` (default empty). The nodes in it follow the same shock path as `target`.
- In `simulate()`: `const hit = new Set([target, ...alsoTargets.map(id => net.index.get(id))])`, throwing on an unknown id like line 86 does. Line 115 becomes `hit.has(i) ? 1 - shock : 1`. Lines 95, 149 and 151 use `hit` instead of `target`.
- Return `targets: [...hit]` next to `target` (line 175). In `measure()`, "others" leaves out every node in `run.targets || [run.target]`.
- Keep `target` as the first one, so CSV columns do not change.
- Later, if needed: `alsoSeverity` for a different strength per target.

**Tests to add:** `alsoTargets: []` gives frames identical to today's; an unknown id throws; on the small synthetic network (`data.js`), hitting A and B together loses at least as much as hitting either alone; a node in `alsoTargets` is labelled "disrupted", not "direct".

## 2. Chokepoint tags on routes, and route closures

**Needed by:** 06 Double Squeeze, exposure-scorecard, narrow-canal, 01 Stockpile Shuffle (a Hormuz closure, not a Gulf production loss), 03 Clock Runs Out (today's smoke run shocks the whole MEAST node, which is not the same as closing the strait).

**Today:** routes are `[from, to, flow, capacity]` (`prepare()`, line 50). Nothing knows which sea lane a route uses. Shipping (line 133) ships `orders[k] * filled`, whatever the lane. Switching (in `nextOrders()`, line 187) offers room `routes[k].capacity - orders[k]` on every route.

**Smallest design:**
- Routes may have a fifth element: a list of chokepoint tags, for example `["hormuz", "malacca"]`. `prepare()` keeps them (`tags: [] ` when missing). The tags come from a new data file, `data/route-tags.json` (one entry per `FROM>TO` route), made from the sea-route calculator (`dataset:searoute`) or the Verschuur routing data (`dataset:verschuur-routing`), with a `.source.json`. With 40 aggregated nodes and about 320 routes this is small enough to check by hand. Each tag choice is an assumption and goes in the README table.
- New setting `closures: [{ tag, severity, startStep, duration, repair }]` (default empty), using the same shape as the main shock so `shockAt()` (lines 70-77) can be reused for each closure.
- Each step, before shipping: `open[k] = product over the route's tags of (1 - closureAt(tag, step))`.
- Shipping (line 133): `shipped[k] = Math.min(orders[k] * filled, routes[k].capacity * open[k])`. What cannot ship stays with the seller and counts as export room (line 143), so nothing disappears.
- Switching (line 187): room becomes `routes[k].capacity * open[k] - orders[k]`, so buyers never move orders onto a closed lane.
- A closure is not a production loss: the exporter keeps producing and can sell on its other routes.

**Tests to add:** no closures gives identical frames; a closure with severity 1 ships nothing on tagged routes and the same as today on untagged ones; switching never adds orders to a closed route; the amounts add up every step: produced + arrived + drawn from stock = consumed + shipped + stored + unused (a conservation check).

## 3. New commodities

**Needed by:** 02 Rice Ban Replay (rice, HS 1006), 04 Ban Domino (a food staple), 05 Gas Grab (LNG, HS 271111), 08 Nowhere-to-Switch Test (a product one country makes almost all of), 10 Fertilizer Ripple (fertilizer and a crop), grain-corridor-counterfactual (wheat, HS 1001), refinery-bottleneck and oil-swap (several linked products).

**Today:** the model itself does not care what the goods are. The commodity is fixed in the data path:
- `oil-network.js` line 13 always loads `oil-data.js`, and lines 14-18 hold oil-only settings (`ROUTE_GROWTH`, `SETTINGS`), line 31 the unit.
- `metrics.js` turns amounts into million barrels with `s.stepDays / 1000` (line 18, inside `measure()`).
- The data builder `src/build_oil_network.py` fixes `PRODUCT, YEARS = "270900", range(2017, 2025)` (line 34) and reads production only from U.S. EIA (line 33). `src/aggregate_baci_network.py` already takes `--product` (line 406).

**Smallest design:**
- A general builder `buildNetwork(year, { product, routeGrowth })` in a new `simulation/js/network.js`, which loads `simulation/js/data/<product>.js`. `oil-network.js` stays as a thin wrapper for `product: "270900"`, so every existing plan and test is unchanged.
- The data builder takes `--product` and `--production <source>`, with one small reader per source: EIA for crude oil, FAOSTAT or USDA PSD for rice and wheat, JODI-Gas or GIIGNL for LNG, USGS for minerals. Each data file records its unit and `volumePerStep` (what `metrics.js` multiplies by instead of the fixed `/ 1000`), and its own default settings.
- New plan setting `product` (default `"270900"`). The adapter passes it to `buildNetwork`.
- Every new dataset gets a `.source.json` (URL, date, licence, years) and a graph node. Licences must be checked before any download: FAOSTAT, USDA PSD and USGS are public, GIIGNL's terms must be read.

**Tests to add:** the crude network built through `network.js` is identical to `buildOilNetwork`; every product file passes the same checks as `oil.test.js` (every node present, no negative production, no route listed twice, flow at most capacity); `measure()` gives the same numbers for oil as before.

## 4. Per-country stocks and a stock-release rule

**Needed by:** 01 Stockpile Shuffle (IEA members release stocks), 03 Clock Runs Out (real stock levels per country, instead of one number for everyone), 04 Ban Domino (a ban triggered when stocks run low), panic-pantry (stock holders buying extra).

**Today:** `stockDays` is one number for every node (`DEFAULTS`, line 37). Full stocks are `demand * stockDays / stepDays` (line 99). Stocks are only drawn to fill a gap at home (line 139) and are **never exported** (comment at line 16); they refill only from goods that arrive and are not needed (line 141). The oil data already holds JODI stock days per node (`oil-data.js`, field `stockDays`, kept in `country.quality` by `oil-network.js` line 28), but the model never reads them.

**Smallest design:**
- New setting `stockDaysByNode: { ID: days }` (default none), which overrides `stockDays` for the nodes it names at line 99. A helper in `oil-network.js` can fill it from the JODI field, as an option (`stocks: "jodi"`), so the source is explicit.
- New setting `release: { holders: [ids], startStep, steps, perStep }` (default none). While the release is on, each holder takes `min(stock[i], perStep * fullStock[i])` out of its stock and adds it to its **supply** (line 120), before sharing. From there the normal sharing and shipping steps decide where it goes: at home first if `homePriority` says so, otherwise also to export buyers. That is the "pro-rata" version. The "highest bidder" and "worst-hit first" versions need change 5.
- Record `released[i]` in each frame (next to `drawn` and `stored`, line 160), so metrics can show where released barrels went.

**Tests to add:** no `stockDaysByNode` and no `release` give identical frames; stocks never go below 0; the total released is never more than the starting stock; a non-holder never releases; with `release` on and `homePriority: 1`, a holder exports released barrels only after its own gap is filled.

## 5. Swappable allocation (shortage-sharing) rule

**Needed by:** 02 Rice Ban Replay (which sharing rule matches 2023?), 01 Stockpile Shuffle (release to the highest bidder or the worst-hit), 05 Gas Grab (a rich buyer outbids others), narrow-canal (who gets through a congested lane first).

**Today:** one rule is built in. In the shipping step (lines 131-133) every buyer of a seller gets the same fraction of its order: `filled = exported / wanted`, then `shipped[k] = orders[k] * filled`.

**Smallest design:**
- New setting `allocation` (default `"proRata"`, today's rule). Move lines 132-133 into a function `allocate(rule, exported, myRoutes, orders, context)` that returns the amount shipped on each of the seller's routes. Add:
  - `"history"`: in proportion to each route's normal flow (`r.flow`), never above the order;
  - `"priority"`: buyers in the order of a list or score (`priorityOf: { ID: number }`, for example a willingness-to-pay rank, which is an assumption to state openly);
  - `"needFirst"`: buyers with the largest shortage share in the last step first.
- The function must be pure, ship exactly `exported` in total (or less only if every order is filled), and never ship more than an order.

**Tests to add:** `"proRata"` gives identical frames; for every rule, the total shipped equals the amount exported and no route gets more than its order (checked on random small cases with a fixed seed); `"priority"` fills the top buyer first.

## 6. Export-only shocks and an export-ban trigger rule

**Needed by:** 04 Ban Domino (one ban sets off others), 02 Rice Ban Replay (India's 2023 ban is an export ban, not a production loss), robot-diplomat-test (the same rule slot, with a pluggable decision maker).

**Today:** a shock always cuts production (line 117: `canProduce = production * (1 + spare) * working`). With `exportHit: 1` it also cuts export ability (line 118), but there is no way to cut exports **without** cutting production, and nothing in the model ever decides to ban.

**Smallest design:**
- New setting `shockKind` (default `"output"`). With `"export"`, the shock changes only `canExport` (line 118) and leaves `canProduce` (line 117) alone, so the country keeps its goods at home.
- New setting `banRule: { peers, theta, k, length, cut }` (default none). After each step's results (after line 157), a peer node starts a ban from the next step if its shortage share is above `theta` (or, once change 4 exists, its stock share is below `theta`), or if at least `k` peers are already banning. A ban multiplies its `canExport` by `1 - cut` for `length` steps. Record `banned` (a list of true/false) in each frame, so metrics can count the bans and the size of the chain.
- The rule is one function, `decideBans(frame, state, settings)`, so robot-diplomat-test can later swap in another decision maker in the same slot.

**Tests to add:** no `banRule` gives identical frames; `theta: 1` and `k` larger than the number of peers never ban; with `k: 1`, one ban sets off every peer on the synthetic network; `shockKind: "export"` leaves the target's own consumption unchanged.

## 7. Demand shocks

**Needed by:** 05 Gas Grab (Europe's sudden demand for LNG in 2022), panic-pantry (precautionary buying).

**Today:** demand is fixed (`assumption:agentcountry:fixed-demand`). It is read at lines 58, 125-129, 139 and 147, and `prepare()` uses it to work out production (lines 61-65). Raising a node's demand in the network itself (for example in a scenario) only raises its production, so it is not a shock.

**Smallest design:**
- New setting `demandShock: { nodes: [ids], jump, startStep, duration, repair }` (default none), with the same shape as the main shock. Each step, `demandNow[i] = demand[i] * (1 + jumpAt(step))` for the named nodes.
- `prepare()` still works out production from the **normal** demand, so the starting world does not change.
- Lines 125-129, 139 and 147 use `demandNow`. The extra need is added to the node's orders, spread over its routes in proportion to their normal flow and capped by capacity, so the buyer actually competes for more.
- Decide, and write down, whether shortage in `measure()` is measured against normal or shocked demand.

**Tests to add:** no `demandShock` gives identical frames; a jump at an importer raises its orders and lowers other importers' deliveries from the same sellers on the synthetic network; orders never go above route capacity.

## 8. Term-contract shares

**Needed by:** 05 Gas Grab (much LNG is sold on long contracts that cannot be switched).

**Today:** every order can move. Switching in `nextOrders()` (lines 185-193) moves a share of every unfilled order, and shipping (lines 131-133) treats all orders alike.

**Smallest design:**
- New setting `termShare` (a number, or `{ ID: share }` per buyer; default 0). On each route, `term[k] = termShare * r.flow` is a contract.
- Shipping: a seller fills term volumes first (pro-rata among term buyers if it cannot fill them all), then spot orders with what is left (by the rule from change 5, or pro-rata).
- Switching: only the unfilled **spot** part of an order can move; the term part never moves and is never added to.

**Tests to add:** `termShare: 0` gives identical frames; `termShare: 1` gives the same results as `switching: 0`; total shipped never exceeds what the seller exported.

---

## Bigger changes (not designed here)

These questions need a new layer, not a small change. Each needs its own design before anyone starts.

| Question | What is missing |
|---|---|
| 09 Fake Leak Detector | A **static** leak (a share of banned flow rerouted through a connector country before the run) and noisy "mirror" trade data can already be made in a `scenario.js`. A **dynamic** leak rule (rerouting that starts when a ban starts) needs a rule inside the run, best built on change 6. |
| 10 Fertilizer Ripple | Two networks (fertilizer and a crop) run together, with a delayed link: a fertilizer shortfall cuts crop output a season later. Needs change 3 first. |
| oil-swap | A substitution table between products. Needs change 3. |
| refinery-bottleneck | Several stages (ore, refined metal, product) with capacity at each stage. Needs change 3. |
| price-cap-puzzle | Prices and shipping costs, plus a "shadow fleet" capacity. The model has no prices at all. |
| payment-detour | A payment layer on trade routes (which routes can be paid for). |
| robot-diplomat-test | A pluggable decision maker (fixed rule, estimated rule, or a language model) in the ban-rule slot of change 6. |
| panic-pantry | A buying rule for stock holders (buy more when others are short), built on changes 4 and 7. |
