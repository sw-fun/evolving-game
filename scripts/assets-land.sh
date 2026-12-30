#!/usr/bin/env bash
# Make the land model (docs/plan.md D109; Bloodshot needed, see
# scripts/bloodshot-build.sh). X_eTaL writes the land as JSON
# (assets/land/land.xtl, a point every 5 m, its places from
# places.toml), Bloodshot's land film (assets/bloodshot/land.blood)
# builds it and exports it as one GLB, scripts/land-pack.py cuts that
# into regions (a grid of 4 by 2 tiles, the ground stored small and the
# parts as instances) and a still of the whole is rendered for the
# preview; the regions, the preview and manifest.toml go into the
# tracked assets/land-model. The regions together must be under the
# budget (MOST_TOTAL, 4 MB).
#   scripts/assets-land.sh
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
most=1048576
most_total=4194304
. "$root/scripts/venv.sh"
xetal="$("$root/scripts/build-xetal.sh")"
"$root/scripts/bloodshot-build.sh" land
film="$root/work/bloodshot/bin/land"
[ -x "$film" ] || { echo "assets-land: no Bloodshot film (scripts/bloodshot-build.sh land)" >&2; exit 1; }
work="$root/work/land"; mkdir -p "$work"
(cd assets/land && XETAL_PATH="$root/assets/land:$("$root/scripts/libs.sh")" "$xetal" run --seed 1 land.xtl) > "$work/land.json"
(cd "$work" && "$film" --set land=land.json --export-glb whole.glb --at f0 > /dev/null)
rm -rf "$work/model" "$work/preview"
.venv/bin/python scripts/land-pack.py "$work/whole.glb" "$work/model"
(cd "$work" && "$film" --set land=land.json --set spp=24 --size 1600x1000 --scale 1 --stills preview --at f0 > /dev/null)
.venv/bin/python - "$work/preview/f0.png" "$work/model/preview.jpg" <<'PY'
import sys
from PIL import Image
Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=82, optimize=True)
PY
out="$root/assets/land-model"; rm -rf "$out"; mkdir -p "$out"
cp "$work"/model/*.glb "$work/model/preview.jpg" "$out/"
total=0
{
  echo "# The land model, made by X_eTaL writing the land that Bloodshot builds"
  echo "# (assets/land/land.xtl, assets/bloodshot/land.blood; scripts/assets-land.sh). Do not edit: it is written."
  echo 'title = "Evolving Game: the land of the two kingdoms"'
  echo 'library = "assets/land/land.xtl"'
  echo 'license = "MIT"'
  echo "bloodshot = \"$(tr -d '[:space:]' < BLOODSHOT_COMMIT)\""
  echo 'format = "glTF 2.0, binary (.glb), KHR_mesh_quantization, EXT_mesh_gpu_instancing"'
  echo 'units = "meters: x east 0-1600, z south 0-1000, y up"'
  echo 'regions-grid = "4 across, 2 down; land-ROW-COL.glb, 400 by 500 m each"'
  echo "preview = \"preview.jpg\""
  echo "preview-sha256 = \"$(shasum -a 256 "$out/preview.jpg" | cut -d' ' -f1)\""
  echo "most-bytes = $most"
  echo "most-total = $most_total"
  for f in "$out"/land-*.glb; do
    n="$(basename "$f" .glb)"; size=$(wc -c < "$f" | tr -d ' ')
    [ "$size" -le "$most" ] || { echo "assets-land: $n.glb is $size bytes, over $most" >&2; exit 1; }
    total=$((total + size))
    echo; echo "[regions.$n]"; echo "glb = \"$n.glb\""; echo "glb-sha256 = \"$(shasum -a 256 "$f" | cut -d' ' -f1)\""
  done
} > "$out/manifest.toml"
[ "$total" -le "$most_total" ] || { echo "assets-land: the regions are $total bytes, over $most_total" >&2; exit 1; }
echo "assets-land: $(ls "$out"/land-*.glb | wc -l | tr -d ' ') regions, $total bytes -> assets/land-model"
