#!/usr/bin/env bash
# Make a separate workspace (a git worktree) for ONE research question, so one Claude Code session
# can work on it while other sessions work on other questions, without overwriting each other.
#
#   scripts/new-workspace.sh <question>          e.g.  03   or  bloc-split   or  research/questions/07-bloc-split
#   scripts/new-workspace.sh --from <ref> <question>   start the branch from <ref> (default: main)
#
# It makes the folder ../atreya-labs-<name> (next to the main checkout) on a new branch q/<name>.
# It writes nothing else outside that folder, except the small bookkeeping entry that
# `git worktree add` always keeps inside .git/. It never changes your current checkout.
# List workspaces with scripts/list-workspaces.sh. Remove one with:  git worktree remove ../atreya-labs-<name>
set -euo pipefail

FROM="main"
Q=""
while [ $# -gt 0 ]; do
  case "$1" in
    --from) FROM="$2"; shift ;;
    -h|--help) sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    -*) echo "unknown option: $1" >&2; exit 2 ;;
    *) Q="$1" ;;
  esac
  shift
done
[ -n "$Q" ] || { echo "Which question? For example: scripts/new-workspace.sh 03" >&2; exit 2; }

fail() { echo "STOP: $*" >&2; exit 1; }
cd "$(dirname "$0")/.."
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || fail "this is not a Git checkout"
command -v node >/dev/null || fail "Node.js is needed (version 20 or newer)"

# The main checkout (the first worktree), so every workspace sits next to it.
MAIN="$(git worktree list --porcelain | sed -n '1s/^worktree //p')"

# Find the question folder with the lab runner's own matching rule (number, name or folder).
Q="${Q%/}"
Q="${Q#research/questions/}"
Q="${Q#also-considered/}"
FOLDER="$(node lab/run.js --questions --only "$Q" --list --json 2>/dev/null | node -e '
  let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
    const rows = JSON.parse(s || "[]");
    if (rows.length !== 1) process.exit(1);
    console.log(rows[0].folder);
  });')" || fail "no single question folder matches \"$Q\". See research/questions/README.md"
NAME="$(basename "$FOLDER")"
BRANCH="q/$NAME"
DEST="$(dirname "$MAIN")/atreya-labs-$NAME"

[ -e "$DEST" ] && fail "$DEST already exists. Open it, or remove it with: git worktree remove \"$DEST\""
if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  echo "Branch $BRANCH already exists; using it."
  git worktree add "$DEST" "$BRANCH"
else
  git rev-parse --verify --quiet "$FROM^{commit}" >/dev/null || FROM="HEAD"
  git worktree add -b "$BRANCH" "$DEST" "$FROM"
fi

NUM="${NAME%%-*}"
case "$NUM" in [0-9]*) ONLY="$NUM" ;; *) ONLY="$NAME" ;; esac
cat <<MSG

Workspace ready.
  folder:   $DEST
  branch:   $BRANCH
  question: $FOLDER

To open a Claude Code session there:
  1. Open a new terminal window.
  2. cd "$DEST"
  3. claude
  4. Paste this as your first message:

     Read AGENTS.md and lab/graph/GRAPH.md first. You work only on the research question in
     $FOLDER/ . You may change files in that folder and the lab graph (with graph.js add-node /
     add-edge), nothing else. Never write a hypothesis. Never edit projects/agentcountry/: if the model
     needs a change, write it in $FOLDER/notes/ and check research/MODEL_CHANGES.md.
     Log your session in $FOLDER/docs/ai-use-log.md.

To run this question's plans in that workspace (one worker, so other sessions keep some CPU):
  node lab/run.js --questions --only $ONLY --workers 1

When the work is committed on $BRANCH, merge it from the main checkout:
  cd "$MAIN" && git merge $BRANCH
  If lab/graph/graph.json conflicts, see "Working on many questions at once" in README.md.
MSG
