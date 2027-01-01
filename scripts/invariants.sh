#!/usr/bin/env bash
# The headless checks that judge rather than record (docs/plan.md D58):
# the invariants (tests/invariants/*.xtl), the seeded monkey among them,
# and the naive players (tests/bots: naive.xtl's events played by the
# castle's program, games/castle/play.xtl, from a new profile, each side
# at Novice and Normal, judged by judge.xtl). All in parallel, from
# games/castle, with tests/lib on XETAL_PATH; logs in work/invariants/.
# Each check prints "ok: NAME: ..." or "FAIL: NAME: ...". Never blessed.
#
# tests/invariants/known-red.txt names the checks known to fail until a
# fix lands (one a line, "NAME  # why"): their failures are reported as
# expected, by name, and do not fail this script. Remove a name to make
# its check binding; a known-red check that passes is said, so its
# entry can go. A name there that no check prints fails the script, as
# does any check failing that is not listed, and any program stopping
# with an error of its own.
#   scripts/invariants.sh
set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/venv.sh"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
started=$SECONDS
xetal="$("$root/scripts/build-xetal.sh")"
XETAL_PATH="$("$root/scripts/libs.sh"):$root/tests/lib"; export XETAL_PATH
logs="$root/work/invariants"; rm -rf "$logs"; mkdir -p "$logs"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
castle="$root/games/castle"

# A check program run as the castle's: X_eTaL finds a data path beside
# the program (EG5), so each program in tests/ runs through a link of
# its own in the castle's folder, removed after.
#   beside LINKNAME PROGRAM ARGS...   (in the castle's folder)
beside() {
  local link="$castle/.check-$1.xtl" program="$2"; shift 2
  ln -sf "$program" "$link"
  local rc=0
  (cd "$castle" && "$xetal" run "$@" "$(basename "$link")") || rc=$?
  rm -f "$link"
  return $rc
}
# An invariant program: its output and how long it took.
invariant() {
  local name="$1" t=$SECONDS
  beside "$name" "$root/tests/invariants/$name.xtl" --seed 1 --draw "$tmp/draw-$name" \
    >"$logs/$name.out" 2>"$logs/$name.err" || true
  echo "$((SECONDS - t))" >"$logs/$name.time"
}
# A naive player: its events, played by the castle's program, judged.
bot() {
  local side="$1" level="$2" name="bot-$1-$2" t=$SECONDS flags=()
  [ "$side" = attack ] && flags+=(--cfg attack)
  [ "$level" = novice ] && flags+=(--cfg novice)
  beside "$name-naive" "$root/tests/bots/naive.xtl" --seed 1 ${flags[@]+"${flags[@]}"} >"$logs/$name.in" 2>"$logs/$name.err" || true
  (cd "$castle" && "$xetal" run --seed 1 --draw "$tmp/draw-$name" play.xtl) <"$logs/$name.in" >"$logs/$name.play" 2>"$logs/$name.play.err" || true
  rm -rf "$tmp/draw-$name"
  if grep -q '^error\[' "$logs/$name.play.err"; then
    echo "FAIL: $name: the castle's program stopped: $(grep -m1 '^error\[' "$logs/$name.play.err")" >"$logs/$name.out"
  else
    grep -E '^(Defend|Attack) [A-Z][a-z]+\. ' "$logs/$name.play" >"$logs/$name.maps" || true
    beside "$name-judge" "$root/tests/bots/judge.xtl" --seed 1 ${flags[@]+"${flags[@]}"} <"$logs/$name.maps" >"$logs/$name.out" 2>>"$logs/$name.err" || true
  fi
  echo "$((SECONDS - t))" >"$logs/$name.time"
}

pids=()
for f in "$root"/tests/invariants/*.xtl; do invariant "$(basename "$f" .xtl)" & pids+=($!); done
for side in defend attack; do for level in novice normal; do bot "$side" "$level" & pids+=($!); done; done
for p in "${pids[@]}"; do wait "$p"; done
# A tick's time is the machine's: measured beside the other checks (and
# the gate's other jobs) it can pass its budget for want of a core, so
# a tick over budget is measured once more with these checks done, and
# that measure is the verdict.
if grep -q '^FAIL: tick-budget' "$logs/budget.out"; then
  echo "tick-budget: over budget while the checks ran together ($(grep '^FAIL: tick-budget' "$logs/budget.out" | sed 's/.*the heaviest, //; s/ a tick.*//')); measured again alone"
  invariant budget
fi

known="$root/tests/invariants/known-red.txt"
red=(); while IFS= read -r line; do
  line="${line%%#*}"; line="$(echo "$line" | tr -d '[:space:]')"; [ -n "$line" ] && red+=("$line")
done < <([ -f "$known" ] && cat "$known")
is_red() { local r; for r in ${red[@]+"${red[@]}"}; do [ "$r" = "$1" ] && return 0; done; return 1; }

fail=0; n_ok=0; n_red=0; seen=" "
for out in "$logs"/*.out; do
  part="$(basename "$out" .out)"
  # a program that stopped with an error of its own (not the failed
  # checks' signal) is a failure, whatever it printed
  if grep '^error\[' "$logs/$part.err" | grep -vq '^error\[invariant-failed\]'; then
    echo "FAIL: $part: stopped with an error (work/invariants/$part.err)"; sed -n 1,8p "$logs/$part.err"; fail=1
  fi
  while IFS= read -r line; do
    case "$line" in
      ok:\ *) echo "$line"; name="${line#ok: }"; name="${name%%:*}"; seen="$seen$name "
        if is_red "$name"; then echo "now passes: $name (remove it from tests/invariants/known-red.txt)"; fi
        n_ok=$((n_ok + 1)) ;;
      FAIL:\ *) name="${line#FAIL: }"; name="${name%%:*}"; seen="$seen$name "
        if is_red "$name"; then echo "known red: $line"; n_red=$((n_red + 1)); else echo "$line"; fail=1; fi ;;
    esac
  done <"$out"
  echo "($part: $(cat "$logs/$part.time" 2>/dev/null || echo '?') s)"
done
for r in ${red[@]+"${red[@]}"}; do
  case "$seen" in *" $r "*) ;; *) echo "FAIL: known-red.txt names $r, which no check printed"; fail=1 ;; esac
done
echo "invariants: $n_ok ok, $n_red known red, $([ $fail = 0 ] && echo 'no other failure' || echo 'FAILURES') ($((SECONDS - started)) s)"
exit $fail
