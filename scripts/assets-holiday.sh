#!/usr/bin/env bash
# Make the holiday pieces with Bob (docs/plan.md D106; Bob needed: BOB,
# else bob on the PATH). X_eTaL writes each piece's script
# (assets/sculta/holiday.xtl: assets/Holiday.xtl's descriptions through
# assets/sculta/Bpy.xtl, Sculta-Pipe, which Bob reads as it is), this
# splits them into work/holiday/NAME/, Bob builds each (--strict: closed
# solids) into NAME.glb and renders a preview NAME.png, and each .glb of
# at most 512 KB with its preview, and manifest.toml, are copied into the
# tracked assets/pieces-holiday. The total of the .glb files must be
# under the budget (MOST_TOTAL). Until X_eTaL-extensions has a bob
# extension (docs/xetal-extensions-asks.md) this script runs Bob.
#   scripts/assets-holiday.sh
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
most=524288
most_total=4194304
bob="${BOB:-$(command -v bob || true)}"
[ -n "$bob" ] || { echo "assets-holiday: no bob (BOB=..., or install Bob)" >&2; exit 1; }
xetal="$("$root/scripts/build-xetal.sh")"
rm -rf work/holiday; mkdir -p work/holiday
(cd assets/sculta && XETAL_PATH="$root/assets/sculta:$root/assets:$("$root/scripts/libs.sh")" "$xetal" run --seed 1 holiday.xtl) > work/holiday/all.txt
# one directory a piece: its script, and each OBJ its comment lines hold
awk -v out=work/holiday '
  /^=== / { name = $2; dir = out "/" name; system("mkdir -p " dir); script = dir "/" name ".pipe"; obj = ""; next }
  /^#obj / { obj = dir "/" $2; printf "" > obj; next }
  /^#v / { sub(/^#v /, "v "); print > obj; next }
  /^#f / { sub(/^#f /, "f "); print > obj; next }
  name != "" { print > script }
' work/holiday/all.txt
mkdir -p assets/pieces-holiday; rm -f assets/pieces-holiday/*.glb assets/pieces-holiday/*.png
version="$("$bob" version | head -1)"
manifest=assets/pieces-holiday/manifest.toml
{
  echo "# The holiday pieces, made by X_eTaL writing Sculta-Pipe that Bob runs"
  echo "# (assets/Holiday.xtl, assets/sculta/; scripts/assets-holiday.sh). Do not edit: it is written."
  echo "title = \"Evolving Game: the holiday pieces made with Bob\""
  echo "library = \"assets/Holiday.xtl\""
  echo "license = \"MIT\""
  echo "bob = \"$version\""
  echo "format = \"glTF 2.0, binary (.glb)\""
  echo "units = \"meters: one tile is 1 by 1; the origin at the middle of the base, on the ground\""
  echo "up = \"+Y in glTF (+Z in Bob)\""
  echo "front = \"+Z in glTF (-Y in Bob)\""
  echo "preview = \"PIECE.png: Bob's preview render\""
  echo "most-bytes = $most"
  echo "most-total = $most_total"
} > "$manifest"
total=0; failed=0
for dir in work/holiday/*/; do
  name="$(basename "$dir")"
  if ! (cd "$dir" && "$bob" eval --strict --scene -q --out "$name.glb" --render "$name.png" --preview "$name.pipe" > log.txt 2>&1); then
    echo "assets-holiday: $name failed:"; tail -5 "$dir/log.txt"; failed=1; continue
  fi
  size="$(wc -c < "$dir/$name.glb" | tr -d ' ')"
  if [ "$size" -gt "$most" ]; then echo "assets-holiday: $name.glb is $size bytes, over $most: not tracked"; failed=1; continue; fi
  total=$((total + size))
  cp "$dir/$name.glb" "$dir/$name.png" assets/pieces-holiday/
  {
    echo
    echo "[pieces.$name]"
    echo "glb = \"$name.glb\""
    echo "glb-sha256 = \"$(shasum -a 256 "$dir/$name.glb" | cut -d' ' -f1)\""
    echo "preview = \"$name.png\""
    echo "preview-sha256 = \"$(shasum -a 256 "$dir/$name.png" | cut -d' ' -f1)\""
  } >> "$manifest"
done
[ "$total" -le "$most_total" ] || { echo "assets-holiday: the pieces are $total bytes together, over $most_total" >&2; failed=1; }
echo "assets-holiday: $(ls assets/pieces-holiday/*.glb | wc -l | tr -d ' ') pieces in assets/pieces-holiday ($total bytes of .glb)"
exit $failed
