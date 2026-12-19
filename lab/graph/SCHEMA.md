# Lab graph schema

The lab graph is the **shared memory of Atreya Labs**. Every project, dataset, assumption, plan, result and decision is a **node**. How they connect is an **edge**.

- `lab/graph/graph.json` is the **source of truth**. Change it only with the tools below.
- `lab/graph/GRAPH.md` (Mermaid diagram + tables) and `lab/graph/graph-data.js` (for `index.html`) are **generated** by `node lab/graph/graph.js render`. Never edit them by hand.

## File shape

```json
{
  "schema_version": 1,
  "about": "...",
  "nodes": [ { "id": "...", "type": "...", "title": "...", "summary": "...", "status": "...", "paths": ["..."], "last_updated": "2026-12-19" } ],
  "edges": [ { "from": "<node id>", "type": "<edge type>", "to": "<node id>", "note": "optional" } ]
}
```

## Every node has

| Field | Rule |
|---|---|
| `id` | Unique. Pattern `<type prefix>:<project>:<short-name>`, e.g. `assumption:agentcountry:route-limits`. Lab-wide things leave out the project: `decision:lab:shared-graph` |
| `type` | One of the node types below |
| `title` | Short name, a few words |
| `summary` | **One line**, plain words |
| `status` | One of: `open`, `proposed`, `planned`, `draft`, `active`, `prototype`, `not_validated`, `validated`, `assumed`, `done`, `failed`, `accepted`, `rejected`, `toy`, `retired` |
| `paths` | At least one file in the repo, relative to the repo root. `check` fails if a file is missing |
| `last_updated` | `YYYY-MM-DD` |
| `project` | Optional. The project folder name (`agentcountry`, `_template`). Needs a matching `project:<name>` node |

Extra fields are allowed. Some types should have them:

| Type | Id prefix | Extra fields |
|---|---|---|
| `project` | `project:` | `lead`, `source` |
| `research_question` | `rq:` | `source` (who proposed it), `topic`, `region`, `priority` |
| `hypothesis` | `hypothesis:` | — |
| `dataset` | `dataset:` | **`source_url`, `licence`, `years`** |
| `assumption` | `assumption:` | `setting` (the parameter name), `source_table` |
| `model_component` | `component:` | — |
| `experiment_plan` | `plan:` | `needs_hypothesis` |
| `result` | `result:` | `runs`, `manifest`, `code_fingerprint`, `code_files`, `csv_sha256` (written by `lab/run.js`) |
| `validation_event` | `validation:` | — |
| `person` | `person:` | — |
| `agent` | `agent:` | — |
| `decision` | `decision:` | Status `open` = still to decide, `accepted` / `rejected` = decided |

## Edge types

Read an edge as a sentence: **from** *type* **to**.

| Type | Meaning | Example |
|---|---|---|
| `part_of` | belongs to | `plan:agentcountry:smoke` part_of `project:agentcountry` |
| `uses_data` | uses this dataset | `component:agentcountry:oil-data` uses_data `dataset:baci` |
| `assumes` | relies on this assumption | `component:agentcountry:oil-network` assumes `assumption:agentcountry:route-limits` |
| `tests` | checks this hypothesis | `plan:agentcountry:main` tests `hypothesis:agentcountry:main` |
| `answers` | is, or proposes, an answer to | `hypothesis:agentcountry:main` answers `rq:agentcountry:switching` |
| `depends_on` | needs this to work | `component:agentcountry:metrics` depends_on `component:agentcountry:model` |
| `produced_by` | was made by | `result:agentcountry:smoke` produced_by `plan:agentcountry:smoke` |
| `validated_by` | is checked by | `project:agentcountry` validated_by `validation:agentcountry:event` |
| `contradicts` | disagrees with | a result that contradicts a hypothesis |
| `extends` | builds on | `project:_template` extends `project:agentcountry` |
| `led_by` | is run by | `project:agentcountry` led_by `person:pranav` |
| `decided_by` | was decided by | `decision:lab:shared-graph` decided_by `person:pranav` |
| `about` | is about | `decision:agentcountry:audit-d7` about `plan:agentcountry:main` |

## Tools

```
node lab/graph/graph.js show <id>          # a node and all its links
node lab/graph/graph.js find <text>        # search every field
node lab/graph/graph.js list [type]
node lab/graph/graph.js add-node '{"id":"assumption:agentcountry:x","type":"assumption","title":"...","summary":"...","status":"assumed","project":"agentcountry","paths":["projects/agentcountry/README.md"]}'
node lab/graph/graph.js add-node --update '{"id":"...", "status":"accepted"}'
node lab/graph/graph.js add-edge <from> <type> <to> [note]
node lab/graph/graph.js check              # schema, duplicate ids, dangling edges, missing files
node lab/graph/graph.js render             # rebuild GRAPH.md and graph-data.js
```

`add-node` and `add-edge` refuse to save a graph that fails `check`. `lab/run.js` adds a `result` node by itself when a plan finishes.

## Adding research questions

There is a slot for a list of open research questions (for example, geopolitics questions from another process). Put them in one JSON file and run:

```
node lab/graph/add-questions.js path/to/questions.json
```

(or pipe it: `... | node lab/graph/add-questions.js -`). Add `--dry-run` to check without saving.

The file is copied to `lab/questions/`, each question becomes a `research_question` node that points to that copy, and the graph is checked and re-rendered. Run it again with the same ids to update them.

```json
{
  "source": "who or what made this list",
  "questions": [
    {
      "id": "geo:strait-closure-lng",
      "title": "How would a two-month closure of one shipping strait change LNG shortages in Asia?",
      "summary": "One line. Optional; the title is used if missing.",
      "status": "open",
      "topic": "energy security",
      "region": ["Asia"],
      "priority": "high",
      "why_it_matters": "optional text",
      "data_ideas": ["optional list of possible datasets"],
      "project": "agentcountry",
      "related": ["dataset:jodi-oil", { "type": "extends", "to": "rq:agentcountry:switching", "note": "optional" }]
    }
  ]
}
```

Only `title` is required. Without `id`, one is made from the title (`rq:<project>:<title-slug>`). An `id` is given the `rq:` prefix if it lacks one. `project` must be an existing project node, and every `related` id must exist, or nothing is saved. A bare list `[ {...}, {...} ]` also works.
