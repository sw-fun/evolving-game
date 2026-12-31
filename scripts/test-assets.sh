#!/usr/bin/env bash
# Test the assets without Blender or Sculta: the bpy script assets/Castle.xtl
# writes is assets/expected/pieces.out, the Sculta scripts it writes
# through assets/sculta/ are assets/expected/sculta.out (run with the pinned xetal and
# the blender extension's Bpy.xtl, read from its clone at
# EXTENSIONS_COMMIT; nothing of the extension is built), Castle.xtl's
# types are expected/Castle.out, and the tracked pieces match their
# manifest (scripts/check-assets.py). XETAL_BLESS=1 rewrites the goldens.
#   scripts/test-assets.sh
set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/venv.sh"
. "$(dirname "${BASH_SOURCE[0]}")/pin.sh"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
xetal="$("$root/scripts/build-xetal.sh")"
pin "${EXTENSIONS_SOURCE:-https://github.com/softwarewrighter/X_eTaL-extensions.git}" "$root/work/extensions" "$root/EXTENSIONS_COMMIT"
XETAL_PATH="$root/assets:$root/work/extensions/extensions/blender/lib:$("$root/scripts/libs.sh")"; export XETAL_PATH
cd "$root/assets"
fail=0; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
for f in Castle pieces; do
  "$xetal" run --seed 1 "$f.xtl" > "$tmp/out" 2> "$tmp/err" || true
  if [ "${XETAL_BLESS:-}" = 1 ]; then cp "$tmp/out" "expected/$f.out"; echo "blessed: assets/$f"; continue; fi
  if [ -s "$tmp/err" ]; then echo "FAIL: assets/$f"; cat "$tmp/err"; fail=1
  elif diff -u "expected/$f.out" "$tmp/out" > "$tmp/diff"; then echo "ok: assets/$f"
  else echo "FAIL: assets/$f"; head -40 "$tmp/diff"; fail=1; fi
done
# the pieces without clips as Sculta scripts (docs/plan.md D103): the
# same descriptions through assets/sculta/Bpy.xtl, first on the path
# (sculta.out), and the types of its two libraries (sculta-Bpy.out,
# sculta-Made.out), and the textures a player lays on by a material's
# name (sculta-textures.out, served as models/textures.txt), and the
# holiday pieces (assets/Holiday.xtl, made by Bob: holiday.out)
for f in pieces Bpy Made textures holiday; do
  g="sculta-$f"; [ "$f" = pieces ] && g=sculta; [ "$f" = holiday ] && g=holiday
  (cd sculta && XETAL_PATH="$root/assets/sculta:$XETAL_PATH" "$xetal" run --seed 1 "$f.xtl") > "$tmp/out" 2> "$tmp/err" || true
  if [ "${XETAL_BLESS:-}" = 1 ]; then cp "$tmp/out" "expected/$g.out"; echo "blessed: assets/$g"
  elif [ -s "$tmp/err" ]; then echo "FAIL: assets/$g"; cat "$tmp/err"; fail=1
  elif diff -u "expected/$g.out" "$tmp/out" > "$tmp/diff"; then echo "ok: assets/$g"
  else echo "FAIL: assets/$g"; head -40 "$tmp/diff"; fail=1; fi
done
# the land map's places and roads (assets/land/places.toml through lib/Places.xtl,
# plan D109) and what is wrong with bad files: land-places.out
(cd land && XETAL_PATH="$root/assets/land:$XETAL_PATH" "$xetal" run --seed 1 places-check.xtl) > "$tmp/out" 2> "$tmp/err" || true
if [ "${XETAL_BLESS:-}" = 1 ]; then cp "$tmp/out" expected/land-places.out; echo "blessed: assets/land-places"
elif [ -s "$tmp/err" ]; then echo "FAIL: assets/land-places"; cat "$tmp/err"; fail=1
elif diff -u expected/land-places.out "$tmp/out" > "$tmp/diff" 2>&1; then echo "ok: assets/land-places"
else echo "FAIL: assets/land-places"; head -40 "$tmp/diff"; fail=1; fi
# the land itself, a point every 25 m (--cfg coarse; the model is made
# from the same script at 5 m): land-coarse.json
(cd land && XETAL_PATH="$root/assets/land:$XETAL_PATH" "$xetal" run --seed 1 --cfg coarse land.xtl) > "$tmp/out" 2> "$tmp/err" || true
if [ "${XETAL_BLESS:-}" = 1 ]; then cp "$tmp/out" expected/land-coarse.json; echo "blessed: assets/land-coarse"
elif [ -s "$tmp/err" ]; then echo "FAIL: assets/land-coarse"; cat "$tmp/err"; fail=1
elif cmp -s expected/land-coarse.json "$tmp/out"; then echo "ok: assets/land-coarse"
else echo "FAIL: assets/land-coarse: the land's data differs from expected/land-coarse.json"; fail=1; fi
head -1 expected/pieces.out > "$tmp/names"
if [ "${XETAL_BLESS:-}" = 1 ]; then cp "$tmp/names" expected/names.txt; fi
diff -q "$tmp/names" expected/names.txt >/dev/null || { echo "FAIL: assets/expected/names.txt is not the first line of pieces.out"; fail=1; }
"$root/scripts/check-assets.py" || fail=1
exit $fail
