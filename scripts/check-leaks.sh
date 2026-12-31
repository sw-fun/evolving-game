#!/usr/bin/env bash
# Memory that is never given back (D112). At our X_eTaL pin a function
# literal bound to a name inside a function body is a reference cycle
# with the frame it captures, so every call keeps that whole frame (the
# castle lost about 200 KB a tick and the page stopped). Two checks:
#   1. no named local closure, unless made in place, as
#      `n_ame := { cut -> { x -> ... } } 0` (its frame is not its own),
#      or lifted to a top-level helper (needed where it is used at two
#      types); a fixture shows the check catches one;
#   2. the castle idle at its level map holds its memory: the peak at
#      3000 ticks is within 40 MB of the peak at 1000.
#   scripts/check-leaks.sh
set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/venv.sh"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
named='^[[:space:]]+[a-z][a-z0-9]*_[A-Za-z0-9_]* := \{'
made='[[:space:]]+[a-z][a-z0-9]*_[A-Za-z0-9_]* := \{ cut -> \{'
found() { grep -nE "$named" "$@" | grep -vE "^[0-9]+:$made" || true; }
[ -n "$(found tests/fixtures/leak-named-closure.xtl)" ] || { echo "check-leaks: the fixture's named closure was not found" >&2; exit 1; }
bad="$(find lib games tests/bots tests/lib tests/invariants assets -name '*.xtl' -print0 | xargs -0 grep -nE "$named" | grep -vE "^[^:]*:[0-9]+:$made" || true)"
[ -z "$bad" ] || { echo "check-leaks: a named closure in a function body keeps its frame alive; make it in place ({ cut -> { ... } } 0) or lift it to the top level:" >&2; echo "$bad" >&2; exit 1; }
echo "check-leaks: no named local closures"

xetal="$(scripts/build-xetal.sh)"
XETAL_PATH="$(scripts/libs.sh)"; export XETAL_PATH
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
peak() { # ticks -> the peak resident memory in MB of the castle idle at its map
  { printf 'key %s\n' space enter 1 t e s t enter 1 5 1 1 1 3; yes "tick 0.05" | head -"$1"; } > "$tmp/in"
  if /usr/bin/time -l true >/dev/null 2>&1; then
    (cd games/castle && /usr/bin/time -l "$xetal" run --seed 1 play.xtl < "$tmp/in" > "$tmp/out" 2> "$tmp/err")
    awk '/maximum resident/ { print int($1 / 1048576) }' "$tmp/err"
  else
    (cd games/castle && /usr/bin/time -v "$xetal" run --seed 1 play.xtl < "$tmp/in" > "$tmp/out" 2> "$tmp/err")
    awk -F: '/Maximum resident/ { print int($2 / 1024) }' "$tmp/err"
  fi
  grep -q "^Defend Fordhall" "$tmp/out" || { echo "check-leaks: the castle did not reach its level map" >&2; cat "$tmp/err" >&2; exit 1; }
}
a="$(peak 1000)"; b="$(peak 3000)"
[ $((b - a)) -le 40 ] || { echo "check-leaks: idle at the map the castle grew from $a MB (1000 ticks) to $b MB (3000 ticks)" >&2; exit 1; }
echo "check-leaks: idle at the map $a MB at 1000 ticks, $b MB at 3000"
