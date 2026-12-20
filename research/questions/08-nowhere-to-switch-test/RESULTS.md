# Results: The Nowhere-to-Switch Test (main plan)

> **Hypothesis drafted by AI (Claude), approved by Pranav Atreya.**
> **The model (agentcountry version 4 with the overnight model changes and model change 3, none accepted yet) is an unvalidated prototype.**
> **WARNING: product HS 811292 BUNDLES seven metals (gallium, germanium, hafnium, indium, niobium, rhenium, vanadium; unwrought, waste, scrap, powders). It is NOT gallium.** In BACI 2022 China is only 27% of this bundle's exports (Brazil, mostly niobium, is 16%), while USGS says China made 99% of the world's primary low-purity gallium in 2024. So this run is **not** a test of gallium. Production = exports (assumed). Nothing here is a finding.

Plan: `main.json` (committed before any run). Output: `output/main.csv` (12 runs). Analysis: `analysis/analyze.py` -> `analysis/summary.json`, `figures/pass_share.png`.

## Set-up in one paragraph
2022 network for HS 811292. China cuts its exports (export-only shock) by 50% or 90% for 12 months. `routeGrowth` caps how far any route may grow above its normal flow (1.2, 1.5 or 3 times). Every place holds 0 or 60 days of stocks (assumed). Outcome: shortage everywhere except China, and the share of China's lost exports that became shortage elsewhere (`passShare`).

## Verdict: MIXED (by the pre-registered rules)

| Part | Result |
|---|---|
| H1: with routeGrowth 1.2 and no stocks, more than half of China's lost exports become shortage elsewhere | **Holds** at both severities (passShare 0.57 and 0.72) |
| H2: more room to grow means less shortage, in every (severity, stocks) series | **Fails** in 1 of 4 series: severity 0.5 with 60 days of stocks, where shortage *rises* slightly with more room (2.4 -> 3.1 -> 5.0 tonnes) |
| H3: 60 days of stocks cut shortage by at least 25% | **Holds** in 6 of 6 pairs (by 58% to 99%) |

## All runs (tonnes, whole run)

| severity | routeGrowth | stocks (days) | China's lost exports | shortage elsewhere | passShare | places short |
|---|---|---|---|---|---|---|
| 0.5 | 1.2 | 0 | 578 | 329 | 0.57 | 25 |
| 0.5 | 1.5 | 0 | 585 | 305 | 0.52 | 26 |
| 0.5 | 3 | 0 | 584 | 290 | 0.50 | 26 |
| 0.5 | 1.2 | 60 | 578 | 2.4 | 0.004 | 6 |
| 0.5 | 1.5 | 60 | 585 | 3.1 | 0.005 | 7 |
| 0.5 | 3 | 60 | 584 | 5.0 | 0.009 | 8 |
| 0.9 | 1.2 | 0 | 1,048 | 751 | 0.72 | 25 |
| 0.9 | 1.5 | 0 | 1,053 | 733 | 0.70 | 26 |
| 0.9 | 3 | 0 | 1,055 | 705 | 0.67 | 26 |
| 0.9 | 1.2 | 60 | 1,048 | 312 | 0.30 | 13 |
| 0.9 | 1.5 | 60 | 1,053 | 262 | 0.25 | 13 |
| 0.9 | 3 | 60 | 1,055 | 208 | 0.20 | 16 |

![Pass share](figures/pass_share.png)

In plain words: in the model, **room to grow barely helps** (from 1.2x to 3x, shortage falls by only 6-12% without stocks), because other sellers' spare output (3%) is small, so a longer route has little to carry. **Stocks help a lot**: two months of stocks almost remove a 50% cut and halve the effect of a 90% cut. With stocks, more room to switch can make things slightly worse, because buyers who switch empty other sellers and their usual customers then draw stocks (more places short: 6 -> 8).

## What this does and does not say
- It is about a bundle of seven metals, not gallium. A gallium test needs gallium-only trade (for example national 8-digit codes) and production data (USGS), neither of which is in the repository.
- No validation: there is no observed number for the bundle. Context only: USGS reports China's gallium export controls from August 2023 and a ban on gallium exports to the United States from December 2024 (https://pubs.usgs.gov/periodicals/mcs2025/mcs2025-gallium.pdf).
- Not built: the feedstock link (refined or recycled metal elsewhere made from Chinese material), a capacity limit on other sellers' output separate from route growth.
