# Notes: strait version (main_strait.json)

Written by an AI (Claude) on 20 December 2026, during the overnight run. For Pranav to read.

## Model problem: a closure below 2/3 does nothing in unchanged agentcountry

- Model change 2 caps a closed route at `capacity x share open` (`model.js`, shipping step, `r.capacity * open[k]`).
- Capacity is `ROUTE_GROWTH x flow` = 3 x the normal flow (`oil-network.js`, `ROUTE_GROWTH = 3`).
- So `closures: [{ tag: "hormuz", severity: 0.5, ... }]` still lets 1.5 x the normal flow through: it blocks nothing. Only severities above 2/3 block anything, and the reopening months are shorter than they look (a route 34% open already carries its full normal flow).
- Seen by reading the code before any run; confirmed by `smoke_strait.json` (2019): `hormuzRoom: "model"` with severity 0.5 gave zero shortage.
- **What this plan did:** `scenario_strait.js` sets every Hormuz route's capacity to its normal flow (`hormuzRoom: "flow"`), so a closure's severity means the share of the normal flow that cannot pass. This is done in the question folder; agentcountry was not changed.
- **Suggestion for agentcountry (not done, not allowed in this session):** make a closure cap a route at `flow x share open` (or `min(capacity, flow) x share open`), or document that `severity` is a share of capacity. Any other question that uses `closures` with a severity below 1 (06, exposure-scorecard, narrow-canal) meets the same problem.

## The outcome had to change

A closure is not a loss of output: the Gulf keeps producing. The node-shock outcome (shortage / lost output) has no denominator here, and `lostOutput` from agentcountry is 0 (the main shock has size 0). The strait outcome is shortage outside SAU + MEAST divided by the normal Hormuz flow that the closure stopped (`hormuzBlocked`, computed from each frame's `open` share in `scenario_strait.js`).

## Other things a reader should know

- agentcountry requires a disrupted `target` for every run. The plan uses `target: "MEAST"` with `severity: 0`, `duration: 0`, `repair: 0`. Columns timed from the main shock (`recoverySteps`, `lostOutput`, `passedOnPerLostBarrel`, `lostByOthers`, which still counts SAU) mean nothing in this plan.
- `stocks: "jodi"` cannot be a grid value (the setting only has one allowed value), so the scenario's scalar `stockMode` turns it on.
- `lab/run.js` does not quote list values, so `closures` is built by the scenario's `settings()` hook from scalar `closureMonths` and `closureSeverity`.

## Still missing for the question as written

- Pipelines around the strait (Saudi East-West to Yanbu, UAE Habshan-Fujairah): the route tags give every Saudi and MEAST route the Hormuz tag.
- A real stock number for places that report nothing to JODI (China above all).
- Stock releases (change 4's `release`) and close-reopen-close patterns: not in this plan.
- "Unknown end date": buyers in the model never look ahead, so it would change nothing.
