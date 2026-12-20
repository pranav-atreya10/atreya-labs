# Notes: The Stockpile Shuffle

Reading notes, ideas and open problems. Put a source link next to every fact.

## Overnight run, 20 December 2026 (AI, Claude)

**Judgement calls (all written into `main.json`):**
- Holders = 15 IEA-member nodes (`data/iea-holders.json`). The member list is from the AI's general knowledge. The repository only sources the count, 32, from the IEA March 2026 news release cited in `research/open-questions.md`. Regions were called holders when the members are most of their crude use. That is a judgement, and EEUR (Poland, Czechia, Hungary and Slovakia against Belarus, Ukraine and Moldova) is the weakest call. BALKAN (only Greece) and OCEANIA (only New Zealand) are not holders.
- Shock size: 90% for 4 months, then 4 months of repair. Flows fell below 10% of normal (IEA), and transits were still low in July (USNI News); both are cited in `research/open-questions.md`. The release starts one month after the shock (the IEA agreed on 11 March 2026), offers 5% of full stock a month for 4 months (about 20%, close to 400 mb), and 10% as a sensitivity.
- `membersFirst` (priority 1 for holders) stands in for "highest bidder". The model has no prices.
- Places without JODI stock days get 0 or 30 days. Both are run.

**What the model changes cannot do yet (for Pranav / `research/MODEL_CHANGES.md`):**
- The sharing rule (`allocation`) applies to **every** short seller, so "released barrels go to the highest bidder / worst hit" cannot be tested separately from "all oil goes...". A release-only allocation rule would be needed.
- Released stock can only go to a holder's **existing** routes (plus the orders buyers switch to it). A holder with no export routes (Japan, Korea) can only use its release at home, which is close to its normal stock draw.
- No measure of where released barrels physically end up (only the shortage change). Adding a per-node "received from release" column would need model frames that track the origin of oil.
- No 2026 network; the route tags for Hormuz are AI-assumed (all Saudi exports cross Hormuz, Yanbu ignored).
- `lab/run.js` does not quote CSV values, which is why `scenario.js` turns scalars into the list and object settings.

**Bug check:** `analysis/check_double_count.js` found no double counting with `alsoTargets` (SAU and MEAST share no country; the joint lostOutput equals the two single ones to 5e-13; the group columns add up to `lost`).
