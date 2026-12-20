# Model issues found by The Double Squeeze (20 December 2026)

Written by an AI (Claude) during the overnight run. These are for Pranav to look at in `projects/agentcountry/`; this session did not change the model.

## 1. A partial lane closure cuts route ROOM, not route FLOW, so a single closure below about 67% does nothing

`closures[].severity` lowers what a route may carry to `capacity × share open`, and `capacity = 3 × normal flow` (`ROUTE_GROWTH = 3` in `simulation/js/oil-network.js`, "No source: test other values"). With orders at their normal level a route only ships less when `3 × (1 − s) < 1`, i.e. when the lane is more than 2/3 closed. In `output/main.csv` every half closure (severity 0.5) of a single lane gave **exactly 0** extra world shortage, in all 54 groups, while two half-closed lanes on the same route (25% open = 0.75 × normal flow) did cause shortage.

So "severity 0.5" does not mean "half the ships get through". Possible fixes (a model decision, not made here):
- make a closure cut to `share open × normal flow` (the lane's own throughput), or
- give each lane its own capacity, or
- state in `docs/model-changes-overnight.md` that severity is a share of route room, and that only severities above 1 − 1/routeGrowth bite.

## 2. No rerouting

A closed lane never sends a cargo round the Cape (or any other way). Routes keep one fixed tag list from the shortest sea path. The only reaction is switching supplier. Real tankers did go round the Cape in 2024-2026. Rerouting would need alternative paths per route and trip lengths (the model has no transit time beyond one step).

## 3. Suez and Bab-el-Mandeb are the same lane in the route tags

Every route tagged `suez` is also tagged `bab-el-mandeb` (424 routes each in `simulation/js/route-tags.js`). Closing Suez alone is therefore the same as closing Suez and Bab-el-Mandeb. The reverse also holds: no route has one of the two tags without the other, so the two tags are interchangeable for closures. This plan used `bab-el-mandeb` only. In reality some Gulf → Europe oil used the SUMED pipeline and some Saudi oil leaves from Yanbu on the Red Sea; neither is in the tags.

## 4. The `blockedTrade` column of this question's scenario

It is `normal flow × share closed`, summed. For full closures it equals the trade that could not ship; for partial closures it is not (see issue 1). Kept as written because the plan was pre-registered with it.
