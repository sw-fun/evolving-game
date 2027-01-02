# Evolving Game -- Implementation Plan

Source: `docs/research.txt` (an archival design conversation, not
normative) and the user's direction since. This document is the
roadmap; where it and the research disagree, this document governs
(the research proposes a Rust engine; the user chose X_eTaL, D4).

Development is driven by agentrail sagas: the roadmap's saga in
`.agentrail/` (defend-the-bridge), and beside it the maintenance lane
in `lanes/maintenance/.agentrail/` (`agentrail --saga lanes/maintenance`),
where the testers' feedback and the user's requests since 2026-11-27
are worked; finished or superseded sagas are archived to
`.agentrail-archive/`. Each saga delivers one demonstrable milestone,
playable or runnable by the user. Every step is strict TDD (Red /
Green / Refactor). Since 2026-12-24 (the user) a change goes live
after quick checks (a type check of the changed X_eTaL, the goldens it
touches, the page built, the browser test's sections it touches), and
the full gate (`just gate`) runs after the publish; a red gate is
fixed forward, first.

## The goal

A family of small castle-siege games written in X_eTaL that share one
world, one set of rules libraries and one set of generated assets,
built easiest first, each playable by itself, and each also a part of
one larger game: a campaign with a world map, levels, quests and
mini-games, where what the player does in one game changes the world
the others are played in.

So there are two products from the first day:

- **The games**, each a *mode*, released one at a time.
- **The campaign** (the combined game), which hosts every mode as a
  level or a mini-game on a zone of the shared world and keeps the
  world state between them.

The rule that makes the second possible: no game owns its own world,
event loop, save format, picture code or page. A game is a rules
library plus data; everything else is shared.

## What this builds on

The user's own repositories, read before planning; each is a model
for a part of this one and is used at a pinned commit, never copied
by hand and never edited from here.

| Repository | What it gives this project |
| ---------- | -------------------------- |
| `../../softwarewrighter/X_eTaL` | the language; the process this repository follows (agentrail, TDD, the gate); `docs/vendoring.md` (the `XETAL_COMMIT` pin and `scripts/xetal.sh`) |
| `../../softwarewrighter/X_eTaL-games` | how a game is written in X_eTaL: a rules library, a scripted game, `play.xtl` taking `[]E_VENT` ticks, clicks and keys, data from TOML, goldens under `expected/`, a page that shows only what X_eTaL draws; `lib/Ecs` (entities as rows, components as columns) and `lib/Svg`; and `games/tower-defense`, a working tower defense on an isometric board whose 3D scene is drawn by three.js from the game's own description |
| `../../softwarewrighter/X_eTaL-extensions`, `extensions/blender` | how assets are made: an X_eTaL program describes each piece as parts and named clips (`lib/Bpy.xtl`, `demos/Td.xtl`), drives Blender in batch, and gets back a `.glb` a piece with its clips, preview pictures, and a manifest of hashes (`demos/game-assets.xtl`, `demos/td-models.xtl`) |
| the same, `extensions/three` and `demos/NeonCity.xtl` | how a world is built and shown: a city worked out as arrays from a seed, written as a scene (one call a line, tables of numbers), and drawn in a browser by a Three.js player that decides nothing, with X_eTaL running as WebAssembly in the page; ride, fly or walk through it |
| the same, `extensions/scene` (the `voxels-*` demos) and `../../softwarewrighter/avoxelgame-fork` | a world as an array of cells: exposed faces by rotations, walking in the first person, digging and building, water and light as whole-array rules |
| `../../softwarewrighter/X_eTaL-libraries` | the shared libraries other X_eTaL repositories use (Strings, Random, Bits), pinned at `LIBRARIES_COMMIT` |
| `../../Bndrwe/bob` | Bob, a headless modeler and path tracer: the pieces as Sculta-Pipe scripts X_eTaL prints, made into `.glb` files with previews (D104, D105); installed from its release |
| `../../wrong-nebula/sculta` | Sculta, the modeler of the still pieces (D103), the textures laid on by the page by material name until Bob carries them |
| `../../softwarewrighter/music-pipe-rs` | the user's music: the sets of phrases, their tempos and the bridges, and the holiday clips the holiday bridges are cut from (D107) |
| `softwarewrighter/snowflow_demo-fork` | the ownership rule for a larger browser world: X_eTaL owns the procedural world and the gameplay, Rust owns platform access and nothing else; sources pinned; component workspaces for the Rust that is needed |

## Where it stands (2026-12-24)

The combined game came first in practice: `games/castle` is the castle
as one game, played in the browser and at the terminal (`just play
castle`). A splash, then the front door (Front, Slots: a profile, a
calling, a kingdom and a side, how hard), the roads and the realm's map
(Roads, Atlas, Venues), and the places, each a mode on the shared
libraries:

- Castle Defense and the sieges (`games/defense`: defense and attack,
  the bridges, the storm, the hill fort), with War and Rally for the
  war between the two kingdoms (Kingdoms);
- on foot (`games/walk`: the walk, roaming the city, the camp, the
  crossing and the fields; finds, gear, the callings);
- the gate maze (X_eTaL-games' Walls), the second maze and its
  raycaster (Passage), the dungeon (Depths, Warren);
- the idle games, earned in play: the treasury (Hoard) and the war
  chest (Warchest); the hall of deeds (Deeds, Ledger, Scoreboard); the
  market (Market); characters who talk (Talk); the music (Music,
  Overture).

The pieces are described in X_eTaL and made by Sculta (the still ones,
D103), Blender (those with clips) and now Bob (the holiday pieces,
D104 to D106; all pieces by Bob is next, D105). The winter holidays'
decorations and music are on behind a flag (D106, D107) until the user
turns it off.

The roadmap's saga, defend-the-bridge, is open at its step 17 (sides
everywhere), with balance, polish and its docs after; the maintenance
lane, at its step 91, has carried most of the work since 2026-11-27.
Next in the lane: the holiday music closed, the pieces by Bob with
X_eTaL-painted textures, the pieces with clips by Bob (Blender
retired), the coast castle on its crags, the market's trade and the
mazes' and city's stories by side. The games listed below after Castle
Defense (Rune Keep to Siege Commander) are not begun.

## The games, in build order

Ordered by complexity (lowest first) and by how much each one adds
for the games after it.

| #  | Game                  | Genre                              | Adds to the shared libraries                     |
| -- | --------------------- | ---------------------------------- | ------------------------------------------------ |
| 1  | Castle Defense        | tower defense, resources           | roads, towers against creeps as tables, shots, waves, gold |
| 2  | Rune Keep             | logic puzzle, mechanisms           | networks as matrices, logic, state machines, timing |
| 3  | Dragonfire Tactics    | turn-based squad tactics, elements | turns, squads, elemental terrain as cellular rules, an opponent |
| 4  | Siege Automata        | programmable defenses              | rules, then X_eTaL programs, driving towers and gates |
| 5  | Siege Engineer        | physics and engineering puzzle     | ballistics, structural damage, collapse          |
| 6  | The Shattered Kingdom | exploration and adventure          | walking the world in the first person, secrets, the world over time |
| 7  | Siege Commander       | real-time strategy                 | groups, formations, attacker and defender opponents |
| 8  | Idler (name open)     | idle game, background game         | time away as one long tick, earnings into the world state, a game running beside another |

Castle Defense is first because the research gives it a small, exact
first milestone (Defend the Bridge) and X_eTaL-games already has a
working tower defense to generalize from. Rune Keep is second because
it is the other low-complexity game and is unlike the first in every
way that matters (no clock, no combat), so the two together prove the
mode protocol before the campaign is built on it. The campaign shell
comes third, early on purpose: combining two real games is the test
of the design, and every later game then lands inside the campaign as
well as alone.

## Decisions

Recorded here as they are made. D1 to D5 and D15 to D17 come from
the user; D7, D8, D11, D13 and D18 were settled with the user on
2026-11-15 (the user's answers are noted in each); the rest are
defaults drawn from the repositories above.

- D1. Build the recommended games, the easier and proposed ones first.
- D2. The games must be combinable into one larger game with maps,
  levels, quests and mini-games.
- D3. The process is the X_eTaL one: agentrail sagas and steps, TDD,
  a gate.
- D4. The game is implemented in X_eTaL: the rules, the world and its
  generation, the pictures and scenes, the campaign, and the
  descriptions of the assets. Rust (and the vendored Three.js player)
  only host it: they load the program, hand it events, and show what
  it draws. Nothing about the game is computed outside X_eTaL; a page
  shows only what X_eTaL prints or draws.
- D5. Assets are made as X_eTaL-extensions makes them: X_eTaL programs
  describe every piece and its clips and drive Blender in batch; the
  world's larger shapes are worked out as arrays from a seed, as the
  neon city is.
  Amended by D103: the same descriptions are written as Sculta-Pipe
  too, and Sculta makes every piece without clips.
- D6. Deterministic: the same scenario, seed and events give the same
  output, text for text. Time enters only as `tick` events, chance
  only through a seeded generator written in X_eTaL, so a list of
  events is a replay, a test and a save. The generator is `lib/Rng`
  over X_eTaL-libraries' `Random`: its Philox functions only
  (`s_ampleKeys`, `s_amples`), which use whole-number arithmetic and
  are counter-based (a draw is a function of seed, stream and count;
  the state to save is a count). Rules may not use `r_oll!`, `Random`'s
  `!` draws, `[]TS` or any other clock: their numbers are the host's.
  Time is kept in whole milliseconds (`lib/Sim`), never summed as
  fractions. A printed event log is itself a script (`sm:l_ine`,
  `sm:p_arse`), and a line that is no event is a `bad` event the game
  answers, never a crash (pinned by `lib/expected/test.out` and
  `sim-loop.out`).
- D7. The rules are 2D with height: a grid of tiles with elevation,
  kept as arrays. The picture is 3D: the same state described as a
  scene and drawn by the Three.js player with the pieces' models,
  first from a fixed isometric camera (which sees the board exactly
  as the flat SVG picture's linear map does, so clicks are turned
  back into tiles by its inverse), later ridden, flown or walked. The
  flat SVG picture always exists: it is the fallback, the terminal
  view and the golden. The player is Three.js, not a WebGPU renderer
  of our own (the user: whichever is less laggy): a board of some
  hundreds of instanced tiles and small animated models is far inside
  what Three.js draws at the display's rate, its glTF loading and
  clip playing exist and are tested in the sibling repositories, and
  what makes such a game lag is the rules, not the drawing. So the
  performance rules are these: X_eTaL runs at a fixed tick (20 a
  second to start, as tower defense does), never once a frame; the
  scene says where each piece is going (place, heading, clip, time)
  and the player moves and animates it between ticks at the display's
  rate; tiles and repeated pieces are instanced; a tick's X_eTaL time
  is measured and budgeted (Cross-cutting, Speed). The scene is text
  that names no renderer, so a WebGPU player can replace this one if
  measurements ever ask for it.
- D8. The world is one array-shaped castle of five zones
  (battlefield, outer walls, courtyard, inner keep, cliffs and
  tunnels). Authored maps are TOML; larger terrain and dressing are
  generated from a seed. Tiles with heights, not voxels (the user:
  whichever performs, scales and iterates better): a zone is a few
  small matrices, every rule is a 2D whole-array expression, maps are
  rows of text anyone can edit, and nothing is meshed. A zone that
  needs depth (tunnels, a wall breached cell by cell) adds layers to
  its own grid, as the voxel demos keep a chunk; the rest stay flat.
  As built (`lib/World`, `world/`): a map is a TOML file of two lists
  of rows, `tiles` (a letter a tile: `.` ground, `~` water, `=`
  bridge, `:` road, `#` wall, `^` cliff, `G` the one gate, `S` an
  entrance) and `heights` (a digit a tile, 0 to 9, in steps of half a
  tile's width), read into two matrices. A road is found, not drawn:
  the shortest way from an entrance to the gate over road, bridge,
  entrance and gate tiles, by a flood from the gate; a map with
  several entrances has a road for each, numbered in reading order
  (names for roads wait for a level that needs them). The battlefield
  is 20 by 20, as the research proposed: the river, the bridge and
  the castle wall each read as a full line across it, and the road of
  38 tiles has room to turn. `world/zones.toml` names the five zones
  and each one's map; only the battlefield's is drawn so far.
- D9. Data-driven: maps, zones, towers, units, waves, puzzles, levels
  and quests are TOML read by X_eTaL (`[]L_IST`, `[]T_ABLE`), checked
  when read, with messages naming the file and the field.
- D10. Headless first: every game runs at the command line with
  `bin/xetal`, scripted (`<slug>.xtl`) and played (`play.xtl`, events
  from stdin). Behavior is pinned by goldens under `expected/` with
  `.in` event scripts, as in X_eTaL-games.
- D11. X_eTaL and its sibling repositories are used at known-good
  commits recorded in tracked one-line files (`XETAL_COMMIT`,
  `EXTENSIONS_COMMIT`, `GAMES_COMMIT`, `LIBRARIES_COMMIT`), cloned
  into the ignored `work/` by scripts, moved only at a saga start or
  when an ask has landed, in a commit of their own with the goldens
  run again. The four are kept on one X_eTaL: a sibling is pinned
  only at a commit whose own `XETAL_COMMIT` is ours (the user,
  2026-11-15: bring the siblings forward first; all four moved to
  X_eTaL 8c49bd8 that day, and X_eTaL-libraries was added for its
  seeded `Random`).
- D12. What a sibling repository lacks is asked of it, not fixed from
  here, and a workaround is never hidden (status, kind, why, a minimal
  repro, the workaround). Three files, in the order of how likely the
  user expects each to be needed: `docs/xetal-libraries-asks.md` (a
  library change: most likely), `docs/xetal-extensions-asks.md` (an
  extension change: possible), `docs/xetal-asks.md` (a language
  change: unlikely). `docs/agentrail-asks.md` is the same for
  agentrail.
- D19. The language is extended with macro libraries (`.xtlm`), not
  by asking for syntax (the user, 2026-11-15): where a game wants a
  form X_eTaL does not have (a component list, a rule table, a mode's
  declaration), it is a macro in `lib/`, as X_eTaL-games' `Ecs.xtlm`
  is. A library or macro library starts here; when it is general
  enough to serve other repositories it moves to X_eTaL-libraries
  (asked in `docs/xetal-libraries-asks.md`) and is used from there by
  pin. A helper a second game needs moves from the game to `lib/`.
- D13. Generated pieces are tracked while they stay small (the user):
  a `.glb` of at most 256 KB and its preview picture are committed
  under `assets/pieces/` beside `manifest.toml` (every file's
  SHA-256), so a clone plays without Blender (the twelve tower
  defense pieces are 12 to 88 KB each, half a megabyte together). A
  larger file, and every video, stays out of git and is published
  with the site; the gate fails on a tracked asset over the limit or
  one whose hash is not the manifest's. Blender is needed only to
  make assets, never by the gate, which checks the script X_eTaL
  writes (text) and the hashes.
  Amended by D103: the pieces Sculta makes (`assets/pieces-sculta/`)
  are at most 512 KB each and 4 MB together, both checked by the gate,
  which checks their Sculta scripts as text too and never needs
  Sculta.
- D14. Evolving Game is a working title (the user); the repository is
  `sw-fun/evolving-game` on GitHub. The display name is one
  definition in one library, so a rename is a one-line change.
- D15. The product is a browser game: X_eTaL compiled to WebAssembly
  running in the page, through X_eTaL-extensions (the `three`
  extension's `th:s_how!` and its Three.js player, the extension
  bridge), as the live neon city does. This repository adds as little
  host code as it can; what the extensions' browser side lacks for a
  game (events in, models with clips, sound, storage) is an ask of
  X_eTaL-extensions (D12), not a host written here. The command line
  (D10) remains for tests, replays and balancing.
- D16. A desktop version will follow, designed now and built later
  (the user, 2026-11-15; `docs/desktop.md` is the design): the same
  page wrapped in a web view by Tauri, with installers for Linux,
  macOS and Windows (Saga 13). So from the first page on: the site is
  self-contained (nothing loaded from another site, works from local
  files and offline), saves go through one small storage interface,
  and nothing assumes a browser tab (window size, full screen, quit).
  Revised by D93 (2026-12-12): Tauri is now the fallback desktop
  build, beside a native one on X_eTaL-graphics.
- D17. Shipped builds deter casual game hacks only (the user,
  2026-11-15; the source is public, so this is not secrecy): programs
  and data are packed rather than left as readable files, and saves
  and scores carry a check so an edited one is noticed. Both the
  published site and the desktop build are packed, unless a good
  reason not to appears. The packing
  is a build step over unchanged sources; the goldens run on the
  plain sources and again on the packed build.
- D18. The art reference is the castle siege picture the research
  was drawn from (the user: use the original and riff on it), kept
  as `docs/images/castle-siege.png`: the zones, the palette and the
  pieces' shapes are taken from it, in the chunky, flat-colored look
  the generated pieces have, not copied stroke for stroke.
- D20. Castle Defense has an attacker's side, its own mode `attack`
  (`games/defense/Attacking.xtl`), beside the defender's `defense`
  (the user's "every game has both sides", 2026-11-18). The attacker
  sends creeps (1 2 3 choose runner, brute or shield bearer; space,
  or a click on the drawn buttons, sends one) out of the siege cart,
  paying each one's `cost` (a seventh enemy field) from a purse that
  is the world's gold but never less than the level's `start = ["gold
  N"]`. The defender is scripted, deterministically: the level's
  `defender` list says each tower, its tile and the second it stands.
  Won when the level's `win = ["through N"]` creeps reach the gate
  (the bridge stormed, the purse's rest kept as the world's gold, 10
  experience and 5 a creep through); lost when the purse cannot pay
  for the cheapest creep and none is left to come or on the road
  (the world is not changed). The attacker's levels say no `facing`:
  the map as drawn, seen from the camp toward the castle. Its two
  levels (`attack-1.toml`, `attack-2.toml`, venues `bridge-attack-1`
  and `-2`) follow the camp on the attack road, each proven won and
  lost by `expected/attack.in`. For now `Attacking.xtl` repeats
  `Defending.xtl`'s small readers and its tower rule (`h:t_able`,
  `h:n_umber`, `h:o_nRoad`, `h:o_ut`, `h:s_hoot`, the last with the
  towers not yet standing left out), because `Defending.xtl` was
  being changed at the same time; the shared part is to move to a
  `lib/` library both use, in a step of its own.
- D21. Music (the user, 2026-11-21): the user's own looping game
  music (music-pipe-rs, MIT, Michael A Wright): four sets (calm,
  explore, sinister, battle), each of four phrases A (establish), B
  (the bed), C (develop), D (turnaround), every phrase a seamless
  loop in D that ends on Asus, every A starting on D, so any set may
  follow any phrase at a phrase's end; each set also comes in two
  other tempos (the same music rendered from MIDI slower and faster).
  The 48 phrases are committed encoded as Ogg Opus at 64 kb/s
  (`assets/music/`, about 10 MB, the user's decision; never the
  WAVs), made by `just music` from the WAVs with ffmpeg and checked by
  the gate against `assets/music/SHA256SUMS` without ffmpeg. X_eTaL
  decides the music (`lib/Music.xtl`, `games/castle/music.toml`):
  which set plays at each kind of place, and a plan of phrases from
  rules and a seed through `lib/Rng`: rounds of A to D, A, C and D
  once in a row and B at most twice, no phrase more than 3 times in
  any 8 (the user, 2026-11-22: "not certain tracks too many times in
  a row"); after a round of the home set, by weight, a round of a
  companion set (calm visits explore; battle explore or sinister ...)
  or the home set in another tempo; at least 96 phrases (about forty
  minutes) before it repeats. The battle's brass figure (two chord
  stabs, the user's "honk honk") is in battle-A and, softer, battle-C
  (found in the MIDI): a battle round plays C at most once and
  seldom, and companion rounds thin out A; the picture carries it in its
  metadata id="music" with the loudness (`volume(v)`). The loudness
  is the sound every mode's loop keeps (`lib/Mode`, the user: a
  strip of icons on every view): it starts from the world's
  `settings.music` (0 to 10, default 6) and `settings.mute`; every
  picture shows it in a strip in a corner (speaker, quieter,
  the level, louder), and a click on those icons or the keys \, [
  and ] change it before the mode sees the event (a mode that names
  the key itself, the maze's M, or is being typed into, "key TEXT",
  keeps the keys; the icons always work); what changed comes back
  with the mode's outcome and is kept in the world. A settings screen
  and the strip are one sound, at once (the user, 2026-11-22: a
  change in Settings must be heard at once): after a key or a
  click the loop reads the mode's outcome, and when what it names for
  settings.music and settings.mute has changed, that is the sound
  (the front door's outcome names its Settings rows even before it is
  won); a strip change is told to a mode that takes "choose 4 LEVEL"
  and "choose 5 MUTE", so Settings' rows show it. The
  page only plays the line: the plan's phrases back to back on the
  audio clock, each trimmed to the line's seconds, round and round;
  a new plan at the end of the phrase playing, from its A; but a fast
  change through a bridge when the set changes (the user,
  2026-11-24: leaving a battle, the battle music went on for many
  seconds; "its loop should cross fade to the short transition piece
  and then cross fade to the next start of loop"). Bridges are
  music-pipe-rs's short pieces (release, to-victory, fall,
  call-to-arms into a battle, riddle into a walk or a maze; each
  quotes a public-domain tune, `docs/music-credits.md`):
  `music.toml` says each one's seconds, lead-in and handoff and which
  links which sets; X_eTaL names the bridge in the lines
  (`bridge('release', 14.25, 2.25, 11.25)`) when the place's set
  differs from the set of the place left (`play.xtl` keeps
  music.came and music.ended from a venue's end until the next place
  is chosen); after a battle won the plan's first round is the
  victory set, after one lost defeat (after-won-SET, after-lost-SET).
  The page fades the phrase playing out (0.75 s) at its next bar line
  (`seconds('battle', 26.666667, 16)`: 16 bars), starts the bridge
  there, its lead-in swelling over the fade, and the new plan's A at
  the handoff (0.3 s fade-in), the bridge's tail ringing under it.
  Every change of set the castle makes is fast (the user, 2026-11-24:
  a change with no bridge still waited up to ~27 s for the phrase's
  end; "every transition quick"): `lib/music-plan.xtl` lists every
  move (each place kind of the kinds lists entered from the map, and
  left won, lost or left for the road, the atlas or the front door)
  and its golden requires each change of set to have a link. A link
  may be `fade`, the fast change with no bridge, for pairs no bridge
  in music-pipe-rs's catalog fits (five bridges; fall comes from
  battle or explore, release from battle or sinister): calm to
  sinister and explore to calm. The line then says `fade()`, and the
  page fades the phrase out (0.75 s) at its next bar line and starts
  the new plan's A there at once (0.3 s fade-in). The pairs: calm to
  explore riddle, calm to sinister fade, calm to battle call-to-arms,
  explore to calm fade, sinister to calm release, battle to victory
  to-victory, battle to defeat fall, battle to calm release. The very
  first music, with nothing playing, starts as before. Known
  risk: Safari's Opus decoding (older versions cannot); an `.m4a`
  (AAC) copy as a fallback is a later option. Sound on the page is
  an ask of X_eTaL-extensions (D15; `docs/xetal-extensions-asks.md`):
  this repository's `web/static/music.js` plays it until then.

- D22. Settings during play pause the game and resume it (the user,
  2026-11-22: "opening settings during gameplay should allow resuming
  when settings are exited (options: return to playing; exit to start
  menu)"; "going into settings disrupts the play and exiting settings
  causes the level to restart"). Every game has a settings panel,
  `lib/Mode`'s loop's own, like the sound strip: the strip's gear (or
  the key ,) opens it over the mode's picture; while it is open the
  mode is given no event at all, ticks included, so the game stands
  still; its rows are the music's volume and on or muted (the loop's
  sound, heard at once and kept as the strip's is), then "Resume
  playing" (the same state, nothing restarted; also the gear, the key
  , or Esc) and "Exit to start menu" (the game left as "choose 0 0"
  leaves it, and the castle goes on to the profile's home on the front
  door, not the road; the loop says so with menu.go 1). The sound's
  keys are [ (quieter), ] (louder) and the backslash (mute), and , the
  panel; M is always a game's map (the user, 2026-11-22: M toggles the
  maze's mini map, not the music).
## The seams that make the games one game

- D23. A debug panel on the page (the user, 2026-11-24: "a toggleable
  debug mode that shows current status like which game, which mode,
  which music piece name and segment"). The page's own diagnostic, like
  the header's milliseconds a tick and frames a second, never part of a
  game's picture: the Debug button or the key ` shows it, off unless
  asked for, kept in the browser. What it says of the game comes from
  X_eTaL, a line status('MODE', 'PLACE', 'PROFILE') in each picture's
  music metadata (the castle's play.xtl puts it beside the music it
  names); what it says of the music is the page's player: the phrase
  sounding, its step in the plan, how far into it, and any bridge. It
  decides nothing and shows no rule.
  A watchdog beside it (the user, 2026-11-26, after a game seemed to
  hang on an older laptop: "a watchdog timer that detects when the
  game is not playing or at a menu and somehow allows the user to
  continue or resume without a shift-reload"): a panic in the
  WebAssembly keeps its message (`web/src/fault.rs`), an event that
  throws or a program that ends or stops on an error is told on the
  stage, and so are eight keys or clicks in a row that change no
  picture. Esc on a stopped game, and `~` always, start the castle
  again from its save (the page loaded again when the WebAssembly
  itself has failed). The panel tells the engine's state, the events,
  the slowest event and the memory; Save report writes them with the
  save and every event since the start (the ticks a line each, as at
  the command line), meant to play the same game again to find the
  fault. Found with it: the header's walk programs end when the walk
  is done and have no menu, which looked like a hang; and the arrow
  keys never reached the gate maze or the dungeon (lib/Mode compared
  a legal line's "key up" with the event's "key UP"; fixed, a test in
  lib/test.xtl and the browser test). Open: replaying a report
  natively (web/src Game::resume with the report's save) does not yet
  give the page's game; the program there never reads its save.
- D24. Talks with characters are a mode, `talk` (the user, 2026-11-24:
  dialog trees, the mechanic of the classic point-and-click
  adventures, our own characters and lines). `games/castle/Talk.xtl`
  plays a dialog tree from TOML (the first, `troll.toml`, the bridge
  troll): a node is the character's lines and 2 to 4 answers; an
  answer is your words, the character's reply, the next node or an end
  (won, lost, left), and what it does to the world (gold paid, a fact
  learned, the way opened or barred, under a name the file gives).
  Which answers are shown is the world's: one with gold only to one
  who has it, one with needs only to one who has that fact; every node
  must have one that needs nothing. Answers by number, Up Down and
  Enter, or a click; the end is shown until a key. What it changes is
  kept however it ends; winning also brings the file's experience and
  marks the venue done. The file is checked when read (an answer
  leading nowhere, a node with too few answers, a line too long for
  the picture: a message naming the file and the field). It lives in
  the castle until a second game (a walk) opens a talk, then moves to
  `lib/`. A talk is a finite state machine (the user, 2026-11-26): its
  state is the node, what has been said, and the character's measures
  (Grubb's patience, toll, willingness to haggle, riddle and purse:
  D28); an answer is a
  step. The character's strategy (`games/castle/Strategy.xtl`, data in
  the same file) is one function, (state, answer) to reaction: an
  answer's tags (flatter, insult, pay, riddle-wrong ...) move the
  measures, kept between a floor and a ceiling; then the first rule
  that holds (a tag, a condition such as `patience <= 0`) sends the
  talk to another written node or says another written reply. An
  answer may be shown only when a condition of the measures holds
  (`haggle >= 1`), may cost a measure (`gold = "toll"`), and a line may
  show one (`{toll}`, `{Toll}`: the number in words). The strategy is
  checked when read (an unknown tag, measure or node: a message naming
  the file and the field). A decision model (Jev-like or Laya-like:
  context in, one of the canned choices out) may later stand behind
  that same function; nothing else would change. Grubb keeps the long
  bridge (the user, 2026-11-26: "paying or answering to his
  satisfaction is a pre-req for crossing. Not fighting"): winning his
  talk sets `fact.troll-way` 1, which the long bridge needs on the map
  (castle.toml's needs, now names a space between, each above 0, so a
  way barred, -1, does not count) and on the road (levels.toml's
  needs and why: a level may need a name of the world or an earlier
  level won, and says why while locked). Losing bars the way (-1) but
  not for good: he can be talked to again. There is no fight. His
  portrait is the user's own painting, `docs/images/bridge-troll.webp`
  (the file's `portrait`), tinted red at the nodes the file names
  `cross` and when you have lost.
- D25. Maintenance is a saga of its own, beside the roadmap's (the
  user, 2026-11-27: "a maintenance saga, the purpose: to incorporate
  cumulative feedback for things to be fixed or improved"). It lives in
  a lane, `lanes/maintenance/.agentrail` (run agentrail with `--saga
  lanes/maintenance`), so the roadmap's saga stays the one active saga
  and neither waits for the other. Feedback (the user forwards it, as
  emails) is logged in `docs/feedback.md`, one item an entry: what was
  reported, in our words, never who reported it (no names or
  addresses: the repository is public); its status; and the step that
  fixes it. Each issue is a step of its own, added as it is triaged
  and done one at a time, each with a failing golden or browser check
  first, as every step.

- D26. The campaign is a year, told as a hero's journey (the user,
  2026-11-27: "the 3 TD games in a row needs to be re-thought. If we
  applied a Hero's Journey arc to the game story, there should be
  setbacks, and the game should take a simulated year to finish").
  - Time: the world keeps a calendar (a day of the year, its season).
    Every place played moves it on some days, won or lost; a season is
    a set number of plays. Deterministic: the same plays, the same
    year. Places open as the year passes, not only as earlier places
    are won.
  - Seasons, in order Winter, Spring, Summer, Fall. The bridge battles
    become the year's: snow is Winter (early), the storm becomes
    Spring's showers (dark, lightning showing the field), summer
    stays, and a new Fall battle (crisp nights, campfires) is added.
  - Every place has a version for each season (the city in winter,
    spring, summer and fall): one season machinery (the world's
    season; the scene's weather, light and ground; data per season),
    then each place given its seasons in turn, the bridges first.
  - Setbacks are story events, dealt as the year passes: plague,
    storm, battle, espionage, famine, flood and the like. One sweeps
    an attacker back, farther from the keep, to play earlier places
    again in a new season; defenders have setbacks of their own, the
    same in kind (a wall lost, a place taken, the line pushed back).
    Events are data (a deck in TOML), drawn by the seed.
  - More characters, cast in the journey's roles, as helpers or
    obstacles (the user, 2026-11-27: "they can give hints, or
    encouragement, or praise; they can lie, steal coins, insult the
    player. annoy (slightly)"). A mentor and allies who hint, encourage
    and praise; tricksters and shadows who lie (a false hint), steal a
    few coins, insult, or get in the way a little, never so much that
    the game stops being fun. Each is a talk (D24): a dialog tree and a
    strategy of its own, its effects on the world (gold taken, a hint
    known, a mood) through the outcome; Grubb, the threshold's
    guardian, is the first. They are met on the map and the road, and
    some come and go with the seasons.
  - The saga that builds it: "a year in the country", next on the
    roadmap after Saga 3.

- D27. The idle games are a reward, unlocked (the user, 2026-11-27:
  "the idle games should be hidden until a player has played something
  (like a tutorial or an early level). The idle game is a reward to be
  unlocked."). The treasury (the defender's) and the war chest (the
  attacker's) are hidden from a new profile and made known by the
  first early place won on that side (the first bridge held; the
  first bridge stormed), not at the end of a long road; their
  unlocking is said as a reward when it happens. This also answers
  feedback F19 (the treasury and the war chest came only after
  everything else, in order). As built (maintenance step 017, pinned
  by the castle's goldens `castle.xtl` and `front-check.xtl`): each
  venue's `from` is `bridge-1` and `bridge-attack-1`; they are no
  level of either road (an idle game is played between places, from
  the profile's home, not in order); the home's line for each is
  absent, not grayed, until it is known (a grayed line would show the
  reward before it is earned; the lines below move down once, just
  after the reward has said where to find it); the unlocking is a card of its own (`Unlock.xtl`)
  after the winning outcome, shown only by the win that makes it known
  (`vn:u_nlocked`), so once; the quest "Stand in the treasury" became
  an achievement, hidden until earned, so the hall does not name the
  treasury to a new profile either.
- D28. The troll sizes up your purse, and has many riddles (the user,
  2026-11-27: "if the player has lots of gold, the troll should
  negotiate a higher toll ... or give a harder puzzle. The troll should
  have many puzzles"). A measure of a talk's strategy has two more
  fields: deal (0, or how many numbers from its start up it is dealt
  among, through `lib/Rng` by the game's seed and the gold carried, so
  a talk had again with other gold may deal another) and purse (0, or
  the gold carried for each one it starts at, at least); a condition
  may join up to three tests with `and`. Grubb's toll is ten, or a
  quarter of the gold carried when that is more, up to fifty (flattery
  and haggling still bring it down to six); his riddle is one of four
  dealt, and carrying sixty gold or more he asks one of four hard ones
  instead, with a reply that says why. The answers that lead to his
  riddle have the tag riddle, whose rules choose the node. Proven by
  `games/castle/talk-check.xtl`.
- D29. The siege cart holds sixty creeps (a player's report,
  2026-11-28: creeps moved very slowly; the report showed a tick of
  397 ms against 50, with 262236 gold). The attack kept room for every
  creep the purse could pay for and weighed every tower against each,
  every tick: 26000 of them. A level's `start` now says how many the
  cart holds (`cart 60`, checked: a level without it is a message
  naming the file and the field); the siege is lost when the cart is
  empty and none is left on the road, as when the gold is spent, and
  says which. The same events with that purse: 80 s before, 0.7 s
  after (as with 150 gold). Proven by `games/defense/attack.xtl`. The
  purse itself grew from the idle games (F18).

- D30. The idle games multiply winnings; waiting pays nothing (amended by D57)
  (feedback F18: "the treasury seems to give you more money than
  playing the games themselves. It could have multipliers."). Measured
  first (`games/castle/idle-check.xtl` and its golden): a won battle
  of Castle Defense brings at most 281 to 484 gold (start gold and
  every bounty, before towers), 93 to 161 a minute at three minutes a
  battle. Sat at, buying everything as soon as it could, the treasury
  brought 200 coins by the first minute, 70640 by the tenth (17760 a
  minute then) and 341170 by the twentieth; the war chest 460, 157080
  and 1003380; striking by hand, two a second, 120 coins or 360
  crowns a minute, without end. Lowering the rates was rejected: the
  ladder compounds, so any rate sat at long enough passes any battle,
  only later. So the rule is the other one the user named, a
  multiplier: an idle game earns only from places won elsewhere. Every
  place won since the last visit leaves so many coins waiting (the
  treasury's `rate`, 15 coins a place before anything is bought; the
  war chest's, 20 crowns), and the ladder's things, the renown and the
  relics raise how many; a tick brings nothing; and each place won
  gives so many strikes by hand (`strikes`: 10 for the treasury, 5
  raids for the war chest), no more. The coins a place won are the
  same as the old 15 seconds' worth (`away` times the rate a second,
  folded into one number), so visiting after every place won pays as
  before: 1416 coins and 2067 crowns over twenty places, a share of
  what the twenty wins themselves bring. After: sat at, 0 a minute at
  any minute; by hand, 10 coins or 15 crowns for a place won. It is
  the simpler rule (one source of coins, said in one line on the
  screen: "15 coins came in while you were away; 10 strikes by hand
  left") and it cannot be outgrown by waiting, since only so many
  places can be won.
- D31. Characters in every kind of place, of every temper (the user,
  2026-11-29: "more NPCs, perhaps in mazes, or camps, or the city ...
  similar to the bridge troll, but not always obstacles, some can give
  hints or praise, some can be sarcastic, discouraging, misleading, or
  pranksters. Some can give or sell items."). This widens D26's cast
  and brings part of it forward, breadth first, into the maintenance
  saga (D25), before the year's saga:
  - Where: inside the walks (the mazes, the dungeon, the camps, the
    city), not only on the map and the road. A character stands on a
    cell of a walk's map, as data; walking into it opens its talk
    (D24), and the walk goes on where it was when the talk ends. A
    talk opened from a walk is the second game to use it, so `Talk.xtl`
    and `Strategy.xtl` move to `lib/`, as D24 said they would.
  - Tempers, as data (lines and a strategy, no code per character):
    helpers (hints, praise, encouragement), sarcastic, discouraging,
    misleading, pranksters (a small trick: a few coins hidden, a
    false turn named), obstacles (as Grubb), and traders who give or
    sell an item.
  - Effects go through the talk's outcome only (rule 6): gold given
    or taken, an item given or sold (the gear the dungeon brings,
    F17), a fact known (a hint), a mood kept for the next meeting.
  - A lie must be catchable, so it feels like a trick and not a bug:
    a misleading character is known as one (its look, its lines, or a
    helper's warning), or its hint can be checked in the walk; a
    prank costs little and never traps.
  - First, one rough character in each kind of place: a prankster in
    the gate maze, a sarcastic guard at a camp, a merchant in the
    city, and a hint-giver in the dungeon who is sometimes wrong. More
    characters and lines come later as data; the year's saga (D26)
    casts them in the journey's roles and the seasons.

- D32. A road may branch: more than one way to the bridge
  (feedback F8). A scenario says its branches, `branches = ["16 4, 13
  4, 13 7"]`: each branch's corners, in the rows and columns of the
  zone's map as its file draws it (never turned, so a defender's level
  and an attacker's on one map say the same line), joined by straight
  runs. The first and last corners are on the map's road, the last
  nearer the gate; the tiles between are open ground and are laid on
  the map as road (`md:m_ap`), so the board and the scene show the
  branch, and every mode on that scenario sees it. Branches are the
  scenario's, not the zone map's: the battlefield's own file is shared
  by the walk, the on-foot walk and five levels, and only the levels
  that branch change. `md:r_oads` gives the walkers' ways: every route
  (the map's own road, then for each branch that road with the stretch
  between the branch's ends taken by the branch) stacked in one table,
  and for each walker its route's start in it and its length; a tower
  against every walker stays one table, each walker's place looked up
  by its own start. Which way a walker takes is chosen by the seed
  (`lib/Rng`, stream 1), each walker independently, so the same seed
  is the same game; alternating was rejected as too easy to read. A
  map without branches has one route and draws nothing from the
  generator, so those levels play byte for byte as before. A branch
  that is wrong (corners that are not rows and columns, a run not
  along a row or a column, a corner off the map, a tile met twice,
  water or wall between its ends, an end off the road, a branch that
  runs back from the gate) is a message naming the file and the field
  (`md:p_roblem` checks it). The first levels to branch: the storm
  (`level-3.toml`) and Storm the Bridge in snow (`attack-2.toml`), a
  track cutting the corner of the road's loop before the bridge (23
  steps against the road's 37).

- D33. On foot, a click on the ground walks you there
  (feedback F21: "the long bridge has no mouse support"). The 3D
  player never reports a click through an eye's lens (its numbers are
  the board camera's), so the page tells a click on a view seen
  through an eye as its own event, `down U V`: where on the view, from
  its middle, U right and V down in the view's heights (`down 0 0`
  with the pointer locked, the middle). The game turns that into a
  line of sight (the eye's heading and pitch, the 60-degree lens, the
  eye 0.5 tiles up) and walks to where it meets the ground you stand
  on, at most 40 tiles away; on the flat picture a click is the usual
  `click X Y`, the tile under it. You face the place and walk at your
  speed (Shift runs) until you are there, a wall or the river stops
  you, a walking or turning key goes down, the mouse turns you (more
  than its shake, 2 pixels), or a second click comes (feedback F45:
  with the pointer locked every click is straight ahead, so the walk
  had no end but a key, and it held your head to its way). The first
  click on the 3D view only takes the pointer (look round, Esc lets it
  go; F45: it used to walk you too); where the browser refuses the
  pointer, that click walks after all. The next click walks the way
  you look. Every walk on foot (`roam`) has it. Proven by
  `games/walk/pointer.xtl` and the browser test.

- D34. Attacking on foot keeps to the road (feedback F20:
  in the winter camp and on the battlefield on foot you could walk
  off the path straight to the gate or the bridge, which will matter
  once defense towers stand along it). A scenario may say how far
  from the road you may walk: `road = ["margin 1"]`, in whole tiles,
  the diagonal counted as one, from every entrance's road to the gate
  (`w:a_long`). Past it the ground stops you as a wall does: it is
  part of `md:b_locked`, with a village's houses and a camp's tents,
  so the mini map draws the way you may walk. Blocked, not slowed:
  the simpler rule, and nothing to tune. A margin that is not a whole
  number of 0 or more is a message naming the file and the field. The
  camp and the battlefield on foot say `margin 1`; the long bridge,
  the city and the fields say nothing (their walls and water keep
  you). Proven by `games/walk/road.xtl` (off the road stopped, along
  it the gate reached) and `lib/test.xtl`.

- D35. The city's streets are walked outside its buildings
  (feedback F12: walking against the white buildings went into them,
  a door and a window showing inside). On foot (`roam`), a building's
  tile (a house, a hall, a watch tower, the keep, a camp's tent or
  fire) stops you 0.3 of a tile short of it, not at its edge: a hall
  juts a fifth of a tile past its lot and a lot sits up to a
  thirteenth off its tile's middle, so the eye stays outside them all.
  The four corners of a square that far round you are looked at, and
  each axis is moved on its own, so walking into a wall at a slant
  slides along it. Walls, water and cliffs still stop you at their
  edge (the bridge is one tile wide). Proven by `games/walk/roam.xtl`
  (W held against the house at the street's end stops at x 1.375, its
  wall at 1.0; W and D held slide on west along the north houses).
  A camp's tent is wider than its tile (F47: its canvas reaches 0.95
  of a tile from its pole, and you walked into it from the next
  tile): it also stands on each tile round its pole's that the canvas
  reaches more than the margin into (nearer the pole than 0.65), so
  the margin keeps you out of the canvas; not every tile it touches,
  which closed the camp's gaps between the towers' reach (lib/Camp's
  `cp:b_locked`; `games/walk/camp.xtl`: north up column 6 stops at
  row 15, z 14.375, where it once went in at row 14).
  Its buildings are of several colors, with doors and windows on their
  outer walls (feedback F13: the city's buildings were all white, the
  door and window on one side only, often facing a neighbor). A house
  has a door and a window in front, two windows behind and one at each
  end; a hall a door and two windows above in front, two above behind
  and one at each end (a hall's file is then 261048 bytes of the
  262144 a piece may be: more openings would need a lighter way to
  draw them).
  The seed draws each house's model, a third each (`house` white under
  thatch, `house-ochre` under red tiles, `house-rose` under slate), and
  each hall's, a half each (`hall` white under red tiles, `hall-blue`
  under slate): `vg:c_olors`, so the same seed is the same colors
  wherever the village stands. A model is a piece of its own
  (`assets/Castle.xtl`), not a tint, as the player draws a model in
  its own colors. Proven by `lib/test.xtl` (seed 7: 90 white, 98 ochre
  and 98 rose houses, 39 white and 40 blue halls) and
  `assets/expected/pieces.out` (every opening). And the mini map is
  named where it is used (feedback F23: the city's mini map was easy
  to miss, said only in the help): every walk's caption (the city, the
  battlefield on foot, the camp, the long bridge, the fields) says "M:
  map.", as the mazes' do.
  And the picture and the blocking agree (feedback F69, step 077):
  the keep stood nudged off its tile's middle as every lot does, and
  the tiles within two of that point were blocked, a strip of three
  beside its west wall with nothing drawn on it. Now the keep stands
  at its tile's middle, and it stops you on the tiles whose middles
  its walls and turrets stand over (`vg:reach`, `vg:depth`: each
  kind's size as `assets/Castle.xtl` makes it). `vg:b_are` counts the
  tiles that stop you with nothing drawn and the buildings drawn that
  do not stop you; `lib/test.xtl` holds both at 0 in three games'
  cities. The number of houses never fell: the city of the first game
  has as many as when it was first walked (286 houses, 79 halls with
  no shortcuts).

- D36. The gate maze's way out is not always its longest walk
  (feedback F10: X_eTaL-games' `Walls.xtl` puts it at the open block
  farthest from the start). `Warren.xtl` chooses it after the maze is
  carved (the way out is the last field of the maze's state, so no
  ask of X_eTaL-games is needed): an open block at least half the
  longest walk from the start, chosen through `lib/Rng` by the seed
  and the maze's own shape. Eight mazes walk 28 to 45 steps to the
  way out against longest walks of 44 to 58. Proven by
  `games/castle/maze-check.xtl`, which also floods each maze from the
  start (a solver) to show its way out can be reached. A light grows
  as you near the way out (feedback F15, asked for as a strobe): a
  steady warm glow over the view, never a flash or a pulse fast enough
  to trouble a player sensitive to it, from nothing at `maze.toml`'s
  `glow` (20 steps from the way out) to its brightest on it. The same
  check walks a maze to its way out by the keys a solver gives
  (`wr:w_ay`) and wins it. The ends of the dead ends hold finds
  (feedback F14), `maze.toml`'s: a deck of cards (three purses of 15
  gold, a shield, a helm, two giant rats) shuffled through `lib/Rng`
  and dealt to the dead ends, but where you start and the way out,
  as many as there are of the fewer; a deck, not a draw a dead end, so
  a maze holds no more than its deck and gear is not found twice.
  Walking onto one takes it and the caption says what; a find with
  `back` 1 is a monster, beaten off, that drives you a step back where
  you came from (a short fight would be a mode of its own: not now).
  Finds are seen ahead in the view (a disk of their color on the
  floor, shapes since D84) and on the mini map. What was taken comes out only by the way
  out, as the dungeon's gold does: a resource's amount added for each
  one (gold and the rats' experience, rewards), gear a fact set
  (`fact.maze-shield`, changes). The check walks to every find in turn
  and then out, and prints the outcome.

- D37. The dungeon's gear is spent in the next siege
  (feedback F17: "more items as letters: armor, health kits, revives,
  won there and used when attacking the tower"). Gear is a kind of
  `dungeon.toml` with no component, a letter each (A armor, H a
  health kit, R a revive, one of each on every map): X_eTaL-games'
  Crawl.xtl, used as it is at the pin, draws it but picks up only what
  heals or is gold, so `Depths.xtl` picks it up (by the kind's name,
  with the world's layout written again by the same Ecs macro) and
  carries it in its own state. Only the dungeon won brings it out, as
  rewards added to the world: `gear.armor`, `gear.healthkit`,
  `gear.revive` (beaten, it is lost with the gold). The home screen
  names it when there is any. The attack (`Attacking.xtl`) reads it
  from the world at its start (rule 6: nothing else carries it): each
  armor takes one more off every hit on every creep (a hit still does
  at least 1); `key h`, legal only while a kit is carried, makes every
  creep on the road whole; a revive stands the next creep to fall up
  again, whole, where it fell, by itself. The gear goes into the
  siege: played to its end, won or lost, the outcome sets what is
  left (kits and revives not used; armor worn out, 0); left before
  it ends, nothing changes. A siege without gear plays and reads as
  before. Proven by `games/castle/gear-check.xtl` and
  `games/defense/gear.xtl`.
- D38. The second maze has a chaser, and the castle's stone
  (feedback F16: "something chasing you to the exit; its look is too
  busy, like a screen saver"). The chaser is `Passage.xtl`'s own (the
  raycaster, X_eTaL-games' Rays.xtl, is used as it is at the pin): it
  starts on an open tile drawn by the seed (`lib/Rng`) a few steps from
  you and farther than you from the door, so behind you on the way
  out; waits a few seconds, then walks a tile at a set pace, always to
  the open neighbor with the fewest steps to you (every tile's steps
  to you worked out at once, relaxed to a fixed point); within 0.4
  tiles of you, it has caught you: the maze is lost, nothing changes
  in the world, and the place stays open to try again. Only time (a
  tick) moves it. Its numbers are data, `raycaster.toml`'s `chaser`
  (0.75 s a tile, 3 s of waiting, 3 to 6 steps away): about half your
  walking pace, so the way walked straight wins with time to spare and
  a wrong turn or two still can. It is drawn among the walls as the
  rays would see it (a dark hooded shape with two amber eyes, as tall
  as a wall that near, hidden behind a nearer wall) and as an amber
  dot on the mini map; the caption says whether it stirs, how many
  steps behind it is, or that it caught you. The busy look was the
  walls' four bright colors: they are now four close shades of the
  castle's gray stone, the door the one color apart. Proven by
  `games/castle/chase-check.xtl` (its start by seed, its steps, being
  caught, the maze walked to the door with the clock running).

- D39. Conflicting and either-or feedback, reconciled (the user,
  2026-11-30: "make your best guess at how to reconcile conflicting
  feedback; some was intended as either or advice"). The best guesses:
  - The winter camp (F38 against F20): the battlefield on foot keeps
    its road (D34); the winter camp becomes the free roam the player
    asked for: no road margin, and towers rise from the ground as you
    near the wall (seeded, so a replay is the same), so you choose
    your own way to the gate among them. One attack keeps to a path,
    the other is open ground.
  - The attack's economy (F39, F41: lower prices, or free creeps, or
    gold picked up on the way, or more gold as the waves rise): the
    one asked for three times comes first, creeps pick up a little
    gold as they advance; then the wave count rises over time and pays
    more as it does. A cheap weak creep follows only if the measures
    say the sieges are still too dear from a new profile's gold.
  - The troll (F30: haggle to other amounts, or sneak past): both,
    since each is data in his strategy: a toll a little under his
    price lets you by with a remark, and a sneak answer is a seeded
    chance of slipping by or being fined.
  - The treasury after a defense win (F36, F39): it already unlocks
    after the first bridge held (D27); it is shown on the map as well
    as the home, and its coins pay for an attack (they are the
    world's gold already).
- D40. The level maps are a graph that grows, not a winding road (the
  user, 2026-12-01: "some games have very large map selection screens
  that do not fit within a view ... instead of a curving path of a
  dozen games ... let's create a graph. You start with one
  (tutorial-level) game, and when you complete that, two more paths
  unlock. As the game progresses, more and more of the graph appears.
  This is not a tree ... it is a mesh, so you can cross paths and
  bypass games if you want."). Replaces the roads' rule (the first two
  open, each next opened by one of the two before it won):
  - Data: each side's levels (levels.toml) are nodes, each with a
    place on a small grid (its column and row) and the levels it
    joins (edges, both ways). Checked when read: an edge naming no
    level, a node no edge reaches from the tutorial, two nodes on one
    place: a message naming the file and the field.
  - The rule: the tutorial is open from the start; a level opens when
    any level joined to it is won (and its needs are met, as before:
    the troll's way). The tutorial joins two levels, so winning it
    opens two paths; paths cross and join again, so a level can be
    bypassed by another way round. Every level stays reachable
    (proven by a golden for each side).
  - What is shown: the levels won, the levels open, and the edges
    between them; one step beyond an open level, a locked level is a
    dim outline with no name, so you see where a path leads. The rest
    is hidden, and appears as you win.
  - It fits the view: the picture is scaled to the levels shown, so it
    never scrolls; it grows as the graph does, and a full graph (the
    key D, every level) still fits.
  - Playing it: the arrows move to the joined level nearest that way;
    enter, space, a number or a click takes an open one, as the roads
    did. The realm's map (Atlas) is unchanged.
  - As built, the data and the rule (maintenance step 038, pinned by
    `games/castle/road-check.xtl`): each entry of levels.toml has
    `column` and `row` (a digit each) and `joins` (ids, a space
    between, written once on either level); the first id of a side
    is its tutorial. The joins are a table (from, to), both ways, and
    the opening rule is a selection over it: the ends of the joins
    whose start is won. Defending, the summer bridge joins the snow
    bridge and the hill fort; they both join the storm bridge and the
    troll (the two paths cross); the storm bridge leads to the city,
    the troll to the long bridge; both of those to the gate maze, and
    round it to the dungeon and the second maze. Attacking, the same
    shape a column longer: the winter camp, the summer siege and on
    foot, the snow siege and the fields, the troll (the snow siege
    also goes round him to the city). A profile won under the roads
    keeps its wins, and the levels joined to them are open; a new
    profile no longer has the second level open from the start. A
    level's needs may name any other level of its side (there is no
    "earlier" on a mesh).
  - As built, the drawing (maintenance step 039, pinned by
    `road-check.xtl`'s pictures at the start, midway and full, drawn
    as text by `rd:s_ketch`, and by the browser test): the grid is
    scaled to the columns and rows the levels shown span, at most 220
    from place to place, centered in a room of 1080 by 470 between the
    title and the foot, so a new profile sees three circles large and
    the attacker's full graph (eleven over seven columns) fits at 154
    apart. The joins are straight roads, drawn once, between levels
    shown, dim to an outline; labels sit on a dark halo where a road
    runs under them. Arrows weigh every shown level at once: the
    nearest that way, along the way and twice as dear across it, of
    those joined to the chosen one, else of all shown. With
    `campaign.all` set every level is open and shown.

- D41. The hall of deeds has sections, and deeds for the attacker (the
  user, 2026-12-01: "the hall of deeds reads in a way that makes sense
  for a defender, but not for an attacker. accomplishments seem to be
  defender focused. Maybe the fix is to add accomplishments for
  attackers. Also the list is squeezed into a view vs being a long
  scrollable list with sections. Common, Defender, and Attacker
  sections"):
  - A deed gains a side (castle.toml's deed-fields: common, defend or
    attack; a bad one is a message naming the file and the field).
    The deeds that are about holding (the bridges held, the gate
    fell) are the defender's; those about any play (experience, gold
    held, places won, the walks) are common.
  - The attacker gets deeds of its own, as quests and achievements:
    storm the summer bridge, storm it in every season, first creep
    through, the siege failed (the cart empty), a full siege won with
    dungeon gear, and the walks an attacker makes (the camp, the
    battlefield on foot). Each is proven earned by a golden.
  - The hall is one long list in three sections, Common, Defender and
    Attacker, each with its quests then its achievements and a count
    (done of all). It scrolls: the arrows, page up and down, home and
    end, and the mouse wheel move it (X_eTaL keeps the offset and
    draws only the lines in view, with a scroll bar it draws itself);
    it no longer squeezes the list into one view. Any other key, or
    Esc, goes back as before.
  - As built (the sides and the attacker's deeds): `deed-fields`
    gained `side`, after `kind`; a kind not quest or achievement, or a
    side not common, defend or attack (or none), is a message naming
    the file and the field (`deed.ID.side`). Common: the way in walked
    (a quest), a full purse, Veteran, Wanderer, Cartographer. The
    defender's: the bridge held in summer and in every season, the long
    bridge crossed (it needs the bridge held), the treasury stood in
    (the reward for holding it), First blood, the gate fell. The
    attacker's quests: storm the bridge in summer, in every season
    (the attack has two, summer and snow), walk the besiegers' camp;
    its achievements: First through, the siege failed, Armed from the
    depths (a siege won with the dungeon's gear), Scout (the camp and
    the battlefield on foot both walked). Three of them needed a mark
    no game set: see D55. Saved deeds keep
    their ids, so a profile keeps what it had; a new deed it already
    meets is awarded after its next game. Proven by
    `games/castle/deeds-check.xtl`.
  - As built (the hall): `Ledger.xtl` draws its own page (1200 by
    800, as the front door does), no longer the caption over the map:
    the head (experience, gold, all the quests and achievements), then
    18 lines of the list in a frame, a scroll bar on its right when the
    list is longer, and a foot saying which lines are in view and the
    keys. The list is `Deeds.xtl`'s lines: per side a heading with its
    count ("Defender. Quests 1 of 3; achievements 1 of 3."), its quests,
    its achievements, a blank line between sections (23 lines today).
    Up and Down move a line, Page Up and Down 17 (a line kept), Home
    and End to the ends, a notch of the wheel 3; B or Space go back
    (Esc as ever). The terminal view is the same lines as text. Home
    and End are keys X_eTaL's host knows; Page Up, Page Down and the
    wheel are commands (D56). Proven by
    the castle's golden (the sections; End, Page Up, Down, the wheel,
    Home, another command ignored; the thumb at the track's top and
    foot) and the browser test (real keys and wheel notches).

- D42. A talk shows the gold you carry (feedback F29: Grubb's
  toll, up to fifty by D28, could not be weighed). Every talk's
  picture has it at its top right, a coin and "You carry 20 gold."
  ("no gold" for none), from the world as it stands in the talk, so
  it drops as soon as gold is paid; its words say the same after the
  title. Proven by `games/castle/talk-check.xtl` (none, 20, 150, and
  10 left after paying ten).
- D43. The troll's toll in tiers, and a sneak (feedback F30,
  as D39 reconciled it: both, each data in his strategy). A node's
  answer may be a slot of alternatives (`greet-pay|greet-near|greet-far`):
  the first that may be given is shown in its place, so a node still
  shows at most four. An amount may be a measure less a whole number,
  as an answer's gold (`toll-2`) and in a line (`{toll-2}`). Grubb's
  greeting offers, in its first slot, the toll to one who can pay it;
  else two under it to one who can pay that, which he takes with a
  remark ("Two short. Grubb will remember your face."); else, to one
  with any gold, a few coins, which he refuses, back to his greeting.
  Praising his bridge, you may sneak past while he admires it: a new
  measure, luck, is dealt one to three as his riddle is (D28: by the
  game's seed and the gold carried); at three a rule sends the talk to
  won, else he catches you, puts three on the toll as a fine (the tag
  sneak's move) and sends you back to his greeting, never a trap; with
  the same luck in the same talk, a second try is caught again. Any
  talk won now sets its way 1, and lost -1, however the end came (a
  rule may send a talk to an end), so a sneak that slips by opens the
  way. A sixth measure re-deals his riddles by gold (the test's worlds
  were moved to match). Proven by `games/castle/talk-check.xtl`: every
  tier, a sneak that slips by and one caught twice, then won.

- D44. The winter camp is a free roam among rising towers
  (D39, feedback F38). `camp.toml` drops its road margin (the
  battlefield on foot keeps D34's) and says
  `towers = ["sites 6", "seed 5", "rows 9", "reach 4", "rise 1",
  "every 0.8", "hurt 1", "health 5"]`, read by `Roaming.xtl` (any walk
  on foot may say it). The sites are hidden in the rows nearest the
  gate: the map's columns cut in as many strips as sites, one site a
  strip, the tile in it the one whose `lib/Rng` word (the scenario's
  seed, stream 1) is least among open ground (not water, wall, cliff
  or a building, and not within two tiles of the gate, so the gate can
  always be reached). Strips, not a free draw, so the towers spread
  along the wall and no stretch of it is left bare or crowded. The
  seed is the scenario's, not the game's, as the camp's own tents
  are: one camp, proven by its goldens, that a player learns. A site
  rises when you come within its reach (from its middle to you, in
  tiles) and stands from then on, in your way as a building is; it
  shoots rise seconds later and every so many seconds while you are
  within reach. A shot always hits (no chance): it costs hurt of your
  health; out of health the attack is lost and nothing changes in the
  world. Towers do not shoot once you stand in the gate. Every site
  against you is one table a tick. The rise is the player's chance: a
  run (5 tiles a second) across the edge of a reach of 4 is out of it
  before the first shot, and straight through it is shot once, where
  a walk (2.5) straight through is shot three times; so walking
  straight up the road is shot down, and running up a gap between
  the reaches and along the wall wins with one hit of five taken.
  A risen tower is an archer's tower facing you (its fire clip just
  after a shot), with dust while it rises and a burst before your
  eyes when you are hit; the caption gives your health. The mini map,
  drawn once, does not show the towers. Towers that are wrong are a
  message naming the file and the field. Proven by
  `games/walk/camp.xtl` (the sites, each rising within 4 tiles, the
  straight walk shot down (D60: no longer at Normal), the
  run that wins, the scene's towers,
  dust and hit, the messages) and `games/castle/castle.xtl` (won and
  lost from the campaign's scenario).

- D45. The pointer is held only in a view seen through your
  eyes (feedback F26: back on a menu after such a walk, the mouse did
  nothing until Esc). The page keeps the pointer lock D33 takes only
  while the picture it shows carries an eye (`eye(` in its scene);
  any other picture (the map, a menu, a card, a talk) lets it go as it
  is drawn, so a click there acts at once. The page decides nothing
  new: what is shown is still the program's. Headless Chrome refuses a
  pointer lock, so the browser test stands in for the browser's lock
  and checks the page keeps it through the walk's ticks and lets it go
  on the map; and, granting it, that the click that takes the pointer
  walks nowhere (F45).
- D46. A dark place's light may be lifted, as scenario data
  (feedback F27, F9 again: the hill fort too dark, its path barely
  seen; the storm bridge darker than the snow one). A scenario says
  `light = ["lift 1.0"]` (0 to 1; any other is a message naming the
  file and the field) and `md:l_ight` gives its hour's light, under its
  snow, through `sk:l_ift`: the sun raised to shine down at least 0.45
  times the lift (about 27 degrees up at 1) and made stronger toward 2;
  the sky's light, the fill, stronger toward 3.5 and paler overhead;
  the haze thinner; the sun's evening color kept. A sun just over the
  horizon lit almost nothing but walls, so strength alone was not
  enough (sun 2 and sky 3, measured, only doubled the path). The storm
  (`level-3.toml`) and the hill fort (`hill-fort.toml`) say lift 1.0.
  Measured by the browser test on the 3D view, the mean brightness of
  the window at the middle of every road tile: before, snow 81, storm
  20, hill fort 9.5; after, storm 58, hill fort 58: two thirds of the
  snow's, whose path is lit by a sun twice as high and set in white;
  the check asks for two thirds. The storm's showers and lightning stay
  with the year's saga (D26); this is light only. The flat picture's
  wash follows the sky's strength (`sk:t_int`), so it lightens too.
- D47. A setting gives every dark place higher contrast
  (feedback F22, from F2, the user, 2026-11-27). It is the settings
  panel's third row, "Dark places: higher contrast" or "as they are"
  (off at first; Left, Right, Enter or 3 turn it), so the panel's
  rows are now five (Resume playing is 4, Exit to start menu 5). It is
  kept in the world as `settings.contrast`, beside `settings.music`
  and `settings.mute`: the loop's sound is now (level, mute, contrast),
  `md:s_ound` reads it, `md:s_ettings` keeps it, and every view is
  dressed with it (the model "^LEVEL MUTE CONTRAST"). A settings screen
  of a mode's own that names the music (the front door's) keeps the
  contrast as it was. It is applied in one place, `lib/View`, never per
  game: a scene whose stage is lit by a dark light has its light lifted
  as much as it is dark (`sk:d_ark`: 0 with the sky's light at its full
  day strength, 1 at half or less; then `sk:l_ift`, D46's, on
  the light read back from the scene's calls, `sk:r_ead`); a flash of
  lightning is lifted the same, so it stands out less from the lifted
  dusk (softer), and its wash over the flat picture is halved; the flat
  picture is drawn through an SVG gamma filter (0.55 at full) that
  raises dark tones, so paths and edges lighten. A picture a game draws
  itself is filtered only when its mode marks it as of a dark place
  (`vw:d_ark`: the gate maze, the dungeon, the second maze), so a menu,
  a card or a talk is never changed: the mode states a fact about the
  place, the library alone decides what the setting does. A noon scene,
  or one already lifted by its scenario (the storm, the hill fort), is
  not dark and is unchanged. Proven by `lib/sound-strip.xtl` (the
  world's setting, the panel row on and off, a dusk scene's calls and
  picture on and off, noon unchanged, a drawn dark picture filtered and
  an unmarked one not), `games/castle/pause-check.xtl` (the row in a
  battle, kept in what comes back) and the browser test (in the fields
  at dusk, turned on: the sky's light 0.4 to 3.5, the view's mean
  brightness 27 to 91; turned off, as it was).

- D48. The attack's loot and waves (feedback F39, F41; D39's
  order). Measured first (`games/defense/attack-check.xtl` and its
  golden), each kind of creep alone: sent at once, sixty runners never
  get a creep through either level; brutes win the summer with 14 (420
  gold) and the snow with 10 (300); shield bearers win each with 7
  (175). A new profile's purse is the level's start (150 summer, 200
  snow). Sent as that purse pays, space once a second: in summer the
  runner and the brute lost, the shield bearer won with 6 sent and 0
  left; in snow the runner lost, the brute stood stuck at 20 gold with
  3 through, the shield bearer won with 8 sent and 0 left. Why the
  wave "stays 0" (F41): the attack had no wave at all; the only "wave
  N of M" in the game is the defense's, which counts the waves the
  space bar has sent and never rises with time. The rule, as data, a
  level's `loot = ["gold 0.5", "every 30", "waves 5"]` (checked: a
  level without it, or with a wave of no time, is a message naming the
  file and the field): the wave is 1 at the start and rises by one
  every 30 seconds, to 5, and the line under the picture says it ("wave
  2 of 5 (1.0 gold a tile)"); a creep on the road picks up 0.5 gold a
  tile it walks, times the wave, and never more in all than it cost to
  send. The cap was found by measuring: without it, runners sent in the
  last wave each picked up more than they cost before falling, and a
  siege of them ended with 2015 gold from 150, which a win would keep;
  with it, loot pays creeps back and the purse never grows past what
  it was. After, as the purse pays: in summer the shield bearer wins
  with 21 gold left (13 sent), in snow with 14 (12 sent); the runner
  still loses both; the brute is stuck in summer (10 gold, none
  through) and loses the snow with 4 through. Sent at once, nothing
  changes: loot pays a creep back, it does not keep it alive. The
  cheap weak creep was not added: both sieges are won from a new
  profile's purse with gold to spare, and tried as a decoy (4 hit
  points, 1 gold) it left the brute with none through and only turned
  a mixed siege of shield bearers from 3 through to a win; what stops
  the runner and the brute is how they stand up to the towers, not
  their price. Room in the cart is kept for its sixty creeps whatever
  the purse (it grows during a siege now), so every tick weighs the
  towers against sixty, as D29's full purse did: 1000 ticks with
  262236 gold in 1.6 s. Proven by `games/defense/attack.xtl` (the
  waves, the loot, the cap, each level won and lost) and
  `games/defense/gear.xtl`.
  As rebalanced (maintenance step 042): only the shield bearer won,
  and the runner is the kind a new player has chosen first. The towers
  and the rules are as they were; two numbers each of the runner and
  the brute changed, in both levels' data. The runner: 10 hit points
  to 14, 1.6 tiles a second to 2.4 (an archer's arrow does 4, so it
  now takes four arrows, not three, and it is in reach for two thirds
  of the time); the brute: 0.8 tiles a second to 1.0, 30 gold to 20.
  Tried and not enough alone (`attack-check.xtl`'s measures on
  copies of the levels): the runner faster (2.4, 3.2) or tougher (14)
  alone, 13 hit points at 1.6 to 2.4, 16 at 1.8; the brute faster (1.0,
  1.2) or tougher (60) alone, or cheaper (20, which won the summer only
  at 128 s with the cart nearly empty), or at 0.9 and 20 gold (the
  summer at 107 s, the cart empty). A brute of 80 hit points alone won
  both, but slowly (the summer at 125 s) and even when careless (a
  brute every four seconds took the summer at 164 s), so it was not
  chosen. The neighbors of the numbers
  chosen also win (the runner at 14 and 2.2 or 2.6, at 15 and 2.2 or
  2.4; the brute at 36 hit points), so the win is no knife edge. From
  a new profile's purse, a creep sent each second (as fast as the cart
  lets them out, so the towers meet a stream): in summer the runner
  wins at 35 s (36 sent, 112 gold left), the brute at 43 s (20 sent, 6
  left), the shield bearer as before at 39 s (13 sent, 21 left); in
  snow the runner at 23 s (24 sent, 138 left), the brute at 32 s (17
  sent, 22 left), the shield bearer at 27 s (12 sent, 14 left). Sent
  at once: 20 runners win the summer (200 gold), 15 the snow (150); 7
  brutes the summer (140), 10 the snow (200). A careless siege, a creep
  every four seconds (the towers meet them one at a time), is lost:
  runners and brutes lose both levels (the cart emptied, none or 2
  through), shield bearers lose the summer and still win the snow at
  83 s. The runner's 112 gold left in summer is the loot paying each
  creep back; the cap holds, so it is less than the 150 it began with.
  The defender's levels keep their own runner and brute: these are the
  attack levels' numbers. Only data changed, so a tick costs what it
  did (D29). Proven by `games/defense/attack-check.xtl` (a winning
  script per kind per level, and the careless ones) and
  `games/defense/attack.xtl` (its lost scripts are now the careless
  runners).

- D49. The level map's numbers are the shown levels' places
  in the side's order (the user's "a number takes an open one"; our
  call): the named levels are numbered 1, 2, 3 ... as they appear, so
  the numbers on the circles have no gaps where a level is hidden, and
  a key takes the level whose circle shows it. A level's number can
  move up by one when an earlier level of the list appears; the side's
  list is written by column, so new levels mostly appear after the
  known ones. Superseded by D51.

- D50. A dim outline can be chosen (by an arrow or a click)
  but not taken; chosen, the foot says "Not yet known" and what opens
  it ("locked, pass the troll first"), so the troll's gate still says
  why, without naming the place.

- D51. The level map shows no numbers; a level is named by its label
  and has a tooltip (the user, 2026-12-01: "we do not need explicit
  level numbers, maybe short descriptive names or tooltips").
  Supersedes D49, and D40's "a number" among the ways to take a level:
  - No number on or under a circle: a named level is its short label
    (levels.toml, kept short so it reads where roads cross) under its
    circle, and the foot and the caption say the label alone ("Summer
    bridge: open, tutorial").
  - Every circle shown has a tooltip, an SVG `<title>` child X_eTaL
    draws in the picture (the browser shows it on hover; no host
    code): a named level's venue title (castle.toml), its tier, and
    whether it is won ("Defend the Bridge: summer (tutorial), won"); a
    dim outline, still unnamed (D40, D50), its tier and what opens it
    ("Not yet known (normal): locked, pass the troll first"). Words
    drawn are escaped for SVG (& < > ").
  - The digit keys no longer take a level; the arrows, enter, space
    and a click do, and the help and the caption say so. Proven by
    `games/castle/road-check.xtl` (no bare digit drawn, the tooltips
    at the start, midway and attacking, a fixture's marks escaped, a
    digit taking nothing) and the browser test's level map section.

- D52. The mini map reads as a maze (feedback F32: it read
  inside out). Every map drawn small has its ways dark and its walls
  light: the walks' (`vw:m_ini`: the ways you may walk `#2b2d42`, the
  gate maze's own dark, over a light stone ground `#c8c2b0` that is
  the walls, the houses, the water), as the gate maze's (X_eTaL-games'
  Walls.xtl) and the second maze's (Rays.xtl) were already drawn; the
  gate or door teal, you red. Proven by `lib/test.xtl` (the small
  map's mini map) and the browser test (the city's).

- D53. A key is answered within 400 ms in every maze (feedback
  F33: the dungeon answered a key about a second late). Measured in
  the page with its clock running, a key down to the caption it
  changes: the gate maze 196 ms, the dungeon 1057 ms. The cause was
  neither the tick nor the page's key queue but the cost of every
  event's picture: the loop draws the view after each event (a tick
  20 times a second, a key twice: `key D` and `choose 2 CODE`), and
  the dungeon's picture (24000 characters) was searched with
  `Strings`' `st:f_ind`, whose table is the picture's length times the
  text's (the gear band's 50-character frame 16 ms, the picture's
  size twice more): 220 ms an event at the command line against the
  gate maze's 7, so ticks piled up and a key waited behind them.
  `vw:f_ind` finds the same starts looking only where the text's
  first character is (0.7 ms); `lib/View`, the dungeon and both other
  mazes use it on pictures (an ask of X_eTaL-libraries for
  `st:f_ind`). After it: 18 ms an event, the dungeon 61 ms and the
  gate maze 105 ms from key to picture. The browser test keeps the
  check (the slowest of five keys, at most 400 ms, in both).

- D54. The second maze is walked as on foot (feedback F35:
  mouse support, and sliding along a wall instead of stopping). Its
  moves are `Passage.xtl`'s own (Rays.xtl, used as it is at the pin,
  moves you only where the whole step fits): the same step, the same
  0.2-tile square and the door, but a step that does not fit is
  tried along each axis alone, so a wall met at a slant slides you
  along it (as D35 on foot). A click on the view (`click X Y`; the
  view is a picture the game draws, so the page sends the picture's
  point, not D33's `down U V`) turns you to face its column (as far
  round as the column is drawn, the view's width either side) and
  walks you, at a key held's pace, to the floor clicked (as far as a
  wall whose foot is drawn there) or, on a wall or above the horizon,
  up to that wall less 0.3 tiles, at most 12; a wall, the place
  reached or a key going down stops it. A click off the view or on
  the mini map does nothing. The state has a sixth field, how far the
  click still walks you. Proven by `games/castle/glide-check.xtl` and
  the browser test (a real click moves your dot on the mini map).

- D55. A siege leaves marks for the hall of deeds (D41: first
  creep through, the siege failed, a siege won with gear). Nothing in
  the world told a lost siege from one never played (a loss changes
  only the gear), nor a siege won with gear from one without (the
  armor is set to 0 either way). So the attack's outcome
  (`Attacking.xtl`), played to its end, sets as changes (kept win or
  lose, as D37's gear is): `fact.creep-through` once a creep reached
  the gate, `fact.siege-failed` when it was lost, `fact.storm-geared`
  when it was won with any gear brought; a mark that does not hold is
  not named. Left before the end, nothing changes, as before. Proven
  by `games/defense/attack.xtl` and `gear.xtl`, and the deeds they earn
  by `games/castle/deeds-check.xtl`.

- D56. Page Up, Page Down and the mouse wheel reach
  X_eTaL as commands, and only where a picture asks for them (D41's
  hall). X_eTaL's host events have no wheel (tick, down, move, up,
  click, key, choose) and name only some keys (the arrows, Enter,
  Escape, Backspace, Tab, Delete, Home, End and printing keys): a line
  "key pageup" is not an event there, though the script reader
  (`lib/Sim`'s p_arse) takes it, so a golden would pass that the page
  fails. The page did not pass these at all. A key named for them
  cannot be had, and a command (`choose`) reaches every mode that
  takes any (Castle Defense takes `choose R C` as a tile). So the page
  gives them as commands, `choose 6 -1` or `choose 6 1` a notch of the
  wheel (40 pixels, or a line) up or down, `choose 7 -1` or `choose 7
  1` Page Up or Page Down, and only while the picture shown says it
  scrolls (its svg has `data-scrolls`): the mode draws that, so the
  game decides, and no other mode sees them. The least host code: a
  listener and a line in `web/static/app.js`. At the terminal the same
  commands are typed. A wheel event and the page keys in X_eTaL's host
  would be the cleaner form: asked in `docs/xetal-asks.md`.

- D57. The idle games are never a dead end (the user, 2026-12-01:
  "the treasury no longer auto advances. leaving resets the count to 0.
  C does not do anything when you re-enter the treasury. since you
  have 0, you cannot press 1. broken"). D30 made them earn only from
  places won elsewhere, so a visit with nothing new won was empty. Kept
  from D30: waiting can never out-earn playing. Changed:
  - Your gold is the treasury's coins: it opens with the gold you carry
    (resource.gold) and buying spends it; leaving keeps whatever is
    left. What you buy still multiplies each place won.
  - It fills while you watch, up to a limit: coins come in each second
    at the treasury's rate, so the count visibly rises, until this
    visit's waiting coins are all in (what the places won since your
    last visit left, and at least a small purse on every visit); then
    it says so and that more comes with the next place won.
  - C always does something: a strike gives a coin while strikes are
    left, and when none are, it says how to earn more (win a place).
  - Every key answers: a key that changes nothing (a buy you cannot
    pay for, a strike with none left) still redraws with a line saying
    why, so the page never takes the treasury for a hung game (the user:
    "also the hang detector kicks in so you are forced to leave the
    treasury"); and the page's hang warning counts only events the game
    never stepped, not ones that left the picture as it was.
  - The war chest is the same game and gets the same.

  As built (`games/castle/Hoard.xtl`, `treasury.toml`,
  `warchest.toml`, `web/static/app.js`): the user's word was that the
  count "did before" rise by itself, so the D30 fill by places won is
  given back its clock. A place won is worth `away` seconds (15, the
  number D30 folded into the rate), so coins come in at the rate a
  place won over 15 a second (1 a second before anything is bought, as
  before D30; a mint makes it 2). The visit's coins are two caps filled
  side by side: the places won since the last visit (15 coins a place,
  more with the ladder, the renown and the relics) at that rate, and a
  purse every visit (`purse`: 30 coins, 40 crowns) at the rate before
  anything is bought, so a mint visibly speeds the first and the
  purse cannot be milked faster by buying. When both are in, the line
  says "All 45 coins of this visit are in: win a place elsewhere to
  fill the coffers again". The outcome sets `resource.gold` to the
  coins however the visit ends (carried out or Esc), and keeps what
  was bought; the experience comes only when carried out. A key that
  changes nothing says why on the bottom line (no strikes left; a
  thing not open yet; a thing too dear, with its cost and your coins).
  The page: `feed` (web/src/main.rs) gives the number of pictures the
  event showed (-1 once the program has ended), and the hang warning
  counts only keys and clicks after which the program showed none;
  every event a mode's loop takes shows its picture, even the same
  one, so neither the treasury nor a 3D walk raises it any more, and a
  program that waits without showing still does. Measured
  (`idle-check.xtl`): sat at and buying, the treasury brings 30 coins
  in all with nothing won and 45 with one place won, then 0 a minute
  by the first minute, the tenth and the twentieth (war chest: 40 and
  60, then 0); visited again and again with nothing won, a visit's
  purse takes 30 seconds, at most 60 coins a minute (80 crowns) with no
  time spent coming and going, below the 93 to 161 gold a minute of a
  won battle; by hand, 10 coins or 15 crowns a place won, as D30.
  Visited after every place won, watched until all is in and every
  coin spent on the ladder as soon as it can be, the treasury brings
  45 coins at the first place, 135 at the fifth, 525 at the tenth and
  945 at the twentieth (10215 in all; D30: 1416), the war chest 60,
  180, 480 and 1020 (10640; D30: 2067): more than before, since your
  whole gold, not only the visit's coins, now buys the ladder, which
  is the multiplier D30 chose; by the twentieth place won it brings
  more a place than a battle wins (281 to 484). Sitting never adds to
  it (that is bounded by the places won), but the ladder's growth may
  want tuning if the late game feels too rich.

- D58. Regression tests that judge, not only record (the user,
  2026-12-01: "we need better regression tests. Maybe a headless
  mode?"). Goldens record what the games do, so a regression that is
  re-blessed passes (the treasury that stopped rising, D30; the
  attacker's tutorial that could not be won, D44): three kinds of
  check are added, all headless (the command line, the same program
  and data), run by the gate:
  - Invariants: assertions that pass or fail and are never blessed,
    in their own files (tests/invariants), each naming the player's
    promise it keeps: Novice cannot be lost; a new player on either
    side can always reach a second level; every level is reachable;
    the idle games' count rises after the first thing is bought;
    every key in every mode is answered; waiting never out-earns
    playing; a tick stays within its budget.
  - Naive players: scripted first-timers that play the campaign
    program (play.xtl) from a new profile, each side and difficulty,
    the obvious way (walk at the gate, send the default creep, build
    the first tower, buy the first thing affordable) and assert
    progress: new levels open, never a dead end.
  - A seeded monkey: random keys and clicks in every mode, the same
    for a seed, asserting no fault, every event answered, the tick
    budget kept.
  An agent whose change breaks an invariant reports it and does not
  change the invariant; an invariant changes only with the user.
  - As built (maintenance step 044): `just invariants`
    (`scripts/invariants.sh`), run by the gate as one job. Every check
    prints `ok: NAME: what was seen` or `FAIL: NAME: why`; the
    programs are X_eTaL, run from `games/castle` with `tests/lib` on
    the path (`tests/lib/Probe.xtl`: the verdict lines, the keys as
    the page gives them, what a player sees, the clock, the obvious
    play), and they play each mode through `lib/Mode`'s loop
    (`md:r_esult`: an event a mode does not take never reaches it).
    `tests/invariants/known-red.txt` names the checks known to fail
    until their fix lands: the gate reports them by name as expected
    failures; a name removed makes its check binding, a listed check
    that passes is said, and a name no check prints fails the gate.
    The parts, each with its time alone on this machine (all run at
    once, about 30 s; beside the gate's other jobs, about 55 s, so the
    gate, about two minutes, takes no longer: its slowest jobs, the
    castle's and Castle Defense's goldens, take longer still):
  - `levels.xtl` (25 s): reach-defend and reach-attack (from a new
    profile, winning every open level, its venue done and the facts
    its scenario's win sets, `won-facts` and `way`, opens every level
    of the side); second-SIDE-novice and -normal (the tutorial played
    the obvious way opens a second level); novice-SIDE-ID for every
    level of both sides (at Novice, the obvious play and a careless
    one, played to their end, are never lost). The obvious play by
    kind: Castle Defense, the key 1 and an archer at the next two
    spots of open ground beside the road, nearest the gate first, then
    the wave sent and twelve seconds watched, five times; a siege,
    space every second; on foot, W held a minute; a talk, the first
    answer; a maze or the dungeon, ahead and right. The careless:
    every wave at once with nothing built; nothing sent or standing
    still; the last answer.
  - `idle.xtl` (3 s): idle-rises-NAME (the count, the caption's first
    number, rises second by second for three seconds after the key 1
    has bought something) and idle-waiting-NAME (sat at twenty minutes,
    buying all it can, ten seconds a tick: in all at most a won
    battle's best, 281, and in the twentieth minute at most a battle's
    minute, 93; D30's measure), for the treasury and the war chest,
    from a profile with the first bridge held.
  - `keys.xtl` (9 s): keys-MODE for every mode where a player meets it
    (twenty: the splash, the front door, both level maps, the realm's
    map, the reward card, a placeholder, a painting's card, the hall,
    both idle games, the troll, Castle Defense, a siege, two walks,
    both mazes, the dungeon, the walk game): every key it takes (its
    legal `key NAME` lines; for one that takes any key, the menu keys
    its help names) given as the page gives it (the key, its code down,
    a tick, its code up), then again from there, must change the
    caption or the picture, or end the mode, against a tick alone.
  - `budget.xtl` (9 s): tick-budget, twelve modes ticked as the loop
    does, a view drawn after each tick; a mode's time is the best of
    three runs of ten ticks; the heaviest (the city, about 21 ms) must
    be at most 50 ms. Beside the gate's other jobs it measured up to
    52 ms, so when over budget it is measured again once the other
    checks are done, and that is the verdict.
  - `monkey.xtl` (20 s): monkey-MODE in nineteen modes, 80 events each
    from `lib/Rng` (seed 2026, a stream a mode): half ticks, the rest
    the mode's keys and clicks anywhere; restarted when the mode ends.
    Each must have no fault (every step and view trapped) and never
    nine keys or clicks in a row that leave the picture as it was (the
    page's "Stuck?"). Each mode's time an event is said, not judged
    (a mean over keys and clicks beside the gate's other jobs is the
    machine's load; the budget is budget.xtl's).
  - The naive players, `tests/bots/` (20 s each, the four at once):
    bot-SIDE-novice and -normal. `naive.xtl` prints a first-timer's
    events: past the splash, a new profile (Naive, a Soldier), Play,
    the side, the difficulty, then twice the first open level taken
    (Enter, and Enter again past a card) and played the obvious way
    whatever it is (the key 1, the next spots of the level the map
    offers, space, W held, a dozen seconds of ticks of 0.25, five
    times; then half a minute). The castle's program plays them
    (`play.xtl`, pictures to a temporary folder, about 110 MB a run,
    removed); `judge.xtl` reads the level map's captions it printed:
    at the last, a level won and one open and not won.
  - Skipped, for speed or because the command line cannot: the monkey
    gives 80 events a mode, not thousands; a key is pressed twice, not
    in every state; Novice is tried with two plays a level, not every
    script; the naive players play two levels, not a campaign; the
    tick budget is the heaviest of twelve modes, not every scenario.
    The naive players do not buy in the treasury: at the command line
    nothing is kept between the profile's home and the map (play.xtl
    keeps the world only in a browser), so a profile back at its home
    has lost its winnings and the treasury is not known; the idle
    games' buying is checked by idle.xtl on the mode instead.
  - Red on their first run, against the main of 2026-12-02: the winter
    camp (novice-attack-camp, second-attack-novice and -normal,
    bot-attack-novice and -normal: walked straight at the gate, shot
    down at Novice, and nothing else open) and the idle games
    (idle-rises-treasury and -warchest; keys-treasury and -warchest,
    a buy that cannot be paid saying nothing), as expected; and, not
    known before: the second maze's chaser catches a Novice
    (novice-defend-ray-maze, novice-attack-ray-maze); keys that change
    nothing and say nothing in the front door, both level maps, the
    hall, Castle Defense, a siege and both mazes; and the monkey in
    the front door (arrows and clicks while a name is typed: eleven in
    a row unanswered). All are in known-red.txt, each with why.

- D59. An unlocked idle game is on the level map too
  (feedback F36: a player won the first bridge, the treasury unlocked
  on the profile's home as D27 has it, but never showed on the map
  they use, so they missed it). The map players use is the side's
  level graph (`Roads.xtl`, D40); the realm's map (`Atlas.xtl`, the
  debug's, venues at castle.toml's rows and columns) already showed a
  known idle game. Each idle game known (`vn:i_dle` names them by
  kind; the treasury once the first bridge is held, the war chest once
  the first is stormed) is a gold coin at the top right of either
  side's map, along the title's line, 260 apart, above the room for
  the mesh: its letter on it (the first of its title's second word, T
  or W, unless the map or its menu bar takes that key), its name to
  the left, and a tooltip as the levels' (D51): its title and what it
  is (castle.toml's about). The caption names it ("The treasury,
  unlocked: press T or click it."), and the help says so. Its letter
  or a click within 30 of its coin sends the campaign there
  (`campaign.go`, its number in castle.toml), as a level taken does.
  It is no node of the mesh: not in the levels' list, shown or
  numbered, never chosen by the arrows, and it opens nothing (the
  levels open as they did). Locked, there is no coin and no word of
  it. Proven by `games/castle/road-check.xtl` (the map before and
  after the first bridge held and stormed, both on either side, the
  letter and a click) and the browser test (a stored profile's map
  shows the coin and its tooltip; a real click plays the treasury).

- D60. The attacker's tutorial is gentle, and difficulty
  reaches the camp's towers (feedback: "the first attack on the map
  (for a new player on novice) is hard to complete. Towers pop up and
  attempting to go around them exits the level and no more map levels
  are playable."; and again: "For a tutorial, it is too hard. Need
  towers to spawn more slowly, shoot more slowly"). The camp (D44) is the attacker's only open level at
  first (D40), and its towers shot a new player walking up the road
  from 5 health to 0 in seconds; the caption said so for one tick and
  the map came back, which read as the level exiting; Novice, which
  says "you cannot lose, and hints are shown", was ignored. Now:
  `towers` may say `off-road`, and the camp does: no site stands on a
  road tile, so the straight walk up the road is never stopped. The
  camp's towers are slow: `rise 3` (three seconds in their dust, the
  caption warning "A tower is rising: it shoots when it is up. Keep
  moving, out of its reach.") and `every 3` (three seconds between
  shots), where D44 had 1 and 0.8. The camp's health is 8: on Normal
  that walk takes one hit and comes to the gate with 7; the way round
  is not shot at all. The difficulty chosen (the world's `session.level`,
  as Castle Defense reads it; none chosen is Normal) picks the
  scenario's `towers-novice`, `towers-easy`, `towers-hard` or
  `towers-impossible` where it says one (`health`, `hurt`, `least`:
  the least health the towers leave you); the camp says Novice 8, 1,
  least 1 (you cannot be shot down), Easy 12, 1, Hard 6, 2 and
  Impossible 4, 2, so standing in the towers' reach is shot down on
  Hard and above (the road walk reaches the gate at every
  difficulty). On Novice the scenario's `hint` is shown with the goal: the
  way round. Shot down, the walk no longer ends at once: it holds,
  still playing (the mode protocol ends the loop on any status but
  playing), where you fell, the caption "Shot down: the attack is
  lost. Enter or click: try again; B or Esc: back to the map."; walking
  and time do nothing then. Enter or a click starts again from the
  entrance (the towers sunk, your health whole, nothing held; the
  clock goes on); B gives up, the status lost and nothing changed;
  Esc is the loop's own leave. D44's way round still wins at every
  difficulty. Proven by `games/walk/camp.xtl` (the straight walk at
  each difficulty, Novice standing a minute in reach left at 1, the
  held picture, trying again, giving up, the way round at each, a
  wrong `towers-hard`), `games/castle/castle.xtl` (the straight walk
  won at Normal, standing in reach lost on Hard after B) and the browser test's camp.

- D61. Callings give advantages that grow with experience; a market
  sells gear and spells (the user, 2026-12-01: "we need different
  player profiles to have advantages, spy can sneak by towers (hard to
  see, hard to hit). Strong players should have more health. Wizards
  should be able to cast a smoke screen, etc. Idle game variations
  might give strength, agility, speed, spells, stealth. Or we could
  have a marketplace to exchange coins for armor, shields, spells of
  (strength, healing, agility, stealth, etc.)"; and "we also need xp,
  for the different character types. strong characters grow stronger,
  stealth characters get stealthier, etc. as they complete more
  accomplishments"):
  - Each calling's advantage is data (front.toml or a callings file),
    read by the modes through the world (the profile's calling), never
    a side channel: Soldier, more health; Spy, stealth (towers see
    you from closer and miss more); Witch/Warlock, a smoke screen (a
    key: towers blind for a few seconds, then a recharge); Thief, a
    faster run; Merchant, things cost less; Engineer, stronger towers
    built; Herald, bigger rewards. The calling screen's promises are
    made true.
  - An advantage grows with the profile's level (experience from
    places won and deeds, both sides), by a step a level to a cap,
    and the profile's home says what it is now ("Level 4 Spy: towers
    see you at 3 tiles, not 4").
  - The market (with the city's merchant, step 024): coins buy armor,
    shields, and potions or scrolls (strength: more health; healing;
    agility: speed; stealth; smoke), kept in the world as gear (D37)
    and spent on foot and in sieges. The idle games earn coins; the
    market spends them.
  - Balance: an advantage helps and never wins a level by itself;
    every level stays winnable at level 1 for every calling and is not
    trivial at the cap (D58's invariants check both).
- D62. Two kingdoms at war (the user, 2026-12-02: "two castles, two
  kingdoms at war; your character can defend your castle or attack the
  other castle. They need to look different. have different
  kings/names/colors/banners. Good vs. Evil. Blue-blood the Pure vs
  Crimson the Cruel."; and "this will lead into PvP or PvAI modes where
  there are two players, and a scoreboard"):
  - Two kingdoms as data (a kingdoms file), each a king, a name,
    colors, a banner, a castle (pieces made through the blender
    extension, D5, D13) and lands; the answer to "Good or evil?" sets
    your king's name, your kingdom's colors and your castle's shape and
    place (the user: "determines your kings name, kingdom colors,
    castle shape and location"):
    - Blue-blood the Pure, king of the Lowlands (good): flag colors blue and yellow; the
      castle is the existing one, on the flat.
    - Crimson the Cruel, king of the Craggy Coast (evil): flag colors red and black; a fortress
      on a mountain top with cliff walls above a mountain village, on
      the coast, reached by a bridge at high tide and on foot across
      the sands at low tide.
    - The kingdoms and their stories (the user: "kingdom of the
    lowlands (blue); kingdom of the craggy coast (red); blue is
    inland, natives, many tribes (diversity); red is replenished by sea
    (think viking warriors from a distant land, invaders with a
    foothold); develop a backstory for each side. Give motivational
    talks to the player 'why we fight'"):
    - The Kingdom of the Lowlands (Blue-blood the Pure): the people who
      were always here. Many tribes of the rivers, marshes, meadows and
      forests, each with its own tongue, craft and totem, who swore one
      oath at the river ford and raised the castle on the flat as their
      common hall; the king is chosen by the tribes and keeps the oath.
      Strength: many hands, the land itself, and each tribe's gift.
      They fight for peace, stability and fairness (the user): the
      oath that every tribe is heard and none is ruled by force, the
      fields, the ford and the graves of their ancestors.
    - The Kingdom of the Craggy Coast (Crimson the Cruel): sea raiders
      from a cold, distant land, who seized a mountain on the coast,
      took its village and built cliff walls above the tide. Every
      season the longships bring fresh warriors, so their losses are
      replaced from the sea; their king rules by strength and by the
      spoils he shares. They fight for conquest, expansion and
      absolute control (the user): the king's word is law, every place
      taken a step toward ruling all, a cold home behind them and no
      way back but victory.
    - "Why we fight": each kingdom's king or a captain speaks to the
      player, as data: before a first siege, at milestones (a first
      place won, a place lost, a hard level, the eve of the castle), in
      the kingdom's own voice (the Lowlands: peace, stability,
      fairness, the tribes together; the Coast: conquest, expansion,
      absolute control, the strong rule). Shown in the picture, never a dialog; a key goes on.
    - The rules can carry the stories later: the Lowlands drawing on
      many tribes (varied units), the Coast reinforced by sea (waves
      that come with the tide).
  - The tide is the rules' (time only as ticks, D6): a fixed cycle;
      the bridge is narrow and guarded, the sands wide and open, so an
      attacker chooses a way and a time, and the defender's creeps'
      paths change with it.
  - The first screen is a few game slots (three), empty at first (the
    user: "start a new game (and then as good or evil), resume a game,
    free a slot. Only need a few slots."): an empty slot starts a new
    game; a used one shows its kingdom, banner, calling, level and
    places held, and resumes or is freed (freeing asks again in the
    picture, never a dialog). The profiles of today become slots, so
    no save is lost.
  - "Good or evil?" is one of a new player's first questions (the
    user: "early question when playing: good or evil?"), before the
    calling: good serves Blue-blood the Pure, evil Crimson the Cruel;
    both playable, and the world keeps the answer; defending is holding your
    own castle and lands, attacking is besieging the other kingdom's.
  - The two level graphs (D40) become the two kingdoms' lands: the
    defend graph your kingdom's places, the attack graph the enemy's;
    a place shows its holder's banner, and a place stormed takes yours.
  - Kings, the troll and the NPCs (D31) speak for a side; the hall of
    deeds names the kingdom served.
  - Toward PvP and PvAI: the war is one state, the places each kingdom
    holds, in the world (rule 6). A match sets two players, or a player
    and the AI, on opposite kingdoms over the same places; the AI plays
    the other side's moves through the same rules (the attacker's
    sends, the defender's builds), deterministic from a seed (D6); a
    scoreboard keeps places held, sieges won and lost and deeds by
    kingdom. Two players at one keyboard first; over the network later
    (an ask of X_eTaL-extensions when it comes).
  - Order (Saga: two kingdoms): kingdoms as data and the choice; the
    stories and the talks (step 054, taken after 048); the two
    castles' looks and banners; the maps as lands with holders; the
    war state and the scoreboard; PvAI; PvP at one keyboard (PvAI
    first, the user: "PvAI at first").

- D63. The market, built (D61's market part; the user: "Or
  we could have a marketplace to exchange coins for armor, shields,
  spells of (strength, healing, agility, stealth, etc.)"). A mode of
  its own (`games/castle/Market.xtl`, the mode `market`), a shop
  screen like the treasury's (D57), its goods data
  (`games/castle/market.toml`): a name, the world's name it is kept
  under, a price, the most carried, and a line saying where it is
  spent, every list checked (a message naming the file and the field).
  - The goods (D98 later made armor 55 and strength 50): armor 50
    gold (`gear.armor`, D37's: in the next siege
    as the attacker every hit on every creep does 1 less a piece; worn
    out by it), a shield 40 (`gear.shield`), a potion of strength 35
    (`gear.strength`), a health kit 30 (`gear.healthkit`, D37's: the
    attack's key H makes every creep on the road whole), a potion of
    agility 35 (`gear.agility`), a scroll of stealth 45
    (`gear.stealth`) and a scroll of smoke 40 (`gear.smoke`); at most
    three of each carried (the dungeon's count too), so gear helps and
    never wins a level by itself. Healing is the health kit: the
    attack already spends it. Revives stay the dungeon's alone.
  - The prices against a battle (`market-check.xtl`, with
    `idle-check.xtl`'s measure: a won battle brings at most 281 to
    484 gold): each good costs between a twentieth and a fifth of the
    least (11 to 18 in a hundred of it), so a won battle buys a few;
    every good carried at most costs 825, more than two battles, so
    the market is not filled by one. The gold is the world's
    (`resource.gold`, D57: what battles leave and the idle games'
    coins), so the defender pays for gear with the gold the next level
    would have started with. The attacker's siege starts with the
    level's purse or the world's gold, whichever is more (D48), so gold
    spent below it costs the attacker nothing there; left as it is,
    since the purse is what makes the first sieges winnable.
  - Spent: armor and health kits in the attack (`Attacking.xtl`,
    proven again from a market's outcome); the goods for on foot
    (`gear.shield`, `gear.strength`, `gear.agility`, `gear.stealth`,
    `gear.smoke`) are set in the world here and are the walk's to
    spend (the callings' step, D61): a shield takes the next hit that
    would hurt you and is gone; a potion of strength, drunk as a walk
    starts, gives more health for that walk; a potion of agility a
    faster run for that walk; a scroll of stealth, read as a walk
    starts, makes towers see you from closer and miss more for that
    walk; a scroll of smoke is one smoke screen (a key), the towers
    blind for a few seconds. Each is one used and the count set to
    what is left in the walk's outcome, as the attack does with kits.
  - Reached: known from the start (`castle.toml`'s venue `market`,
    from ""), a coin with M at the top right of either side's level
    map after the idle games known (D59's coin, in a group of class
    `market`; the coins are now 220 apart, not 260, so three fit
    beside the title). From the profile's home it is not yet: the home
    is `Front.xtl`, the callings' file in this round; a line "Market"
    there going to venue 25 is left for a step that may change it.
  - Every key answers (D57): a buy too dear says the price and the
    gold you have; one past the most says so; any other key or a click
    off the goods says which keys buy. However it ends (space or B,
    or Esc) the gold left and the goods are the world's; it is never
    won, so a visit is no place won (the treasury counts places won).
- D64. Finds give free towers and free creeps (feedback F34,
  a player's emails: "items to collect in the dungeon that can be
  used for free towers or creepers"; "a way to get free troops").
  - Where and how often: the gate maze's deck (D36) gains two cards,
    `tower` and `creep` (`maze.toml`), dealt by the seed to the dead
    ends with the rest; an 8 by 8 maze has dead ends for all nine
    cards, so every maze holds one of each (30 of 30 mazes measured).
    The dungeon (D37) gains two kinds of gear, T and C
    (`dungeon.toml`): one map in three holds a T, one a C, one both,
    the map and the places drawn by the seed (21 and 18 of 30
    dungeons measured). Taken, each says what it is for ("A
    tower-wright's token: a free tower in your next defense.").
  - Carried: the maze's and the dungeon's outcome add them to the
    world, `gear.free-tower` and `gear.free-creep` (the maze's gear
    names are now added as its resources are; its facts are still
    set). Won only: lost or left in the dungeon, they are lost.
  - Spent: Castle Defense (`Defending.xtl`) brings the world's free
    towers; while any is left a build costs no gold. The attack
    (`Attacking.xtl`) brings the free creeps; while any is left a
    creep sent costs no gold, its buttons read "free, N left", and the
    siege is not lost for want of gold. The first are spent before any
    gold. The line under the picture says how many are left, "Built
    free" or "Sent free" when one is used, and "none left" after the
    last. Played to its end, won or lost, the world keeps those not
    used (set, as D37's kits); left before the end, nothing changes.
    Proven by `games/castle/finds-check.xtl` (found, carried, spent
    once) and `games/defense/free.xtl` (spent, none left, a build
    refused spends none, none carried reads as before).
  - The cheap creep was not added (measured again against the summer
    siege on copies of `attack-1.toml`, the runner's place taken by a
    1-gold creep of 4 to 10 hit points at 0.7 to 1.2 tiles a second,
    sent every second from a new profile's purse): alone it never got
    one through (60 sent, all fell); sent with a brute each second it
    turned the brute's win (20 sent, 6 gold left) into a loss with 2
    to 4 through, since it fills the cart's 60 places; with shield
    bearers it won as they win alone, slower, with no gold saved. Easy
    to kill, as asked, but a trap for a new player. Free creeps are
    the free troops asked for.
  - Not yet: the profile's home names the dungeon's gear but not the
    tokens (`Front.xtl`, another step's file in this round).

- D65. Each calling's advantage is data (D61's first
  part; the user, 2026-12-01: "spy can sneak by towers (hard to see,
  hard to hit). Strong players should have more health. Wizards should
  be able to cast a smoke screen, etc."). The advantages are a file of
  their own, `world/callings.toml` (not front.toml: the modes of three
  games read it, and a game never reaches into another), a table an
  advantage: its calling (by name, in front.toml's order, so the
  world's `character.calling` is a number into both) and its amount.
  A scenario names the file (`callings = ["../../world/callings.toml"]`,
  as it names its zones) and its mode asks `lib/Calling` for the
  advantages it has a use for with its world: the world alone carries
  the calling (rule 6); another calling's advantage, no calling, or a
  scenario that names no file is 0; a wrong file is a message naming
  the file and the field. At level 1: Soldier 2 more health on foot;
  Spy, towers see you 0.5 tiles closer than their reach (3.5, not 4,
  in the camp) and 20% of their shots miss (a draw a shot, the towers'
  seed, stream 2, so the same events miss the same; the caption says
  "Missed!"); Witch/Warlock, X on foot casts a smoke screen: for 3
  seconds the towers neither rise nor shoot, a cloud of smoke stands
  about you, and the caption counts it down, then the 20 seconds until
  it is ready again (X does nothing until then, and nothing for another
  calling); Thief, a run (Shift) a fifth faster (6 tiles a second, not
  5); Merchant, the towers of Castle Defense and the creeps of the
  attack cost a tenth less (a creep a whole number of gold, at least
  1; effects.toml's Merchant cost of 0.9 is now 1.0, so the discount
  is not taken twice); Engineer, the towers built hit a tenth harder
  (effects.toml keeps them a fifth cheaper); Herald, a fifth more
  experience from a place won (the campaign's `play.xtl` applies it to
  a won place's rewards, through castle.toml's callings). The scenarios
  that name it: every walk on foot of the campaign (the camp, the
  battlefield, the crossing, the city, the fields), every level of
  Castle Defense and both attacks. The calling screen's promises were
  rewritten to what is true ("maze maps start revealed", "the treasury
  earns more", "storms help you" were promised and never built):
  Soldier "more health on foot; towers hit harder; troops are
  tougher", Merchant "towers and creeps cost less; a richer start",
  Spy "towers see you later and miss more; foes come weaker", Thief "a
  faster run on foot; a richer start", Witch/Warlock "a smoke screen
  on foot (X) blinds towers; towers hit harder", Engineer "towers cost
  less to build and hit harder", Herald "more experience from places
  won; allies come sooner" (effects.toml's rows make the Castle Defense
  halves true, as before). Balance (D61): proven by
  `games/walk/callings.xtl` (every calling wins the camp at level 1,
  up the road and the way round; standing in reach on Hard is shot
  down whatever the calling, a Witch or Warlock casting the smoke
  whenever it is ready), `games/defense/callings.xtl` (Defend the
  Bridge in summer and Storm the Bridge in summer won by every calling
  at level 1 by the same scripts; nothing built loses for every
  calling) and `lib/callings-check.xtl` (the file, its order against
  front.toml's, the Herald's reward, the messages). The page's store
  holds the file under each path a scenario names it by
  (`web/build.rs`).
  Then each grows with the profile's level (D61's second part; the
  user, 2026-12-01: "strong characters grow stronger, stealth
  characters get stealthier, etc. as they complete more
  accomplishments"). The level is the front door's: 1, and one more
  for every 100 experience (`resource.xp`, from places won and deeds,
  both sides); `lib/Calling` now gives it (`cl:l_evel`) and the front
  door uses it. An advantage's amount was replaced by three numbers,
  `base` (at level 1, the amounts above), `step` (what each level
  after adds; less than 0 for the recharge, which shrinks) and `cap`
  (never past it): its amount is base plus a step a level, at most the
  cap (at least, for a step below 0). A cap on the wrong side of base
  is a message naming the file and the field. Every advantage comes to
  its cap at level 5 (400 experience, about ten places won), so a
  calling's edge is felt to grow early and then holds: Soldier 2 to 6
  more health (a step of 1); Spy 0.5 to 1.5 tiles closer (0.25) and
  20% to 40% missed (5%); Witch/Warlock 3 to 5 s of smoke (0.5) and a
  recharge of 20 down to 12 s (-2); Thief 20% to 40% faster (5%);
  Merchant 10% to 20% less (2.5%); Engineer 10% to 30% harder (5%);
  Herald 20% to 40% more experience (5%). The profile's home says
  what it is now, under its heading ("Level 4 Spy: towers see you 1.25
  tiles closer, and miss 35% of shots.", the title chosen for a Witch
  or Warlock, "(at its most)" once every one is at its cap; from the
  callings file castle.toml names, through `cl:s_ays`), with the
  experience, gold and gear on a smaller line below it. The level
  read is the world's, so an advantage changes only between places,
  never during one. Balance at the cap: `games/walk/callings.xtl`
  (the camp still won up the road by every calling at level 9, the
  towers still shooting all but the Spy, whose reach of 2.5 tiles a
  walk passes before a tower has risen; standing in reach on Hard
  still shot down by every calling, the Soldier's 12 health and the
  Witch's smoke whenever ready included), `games/defense/callings.xtl`
  (the costs and damage at the cap; nothing built still loses for the
  Merchant and the Engineer), `lib/callings-check.xtl` (each
  advantage at levels 1 to 9, what the home says at levels 1, 4 and 9
  for every calling, a Herald of level 5 bringing 21 of 15) and
  `games/castle/front-check.xtl` (the home of a level 3 Soldier, a
  level 4 Spy and a level 9 Warlock).
- D66. Game slots and the kingdoms as data (D62's first step,
  as built):
  - The kingdoms are `games/castle/kingdoms.toml` (Kingdoms.xtl): two,
    one good and one evil, each a name and a short name, a king, two
    colors (#rrggbb: the banner's field, then its device), a device
    (band: two wavy lines, the river at the ford; chevron: a peak, the
    crag and the prow; cross), a castle (Fordhall, the castle there
    is now, on the flat; Skerryhold, on the crag), lands, a story (at
    most six lines of 64 characters) and what it fights for. Anything
    wrong is a message naming the file and the field.
  - The world keeps the kingdom served as `character.kingdom` (its
    number in the file), so starting over keeps it with the character.
    A game from before the kingdoms serves the Lowlands: the castle it
    has defended is theirs. The level maps are titled by the castles
    ("Defend Fordhall", "Attack Skerryhold" for the Lowlands; the other
    way round for the Coast); the home says "For Blue-blood the Pure
    and the Lowlands"; the side's choice names both castles.
  - The first screen is the slots: five (three until the user asked for five), or as many as the save holds
    games if more (a save from before the slots with four profiles
    shows four, none lost). A game is a profile of the save, as
    before; it keeps its slot as `front.slot` (kept on starting over),
    and a game without one takes the first free slot in the save's
    order. An empty slot begins a new game: good or evil (the story
    told under the choice and in the caption), then the name, the
    calling and the look; Done keeps the game at once (`front.go` 6)
    and goes to its home. Free a slot (shown when a slot is used) lists
    the games, then asks again in the picture, No chosen; Yes is
    `front.go` 7, and the castle's program forgets that game's world
    and writes the save. Proven by `slots-check.xtl` with two old saves
    (`fixtures/old-save.txt`, four profiles; `fixtures/old-world.txt`,
    a world from before the profiles).
  - At the command line, where nothing is kept, a new game's home is
    opened on a save holding that game alone, so its character is not
    lost on the way home.
- D67. A key that changes nothing says why, and says it again
  (D57's rule, made binding for more modes by D58's keys check;
  maintenance step 055). The check presses each key twice and wants
  what is seen to differ from a tick alone both times; the second press
  of a key that changed nothing used to leave the same why line, so it
  counted as unanswered. That check is right (nothing changed), so the
  game answers: `lib/Why.xtl` keeps, beside what a mode last said it
  did not do, how many times in a row (`wy:t_ries`), and the line
  counts the tries from the second on ("... (tried 2 times)",
  `wy:l_ine`). Chosen over a line that blinks or alternates: it reads
  as the game hearing you, and a tick never resets it (only a key that
  does something, or another why, does). Where:
  - The level maps (`Roads.xtl`): an arrow with no level that way
    ("No level lies left of Summer bridge: the arrows follow the
    paths."), Enter or space on a locked level ("Cannot go there:
    locked, win a level joined to it first."), any other key that does
    nothing ("That key does nothing here: arrows move, Enter goes, B
    goes back."), at the picture's foot in place of the keys, and at
    the caption's end.
  - The hall of deeds (`Ledger.xtl`): a way to scroll that moves
    nothing (Up, Page Up, Home, a wheel notch up at the top; Down, Page
    Down, End, a notch down at the end; any when the list fits) says
    "Already at the top of the list ..." or "at the end", or "The whole
    list is in view", on the foot line.
  - The treasury and the war chest (`Hoard.xtl`): the same why (too
    dear, not open, no strike left) counts its tries; a tick between
    keeps the count.
  - Castle Defense and a siege (`games/defense`, kept to a few lines
    beside other work there): the tower or creep chosen already, chosen
    again, says so ("The archer tower is chosen already: click open
    ground to build it."; "The runner is chosen already: space or a
    click on it sends one."), the tries kept in the said number (100
    and up). Found on the way: the page gives a key's code as
    `choose 2 CODE` and `choose 3 CODE`, which Castle Defense took as
    a build at row 2 or 3, column CODE, off the map, so every key there
    ended saying "Towers stand on open ground."; a `choose` past the
    map's columns now changes nothing.
  Golden: `games/castle/why-check.xtl`. Out of `known-red.txt`:
  keys-roads-defend, keys-roads-attack, keys-hall, keys-treasury,
  keys-warchest, keys-defense, keys-siege. Still red, in other hands:
  the front door, the mazes, on foot and the camp.

- D68. The talk machinery is shared, and a walk can be cast
  (D31's first part; maintenance step 021). `Talk.xtl` and
  `Strategy.xtl` moved from `games/castle` to `lib/` unchanged (their
  type goldens moved with them, equal; the troll's `talk-check.xtl`
  and every castle golden unchanged), as D24 said they would once a
  second game opens a talk. `lib/Cast.xtl` is that second opener:
  - Data, in the walk's own scenario: `characters` (ids),
    `character-fields = ["cell", "talk", "model"]` and a table
    `character.ID` each: `cell` a row and a column of the zone's map,
    `talk` the character's talk file (from the scenario's folder),
    `model` the piece it is drawn as. Checked when read (`cs:r_ead`,
    `cs:p_roblem`): a cell that is not two whole numbers or is off the
    map, a talk file missing or wrong (its own message quoted), the
    fields not the three, a model not one word: a message naming the
    file and `character.ID.FIELD`. A character's temper (helper,
    prankster, trader, obstacle) is its talk's lines and strategy, so
    a new one is a talk file and a line in a walk's cast, no code.
  - A walk is cast by handing its functions over, as `lib/Mode`'s loop
    is handed a mode's: `cs:n_ew`, `cs:s_tep` (with the walk's
    `p_lace`, where its walker stands), `cs:l_egal`, `cs:s_tatus`,
    `cs:v_iew`, `cs:o_utcome` wrap the walk's own, so the cast walk is
    itself a mode. A walker that comes onto a character's cell from
    another opens its talk (in the world as it then stands, the seed
    and the count of talks as its seed); while it is open the talk
    takes the events (ticks are not the talk's, so the walk is
    paused) and is shown; when it ends (its end seen, a key) the walk
    goes on from where it was, the walker on that cell, and walking
    off and back opens it again. What the talks changed (gold paid or
    given, facts, the way, the experience a talk won brings) is kept
    in the state and reaches the world only through the cast walk's
    outcome, under the walk's own changes (rule 6); a talk still open
    when the walk is left keeps what it changed so far, as a talk does.
    The walk's view has each character as a piece on its cell.
  - Proven by `games/castle/meet-check.xtl` on
    `fixtures/bridge-grubb.toml` (the walk to the gate with Grubb on
    its road, his `troll.toml`): walked into, talked to (his toll
    paid), walked on to the gate, the outcome carrying the gold paid,
    the way open, his experience and the walk's own; and four wrong
    casts. Not yet: no real walk is cast (the mazes, the camps and the
    city are later steps, in other hands), so there is no browser
    check yet; a large tick can carry a walker over a cell (the page's
    ticks are a twentieth of a second, a tile is crossed in more).

- D69. Why we fight: the talks as data (D62's second step, as
  built):
  - The king of the kingdom served, or one of its captains (Marra of
    the Heron for the Lowlands, Hrafn of the longships for the Coast),
    speaks at six moments: a new game begins; before the first siege
    (the first venue of the kind defense or attack); the first place
    won; a place lost (the first); before the first level of the tier
    hard; and the eve of the castle (before a venue `talks.toml`
    names, now the gate maze). Each is said once a game, marked in the
    world as `rally.MOMENT` (forgotten on starting over, so a game
    started over hears the war's talks again, but not the new game's).
    Before a venue the eve comes first, then hard, then siege: one
    talk at a time.
  - The talks are `games/castle/talks.toml`, read by `Rally.xtl` (the
    mode `rally`): a talk is a kingdom, a moment, a side (defend,
    attack, or any; the side played comes first), who speaks and what
    is said (at most six lines of 64 characters, `{name}` the player's
    name, counted as twelve). Every kingdom must have a talk for every
    moment on either side; anything wrong is a message naming the file
    and the field. `rally-check.xtl` says every talk, both kingdoms,
    both sides, and when each is due.
  - The card is the keep's painting darkened, the kingdom's banner
    large at the left, who speaks and the lines beside it; any key or a
    click goes on. Never a dialog. The profile named debug hears none,
    so the debug tools go straight to the map.
  - The voices: the Lowlands speak of the oath at the river ford, the
    tribes heard as equals, the harvest and peace; the Coast of the
    longships, the cold land behind, the spoils for the strong and the
    king's word as law. Evil is proud and ruthless, never comic.

- D70. The two kingdoms' castles look different (D62's
  "the two castles' looks and banners"). Each is a map file of its own,
  `world/castle-lowlands.toml` and `world/castle-coast.toml`: a map as
  any (lib/World), and the hour it is shown at, its ground's two
  textures, the models of its walls and gate, its water's flow and
  color, and the pieces that stand in it (a model, x z, a heading), all
  read and checked by `lib/Castles.xtl` (a wrong field is "bad-castle",
  naming the file and the field). A siege or a title shows one by the
  kingdom's name: `world cl:p_icture kingdom` (the flat picture, its
  scene inside), `world cl:s_cene kingdom`, `cl:v_iew` (a view, for a
  mode to give as its own), `cl:b_anner kingdom` (the banner's model),
  `cl:kingdoms` ("lowlands" "coast"). Golden:
  `lib/expected/two-castles.out` (both castles' text, flat pictures and
  scenes, and a bad file of each kind).
  - The Lowlands (Blue-blood the Pure): the castle on the flat, its
    look as it was (gray stone, the keep, watch towers, the village's
    houses), a ring of wall on the plain, the river and the bridge
    before it, at 14.5 under a clear sky. Its flags are blue and
    yellow: the keep's and the watch towers' flags (red before) are
    blue with a yellow band, and its banner (`banner-lowlands`) is a
    blue flag with a yellow sun and fringe on a wooden pole with a
    gold knob. The camp's red banner is the besiegers' and is as it
    was.
  - The Craggy Coast (Crimson the Cruel): a fortress of black stone
    (`fortress`: a battered plinth, a great block, a taller tower,
    turrets under steep black cones, windows lit from within, the
    banner over it) on a mountain's top, its walls of black stone on
    the cliffs (`wall-coast`, `gate-coast`: tall merlons, a portcullis,
    Crimson's shield), round crag towers at their corners
    (`crag-tower`); a village of longhouses (`longhouse`: tarred
    timber, turf roofs, crossed gable boards) on the slope below; the
    sea to the south and east with longships (`longship`: a striped
    red and black sail, shields along its sides); the bridge to the
    mainland and the sands beside it; at 16.5, a low red sun. Its
    banner (`banner-coast`) hangs from a black crossbar on an iron
    pole: red, a black band and a black diamond, two tails. The ground
    is under stone and sand where the Lowlands' is under grass and
    dirt.
  - Sand is a tile kind (`,`, `w:kinds`' ninth, "sand"): low ground the
    sea covers at high tide; no road runs over it yet. Both ways to the
    coast's fortress are in its map, the bridge (a road) and the sands
    beside it; the tide's rules (D62) are a later step.
  - In the flat picture (lib/View) a castle's buildings, ships and
    banners are drawn as shapes where they stand, not as figures: a
    keep, a tower under a cone, a house under a gable, a ship under a
    striped sail, a banner on its pole in its two colors. The banners
    wave in the scene (their clip `idle`, the cloth swaying).
  - Pieces made through the blender extension (`assets/Castle.xtl`,
    D5, D13): `banner-lowlands`, `banner-coast`, `fortress`,
    `crag-tower`, `wall-coast`, `gate-coast`, `longhouse`, `longship`,
    18 to 182 KB each; the Coast's textures are black stone, tarred
    timber and turf. The larger pieces' previews are drawn whole at a
    scale of their own.
  - To hook (the kingdoms' step): a siege or title shows
    `cl:v_iew cl:r_ead world cl:f_ile kingdom`, kingdom the besieged
    one's name, and a place a kingdom holds may fly `cl:b_anner
    kingdom`.

- D71. A new game can be undone before it is played (the user: "When
  a new player chooses a character by mistake, there is no easy way to
  cancel out and choose a different character. This would be before
  playing with that character (after that, you need to go to the game
  slot and start over)"). On good or evil, the calling and the look, B
  steps back as Backspace does (on the name screen B is a letter); from
  good or evil, back to the slots, the game not kept. Until a level of
  the game is played, its home has Change character (the last line):
  good or evil (the kingdom chosen), the calling and the look again,
  the name kept; B steps back, and from good or evil goes home with
  nothing changed; Done keeps the choices (front.go 6). Choosing Play
  marks the game played (front.played 1); a game from before the mark
  counts as played once it has places won or experience. Changing is
  told from a new game by the game being in the save already.
  front-check proves each step, slots-check the mark.
- D72. The level graphs are the kingdoms' lands (D62's
  "the two level graphs become the two kingdoms' lands", as built):
  - Whose: the defend side's mesh (D40) is the lands of the kingdom
    the world serves (`character.kingdom`, D66), the attack side's the
    other kingdom's; so a Lowlands player defends the Lowlands' places
    and attacks the Craggy Coast's, and a Crimson player the other way
    round (the titles already said "Defend Skerryhold", "Attack
    Fordhall").
  - The holder: a place belongs to the kingdom whose lands it is until
    you win it, and to the kingdom you serve once you have: a place
    you hold keeps your banner, a place you storm takes it. There is
    no losing a place back yet (the war state of D62's later step).
  - Shown: each place named flies its holder's banner in its circle
    (Kingdoms.xtl's `kg:b_anner`, the kingdom's colors and device, the
    pointer passing through to the circle's tooltip); a dim ring
    flies none. The tooltip ends "held by the Lowlands"; the caption
    says after the title who holds the places shown ("Every place shown
    is held by the Lowlands.", or "Places held: 2 by the Craggy Coast,
    3 by the Lowlands.").
  - Labels by lands (data): a label may be two, a | between, the
    Lowlands' lands first (`label = "Hill fort|Cliff fort"`: the hill
    fort is the Cliff fort on the coast); more than two, or one blank,
    is a message naming the file and the field.
  - The hall of deeds is titled by the kingdom served ("The hall of
    deeds of the Craggy Coast."), its title only (castle.toml names
    the kingdoms' file for it).
  - Kings, the troll and the NPCs speaking for a side are left to the
    stories and talks (step 054) and the NPC library, whose files are
    theirs.
  Proven by `games/castle/road-check.xtl` (the banners counted by
  kingdom, the captions, tooltips and labels of both kingdoms' players
  on both sides, the bad labels) and `castle.xtl` (the hall's title).

- D73. The war as one state, and the scoreboard (D62's "the war is
  one state, the places each kingdom holds, in the world (rule 6)
  ... a scoreboard keeps places held, sieges won and lost and deeds by
  kingdom"; maintenance step 051, as built):
  - The state (`games/castle/War.xtl`): `war.held.K.ID` is the kingdom
    holding the place ID of the K-th kingdom's lands, and
    `war.won.K`, `war.lost.K` count the sieges the K-th kingdom has won
    and lost. A place with no `war.held` is the kingdom's whose lands
    it is, or, in a game from before the war state, the kingdom served
    once its venue is done: old saves need no migration.
  - Each kingdom's lands are a side's levels in `levels.toml` (D72):
    the kingdom served has the defend list, the other the attack list,
    so each place is a level of one map (a venue on both maps, such as
    the troll, is two places, one in each kingdom's lands).
    `castle.toml` names `levels.toml` for it.
  - Recorded by the castle's program after every game (`play.xtl`'s
    `u:a_fter`, `wa:r_ecord`): won on a side's map (the world's
    `session.side`), the place is taken by the kingdom served if it is
    a place of that map; a siege (a venue of the kind defense or
    attack) won or lost counts for both kingdoms, won by one and lost
    by the other. A game left (Esc) counts for nothing. No place is
    lost back yet: losing a defense counts a siege lost, and the place
    keeps your banner (the AI's moves will take places back, PvAI).
  - The level maps (`Roads.xtl`) fly the banners `war.held` says, the
    rule for old saves the same as D72's.
  - The score: for each kingdom, the places of both kingdoms' lands it
    holds, its sieges won and lost, and its deeds. Deeds are a
    profile's; the kingdom served has them and the other none, until
    the other kingdom is played (PvAI, PvP).
  - The scoreboard (`games/castle/Scoreboard.xtl`, the mode
    `scoreboard`, the venue `scoreboard`): the third line of a game's
    home ("Scoreboard: the war, kingdom against kingdom", `front.go`
    9), right under the hall of deeds; the lines after it move down
    one. A page like the hall's: each kingdom's banner, name and king
    and its four numbers in columns, the kingdom served framed and
    named "your kingdom"; B or the space bar goes back. It changes
    nothing.
  - Starting over forgets the war, as everything else a game has won
    (`war.` is not among the names that outlast it).
  Proven by `games/castle/war-check.xtl` (both kingdoms' lands, every
  way a game ends, an old save, a Coast player, the map's banners from
  the war alone, starting over, and the scoreboard's caption, banners
  and B), `front-check.xtl` (the home's line and `front.go` 9) and the
  castle's `play.in` (the scoreboard visited from home); the keys check
  and the monkey cover the mode.

- D74. A match against the AI (D62's PvAI, "the AI plays the other
  side's moves through the same rules (the attacker's sends, the
  defender's builds), deterministic from a seed"; maintenance step 052,
  as the user chose, 2026-12-07: the AI plans, then war turns):
  - The AI writes its plan as a siege begins
    (`games/defense/Opponent.xtl`), with the written side's means, and
    the siege is then played by the same rules as ever. Its towers,
    when you attack: the written defender's towers (the same kinds, so
    the same gold) in an order the seed shuffles, at the written
    seconds, each on the open ground reaching the most of the road
    (every open tile against every road tile, one table), one of the
    best three the seed chooses. Its waves, when you defend: as many
    as written, each worth what the written wave is (its enemies'
    bounties), of one kind the seed chooses, as many as that buys, at
    least one. It does not yet react to your gear or calling, nor
    change its plan as the siege goes.
  - A match is the world's `match.turn`, the other kingdom's turns so
    far (0: none). The scoreboard's M asks for one (its outcome's
    `match.go`; it changed nothing before): the castle's program counts
    the turn, and the AI besieges a place you hold (`wa:t_arget`): a
    siege (a defense venue) of your lands, the turn's choice among
    those you hold and have won; none won, the first you hold. You
    defend it against its waves, on the defender's side whatever side
    you chose (kept); then home.
  - From the first turn on, every siege is against the AI's plan
    (`wa:a_rmed`: the world the mode starts from has `match.ai`, the
    seed, 1000 times the turn and the place; never kept). Before a
    match, the written sides, as ever.
  - In a match, a siege of your own lands lost is the place lost: the
    other kingdom holds it (`war.held`), its banner on your map; won
    again, it is yours. Out of a match a lost defense still loses no
    place (D73). Starting over forgets the match with the war.
  Proven by `games/castle/match-check.xtl` (the targets over turns, a
  taken place passed over, the seed, the written and the AI's waves
  and towers, the scoreboard's M, a match lost with no tower built and
  the place taken, a match won with the defense golden's builds and
  the place retaken) and the castle's `play.in` (a match from the
  scoreboard).
- D75. A goal a wave in the attack, and a bonus (feedback F46, the
  user's choice of 2026-12-07; amends D48). Before, the attack's wave
  was a timer only and the siege was won as soon as `win = ["through
  N"]` creeps were through, whatever the wave: the summer could be won
  in the second. Now a level says `goals = ["1 2 3 4 5"]`, one a wave,
  the creeps through by its end counted from the start (as many as
  `loot`'s waves, whole, none less than the one before, the last at
  least 1), and `bonus = ["gold 10", "more 2"]`; both are checked (a
  message naming the file and the field) and `win` is gone from the
  attack's levels. As a wave ends, its goal is judged: met, it pays
  the bonus, and `more` for each creep through beyond the goal not
  paid for already (a creep earns it once, not again in every later
  wave: counted again, a summer siege played well ended with 608 gold
  from 200); missed, the caption says so, a warning, and the siege
  goes on. The siege is won when the last wave has come and its goal
  is met; with that many through before, it waits for the last wave
  and cannot be lost meanwhile (lost stays: the purse spent, none on
  the road, too few through). The caption and a label on the board's
  near edge say the wave, its goal and the creeps through; a click on
  the label sends nothing. Experience is 10 and 5 a creep through up
  to the last goal (the bonus pays for the rest: counted whole, a
  siege played well brought 150). `more` was 5 at first; measured, a
  march of runners with armor ended with 330 and 360 gold from 150,
  so it is 2. Measured (`games/defense/attack-check.xtl`): played
  well (a creep a second), every kind alone wins both levels at the
  last wave, two minutes in, runners and brutes with 193 to 217 gold
  left from 150 and 200, shield bearers with 52 (summer) and 148
  (snow); sent at once, the creep that meets the last goal is the
  sixth shield bearer in both, the seventh brute in summer and the
  tenth in snow; careless (a creep every four
  seconds), lost but for shield bearers in the snow (won at 120 s).
  A well-played siege now ends with more gold than it began with, as
  a defense does; the hall's "A full purse" (150 gold held) follows
  from it. Proven by `games/defense/attack.xtl` (the summer's five
  through by 55 s not yet a win, won at the last wave with its bonus;
  a first goal missed said; falling goals a message; a click on the
  goal's label), `attack-check.xtl`, the scripts of `attack.in` and
  the browser test.
- D76. A hit on foot is hard to miss (feedback F48: the health was only
  in the caption). For 0.6 s after a tower's shot hits you
  (Roaming.xtl's `sore`), the view's edges are framed in red and the
  caption's "Health N of M." is red, both fading once from nearly full
  to nothing: no flash repeated, no strobe (as F15 chose for players
  sensitive to flashing). Drawn by X_eTaL through lib/View: a model
  that begins with = is a hurt, its t how strong, its words those of
  the caption to show red; the frame is drawn after the flat group, so
  it shows over the 3D view too, and the scene and the text do not
  show it. Proven by `lib/test.xtl` (the frame, the red words, nothing
  at 0), `games/walk/camp.xtl` (a tick after the hit, and 12 ticks on)
  and the browser test.
- D77. A key held goes on in the gate maze and the dungeon (feedback
  F52: every step was a key pressed again). The page already tells a
  key going down and up ("choose 2 CODE", "choose 3 CODE") besides the
  key itself, the first step. lib/Held keeps the walking key held (its
  number, how long, how many steps have come due) and, through the
  tick events (D6, D7: never the clock), takes it again after 0.3 s
  and every 0.2 s until it is let go, so a tap is still one step and
  1 s held is five. Each mode keeps a hold in its state and takes
  "tick S" and "choose A N". The gate maze's mouse (F61) is not added:
  holding a key answers the need. Proven by `lib/test.xtl`,
  `games/castle/maze-check.xtl` (a tap, 1 s held as five taps, none
  after it is let go), `finds-check.xtl` (the dungeon's turns) and the
  browser test (a real arrow held while ticks are fed).
- D78. In the dungeon the monsters are letters and everything to pick
  up is a symbol (feedback F56: the gear's letters, D37 and D64, were
  hard to tell from the monsters'). The monsters keep r (a rat) and g
  (a goblin); the gear takes rogue-like symbols: [ armor, % a health
  kit, * a revive, ^ a free tower's token, ~ a free creep's token,
  beside ! (a potion) and $ (gold) as they were. The glyphs are
  dungeon.toml's data, so the picture, the maps and Crawl.xtl at the
  pin need no other change; the help gives the legend and the band
  under the map names each symbol. A glyph is never &, < or > (drawn
  into the picture as it is) nor the map's own (# . +). Proven by
  `games/castle/gear-check.xtl` (each symbol drawn, no gear letter)
  and the browser test.
- D79. A level that cannot be beaten can be passed for gold (the user,
  2026-12-08, F70: "a way to buy a victory"). Each kind of place has
  its own way through, one rule under them all: hire a guide in the
  mazes, bribe the monsters in the dungeon and the camps, a potion of
  invincibility against the second maze's chaser. A way bought passes
  the level: the places after it open, as after a win, but it gives no
  gold, no experience and no deed, so buying is a way through and never
  a better deal than playing. The ways and their prices are data.
  The rule (step 078): a fifth status, passed (lib/Mode's md:passed),
  its outcome made from the one a win would give by md:p_ass (the
  changes kept, the rewards dropped). The castle marks a place passed
  as it marks one won, so the level maps open what a win opens, and
  marks it venue.ID.done.passed (Venues.xtl's vn:e_nded): it is not
  counted in stat.won (vn:w_ins), and a deed whose need is a name so
  marked is not met (Deeds.xtl). Won later, the mark is gone; won
  before, a pass marks nothing. The first way: a potion of
  invincibility, bought at the market (market.toml: 55 gold, one
  carried, gear.invincible) and drunk with P in the second maze, where
  the chaser cannot catch you for raycaster.toml's potion seconds (25);
  worn off, the chaser is back where it began, waiting. Out of the door
  after drinking one, the maze is passed. A line at the foot of the
  maze's picture says so (the maze's caption is only printed). Proven by
  `games/castle/pass-check.xtl` (the rule: the gate maze and the
  dungeon open after the city passed, no gold, three places won not
  four, no deed for the long bridge passed), `chase-check.xtl` (the
  potion keeps you alive on Impossible; the run passes, no experience;
  P with none says so), `market-check.xtl` and the browser test.
  The other ways (step 079), each offered where it is used, G its key
  in all three, its price data and paid from the gold you carry
  (resource.gold, set lower among the outcome's changes) only when it
  has brought you through, so leaving costs nothing. The gate maze: a
  guide (maze.toml's guide, 40 gold) leads you to the way out by the
  shortest way (Warren.xtl's wr:w_ay), a step every 0.3 s; your own
  keys still walk you. The dungeon: the monsters bribed (dungeon.toml's
  bribe, 50 gold) take the gold and are gone. The winter camp: its
  towers' crews bribed (camp.toml's bribe, 45 gold) hold their fire, so
  no tower rises nor shoots; a walk whose scenario says no bribe, or
  has no towers, offers none. Too little gold, G says so, and in other
  words when pressed again (every key answered). The offer, and what G
  said, are drawn at the foot of the maze and under the dungeon's map.
  The naive players never press G (no rule says to). Proven by
  `games/castle/ways-check.xtl` and the browser test.
- D80. The hill fort has its own town behind its wall (feedback F58:
  its road ended at a wall with nothing behind it; F27 had said the
  same). hill-fort.toml says `village = ["seed 13", "wide 25", "deep
  15"]`: lib/Village as the bridges have, a smaller town of another
  seed than the castle's (7), as the fields' (11) is; it stands from the
  turned map's gate, lit by the scenario's hour and lift. Nothing in
  the rules changes (the written win holds). Proven by
  `games/defense/defense.xtl` (its houses, keep and smoke counted) and
  the browser test (the scene has them; the path's light as before).
- D81. The attacker chooses the way at a fork (feedback F50: in the
  snow siege the creeps went either way, and it looked like a choice
  found by accident; it was the seed's). F, or a click on an arrow,
  chooses the way the next creeps take: either (as the seed laid them,
  the default, so every replay before is the same), the road, or a
  branch; a creep sent is set on the way chosen (md:w_ays, the routes in
  the form of a walker's road). Arrows are labels where the ways part,
  -> on both while either is taken and => on the way chosen; they pulse
  slowly (lib/View: a label written #! pulses its opacity once in 2.4 s,
  never a strobe) until the first creep is sent, then stay, still, so a
  later change of way is still shown. The caption ends "Way: either
  (F)." where the road forks; the help says how. Proven by
  `games/defense/attack-check.xtl` (F legal only at a fork, the way
  cycled, six creeps sent on each way, the arrows and their pulse) and
  the browser test (a real click on the track's arrow, F, the pulse).
- D82. A lantern in the dark fields, and lightning at will (feedback
  F54: the fields still dark after F2's lightning). A scenario says
  `lantern = ["reach 8", "strength 0.6"]` (`md:l_antern`; a reach not
  over 0 or a strength outside (0, 1] is its error). The board player
  has no light at a place (a point light is asked of
  X_eTaL-extensions), so the lantern is `sk:l_antern`: the light lifted
  as D46's lift (the sun higher and stronger, the sky's fill
  stronger), the sun's color warmed toward a flame's (1.0 0.78 0.5),
  and a dark haze (the night's 0.03 0.035 0.06) as thick as 1/reach,
  so a tile reach away keeps about a third of itself: what is near is
  lit, the far field and the town fade to the dusk. It is a view model
  (`lib/View`: a model written + with the light's calls after the
  stage's, and a warm radial glow round the piece's place in the flat
  picture, as wide as the reach and as strong); the setting for dark
  places (D47) lifts it as it lifts the stage. A flash is of the
  lantern's light and the lantern fades while it lasts. Measured by
  the browser test, the mean brightness of the band of the fields'
  view just ahead of you (55 to 90 hundredths down): 3.8 without the
  lantern, 30 with it (0.7 strong gave 36, too pale); the check asks
  over 15. Lightning's `"summon 3"` (`md:s_ummons`, a whole number)
  is how many strikes L calls a walk (`sk:s_ummoned`): at once, never
  within `sk:apart` (3 s) of the last strike, so the limit on flashes
  for players sensitive to them stands; the storm's own next strike is
  put off to 3 s after a called one, its gaps as the seed drew them.
  The count is the walk's (Roaming's numbers grew from 18 to 21: the
  strikes left, the lantern's reach and strength); the caption says
  "L: 3 strikes." or "(in 2 s)" while one may not be called, and
  nothing once you are there; L is legal only while some are left.
  Proven by `games/walk/lantern.xtl`, `storm.xtl` (the flash now the
  third light) and the browser test.
- D83. A city for each game, with shortcuts (feedback F55, its first
  part: the city was always the same map). The page always starts the
  program at seed 1 and a place is played at its venue's number, so a
  game's own seed must be kept: the save counts the games begun in it
  (`front.begun`, at its root) and a new game's world keeps its number
  (`game.seed`, 1 for the first; at the command line, where nothing is
  kept, always 1). Starting over keeps it, as it keeps the character,
  so a game's city stays the same. A village line saying `"vary"`
  (`md:v_illageSeed`) is laid out from its seed plus 7919 times the
  game's; a world with no game's seed (an older game) has the
  scenario's own. Modes read a scenario's stage and blocked tiles in
  a world (`md:s_tageIn`, `md:b_lockedIn`; `md:s_tage` and
  `md:b_locked` are these with no world); only the city's walk says
  vary, so the village seen behind the wall elsewhere is the castle's
  seed 7 still. `"ways 8"` opens so many walls of the village's maze
  (`vg:s_treets`, drawn by the seed among the closed blocks between
  two streets): each is a second way round, so the city is no longer
  one way only (the sidewinder alone is a tree); the village's
  functions take ways as a sixth number, 0 elsewhere. Every city is
  walkable: carving joins every street and opening a wall only joins
  more; `games/walk/streets.xtl` solves the first fifty games' cities
  (no open tile cut off from the keep's door; the walk from the start
  35 to 97 steps) and counts the cycles, 0 carved, 8 with the ways.
  The city's hidden finds, dogs and rats are the second part, a step
  of their own.
- D84. The gate maze's finds are shapes (feedback F53: colored dots).
  Each find in `maze.toml` names its `shape`, one of `wr:shapes` (coins,
  shield, helm, rat, tower-token, creep-token; any other is the file's
  error naming it), drawn by `wr:s_hapeSvg` in its mark's color, edged
  dark: standing on the floor ahead with a shadow under it, its size
  the depth's, and small on the mini map (a group of class find,
  `data-find` its shape). The shapes are SVG made here, as the rest of
  the maze's picture is. A sound of its own for each kind waits on the
  page: it plays music phrases only, so sounds are asked of
  X_eTaL-extensions (a `sound(name)` line in the picture), and the
  towers' shots (F49) want the same. Proven by
  `games/castle/maze-check.xtl` (every shape's SVG, the view and the
  map, the bad file) and the browser test (a shape seen ahead).
- D85. The board seen from anywhere (feedback F59: tall towers hide
  the creeps behind them; the user chose a higher view and turning it,
  both, over see-through towers). A look, 0 to 7, travels with the
  sound in every mode's loop (lib/Mode's sound tuple is now level,
  mute, contrast, look) and is kept as the world's `settings.view`:
  the loop's keys V (from high above, 60 degrees up at 0.7 of the
  scale, or back) and O (a quarter turn round the board), taken before
  the mode as \, [ and ] are; there is no settings-panel row for it.
  The "^" model's fourth number carries it to lib/View, which turns
  the scene's camera (`h:a_im`, `h:s_cale`) and places the labels over
  the board with the same camera (`vw:p_laced`). The flat picture is
  never turned. A click on the 3D board comes from the page as `up X
  Y` (the pointer let go there: the host's event reader knows only
  tick, key, down, move, up, click, choose and end, and up was unused)
  and the loop gives the mode `click` at the flat picture's point that
  shows the same place (`vw:f_lat`: a label's words under it give that
  label's anchor; else the ground, the highest level whose own tile is
  there); at look 0 the point itself, so no mode knows the camera. The
  towers' shots (F49) stay silent until the sound ask of D84 lands.
  Proven by `lib/look.xtl` (the keys, the cameras, the labels, every
  look's click back to its tile, a label chosen at every look) and the
  browser test (V and O turn the camera; a real click on the turned
  board builds on the tile clicked).
- D86. Each side's level map has its own wins (feedback F64: switching
  from defending to attacking, the attacker's map was filled in with
  what was won defending). The troll, the city, the crossing, the
  mazes and the dungeon are levels of both sides, and a win was kept
  only as `venue.ID.done`. Now a win is recorded by `vn:w_on` (the
  castle's program and the invariants' players alike): the venue done
  (the idle games, the deeds and the war still read it) and done on
  the side played, `venue.ID.done.defend` or `venue.ID.done.attack`
  (`vn:s_ided`). A side's map counts its own fact; a game from before
  (neither set) counts the venue done on the defender's map, on the
  attacker's only for a level no defender's level shares or where the
  war says the kingdom served took it (`war.held`, `wa:t_aken`); its
  banners follow the same (`wa:h_older`). Proven by
  `games/castle/road-check.xtl` (both sides' maps from each side's
  wins, an old save with and without the war's fact, the banners) and
  the browser test (a profile that won defending, new and old: the
  attacker's map names the winter camp alone).
- D87. The second maze's chaser by difficulty (feedback F65: it could
  not be escaped; the invariants novice-defend-ray-maze and
  novice-attack-ray-maze were red since D58). Measured: you walk a
  tile in 0.4 s but a quarter turn costs 0.6 s, the way out is 30
  tiles, and the chaser started 3 to 5 tiles off at a tile in 0.75 s
  after 3 s, so one dead end was a loss. Now `raycaster.toml` says for
  each difficulty, Novice to Impossible, `pace` (1.6, 1.2, 0.9, 0.75,
  0.6 s a tile), `wait` (8, 6, 4, 3, 2 s) and `caught` (start on
  Novice, lose on the rest), checked when read (`ps:p_roblem`: five of
  each, positive numbers, start or lose; `chaser` keeps how near and
  far it starts). Slowing alone cannot keep Novice's promise (the
  naive players end standing still), so on Novice a catch is a scare
  (the user's choice over a chaser that waits until you move, or none
  at all): you are back at the start, the chaser back where it began,
  waiting again, the catches counted (`ps:c_aught`) and the caption
  saying so. Hard keeps the old pace. Proven by
  `games/castle/chase-check.xtl` (each difficulty's numbers, Novice a
  minute standing still and still playing, Easy lost, the run won on
  every difficulty, the bad files) and the invariants, whose two known
  reds are removed (binding).

- D88. The market's gear in the second maze (feedback F66: armor, a
  shield and health kits bought did nothing there; the chaser killed
  as quickly). What read the goods: the attack read armor, health
  kits and revives (and free creeps), the defense free towers; the
  goods for on foot (D63) were set in the world and read by no mode
  yet. Now `Passage.xtl` reads `gear.shield`, `gear.armor` and
  `gear.healthkit` as the maze starts: a catch, on any difficulty
  (Novice's scare too), is taken by one piece, a shield first (it is
  made to take a hit), then armor, then a health kit (it patches you
  up); you stand where you are and the chaser goes back where it
  began, waiting again (the same reset as Novice's scare, without
  sending you back). The caption says what took the blow and, while
  any was brought, what is left (`ps:g_ear`). The outcome sets each
  kind of which some was used to what is left, however the maze ends
  (won, lost or left), as the attack does with its kits. The other
  goods (strength, agility, stealth, smoke) are a walk's: the maze has
  no health, speed or towers for them. The market's lines for armor,
  the shield and the health kit say the maze too. Proven by
  `games/castle/chase-check.xtl` (three pieces take three catches on
  Normal and the fourth loses, each blow's caption, the counts set,
  two shields before Novice's scare, won and left after a blow).

- D89. The level map says the difficulty played, not the tiers
  (feedback F67: Novice chosen, the map still said places were hard).
  A level's tier in `levels.toml` (tutorial, easy, normal, hard) is its
  place in the campaign, and every level is played at the difficulty
  chosen (`session.level`), so the map showed a mixture that read as
  difficulties. The user's choice (over naming both, or shifting the
  tier by the difficulty): the chosen difficulty only. The caption
  says it once after the title ("You play on Novice.", the names from
  `front.toml`, which `levels.toml`'s new `front` names; nothing where
  none is chosen or no `front` is named). The levels' lines and
  tooltips name no tier but the tutorial's ("open, the tutorial";
  "Defend the Bridge: summer (the tutorial)"); a dim ring's tooltip is
  "Not yet known: " and what opens it. The tiers stay in the file,
  checked as before. Proven by `games/castle/road-check.xtl` (the
  caption at Novice, Hard and Impossible and with none chosen, the
  lines and tooltips) and the browser test's tooltip check.

- D90. One sound for the whole game, kept (feedback F68: going from
  one menu or level to another, muted music played again; the user:
  volume 1 and muted by default, remembered in the browser's store
  across reloads, global for the app, not a game slot's, a player's or
  a place's). It was a profile's (`p.NAME.settings.music`), lost where
  no profile was home yet (the splash, the slots) and read stale from
  one profile to another. Now the save holds `sound.music` and
  `sound.mute` beside the profiles: `Front.xtl`'s `fr:o_ut` gives a
  profile's world the save's sound, `fr:i_n` puts a world's sound back
  as the save's, the front door's Settings show it (`fr:s_ound`), and
  `play.xtl` plays every place without one at the kept save's, or at
  `front.toml`'s new `sound` (1, 1: checked when read,
  `fr:s_oundProblem`). The strip's changes on the splash and the
  slots are kept too. So a reload in the middle of a place keeps it,
  `lib/Mode`'s live loop writes the sound into the page's one save
  (`md:save`, `castle.save`, every program's on the page) the moment
  its music changes, in a browser only (the config `web`); at the
  command line nothing is kept, as before. A save holding the sound
  alone is not taken for one from before the profiles (`fr:m_igrate`).
  `lib/Mode`'s own default (6, not muted) stays for a mode played
  alone; the castle never reaches it. With it (the user, the same
  day): the strip's icons show - and +, so the keys - and + (and =, the
  + key unshifted) are quieter and louder too, beside [ and ]; the
  page passes the three keys. Proven by `sound-check.xtl` (the
  defaults, the save's sound in and out of a profile, the bad files,
  the keys, the migration) and the browser test (the strip from muted,
  the keys, muted kept into a walk and back, kept across a reload
  that skips the cache).

- D91. The tester's notes of 2026-12-11 (F71 to F79), triaged with the
  user. Many described the live site, which lacked the steps since
  052: the user chose to publish at once on cut-down browser-test runs
  (each changed section run alone passes) while the full run hangs in
  headless Chrome. The market's goods on foot (F72), the tester's way:
  a gauge on foot (health, armor, the shield); the shield raised by a
  key or a button, taking a set number of hits, then broken; the
  potion of agility a key or button for bursts of a few seconds, up to
  five carried; a health kit healing over a few seconds (H); armor and
  the potion of strength dearer (still checked against a won battle's
  gold); the stealth and smoke lines reworded. The water (F73): a river
  the whole width of the board under every bridge, not a moat. Steps
  081 to 087.
- D92. The Craggy Coast's castle shown, on crags (the user,
  2026-12-11, "consider using techniques from try-forma", and chose
  "ground + layout"). The coast castle built for D62 (lib/Castles,
  world/castle-coast.toml) is drawn nowhere in play, and it stands on a
  square, terraced block. Taken from the sibling experiment try-forma
  (`softwarewrighter/try-forma`, its `xtl/Castle.xtl` and
  `models/xetal/castle_coast.xtl`), rewritten here in this repository's
  style and not depended on:
  - The ground as one height function of x and z: the sea floor, the
    land behind a steep sigmoid across a coastline, broken crags
    strongest on the cliff face, flat-topped sea stacks. Its numbers
    are data in the castle's file, checked as any field; the tile map
    still says what kind each tile is.
  - The layout as data, and each piece set on that same ground (its
    base the lowest ground under it, less a margin; its top the highest
    plus its height): the curtain wall along the crag's edge, towers
    at its corners, the gate to the landward side, a stair down the
    crag to a landing stage. One table both draws and blocks, so
    picture and blocking cannot disagree (F69's lesson).
  - The pieces are still made by Blender (D5, D13 unchanged); Forma is
    not used. Then a siege of a Coast place shows Skerryhold (D62's
    hook: `cl:v_iew cl:r_ead world cl:f_ile kingdom`). Step 088.
  - Also considered (the user, the same day): X_eTaL-graphics
    (`softwarewrighter/X_eTaL-graphics`, a wgpu renderer). It is not
    used now: its browser build is WebGPU only and not yet at parity
    (its Saga 4), it is pinned to another X_eTaL (rule 11), and the
    page's checks run on WebGL. Its own plan has a saga for this game
    (its Saga 6: an optional renderer reading our scene beside the SVG
    and Three.js ones) and terrain from X_eTaL height fields (its Saga
    7). So the crag ground goes into the scene as a height field (the
    numbers, not a model baked from them): Three.js draws it now, and
    that renderer can later.
- D93. Three builds of one game, by the machine (the user, 2026-12-12:
  "a desktop version of the game with better graphics and faster
  frame rates using (dogfooding) X_eTaL-graphics"; "a lighter weight
  web version, lower resolution, lower fps, and a desktop version with
  higher/faster"; "some desktop users might not have recent CPUs, much
  RAM, or any GPU, so fall-back to Tauri. So preview or online version
  in browser or Tauri, full (paid?) game requires decent CPU, RAM, and
  GPU"; and the choices "both", "rasterize the SVG", "an X_eTaL
  library here", "plan now, saga after 088"). `docs/desktop.md` is the
  design:
  - Web (the preview, online), Tauri (the desktop fallback, the same
    page offline) and native (the full game: X_eTaL run natively, drawn
    by X_eTaL-graphics through wgpu). One game: the same programs,
    data, goldens and saves; the same replay gives the same outcome in
    each.
  - Detail levels as data read by X_eTaL (`light` the web's default,
    `full` Tauri's, `high` native): the drawing scale, the frames a
    second, particles, lights, shadows, bloom, the far edge. The
    program writes the level into its scene (`detail(...)`) and draws
    less where it says. The tick stays 0.05 s in every build (D6, D7):
    a light build draws fewer frames, never larger ticks.
  - The native build's starter checks for a real GPU, memory, cores and
    a short calibration, and opens the Tauri build when they fall
    short, saying why in a line.
  - The scene goes to X_eTaL-graphics through an X_eTaL library here
    (`lib/Gx`: the same scene lines the Three.js player reads, made
    into `gx:` calls); the flat SVG picture is laid over the 3D view as
    a texture (an ask); a click on the world is worked out in X_eTaL
    from the eye and the ground. What X_eTaL-graphics lacks is an ask
    in `docs/xetal-graphics-asks.md` (a fifth asks file).
  - X_eTaL-graphics joins the pinned siblings (a GRAPHICS_COMMIT) when
    the saga starts, on the same X_eTaL as the other four (rule 11).
  - The full game (the user, 2026-12-12): ease of install for people
    who are not programmers, and a way for players to support further
    work ("like buy me a coffee, buy my game"). The user owns the
    copyright, so a freemium model is open to them later: the free
    version open source, a paid one sold through a store (Steam, for
    instance) with graphical assets that are not public, extra layers
    and added features. For now the preview holds everything, and a
    paid version is only a future possibility: nothing is built for it
    yet, and nothing is held back.
  - Open: the machine floor, measured first.
  - The saga (Saga 13, revised) runs after this lane's step 088.
- D94. Finds in the city (feedback F55, its second part; step 080),
  as the gate maze's (D36, D64): `city.toml` says finds, find-fields,
  a deck and a `[find.NAME]` table each (gold, a merchant's purse, a
  tower-wright's and a recruiter's token, a rat and a dog), read and
  checked by `lib/Finds` (the gate maze's reader and dealer moved
  there: a second game needs them, rule 13). The deck is dealt,
  shuffled by the city's own seed (a game keeps its finds as it keeps
  its city), one find to a dead end (an open tile with one open
  neighbor) not within two tiles of where you start or of the keep's
  door. A find is drawn within 6 tiles of you: a piece in the 3D view
  (four new pieces, `coins`, `token`, `rat`, `dog`), its shape in the
  flat picture, a mark of its color on the mini map. Stepping onto
  its tile takes it, said in the caption for 3 s; a rat or a dog
  (back 1) drives you out of its dead end to the tile you came from,
  for its experience. What you take comes out with you at the keep's
  door (the facts kept when the walk is passed, the rewards not). The
  finds stop no one, so every city stays walkable (`streets.xtl`).
  The four pieces were made with Blender 5.3.0 and added to the 5.1.2
  pieces: made together under 5.3.0, `hall` and `hall-blue` pass
  256 KB, which a later remaking must deal with.
- D95. The siege's caption on lines of its own (feedback F71; step
  081): attacking, the stats (gold, through, sent, towers, the wave,
  its loot and goal) are the first line, the gear carried (armor,
  kits, revives, free creeps) the second when there is any, the creep
  chosen, its cost, the way and what was last said the next, and a
  wave judged a last line of its own. Each fits the 848-wide picture
  (`gear.xtl` prints the longest, at most about 110 letters; the
  browser test checks every line lies inside the picture).
- D96. The market's gear on foot, first part (feedback F72, D91;
  step 082). Where towers shoot (the winter camp), a gauge drawn by
  `lib/View` (a model that begins with `$`) at the picture's top right,
  under the sound strip and over a 3D view too: your health in words
  and as a red bar, the armor and shields you carry (or the shield up
  and the hits it still takes), and a Shield (R) and a Kit (H) button,
  class `sound` so the page hands a click on them to the program as it
  does the strip's (`vw:g_auge` says which; no page code). R raises a
  shield (the world's `gear.shield`): it takes the next so many hits,
  then breaks. H uses a health kit (`gear.healthkit`): it heals so much
  over so many seconds, a little each tick, never past the most. Both
  are data, checked: `gear = ["shield 3", "heal 4", "seconds 3"]` in
  a scenario whose towers shoot (none there is its error). A key with
  nothing to do (none carried, a shield up, a kit healing, health
  whole) says so, in other words when pressed again. The keys are
  taken only where towers shoot. However the walk ends (won, passed,
  lost or left), the world keeps the shields and kits not used, a
  shield raised being used (`games/walk/gear.xtl`). Armor is shown,
  not worn on foot: it stays the siege's and the second maze's.
- D97. The market's gear on foot, second part (feedback F72, D91;
  step 083), where towers shoot, on D96's gauge and its rules. F, or
  the gauge's Run button, drinks a potion of agility (`gear.agility`,
  up to five carried: `market.toml`'s most): you run so many times as
  fast for so many seconds, one potion a burst. X, or the Smoke button,
  reads a scroll of smoke (`gear.smoke`) where the calling's own smoke
  (a Witch's or Warlock's) is not ready: the towers are blind so many
  seconds, as the calling's smoke blinds them, one scroll a screen. A
  potion of strength (`gear.strength`) is drunk and a scroll of
  stealth (`gear.stealth`) read as such a walk starts, one of each
  carried, and the caption says so: so much more health for that walk,
  and towers that see you so many tiles closer (never under half a
  tile) and miss so much more of their shots (never over 0.9). The
  numbers are the scenario's, checked: `gear = ["shield 3", "heal 4",
  "seconds 3", "fast 1.5", "burst 4", "strength 3", "unseen 1", "miss
  0.25", "smoke 4"]` (every word said, more than 0, shield, heal and
  strength whole, miss less than 1). The gauge gains a second row, Run
  (F) and Smoke (X). Each used is set in the outcome, however the walk
  ends. F and X with nothing to do say why, in other words when pressed
  again; X is now answered where towers shoot even for a calling with
  no smoke.
- D98. The market's gear, third part (feedback F72, D91; step 084):
  armor 50 to 55 gold and a potion of strength 35 to 50, the goods
  bought most worth more (market-check asserts armor dearer than a
  shield, strength dearer than a kit and an agility potion, and both
  still within D61's measure: at most a fifth of the least won
  battle). Each line saying where a good is spent says what it now
  does (D96, D97), plainly, in at most 100 letters so it fits the
  panel: stealth "towers see you less far and miss more", smoke "X
  makes a smoke screen that blinds the towers a few seconds".
- D99. The river runs past the board (feedback F73, D91; step 085).
  Under the summer, snow and storm bridges, defending and attacking
  (every smooth stage: `vw:s_mooth`, `vw:w_inter`), the river's water
  surface goes on across the 24-tile band of ground round the map
  wherever it reaches the map's edge, as `lib/Terrain`'s band already
  carries its bed (`tr:c_allWater` given the band's width, not 0). The
  flat picture's river already crossed the whole board. The user chose
  a river across the whole width over a moat round the city. Proven by
  `lib/test.xtl` (the battlefield's water from x -24 to 44) and the
  browser test (the summer siege's scene).
- D100. A click starts what waits to start (feedback F75; step 086).
  The card before a place (`Overture.xtl`: the long bridge, the city,
  the road through the fields) goes on with space or a click, and says
  so; the first screen already went on with any key or a click. Other
  screens that take space (the placeholder's "call it done", the hall
  of deeds and the scoreboard's "back", the market's "done") are not
  waits to start and keep their keys: a stray click must not end them.
  Proven by `games/castle/castle.xtl` (a click on the long bridge's
  card goes on) and the browser test (a real click on that card).
- D101. The hill fort's wall runs round its town (feedback F74; step
  087). Its map's wall is one row of twenty tiles, while its town
  (D80) is twenty-five wide and stands past the map's edges, so in 3D
  the wall read as a lone piece. A scenario's village may say
  `walled`: the map's wall row is carried on past the map's edges to
  a tile and more beyond the town's buildings, and from its ends a wall
  runs along each side of the town and across its far end
  (`vg:w_alled`, stood as the village is). Only the hill fort says it
  now; the castle's village behind the bridges keeps its open sides.
  Proven by `games/defense/defense.xtl` (the wall's run, x -3.5 to 24.5
  and z 16.5 to 33.5, holds the town's) and the browser test (the
  scene's wall, and the look image `images/look/hill-fort.png`).
- D102. The castle a siege shows is its holder's (the user,
  2026-12-17). Whichever side you play, a siege shows the castle of the
  kingdom that holds the place: Crimson the Cruel defending, or
  Blue-blood the Pure attacking, sees the Craggy Coast's fortress;
  Blue-blood defending, or Crimson attacking, sees the Lowlands' castle.
  Today every siege shows the Lowlands' battlefield and castle, and the
  Coast's is drawn nowhere in play (D92). Built in step 091, with D92's
  crag ground. The mazes and the city get a story, a goal and play by
  place, kingdom and side (the user, the same day); its design is asked
  of the user when step 093 begins.
- D103. The pieces: Sculta where possible, Three.js where needed,
  Blender when required (the user, 2026-12-17). Sculta
  (github.com/wrong-nebula/sculta, a pure-Rust headless modeler, much
  faster than Blender; tried in softwarewrighter/try-sculta) builds the
  pieces without clips from Sculta-Pipe that X_eTaL writes, as D5's
  programs drive Blender today. Sculta writes UVs and keeps images,
  but a script cannot put an image on a material, and it writes no
  skeletons, skins or animations. So the textures the pieces wear
  (D18's look: stone courses, planks, plaster, tiles, thatch) are laid
  on in the Three.js player by the material's name, from their
  description in X_eTaL; and the pieces with clips (creeps, walkers,
  the cart, crows, banners' cloth) stay Blender-made, under Blender
  5.3.0. Until X_eTaL-extensions has a `sculta` extension (try-sculta's
  ask E1, ours too), a script runs `sculta eval --strict` on what the
  programs write. Every piece at most 512 KB, the total under a budget
  the gate checks (the user, 2026-12-14). Steps 088 (the Sculta
  pieces), 089 (the textures in the player, then served), 090 (the
  pieces with clips under Blender 5.3).
  As built in step 088: `assets/Castle.xtl` is unchanged but for its
  textures written as data (`l:texturelines`, one line a texture, which
  Blender bakes and a player can read) and its roofs closed underneath
  (Sculta builds only closed solids). `assets/sculta/Bpy.xtl` has the
  blender extension's calls that `Castle.xtl` uses, each writing
  Sculta-Pipe; first on the path, it makes the same descriptions
  Sculta's. A shape Sculta has no primitive for (a mesh) is written as
  an OBJ it loads. A part's texture becomes its material's name and
  color, with UVs unwrapped. The 27 pieces without clips build in a few
  seconds, 0.6 MB together (Blender's same pieces are 2.8 MB, mostly
  their baked textures); the page still serves Blender's until step
  089 lays the textures on.
  As built in step 089: `assets/sculta/textures.xtl` prints the
  texture lines (the golden `assets/expected/sculta-textures.out`), and
  the page serves them as `models/textures.txt` with the Sculta pieces
  in place of Blender's. Until the board player lays textures on by
  name (X_eTaL-extensions ask), `web/static/skins.js` wraps its glTF
  loader: each material named for a texture ("NAME turned": the other
  way round) gets that texture, painted on a 256-pixel canvas a meter
  wide as `assets/skins.py` bakes it (courses of blocks or boards with
  mortar, worn by noise and lifted; or two colors mixed by noise), laid
  over each face in meters along its own two directions, as skins.py
  does. No relief map yet (Blender bakes one). Sculta's own ask (an
  image on `mat()`) is `docs/sculta-asks.md`, for the user to file.
- D104. Bob is preferred to Sculta (the user, 2026-12-24): Bob
  (github.com/bndrwe/bob, a modeler, lighter and renderer written in
  Rattle, tried with the others in
  softwarewrighter/try-sculta, since renamed for all three engines)
  renders better than Sculta and builds faster than Blender. It also
  writes skeletons and GLB files with named clips, and takes photo
  textures, so it may make the pieces with clips too, and the textures
  without the page painting them. On this Mac it is built from source
  (bob/tools/macos: the community ARM64 Rattle fork at Bob's pinned
  revision, then tools/macos/build.py) and installed as ~/.local/bin/bob.
  Also weighed, with the user, in the Bob step: X_eTaL-extensions'
  `image` extension (an X_eTaL array written as a PNG), so the textures
  are painted by X_eTaL itself and handed to Bob as files;
  X_eTaL-shaders (textures as shader functions in X_eTaL); and
  X_eTaL-graphics (its WebGPU renderer). Step 089's page shim stays
  until a texture travels in the `.glb`.
  Installed: Bob 1.3 from its release (`bob-macos-arm64`, checked
  against the release's SHA256SUMS) as `~/.local/bin/bob`.
- D105. Bob makes every piece (the user, 2026-12-24): the 36, the ones
  with clips too (Bob writes named clips: `clips("idle", "walk", ...)`),
  so Blender retires from making pieces. X_eTaL paints the textures as
  arrays and writes them as PNG through X_eTaL-extensions' `image`
  extension; Bob puts each on its material (`texture=`, `tscale=1`).
  Bob 1.3 leaves the image out of the `.glb` unless a part is unwrapped,
  and an unwrapped part's UVs span it once, not a meter; so a script of
  ours packs each `.glb` (box UVs in meters, as `assets/skins.py` lays
  them, and the PNG), an ask of Bob's until it does so itself. Each
  piece at most 512 KB, 4 MB together. Steps 092 (the still pieces,
  the textures) and 093 (the clips), after the holiday steps.
- D106. Holiday decorations, gated by flags (the user, 2026-12-24):
  the user's own holiday models (the try-sculta repository, since
  renamed for all three engines: `models/holiday`, MIT: candy cane, Christmas tree, elf,
  reindeer, Santa, Santa's village, sleigh, snowflake, snowman) are
  described in X_eTaL and made by Bob (step 090), and stand in the
  levels by a flag, a holiday or season each, so seasons can have
  different elements (step 091). A flag is on by a setting or a flag
  given at start, never the clock (D6); off, everything is as before.
  These go first, before D105's steps (the user's choice).
  As built in step 090: `assets/Holiday.xtl` describes the nine
  pieces again as the parts the blender extension's calls know (boxes,
  cylinders, cones, spheres, rings, and meshes for the roofs); the
  models' tubes are rods (a cylinder from point to point, a ball at each
  bend), their fur, glass and scenes left out, each at a scale of its
  own, about a tile. `assets/sculta/holiday.xtl` prints them through
  `assets/sculta/Bpy.xtl` (the golden `assets/expected/holiday.out`),
  and Bob 1.3 builds them unchanged (`scripts/assets-holiday.sh`,
  `--strict`), the same bytes every run: 9 pieces, 0.8 MB, the largest
  130 KB. The page serves them (models/NAME.glb); step 091 stands them
  in the levels.
- D107. Holiday music at the changes of set, by the same flags (the
  user, 2026-12-24): while a flag is on whose links the music file has
  (`links-FLAG` in `games/castle/music.toml`), its bridges play in
  place of the year's (`lib/Music`'s `l_ineIn` and `b_ridgeIn` take
  the flags; the castle passes `hy:on`); the sets, phrases and plans
  are unchanged, and with no such flag on the lines are byte for byte
  as before (`lib/expected/music-holiday.out`, `music-plan.out`). The
  winter holidays' seven bridges are windows of the user's holiday
  clips (music-pipe-rs's video beds, public-domain melodies), cut, put
  in D and brought to -20 LUFS by `scripts/music-holiday.sh`
  (`scripts/music-holiday.txt`); the two changes that fade the rest of
  the year (calm to sinister, explore to calm) have one too.
- D108. On foot a mode takes only the keys that do something (the
  user, 2026-12-28, after the city crash reports): Enter and B only
  once you are shot down, X only where your calling has a smoke screen
  or towers shoot (a scroll of smoke); before, walking, they were taken
  and changed nothing. The city is in the seeded monkey and the keys
  check (`tests/invariants/`), and the on-foot and camp keys checks are
  binding (their known-red lines gone); `games/walk/expected/roam.out`
  pins the list.
- D109. A 3D map of the land in place of the levels map (the user,
  2026-12-29): the two kingdoms as one live model, the valley castle
  (Fordhall) and its city, the craggy coast castle (Skerryhold) on its
  cliffs, and the roads between the places through forests and over
  gorges. Shown by the Three.js player from a fixed direction: it zooms
  and flies, never turns. Made by Bloodshot (`../../anomalyco/bloodshot`,
  as tried in the user's 3D engines trial repository): the land is
  data written by X_eTaL (the ground one height function, the forests,
  the roads and bridges, the places), Bloodshot sculpts and textures it,
  bakes its light where it can and exports it as GLB in regions, at most
  4 MB in all (its own budget beside the pieces'; the gate checks sizes
  and hashes and never needs Bloodshot). A region not yet unlocked is
  under low cloud that parts when it opens; a road into the cloud shows
  where a path leads. Your banner walks the roads from place to place
  (the arrows follow a road, a click walks there) and the camera follows
  it; a defender starts near their own castle, an attacker at the
  enemy's. What opens what is still `levels.toml`'s mesh (D40). The
  inspiration is the adventure-game island map as a kind of map; the
  look is this game's own (D18).
  As built in step 094: the land is 1600 by 1000 m on a 5 m grid
  (`assets/land/land.xtl`, 7 s, a 1.6 MB JSON), the Lowlands west of
  a border gorge and the Craggy Coast east of it, and Bloodshot's film
  (`assets/bloodshot/land.blood`) renders it (a 4K still in about
  10 s) and instances the forests and towns as groups. The places are
  data, `assets/land/places.toml`, read and checked by
  `assets/land/Places.xtl` (golden `assets/expected/land-places.out`):
  numbered 1-26, 13 in each land, each a name, its land, where it
  stands and the venue played there, the same place for both sides (a
  siege of a bridge is played at the bridge); 27 and 28 the castles, 29
  the bridge of the king's road. The names and the venues' places are
  a first pass chosen by Claude (the user, 2026-12-30: "pick
  reasonable names locations"), to be changed after the players' tester
  tries them.
  The model (step 096): Bloodshot exports the whole land as one GLB of
  5.3 MB (the ground's 64,521 points as floats, a node for every one of
  6,380 parts) and has no compact export, so `scripts/land-pack.py`
  repacks it, in under a second, into 8 regions, a grid of 4 by 2
  tiles of 400 by 500 m (`assets/land-model/land-ROW-COL.glb`, 2.2 MB
  in all): the ground's points as 16-bit integers with one uniform scale
  (KHR_mesh_quantization), normals and colors as bytes, 16-bit indices,
  no texture coordinates, and the copies of each part one instanced
  mesh (EXT_mesh_gpu_instancing); the page's Three.js (r170) reads
  both. `just assets-land` makes them again; the gate checks their
  hashes, sizes (1 MB a region, 4 MB together) and the grid
  (`scripts/check-assets.py`) and the land's data at a point every 25
  m (`land.xtl --cfg coarse`, golden `assets/expected/land-coarse.json`).
  The light is not baked: the player lights the regions itself, with a
  sun from the same fixed direction.
  The map's rules (step 097; the user, 2026-12-30, chose both): the
  cloud clears place by place, not a region at a time, and the banner
  walks the land's own roads between places out of the cloud. The roads
  are data in `places.toml` (41, each two places; `land.xtl` reads
  them, its land unchanged), and so are the attacks' places (an attack
  version is played at the place of the venue it besieges).
  `games/castle/Land.xtl` puts each level of a side at its venue's
  place in the side's lands (defending your own kingdom's, attacking the
  other's) and says how each place is clouded: clear are the side's
  castle (where the banner starts: a defender's own, an attacker's the
  enemy's), the places of the levels named on the mesh, and every place
  on the shortest road from the castle to one of them, so the way to a
  level shows even where it passes a level not yet open; thin are the
  places of the levels shown only as an outline; the rest is under
  cloud. The banner's way between two clear places is the shortest
  along roads with both ends clear (golden
  `games/castle/expected/land-check.out`). The roads were drawn before
  the mesh and do not follow its joins; fitting the venues to them was
  tried and refused, since the river and the gorges are crossed only at
  the bridges' places, so the mesh still says only what opens what.
  The scene (step 098): the Roads mode's picture carries the land's
  scene as its metadata (`vw:l_andScene`, `vw:l_anded`): the regions,
  each place's cloud, the roads out of it and the banner's walk, from
  the place of the level chosen before (the castle at first) to the
  chosen one's; where no road out of the cloud leads there (a dim ring
  chosen), the banner stays. The painting and the graph are the
  picture's flat part, given way to the land in 3D and kept as the
  fallback; the title, the menu bar and the words stay over it. The
  board player of X_eTaL-extensions has no land module, so the page's
  `web/static/land.js` draws a land scene in its place (an ask, with
  this as its workaround): the 8 regions, a puff of low cloud every 40
  m that shrinks away round the places clear and along the roads
  between them (to half round the thin), the kingdom's banner walking
  the road on the ground at 90 m a second, and a camera with
  perspective from the one direction the model was made for, following
  the banner, the wheel zooming toward the pointer, a drag flying. A
  click there is the picture's click, as on the board (the menu bar and
  the coins; a click on a place of the land comes in step 099).
- D110. The land map's interaction (the user, 2026-12-31; F81 to F83).
  Each place shown has words (its name, its level's title and how it
  stands), written by X_eTaL into the scene and shown by the land
  player under the pointer; a click on a place is told to the program
  as that place's number (an event of its own, never a point the page
  decides), and the program walks the banner there or takes the level.
  The arrows follow the roads leaving the place the banner stands on,
  each road answering the arrow nearest its heading on the screen (the
  camera never turns, so up is always the same way); a sign over each
  road at a fork names its arrow, and the caption says where each
  leads. A flag stands on each place by how its level stands: a black
  and white checkered flag won; a green flag shaped as an arrowhead
  open and not yet played; a red flag shaped as an X lost and open to
  try again (the world then records a level lost, venue.ID.lost, until
  it is won); the shapes differ so the colors are never the only sign.
  As built (step 101): the scene gains `place(N, x, z, flag, 'words')`
  (flag 0 none, 1 won, 2 open, 3 lost) and, at a fork, `sign(x, z,
  'up')`; a click on a place is the event "choose 9 N", and a click
  on the place the banner stands on takes its level. Any other click
  on the land reaches the program only where the picture draws
  something over the land (the menu bar, a coin), so the mesh's
  hidden circles take no click in 3D. An arrow answers a road out of
  the banner's place within 45 degrees of its heading (the nearest
  heading if two do) and goes to the nearest level named along it; a
  level chosen under cloud leaves the banner where it stood.
  venue.ID.lost holds the side it was lost on (1 defending, 2
  attacking) and is cleared when the venue is won.
- D111. Where the places stand (the user, 2026-12-31; F84): near what
  they are. Most levels are at a city, a castle, its gate or its
  dungeon; those of the open country (the bridge troll, the long
  bridge) away from them. Attacking, the places are near the enemy's
  castle, on the way there, or between the castles; defending, near
  your own castle or on its approaches farther out. Places for later
  quests and puzzles stand away from the castles, in woods, meadows, at
  crossroads and inns, and are kept in the places' file with their kind
  before any quest uses them. The land and its model are made again to
  match.
  As built (step 103): the bridges, the troll's beck and cleft and the
  long ford stay where the water and the clefts are. Both castles'
  gatehouses face south: the gate maze stands before the gate (Fordhall
  470,605; Skerryhold 1340,440), the dungeon and the second maze beside
  the walls (west and north-west; west and north), the city in its town
  (300,615; 1205,515), the battlefield on foot before the castle (545,600;
  1270,455), the winter camp on the way from the border (Lowlands
  660,430; the Coast's stays at Fellfoot); the hill fort on its hill and
  the fields in the fields. Two places were renamed for where they now
  stand (7 Fordhall Green, 25 Skerry Heights). Roads relaid to match:
  Fordhall's gate leads to the battlefield before it and down to the long
  ford (the arrows from the gate: the troll right, the dungeon up, the
  long bridge down); the snow bridge's road goes to the camp; the Coast's
  battlefield joins the gate and the village. Places 30-37 (a kind each:
  woods, meadow, crossroads, inn, in each kingdom, on or near a road and
  away from the castles) are in places.toml with a new field, kind (a
  place with a kind has no venue), and no stone yet. Proven by
  assets/expected/land-places.out (and two bad files), land-check and
  road-check, and the browser test (the banner's walk from Fordhall's
  gate).
Designed in Saga 1 and proven in Sagas 2 to 4; every later saga must
keep them.

- **Mode.** A game is one X_eTaL rules library following one
  protocol, an extension of X_eTaL-games' (new, move, legal, status,
  view): start from a scenario, a world state and a seed; take one
  event (a tick, a click, a key, a command) and give the next state;
  say what is legal; report status; give its view; and at the end
  give an outcome. The shared loop owns events and time; the mode
  owns only its rules.
  As built (`lib/Mode`, `games/walk`): a mode's library exports
  `mode` (its name), `n_ew` ((scenario file, world state, seed) to a
  state), `s_tep` (state and one `lib/Sim` event to a state),
  `l_egal` (the event lines it takes now, a capital word for any
  value), `s_tatus` (0 playing, 1 won, 2 lost, 3 left), `v_iew` (text
  for now; a picture and a scene from Saga 1 step 5) and `o_utcome`
  ((status, changes, rewards)). The loop is `md:p_lay` (the host's
  events) or `md:r_eplay` (a script): an event that is not legal never
  reaches `s_tep`, the view is shown when it changes, and it stops
  when the status is not playing or the events end. X_eTaL is typed
  and states differ, so there is no table of modes at run time: a
  program imports a mode's library and hands its functions to the
  loop, and a program holding several picks by the scenario's `mode`
  name; every `o_utcome` has one type, so what comes back is the same
  whichever was played (pinned in `lib/test.xtl` with a puzzle that
  has no clock and a two-sided game of turns). A rules library is
  named unlike its game's program (`Walking.xtl` beside `walk.xtl`):
  the two names are one file on a disk that ignores case.
- **Scenario.** A TOML file naming a mode, a zone map, the mode's own
  tables (waves, puzzle wiring, squads) and the win and loss
  conditions. A level is a scenario; a mini-game is a small scenario.
- **World state.** What persists between scenarios, as arrays: the
  condition of every zone (walls standing or breached, mechanisms
  powered, towers built and how they are programmed), the player's
  inventory and resources, and the facts quests test. A mode reads
  the world state it is given and returns the changes it made.
  As built: whole numbers under names, `(names, values)`; the first
  part of a name says what it is (`zone.battlefield.gate-open`,
  `resource.gold`, `fact.keep-won`); a name never set is 0 and the
  empty world is valid. Changes are set, rewards are added
  (`md:a_fter`): changes however the scenario ended, rewards only
  when it was won.
- **Outcome.** Won, lost or left, plus the world-state changes and
  the rewards. The campaign applies it; a mode played alone discards
  it.
- **Campaign.** A graph of levels over the world map: which scenario
  each node runs, what unlocks it, and the quests (conditions over
  the world state and the event log) that span several levels.
- **View.** What a mode shows, in two forms from the same state: a
  picture (SVG text) and a scene (the player's calls: tiles, each
  piece's model, place, heading, clip and time, the camera). Modes
  give views through the shared library; hosts and players decide
  nothing.
  As built (`lib/View`): a mode's `v_iew` gives a view value, the
  stage (its map made ready to draw once) with a model name, a clip
  name and eight numbers a piece (place, heading, time into the clip,
  where it will be and in how many seconds) and a caption. The
  library makes three things of it: text (the terminal and the
  goldens), the flat picture (SVG, isometric, tiles and pieces far to
  near, a click turned back into the tile whose top is under it,
  raised tiles hiding lower ones) and the scene, calls a line each as
  X_eTaL-extensions writes scenes: `view`, `camera` (no perspective,
  30 degrees up along the board's diagonal, so it sees what the
  picture's map draws), `tiles` (every tile of a kind in one call, to
  be instanced) and `piece`. The scene travels as the picture's
  `<metadata id="scene">`, and what 3D replaces is in a group of class
  `flat`, as X_eTaL-games' tower defense does. The three
  extension's board player draws this vocabulary (asked for and
  landed on 2026-11-15, X_eTaL-extensions 4fd5d87): `th:p_age!` of
  the walk's scene is the battlefield in 3D, the walker a plain shape
  until its model exists.
  The page (`web/`, Saga 1 step 6): the walk's `play.xtl`, the same
  file the command line runs, as WebAssembly; the page gives it
  `tick 0.05` twenty times a second, keys and clicks as event lines,
  and after each event hands the scene in its picture to the board
  player, or shows the flat picture where there is no WebGL (`?flat`).
  Measured in headless Chrome (software rendering) on the 20 by 20
  battlefield: about 9 ms of X_eTaL a tick, of the 50 ms a tick has;
  most of it is writing the picture's 56 KB of SVG, which a later step
  can skip when the 3D view is the one shown. A real browser's frame
  rate is to be read from the page's corner when the user tries it.
  The live demo (step 7), https://sw-fun.github.io/evolving-game/:
  `just pages` builds the site into the ignored `pages/` and
  `scripts/browser-test.mjs --dir pages` tests it served under a path;
  `just publish` pushes it as the only commit of `gh-pages` and starts
  `.github/workflows/pages.yml`, which deploys that branch unchanged
  (the repository's Pages source is GitHub Actions; nothing is built
  on GitHub; the actions are pinned to full commits);
  `scripts/browser-test.mjs --url` tests the deployed site. The footer
  names the build (commit, host, time) and the four pins; a Sources dialog
  shows the game's files as X_eTaL renders them (decorated, colored by
  the kind of token, in JuliaMono from a CDN as the X_eTaL live demos
  do: the user, 2026-11-15, after the first version showed them as
  typed, in one color, in a pane squeezed to four lines), plain until
  the packed build of D17.
  The pieces (step 8): `assets/Castle.xtl` describes a walker (idle
  and walk clips) and five tiles (ground, water, bridge, wall, gate)
  as Blender parts; `just assets` has X_eTaL write the bpy script,
  runs Blender through the blender extension, and copies each `.glb`
  (2 to 54 KB) with its preview and `manifest.toml` (SHA-256s) into
  `assets/pieces`. The gate needs no Blender: the script's text is a
  golden (`assets/expected/pieces.out`), and the tracked files must
  match the manifest (`scripts/check-assets.py`); the clips read back
  from the files are a golden checked when the pieces are made. The
  colors are the board's, chosen without the art reference (the user
  said to go on, 2026-11-16), all in one place in `Castle.xtl`. The
  page draws the walker's model; the tiles are still the player's own
  columns, which take a color and no model (an ask).
- **Save.** The world state, the campaign position and, for a level
  in progress, the scenario, seed and events so far.
- D112. No named closure in a function body (the user's crash report,
  2026-12-31; F86): at the pin such a closure and the frame it is made
  in hold each other, so every call keeps its whole frame; the castle
  idle at its map grew about 200 KB a tick until the page's memory ran
  out. Every one is made in place, `n_ame := { cut -> { x -> ... } }
  0`, or lifted to a top-level helper where it is used at two types
  (`games/defense`'s `w_ide` and `t_all`); `scripts/check-leaks.sh`,
  in the gate, refuses any other and checks that the castle idle at
  its map at 3000 ticks is within 40 MB of its peak at 1000. The bug,
  and memory instruments, are asked of X_eTaL
  (`docs/xetal-asks.md`); the workaround goes when the fix lands.

- D113. The bridge troll asks fifty, in his own voice (the user,
  2026-12-31: a picture and a short video of Grubb speaking his
  greeting). His toll starts at fifty for everyone, as he says it
  (D28's quarter of the purse is gone; a full purse still gets the hard
  riddles). Carrying fifty or more, haggling (-2) and flattery (-1)
  bring it to forty at the least; a fine for sneaking raises it past
  fifty, to sixty at most. Carrying less, two under his toll is still
  an offer he takes (D43); else, with five gold or more, you say you
  only have so much (a measure, means: the gold you carry, up to fifty)
  and he comes down to all of it, then a coin off, then another, and
  not one more; with a few coins he sends you to earn some (the
  treasury is open by then) and the riddle, praise and sneak stay. The
  numbers in his words go to ninety-nine ("forty-three"). A talk's file
  may name a greeting with its portrait: a moving picture played once
  (an 8 fps animated WebP at the portrait's size, 0.8 MB) and a voice
  (Ogg Opus, 16 KB), shown and heard only while the first node's words
  are up with nothing said yet (the picture's metadata id="voice");
  every later line has the painting. Only the greeting moves and
  speaks; more video waits for the desktop version (the user). The page
  speaks it once and shows the moving picture from a fresh copy in
  memory, so both start together (music.js, a workaround: an ask of
  X_eTaL-extensions). Made by scripts/troll-greet.sh from the user's
  own video (not tracked). Proven by games/castle/talk-check.xtl (every
  tier, the floor, the plea and its two coins, the looks and the voice)
  and the browser test.
- D114. A tablet types the name (the user, 2027-01-01: on a new tablet
  the name screen was a dead end, a tap opening no keyboard). A picture
  that takes typing says so (its svg's data-types; only the name screen,
  Front.xtl); there a tap focuses a hidden text field of the page, which
  opens a tablet's on-screen keyboard, and what is typed in it is given
  to the game as the keys a keyboard gives (letters and digits, a space,
  an erase as Backspace; Enter comes as a key). A real keyboard's keys
  never reach the field (the page takes them first), so none is typed
  twice; the field is let go when the picture no longer takes typing.
  Host code kept small (app.js), an ask of X_eTaL-extensions. Proven by
  games/castle/front-check.xtl (the name screen alone takes typing) and
  the browser test (a tap, text typed as a tablet types it, an erase,
  the field let go).
- D115. Fordhall bright and in gloom (the user, 2026-12-30: two paintings
  of the same street in two moods, all four uses). Each kingdom's castle
  may have two paintings, bright then gloom (kingdoms.toml's paintings,
  checked: none, or two art/ jpg files; Fordhall's are
  docs/images/fordhall-bright.jpg and fordhall-gloom.jpg, recompressed
  from the user's own, about 300 KB each; Skerryhold has none). How the
  war goes for a kingdom (War.xtl's mood) is gloom while the other
  kingdom holds any place of its lands, else bright: a new game is
  bright; in a match a place lost turns Fordhall to gloom, and won back
  it is bright again; a Coast game that takes a place of the Lowlands'
  turns it too. The four uses: (1) a card between levels, before the
  map (Turn.xtl, the mode turn, turns.toml's words), when a game changed
  the mood of a castle that has paintings (wa:t_urned, the world before
  and after): the painting fades from one mood to the other (an SVG
  animation of its opacity, drawn once; the page only shows it) and
  says why; any key or a click goes on. (2) The side choice: defending
  your own castle over its bright painting, attacking the other's over
  its gloom (a castle without paintings keeps the bazaar). (3) A
  kingdom's why-we-fight talks over its castle's painting as the war
  goes (the keep's where it has none), and the story on good or evil
  over the bright one (a new game's war). (4) The market (market.toml
  names the castle it is in) behind the stall, for the kingdom served,
  the same way; the bazaar where its castle has none. Proven by
  kingdoms-check (the field, a bad file), war-check (the mood, the
  painting, the turn), turn-check (the card, both ways, a bad file),
  front-check, rally-check, market-check and the browser test (the
  side chosen over the bright street, the gloom served).
- D116. A replay button on the troll's greeting (the user, 2027-01-02:
  "a small replay icon button near the bottom right of the troll video
  rectangle"). While a talk's greeting (moving picture and voice) is
  up, Talk.xtl draws a small round button with a circling arrow at the
  foot of the portrait's frame, on the right (class replay, centered at
  362 442, a 44-unit square takes the click). A click on it counts a
  replay in the talk's state (at's fifth number) and numbers the voice
  line, voice('art/NAME.ogg', N); the page (music.js) hears a new line
  as a new voice: it speaks it again and shows the moving picture anew
  from its start. Once an answer is said, no button (the painting is
  still). Proven by talk-check (the button, one and two replays, a
  click beside it, gone once answered) and the browser test (a real
  click on it: the line numbered, the picture a fresh copy).

## Layout (as built)

```
XETAL_COMMIT EXTENSIONS_COMMIT GAMES_COMMIT LIBRARIES_COMMIT   the pins (D11)
lib/           shared X_eTaL libraries (.xtl) and macro libraries (.xtlm):
               Sim, Rng, World, Mode, View, Village, Camp, Music,
               Holiday and the rest; their tests and expected/
games/<slug>/  one game: <Name>.xtl (rules), <slug>.xtl (scripted),
               play.xtl, *.toml (data and levels), expected/, README.md:
               walk, defense, and castle (the combined game, in place of
               the planned campaign/)
world/         the castle: zones.toml, a TOML map a zone (tiles,
               heights), realm.toml, callings.toml, holidays.toml
assets/        X_eTaL describing the pieces; pieces/ (Blender),
               pieces-sculta/ (Sculta), pieces-holiday/ (Bob), each
               with previews and manifest.toml; music/ (Ogg Opus,
               SHA256SUMS)
tests/         the headless checks that judge (D58): invariants/,
               bots/
lanes/         the maintenance lane's saga
web/           the page: the extensions' WebAssembly evaluator and Three.js
               player, put together for this game (as little as can be)
scripts/       what the just recipes call
docs/          plan.md, style.md, architecture.md, desktop.md, the asks
               (xetal-asks.md, xetal-libraries-asks.md,
               xetal-extensions-asks.md, agentrail-asks.md)
work/ bin/     ignored: the clones, the built xetal, generated assets
pages/         ignored: the local build of the site
```

Any Rust follows the X_eTaL limits (functions of at most 25 lines, 5
functions per module, 5 modules per crate; sw-checklist enforces the
looser 50 / 7 / 7). X_eTaL follows `docs/style.md`, started in Saga 1
from X_eTaL-games' style guide.

## Saga 1 -- foundations  [DONE]

Goal: the shared libraries exist and show something. A trivial `walk`
scenario plays at the command line from an event script, pinned by a
golden; the Defend the Bridge map is drawn flat (SVG) and as a 3D
scene; its first pieces are made by X_eTaL through Blender; the
browser shows the scene with those pieces from the isometric camera,
the tile under the pointer named, a unit walking the road; the live
demo is published; the gate is in place.

| #  | Step slug          | Delivers                                                   |
| -- | ------------------ | ---------------------------------------------------------- |
| 1  | workspace-scaffold | the pins and `scripts/xetal.sh` (`bin/xetal`), the extensions build (`xetal-x`), `justfile`, `scripts/gate.sh` (goldens, library tests, type check, markdown, spelling), `games/_template`, a first program with its golden, `docs/style.md`, `.gitignore`, the uv environment for scripts |
| 2  | sim-core           | `lib/Rng.xtl` (a seeded generator in X_eTaL), `lib/Sim.xtl` (the state as a tuple, the event loop over `[]E_VENT`, the event log), `lib/test.xtl`; goldens showing the same seed and events give the same output and another seed does not |
| 3  | world-map          | `lib/World.xtl`: tiles with kind and elevation, zones, maps and named roads read from TOML and checked with named errors, the road found by a flood; the 16 by 10 or 20 by 20 bridge-and-gate map; a text drawing of a map as a golden |
| 4  | mode-contract      | `lib/Mode.xtl`: the protocol, scenarios, world state, outcomes; `games/walk` (one unit follows the road to the gate); scripted and played from an event script; a replay golden; stub puzzle and turn-based modes proving the protocol fits them |
| 5  | view-and-iso       | `lib/View.xtl`: the isometric linear map and its inverse (click to tile, with elevation), the SVG picture, and the scene (the player's calls) from the same state; goldens of both texts for the bridge map with a walker |
| 6  | web-shell          | `web/`: the page running `games/walk/play.xtl` unmodified as WebAssembly, events from the page, the picture, and the Three.js player drawing the scene, each piece a plain shape until the models of step 8 exist; `just serve`; a browser test |
| 7  | pages              | `scripts/build-pages.sh`, the footer (copyright, license, repository, build host, commit and time, the pins), the live demo published and linked from the README; `images/screencapture.png` inline early in the README as a thumbnail that links to it |
| 8  | castle-assets      | `assets/Castle.xtl` on the blender extension's `Bpy.xtl`: the first pieces (ground, water, bridge, wall and gate tiles; a walker with idle and walk clips), `just assets` making each `.glb`, previews and `manifest.toml`; the written script and the clips read back as goldens; the page then draws the pieces, and the demo is published again |
| 9  | foundations-docs   | `docs/architecture.md`, README current with every command a golden, the saga retrospective in this file |

### Retrospective (2026-11-16)

Delivered, in nine steps over two days: the tooling and the gate; the
libraries `Rng`, `Sim`, `World`, `Mode` and `View`; the first mode,
`games/walk`, played at the command line and in a browser from the
same file; the battlefield map; the walk drawn as text, as an
isometric picture and as a 3D scene; six pieces made by X_eTaL through
Blender; the live demo, https://sw-fun.github.io/evolving-game/,
published and tested where it is served; `docs/architecture.md`.

What went well:

- Goldens as the specification. Each library's behavior was pinned
  as it was written; the same event script tests the command line,
  the page's engine (`web/tests/play.rs`) and the browser.
- Asking the siblings. The board player was asked for and landed in
  X_eTaL-extensions the same day; the four repositories were brought
  onto one X_eTaL in an evening. Nothing of a sibling was copied or
  worked around in secret.
- One program everywhere: `play.xtl` runs unmodified at the terminal
  and in the page, and the host has no rule of the game in it.

What to change:

- Look before building. A seeded generator was written before the
  sibling repositories were searched for one; the search found two,
  and a version conflict. Search the X_eTaL repositories first.
- Look at what is published. The first sources pane showed four
  lines of raw text; its test checked the text, not what a person
  sees. A page's test includes a screenshot that is looked at.
- X_eTaL's rules cost time until learned: Int and Float do not mix; a
  name with an underscore is a function and a plain one a value; a
  left operand comes before quoted function operands; a long
  expression continues only inside parentheses; a rules library is
  named unlike its program. They are in `docs/style.md` now.
- The steps were reordered once (the page before the pieces) and the
  plan's order was right the second time: show something first.
- The look was nobody's step. The user asked when the game would look
  better, and no saga answered; the next one does.

Asks raised: X_eTaL-extensions, a board player (landed), a page shell
for a game (open; `web/` here does it), tiles from models (open);
X_eTaL-libraries, Philox in bulk is slow (open; nothing waits on it);
agentrail, em dashes in its generated briefing (open). None of the
language.

## Saga 2 -- the-look  [CLOSED EARLY, 2026-11-16]

Closed by the user's decision: "start Castle Defense now, do the look
work as needed". Done: the targets (`docs/look.md`), terrain,
materials, light, the page's Help, About and footer, the look
switched on (lit, shadowed, smooth ground, water, ground to the
horizon), and a camera that walks (the battlefield on foot, W A S D
and the mouse; the user tried the mouse on real hardware and it
works). X_eTaL-extensions landed every ask in a day. Not done, and
carried into the sagas that need them: particles (arrows, fire,
smoke: Castle Defense), figures with rigs (its enemies), cloth
(banners), the river and wall past the map's edge, the winter camp
and the town as worlds, `docs/games.md` (the games' designs), and
sending a scene's unchanging lines once (a tick's picture is 120 KB).
What it taught: ask the sibling early and build this side first (the
asks landed faster than the steps that wanted them); look at every
page before publishing; never chain a publish behind a pipe.

Since, the carried work as built (checked 2026-12-26):

- Particles: built in Saga 3 and the lane, not as a step of their
  own: `particles(...)` lines from `lib/View.xtl` (snow, smoke, fire,
  dust), a burst where a shot lands (a model beginning with `*`:
  dust for an arrow, fire, a splash for ice; `games/defense`), chimney
  smoke (`lib/Village.xtl`), the camp's fires and smoke
  (`lib/Camp.xtl`). No arrow is drawn in flight (unverified beyond
  `games/defense/README.md`).
- Figures: the walker, the towers and the enemies have clips (idle,
  walk, fire, hit) keyed on grouped rigid parts in `assets/Castle.xtl`,
  made through Blender; no armature or skinned rig is used. No crows,
  no ambling horse and cart (the cart is a still piece).
- Cloth: the kingdoms' banners (`banner-lowlands`, `banner-coast`,
  D62, D70) have an idle clip in which the cloth sways, keyed, not
  simulated; tents are still pieces.
- The river past the edge: done (D99, lane step 085). The wall past
  the edge: the hill fort's wall carried round its town (D101, lane
  step 087); elsewhere the wall still ends at the map's edge
  (unverified for every map).
- The winter camp as a world: done, a free roam on foot (D44,
  `world/camp.toml`); the town as a world: the city walked on foot
  (D35, D83, `world/city.toml`) and the village behind the wall
  (`lib/Village.xtl`).
- `docs/games.md`: not written. Sending unchanging lines once: not
  built (open in Saga 3's polish step, 020).

The steps as planned (the first six, and the seventh in part, were
done):

As recorded in the archive (`.agentrail-archive/the-look-*`), the
steps actually done were look-targets, terrain, materials, light,
page-chrome (not in this table), look-on (with water that flows: the
table's step 5 in part; reflections and foam unverified) and
world-view (the table's step 9 in part: the camera that walks and the
mode roam; the small world from a seed was not built then). The
table's particles, cloth, figures and look-docs, and a game-designs
step, were left pending when the saga closed.

The user, 2026-11-16: "go on to step 9, then start The look". Goal
(see The look, and A showcase): the scene there is stops looking like
boxes. Measured on two test scenes, the board (the bridge and the
walk) and one small world to walk through, by the frame rate on a
middling laptop, the size of the site, and captures the user compares
with what was asked for: less toy, more real; textures, light,
particles; and a town's life (smoke, cloth, carts, crows).

Most steps need the player (X_eTaL-extensions) or the asset library
(Bpy.xtl) to grow: each such step writes its ask first, with the
scene call it wants and a scene to test it on, and builds here what
can be built without it (the X_eTaL that writes the call, its
goldens, the flat picture's version).

| #  | Step slug     | Delivers |
| -- | ------------- | -------- |
| 1  | look-targets  | `docs/look.md`: the look wanted in the user's words and pictures, the two test scenes, the budgets (frames a second, bytes), the scene calls to add and who draws each; the asks written; a capture of each scene as it is now, to compare against |
| 2  | terrain       | the map's heights as one smooth ground (a mesh worked out in X_eTaL: slopes, banks, the river's bed), the tiles still the rules' grid; a `terrain` call; the flat picture unchanged |
| 3  | materials     | stone, wood, grass, cloth and water as textures made in Blender from X_eTaL's descriptions and carried by the pieces; walls, the gate and the bridge as built things, drawn (tiles from models); the size limit of a piece revisited |
| 4  | light         | a sun with shadows, sky light, ambient occlusion, tone mapping, fog with distance; `sun`, `sky`, `fog` calls; a time of day in the scenario |
| 5  | water         | a river that moves and reflects, foam at the banks and the bridge |
| 6  | particles     | a `particles` call: smoke from fires, grills and pots, dust at feet, splashes; described by the program, drawn by the player |
| 7  | cloth         | banners that wave and tent flaps that move, by a clip or by the player |
| 8  | figures       | a walker with proportions, a rig and a walk with weight; a horse and cart that ambles; crows that fly over (paths worked out in X_eTaL, as the neon city's cars are) |
| 9  | world-view    | a mode with a camera that walks or flies, and one small world from a seed to try it on (a street of the town, or the snow before the walls); `lib/View`'s world scene |
| 10 | look-docs     | the captures side by side with step 1's, the measures, the live demo, the retrospective, the next saga confirmed |

## Saga 3 -- defend-the-bridge (Castle Defense, first playable)  [ACTIVE, at step 17; the maintenance lane beside it]

As built (checked 2026-12-26; `agentrail status`): of the six planned
steps, 1 to 3 are done (saga steps 001, 002, 004) and 4 to 6 are not
begun (019 balance, 020 polish, 021 docs); step 017, both sides for
the other games, is the open one. Inserted at the user's asking and
done: snow (003), the castle map (005), saves (006), the village
(007), the defender's camera (008), the city maze (009), the front
door (010), the character (011), home and sides (012), the level
maps (013), the menu bar (014), difficulty and effects (015), the
attacker's side (016, D20), the war chest (018), music (022, 026,
D21), sound controls (023), the approach from the tower (024), the
debug panel (025, D23), the bridge troll (027, 029, D24) and
housekeeping (028). Since 2026-11-27 most work has gone to the
maintenance lane (D25), which has done some of what steps 4 and 5
planned (below).

| #  | Step slug       | Delivers |
| -- | --------------- | -------- |
| 1  | defense-rules   | `games/defense`: the mode `defense` (`Defending.xtl`) on the shared libraries: enemies walk the battlefield's road in waves, towers built on grass shoot the enemy furthest along in range (towers against enemies as one table), damage, armor, splash and slow, gold and lives, won and lost; towers, enemies and waves as data; scripted goldens (a level won, a level lost) |
| 2  | defense-view    | its view: enemies and towers as pieces on the lit battlefield, shots, a caption with gold, lives and the wave; choosing a tower and building by key and click; the page's third game; published |
| 3  | defense-pieces  | the three towers and three enemies as models made through Blender (textures; rigs where the walk needs them), arrows and fire as particles |
| 4  | defense-balance | many seeded games played headless; the five waves tuned; the level proven winnable by a golden and losable by neglect |
| 5  | defense-polish  | what playing it shows is missing: upgrades or selling, a wave preview, sound if the audio extension allows, the river and wall past the edge |
| 6  | defense-docs    | README, architecture, `docs/games.md` begun with this game as built, the retrospective |

As built, step by step:

- 1 [DONE] `games/defense/Defending.xtl`, `defend.toml`, `defense.xtl`
  with goldens won and lost; more levels since (`level-1.toml`, the
  storm `level-3.toml` with a branching road, D32; `hill-fort.toml`)
  and the attacker's mode (`Attacking.xtl`, `attack-1.toml`,
  `attack-2.toml`, D20, D48) and the AI's plan (`Opponent.xtl`, D74).
- 2 [DONE] playable in the page, built by click; the caption on lines
  of its own since (D95); the board seen from above or turned (D85).
- 3 [DONE] the towers and enemies made through Blender with clips
  (keyed grouped parts, no armatures); bursts where shots land, not
  arrows in flight. The still pieces are made by Sculta since D103;
  all pieces by Bob is planned (D104, D105).
- 4 [NOT BEGUN as a step] No program yet plays many seeded games of
  a level and tunes its waves. Related, in the lane: the headless
  checks that judge (`tests/invariants`, `tests/bots`, D58), the
  attack's measures and economy (D48, `games/defense/attack-check.xtl`),
  difficulty (D60), a pass bought for an unbeatable level (D79).
- 5 [PARTLY BUILT, in the lane] the river past the edge (D99) and the
  hill fort's wall round its town (D101) are done; upgrading or
  selling, a wave preview and smaller pictures (unchanging lines sent
  once) are not built; the towers' shots are still silent (F49 left
  open on the sound ask, lane step 071; the page plays only music).
- 6 [NOT BEGUN] `games/defense/README.md` exists and is kept current;
  `docs/games.md` is not written.

Goal: the research's first milestone, playable in the browser and at
the command line: one map, one road, three tower types (archer, fire,
ice), three enemy types, five waves.

Planned steps: generalize X_eTaL-games' `Defense.xtl` onto the shared
libraries as a mode (creeps on the road; towers against creeps and
shots against creeps as tables; gold, placing, upgrading; waves;
victory and defeat); the towers and enemies as data; their pieces
described in `assets/` with idle, fire, walk and hit clips; the
toolbar and wave display; many seeded games run headless to balance;
the level in the live demo; docs and retrospective.

## Saga 3b -- a-year (the campaign as a year and a hero's journey, D26)  [NOT BEGUN; its cast begun in the lane, D31]

Planned with the user 2026-11-27; its steps are written when it starts.

As built (checked 2026-12-26): no calendar, season machinery, Fall
battle, setbacks deck or journey arc exists in the code. Built ahead
of it in the maintenance lane: characters who talk (D24, D31, D68),
Grubb the threshold's guardian on the long bridge (D28, D43), a
prankster in the gate maze and a sarcastic guard at a camp (lane
steps 022, 023), the kingdoms' "why we fight" talks as data (D69,
`games/castle/talks.toml`), the market's merchant (D63); the city's
merchant and the dungeon's hint-giver are pending (lane steps 024,
025, stranded behind the cursor). The bridges already carry seasons'
names (summer, snow) and the storm has its weather and lightning
(lane step 065; lightning at will in the fields, D82). Lane step 003
(the storm bridge's visibility) is reserved for this saga. The
holiday flags (`world/holidays.toml`, D106, D107) are by flag, not by
a calendar.

1. The calendar: the world's day and season, moved by every place
   played; shown on the map and the home screen; goldens of a year.
2. The season machinery: a scene's weather, light and ground by
   season, through lib/View, for every mode.
3. The bridges as the year's battles: Winter (snow), Spring (showers:
   dark, lightning), Summer, and a new Fall (crisp nights, campfires);
   opened by the season.
4. Setbacks: a deck of story events (plague, storm, battle,
   espionage, famine, flood ...) dealt as the year passes, sweeping an
   attacker back from the keep or pushing a defender's line back;
   both sides' events, as data.
5. The hero's journey's arc over the year: the call, the threshold
   (the long bridge and its troll), trials and setbacks, the ordeal at
   the keep, the return; the story told at its turns.
5b. The journey's characters: a mentor and allies (hints,
   encouragement, praise) and tricksters and shadows (lies, stolen
   coins, insults, small annoyances), each a talk with its own
   strategy, met on the map and the road through the year.
6. Every place in its seasons: the city first, then the others.
7. Balance the year (it can be finished; setbacks hurt but do not
   trap), the README and the retrospective.

## Saga 4 -- rune-keep (first puzzles)  [NOT BEGUN]

Not begun. Rune Keep is on the realm's map as a placeholder venue
(`games/castle/castle.toml`, `venue.rune-keep`, kind `placeholder`,
`games/castle/Sketch.xtl`); no network, puzzle data or solver exists.

Goal: a handful of puzzles in the inner keep: activate colored runes
in the right order and route magical energy between towers, gates and
portals without overloading a circuit.

Planned steps: the network as matrices (nodes, links, colors,
capacity); evaluation by ticks to a fixed point, so timing puzzles
work; gates and state; the puzzle data format and a solver used by
the tests to prove each shipped puzzle solvable; the pieces (runes,
conduits, portals, glowing); ten puzzles of rising difficulty; docs
and retrospective. The mode protocol is revised here if a game
without a clock strains it.

## Saga 5 -- campaign-shell (the combined game, first version)  [PARTLY BUILT, differently: games/castle]

As built (checked 2026-12-26): the combined game came first, as
`games/castle` (Saga 3's castle-map step and after), not as this
saga. Built: the world state carried between places (`lib/World.xtl`,
`games/castle/play.xtl`); venues as data with what opens them
(`castle.toml`, `Venues.xtl`, `Unlock.xtl`); the realm's map
(`Atlas.xtl`, `world/realm.toml`) and the level maps as graphs that
grow (`Roads.xtl`, `levels.toml`, D40, D86); quests and achievements
(`Deeds.xtl`, `Ledger.xtl`, D41, D55); game slots, profiles and the
two kingdoms (`Front.xtl`, `Slots.xtl`, `Kingdoms.xtl`, D62, D66) and
the war between them (`War.xtl`, `Rally.xtl`, `Scoreboard.xtl`, D73,
D74); saves in the browser's storage. Differs from the plan: at the
command line nothing is kept (no save file); `world/zones.toml` lists
the five zones and six places more, but only the battlefield of the
five has a map; there is no Rune Keep, so no puzzle powers a level's
towers; a mini-game launched from inside a level is not built (the
nearest is a talk opened from a walk, D31); no `campaign/` directory
exists.

Goal: one game containing the first two. A world map of the five
zones; a short campaign in which a Rune Keep puzzle powers the towers
that a Castle Defense level then starts with; a quest that spans
both; save and resume in the browser.

Planned steps: world state and its changes; the campaign and level
data; unlocking; quests as conditions over world state and events;
saves (the browser's storage; a file at the command line); the world
map screen, the castle seen whole; a mini-game entry (a small
scenario launched from inside a level); the first campaign; docs and
retrospective.

## Saga 6 -- castle-defense-2 (the distinctive mechanic)  [NOT BEGUN]

Not begun: walls have no hit points, nothing is repaired, there are
no siege engines or flying units. Related and built otherwise: roads
that branch (D32) and the attacker's choice at a fork (D81), more
levels (the storm, the hill fort, D80, D101).

Enemies destroy walls and open new invasion routes: wall cells with
hit points, the road found again by the flood whenever a wall falls,
repair between waves, siege engines and dragons (flying units that
ignore walls), the outer walls and courtyard zones, more levels in
the campaign.

## Saga 7 -- castle-world (the castle from a seed)  [NOT BEGUN; parts built elsewhere]

Not begun as a saga. From seeds already: the village behind the wall
(`lib/Village.xtl`) and a city for each game (D83), the besiegers'
camp (`lib/Camp.xtl`), the rising towers of the winter camp (D44).
The two kingdoms' castles are map files, not seeded (D70,
`world/castle-lowlands.toml`, `world/castle-coast.toml`); the coast
castle on its crags is pending (D92, lane step 095). No camera rides
or flies between levels.

The whole castle and its surroundings worked out as arrays from a
seed, as the neon city is: terrain, cliffs, walls, towers and
dressing; the authored maps set into it; the camera riding and flying
over it between levels.

## Saga 8 -- dragonfire-tactics  [NOT BEGUN]

Not begun; a placeholder venue (`venue.tactics`) on the map.

Turn-based squads on the grid: turns and action points, heroes,
mages, archers and dragons, elemental terrain as cellular rules (fire
spreads, ice blocks movement, lightning chains, wind bends
projectiles), an opponent, tactics levels in the campaign.

## Saga 9 -- siege-automata  [NOT BEGUN]

Not begun; a placeholder venue (`venue.automata`) on the map.

Programmable defenses in three control modes: manual, rule-based
(conditions and actions chosen in the interface, kept as tables) and
programmed in X_eTaL itself (a tower's behavior as a function over
the table of creeps in reach). Programs are world state, so a defense
programmed here is the one a Castle Defense level runs. Challenge
levels scored against identical seeded waves.

## Saga 10 -- siege-engineer  [NOT BEGUN]

Not begun; a placeholder venue (`venue.engineer`) on the map.

Catapults, trebuchets and ballistae: ballistics for every shot at
once (angle, counterweight, projectile type), structures with
supports, damage and collapse, limited-ammunition puzzles, and siege
engines in the other modes using the same rules.

## Saga 11 -- shattered-kingdom  [NOT BEGUN]

Not begun. Walking on foot is built for other places (`games/walk`:
the battlefield, the camp, the city, the crossing, the fields; seen
through your eyes, D45) and the second maze is a raycaster
(`Passage.xtl`); there are no tunnels, digging, artifacts or portals,
and no world before and after the siege.

The castle walked in the first person: all five zones, tunnels and
secrets, artifacts and portals, digging, and the same world before,
during and after the siege, the zones as the earlier games left them.

## Saga 12 -- siege-commander  [NOT BEGUN]

Not begun; a placeholder venue (`venue.commander`) on the map. Built
otherwise: both sides of a siege (D20) and an AI that plans the other
side (D74), turn by turn over the kingdoms' places, not in real time.

Real-time strategy, attacker or defender: selection and orders,
groups and formations, elevation affecting sight, range and movement,
capturing bridges, breaching walls, opponents for both sides.

## Saga 13 -- desktop: three builds by the machine (D93)  [NOT BEGUN]

Not begun (checked 2026-12-26): no `detail.toml`, no
`GRAPHICS_COMMIT`, no `desktop/`. The design is written
(`docs/desktop.md`) and its asks filed, all open
(`docs/xetal-graphics-asks.md`). The lane's step 088 is done
(2026-12-17), but the lane went on (steps 089 to 097), so the saga
has not started.

Revised 2026-12-12 (D93; the design is `docs/desktop.md`): the web
build made light, the Tauri build as the fallback, and a native build
on X_eTaL-graphics as the full game. It was to run after the
maintenance lane's step 088. Steps, each TDD with the gate:

1. measure: the frame and tick times now (Chrome, Safari, the web
   views; X_eTaL natively at the command line for each mode), the
   machine floor candidates; recorded in `docs/desktop.md`.
2. detail-levels: `games/castle/detail.toml` (light, full, high) read
   and checked by X_eTaL; the scene's `detail(...)` line; the program
   drawing fewer particles and lights where it says; goldens per
   level; Settings' choice kept in the one store.
3. web-light: the Three.js player obeying the line (drawing scale,
   frames a second); `light` the web's default; the browser test
   checks the canvas size and frame interval.
4. pins: X_eTaL-graphics pinned (GRAPHICS_COMMIT) with the other four
   on one X_eTaL, the goldens run again; `just graphics` builds
   `xetal-xg`.
5. gx-scene: `lib/Gx`, the scene lines to `gx:` calls (models
   instanced, the ground's mesh, sky, sun, lights, sprays, fog, the
   eye); a golden of the calls as text; offscreen pictures of Defend
   the Bridge compared under a tolerance.
6. native-play: `games/castle/play.xtl` in `xetal-xg`'s window: events
   to the game's lines, ticks from frames, saves in the data
   directory; headless a scripted level played, a save written and
   read.
7. native-overlay: the flat picture laid over the world (the ask), the
   buttons drawn by X_eTaL, a click on the world worked out in X_eTaL.
8. native-look: the `high` level (shadows, bloom, many lights, far
   fog), textures and clips from the GLBs as the asks land; the coast
   (D92) and the river (F73) on it.
9. tauri: the Tauri build of the page (`desktop/`), storage in the
   data directory, `full` by default.
10. starter: the machine check, the fallback to Tauri, `--build` and
    `--detail`.
11. packing: D17's packed bundle and checked saves, the goldens on the
    packed builds.
12. release: installers by a workflow on each system (the native and
    Tauri builds and the starter in one), signing as the user decides,
    the preview against the full game as the user decides.
13. retro: the frame times of each build on each system, the asks'
    state, the retrospective.
## The look (asked for by the user, 2026-11-16; run as Saga 2, closed early)  [PARTLY BUILT]

The user, of the first live demo: "when will the quality of the game
be improved? better graphics? less sims-like, more realistic, better
textures, particle systems". Nothing in the sagas below does that:
they build games on the look Saga 1 ends with, which is the sibling
repositories' (flat colors, boxes, no light to speak of). The honest
answer is a saga of its own, and the proposal (2026-11-16) was to run
it next, before Saga 3, on the one scene there is (the bridge and the
walk), so every game after it is built on the better look and not
repainted later. What it would hold, each a step with its own measure:

- **Art direction first.** The reference picture (D18), or a few
  pictures of the look wanted, and one sentence of it. Without it
  "realistic" has no test.
- **Ground that is not boxes.** The map's heights as one smooth
  terrain (a mesh worked out in X_eTaL from the height matrix, slopes
  and banks, a river bed), the tiles still the rules' grid; walls and
  cliffs as built masonry and rock, not columns.
- **Materials.** Textures made in Blender from X_eTaL's descriptions
  (stone, wood, grass, cloth: procedural, baked into the `.glb`),
  with roughness and normals, so pieces are lit as surfaces. The
  256 KB limit a piece has (D13) goes up, or textures are shared
  files; a size budget for the whole site is set and tested.
- **Light.** A sun with shadows, sky light, ambient occlusion, tone
  mapping, fog with distance; a time of day in the scene.
- **Water.** A surface that moves and reflects, foam at the banks and
  the bridge's piers.
- **Particles.** A `particles` call in the scene (dust at feet,
  splashes, torch fire and smoke, later arrows' trails and impacts),
  described by the program, drawn by the player.
- **Figures.** People with proportions, a rig and clips made in
  Blender (walk cycles with weight), not five boxes.
- **A camera that can come down.** The isometric view stays the
  board; a nearer, perspective view shows the work.

Most of this is the player's (X_eTaL-extensions' board player: asks,
`docs/xetal-extensions-asks.md`) and the asset library's (Bpy.xtl:
bevels, textures, baking, rigs), with the scene vocabulary growing in
`lib/View`; the rules do not change, and the flat picture stays. The
measures: the frame rate on a middling laptop, the site's size, and a
capture the user compares with the reference. Open: how far
"realistic" goes (Open questions); whether it ran next was settled by
running it as Saga 2, closed early on 2026-11-16 ("start Castle
Defense now, do the look work as needed").

As built (see Saga 2, D13, D46, D47, D85, D99, D103 to D105):

- Art direction: `docs/look.md` (the targets, test scenes, budgets
  and calls). The references are the user's paintings in
  `docs/images/` (`block-bridge-far.jpg` and the other `block-*`
  pictures, shown on the places' cards); `castle-siege.png` (D18) is
  still not in the repository.
- Ground: `lib/Terrain.xtl` (the map's heights as one `terrain` mesh,
  the road worn to dirt, a band of ground round the map, ground to the
  horizon); walls, gate and bridge drawn from their models.
- Materials: five textures described in `assets/Castle.xtl` and baked
  by Blender (`assets/skins.py`) into the wall, gate and bridge; since
  D103 the still pieces are Sculta's (`assets/pieces-sculta/`), their
  textures laid on in the player by material name; Bob made the
  holiday pieces (D104, D106) and is to make every piece (D105).
  Piece sizes are checked by `scripts/check-assets.py` (256 KB, D13;
  512 KB and 4 MB together for Sculta's, D103).
- Light: `lib/Sky` (sun, sky light and haze from a scenario's hour,
  shadows drawn by the player); dark places lifted (D46) and a higher
  contrast setting (D47).
- Water: the river as a surface that flows and foams, running on past
  the board under the bridges (D99).
- Particles: `lib/View` writes `particles` calls: chimney smoke in the
  town (`lib/Village.xtl`), fire and smoke at the camp's fires
  (`lib/Camp.xtl`), bursts where shots land (`*fire`, `*smoke`,
  `*dust`, `*splash`, `*embers`). Falling snow is written but not
  drawn (an open ask, `docs/xetal-extensions-asks.md`). No arrows'
  trails.
- Figures: the walker and the creeps are Blender pieces with clips
  (idle, walk, hit; `assets/pieces/manifest.toml`); whether they have
  the proportions and weight asked for is unverified. No horse, cart
  that moves, or crows.
- Camera: the eye on foot (W A S D and the mouse) and the board seen
  from high above or turned (V, O; D85).
- Measures: the frame rate is still not measured on real hardware
  (`docs/look.md`); the site's size is budgeted there.

## A showcase: worlds to walk and fly (the user, 2026-11-16)  [PARTLY BUILT]

The user: the game is a showcase. It needs aspects, modes, games
within games, side quests and mini-games, and some of them are to be
like the procedural snow world (snowflow_demo-fork) and the neon city
(X_eTaL-extensions' three extension): worlds made from a seed that
are flown or walked through, with those demos' kind of interface,
dressed for the castle. The user's examples:

- **A siege in winter.** Trudging through snow toward the castle: the
  snow world's endless field, footprints pressed into it and their
  sound, with the walls ahead, the camp, the weather.
- **A medieval city from a seed.** The neon city's method (lots worked
  out as arrays, each building's size and skin a hash of its number
  and the seed, so another seed is another city) turned to a walled
  town: narrow crooked streets, a bazaar, a shanty town against the
  wall. Not modern: no neon, no ads, no billboards.
- **Life in it.** Smoke from fires, grills and boiling pots; banners
  waving, tent flaps moving; and, where the neon city has cars and
  flying cars, horse-drawn carts ambling by and crows flying overhead
  (the user, 2026-11-16).

What this changes in the plan, and what it does not:

- There are two kinds of view, and a mode says which it gives. The
  **board** (the isometric battlefield: tower defense, puzzles,
  tactics) and the **world** (a first-person or flying camera in a
  place made from a seed: the winter approach, the town, later The
  Shattered Kingdom's castle). Both are scenes X_eTaL writes and a
  player draws; `lib/View` grows a world scene beside its board
  scene, in the vocabulary the city already has (`boxes`, `model`,
  `fleet`, `lamps`, `fog`, `steam`, `fly`) plus what the castle
  needs: smoke, cloth that moves, terrain from heights, snow that
  takes a footprint.
- A world is still a mode (`lib/Mode`): its state is the seed, where
  you are and what you have found; its events are ticks, keys and the
  pointer; its outcome is what you found or reached (a side quest
  done, a way into the castle seen). So a walk through the bazaar is
  a mini-game of the campaign like any other, and what a board game
  changes (a wall breached, a gate opened) is there to be walked up
  to.
- The generators are arrays, as the siblings' are, and the same
  castle underlies both views: the town outside the walls and the
  battlefield are one map at two scales.
- It leans on the same work as The look (terrain, materials, light,
  smoke and other particles, a camera that comes down), so that saga
  comes first and should be planned with these worlds as its targets,
  not only the board.
- Where the siblings' code is general (the snow field, the city's
  lots, the walk and fly controls), it is used by pin and asked for,
  not copied (D11, D12): asks of X_eTaL-extensions and of
  snowflow_demo-fork's libraries.

Proposed order, for the user to change: The look, with the board and
one small world as its two test scenes; then Castle Defense's first
level; then the winter approach and the town as worlds of their own,
before the larger games. The Shattered Kingdom (game 6) becomes the
sum of these worlds, not a late start from nothing.

As built (see D33 to D35, D44, D80, D83, D94): the order was kept
(The look in part, Castle Defense, then the walks). The worlds are
walked, not flown, on the board's player with an eye (`games/walk`:
`Roaming.xtl`, `roam.toml`, the mode `roam`), each a mode with an
outcome:

- The siege in winter is the winter camp (`games/walk/camp.toml`,
  `lib/Camp.xtl`): snow on the ground and in the sky, tents and fires
  with smoke, towers rising as you roam (D44). No footprints, no
  endless snow field, nothing from snowflow_demo-fork.
- The town from a seed is `lib/Village.xtl` (houses, halls, a row of
  market stalls, watch towers and the keep along winding streets, from
  a seed), walked as the city (`games/walk/city.toml`, D35), a new
  city each game (D83), with finds (D94); the hill fort has its own
  town (D80). No shanty town. The venue "The town" on the castle's
  map is still a placeholder (`games/castle/castle.toml`).
- Life: chimney and camp smoke, the kingdoms' banners swaying (their
  `idle` clip, D70). Tent flaps, carts that amble and crows are not
  built.
- The Shattered Kingdom is not begun.

## Inside the castle: the maze and the dungeon (the user, 2026-11-16)  [PARTLY BUILT; the maze as the campaign's map SUPERSEDED by D40]

The user wants two games of X_eTaL-games reused and made the castle's:
its Maze (a maze seen from inside, `games/maze`, `Walls.xtl`, with a
mini map; and its Raycaster, `Rays.xtl`, the same idea with smooth
movement) and its Dungeon (a top-down rogue-like, `games/dungeon`,
`Crawl.xtl`: monsters that come after you, potions, gold, a way out).
The user's design:

- **You enter the castle and the portcullis shuts behind you.** You
  cannot go back. You are in a maze, seen through your own eyes, with
  a mini map of what you have seen.
- **The maze is how you get to the games.** Its exits lead to the
  next games; finding one starts it.
- **One exit goes down a stair.** At the bottom is a door; through it
  the game changes to the dungeon, seen from above. You fight
  monsters for treasure and look for the way out, which leads to the
  next game (one of this plan's).

How it fits:

- **The maze is the campaign's map.** The plan had a campaign shell
  as a graph of levels (Saga 5); the user's maze is that graph as a
  place: a node is a room or an exit, an edge a passage, and which
  exits are open is the world state (a game won opens the next). So
  Saga 5 becomes the maze, and the abstract world map is not built.
- **Both are modes** (`lib/Mode`), each with an outcome. The maze's
  outcome names the exit taken, which the campaign turns into the
  next scenario; the dungeon's is treasure (the world's
  `resource.gold` and what it buys in the other games), what was
  killed, and the exit found.
- **Two views that exist.** The maze is a world seen through an eye
  (`lib/View`'s eye, as the battlefield on foot is), its walls and
  floor a scene the 3D player draws, with stone from the pieces'
  textures and torches for light and smoke; the mini map is the
  mode's flat picture, shown in a corner. The dungeon is a board seen
  from straight above (a `camera` call looking down), or the flat
  picture alone.
- **Reuse, by pin and by ask** (D11, D12, the user: reuse, do not
  rewrite): `Walls.xtl` (the maze carved from a seed, what is seen
  from a place), `Rays.xtl` and `Crawl.xtl` (on X_eTaL-games'
  `lib/Ecs`) are that repository's rules libraries, each written for
  its own page and protocol (`n_ew`, `m_ove`, `l_egal`, `s_tatus`,
  `v_iew`). A mode here wraps one: this game's events in, its state
  kept, its view given as a `lib/View` view. Where a library's shape
  does not allow that (it draws its own picture, reads its own TOML
  from its own directory, rolls with `r_oll!`), that is an ask of
  X_eTaL-games (`docs/xetal-games-asks.md`, to be started), not a
  copy edited here.
- **What is new for the castle**: the portcullis and the stair as
  scenes; exits that are doors into other modes; the dungeon's
  monsters and treasure as castle things (rats, guards' ghosts, the
  armory); what treasure buys.

Order, proposed: after Castle Defense's first level, the maze with
two exits (back out to the battlefield games, and down to the
dungeon), then the dungeon, then the other games as exits are added.
That makes the castle one place to walk into as soon as there are two
games, which is what the user asked the showcase to be.

As built (2026-11-17, commit 4d1cd9a; see D36 to D38, D52 to D54,
D77, D78, D79, D84, D87, D88): the three are modes in `games/castle`
wrapping X_eTaL-games' libraries used as they are at the pin: the
gate maze (`Warren.xtl`, Walls, `maze.toml`), the dungeon
(`Depths.xtl`, Crawl, `dungeon.toml`) and the second maze
(`Passage.xtl`, Rays, `raycaster.toml`). What differs:

- They are not the campaign's map: the campaign is the castle's map
  and each side's level map (`Roads.xtl`, `levels.toml`, D40), on
  which the gate maze, the dungeon and the second maze are levels
  joined to the others. A maze has one way out (D36), an outcome; its
  exits are not doors into other modes.
- Each draws its own picture (`vw:d_rawn`, flat), not a 3D scene
  through the eye; the second maze has the castle's stone and a
  chaser (D38, D87).
- Treasure: the dungeon's gold comes out with you, and its gear and
  tokens are spent in the next siege (D37, D78); the gate maze's dead
  ends hold finds (`maze.toml`, D84) and the market's gear is used in
  the second maze (D88). The monsters are X_eTaL-games' (rats,
  goblins), not guards' ghosts.
- The portcullis and the stair are words on the venues' cards
  (`castle.toml`), not scenes. The dungeon's card shows its painting
  (`undercroft.toml`, `block-damp-torches.jpg`).
- No ask of X_eTaL-games was needed so far: `docs/xetal-games-asks.md`
  was never started (asks of X_eTaL-games' `lib/` go in
  `docs/xetal-libraries-asks.md`). The three take their chance from
  the program's seed, not `lib/Rng`, and their generated levels are
  not proven completable by a golden here (rule 9; owed, unverified
  whether `tests/invariants` now covers it).

## Weather, and the bridge between games (the user, 2026-11-17)  [PARTLY BUILT: snow and lightning; rain, cloud and fog not begun]

**Weather.** The user: "consider adding weather effects, like snow
first, lightning later, rain, clouds, fog". It is the sky's idea
again (`lib/Sky`: a scenario says an hour, X_eTaL works the light out,
the scene carries it): a scenario says its weather, and a library
works out what falls (particles: snow, rain), what lies (the terrain's
second texture: snow), what the sky and the haze are, and, for a
storm, when the lightning strikes (from the seed, so a replay storms
the same). Order: snow (which the siege in winter needs), then rain,
cloud and fog, then lightning. Weather that is only seen first;
weather that changes a game's rules (snow slows, rain puts out fire,
fog shortens a tower's reach) is a rule of that game, added after.

As built: snow (2026-11-17, commit 3b4f109): a scenario says
`weather = ["snow 0.8"]`; `lib/Sky` gives the snowing sky, the ground
takes snow's texture, and the falling flakes are written as
`particles('snow')`, which the player does not draw yet (an open ask,
`docs/xetal-extensions-asks.md`). Used by the snow bridge
(`games/defense/defend.toml`), the snow siege (`attack-2.toml`), the
winter camp and the battlefield on foot. Rain, cloud and fog as
weather are not begun: the storm bridge (`level-3.toml`) is dusk and
dry (F57 found it never had weather; F9 is kept for the year saga's
showers, D26). No weather changes a rule.

**Lightning** came first where it was needed (F2, maintenance step
002: the fields at dusk were too dark; the user's answer, lightning
that now and then shows the field). `lib/Sky`'s storm: a scenario
says `lightning = ["least 4", "most 10", "strength 0.8"]`
(`md:l_ightning`, checked), the seed draws each gap between the least
and the most (Rng stream 7), and a strike is one flash, as bright as
the strength, fading over 0.4 s. For players sensitive to flashing
light: never two strikes closer than 3 seconds (`sk:apart`: a least
under it is the scenario's error), one flash a strike, so never more
than three flashes a second; the strength is the one number a
high-contrast setting (F22, step 015) would scale. A view carries a
flash as a `!` model: its light's calls written after the stage's
(the player counts the later line, and the stage's comes back when
the flash's line goes), and a cold white wash over the flat picture.
No thunder yet: the page's music player plays only the music's
phrases and bridges, not a one-shot sound. Since D82 lightning can
also be called with L (`summon`), with a lantern, in the fields
(`games/walk/fields.toml`); no other scenario has lightning.

**The bridge.** The user's picture, `block-bridge-far.jpg`: a long
mossy bridge of stone blocks over a chasm of waterfalls under a storm,
its far end small in the distance; asked: how can it be the bridging
part between the sub-games? Three uses, cheapest first: the scene a
game shows when it ends and the next begins (what was won, where you
go), drawn by the program in its own picture; the same bridge as a
short walk through an eye, the far end the next game, mist and
lightning round it; and the art reference the plan has lacked (D18):
weathered stone, moss, storm light, deep haze. It also says where the
castle stands: across a chasm, and Defend the Bridge is fought on a
bridge like this, not a plank over a stream. The picture is the user's to publish (2026-11-17) and is
`docs/images/block-bridge-far.jpg`: the art reference (D18) until the
first one named there is added.

As built (2026-11-17, commit 70ceb4c; D100): the long bridge is a
walk (`games/walk/crossing.toml`, the venue "The long bridge", won at
the gate), with the bridge painting on its card before it
(`games/castle/Overture.xtl`); every place whose scenario names a
painting has such a card. The walk has no mist or lightning
(unverified whether it crosses a chasm in its map). A scene between
games showing what was won is not built: a game ends back on the
map. Defend the Bridge is still fought over a river.

## Levels, three walkers' views, and landmarks (the user, 2026-11-17)  [PARTLY BUILT: levels and the three games; landmarks not begun]

**Castle Defense needs levels**: "some with grass, some with snow,
some with violent thunderstorms". A level is a scenario (data): its
waves, its start, its hour and its weather; the map may be the same
battlefield or another. So: a list of levels in the game's data, the
played program going from one won to the next and carrying the gold
kept (the world state: the first real link between two plays), and
the weather each needs: grass (done), snow (done but for the flakes),
then rain and a storm with lightning (not done: a darker sky, rain as
particles, a flash and a clap timed from the seed).

As built (see D40, D46, D48, D80, D101): the levels are venues of
`games/castle/castle.toml` on each side's level map
(`games/castle/levels.toml`, D40), not a list the program walks in
order: Defend the Bridge in summer (`games/defense/level-1.toml`), in
snow (`defend.toml`) and in the storm (`level-3.toml`: dusk, lifted
by D46, no rain or lightning), the hill fort on a map of its own
(`hill-fort.toml`, D80, D101), and the attacker's sieges in summer
and snow (`attack-1.toml`, `attack-2.toml`, D48). The gold kept is
carried in the world (`resource.gold`, added to a level's start in
`games/defense/Defending.xtl`). Rain and the storm's lightning are
still not done; the flakes still do not fall (see Weather).

**The bridge art** is not in the game yet (the user asked where it is
used): it is the reference picture in `docs/images/`. Its first use
is the scene between two levels or two games (what was won, where you
go next); see Weather, and the bridge between games. (Since
2026-11-17 it is on the long bridge's card; the scene between games
is not built.)

**Three games of X_eTaL-games are to be reused**, not two: the Dungeon
(top-down), the Maze (stepped, a drawn view from inside) and the
Raycaster (smooth, walls cast as columns). "The two mazes look
different (and should remain distinct)": each keeps its own way of
seeing, and each is a mode in the series of connected games. Done:
the gate maze, the dungeon and the second maze (see Inside the
castle), each drawn as its original is.

**Landmarks in both mazes**, so that a place can be known again:
torches of different kinds and states on some walls (bright, dim,
extinguished, missing: an empty bracket), and others that stay where
they are in each room or section: paintings, cobwebs. They belong to
the maze's data (which wall of which cell has what, made from the
seed with the maze, and kept), are drawn by each maze's own view, are
on the mini map only once seen, and can matter to play later (a torch
lit or put out is a state; a dark section is harder; a painting can
be a clue). In X_eTaL-games' libraries a wall is a wall: landmarks are
an ask of that repository (a wall's decoration as data its views
draw), and the castle's modes supply the decorations. Not begun: no
maze has landmarks and the ask was not written (the gate maze's card
names torches, paintings and cobwebs, `castle.toml`, but none is
drawn; it has a glow near the way out, D36, and finds, D84).

Order, proposed: Castle Defense's levels next (they need only what
exists, plus rain and lightning); then the series: the gate, the
first maze with its landmarks, the stair down to the dungeon, the
second maze beyond it; the bridge scene between each. As it went:
the levels and the three games were built (the storm without rain or
lightning), joined on the level maps; the gate, the stair, the
landmarks and the bridge scene between them were not.
## The castle as one game: venues, a map, and what is made from a seed (the user, 2026-11-17)  [PARTLY BUILT]

State (checked 2026-12-26 against the code and the sagas' records):
the framework, the places taken and walked, the idle games, the menus
and the approach are built (`games/castle`, `games/walk`,
`games/defense`); each item below says its state. Not begun: the ways
between the games as doors in the world, both sides of the mazes, the
dungeon and the city (Saga 3 step 17; the lane's step 097), the
treasury's upgrades, golden coin and prestige, Rune Keep and the four
new games (placeholders still), and the castle's levels made from one
seed (Saga 7).

The user: "maybe we need schematic placeholders for a more well
connected game that has clear ways to navigate from sub-game to
sub-game. We can flesh out graphics and effects later. Suggest an
uber map (possibly hidden or gradually revealed, of all the
parts/venues/games). We need an overall, extensible plan/framework to
start with all the game types mentioned in the planning so far and a
way/place to add more." And then: "level-set, the maps/mazes etc
should be procedurally generated from a seed. The TD game needs a
large village and/or castle buildings behind the gate visible during
play, with waving flags. Once you get through the gate we need the
medieval version of the neon city to navigate through to find
entrances to other mini games."

The framework (`games/castle`, Saga 3's castle-map step):

- **Venues are data.** `games/castle/castle.toml` lists every game,
  level and place: its title, the mode that plays it and its scenario,
  where it is on the realm's map, the venue whose winning makes it
  known, what it needs of the world state, and what it is about. A
  game is added by adding a venue.
- **A placeholder mode** stands for every venue not built: it says
  what the place will be and can be completed, with a real outcome,
  so the whole castle can be gone round, and tested, before its games
  exist. Building a game is changing a venue's kind and scenario.
- **The map is a mode** over a small map of the castle and its
  country (`world/realm.toml`): venues appear as they become known;
  one that is open is entered by a click; a locked one says what it
  needs.
- **One program** shows the map, plays the venue chosen, applies its
  outcome to the world state and comes back. That is the link: the
  gold kept at the bridge is the next level's to spend; a bridge held
  opens the crossing.

  [DONE] As built (defend-the-bridge step 005, castle-map): venues in
  `games/castle/castle.toml`, the placeholder mode `Sketch.xtl`
  (`placeholder`; still The town, Rune Keep, Dragonfire Tactics, Siege
  Automata, Siege Engineer and Siege Commander), the realm's map
  `Atlas.xtl` (`map`, over `world/realm.toml`), the program
  `games/castle/play.xtl`. Differs: since the menus (below) and D40
  players travel by each side's level graph (`Roads.xtl`,
  `levels.toml`); the realm's map is the debug overview (D shows and
  opens every place).

- **Experience, quests, achievements, and a board** (the user,
  2026-11-17: "in addition to gold during TD game, we need some
  overall score, like XP, and or quests completed (or both)";
  "achievements (and a board showing unlocked/achieved
  achievements)"). Winning brings experience (`resource.xp`: 10 a
  wave and 2 a life left at the bridge, 15 for the gate on foot, 2
  for a placeholder). Deeds are data beside the venues: quests, known
  from the start, and achievements, hidden until earned; each a
  condition on the world's names and an experience of its own. The
  program awards them after every game; the map shows gold and
  experience and says when deeds are new; the hall of deeds, a venue
  known from the start, shows them all.
  [DONE] As built: `games/castle/Deeds.xtl` (the awarding),
  `Ledger.xtl` (the hall, `board`), the deeds in `castle.toml`; since
  D41 the hall has sections (Common, Defender, Attacker) and the
  attacker's deeds, D55 a siege's marks, D73 a scoreboard
  (`Scoreboard.xtl`). The experience of other places as built: 20
  for either maze, 25 for the dungeon, 5 for the treasury.

- **The village behind the wall** (the user, 2026-11-17: "there is
  nothing past the wall/gate. There should be a sprawling village
  around castle buildings, towers, a keep ... the neon-city
  equivalent"; "the village needs to be the same on the main screen
  (main menu) same seed"). `lib/Village` lays a village out from a
  seed, a width and a depth alone, about the gate (houses, halls and
  market stalls along winding streets, watch towers, a keep), so one
  line in a scenario (`village = ["seed 7", "wide 34", "deep 20"]`)
  is one village behind every map: the castle's map and the
  battlefield show the same one. It is scenery so far (models stood
  many times, chimney smoke). Still to do: snow on its roofs, flags
  that wave, walking its streets.
  [PARTLY BUILT] As built (step 007, village): `lib/Village.xtl`, its
  chance through `lib/Rng`. Its streets are walked since the city
  (below; D35, D83); the hill fort has a town of its own (D80, D101).
  Not built: snow on its roofs (none found in `assets/Castle.xtl` or
  `lib/Village.xtl`); its watch towers' flags do not move (the `watch`
  piece has no clips). Banners that sway (an `idle` clip) exist on the
  two kingdoms' castles (`lib/Castles.xtl`, D70), not yet shown in a
  siege (D92, D102).
- **The siege cart** (the user, 2026-11-17: "the creeps appear out of
  thin air. Better: have a siege engine (a cart with sides?) that
  they emerge from"): a war wagon stands at the start of the road in
  Castle Defense, its open end and ramp toward the road.
  [DONE] As built: the `cart` piece (`assets/pieces/cart.glb`); since
  D29 it holds sixty creeps (the attack scenarios' `cart 60`).
- **Ways between the games, proposed** (the user asked how one gets
  to the city, the rogue-like and the two mazes; not yet decided by
  the user): the gate reached on foot opens onto the same village at
  street level, whose doors and stalls are the games' entrances; the
  gatehouse door is the first maze (the portcullis drops); a stair
  down from the maze is the dungeon; an exit from the dungeon is the
  second maze. The map stays as the overview and the debug jump.
  [PARTLY BUILT, as order only] Still not decided by the user (no
  decision in the register). What is built is the order in which the
  places become known (`castle.toml`'s `from`: the long bridge, then
  the city, the gate maze, the dungeon, the second maze), not doors in
  the world: every place is left back to the side's level graph
  (`play.xtl`, `Roads.xtl`), and the city ends at the keep's door.

- **Breadth before polish** (the user, 2026-11-17: "pick a path that
  reveals more parts of the game, even if each is not
  polished/finished"; then, of the order below, "go on in that
  order"): the gate maze, the dungeon and the second maze (X_eTaL-games'
  maze, dungeon and raycaster, used as they are through a mode each:
  `Warren`, `Depths`, `Passage`); the city inside the gate; the winter
  camp; the long bridge; the treasury (the Idler); Rune Keep; then the
  four new games. The three taken games draw themselves (lib/View
  `vw:d_rawn`: a picture shown as it is, flat), look as their
  originals do, take their chance from the program's seed (not
  lib/Rng), and have no landmarks yet; their generated levels are not
  yet proven completable by a golden here (rule 9; owed).
  [PARTLY BUILT] As built: the three taken games, the city, the camp,
  the long bridge and the treasury (each below); Rune Keep and the
  four new games are not begun (placeholders in `castle.toml`). Since
  then the gate maze and the second maze take their chance through
  `lib/Rng` (`Warren.xtl`, D36; `Passage.xtl`, D38) and are proven
  completable by solver goldens (`maze-check.xtl`, `chase-check.xtl`);
  the dungeon (`Depths.xtl`) still uses X_eTaL-games' own chance, and
  no solver golden for its way out was found (`gear-check.xtl` sets
  you down beside it): rule 9 still owed there. Landmarks: none found.

- **The city inside the gate, first version**: the village of the same
  seed stood on a map of its own (`world/city.toml`; the scenario's
  village says `south 22`), walked with the on-foot game from the
  gate to the keep's door; houses, halls, towers and the keep stop you
  (`vg:b_locked`), stalls do not. On the castle's map it comes after
  the long bridge and before the gate maze. Owed: doors and stalls as
  the entrances of the games, carts, crows, people, a caption of its
  own; the tick there costs more than the budget.
  [SUPERSEDED by the city-maze step, D35, D83, D94] As built: the city
  is a maze of the village's houses (below, Menus), walked with
  `Roaming` (`games/walk/city.toml`: `south 21`, `vary`, `ways 8`, a
  city for each game with shortcuts, D83), its buildings stopping you
  short of their walls (D35), finds, rats and dogs in its dead ends
  (D94); the holiday pieces stand in it while the flag is on (D106).
  Its tick is held within the 50 ms budget by
  `tests/invariants/budget.xtl` (D58). Still not built: doors and
  stalls as the games' entrances, carts, crows, people.

- **The winter camp, first version**: `lib/Camp` lays a camp out from
  a seed (cook fires either side of the road, a ring of tents about
  each, a banner by each, the cart), on `world/camp.toml`, in snow,
  late in the day; walked with the on-foot game from the south to the
  palisade's gate; tents and fires stop you. Owed: banners and tent
  flaps that wave (a piece's clip needs the time each tick, which
  scenery lines do not carry), crows, people, falling snow (the
  extensions ask).
  [DONE, changed by D44, D60] As built: `lib/Camp.xtl`,
  `games/walk/camp.toml`. Since D44 it is a free roam among towers
  that rise and shoot, the attacker's first level, its difficulty by
  D60. The owed items are still owed: the banners do not wave, no
  crows or people, and falling snow is still an open ask in
  `docs/xetal-extensions-asks.md` (the ground, sky and haze are
  snow's).

- **The long bridge, first version**: a card first (`Overture`, the
  mode `card`: the bridge painting, `docs/images/block-bridge-far.jpg`,
  the user's own, served to the page as `art/`), then the walk across
  a long bridge over the river (`world/crossing.toml`, late in the
  day) to the castle's gate. Owed: the chasm and cliffs of the
  painting, the storm (rain, lightning), and the painting used again
  between other games.
  [DONE, its owed items partly] As built: `Overture.xtl` (`card`),
  `games/walk/crossing.toml`, `world/crossing.toml`; since D28 and
  D43 the bridge troll (`troll.toml`) gates it (`fact.troll-way`).
  The chasm, cliffs and storm on the bridge are not built (no
  `lightning` in `crossing.toml`); lightning was built for the fields
  instead (`games/walk/storm.xtl`, D82). Cards of other paintings
  open the city, the fields and the dungeon; the bridge painting is
  used again behind the war chest (`warchest.toml`).

- **The treasury (the Idler), first version**: `Hoard` (the mode
  `idle`, `games/castle/treasury.toml`): coins by the second, mints
  that make them faster (each dearer), carried out as gold; the mints
  are kept in the world. "While you play elsewhere" is counted in
  places won since the last visit (time enters only as ticks, D6), not
  in hours away. (Since D30 coins come only from the places won; since
  D57 they come in by the second again, up to the visit's.)
  [DONE] As built: `games/castle/Hoard.xtl`, `treasury.toml`; since
  D27 hidden until the first bridge is held, unlocked on a card
  (`Unlock.xtl`), and since D59 a coin on the level maps.
- **The treasury as an idle game** (the user, 2026-11-18, asking what
  else from Cookie Clicker could be had, then "y, go" to the order
  proposed): a ladder of things to buy (mint, counting house, merchant
  fleet, royal bank, each opening at five of the one before), coins
  struck by hand, renown (every deed makes the coins come faster),
  relics found in the other games (each better at one thing: cost,
  rate, the coins waiting, a strike). Still to come, in that order:
  upgrades and a golden coin (chance from the seed, lib/Rng), then
  prestige (give up the treasury for a lasting multiplier). All of it
  is data in `games/castle/treasury.toml`.
  [PARTLY BUILT] As built: the ladder, coins by hand, renown and
  relics (commit "the treasury grows", `treasury.toml`). Not begun:
  upgrades, the golden coin and prestige (none in `Hoard.xtl` or
  `treasury.toml`, nor in the git log).
- **The war chest, the attacker's idle game** (the menus decision
  below: "the attacker gets a war chest of its own"): `Warchest` (the
  mode `chest`, `games/castle/warchest.toml`) is Hoard's game on a file
  of its own, not a copy: `Hoard` now reads from its file what it
  keeps in the world (`keep`: `idle` for the treasury, `chest` for the
  war chest), its painting, the word for what comes in, the hand
  action's key and the words its picture says, so the two never share
  a world name. The chest's ladder is foragers, raiding party, siege
  workshop, mercenary company and war council (doubles; opens at three
  companies); R raids by hand; deeds raise war banners; trophies come
  from the gate walked, the dungeon and the two mazes. Its outcome
  marks the places won so far seen (`chest.seen`) itself, so the
  castle's program needs only its dispatch line. Gold reaches the
  other games through the world: both idle games' outcomes
  bring `resource.gold` (since D57 they set it, the coins being your
  gold), `md:a_fter` puts it in the world, and Castle
  Defense starts a level with the world's gold (a golden: 7 + 10 + 10
  = 27; since D30, a place won: 7 + 15 + 20 = 42; since D57, half a
  minute watched in each: 7 + 45 + 60 = 112). It was the attack
  road's last place (`levels.toml`), where the treasury stood with its
  attack version coming.
  [DONE] As built (step 018, attacker-idle): `Warchest.xtl`,
  `warchest.toml`. Differs since: neither idle game is a level of a
  road any more; the war chest is unlocked by the first bridge
  stormed (D27) and is a coin on either side's level map (D59).
- **The look wanted, a second reference** (the user, 2026-11-17: "for
  example of the kind of improved graphics I want the game to have"):
  a painted bazaar below a castle (`docs/images/block-castle-bazaar.jpg`;
  the user's images are text-to-image work of the user's own, 2026-11-18). What it
  asks for, against what the game draws now: a tall castle of many
  spires on a rocky crag, mountains and forest beyond, mist and sun
  rays; a street of tents and awnings in many colors, hanging rugs,
  lanterns, sacks and pots; crowds of robed people, camels and
  donkeys; banners on every tower.
  [REFERENCE; its look not built] The painting is used as a painting:
  behind the attacker's level map (`Roads.xtl`) and the market
  (`market.toml`). The 3D city does not yet look like it; the castle
  on its crag is the lane's next work (D92, the coast castle).

- **The paintings in the game** (the user, 2026-11-18: add the keep
  and the treasury paintings "to images used in this game (or to be
  turned into 3D models or procedural views)"): `docs/images` now
  holds the bridge, the keep and the treasury (`docs/look.md`, The
  paintings). A walk's scenario may name one (`art`): the castle shows
  it on a card before the walk (the bridge before the crossing, the
  keep before the city), and the treasury's picture lies over its
  painting. Each is also the brief for the models and generated views
  that should come to look like it.
  [DONE as cards and backdrops] As built: `art` in `city.toml` (the
  keep), `crossing.toml` (the bridge), `fields.toml` (the view from
  the tower), `undercroft.toml` (the damp torches); `picture` in
  `treasury.toml`, `warchest.toml` and `market.toml`; the keep behind
  the defender's level map. No model or generated view made to look
  like a painting was found.

- **Menus, characters and sides** (the user, 2026-11-18, asking for a
  revamp of the main menu, then "yes to all" to the proposal):
  - The flow: a splash screen; profiles (each named, each its own
    save; a new name typed in the game); a character for the profile;
    home; the side for the session (defend or attack) and the
    difficulty (novice, easy, normal, hard, impossible; novice cannot
    lose; harder brings more XP); a level map; a menu bar always there
    (home, hall of deeds, settings, help, leave).
    As built (games/castle/Menu.xtl, pinned by front-check and
    road-check): the bar is drawn by X_eTaL along the top of every
    front-door screen and of the road of levels; its keys are H, D, S,
    ? and Q (letters the page gives; while a name is typed they are
    the name's, and the bar is clicked). Help is an overlay closed by
    the next key or click. The road leaves through the outcome
    (`menu.go`: 2 the hall, 3 settings, 4 the profiles), which the
    castle's program follows; it opens the front door at a profile's
    settings by `front.home.NAME` 2. Settings is a list: default
    difficulty, pronouns, title, cloak, the music's volume
    (`settings.music`, 0 to 10, 6 when never set) and mute
    (`settings.mute`, 0 or 1), both in the front door's outcome so
    the profile keeps them; the music player reads those two names.
    The page passes the key ? through (web/static/app.js).
    Since D90 the sound is one for the whole game, not a profile's:
    the save's `sound.music` and `sound.mute`, `front.toml`'s `sound`
    (volume 1, muted) when none is kept; Settings show and set it.
    Since D66 the front door also has game slots (`Slots.xtl`) and a
    kingdom to serve (`Kingdoms.xtl`, D62); D22 a settings panel
    that pauses play.
  - Callings: Soldier, Merchant, Spy, Thief, Witch/Warlock (the title
    the player's choice: Witch, Warlock or Mage), Engineer and Herald.
    Each gives a small bonus on each side, as data. Any calling plays
    either side.
  - A build on a seven-step slider from masculine to feminine, and
    pronouns chosen apart from it (he, she, they).
  - Two level maps, one road a side, numbered in order (the
    defender's out from the keep, the attacker's in from the camp),
    tutorial and easy levels open; the numbered map of venues stays as
    the novice and debug overview.
  - Every game has both sides: Castle Defense (towers, seen from
    behind the wall looking out; or creeps and waves against a
    scripted defender, seen from the camp toward the castle), the
    mazes, the dungeon, the walks, and the idle games: the treasury is
    the defender's; the attacker gets a war chest of its own. Gold
    from either is spent in the other games.
  - The city becomes a maze of its houses: you start at a house and
    find the way to the keep; the wall you came through stands behind
    you.
  The defender's view is the map turned half round (a scenario's
  `facing = ["out"]`, lib/World `w:t_urned`): the same camera then
  looks from behind the wall out at the road, and the flat picture,
  clicks and the 3D view agree; the village stands on the far side of
  a turned map's gate. Castle Defense's three levels face out.
  The city is a maze of its houses (lib/Village: a sidewinder maze
  carved from the seed, houses on its closed blocks, stalls along the
  wall's street, towers at the corners, the keep in a square at the
  north); the same village stands behind the wall everywhere. You
  start at the street farthest from the keep's door, facing the way
  on; the wall with its gap is the city map's south edge; a solver
  golden proves the keep reachable (53 steps for seed 7).
  The steps, in order: defender-camera, city-maze, front-door,
  character, home-and-sides, level-maps, attack-defense,
  sides-everywhere, attacker-idle.
  [PARTLY BUILT] As built: all those steps are done (defend-the-bridge
  008 to 016 and 018; the menu bar 014 and the effects 015 inserted)
  but sides-everywhere (step 017, still pending). The callings,
  pronouns, titles and cloaks are `front.toml`'s; the build is a
  seven-step slider (`Front.xtl`); the callings' advantages are data
  in `world/callings.toml` and grow with experience (D61, D65).
  Differs: the level maps are a graph that grows, not numbered roads
  (D40), with no numbers shown (D49, D51), and are the kingdoms' lands
  (D72); the attacker's Castle Defense is the mode `attack` (D20).
  Both sides are built for Castle Defense and the idle games, and the
  walks have the attacker's camp and fields; the gate maze, the
  dungeon, the second maze and the city play the same for either side
  (step 017; the lane's step 097, their stories by side, D102, asks
  the user's design first). The city's walk is now 35 to 97 steps,
  a city for each game (D83), not seed 7's 53.

- **Difficulty and callings in the games** (the user's menus,
  2026-11-18; built 2026-11-21): a game's effects are data. Castle
  Defense's scenarios name `games/defense/effects.toml`: a row a
  difficulty and a row a calling, each the starting gold's
  multiplier, lives added, and the multipliers of the towers' costs
  and damage and of the enemies' hit points; the difficulty's row and
  the calling's are combined (multipliers multiplied, lives added; a
  level never starts with fewer than 1 life). The difficulty is the
  world's `session.level` (none chosen: Normal), the calling
  `character.calling` (none: no bonus), so the scripted goldens with
  an empty world are unchanged. Novice's "cannot lose" is 90 lives
  more and enemies at half strength. The other games take their
  effects the same way as each gets both sides.
  [DONE for Castle Defense; elsewhere in part] As built (step 015):
  `games/defense/effects.toml` as described. Elsewhere the difficulty
  is each mode's own data, not an effects file: the camp's health and
  hurt (D60), the second maze's chaser (D87); the callings' advantages
  on foot and wherever things are bought come from
  `world/callings.toml` (D65).

- **The dungeon's painting** (the user, 2026-11-21: "use
  block-damp-torches.jpg for a splash screen before a dungeon level.
  We want this kind of look on some of the maze walls"): the dungeon's
  scenario (`games/castle/undercroft.toml`) names it, so the castle
  shows it on a card before the dungeon, as before the walks. The
  maze walls' look is a later look step (`docs/look.md`, The
  paintings).
  [PARTLY BUILT] The card is built (`undercroft.toml`'s `art`); the
  maze walls' look is not begun (the second maze's walls are four
  shades of gray stone, D38).

- **The approach, from the tower** (the user, 2026-11-22, with the
  painting `docs/images/block-view-from-tower.jpg`: "try to construct
  areas of the game based on what is seen in this image. The images
  show possible areas along the way for an attacker to approach and
  key things to defend"). The painting looks out from the castle's
  battlements at sunset over the country an attacker crosses. Its
  areas, in the order an attacker meets them, each with what the
  attacker does there, what the defender holds, and the venue it is:
  1. The forest edge. The attacker comes out of the trees, unseen
     until the open fields; the defender watches from the tower. The
     start of the road through the fields (new, built: its south
     edge).
  2. The winding road through the fields. The attacker marches the
     road; the field walls (hedges) funnel it through their gaps; the
     defender can ambush at the gaps. New, built as a walk: "The road
     through the fields" (`games/walk/fields.toml`, the zone `fields`,
     `world/fields.toml`), on the attack road early (after On foot);
     its card is the painting. A Castle Defense level on the same road
     can follow.
  3. The hill fort. An outlying fort with four towers on a rise
     commanding the road: the attacker must take it or be shot at
     passing; the defender holds its gate. New, built as a Castle
     Defense level: "The hill fort" (`games/defense/hill-fort.toml`,
     the zone `hill-fort`, `world/hill-fort.toml`; the road winds to
     and fro up the hill, facing out), on the defend road after the
     three bridges.
  4. The town gate tower. The round gate tower with a conical roof:
     the attacker breaks in at the gate; the defender holds the
     gateway. The gate maze (the portcullis shuts behind you).
  5. The town's streets. A walled town of half-timbered houses, its
     main street busy: the attacker fights house by house; the
     defender barricades the streets. The city (its maze of houses)
     and the town (a placeholder).
  6. The river bridge to the far town. The river winds through the
     valley to a bridge, a second town and its church beyond: the
     attacker must cross; the defender holds the bridge. The bridge
     levels (Defend the Bridge) and the long bridge.
  7. The castle's wall-walk and keep, where the painting is seen
     from: the defender's last stand; the attacker storms the
     battlements to the keep. The keep (the city ends at its door); the
     wall-walk is new (the zone `outer-walls`, no map yet).
  The two new areas are data on the existing modes (no mode code):
  two maps, two scenarios, two venues appended to `castle.toml` and
  an entry on each road. They are proven by goldens: `castle.xtl`
  walks the road through the fields to the town gate by held keys (W
  along each stretch, an arrow 0.9 seconds a quarter turn at each
  bend); `defense.xtl` wins the hill fort with a written order of
  building and loses it with nothing built. Rough edges left: winning
  the hill fort sets `fact.bridge-held` and losing it
  `zone.battlefield.gate-breached` (Defending's outcome names the
  battlefield's); the forest, hedges, fort and town are drawn as the
  map's tiles and a village from a seed, not yet as the painting shows
  them.
  [DONE] As built (step 024, approach): `games/walk/fields.toml`,
  `world/fields.toml`, `games/defense/hill-fort.toml`,
  `world/hill-fort.toml`, two venues in `castle.toml`. The first rough
  edge is fixed: the hill fort's scenario names its own facts
  (`won-facts` `fact.hill-fort-held`, `lost-facts`
  `zone.hill-fort.gate-breached`; commit 3acbc18). Since then the
  hill fort has its own walled town (D80, D101) and the fields a
  lantern and lightning (D82). Not built: a Castle Defense level on
  the fields' road, a map for the wall-walk (`outer-walls` has none);
  the town is still a placeholder.

What the user's second message adds, each a later step on this
framework, none blocking it:

- **Made from a seed.** Maps, mazes and level sets are generated, not
  drawn by hand: a venue's scenario gives a seed (from the campaign's
  seed and the venue's number), and a generator in X_eTaL makes the
  map (a battlefield's river, road and ground; a maze; a dungeon; a
  town), checked as a hand-drawn one is, with goldens for known
  seeds. The hand-drawn battlefield stays as a fixture and a
  fallback. Castle Defense's levels become a set generated from one
  seed.
  [PARTLY BUILT] Made from a seed: the village and the city (since
  D83 each game's own, from `game.seed`), the camp, the hill fort's
  and the fields' towns, and the taken games' mazes and dungeon.
  Not begun: the battlefield's maps (still hand-drawn
  `world/*.toml`) and Castle Defense's levels as a generated set
  (Saga 7, castle-world).
- **Something behind the gate.** During Castle Defense the castle is
  there to defend: the village and the castle's buildings behind the
  wall, their flags waving (cloth: X_eTaL-extensions' Bpy has it).
  They are scenery of the battlefield's zone, generated like the
  town.
  [PARTLY BUILT] The village stands behind the wall in every Castle
  Defense level (step 007, `lib/Village.xtl`); its flags do not wave
  (see the village above). The kingdoms' castles with swaying banners
  (D70) are not yet the ones a siege shows (D102).
- **Inside the gate, a city to walk.** The medieval neon city (see A
  showcase): once through the gate you navigate its streets on foot
  to find the entrances to the mini-games. So the venues inside the
  walls are doors in that city, and the schematic map is how you
  travel until the city exists, and a map you carry after.
  [PARTLY BUILT] The city is walked (above), but its doors are not
  the games' entrances: one travels by the level graphs (D40), and the
  realm's map is the debug overview. The medieval neon city of the
  showcase is not begun.

## Idler (asked for by the user, 2026-11-15; not in the research)  [PARTLY BUILT, differently: the treasury and the war chest]

An idle game: the castle earns while you do something else, or
nothing. It may be a mode of its own (a level you sit in), a side
quest, a game that runs in the background while another mode is
played, or several of these: to be decided with the user (Open
questions). What the seams already give it:

- Time enters only as tick events (D6), so time away is one long
  tick: the idler's rules are asked what an hour did, in one step, as
  a whole-array expression over its producers, not by replaying
  72000 ticks. Its `s_tep` must give the same state for one tick of
  an hour as for an hour of ticks (a golden).
- What it earns is the world state (`resource.gold` and its kin), so
  the other games spend it and their outcomes feed it.
- What it needs that nothing has yet: the campaign giving a second
  mode the events (or only the ticks) while the first is played, and
  the page saying how long it was closed (an event, never the clock
  read by rules).

Where it goes in the order is open; it is small, and it would give
the campaign shell (Saga 5) something to do between levels.

As built (see D27, D30, D57, D59; roadmap saga step 018 for the
second one): two idle games, each a mode of its own played between
places from the profile's home and the level map, not in the
background of another mode. The treasury (`games/castle/Hoard.xtl`,
the mode `idle`, `treasury.toml`) is the defender's; the war chest
(`games/castle/Warchest.xtl`, the mode `chest`, `warchest.toml`, the
treasury's game on another file) is the attacker's. Both are hidden
until the first bridge held or stormed and are then a reward, said on
a card (`Unlock.xtl`, D27) and shown as a coin on the side's level map
(D59). What they earn is the world's gold (`resource.gold`), which the
other games spend, as planned. What differs from the plan: time away
is not one long tick and the page does not say how long it was
closed; "away" is counted in places won elsewhere since the last
visit (D30), and the coffers fill by the second while watched, up to
that visit's coins and a small purse (D57), so waiting never
out-earns playing. No golden pins one tick of an hour against an
hour of ticks; `games/castle/idle-check.xtl` and the invariants'
`tests/invariants/idle.xtl` (D58) measure the earnings instead. No
mode yet runs beside another. The campaign shell came as
`games/castle` (see Where it stands), and the idle games are what it
offers between levels.

## Characters who talk: a state machine and a strategy (the user, 2026-11-24, 2026-11-26)  [PARTLY BUILT: Grubb and the shared machinery; the decision model not begun]

The user first asked for a "Jeva or Laya-like in-browser model to
implement NCPs during the game, like a bridge troll", then (2026-11-26)
made it precise: "Jev-like or Laya-like decision model. This can be done
in code. It is simpler to write a deterministic program for the NPC
interactions, as a finite state machine. Jev is overkill, but it is a
small language model that takes context and predicts what to do next
based on canned choices, not on producing tokens. We may revisit this
later, as it could be re-used for many NPC interactions. A short term
approach is an FSM that is passed a state and a strategy per NPC."

Non-player characters met along the way (a troll who keeps a bridge, a
gate guard, a merchant in the city) are therefore, now, finite state
machines in X_eTaL: each is given its state (the talk's node, what has
been said, its own measures such as mood or patience, what the world
knows) and a strategy of its own, which chooses its reaction to an
answer among the written ones (its reply, where the talk goes, what it
does to the world). A decision model (Jev-like or Laya-like: context
in, one of the canned choices out, no words generated) may take a
strategy's place later, behind the same interface, and serve every
character; it is not planned yet. The bridge troll guards the long
bridge (the user, 2026-11-26): paying him or answering to his
satisfaction is needed to cross it; there is no fighting him.

- Talks are dialog trees (the user, 2026-11-24: "the interactions
  with NPCs should be inspired by the classic game Monkey Island. The
  NPC says something, the player has a choice of answers, the NPC
  responds based on the choice"). The mechanic, not that game's
  characters, jokes or lines: a node is what the character says and the
  answers the player may choose (by key or click); each answer leads to
  the character's reply and the next node, and may change the world (a
  toll paid, a clue learned, the way opened or barred). Trees are TOML,
  checked by X_eTaL, one mode (a talk) the castle's venues and walks can
  open; every tree is proven to have a way through by a golden. With the
  model, the character's words are said its own way, in character, but
  the answers and where they lead stay the tree's.
- The strategy decides among written choices, never writes words. What
  a character can do (let you pass, ask a toll, lower it, lose
  patience, give a clue) is its TOML tree and its strategy's rules in
  X_eTaL; the strategy is data too (the character's measures, how each
  kind of answer moves them, the thresholds at which it reacts
  otherwise), checked when read.
- Deterministic (D6): a talk is replayed, tested and golden from its
  events alone; a decision model, when there is one, would enter as
  events too (the choice it made), so goldens never run a model.
- A decision model's weights would be third-party: never committed
  (rule 12), fetched only when turned on, with their license and
  checksum named; the host side an extension of X_eTaL-extensions (an
  ask).
- First: the bridge troll, Grubb, at the long bridge: written lines, a
  tree, then his strategy (greed and pride: flattery lowers the toll,
  insults use up his patience, a wrong riddle opens haggling). Built
  (D24): `Talk.xtl` steps the machine, `Strategy.xtl` is the strategy
  function, `troll.toml` holds both the tree and the strategy, and
  `talk-check.xtl` proves every ending and every rule.

As built (see D24, D28, D31, D42, D43, D68): Grubb is the venue
`troll` in `games/castle/castle.toml`, his tree and strategy
`games/castle/troll.toml`, proven by `games/castle/talk-check.xtl`;
since then his toll follows the purse and he deals his riddles (D28),
the talk shows the gold carried (D42), and the toll comes in tiers with
a sneak (D43). `Talk.xtl` and `Strategy.xtl` moved to `lib/`, and
`lib/Cast.xtl` puts characters on a walk's cells (D68), proven only on
a fixture (`games/castle/meet-check.xtl`, `fixtures/bridge-grubb.toml`):
no walk on main is cast yet. D31 widened the cast to every kind of
place and temper: a prankster in the gate maze (Tumble the jester,
maintenance step 022) and a sarcastic guard at the winter camp
(Sergeant Grudge, step 023) are done on the branch `wip/npcs`, not
merged to main; the city's merchant (step 024) and the dungeon's
hint-giver (step 025, partly done on that branch) are pending. The
market (D63) sells gear, but as a mode of its own, not a talk. The
other talks on main are the kings' and captains' cards (D69,
`games/castle/talks.toml`, `Rally.xtl`): lines without answers, not
dialog trees. The decision model: not begun.

## Later  [PARTLY BUILT: the music only]

- Two players comparing defense programs against identical waves.
  Not begun (Siege Automata, which it needs, is not begun; the match
  against the AI, D74, is another thing).
- Sound and music (the audio extension: samples computed in X_eTaL).
  Built differently, the music only (D21, D90, D107): the user's own
  recorded phrases and bridges as Ogg Opus (`assets/music/`), chosen
  and planned by X_eTaL (`lib/Music.xtl`, `games/castle/music.toml`)
  and played by this repository's `web/static/music.js` until the
  extensions' web side exists (an open ask in
  `docs/xetal-extensions-asks.md`). No samples are computed in X_eTaL,
  and there are no one-shot sounds yet (asked there too).
- Videos of the games made with the blender extension's `Video.xtl`.
  Not begun.
- A level editor in the browser. Not begun.

## Cross-cutting (insert as steps when due)  [PARTLY BUILT]

- Speed: a timing of every game's scripted run, tracked, failing when
  one slows by more than a set fraction.
  Partly: not as written (no scripted run is timed and tracked), but
  the invariants' tick budget (`tests/invariants/budget.xtl`, D58: the
  heaviest of twelve modes at most 50 ms a tick) is checked by the
  gate, and a key is answered within 400 ms in every maze (D53).
- Accessibility: keyboard play, colors that do not rely on hue alone,
  text size.
  Partly: every mode is played by keys and every key is answered,
  checked by `tests/invariants/keys.xtl` (D58, D67); a setting gives
  dark places higher contrast (D47); lightning never flashes more than
  three times a second (Weather). Colors without hue alone:
  unverified. Text size: not begun.
- Touch input and a phone layout for the live demo. Not begun as a
  step (the page takes pointer events, `web/static/app.js`; whether a
  tap plays as a click on a phone is unverified).
- A nightly run of every golden and a long balance simulation. Not
  begun: the gate runs on the developer's machine, and the one
  workflow (`.github/workflows/pages.yml`) only deploys the site.

## Open questions (for the user)  [STILL OPEN: 1 to 8; 2 partly answered; 9 answered]

Answered on 2026-11-15 and recorded above: the title (D14), the
repository (D14), the order (Castle Defense first), the player (D7),
tiles not voxels (D8), X_eTaL-games' libraries by pin for now with a
move to the libraries repository later (D11, D12), tracked pieces
(D13), the art reference (D18), Tauri (D16), the desktop saga later,
after several iterations of the games (Saga 13), and both the site
and the desktop build packed (D17).

Still open:

1. The art reference file: `docs/images/castle-siege.png` is not in
   the repository yet; the user is to add it (Saga 1 step 8 reads it).
   (Still absent, 2026-12-26; Saga 1 is done.)
2. The Idler (see its section): a mode of its own, a side quest, a
   game in the background of the others, or several of these; what
   it earns and what spends it; its name; and where it comes in the
   order.
   Partly answered: the user, 2026-11-27, made the idle games a
   reward, hidden until an early place is won (D27), and asked for
   one for each side (2026-11-18, roadmap saga step 018); the
   treasury and the war chest are built as modes of their own (see
   the Idler's section). Still open: a game in the background, and
   its name (the treasury and the war chest are the names in use;
   whether the user chose them is not recorded).

3. The look (Saga 2, running): what "realistic" is to mean here; a
   reference picture, or a few, decides it (step 1 works from the
   user's words until there is one). (Saga 2 was closed early,
   2026-11-16: the look is worked as needed.)

8. The castle as one game (see its section): the venues' list and
   order as first drawn (`games/castle/castle.toml`); whether the
   schematic map stays once the city inside the gate can be walked.
7. Levels, the three reused games and landmarks (see their section):
   the proposed order; whether a level's map changes or only its
   waves and weather.
6. Weather and the bridge (see their section): snow first or the
   bridge between games first; whether the bridge picture may be
   published in the repository; whether the castle moves across a
   chasm.
5. Inside the castle (see its section): the maze as the campaign's
   map in place of Saga 5's world map; whether the maze is X_eTaL-games'
   stepped Maze or its smooth Raycaster (the battlefield on foot
   already walks smoothly, so the proposal is smooth); what treasure
   buys.
4. The showcase's worlds (see A showcase): the proposed order (The
   look, Castle Defense's first level, then the winter approach and
   the medieval town); which world is first.

9. Talking characters (see Characters who talk): answered 2026-11-26:
   a state machine and a strategy per character now; a Jev-like or
   Laya-like decision model (canned choices, no words generated) maybe
   later (D24).

Settled since: the repository exists and is public, and GitHub Pages
is enabled on it, deploying from GitHub Actions (the user,
2026-11-15).

Answered (feedback F38): the user, 2026-11-30, asked for a best guess
where feedback conflicts: D39.
