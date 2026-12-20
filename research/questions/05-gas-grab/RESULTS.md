# Results: The Gas Grab (main plan)

> **Hypothesis drafted by AI (Claude), approved by Pranav Atreya.**
> **The model (agentcountry version 4 with the overnight model changes and model change 3, none accepted yet) is an unvalidated prototype.** LNG data for many places are graded poor (the USA, Turkey, several European nodes). Everything below is about the model, not about real countries. Nothing here is a finding.

Plan: `main.json` (committed before any run). Output: `output/main.csv` (24 runs). Analysis: `analysis/analyze.py` -> `analysis/summary.json`, `figures/south_asia_imports.png`.

## Set-up in one paragraph
LNG (product 271111) on the 2021 network, with production either "trade" (production = exports, assumed) or "jodi_gas" (JODI LNG exports). Europe's LNG demand jumps by 30% or 65% for 10 months (change 7; 65% is the EIA's observed 2022 rise). Sellers share either pro-rata or by an **assumed** "who outbids whom" ranking (Europe first, then Japan, Korea, Taiwan and China, then everyone else; change 5). 0%, 40% or 80% of each route's normal flow is a term contract (change 8). The outcome is South Asia's (SASIA: Pakistan, Bangladesh and others, plus India) shortage and imports while the jump is on.

## Verdict: NOT SUPPORTED (by the pre-registered rules)

| Part | Result |
|---|---|
| H1: a rich buyer served first hurts South Asia more (termShare 0) | **Holds** in 4 of 4 cells. South Asia's shortage share: 4.4% (proRata) vs 17.1% (priority) at jump 0.3; 10.7% vs 43.5% at jump 0.65 (production trade; jodi_gas is similar) |
| H2: term contracts protect (shortage falls with termShare, and 80% contracts at least halve it) | **Fails** in 7 of 8 series. Shortage always falls as termShare rises, but 80% contracts cut it by only 4-25% under proRata and 20-51% under priority; only one series (trade, 0.65, priority: ratio 0.49) passes the "half" line, and jodi_gas just misses it (0.51) |
| H3: Europe's imports rise and South Asia's fall (jump 0.65, termShare 0) | **Holds** in 4 of 4 runs |

H2 failing in 5 or more series makes the verdict "not supported". The direction of the idea (a priority buyer pushes shortage onto South Asia) shows strongly in the model; the claim that term contracts protect a lot does not.

**Validation (rule written before the runs): the model FAILS, narrowly.** The U.S. EIA reports Europe's LNG imports up 65% and India + Pakistan + Bangladesh down 18% in 2022. The model's South Asia imports fell by 9% to 36% in exactly 6 of the 12 runs with the 65% jump; "more than half" was needed. Europe's imports rose in all 12. Under proRata the fall is a little too small (-8% to -11%); under priority with few contracts it is far too big (-38% to -43%).

## South Asia while Europe's demand is up

| production | jump | rule | termShare 0 | 0.4 | 0.8 | Europe's imports (termShare 0) |
|---|---|---|---|---|---|---|
| trade | 0.30 | proRata | -4.4% | -4.3% | -4.2% | +23% |
| trade | 0.30 | priority | -17.1% | -15.9% | -13.6% | +30% |
| trade | 0.65 | proRata | -10.7% | -9.9% | -8.0% | +45% |
| trade | 0.65 | priority | -43.5% | -40.1% | -21.2% | +64% |
| jodi_gas | 0.30 | proRata | -3.9% | -3.9% | -3.8% | +24% |
| jodi_gas | 0.30 | priority | -14.6% | -13.8% | -11.6% | +30% |
| jodi_gas | 0.65 | proRata | -10.3% | -9.6% | -7.7% | +46% |
| jodi_gas | 0.65 | priority | -41.6% | -38.2% | -21.1% | +65% |

(South Asia's change in imports equals minus its shortage share here, because its LNG use is its imports.)

![South Asia's imports](figures/south_asia_imports.png)

Why contracts help so little under proRata, as far as the run shows: Europe's extra demand is spread over all sellers anyway, and with term volumes filled first, Europe's own shortage rises (lostEurope goes from 10,795 to 19,168 thousand tonnes at jump 0.65, trade) while South Asia's falls only a little; the gap moves to other spot buyers.

## What this does and does not say
- The priority ranking is an **assumption** standing in for prices, which the model does not have. Real 2022 cargo diversions and contract defaults (IEEFA reports suppliers to Pakistan and India "repeatedly defaulted on long-term contracts") are not in the model: here contracts are always honoured.
- The demand jump was set from Europe's observed 2022 rise, so only South Asia's response is tested, and only by direction and size.
- One number from one year is one check, not a validation.

## Sources
- U.S. EIA, "Global liquefied natural gas trade volumes set a new record in 2022", 5 July 2023: https://www.eia.gov/TodayinEnergy/detail.php?id=57000
- IEEFA, "Asia's lower LNG demand in 2022 highlights challenges for industry growth": https://ieefa.org/resources/asias-lower-lng-demand-2022-highlights-challenges-industry-growth
