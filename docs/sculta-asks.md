# Asks of Sculta

What this repository needs from
[Sculta](https://github.com/wrong-nebula/sculta), the headless modeler
that makes the castle's pieces without clips (plan D103). Sculta takes
issues only: each ask below is written for the user to file there.

| Status | Kind | Ask | Why | Workaround |
| ------ | ---- | --- | --- | ---------- |
| to file | feature | An image on a material from a script: `mat("stone", color=(...), image="stone.png")` (or a texture given by its size and pixels), written into the `.glb` as the material's base color texture through the part's UVs, as the glTF importer already keeps the images of a model it loads | the pieces wear textures (stone courses, boards, plaster, thatch) that Blender bakes; made by Sculta they come with only a color and a material named for the texture | the page lays each texture on by the material's name (`web/static/skins.js`, plan D103) |

## Minimal repro

```
box(1, 1, 1) | mat("stone", color=(0.8, 0.8, 0.8)) | unwrap()
```

`sculta eval --scene --out stone.glb` writes a material with a base
color and no texture, and there is no way in the script to give it one.
