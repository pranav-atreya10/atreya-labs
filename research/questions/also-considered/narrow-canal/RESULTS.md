# Results: The Narrow Canal (model version)

**Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**

> **Unvalidated prototype — not a real-world finding.** agentcountry has never been checked against a real event, including the Panama drought of 2023-24 named in `validation/`. Everything below is about what the *model* does, not about the real Panama Canal, Suez or Malacca.
>
> **How the cap works in the model.** Each route through the lane may carry only part of its own normal flow (scenario.js converts this into model change 2's closure severity, because every model route can normally grow to 3 times its flow). There is **no lane-wide queue or slot auction**, so ships cannot bid for passage. "Who goes first" is decided by buyers switching suppliers and by how a short seller shares its exports (model change 5, `allocation`). The route tags rest on **ASSUMED ports** (for example US Gulf crude to Korea is routed through Panama).

Plan: `main.json` (committed as `20d4a64` before it was run). Scenario: `scenario.js`. Data: `output/main.csv` and `output/main.manifest.json`. Analysis: `analysis/analyze.py` (writes `analysis/comparisons.csv`, `analysis/table.csv`, `analysis/summary.json` and `figures/`). Run it again with `python3 research/questions/also-considered/narrow-canal/analysis/analyze.py`.

## What was asked

When a canal is only partly blocked (a **cap**: fewer ships a day, like the Panama drought), is that different from a **full closure**, both in how much oil goes missing and in **who** goes short? To compare fairly, every case blocks the same amount of the lane's normal oil flow: all of it for 3 months, 75% for 4 months, 50% for 6 months, or 25% for 12 months.

## What was run

- **216 runs** = 3 lanes (Panama, Suez, Malacca) x 4 cuts (100%, 75%, 50%, 25% of normal lane flow, for 3, 4, 6, 12 months) x 3 sharing rules x 3 years (2018, 2020, 2022) x 2 data versions.
- Sharing rules (what a seller does when it cannot fill every order): **proRata** (everyone gets the same share of their order), **history** (old customers keep their usual share first), **needFirst** (the places that were shortest the month before go first). The fourth rule, priority, was left out: it needs a score for every place and there is no sourced one.
- Each cap starts in month 2 and ends at once. No country loses output (`target` AUS, `severity` 0). Fixed settings: `sellerRule` choice, `sellerStrength` 30, 3% spare placed evenly, `switching` 0.4, `homePriority` 0.5, `returnRate` 0.3, no stocks. 36 months per run; 11 seconds for the whole plan.
- **Lane users** = places (with reliable data) whose normal imports through the lane are at least 1% of their normal use: Panama 6-7, Suez 16-17, Malacca 5-7. Everyone else is a **bystander**.

## The rules (fixed before the run)

- **H1:** each cap causes at least 1% less total shortage than the full closure of the same lane, rule, year and data (162 comparisons).
- **H2:** under each cap, lane users carry a larger share of the shortage than under the full closure (by more than 0.005; same 162 comparisons).
- **H3:** compared with proRata, **history** gives lane users a larger share and **needFirst** a smaller share, in at least 80% of the comparisons where the rule makes a difference of more than 0.005 (72 comparisons each).
- **Supported** if H1 holds in at least 80% (and in more than half of every lane, cut, rule, year and data version), H2 in at least 80%, and H3a and H3b each in at least 80% of at least 10 differing comparisons. **Not supported** if H1 or H2 holds in 50% or fewer. Otherwise **mixed**.

## Verdict: **not supported** (by the rules fixed in advance), because H2 failed

| Check | Result | Needed | Pass? |
|---|---|---|---|
| H1: a cap causes less total shortage than a full closure | **162 of 162 (100%)**, every subgroup 100% | at least 80% | yes |
| H2: under a cap, lane users carry a larger share | **42 of 162 (26%)** | at least 80% (50% or less = not supported) | **no** |
| H3a: history shifts shortage onto lane users | **36 of 36** differing comparisons (36 of 72 showed no difference) | at least 80% of at least 10 | yes |
| H3b: needFirst shifts shortage away from lane users | **50 of 50** differing comparisons (22 of 72 showed no difference) | at least 80% of at least 10 | yes |

The model clearly says **a cap hurts much less than a full closure** of the same blocked flow, and the sharing rules move the shortage exactly as their definitions say. But the part about **who** carries the shortage under a cap was wrong.

## The numbers

Total shortage (million barrels, places with reliable data; median over 3 years x 2 data versions) and lane users' share of it:

| Lane (share of crude trade) | Rule | 100% for 3 months | 75% for 4 | 50% for 6 | 25% for 12 | Users' share, 100% → 25% |
|---|---|---|---|---|---|---|
| Panama (3%) | proRata | 44 | 32 | 20 | **7** | 1.00 → 1.00 |
| Panama | history | 44 | 32 | 20 | 7 | 1.00 → 1.00 |
| Panama | needFirst | 45 | 32 | 20 | 7 | 0.97 → 1.00 |
| Suez (11%) | proRata | 274 | 203 | 122 | **47** | 0.99 → 1.00 |
| Suez | history | 284 | 210 | 133 | 49 | 1.00 → 1.00 |
| Suez | needFirst | 260 | 198 | 115 | 44 | 0.95 → 1.00 |
| Malacca (29%) | proRata | 1,190 | 1,081 | 891 | **485** | **0.88 → 0.78** |
| Malacca | history | 1,246 | 1,154 | 1,000 | 694 | 1.00 → 1.00 |
| Malacca | needFirst | 1,153 | 1,062 | 860 | 476 | **0.76 → 0.64** |

![total shortage by cut](figures/shortage_by_cut.png)

![lane users' share by cut](figures/user_share_by_cut.png)

## Key numbers

- **A 25% cap for 12 months causes only 13% to 24% of the shortage of a full 3-month closure for Panama and Suez**, and 36% to 58% for Malacca (over all years, data versions and rules). A 75% cap for 4 months causes 69% to 81% (Panama, Suez) and 91% to 94% (Malacca). Smaller monthly gaps are switched away before they become shortage.
- **For Panama and Suez, almost all shortage stays with the lane's users whatever happens** (users' share 0.95 to 1.00). The largest single loser for Panama is South Korea (median 57% to 83% of the shortage, depending on the cut), because the assumed ports send US Gulf crude to Korea through Panama.
- **For Malacca, a cap pushes MORE of the shortage onto bystanders, not less:** under proRata the users' share falls from 0.88 (full closure) to 0.78 (25% cap for 12 months), and under needFirst from 0.76 to 0.64. This is the opposite of H2.
- **The sharing rule matters most for Malacca.** Under history, Malacca users carry almost everything (0.99-1.00) and total shortage is **higher** (694 vs 485 million barrels with a 25% cap); under needFirst they carry the least and total shortage is a little lower (476).

## What disagrees, or looks odd

1. **H2 was partly impossible to pass, which the AI did not see when writing it.** In 75 of the 162 comparisons, lane users already carried at least 99.5% of the shortage under the full closure, so a cap could not raise their share by more than 0.005 (all Panama and Suez comparisons under history, most under proRata). This was a design mistake in the pre-registered rule. Leaving those 75 out (a check made **after** seeing the results, not part of the verdict), H2 holds in 42 of 87: mostly yes for Panama and Suez under proRata and needFirst, and **never** for Malacca (0 of 54), where the users' share falls under a cap. The verdict stays "not supported".
2. **Why Malacca is different (a reading of the rules, not proven):** a long cap keeps Malacca users (China, Japan, Korea and neighbours, very big buyers) switching to other sellers for 12 months instead of 3. Their extra orders take sellers' spare output, and when it is used up the sellers cut all their buyers, including bystanders. The exposure-scorecard results showed the same: Malacca passes far more shortage to bystanders than any other lane.
3. **history raises total shortage for Malacca and Suez** (Malacca 25% cap: 694 vs 485 under proRata). It protects bystanders' normal flows completely, so the lane users' switched orders are served last and stay unfilled longer. H3 did not predict the total, only the share.
4. **Many comparisons show no rule effect at all** (36 of 72 for history, 22 of 72 for needFirst), mostly Panama: the rules only matter when a seller is short, which small lanes rarely cause.

## Limitations

- **No lane-wide queue, no slot auction, no ship sizes.** Panama in 2023-24 actually cut the number of daily transits and auctioned slots; large tankers already go round. In the model each route through the lane keeps a fixed share of its own normal flow.
- **No detours** round a blocked lane, no freight costs and no prices.
- **Assumed ports and tags** (see the box at the top).
- **Equal blocked flow** is one fair way to compare a cap with a closure; equal length (for example a 6-month cap against a 6-month closure) would give a different comparison.
- **No stocks** (stocks would hide much of a short, full closure).
- **The priority rule** was not tested; it needs a sourced score.

## Code fingerprint

From `output/main.manifest.json` (git commit `20d4a64`, no uncommitted model changes):

- Lab code fingerprint (result node `result:agentcountry:narrow-canal.main`): `2f055bcf87b1ff8f0a562088cc9f906bccc28c3d2986f68f232b94205eb472d7`
- Results CSV sha256: `8aea7d6c04841eccbd2fa083d1e32d957481f5b8acaabef17968a5f8f4a60f3d`
- Per-file hashes (model.js, metrics.js, route-tags.js, experiment.js, adapter, scenario.js): see the manifest.
