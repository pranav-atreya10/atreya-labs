# Template project (toy)

**This is a toy, not research.** It is a tiny working example to copy when you start a new Atreya Labs project. The network is made up and the model is a few lines long.

**Question (example only):** on this invented network, how many nodes switch on when a node needs at least a given share of its neighbours to be on first?

**Status: toy, not research.** A real project starts at "prototype, not validated".

## What is data and what is assumed

Every project must have this table. Be honest: most things start as assumed.

| | Source |
|---|---|
| The network (who is linked to whom) | **Invented.** `data/toy_network.csv`, described in `data/toy_network.source.json` |
| Seed nodes | **Assumed.** Set in each plan |
| Threshold (share of neighbours needed) | **Assumed.** Placeholder values in `DEFAULTS` in `model/model.js` |
| Spread happens in whole steps, all at once | **Assumed** |

## Folders

| Folder | Contents |
|---|---|
| `lab.json` | Tells the lab runner where the model and plans are. See the lab `README.md` |
| `model/` | The model. It must export `runOne(settings)` that returns a plain object of results |
| `data/` | Data files, and a `.source.json` record for each one (URL, licence, date, years) |
| `experiments/` | Plans. `main.json` will not run until its `hypothesis` is written |
| `validation/` | The test against one real event |
| `docs/ai-use-log.md` | What AI did, session by session |
| `archive/` | Old versions, kept unchanged |
| `tests/` | `node --test tests/*.test.js` |

## Run it
From the lab folder: `node lab/run.js _template/smoke`

## Start a new project from this
See "Add a project" in the lab `README.md`.
