# Results: The Double Squeeze (lane-closure version)

> **Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**
> The model (agentcountry version 4 plus the overnight model changes, which Pranav has not accepted yet) is an **unvalidated prototype**. Everything below is a claim about **the model**, not about real countries, real oil markets or the real 2026 Hormuz and Red Sea crises. Nothing here is a finding about the world.

- Plan: [`main.json`](main.json) (pre-registered and committed in `cece0f0` before running). Scenario: [`scenario.js`](scenario.js). Analysis: [`analysis/analyze.py`](analysis/analyze.py) → [`analysis/groups.csv`](analysis/groups.csv), [`analysis/summary.json`](analysis/summary.json).
- Data: `output/main.csv`, 432 runs. **csv sha256** `3c479af1c0778ac7b4042e9b0b695e450652cee425dd69b8607e1bc9271e6a15`. **Code fingerprint** (lab) `79eaffb3b66dc858450b1c50dd971bd16375ee8929ebfa5e019bd81f6d42c6ac`. Git commit at run time `cece0f0`, no uncommitted model changes (from `output/main.manifest.json`).

## The question in one line

When two sea lanes ("chokepoints") are shut at the same time, is the world's oil shortage just the two single shortages added up, or more ("explode")?

## What ran

- **Three pairs of lanes:** Hormuz + Bab-el-Mandeb (the Gulf plus the Red Sea, like 2026), Hormuz + Malacca (the Gulf plus the way to East Asia), Bab-el-Mandeb + Turkish Straits (the Red Sea plus the Black Sea exit).
- For each pair: **nothing closed, lane A alone, lane B alone, both at once.** Each closure starts in month 2, is shut for 6 months, then reopens in a straight line over 4 months.
- **Half closed (0.5) and fully closed (1)**; years **2018, 2020, 2022**; both data versions (**reported, corrected**); switching **0, 0.4, 0.8** (how easily buyers move orders to other sellers).
- 3 × 4 × 2 × 3 × 2 × 3 = **432 runs**, grouped into **108 comparison groups** of 4 runs each. Other settings copy `main_v4.json` (no stocks, seller rule "choice", 3% spare output spread evenly).
- Outcome: the **world shortage** over the whole run (million barrels, every place counted). For each group:
  **R = extra shortage with both lanes shut ÷ (extra shortage with A alone + extra shortage with B alone).**
  R = 1 means "adds up exactly". Bands fixed in advance: **R > 1.25 "explodes"**, 1.10–1.25 "superadditive", 0.90–1.10 "adds up", below 0.90 "subadditive".

### What "closing a lane" means in this model (plainly)

A closed lane does **not** send ships another way. There is **no detour round the Cape of Good Hope** or through any other lane: each route (seller → buyer) has a fixed list of lanes it crosses, worked out once from the shortest sea path between AI-picked ports. Routes tagged "cape" are only routes whose normal shortest path already goes round the Cape. Closing a lane lowers how much every route through it can carry. The seller keeps the oil that cannot ship, and buyers may move orders to other sellers whose routes are open. So "rerouting" in the model means **changing supplier**, never changing path.

## Verdict: **mixed** (by the pre-registered rules)

Test A asked: with switching on (0.4 or 0.8), is R ≤ 1.10 in at least 80% of the groups, and in more than half of the groups within every pair, severity, year, data version and switching level?

- **28 of 36 judged groups (78%) had R ≤ 1.10.** That is below the 80% needed, but above 50%, so the result is **mixed**, not "not supported".
- **The Bab-el-Mandeb + Turkish Straits pair failed:** only 4 of its 12 groups had R ≤ 1.10. It was superadditive in 4 groups and **"exploded" (R > 1.25) in 4** (2018 and 2020, switching 0.8, both data versions).
- **All 36 half-closure groups with switching on were "too small to judge"** by the rule fixed in advance (A alone + B alone < 1 million barrels), so the half-closure subgroup had no judged groups at all and could not pass. As explained below, this is not because nothing happened: it is the most extreme superadditive case in the whole grid.

Test B (a rule check, not part of the verdict): with switching 0, R was below 1 in **all 18** judged groups, as the model rules require. No sign of a bug there. The "nothing closed" runs gave a world shortage of exactly 0 and repeated exactly.

## Tables

**Full closures, R by pair and switching** (min / median / max over 3 years × 2 data versions):

| Pair | switching 0 | switching 0.4 | switching 0.8 |
|---|---|---|---|
| Hormuz + Bab-el-Mandeb | 0.90 / 0.94 / 0.94 | 0.95 / 0.98 / 0.98 | 0.98 / 1.00 / 1.01 |
| Hormuz + Malacca | 0.66 / 0.66 / 0.68 | 0.67 / 0.67 / 0.70 | 0.67 / 0.68 / 0.70 |
| Bab-el-Mandeb + Turkish Straits | 0.87 / 0.97 / 0.99 | 1.04 / 1.16 / 1.19 | 1.04 / 1.29 / 1.37 |

**Bands of the 36 judged Test A groups (switching 0.4 and 0.8, full closures):**

| Pair | subadditive | adds up | superadditive | explodes |
|---|---|---|---|---|
| Hormuz + Bab-el-Mandeb | 0 | 12 | 0 | 0 |
| Hormuz + Malacca | 12 | 0 | 0 | 0 |
| Bab-el-Mandeb + Turkish Straits | 0 | 4 | 4 | 4 |

**Example, 2022, corrected data, fully closed, switching 0.4** (extra world shortage, million barrels):

| Pair | A alone | B alone | A + B | both at once | R |
|---|---|---|---|---|---|
| Hormuz + Bab-el-Mandeb | 3,685 | 335 | 4,019 | 3,955 | 0.98 |
| Hormuz + Malacca | 3,685 | 2,432 | 6,117 | 4,095 | 0.67 |
| Bab-el-Mandeb + Turkish Straits | 335 | 186 | 520 | 539 | 1.04 |

**Half closures (0.5):** in **every one of the 54 groups**, each lane alone caused **exactly 0** extra shortage, but both together caused some in 50 of them: Hormuz + Malacca 245 to 536 million barrels, Hormuz + Bab-el-Mandeb 9 to 87, Bab-el-Mandeb + Turkish Straits 0.8 to 40.

## Figures

![R for full closures](figures/ratio_full_closure.png)

*Figure 1. Full closures. Each line is one year and data version. Hormuz pairs stay at or below "adds up"; the Red Sea + Black Sea pair rises above it as switching gets easier.*

![Half closures](figures/half_closure.png)

*Figure 2. Half closures, 2022 corrected. Each lane alone causes no shortage at all; both together do.*

![Example 2022](figures/example_2022.png)

*Figure 3. Full closures, 2022 corrected, switching 0.4: the single shortages stacked, next to the shortage with both lanes shut.*

## What it means (in the model)

1. **Pairs that include Hormuz add up or less.** Hormuz alone strands most Gulf oil: in the AI-picked ports every Gulf export crosses Hormuz, so the oil cannot go anywhere. The second lane mostly cuts routes that Hormuz had already cut (Gulf → Europe through the Red Sea, Gulf → East Asia through Malacca), so adding the two single shortages counts that oil twice. Hormuz + Malacca is strongly subadditive (R about 0.67) because the overlap is large: R almost equals the pure overlap of the blocked routes (0.64 to 0.67).
2. **The Red Sea + Black Sea pair becomes superadditive once buyers switch, and more so the easier switching is.** With no switching it is subadditive (R 0.87 to 0.99). Switching helps a lot with either lane alone, but much less with both shut, because the replacement oil for one lane goes through the other. Example, 2020 corrected: switching (0.8 instead of 0) took away 441 million barrels of the Red Sea shortage and 263 of the Black Sea shortage (704 together), but only 584 when both were shut. This is the mechanism the question was about ("buyers fleeing one disruption switch to suppliers behind the other"). In 2022 the same pair only just added up (R 1.04 to 1.05).
3. **Easier switching always raised R** (18 of 18 comparisons of switching 0.8 vs 0.4), by 0.0002 to 0.18.
4. **Half closures show a threshold in the model, not a real "half closure".** A route may carry up to 3 times its normal flow (`ROUTE_GROWTH = 3`, an assumption with no source), and a closure lowers what the route **may** carry, not what it does carry. So a lane closed by half still leaves 1.5 times the normal flow of room, and nothing happens. Two half-closed lanes leave a route through both of them 25% open, which is 0.75 times its normal flow, so it bites. From the rules: a single lane only bites above about 67% closed, while two lanes on the same route bite above about 42% each. Between those, any second closure turns "nothing" into "something": superadditive without limit. This is a property of how closures were built (see `notes/model-issues.md`), and the rule written before the run set these groups aside as "too small", so they are reported, not counted.

## Disagreements and things that do not fit the hypothesis

- The hypothesis said R ≤ 1.10 "in almost every case". It held for both Hormuz pairs in every year, data version and switching level, but not for Bab-el-Mandeb + Turkish Straits in 2018 and 2020 (8 of 12 groups above 1.10) or for half closures.
- The year matters for the Red Sea + Black Sea pair: superadditive in 2018 and 2020, only just additive in 2022.
- The two data versions agree closely everywhere (same bands in every group).
- Using `lostChecked` (places with unreliable data left out) gives the same number of groups in each band among the 36 Test A groups (28 of 36 at R ≤ 1.10); 2 of all 108 groups change band.
- Not part of the question, but odd: with Hormuz shut, the **world** shortage was a little larger with switching 0.4 than with no switching (for example 3,675 vs 3,397 million barrels in 2018). Switching moves oil but cannot make it; this looks like the "switching passes shortage on" effect studied in `main_v4.json`, and was not looked into here.

## Limitations

- **Prototype model, not validated.** The validation test named for this question (the 2026 Hormuz closure while the Red Sea was impaired) was not run. Nothing here may be called a finding.
- **Ports and route tags are ASSUMED** (picked by an AI, computed with `searoute`). Every Saudi and Middle East export crosses Hormuz (no Yanbu, no Fujairah, no East-West pipeline); pipelines (Canada → USA, Druzhba, Russia → China, Kazakhstan → Black Sea) are treated as sea routes. Tanker size is ignored.
- **No rerouting:** a closed lane never sends a cargo round the Cape; only changing supplier is possible. Real ships did go round the Cape in 2024-2026, with longer trips. The model has no trip lengths at all.
- **"Half closed" does not mean half the ships.** Because closures cut route room, not flow, half closures of one lane do nothing (point 4 above). Results for severity below 1 should not be read as "partial closure" effects.
- The `blockedTrade` column is normal flow × share closed. For full closures it equals the trade that could not ship; for half closures it is **not** what was blocked (nothing was).
- No stocks (stockDays 0), one timing (6 months shut, 4 to reopen), one spare placement, one seller rule. All runs are deterministic; no p-values.
- The question asks about "commodity shortages"; only crude oil exists in the model (model change 3, new commodities, is waiting for data).

## Reproduce

```
node lab/run.js research/questions/06-double-squeeze/main.json --workers 1
python3 research/questions/06-double-squeeze/analysis/analyze.py
```
