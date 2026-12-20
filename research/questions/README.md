# Research questions

One folder per question. The ranked write-up of all of them is `research/open-questions.md`.
These folders are **not projects**: each question will run on the agentcountry model, through `node lab/run.js`.
Made by `node research/make-question-folders.js`, which never overwrites a file that already exists.

**Run them:** `node lab/run.js --questions` runs every runnable plan in every folder at the same time (`--only 03,07` for some, `--list` to see what is runnable, draft or locked). Each README has a "What runs today" section. Changes the model itself needs: `research/MODEL_CHANGES.md`. One AI session per question: `scripts/new-workspace.sh <number>`. Details: the lab `README.md`, "Research questions".

## Top ten

| Rank | Question | Fits agentcountry | Feasibility | Novelty |
|---|---|---|---|---|
| 1 | [The Stockpile Shuffle: Does a coordinated oil stock release cut shortages, or just move them?](01-stockpile-shuffle/README.md) | small change | Easy-Medium | High |
| 2 | [The Rice Ban Replay: When India stopped selling rice, which shortage-sharing rule matches what happened?](02-rice-ban-replay/README.md) | small change | Easy-Medium | Medium-High |
| 3 | [The Clock Runs Out: How long can a chokepoint stay shut before stocks stop saving you?](03-clock-runs-out/README.md) | as-is | Easy-Medium | Medium-High |
| 4 | [The Ban Domino: When does one country's export ban set off a chain of bans?](04-ban-domino/README.md) | small change | Medium | High |
| 5 | [The Gas Grab: When a rich buyer outbids everyone for LNG, who goes dark?](05-gas-grab/README.md) | small change | Medium | Medium-High |
| 6 | [The Double Squeeze: When two chokepoints jam at once, do shortages add up or explode?](06-double-squeeze/README.md) | new layer | Medium | High |
| 7 | [The Bloc Split: Does splitting the world into trade camps make an oil shock better or worse?](07-bloc-split/README.md) | small change | Easy-Medium | Medium-High |
| 8 | [The Nowhere-to-Switch Test: What happens when one country makes almost all of something?](08-nowhere-to-switch-test/README.md) | small change | Medium | High |
| 9 | [The Fake Leak Detector: Can trade-data detectives really spot sanctions dodging?](09-fake-leak-detector/README.md) | small change | Easy-Medium | High |
| 10 | [The Fertilizer Ripple: Who goes hungry when the Gulf's fertilizer stops, even if they never bought from the Gulf?](10-fertilizer-ripple/README.md) | new layer | Medium | High |

## Also considered

| Question | Fits agentcountry | Feasibility | Novelty |
|---|---|---|---|
| [The Exposure Scorecard](also-considered/exposure-scorecard/README.md) | new layer | Easy-Medium | Medium |
| [The Robot Diplomat Test](also-considered/robot-diplomat-test/README.md) | small change | Medium | High |
| [The Price Cap Puzzle](also-considered/price-cap-puzzle/README.md) | new layer | Medium | Medium-High |
| [The Panic Pantry](also-considered/panic-pantry/README.md) | small change | Medium | High |
| [The Payment Detour](also-considered/payment-detour/README.md) | new layer | Medium | High |
| [The Oil Swap](also-considered/oil-swap/README.md) | new layer | Medium | Medium |
| [The Narrow Canal](also-considered/narrow-canal/README.md) | new layer | Easy-Medium | Medium-High |
| [The Grain Corridor Counterfactual](also-considered/grain-corridor-counterfactual/README.md) | as-is | Medium | Medium |
| [The Bystander Tipping Point](also-considered/bystander-tipping-point/README.md) | small change | Medium | Medium-High |
| [The Refinery Bottleneck](also-considered/refinery-bottleneck/README.md) | new layer | Medium-Hard | Medium-High |
