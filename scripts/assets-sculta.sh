#!/usr/bin/env bash
# Make the castle's pieces without clips with Sculta (docs/plan.md D103;
# Sculta needed: SCULTA, else ../../wrong-nebula/sculta's release build,
# else sculta on the PATH). X_eTaL writes each piece's Sculta script
# (assets/sculta/pieces.xtl: assets/Castle.xtl's descriptions through
# assets/sculta/Bpy.xtl), this splits them into work/sculta/NAME/,
# Sculta builds each (--strict: watertight) into NAME.glb and renders
# NAME.png, and each .glb of at most 512 KB with its preview, and
# manifest.toml, are copied into the tracked assets/pieces-sculta. The
# total of the .glb files must be under the budget (MOST_TOTAL). Until
# X_eTaL-extensions has a sculta extension (docs/xetal-extensions-asks.md)
# this script runs Sculta, as softwarewrighter/try-sculta's build does.
#   scripts/assets-sculta.sh
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
most=524288
most_total=4194304
sculta="${SCULTA:-}"
[ -n "$sculta" ] || { [ -x ../../wrong-nebula/sculta/target/release/sculta ] && sculta="$(cd ../../wrong-nebula/sculta/target/release && pwd)/sculta"; }
[ -n "$sculta" ] || sculta="$(command -v sculta || true)"
[ -n "$sculta" ] || { echo "assets-sculta: no sculta (SCULTA=..., or build ../../wrong-nebula/sculta)" >&2; exit 1; }
xetal="$("$root/scripts/build-xetal.sh")"
rm -rf work/sculta; mkdir -p work/sculta
(cd assets/sculta && XETAL_PATH="$root/assets/sculta:$root/assets:$("$root/scripts/libs.sh")" "$xetal" run --seed 1 pieces.xtl) > work/sculta/all.txt
# one directory a piece: its script, and each OBJ its comment lines hold
awk -v out=work/sculta '
  /^=== / { name = $2; dir = out "/" name; system("mkdir -p " dir); script = dir "/" name ".sculta"; obj = ""; next }
  /^#obj / { obj = dir "/" $2; printf "" > obj; next }
  /^#v / { sub(/^#v /, "v "); print > obj; next }
  /^#f / { sub(/^#f /, "f "); print > obj; next }
  name != "" { print > script }
' work/sculta/all.txt
mkdir -p assets/pieces-sculta; rm -f assets/pieces-sculta/*.glb assets/pieces-sculta/*.png
version="$("$sculta" --version | head -1)"
manifest=assets/pieces-sculta/manifest.toml
{
  echo "# The castle's pieces without clips, made by X_eTaL writing Sculta-Pipe"
  echo "# (assets/sculta/, assets/Castle.xtl; scripts/assets-sculta.sh). Do not edit: it is written."
  echo "title = \"Evolving Game: the castle's pieces made with Sculta\""
  echo "library = \"assets/Castle.xtl\""
  echo "license = \"MIT\""
  echo "sculta = \"$version\""
  echo "format = \"glTF 2.0, binary (.glb)\""
  echo "units = \"meters: one tile is 1 by 1; the origin at the middle of the base, on the ground\""
  echo "up = \"+Y in glTF (+Z in Sculta)\""
  echo "front = \"+Z in glTF (-Y in Sculta)\""
  echo "preview = \"PIECE.png: 256 by 256, Sculta's own render, from the front a little to the right and above\""
  echo "most-bytes = $most"
  echo "most-total = $most_total"
} > "$manifest"
total=0; failed=0
for dir in work/sculta/*/; do
  name="$(basename "$dir")"
  if ! (cd "$dir" && "$sculta" eval --strict --scene --pivot origin --allow-import-dir . --out "$name.glb" --render "$name.png" --size 256 --view iso "$name.sculta" > log.txt 2>&1); then
    echo "assets-sculta: $name failed:"; tail -5 "$dir/log.txt"; failed=1; continue
  fi
  size="$(wc -c < "$dir/$name.glb" | tr -d ' ')"
  if [ "$size" -gt "$most" ]; then echo "assets-sculta: $name.glb is $size bytes, over $most: not tracked"; failed=1; continue; fi
  total=$((total + size))
  cp "$dir/$name.glb" "$dir/$name.png" assets/pieces-sculta/
  {
    echo
    echo "[pieces.$name]"
    echo "glb = \"$name.glb\""
    echo "glb-sha256 = \"$(shasum -a 256 "$dir/$name.glb" | cut -d' ' -f1)\""
    echo "preview = \"$name.png\""
    echo "preview-sha256 = \"$(shasum -a 256 "$dir/$name.png" | cut -d' ' -f1)\""
  } >> "$manifest"
done
[ "$total" -le "$most_total" ] || { echo "assets-sculta: the pieces are $total bytes together, over $most_total" >&2; failed=1; }
echo "assets-sculta: $(ls assets/pieces-sculta/*.glb | wc -l | tr -d ' ') pieces in assets/pieces-sculta ($total bytes of .glb)"
exit $failed
