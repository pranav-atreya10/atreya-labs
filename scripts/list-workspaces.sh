#!/usr/bin/env bash
# List every workspace (git worktree) of this repo, with its branch and whether it has uncommitted work.
#   scripts/list-workspaces.sh
# Question workspaces are on branches q/<name> and live in ../atreya-labs-<name> (see scripts/new-workspace.sh).
set -euo pipefail
cd "$(dirname "$0")/.."
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || { echo "this is not a Git checkout" >&2; exit 1; }
BASE="main"
git rev-parse --verify --quiet "$BASE^{commit}" >/dev/null || BASE="HEAD"

printf '%-50s %-34s %-22s %s\n' "FOLDER" "BRANCH" "STATUS" "VS $BASE"
path=""; branch=""
show() {
  [ -n "$path" ] || return 0
  local b="${branch#refs/heads/}" st vs changed
  [ -n "$b" ] || b="(detached)"
  if [ -d "$path" ]; then
    changed="$(git -C "$path" status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
    if [ "$changed" = 0 ]; then st="clean"; else st="$changed file(s) changed"; fi
  else
    st="MISSING (git worktree prune)"
  fi
  vs=""
  if [ -n "$branch" ] && [ "$b" != "$BASE" ]; then
    vs="$(git rev-list --left-right --count "$BASE...$b" 2>/dev/null | awk '{print $2 " ahead, " $1 " behind"}')"
  fi
  printf '%-50s %-34s %-22s %s\n' "$path" "$b" "$st" "$vs"
}
while IFS= read -r line; do
  case "$line" in
    "worktree "*) show; path="${line#worktree }"; branch="" ;;
    "branch "*) branch="${line#branch }" ;;
  esac
done < <(git worktree list --porcelain)
show
