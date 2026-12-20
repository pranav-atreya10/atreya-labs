# Results: The Ban Domino (main plan)

> **Hypothesis drafted by AI (Claude), approved by Pranav Atreya.**
> **The model (agentcountry version 4 with the overnight model changes and model change 3, none accepted yet) is an unvalidated prototype.** Everything below is about the model, not about real countries. The ban rule's numbers (theta, kPeers, ban length 6 months, cut 50%) are **assumed**; no source gives them. Nothing here is a finding.

Plan: `main.json` (committed before any run). Output: `output/main.csv` (48 runs). Analysis: `analysis/analyze.py` -> `analysis/summary.json`, `analysis/bans_table.csv`, `figures/bans_rice.png`.

## Set-up in one paragraph
Two cases on the new product networks (change 3): **rice** 2022, India cuts exports by 45% for 12 months; **wheat** 2021, Russia cuts exports by 45% (an assumed size). The biggest other exporters (8 for rice, 9 for wheat) may then ban exports themselves (change 6): a peer bans for 6 months, halving its exports, when its own shortage in a month is above `theta` of its normal use, or when at least `kPeers` other peers are banning. With and without USDA PSD stocks (change 4).

## Verdict: MIXED (by the pre-registered rules)

| Part | Result |
|---|---|
| H1: a tipping point in theta (fewer bans as theta rises, every series; wide chain at theta 0.005 and kPeers 1, at most one ban at theta 0.05 with no imitation, in 3 of 4 product-stock pairs) | **Fails**: bans never rise with theta (16 of 16 series), and the endpoints hold for rice (both stock cases) but **not for wheat**, where no peer ever bans (2 of 4 pairs; 3 needed) |
| H2: rice with stocks stays contained (at most 1 other ban) at theta 0.02 and 0.05 | **Fails** in 4 of 8 runs: at theta 0.02, 8 of 8 peers ban with kPeers 1 or 2, and 2 ban with kPeers 3 or 99. At theta 0.05 no peer bans |
| H3: stocks never increase the number of bans | **Holds** in 24 of 24 pairs |

"Not supported" needed H2 to fail in more than 4 runs, or H3 in more than 12 pairs, or no ban at all; none of these happened, so the verdict is **mixed**.

## Bans by setting (peers that ever banned)

| product | stocks | kPeers | theta 0.005 | theta 0.02 | theta 0.05 |
|---|---|---|---|---|---|
| rice (8 peers) | none | 1 | 8 | 8 | 0 |
| rice | none | 2 | 8 | 8 | 0 |
| rice | none | 3 | 8 | 2 | 0 |
| rice | none | 99 (no imitation) | 3 | 2 | 0 |
| rice | psd | 1 | 8 | 8 | 0 |
| rice | psd | 2 | 8 | 8 | 0 |
| rice | psd | 3 | 2 | 2 | 0 |
| rice | psd | 99 | 2 | 2 | 0 |
| wheat (9 peers) | either | any | 0 | 0 | 0 |

![Bans in the rice case](figures/bans_rice.png)

In plain words: in the model, **rice has a sharp tipping point** between theta 0.02 and 0.05. Below it, two peers become short on their own (first ban 4 to 6 months after India's), and if peers copy each other easily (kPeers 1 or 2) the chain then takes in all 8. Copying needs at least 3 others to ban before a chain spreads. Stocks stop one of the three "own-shortage" bans at theta 0.005 but do not stop the chain. **Wheat never cascades** in the model: Russia's cut is covered by the other exporters without making any of them short by even 0.5%.

Total shortage outside the first banner (whole run, thousand tonnes): rice 1,497 to 10,817 without stocks and 203 to 4,664 with stocks (the large values are the full chains); wheat 2,408 without and 117 with stocks in every run.

## What this does and does not say
- The tipping point's place (between 2% and 5% shortage) is set by the assumed ban rule and the network settings copied from crude oil; it is not an estimate.
- Which two rice peers ban on their own was not recorded (the scenario counts bans but does not name them). Naming them needs a new, pre-registered run.
- **No validation:** the plan did not compare with real ban chains (2007-08 rice, 2010-11 wheat, 2022), because the IFPRI tracker's ban dates are not in the repository. The real India 2023 ban did not set off a wide chain, which in the model matches only theta 0.05 (or kPeers 3 or more), but that comparison was not pre-registered as a test.
- Wheat peers include Australia, graded poor for wheat in 2021 (kept as a peer, left out of place conclusions).
