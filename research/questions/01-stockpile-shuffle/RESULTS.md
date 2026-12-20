# Results: The Stockpile Shuffle

**Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.**

> **Unvalidated prototype. This is not a real-world finding.** agentcountry has never been checked against a real event. Everything below describes what the *model* does. It does not say what real countries went through, or what the real March 2026 IEA release did. The run also uses four model changes that were drafted overnight and that Pranav has **not accepted yet**: change 1 (`alsoTargets`), change 2 (`closures`), change 4 (`stocks`, `release`) and change 5 (`allocation`). The list of IEA members comes from the AI's general knowledge and **must be checked**. Only the count of 32 members has a source in the repository.

Plan: `main.json`, committed as `d25f99b` before it was run. Data: `output/main.csv` and `output/main.manifest.json`. Analysis: `analysis/analyze.py`, which writes `analysis/pairs.csv`, `analysis/summary.json` and `figures/`. Double-counting check: `analysis/check_double_count.js`. Software check: `smoke.json`.

## What was asked

The Gulf's oil stops flowing, and the IEA countries sell oil from their emergency stocks. Does that **lower the total shortage**, or does it just **move the shortage** onto countries that are not IEA members? And does it matter which rule a short seller uses to decide who gets its oil?

## What was run

**288 runs** = 2 data versions × 3 years (2018, 2020, 2022) × 2 kinds of shock × 2 stock levels for places without stock data × 3 release sizes × 4 sharing rules. The whole plan took 7 seconds.

- **Two kinds of shock.** Both are at 90% strength from month 2, stay at full strength for 4 months, and are repaired over the next 4 months.
  - `gulfLoss`: Saudi Arabia (`SAU`) and the rest of the Middle East (`MEAST`) both lose 90% of their oil *output*. This uses model change 1.
  - `hormuz`: nobody loses output. Instead, 90% of the Strait of Hormuz shipping lane is closed. This uses model change 2. Which routes pass through Hormuz was **assumed by an AI**. For example, every Saudi route is counted as crossing Hormuz.
- **Stock holders.** The 15 model places that count as IEA members are USA, CAN, MEX, JPN, KOR, AUS, GBR, FRA, DEU, TUR, NORDIC, BALTIC, WEUR, SEUR and EEUR (`data/iea-holders.json`). A region counts as a holder if its IEA members are most of its oil use. That was the AI's judgement. EEUR was the hardest call.
- **Release sizes.**
  - 0: no release.
  - 0.05: the "IEA-sized" release. From month 3, for 4 months, each holder offers up to 5% of its full stock every month. That is about 20% of the holders' 1,674 to 2,040 million barrels, close to the real 400 million.
  - 0.1: double the IEA size.
- **Stocks.** Places with JODI data get the stock days they reported to JODI. Every other place gets `stockDays`, either 0 or 30 days. That includes China, Russia, the Middle East and most of Asia, Africa and Latin America.
- **Sharing rules.** A sharing rule decides who gets cut when a seller cannot fill every order. The rule applies to **every** short seller, not only to released oil.
  - `proRata`: everyone gets the same share of their order.
  - `history`: old customers keep their usual share.
  - `needFirst`: the places that were shortest a month earlier go first.
  - `membersFirst`: IEA holders go first. This is a stand-in for "richer IEA buyers outbid everyone else". It is not a real market.
- **Other settings** are copied from `main_v4.json`: `sellerRule` choice, `sellerStrength` 30, 3% spare output spread evenly, `targetSpare` 0, `homePriority` 0.5, `returnRate` 0.3, `switching` 0.4, 30 steps.
- **No double counting.** Saudi Arabia and the MEAST region share no country. In the joint shock, the lost output equals the Saudi-only and MEAST-only amounts added together. The difference was 5×10⁻¹³. The holder, non-holder and Gulf shortages add up exactly to the model's world total (`analysis/check_double_count.js`).

## The rules (fixed before the run)

- **Shortage outside the Gulf:**
  - `LH` = shortage at holders, `LN` = shortage at non-holders, and `L` = LH + LN, all in million barrels over the whole run.
  - Places with unreliable data that year are left out: 2018 TUR, TWN, CAN; 2020 TUR, TWN, CARIB; 2022 TUR, TWN, ZAF, OCEANIA, WAFR, CARIB.
  - The Gulf (SAU and MEAST) is left out of both groups.
- **Pairs.** Each pair compares a run with the IEA-sized release to the same run with no release. There are 96 pairs.
  - The benefit is `B = L(no release) − L(release)`.
  - `BH` and `BN` are the benefits to holders and to non-holders.
- **Test 1:** the total falls, meaning B ≥ 1 million barrels.
- **Test 2:** non-holders gain (BN ≥ 1). We also count the pairs where shortage was moved onto them (BN ≤ −1).
- **Test 3:** compares `needFirst` with `membersFirst` in 24 comparisons. It holds if `needFirst` gives non-holders at least as large a share of the benefit (`s = BN / B`) as `membersFirst`.
- **Supported** needs all three:
  - Test 1 holds in at least 77 of 96 pairs, and in more than half of every subgroup.
  - Non-holders gain in at least 77 pairs and are moved onto in at most 9.
  - Test 3 holds in at least 20 of 24.
- **Not supported** if Test 1 holds in 48 or fewer pairs, or non-holders gain in 48 or fewer.
- Anything else is **mixed**.

## Verdict: **mixed** (by the rules fixed in advance)

Tests 1 and 2 pass with a wide margin. Test 3 fails in all 24 comparisons, and that pulls the overall verdict down to mixed.

| Check | Result | Needed |
|---|---|---|
| Test 1: release lowers total shortage outside the Gulf (B ≥ 1 mb) | **96 of 96** | at least 77, and more than half in every subgroup |
| ...in every subgroup (year, data, shock, stock level, rule) | yes, every subgroup 100% | more than half each |
| Total shortage **rises** with the release | 0 of 96 | (reported) |
| Test 2: non-holders gain (BN ≥ 1 mb) | **95 of 96** | at least 77 |
| Shortage moved onto non-holders (BN ≤ −1 mb) | **1 of 96** | at most 9 |
| Shortage moved onto holders (BH ≤ −1 mb) | 0 of 96 | (reported) |
| Test 3: needFirst gives non-holders at least as big a share of the benefit as membersFirst | **0 of 24** | at least 20 |

**In plain words.** In the model, the IEA-sized release always lowered the total shortage outside the Gulf. In almost every case, non-IEA places also ended up with less shortage, not more. So in this model **the release cuts shortages. It does not just move them.** But the guess about the sharing rules was **wrong**, and wrong in the opposite direction from what was predicted (see "Why Test 3 failed").

## How big the effect was (IEA-sized release, medians of 12 cases each)

| Shock | Rule | Released (mb) | Shortage without release (mb) | Avoided (mb) | Cut | To holders (mb) | To non-holders (mb) | Non-holder share of benefit *s* | Non-holder share of shortage *q* | Avoided per barrel released |
|---|---|---|---|---|---|---|---|---|---|---|
| Gulf loss | proRata | 371 | 1,618 | 157 | 9% | 54 | 95 | 0.68 | 0.72 | 0.42 |
| Gulf loss | history | 356 | 1,817 | 137 | 7% | 41 | 83 | 0.71 | 0.80 | 0.38 |
| Gulf loss | needFirst | 368 | 1,488 | 141 | 9% | 79 | 55 | 0.43 | 0.57 | 0.41 |
| Gulf loss | membersFirst | 361 | 2,016 | 159 | 8% | 0.6 | 157 | 1.00 | 0.99 | 0.44 |
| Hormuz | proRata | 366 | 605 | 107 | 20% | 40 | 72 | 0.61 | 0.81 | 0.32 |
| Hormuz | history | 347 | 760 | 103 | 15% | 30 | 75 | 0.74 | 0.84 | 0.34 |
| Hormuz | needFirst | 365 | 515 | 99 | 21% | 54 | 43 | 0.43 | 0.67 | 0.28 |
| Hormuz | membersFirst | 349 | 858 | 142 | 16% | 0.0 | 142 | 1.00 | 1.00 | 0.41 |

(Medians are taken column by column, so a row's numbers do not have to add up.)

![Who gains from the release](figures/benefit_by_group.png)

What the table shows (descriptive, not part of the verdict):

1. **Less than half a barrel of shortage is avoided per barrel released.** The median is 0.28 to 0.44. Most released oil does not end up filling a shortage. A likely reason, **not checked**: holders that mostly import, like Japan, Korea and Germany, use released stock at home. Without a release they would have drawn the same stock anyway. Some released oil may also refill other places' stocks. See `figures/avoided_vs_released.png`.
2. **Holders get a bit more than their "fair" part.** Under `proRata`, `history` and `needFirst`, the non-holders' share of the benefit (*s*) is smaller than their share of the shortage (*q*) in 66 of 72 pairs. So the release helps holders more than its size alone would suggest. Non-holders still always gain.
3. **The sharing rule matters more for *who* is short than the release does.**
   - Under `membersFirst`, holders are almost never short, even without a release. The total shortage is also the largest under this rule: 2,016 mb against 1,618 mb under `proRata` for the Gulf loss.
   - Under `needFirst`, shortage is spread most evenly between the groups, and the total is the smallest.
4. **The double release (0.1)** gives the same picture: Test 1 holds in 96/96, non-holders gain in 96/96 and are moved onto in 0. It avoids about 150 to 270 mb (medians), but avoids even less shortage per barrel released (0.23 to 0.43).
5. **Without leaving out unreliable places**, the results are the same: Test 1 96/96, non-holders gain 96/96, Test 3 0/24.
6. **Gulf places themselves:** in the Gulf-loss runs, their shortage falls by a median of 4 to 6 mb with the release. In the Hormuz runs they are not short at all.

## Why Test 3 failed

The hypothesis guessed that `membersFirst` would send released oil to holders, leaving non-holders a smaller share of the benefit. The opposite happened. Under `membersFirst`, holders are first in line at **every** seller, not just the releasing ones, so they are hardly ever short to begin with (*q* ≈ 0.99). The released oil has nowhere useful to go except non-holders, so *s* ≈ 1.0.

Under `needFirst`, the places that were shortest a month earlier go first. A likely reason for the bigger holder share, **not checked** place by place: holders with little stock, like Korea (36 to 45 days) and the Baltic states (10 to 14 days), then get some oil ahead of others, and they are also short more often. So their share of the benefit is bigger.

The "share of the benefit" mostly reflects **where the shortage already was**. It says little about how fairly released barrels were handed out. This was a weakness in the hypothesis, written down here rather than fixed afterwards.

**Test 3 by group.** Non-holder share of benefit: `needFirst` / `membersFirst`.

| Data | Year | Gulf loss, 0 days | Gulf loss, 30 days | Hormuz, 0 days | Hormuz, 30 days |
|---|---|---|---|---|---|
| corrected | 2018 | 0.40 / 0.99 | 0.80 / 0.99 | 0.38 / 1.00 | 0.52 / 1.00 |
| corrected | 2020 | 0.45 / 1.00 | 0.32 / 1.00 | 0.17 / 1.00 | 0.59 / 1.00 |
| corrected | 2022 | 0.75 / 1.00 | 0.56 / 1.00 | 0.25 / 1.00 | 0.61 / 1.00 |
| reported | 2018 | 0.24 / 0.99 | 0.37 / 0.99 | 0.13 / 1.00 | 0.48 / 1.00 |
| reported | 2020 | 0.29 / 1.00 | 0.81 / 1.00 | 0.34 / 1.00 | 0.59 / 1.00 |
| reported | 2022 | 0.66 / 1.00 | **−0.04** / 1.00 | 0.20 / 1.00 | 0.61 / 1.00 |

## Disagreements

- **The one exception:** reported data, 2022, Gulf loss, 30 days of stock for places without data, `needFirst`. Here the release lowered the total shortage by 108 mb, but non-holders ended up **4.2 mb more short** while holders gained 112 mb. This is the only pair where shortage was "moved" onto non-holders. It is small, but it is real in the model. It happens under the rule that serves the most-short places first, when non-holders have their own 30 days of stock.
- Every year, data version, shock, stock level and sharing rule agrees on Tests 1 and 2. No subgroup went the other way.

## Limitations (read these before quoting any number)

- **Not validated.** The model has never been compared with the real 2026 Hormuz closure or the real IEA release. `validation/README.md` is still empty.
- **The IEA member list and the region calls** (NORDIC, BALTIC, WEUR, SEUR and EEUR are holders; BALKAN and OCEANIA are not) come from the AI's general knowledge.
- **The networks are from 2018, 2020 and 2022**, not 2026. The Hormuz route tags and ports were picked by an AI. For example, the model sends all Saudi oil through Hormuz and ignores the Yanbu pipeline to the Red Sea.
- **Stocks.** JODI stock days are assumed to be fully usable. Places without JODI data get 0 or 30 days, which is a guess. China's real reserves are not in the data.
- **How release works in the model.** A holder uses released stock only for what its own output and arrivals cannot cover. It sells to its **existing** buyers by the sharing rule, and buyers can switch orders to it. There are no prices, so nobody really "bids". `membersFirst` is only a stand-in for that.
- **The sharing rule applies to every short seller**, including Gulf sellers, not only to released barrels. So the rule comparison mixes two things: how released oil is shared, and how all oil is shared.
- **The runs are not random samples.** They are fixed scenarios, so there are no p-values.

## Code fingerprint

- The plan was committed as `d25f99b` before it was run. The manifest records `git_commit` d25f99b0cc1d8c4550045e311c26b52efd1e0ec8, with no uncommitted changes. Node version v22.23.5.
- The code fingerprint recorded by the lab runner is `60be2e6c498a`. The full sha256 of every model file is in `output/main.manifest.json`. For example, `model.js` is 873788c0…e3476.
- `output/main.csv` sha256 is **eb97b08b961f890dcb3905378b4199d4b5e7fe624e3855732d9510b2f19a91e7**. It matches `results_sha256` in the manifest.
