#!/usr/bin/env python3
"""Check the tracked pieces without Blender or Sculta: every piece
assets/Castle.xtl names has its .glb and preview in assets/pieces, and
every piece without clips its .glb and preview made with Sculta in
assets/pieces-sculta (docs/plan.md D103), and every holiday piece
assets/Holiday.xtl names its .glb and preview made with Bob in
assets/pieces-holiday (D106); each file's SHA-256 is its
manifest's, no .glb is over the manifest's most-bytes, the .glb files of
a manifest that says most-total are under it together, a .glb is a
glTF 2 binary, and nothing else is in either directory. The land model
(assets/land-model, D109) is checked the same way: its regions, one a
tile of the 4 by 2 grid, and its preview.
    scripts/check-assets.py
"""
import hashlib
import pathlib
import sys
import tomllib

root = pathlib.Path(__file__).resolve().parent.parent


def printed_names(golden):
    out = (root / "assets" / "expected" / golden).read_text()
    return [line.split()[1] for line in out.splitlines() if line.startswith("=== ")]


def sculta_names():
    return printed_names("sculta.out")


def main():
    names = (root / "assets" / "expected" / "names.txt").read_text().split()
    holiday = printed_names("holiday.out")
    wrong = check(root / "assets" / "pieces", names) + check(root / "assets" / "pieces-sculta", sculta_names()) + check(root / "assets" / "pieces-holiday", holiday)
    wrong += check_land(root / "assets" / "land-model")
    for w in wrong:
        print(f"check-assets: {w}")
    if wrong:
        return 1
    print(f"check-assets: ok ({len(names)} pieces, {len(sculta_names())} made with Sculta, {len(holiday)} holiday pieces made with Bob, {len(LAND_REGIONS)} land regions made with Bloodshot)")
    return 0


def check(pieces, names):
    manifest = tomllib.loads((pieces / "manifest.toml").read_text())
    wrong = []
    total = 0
    if sorted(manifest["pieces"]) != sorted(names):
        wrong.append(f"the manifest has {sorted(manifest['pieces'])}, Castle.xtl names {sorted(names)}")
    expected = {"manifest.toml"}
    for name, entry in manifest["pieces"].items():
        for key in ("glb", "preview"):
            path = pieces / entry[key]
            expected.add(entry[key])
            if not path.exists():
                wrong.append(f"{pieces.name}/{entry[key]} is missing")
            elif hashlib.sha256(path.read_bytes()).hexdigest() != entry[f"{key}-sha256"]:
                wrong.append(f"{entry[key]} is not the file the manifest hashed (just assets)")
        glb = pieces / entry["glb"]
        if glb.exists():
            data = glb.read_bytes()
            total += len(data)
            if len(data) > manifest["most-bytes"]:
                wrong.append(f"{entry['glb']} is {len(data)} bytes, over {manifest['most-bytes']}")
            if data[:4] != b"glTF" or int.from_bytes(data[4:8], "little") != 2:
                wrong.append(f"{entry['glb']} is not a glTF 2 binary")
    if "most-total" in manifest and total > manifest["most-total"]:
        wrong.append(f"{pieces.name}: the .glb files are {total} bytes together, over {manifest['most-total']}")
    extra = sorted(p.name for p in pieces.iterdir() if p.name not in expected)
    if extra:
        wrong.append(f"{pieces.name}: not in the manifest: {extra}")
    return wrong


LAND_REGIONS = [f"land-{r}-{c}" for r in (1, 2) for c in (1, 2, 3, 4)]


def check_land(model):
    """The land model: every region of the grid, hashed, a glTF 2 binary,
    under most-bytes and together under most-total; its preview hashed."""
    manifest = tomllib.loads((model / "manifest.toml").read_text())
    wrong = []
    regions = manifest.get("regions", {})
    if sorted(regions) != sorted(LAND_REGIONS):
        wrong.append(f"land-model: the manifest has {sorted(regions)}, the grid {LAND_REGIONS}")
    expected = {"manifest.toml", manifest["preview"]}
    preview = model / manifest["preview"]
    if not preview.exists() or hashlib.sha256(preview.read_bytes()).hexdigest() != manifest["preview-sha256"]:
        wrong.append(f"land-model/{manifest['preview']} is missing or not the file the manifest hashed (just assets-land)")
    total = 0
    for name, entry in regions.items():
        path = model / entry["glb"]
        expected.add(entry["glb"])
        if not path.exists():
            wrong.append(f"land-model/{entry['glb']} is missing")
            continue
        data = path.read_bytes()
        total += len(data)
        if hashlib.sha256(data).hexdigest() != entry["glb-sha256"]:
            wrong.append(f"land-model/{entry['glb']} is not the file the manifest hashed (just assets-land)")
        if len(data) > manifest["most-bytes"]:
            wrong.append(f"land-model/{entry['glb']} is {len(data)} bytes, over {manifest['most-bytes']}")
        if data[:4] != b"glTF" or int.from_bytes(data[4:8], "little") != 2:
            wrong.append(f"land-model/{entry['glb']} is not a glTF 2 binary")
    if total > manifest["most-total"]:
        wrong.append(f"land-model: the regions are {total} bytes together, over {manifest['most-total']}")
    extra = sorted(p.name for p in model.iterdir() if p.name not in expected)
    if extra:
        wrong.append(f"land-model: not in the manifest: {extra}")
    return wrong


if __name__ == "__main__":
    sys.exit(main())
