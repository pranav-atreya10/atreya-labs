#!/usr/bin/env bash
# Replace the agentcountry snapshot in projects/agentcountry with the real repository,
# full Git history included, using `git subtree add`. See MIGRATION.md first.
#
#   scripts/import-agentcountry.sh [--dry-run] [--repo URL] [BRANCH]
#
#   BRANCH     branch of agentcountry to import (default: main)
#   --repo     where to import from (default: https://github.com/pranav-atreya10/agentcountry.git)
#   --dry-run  only check and print the steps; change nothing
#
# Steps: check the checkout is clean -> save lab.json -> remove the snapshot (commit 1)
#        -> git subtree add (commit 2, keeps all history) -> put lab.json back
#        -> run the tests and the graph check -> commit lab.json (commit 3).
# If a test fails, nothing more is committed and the script prints how to undo.
set -euo pipefail

REPO="https://github.com/pranav-atreya10/agentcountry.git"
BRANCH="main"
DRY=0
PREFIX="projects/agentcountry"

while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY=1 ;;
    --repo) REPO="$2"; shift ;;
    -h|--help) sed -n '2,16p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    -*) echo "unknown option: $1" >&2; exit 2 ;;
    *) BRANCH="$1" ;;
  esac
  shift
done

say()  { printf '\n==> %s\n' "$*"; }
run()  { if [ "$DRY" = 1 ]; then echo "    (dry run) $*"; else echo "    \$ $*"; "$@"; fi; }
fail() { echo "STOP: $*" >&2; exit 1; }

cd "$(dirname "$0")/.."
ROOT="$(pwd)"

say "Checking the atreya-labs checkout at $ROOT"
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || fail "this is not a Git checkout"
[ "$(git rev-parse --show-toplevel)" = "$ROOT" ] || fail "run this from the atreya-labs repository"
git subtree --help >/dev/null 2>&1 || git subtree 2>&1 | grep -q usage || fail "git subtree is not installed"
if [ -n "$(git status --porcelain)" ]; then
  git status --short
  fail "you have uncommitted changes. Commit or stash them first."
fi
[ -f "$PREFIX/lab.json" ] || fail "$PREFIX/lab.json not found"
if git log --format=%B | grep -q "git-subtree-dir: $PREFIX"; then
  fail "agentcountry history was already imported here. To pull newer work use: git subtree pull --prefix=$PREFIX $REPO $BRANCH"
fi
echo "    clean, on branch $(git branch --show-current), at $(git rev-parse --short HEAD)"

say "Checking that $REPO has branch $BRANCH"
git ls-remote --exit-code --heads "$REPO" "$BRANCH" >/dev/null || fail "cannot read branch $BRANCH from $REPO"
echo "    found $(git ls-remote --heads "$REPO" "$BRANCH" | cut -c1-12)"

START="$(git rev-parse HEAD)"
if [ "$DRY" != 1 ]; then
  trap 'echo; echo "STOPPED with an error. Undo everything with:  git reset --hard $START"' ERR
fi
SAVED="$(mktemp -d)"
cp "$PREFIX/lab.json" "$SAVED/lab.json"

say "1/4 Removing the snapshot (lab.json saved to $SAVED)"
run git rm -r -q "$PREFIX"
run git commit -q -m "agentcountry: remove snapshot before importing full history"

say "2/4 Importing agentcountry with full history"
run git subtree add --prefix="$PREFIX" "$REPO" "$BRANCH" -m "agentcountry: import full history from $REPO ($BRANCH)"

say "3/4 Restoring lab.json"
run cp "$SAVED/lab.json" "$PREFIX/lab.json"

say "4/4 Running tests and the graph check"
if [ "$DRY" = 1 ]; then
  echo "    (dry run) node --test lab/tests/*.test.js"
  echo "    (dry run) (cd $PREFIX && node --test simulation/tests/*.test.js)"
  echo "    (dry run) node lab/graph/graph.js check"
  echo "    (dry run) git commit -m 'agentcountry: add lab.json adapter after import'"
  say "Dry run finished. Nothing was changed."
  exit 0
fi
ok=1
node --test lab/tests/*.test.js >"$SAVED/lab-tests.txt" 2>&1 || ok=0
(cd "$PREFIX" && node --test simulation/tests/*.test.js) >"$SAVED/agentcountry-tests.txt" 2>&1 || ok=0
node lab/graph/graph.js check >"$SAVED/graph-check.txt" 2>&1 || ok=0
tail -n 3 "$SAVED/graph-check.txt" | sed 's/^/    /'
grep -h -E '^# (pass|fail)' "$SAVED/lab-tests.txt" "$SAVED/agentcountry-tests.txt" | sed 's/^/    /'
if [ "$ok" != 1 ]; then
  echo
  echo "Something failed. Logs: $SAVED/*.txt"
  echo "The import commits are in place but lab.json is NOT committed yet."
  echo "Fix the problem (often: a file named in lab/graph/graph.json was moved), then commit,"
  echo "or undo everything with:  git reset --hard $START"
  exit 1
fi
git add "$PREFIX/lab.json"
git commit -q -m "agentcountry: add lab.json adapter after import"
say "Done. agentcountry is now in $PREFIX with its full history."
echo "    See its history with:  git log --oneline -- $PREFIX   (or git log --oneline --graph)"
echo "    Undo with:             git reset --hard $START"
