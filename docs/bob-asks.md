# Asks of Bob

What this repository needs from [Bob](https://github.com/bndrwe/bob),
which makes the holiday pieces (plan D106) and is to make every piece
(D105). Each ask below is written for the user to file there.

| Status | Kind | Ask | Why | Workaround |
| ------ | ---- | --- | --- | ---------- |
| to file | feature | A texture laid on by `tscale=` carried in the `.glb`: the image as the material's base color texture, and box-projected UVs (as `tools/glb_uv.py` writes, a tile `tscale` meters wide). Today the image is left out (only `extras.bob_texture` names it) unless the part is unwrapped, and `unwrap()`'s UVs span the picture once over the part, and drop `bob_tscale`, so `glb_uv.py` skips the part | the pieces wear textures a meter wide (stone courses, boards, plaster) that X_eTaL paints | to be written with the step that paints the textures (D105): a script of this repository's packs each `.glb` |

## Minimal repro

```
wall = box(2, 0.3, 1, z0=0) | mat("stone", texture="stone.png", tscale=1)
```

`bob eval --scene --out t.glb t.pipe` writes the material with no
texture; with `| unwrap()` the texture is there, but its UVs run 0 to 1
over the wall, not 0 to 2.
