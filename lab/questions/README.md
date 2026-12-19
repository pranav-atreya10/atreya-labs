# Research questions inbox

This folder is the slot for lists of open research questions (for example, geopolitics questions delivered by another process).

Do not add questions by hand-editing the graph. Run:

```
node lab/graph/add-questions.js path/to/questions.json
```

The script copies the file here, adds one `research_question` node per question to `lab/graph/graph.json`, checks the graph and re-renders `GRAPH.md`. The JSON shape is in `lab/graph/SCHEMA.md` under "Adding research questions".

The first list (20 geopolitics questions) lives in `research/` and is linked by `node research/link-questions.js`.
