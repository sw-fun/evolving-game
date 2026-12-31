# Assets

The game's 3D pieces, described in X_eTaL and made by Sculta where it
can and by Blender where it must: a piece without clips is made both
ways, a piece with clips (Sculta writes no animation) by Blender only.

- [`Castle.xtl`](Castle.xtl): each piece as parts (boxes, spheres) and
  named clips, written as the Python Blender runs
  (X_eTaL-extensions' `Bpy.xtl`). The colors are at its top.
- [`skins.py`](skins.py): how Blender bakes a texture (courses of
  stone, boards) and lays it over a part; `Castle.xtl` says which
  textures there are and which part wears which.
- [`castle-assets.xtl`](castle-assets.xtl): runs Blender on that
  script and hashes what it made into the manifest.
- [`pieces.xtl`](pieces.xtl): the same script printed, for the test
  that needs no Blender.
- [`pieces/`](pieces): what was made, tracked: a `.glb` a piece (at
  most 256 KB), its preview, and `manifest.toml` with every file's
  SHA-256.
- [`sculta/`](sculta): the same descriptions written for
  [Sculta](https://github.com/wrong-nebula/sculta): `Bpy.xtl` has the
  calls `Castle.xtl` uses, each writing Sculta-Pipe (first on the
  path, it stands in for the blender extension's); `Made.xtl` turns a
  piece into its script, each texture a part wears into a material of
  the texture's name and color, with UVs; `pieces.xtl` prints every
  piece without clips as its script, for the test that needs no
  Sculta and for the script that runs Sculta.
- [`pieces-sculta/`](pieces-sculta): the pieces without clips made by
  Sculta, tracked: a `.glb` a piece (at most 512 KB, all of them
  together at most 4 MB), Sculta's preview of it, and `manifest.toml`.
  They wear flat colors: the textures' names are on their materials,
  and the page lays the textures on by those names. These are the
  pieces the page serves.
- [`Holiday.xtl`](Holiday.xtl): the holiday pieces (a snowman, a
  Christmas tree, candy canes, a snowflake, a sleigh, an elf, a
  reindeer, Santa and Santa's village), ported from the user's own
  holiday models as parts the same calls know; `sculta/holiday.xtl`
  prints them as scripts, which [Bob](https://github.com/bndrwe/bob)
  builds (`just assets-holiday`).
- [`pieces-holiday/`](pieces-holiday): the holiday pieces made by Bob,
  tracked: a `.glb` a piece (at most 512 KB, all of them together at
  most 4 MB), Bob's preview of it, and `manifest.toml`.
- [`land/`](land): the land of the two kingdoms for the land map:
  `land.xtl` writes the whole land as data (the ground, rivers, gorges,
  forests, towns, castles, roads, bridges and the marker stones), and
  `places.toml` holds its numbered places (each a name, its kingdom,
  where it stands and the venue played there), the roads between them
  and the places where attacks are played, read and checked by
  `lib/Places.xtl`. [Bloodshot](https://github.com/anomalyco/bloodshot)'s
  land film (`bloodshot/land.blood`) builds it, and `just assets-land`
  cuts it into regions.
- [`land-model/`](land-model): the land model, tracked: a `.glb` a
  region (a grid of 4 by 2, each at most 1 MB, all together at most 4
  MB), a preview of the whole land, and `manifest.toml`.
- [`sculta/textures.xtl`](sculta/textures.xtl): the textures as the
  page reads them, a line each (`Castle.xtl`'s `l:texturelines`).

| Piece | Clips |
| ----- | ----- |
| `walker` | `idle` (2 s), `walk` (1 s) |
| `archer`, `fire`, `ice` (Castle Defense's towers) | `idle` (2 s), `fire` (0.4 s) |
| `runner`, `brute`, `shield` (its enemies) | `idle` (2 s), `walk` (1 s), `hit` (0.3 s) |
| `ground`, `water`, `bridge`, `wall`, `gate` | none |
| `house`, `house-ochre`, `house-rose`, `hall`, `hall-blue` (the village's, a door and windows on their outer walls), `stall`, `watch`, `keep` (their flags the Lowlands' blue and yellow) | none |
| `banner-lowlands`, `banner-coast` (the two kingdoms' banners: blue and yellow; red and black) | `idle` (2 s, the cloth sways) |
| `fortress`, `crag-tower`, `wall-coast`, `gate-coast`, `longhouse`, `longship` (the Craggy Coast's: black stone, tarred timber, turf) | none |
| `coins`, `token`, `rat`, `dog` (the finds on foot, in the city's dead ends) | none |

```bash
just extensions        # once: the blender and digest extensions
just assets            # make the pieces again (needs Blender 5.1)
just assets-sculta     # make the pieces without clips with Sculta (needs Sculta)
scripts/test-assets.sh # check them without Blender or Sculta (in the gate)
```

After changing `Castle.xtl`: `just assets`, look at the previews in
`pieces/`, then `XETAL_BLESS=1 scripts/test-assets.sh` and review the
diff of `expected/pieces.out` and `expected/sculta.out`; `just
assets-sculta` makes the Sculta pieces again in a few seconds.
