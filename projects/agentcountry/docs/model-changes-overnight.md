# Model changes drafted overnight (20 December 2026)

**Draft, written by an AI (Claude) on branch `overnight/model-changes`. Pranav has not accepted any of it.** The design is in `research/MODEL_CHANGES.md`; each change is an open decision node in the lab graph (`node lab/graph/graph.js find "Model change"`).

**Every change is off by default.** With the new settings left out, or written out at their default, every result is byte-identical to before: `simulation/tests/defaults-identical.test.js` rebuilds `experiments/output/smoke_v4.csv` and compares it byte for byte, and compares whole runs (every frame) with and without the default settings.

No research experiment was run with any of these settings, and nothing here is a result.

| Change | Setting(s) | Default | Status |
|---|---|---|---|
| 1. Several targets in one shock | `alsoTargets` | `[]` | done |

Units: the oil network uses thousand barrels a day; one step is one month.

---

## Change 1. Several targets in one shock: `alsoTargets`

**In plain words.** Normally one place (`target`) is disrupted. `alsoTargets` names more places that are hit by **the same shock at the same time**: same severity, same start, same length, same repair. For example "Saudi Arabia and the rest of the Middle East together".

```json
"fixed": { "year": 2019, "target": "SAU", "alsoTargets": ["MEAST"] }
```

- Shape: a list of node ids (see `simulation/js/geography.js`), no repeats, and not the `target` itself. An unknown id stops the run.
- `target` stays the first disrupted place, so CSV columns and `targetGrade` still refer to it.
- Every hit place is labelled "disrupted" while the shock lasts, and "direct" (not "indirect") afterwards. Buyers of any hit place count as direct buyers.
- Every hit place is left out of "others" (`lostByOthers`, `passedOn`, `relieved`, `hardestHit`, ...), like `target` always was.
- `lostOutput`, `usableSpare` and `spareCoverage` count the output and spare of every hit place. `targetSpare: 0` locks away the spare of every hit place.
- Not built: a different strength for each target (`alsoSeverity`).

**In a grid.** A list can be a grid value, for example `"alsoTargets": [[], ["MEAST"], ["MEAST", "RUS"]]`. `experiment.js` then writes it to the CSV as quoted JSON. **Warning:** `lab/run.js` writes CSV rows itself and does not quote, so through the lab runner keep list settings in `"fixed"` (or fix `lab/run.js`, which this session was not allowed to change).
