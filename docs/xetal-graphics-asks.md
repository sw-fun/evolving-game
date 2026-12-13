# Asks for X_eTaL-graphics

What the native desktop build (`docs/desktop.md`, plan D93) needs from
X_eTaL-graphics (`softwarewrighter/X_eTaL-graphics`: a wgpu renderer
for X_eTaL, its facade `gx:` in `extension/lib/Graphics.xtl`, its host
`xetal-xg`). This repository does not change X_eTaL-graphics: each ask
is written here and taken to that repository, and the native build
waits for it or uses the workaround noted, which is removed when the
ask has landed in the commit this repository is pinned to. X_eTaL-
graphics' own plan has a saga for this game (its Saga 6) and terrain
from X_eTaL height fields (its Saga 7); these asks are what that saga
would start from.

Read at X_eTaL-graphics 48c7d8e (2026-12-11). Each entry: status
(open, filed, landed, dropped), kind (feature, bug, performance or
pins), the ask, what needs it, and the workaround.

| Status | Kind | Ask | Needed by | Workaround |
| ------ | ---- | --- | --------- | ---------- |
| open | pins | One X_eTaL: this repository uses its siblings only at commits on one X_eTaL (rule 11, plan D11). X_eTaL-graphics pins X_eTaL c8b09e7a, 292 commits ahead of this repository's 8c49bd8, and lets its pin run ahead of X_eTaL-extensions'. Wanted: a commit of X_eTaL-graphics on the X_eTaL that X_eTaL-extensions, -games and -libraries are pinned to when the desktop saga starts, or the four moved together | everything native | none: the saga starts with the pins moved together |
| open | feature | An overlay from SVG: the game's flat picture (captions, panels, the mini map, the cards with their paintings, the market, the hall of deeds, the sound strip, the buttons) is an SVG that X_eTaL draws, laid over the 3D view. Wanted: `gx:o_verlay! window svg` (and the images it links, by path) drawn into a texture over the window's 3D view, in logical pixels as the window's events are, redrawn only when given a new text; resvg (pure Rust) would do it | every screen of the native build | none: without it the native build shows the world but no caption, panel or card |
| open | feature | Events for a game: `gx:n_ext!` gives `frame`, `key NAME`, `click left X Y`, `click right X Y`, `resize W H`, `close`. A game also needs the pointer's moves (hovers and tooltips: `move X Y`), the wheel (`wheel D`), a key let go (`keyup NAME`, for keys held other than `gx:c_ontrols!`'s fixed set), and the time each frame is for (`frame T`, seconds since the window opened, by the display's clock), so a program makes its fixed ticks of 0.05 s from frames whatever their rate | every game's input; the fixed tick (plan D7) | ticks counted from frames at an assumed 60 a second |
| open | feature | Textures from GLBs (X_eTaL-graphics' own step 5a): the castle's pieces carry baked base color textures (stone courses, wood grain, cloth; `assets/pieces/*.glb`), which `gx:g_ltf!` refuses until then | every piece | none: the pieces are refused |
| open | feature | Clips from GLBs: the walker walks, the banners sway and the cart's wheels turn by clips in their GLBs (node animations; armatures with skinned parts, made by Bpy). Wanted: a GLB's clips by name, played at a time a row gives (an instance's clip and its time), as the Three.js player plays them (`piece(model, from, clip, t, to, dt)`); X_eTaL-graphics' skinning step (6) and node trees go most of the way | the walker, banners, the cart, crows | the pieces stand still |
| open | feature | Sound in the host: X_eTaL-extensions has an `audio` extension (symphonia and cpal). Wanted: `xetal-xg` linking it (or loading it beside graphics), so one program has a window and music | the music and sounds (plan D21, D90) | none: the native build is silent |
| open | feature | Water that moves: the river and the sea as a translucent surface whose ripples move along a flow (two numbers, tiles a second east and south), as the Three.js player's `water(...)` call draws it | the river (F73), the coast (D92) | still translucent water |
| open | feature | Shadows and HDR for the `high` detail level: the sun's cascaded shadows, bloom on fires, the lantern and lit windows, tone mapping (X_eTaL-graphics' own steps 4 and 5) | the native build's look | the look without them |
| open | feature | A report a starter can read before the game opens: `xetal-gfx info --json` gives the backend, the adapters, their drivers and profiles. Wanted, in the same report: whether an adapter is a CPU rasterizer (llvmpipe, lavapipe, WARP), and a short calibration (a fixed scene's frame time), cached by adapter and driver, so the starter can choose the Tauri build on a machine with no real GPU | the starter (`docs/desktop.md`) | the starter reads the adapter's name |

## Already there, used as they are

At 48c7d8e: GLBs as node trees (`gx:g_ltf!`, `gx:n_ode!`), instanced
draws from arrays (`gx:i_nstances!`, `gx:r_ows!`, up to 100,000 in one
draw), lit meshes from arrays (`gx:m_esh!`: the ground from its height
field), glTF materials with translucency (`gx:m_aterial!`), clustered
point lights (`gx:l_ights!`: the lantern, torches), the sun and the
sky (`gx:s_un!`, `gx:s_ky!`), sprays of particles (`gx:s_pray!`: smoke,
fire, snow), fog (`gx:f_og!`), a first-person eye (`gx:e_ye!`),
offscreen targets saved as PNG (`gx:t_arget!`, `gx:s_ave!`: the look
pictures without a browser), and a headless window for tests
(`XETAL_HEADLESS=1`, events from `XETAL_EVENTS`).
