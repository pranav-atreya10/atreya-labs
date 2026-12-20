# Notes: The Narrow Canal

Reading notes, ideas and open problems. Put a source link next to every fact.

## Overnight run notes (AI, 20 December 2026)

- **Closure severity is not "share of flow blocked".** In agentcountry a closure of severity s lets a route carry capacity x (1 - s), and capacity = routeGrowth (3) x normal flow. So a 50% closure still lets 1.5 x the normal flow through and cuts nothing. `scenario.js` converts a wanted cut c of normal flow into severity 1 - (1 - c) / 3. Anyone using `closures` with partial severity should know this (worth a line in agentcountry's docs; not changed here).
- The cap is per route; agentcountry has no lane-wide pool of transit slots, so a "who gets a slot" auction cannot be expressed. The `allocation` rule decides only how a short **seller** shares its exports.
- The `priority` allocation rule needs a score per place; no sourced score (for example willingness to pay) exists in the repository.
