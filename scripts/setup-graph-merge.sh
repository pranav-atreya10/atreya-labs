#!/usr/bin/env bash
# Turn on the lab graph merge driver in THIS clone (it is saved in .git/config, so all worktrees share it).
# After this, `git merge` joins two versions of lab/graph/graph.json by node id instead of showing
# conflict markers (see .gitattributes). Run it once per clone:
#   scripts/setup-graph-merge.sh
# Undo with:  git config --unset merge.labgraph.driver && git config --unset merge.labgenerated.driver
set -euo pipefail
cd "$(dirname "$0")/.."
git config merge.labgraph.name "Atreya Labs graph: join nodes and edges by id, newest last_updated wins"
git config merge.labgraph.driver "node lab/graph/graph.js merge-driver %O %A %B"
git config merge.labgenerated.name "Generated from graph.json: keep ours, then run graph.js render"
git config merge.labgenerated.driver "true"
echo "Graph merge driver is on for this clone."
echo "After every merge, run:  node lab/graph/graph.js check && node lab/graph/graph.js render  and commit."
