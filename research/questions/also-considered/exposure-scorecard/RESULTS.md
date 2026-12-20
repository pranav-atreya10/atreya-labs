# Results: The Exposure Scorecard (model version)

**Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**

> **Unvalidated prototype — not a real-world finding.** agentcountry has never been checked against a real event. Everything below is about what the *model* does when a sea lane closes, not about what real countries would go through. "Damage" here means **simulated shortage**, not real economic damage. The question in the README asks which index predicts **real** chokepoint damage; that needs the validation test in `validation/` (Ever Given 2021, Red Sea 2024, Hormuz 2026), which has not been done.
>
> **The route tags rest on ASSUMED ports** picked by an AI (for example, every Saudi route leaves from Ras Tanura and so crosses Hormuz; pipelines are treated as ships). See `projects/agentcountry/docs/model-changes-overnight.md`, change 2.

Plan: `main.json` (committed as `faa112e` before it was run). Scenario: `scenario.js`. Data: `output/main.csv` and `output/main.manifest.json`. Analysis: `analysis/analyze.py` (writes `analysis/rho.csv`, `analysis/summary.json` and `figures/`). Run it again with `python3 research/questions/also-considered/exposure-scorecard/analysis/analyze.py`.

## What was asked

When a chokepoint (a narrow sea lane like the Strait of Hormuz) closes, can a simple number worked out *before* anything happens tell you which places will be hurt most? We tried two such numbers ("exposure indices") for every place:

- **Use exposure** = oil the place normally imports on routes through the lane, divided by all the oil it normally uses.
- **Import exposure** = the same imports, divided by all the oil it normally imports (so it ignores what the place produces at home).

Then we closed each lane in the model and checked how well each index ranks the places by their simulated shortage.

## What was run

- **96 runs** = 8 lanes (`hormuz`, `malacca`, `suez`, `bab-el-mandeb`, `turkish-straits`, `panama`, `danish-straits`, `cape`) x 2 closure lengths (1 month, 6 months) x 3 years (2018, 2020, 2022) x 2 data versions (`reported`, `corrected`).
- Each lane is **fully closed** from month 2 (model change 2, `closures`), then reopens in a straight line over 1 month. No country loses any output (the required `target` is AUS with `severity` 0).
- Fixed settings: `sellerRule` choice, `sellerStrength` 30, spare output 3% placed evenly, `switching` 0.4, `homePriority` 0.5, `returnRate` 0.3, `stockDays` 0 (no stocks). The plan ran in 2 seconds with 1 worker.
- **Damage** of a place = its total shortage over the run divided by its normal monthly use ("months of normal use lost").
- The comparison uses 30 to 34 places per run: places using at least 0.1% of world oil whose data are not on agentcountry's unreliable list for that year.

## The rules (fixed before the run)

- For each run, **rho** = Spearman rank correlation between an index and damage across the included places (1 = the index ranks places in exactly the same order as damage).
- **H1:** rho for use exposure is at least 0.5 (96 runs).
- **H2:** use exposure beats import exposure by more than 0.01 (96 comparisons).
- **H3:** use exposure works at least as well after a 1-month closure as after a 6-month one (within 0.01; 48 comparisons).
- **Supported** if H1 holds in at least 80% of runs and in more than half of the runs for every lane, year, data version and closure length, and H2 and H3 each hold in at least 80%. **Not supported** if H1 or H2 holds in 50% or fewer. Otherwise **mixed**.

## Verdict: **mixed** (by the rules fixed in advance)

| Check | Result | Needed | Pass? |
|---|---|---|---|
| H1: use exposure rho >= 0.5 | **86 of 96 (90%)** | at least 80% | yes |
| ...in every subgroup, more than half | Malacca **6 of 12 (exactly half)**; every other lane, year, data version and length above half | more than half each | **no** (Malacca) |
| H2: use exposure beats import exposure | **76 of 96 (79%)** | at least 80% | **no, just** |
| H3: 1-month rho >= 6-month rho | **44 of 48 (92%)** | at least 80% | yes |

So the main idea holds for most lanes, but two parts of the hypothesis miss: the **Strait of Malacca** is a clear exception, and import exposure is not worse than use exposure for Malacca and the Danish Straits.

## How well use exposure ranks places, lane by lane

Median over 3 years x 2 data versions (range in brackets). "Bystander share" = share of all damage (over the included places) that falls on places with **no** imports through the lane.

| Lane | Share of crude trade on it | rho, use exposure, 1 month | rho, use, 6 months | rho, import exposure, 6 months | Bystander share, 1 month | Bystander share, 6 months | H1 passes | H2 passes |
|---|---|---|---|---|---|---|---|---|
| Hormuz | 41% | 0.87 (0.84-0.88) | 0.84 (0.81-0.88) | 0.65 | 4% | 6% | 12/12 | 12/12 |
| Malacca | 28% | 0.51 (0.49-0.56) | **0.49** (0.46-0.51) | 0.49 | **24%** | **39%** | **6/12** | **0/12** |
| Suez | 12% | 0.86 (0.83-0.91) | 0.80 (0.77-0.88) | 0.72 | 2% | 6% | 12/12 | 12/12 |
| Bab-el-Mandeb | 12% | same as Suez | | | | | 12/12 | 12/12 |
| Turkish Straits | 4.5% | 0.83 (0.75-0.88) | 0.83 (0.74-0.86) | 0.72 | 0.4% | 1% | 12/12 | 12/12 |
| Panama | 1.9% | 0.74 (0.73-0.81) | 0.63 (0.45-0.73) | 0.62 | 0.2% | 2% | 10/12 | 12/12 |
| Danish Straits | 3.1% | 0.73 (0.70-0.77) | 0.67 (0.63-0.77) | 0.66 | 9% | 11% | 12/12 | **4/12** |
| Cape | 7.5% | 0.83 (0.77-0.88) | **0.52** (0.46-0.61) | 0.46 | 0% | 22% | 10/12 | 12/12 |

![rho by lane](figures/rho_by_lane.png)

![damage against use exposure, Hormuz and Malacca 2022](figures/scatter_2022.png)

## Key numbers

- **For Hormuz, Suez, Bab-el-Mandeb and the Turkish Straits, use exposure ranks places well** (rho 0.74 to 0.91 in every run), and better than import exposure in every run (by 0.04 to 0.30).
- **Malacca is the exception:** rho is only 0.46 to 0.56, and **24% (1 month) to 39% (6 months) of the damage falls on places that import nothing through Malacca.** Only 7 or 8 of the included places use the lane (mostly Japan, Korea, China and Taiwan's neighbours), and they are big buyers: when they switch suppliers, they take oil that others normally get.
- **Longer closures spread the damage.** Bystander share grows with closure length in every lane (for the Cape from 0% to 22%), and rho falls or stays level: H3 held in 44 of 48 pairs.
- **Which lane matters most for the whole world is just its trade share.** Across the 8 lanes, the lane's share of crude trade and total world shortage have Spearman rho 0.93 to 1.00 in every year, data version and closure length. Hormuz (41% of trade) gave 650-740 million barrels of world shortage in 1 month and 3,170-3,600 in 6 months.

## What disagrees, or looks odd

1. **Malacca** fails H1 in half of its runs and H2 in all of them. For Malacca the two indices give exactly the same rho in every run (difference 0.000), so neither beats the other: the places that import through Malacca also import almost nothing else, so "share of imports" and "share of use" rank them the same way. And the strong passing-on of shortage to bystanders weakens both.
2. **Danish Straits:** use exposure beats import exposure by more than 0.01 in only 4 of 12 runs; in 8 runs the two give exactly the same rho, and in the other 4 use exposure is ahead by 0.016.
3. **Suez and Bab-el-Mandeb give identical results.** With the assumed ports, every route through one also crosses the other, so they are the same closure in the model. This is a property of the tags, not a finding.
4. **The Cape after 6 months** (rho 0.46-0.61) and **Panama after 6 months** (0.45-0.73) are much weaker than after 1 month. H3 failed in 4 pairs (Hormuz 2018 reported, Malacca 2022 reported, Turkish Straits 2022 both versions), where the 6-month rho was a little higher (by 0.01 to 0.03).
5. **Closing the Cape of Good Hope is not a real scenario**; it was included only so every tag is covered.

## Limitations

- **No detours.** In the model a closed lane simply stops carrying oil; ships cannot go the long way round. Detour length (the other part of the index suggested in `research/open-questions.md`, and the Dallas Fed point that trade value and detour length are "barely correlated") cannot be tested.
- **Assumed ports and tags** (see the box at the top). Russia-China and Druzhba pipeline flows are treated as ships.
- **No stocks, fixed demand, no prices.** Stocks would hide most damage of a 1-month closure.
- **Simulated damage is not real damage.** The question asks about real damage; that needs the validation events, with data (IMF PortWatch) not yet in the repository.
- **One closure shape** (full closure from month 2, 1-month reopening). Partial closures are in the narrow-canal question.
- **Rank correlation only.** rho says whether the index puts places in the right order, not whether it gets the size right.

## Code fingerprint

From `output/main.manifest.json` (git commit `faa112e`, no uncommitted model changes):

- Lab code fingerprint (result node `result:agentcountry:exposure-scorecard.main`): `694867af4dd793d8c895dc5c0717ae891ec8347c9a221fcc5da0c1e101b8bccb`
- Results CSV sha256: `9733dcb87858a235f07d4c923e681905a77bc325a086e11d0d00fb6899daf567`
- Per-file hashes (model.js, metrics.js, route-tags.js, experiment.js, adapter, scenario.js): see the manifest.
