# Notes: The Exposure Scorecard

Reading notes, ideas and open problems. Put a source link next to every fact.

## Overnight run notes (AI, 20 December 2026)

- With the assumed ports in `projects/agentcountry/data/route-tags.json`, every route through Suez also crosses Bab-el-Mandeb and the other way round, so closing either gives identical runs. If the question needs them apart, the tags (ports) must change in agentcountry.
- A closure-only run still needs a `target`; we used AUS with `severity` 0. The standard columns (`lostByOthers`, `passedOn`, ...) then leave AUS out, so the scenario adds its own all-node columns.
- No detours exist in the model, so the "detour options" part of the index in `research/open-questions.md` cannot be tested yet.
