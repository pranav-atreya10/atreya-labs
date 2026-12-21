# All Atreya Labs papers (PDFs only)

**Do not edit these files.** Each one is a copy of `papers/<name>/main.pdf`, made by `scripts/sync-papers.sh`. After changing or recompiling a paper, run that script; `scripts/sync-papers.sh --check` (also run by `lab/tests/papers.test.js`) fails if any copy differs from its source. The same PDF is also copied into the paper's own folder as `paper.pdf` (`research/questions/<folder>/paper.pdf`, and `projects/agentcountry/paper.pdf` for agentcountry v4).

Every paper: author "Pranav Atreya, Atreya Labs"; **drafted by AI (Claude), not yet read by Pranav**; hypotheses drafted by AI and approved by Pranav; the model (agentcountry) is an **unvalidated prototype**, so every result is about the model, not the real world. Verdicts are by each plan's pre-registered rules.

| File | Title | One-line result (model only) | Verdict | Pages |
|---|---|---|---|---|
| `00 agentcountry v4 - Supplier Switching and Crude-Oil Shortages.pdf` | When Does Supplier Switching Pass On Crude-Oil Shortages? | Easier switching passes on more shortage per lost barrel in big shocks than small ones, but only just (USA exactly on the line), and the side test failed | Supported, only just | 11 |
| `01 Stockpile Shuffle.pdf` | The Stockpile Shuffle | A coordinated IEA stock release cut shortage in all 54 groups without pushing it onto non-members, but only about 0.4 barrels per barrel released | Supported | 9 |
| `02 Rice Ban Replay.pdf` | Replaying India's 2023 Rice Export Ban in a Trade-Network Model | No sharing rule (and not even simple exposure to India) ranks who lost rice imports in 2023-24; the model **failed** its real-event test | Not supported; real-event test FAILED | 8 |
| `03 Clock Runs Out.pdf` | How Long Do Oil Stocks Protect Importers When Gulf Oil Stops? | Stocks protect for about as long as they last; a half Hormuz closure caused no shortage because routes can grow 3x (an assumption) | Supported (production) / Mixed (strait) | 16 |
| `04 Ban Domino.pdf` | The Ban Domino: When Does One Export Ban Set Off Others? | Rice has a sharp threshold (all 8 peers ban at theta 0.02 with easy imitation, none at 0.05); wheat never cascades; ban rule numbers are invented | Mixed (one run from "not supported") | 7 |
| `05 Gas Grab.pdf` | The Gas Grab: Europe's 2022 LNG Rush in a Trade-Network Model | Serving Europe first quadruples South Asia's shortage, but term contracts protect little; the model **narrowly failed** its 2022 check (6 of 12 runs in band) | Not supported; 2022 check FAILED narrowly | 7 |
| `06 Double Squeeze.pdf` | The Double Squeeze | Closing Hormuz and Bab-el-Mandeb together was usually not worse than the two added up (median ratio 0.98) | Not supported | 10 |
| `07 Bloc Split.pdf` | Splitting an Oil-Trade Network into Sanctions Blocs | Capping cross-bloc routes barely changed total shortage (+0.6%) and mostly added shortage rather than moving it | Not supported | 9 |
| `08 Nowhere to Switch - HS 811292 not gallium.pdf` | Nowhere to Switch? A Chinese Export Cut on HS 811292 (a bundle of seven metals, **not gallium**) | Without stocks over half of China's lost exports become shortage elsewhere; room to grow barely helps; 60 days of stocks cut shortage 58-99% | Mixed | 6 |
| `10 Fertilizer Ripple - urea part only.pdf` | The Fertilizer Ripple, Part One (urea only; **crop link not built**) | A Hormuz closure leaves 15-16 low-Gulf-share places short of urea under pro-rata sharing but only 3-4 when sellers keep old customers first | Mixed | 7 |

Source folders (LaTeX, figures, `NUMBERS_CHECK.md`, `REFERENCES_CHECK.md`): `papers/<name>/`.
