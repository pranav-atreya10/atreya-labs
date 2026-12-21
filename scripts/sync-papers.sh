#!/usr/bin/env bash
# Rebuild papers/all/ and the per-folder paper.pdf copies from papers/<name>/main.pdf, so copies never drift.
#   scripts/sync-papers.sh           copy every source PDF to papers/all/ and to its own folder (README.md there is kept by hand)
#   scripts/sync-papers.sh --check   only check that every copy is byte-identical to its source (exit 1 if not)
# The source of truth is always papers/<name>/main.pdf. Never edit a copy.
set -euo pipefail
shopt -s nullglob
cd "$(dirname "$0")/.."

# name in papers/ | file name in papers/all/ | copy inside its own project or question folder
MAP=(
  "agentcountry-v4|00 agentcountry v4 - Supplier Switching and Crude-Oil Shortages.pdf|projects/agentcountry/paper.pdf"
  "01-stockpile-shuffle|01 Stockpile Shuffle.pdf|research/questions/01-stockpile-shuffle/paper.pdf"
  "02-rice-ban-replay|02 Rice Ban Replay.pdf|research/questions/02-rice-ban-replay/paper.pdf"
  "03-clock-runs-out|03 Clock Runs Out.pdf|research/questions/03-clock-runs-out/paper.pdf"
  "04-ban-domino|04 Ban Domino.pdf|research/questions/04-ban-domino/paper.pdf"
  "05-gas-grab|05 Gas Grab.pdf|research/questions/05-gas-grab/paper.pdf"
  "06-double-squeeze|06 Double Squeeze.pdf|research/questions/06-double-squeeze/paper.pdf"
  "07-bloc-split|07 Bloc Split.pdf|research/questions/07-bloc-split/paper.pdf"
  "08-nowhere-to-switch-test|08 Nowhere to Switch - HS 811292 not gallium.pdf|research/questions/08-nowhere-to-switch-test/paper.pdf"
  "10-fertilizer-ripple|10 Fertilizer Ripple - urea part only.pdf|research/questions/10-fertilizer-ripple/paper.pdf"
)

check=0; [ "${1:-}" = "--check" ] && check=1
bad=0
for entry in "${MAP[@]}"; do
  IFS='|' read -r name flat copy <<< "$entry"
  src="papers/$name/main.pdf"
  [ -f "$src" ] || { echo "missing source: $src"; bad=1; continue; }
  for dst in "papers/all/$flat" "$copy"; do
    if [ $check -eq 1 ]; then
      cmp -s "$src" "$dst" || { echo "differs or missing: $dst (source $src)"; bad=1; }
    else
      mkdir -p "$(dirname "$dst")"; cp "$src" "$dst"
    fi
  done
done
if [ $check -eq 1 ]; then
  # papers/all must hold exactly the ten PDFs plus README.md
  extra=$(ls papers/all | grep -v '^README.md$' | while read -r f; do found=0; for e in "${MAP[@]}"; do IFS='|' read -r _ flat _ <<< "$e"; [ "$f" = "$flat" ] && found=1; done; [ $found -eq 0 ] && echo "$f"; done || true)
  [ -z "$extra" ] || { echo "unexpected files in papers/all: $extra"; bad=1; }
  [ $bad -eq 0 ] && echo "all paper copies match their sources"
  exit $bad
fi
# Remove stale PDFs in papers/all that are not in the map
for f in papers/all/*.pdf; do
  keep=0; for e in "${MAP[@]}"; do IFS='|' read -r _ flat _ <<< "$e"; [ "$f" = "papers/all/$flat" ] && keep=1; done
  [ $keep -eq 1 ] || { echo "removing stale $f"; rm -f "$f"; }
done
echo "synced ${#MAP[@]} papers to papers/all/ and their project or question folders"
exit $bad
