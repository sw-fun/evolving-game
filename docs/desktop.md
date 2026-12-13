# Desktop version -- design

The plan for the game outside the browser tab, and for the three ways
it runs (decisions D16, D17 and D93 in `docs/plan.md`). Nothing here
exists yet except the browser page; the saga that builds it is in
`docs/plan.md` (Saga 13, revised by D93).

## Three builds, one game

There is one game: the same X_eTaL programs, data, goldens and saves
(plan D4, D6). It runs three ways, each a host and a player around
it, and each at a level of detail fit for the machine:

| Build | Who it is for | Host and player | Detail |
| ----- | ------------- | --------------- | ------ |
| Web | anyone, online: the preview | the browser: X_eTaL as WebAssembly, the Three.js player | `light` by default (`full` in Settings) |
| Tauri | desktops without a good GPU, much memory or a recent CPU: the fallback | the same page in the system's web view, offline | `full` by default (`light` in Settings) |
| Native | desktops with a decent CPU, memory and a GPU: the full game | X_eTaL run natively, drawn by X_eTaL-graphics (wgpu: Metal, Vulkan, Direct3D 12) | `high` |

- The game's rules run at the same fixed tick everywhere ("tick 0.05",
  twenty a second, plan D7). A light build draws fewer frames and
  fewer pixels; it never takes larger ticks, which would change the
  outcome of a replay (D6).
- A replay gives the same result in every build: the goldens are the
  game's, and each build runs them (see Tests).

## Detail levels: data, chosen by X_eTaL

What a level of detail means is data, read and checked by X_eTaL
(rule 8), so no player decides it: a file such as
`games/castle/detail.toml`, one table a level. The program writes the
chosen level's numbers into its scene as one line, `detail(...)`,
which the player obeys; and the program itself draws less where the
level says so (fewer particles, fewer lights, a nearer far edge).

| | light (web) | full (web, Tauri) | high (native) |
| - | - | - | - |
| Drawing scale | 0.6 of the window's pixels | 1.0, up to 1.5 on a dense screen | the window's pixels, multisampled |
| Frames a second | at most 30 | at most 60 | the display's (60 to 120) |
| Particles | about 500 | about 2,000 | about 20,000 |
| Lights | the sun and 2 | the sun and 8 | the sun and many (clustered) |
| Shadows | none | none | the sun's, cascaded |
| Glow, bloom | none | the page's | HDR, bloom, tone mapping |
| Far edge | near | as now | far, fogged |

The numbers are targets to be measured in the saga's first step, then
fixed in the file. A detail level chosen in Settings is kept in the
one store, global for the app (as the sound is, D90).

## What the native build checks before it starts

The native application starts with a short check of the machine and
opens the Tauri build instead when the machine cannot run it well,
saying why in one line (no dialog asking first):

- a GPU, found through X_eTaL-graphics' own report (its `info`: a
  backend the platform offers, an adapter that is a real GPU, not a
  CPU rasterizer such as llvmpipe or lavapipe, and the profile its
  features earn);
- memory and processor cores above a floor, measured in the saga's
  first step;
- a short calibration: one scene drawn for a second, its frame time
  under the budget; cached for the adapter and driver.

`--detail light|full|high` and `--build native|tauri` override the
check. One installer carries both builds and the small starter that
chooses between them.

## The native build

- **Host.** X_eTaL-graphics' host (`xetal-xg`: X_eTaL with the
  graphics extension linked in, windows served) runs
  `games/castle/play.xtl`, the same program the page runs. Its
  window's events (`frame`, `key NAME`, `click left X Y`, `resize`,
  `close`) become the game's event lines (`tick 0.05` from the frames'
  times, keys, clicks), as `web/static/app.js` makes them in the
  browser. No game rule, number or picture is computed in the host
  (D4).
- **The scene, through an X_eTaL library (`lib/Gx`).** It reads the
  same scene the Three.js player gets (lib/View's lines: tiles with
  their models, particles, the eye, the sky, the ground's heights,
  water, lights) and makes the `gx:` calls for it: a GLB loaded once a
  model (`gx:g_ltf!`), every copy of it one instanced draw
  (`gx:i_nstances!`, `gx:r_ows!`), the ground a mesh from its height
  field (`gx:m_esh!`), the sky, the sun, the lights, the sprays and
  the fog. What `gx:` lacks is an ask (below), never a workaround
  hidden in a host.
- **Between ticks.** X_eTaL runs twenty ticks a second; the frames in
  between are the renderer's: it moves pieces toward where the last
  tick put them, as the Three.js player does (D7).
- **The flat picture over the world.** Captions, panels, the mini map,
  the cards and their paintings, the market, the hall of deeds and the
  sound strip are the SVG picture X_eTaL already draws. The native
  build draws that same SVG into a texture laid over the 3D view
  (resvg, pure Rust), only when the picture changes. The page's HTML
  buttons become a strip X_eTaL draws in that picture, so there is no
  second interface to keep in step.
- **A click on the world.** Which tile or piece a click hits is worked
  out in X_eTaL from the eye and the ground (a ray against the height
  field, array-style), not asked of the renderer, so every build
  agrees.
- **Saves.** The one store (`[]N_GET`, `[]N_PUT "castle.save"`) is a
  file in the user's data directory, as at the command line now.
- **Sound.** The music and sounds, through an audio extension (an ask
  of X_eTaL-extensions, or of X_eTaL-graphics' host).

## What the browser game must do from the first page on

These rules hold for the web and Tauri builds from the first page on,
so the wrap stays cheap, and the native build keeps them where they
apply.

1. **Self-contained.** Every file the page needs is in the built
   site: no font, script, model or picture from another site. The
   site works from a local directory and offline. (The browser test
   runs with the network off.) One exception in the browser, the
   user's convention for every X_eTaL page (2026-10-16, and for this
   one 2026-11-15): the Sources dialog draws X_eTaL in JuliaMono,
   taken from a CDN (nothing redistributed) only when the dialog is
   first opened, with the machine's own monospace until it arrives or
   when it cannot. The game asks nothing of another site. The desktop
   builds carry the font inside themselves (SIL OFL), fetched by a
   script at build time, never tracked.
2. **Relative addresses only.** The site runs under any path:
   `/evolving-game/` on GitHub Pages, the root in the Tauri build.
3. **One storage interface.** Saves, settings and scores go through
   one small interface (read a named text, write one, list the names).
   In the browser it is the browser's storage; on the desktop it is
   files in the user's data directory. The game (X_eTaL) sees only
   the interface.
4. **No tab assumptions.** The page lays itself out for any window
   size and for full screen; it never opens a new tab or window for
   part of the game; links to other sites are marked external, and
   the desktop builds open them in the system's browser.
5. **Keys that do not collide.** No game key uses a browser shortcut
   or a system one (Ctrl/Cmd with W, Q, R, T, N; F5, F11, F12); Escape
   closes a dialog, never the game.
6. **Quit is safe at any moment.** A level in progress is its
   scenario, seed and events so far, written as it goes, so closing
   the window loses nothing.
7. **Sound waits for a click**, as browsers require; the desktop
   builds follow the same path, so there is one.

## The Tauri build

Tauri (version 2) wraps the page in the system's own web view and
builds installers (the user, 2026-11-15). It is the fallback on
machines the native build cannot run well, and the desktop build
where no GPU is present.

| System | Web view | To check first |
| ------ | -------- | -------------- |
| macOS | WKWebView (WebKit) | WebGL2 and WebAssembly are present; the page is tested in Safari already |
| Windows | WebView2 (Chromium) | present on Windows 11; the installer fetches or carries it for Windows 10 |
| Linux | WebKitGTK | its WebGL is slower and varies by driver; the `light` level, or the flat SVG picture where WebGL is missing |

`desktop/` (a Rust crate of its own): the Tauri application and its
configuration. It opens one window on the packed site (a remembered
size and place; F11 or the system's key for full screen), implements
the storage interface over files in the user's data directory
(`~/.local/share/evolving-game`, `~/Library/Application
Support/evolving-game`, `%APPDATA%\evolving-game`), opens external
links in the system's browser, and reports its version, commit and the
pins in an About dialog. No game rule, number or picture is computed
in it (D4); the web view gets nothing but the site.

## Deterring casual hacks (D17)

The source is public, so this hides nothing from someone who reads
the repository. It is meant to stop the casual cases: opening the
installed files in an editor and changing a tower's cost, or editing
a save to have more gold.

- **Packed programs and data.** The build gathers the X_eTaL
  libraries, the games' programs and every TOML file into one bundle,
  compressed and scrambled with a key fixed in the build; the loader
  reads programs and data only from it. If X_eTaL can load a program
  in a compiled form (its Core, already type-checked), the bundle
  holds that instead, which also starts faster (an ask of X_eTaL).
- **The loader and the players** are built in release mode and
  minified; none of the game is in them.
- **Checked saves and scores.** A save carries a check value (an HMAC
  of its contents under a key in the build); one whose check fails is
  not loaded as a save. A save is also a replay, so a claimed result
  can be checked by running it.
- **What is not attempted.** Hiding the key from someone who
  disassembles the build; stopping a debugger; anything server-side.

Rules for the packing: it is a build step over unchanged sources; the
goldens run on the plain sources at every commit and on the packed
builds before every release; a development build stays plain.

## Installers and releases

- Built by a GitHub Actions workflow on each system's own runner, from
  a version tag, attached to the GitHub release; never on a push to
  main. One installer a system carries the native build, the Tauri
  build and the starter.
- macOS: signed with a Developer ID and notarized, or Gatekeeper
  refuses the application (the user's Apple developer account); until
  then unsigned, with the steps to open it written beside it.
- Windows: an unsigned setup shows a SmartScreen warning; a code
  signing certificate removes it.
- Linux: AppImage, `.deb` and `.rpm`.
- Updates: none automatic at first; the About dialog links to the
  releases page.
- The version is one number in one place: the page's footer, the
  About dialog and the installers' names.

## Tests

- The goldens, as now, on the plain sources; again on the packed
  builds before a release.
- The same replay in every build gives the same outcome and the same
  checksum of its states (X_eTaL-graphics' Saga 6 asks for this too).
- `lib/Gx`'s calls for a scene as text (a golden), with no GPU.
- Offscreen pictures of fixed scenes from the native build
  (`gx:t_arget!`, `gx:s_ave!`), compared under a tolerance on each
  backend; these also give the look pictures without a browser.
- The browser test, network off, at each detail level the web offers:
  the canvas's drawing size and the frames a second within the level's
  numbers.
- The native build headless (`XETAL_HEADLESS=1`, events from
  `XETAL_EVENTS`): a scripted level played, a save written and read.
- The starter's choice on a machine with no GPU (llvmpipe or
  lavapipe): Tauri, said in one line.
- The frame times of each build on each system, recorded with the
  release.

## Open

- **The full game.** Decided for now (the user, 2026-12-12): the
  preview holds everything, and selling a full game is only a future
  possibility. What a full game would offer: ease of install for
  people who are not programmers, and a way for players to support
  further work. The user owns the copyright, so a freemium model stays
  open: the free version open source, a paid one sold through a store
  (Steam, for instance) with graphical assets that are not public,
  extra layers and added features. If that comes, such assets live
  outside this public repository, and the open game must still be
  whole without them.
- Signing: which certificates the user has or wants.
- The machine floor for the native build (memory, cores, the GPU
  profile): measured in the saga's first step, then decided.
