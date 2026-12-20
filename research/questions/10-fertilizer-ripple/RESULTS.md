# Results: The Fertilizer Ripple (main plan, urea part only)

> **Hypothesis drafted by AI (Claude), approved by Pranav Atreya.**
> **The model (agentcountry version 4 with the overnight model changes and model change 3, none accepted yet) is an unvalidated prototype.** Urea has no production source in the repository: production = exports (**assumed**), so a place's urea "use" is its **imported** urea only. Route tags (assumed) send every Gulf export through Hormuz. Nothing here is a finding.
> **Only the first half of the question ran.** The link "a fertilizer shortfall cuts crop output a season later" needs a two-network layer that is not built. The "food-exposure index" below is a crude stand-in computed in the analysis from data, not a model output.

Plan: `main.json` (committed before any run). Output: `output/main.csv` (8 runs). Analysis: `analysis/analyze.py` -> `analysis/runs.csv`, `places_2021.csv`, `places_2023.csv`, `summary.json`, `figures/`.

## Set-up in one paragraph
Urea (product 310210) on the 2021 and 2023 networks. The Strait of Hormuz closes fully for 3 or 6 months from month 2 and reopens over 4 months (change 2); Gulf output itself is not cut. Sellers share pro-rata or by history (change 5). For each place: its urea shortage share while the strait is shut and reopening (`u`), the Gulf's share of its urea imports in BACI (`g`, data), and a food-exposure index `f` = the average urea shortage share of the places it buys rice and wheat from, weighted by tonnes (data plus model, no lag, no yield response).

## Verdict: MIXED (by the pre-registered rules)

| Part | Result |
|---|---|
| H1: at least 3 places that buy less than 10% of their urea from the Gulf are short by 2% or more | **Holds** in 8 of 8 runs: 15-16 such places under proRata (for example Canada, Mexico, Japan, Germany, France, the UK and most of Europe, the Andean countries), only 3-4 under history (Canada, Japan, Mexico or the Southern Cone, plus Eastern Europe once) |
| H2: the food-exposure ranking differs from the urea shortage ranking (rank correlation below 0.5) | **Fails** in 2 of 8 runs (2021, history: 0.55 and 0.57); holds in the other 6 (0.19 to 0.40) |
| H3: a 6-month closure leaves at least as many places short as a 3-month one | **Holds** in 4 of 4 pairs (the count is the same, 16-29 places; the amounts grow) |

## Hardest hit (6-month closure, proRata)

| 2021 | urea short | Gulf share of urea imports | food exposure | | 2023 | urea short | Gulf share | food exposure |
|---|---|---|---|---|---|---|---|---|
| Oceania | 56% | 57% | 0.37 | | Australia | 46% | 72% | 0.17 |
| South Africa | 51% | 93% | 0.19 | | Oceania | 46% | 60% | 0.35 |
| Australia | 48% | 70% | 0.22 | | South Africa | 40% | 83% | 0.12 |
| South Asia (SASIA) | 38% | 63% | 0.20 | | South Asia (SASIA) | 36% | 55% | 0.10 |
| East Africa | 37% | 62% | 0.21 | | Brazil | 30% | 47% | 0.19 |
| Turkey | 37% | 75% | 0.02 | | East Africa | 30% | 47% | 0.12 |
| Brazil | 32% | 47% | 0.26 | | India | 28% | 39% | 0.33 |
| India | 30% | 40% | 0.14 | | Central Africa | 27% | 18% | 0.09 |
| USA | 27% | 48% | 0.11 | | South Korea | 27% | 23% | 0.29 |
| Southern Cone | 27% | 15% | 0.13 | | Mexico | 26% | 13% | 0.11 |

Full lists: `analysis/places_2021.csv`, `places_2023.csv`. Total urea shortage outside the Gulf (whole run, thousand tonnes): 7,170 (3 months) and 12,517 (6 months) in 2021; 5,791 and 10,179 in 2023 (proRata).

![Urea shortage against Gulf share, 2023](figures/urea_short_vs_gulf_share_2023.png)

In plain words: in the model, the places hit hardest are the Gulf's own big customers, but under pro-rata sharing the shortage also reaches many places that buy almost no Gulf urea (Mexico, Canada, Japan, the Southern Cone, Europe), because the Gulf's buyers switch to their sellers. Under "history" sharing (old customers first), sellers protect their usual buyers and far fewer places are hit. Exposure through food suppliers mostly ranks places differently from their own urea shortage.

## What this does and does not say
- "Short" means short of **imported** urea. Countries that make most of their own urea (China, India, the USA, Russia) look more dependent than they are.
- The food-exposure index is not a model of crop losses: there is no yield response, no lag and no second network. Building that layer is the next step (research/MODEL_CHANGES.md, "Bigger changes").
- No validation. Context only: the International Trade Centre reported that urea exports from Hormuz-dependent economies fell 83% by volume in April 2026 compared with April 2025 (Fertilizer Daily, 7 August 2026: https://www.fertilizerdaily.com/20260807-un-itc-hormuz-disruption-urea-exports-83-percent-drop/md/). That supports the size of the closure used here, not the model's answer about who goes short; importer data for 2026 are not in the repository.
