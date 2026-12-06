# Shared libraries

X_eTaL libraries (`.xtl`) and macro libraries (`.xtlm`) the games
share, so no game copies a helper from another. A program imports one
under a short alias, `"g:" u_se< "Game"`; the scripts find them through
`XETAL_PATH` (`scripts/libs.sh`: this directory first, then
X_eTaL-games' `lib/` at the commit in `GAMES_COMMIT`, then every
library of X_eTaL-libraries at `LIBRARIES_COMMIT`).

| Library | What it gives |
| ------- | ------------- |
| `Calling.xtl` | what a character's calling gives, as data: the callings file a scenario names (`cl:f_ile`, `world/callings.toml`), read and checked, a message naming the file and the field for a wrong one (`cl:r_ead`), a world's level from its experience (`cl:l_evel`), an advantage by name for the world's `character.calling` at its level, a step a level to a cap (`cl:a_dvantage`, 0 for another calling or none), what the calling's advantages are now, said (`cl:s_ays`), and a Herald's reward on a place's rewards (`cl:r_ewarded`). `callings-check.xtl` shows the castle's (`expected/callings-check.out`) |
| `Camp.xtl` | the besiegers' camp from a seed: cook fires either side of the road, a ring of tents about each, a banner by each, a cart (`cp:l_ayout`), the tiles they stand on (`cp:b_locked`), and its scene lines with flames and smoke (`cp:c_alls`) |
| `Game.xtl` | the game's name, written once (`g:name`), and a game's title under it (`g:t_itle`) |
| `Rng.xtl` | chance from a seed, the same everywhere: a word or a fraction for each count of a key `(seed, stream)` (`rg:w_ords`, `rg:u_nit`), a whole number from 1 to k (`rg:b_elow`), an order (`rg:o_rder`), the next counts (`rg:a_fter`). Over X_eTaL-libraries' `Random` (Philox); nothing is remembered, so a game saves only how many it has drawn |
| `Sim.xtl` | the event loop every game runs in: events as tuples (`sm:t_ick`, `sm:c_lick`, `sm:k_ey`, `sm:c_hoose`, `sm:end`, `sm:b_ad`), their lines written and read back (`sm:l_ine`, `sm:p_arse`), the host's next event with a bad line as an event (`sm:n_ext`), the clock in whole milliseconds (`sm:start`, `sm:a_dvance`), and the loop over a step function on the host's events (`sm:r_un`, `sm:t_race` with the event log) or on a script (`sm:r_eplay`) |
| `World.xtl` | the castle's ground as arrays: a map read from TOML and checked (`w:r_ead`; `w:p_roblem` gives the message for a wrong one, naming the file and the field), its tiles' kinds and elevations as matrices (`w:t_iles`, `w:h_eights`, `w:kinds`, `w:letters`), places (`w:p_laces`, `w:g_ate`, `w:e_ntrances`), the steps to the gate by a flood and the road from each entrance (`w:s_teps`, `w:r_oad`), the tiles within so many of the roads (`w:a_long`), text drawings (`w:d_raw`, `w:d_rawRoad`, `w:d_rawHeights`), and the zones and their maps (`w:z_ones`, `w:z_oneTitle`, `w:z_oneFile`, `w:z_oneMap`, `w:z_oneProblems`) |
| `Mode.xtl` | the protocol every game follows and the loop that plays it: statuses (`md:playing`, `md:won`, `md:lost`, `md:left`), the world state as names to whole numbers (`md:nothing`, `md:g_et`, `md:s_et`, `md:a_dd`, `md:m_erge`, `md:g_ain`, `md:l_ines`; `md:t_ext` and `md:f_rom` turn one to a text and back, to save it), an outcome applied to it (`md:a_fter`), a scenario's fields, rules, zone map, roads (the map's road and the branches a scenario lays on it, a route for each walker chosen by the seed), light, lightning, what a walk on foot may not walk into (its village, its camp, the ground past its road's margin) and problems (`md:f_ield`, `md:l_ist`, `md:n_umber`, `md:r_ule`, `md:z_ones`, `md:m_ap`, `md:r_oads`, `md:l_ight`, `md:l_ightning`, `md:b_locked`, `md:p_roblem`), legal events (`md:a_llows`), and the loop on the host's events or a script (`md:p_lay`, `md:r_eplay`, `md:r_esult`). The loop keeps a sound beside the mode's state: a world's settings to a level and mute (`md:s_ound`, `md:loudest`, `md:usual`) and back (`md:s_ettings`), the loudness (`md:v_olume`), every view shown with the sound strip and the music (`md:d_ressed`), the strip's icons and the keys \, [ and ] taken before the mode sees them, and what changed returned (`md:p_layHeard`, `md:r_eplayHeard`); a mode's own settings heard at once through its outcome; and the settings panel (the strip's gear or the key `,`): the game paused while it is open, resumed as it stood, or left for the start menu (`menu.go 1`). `sound-strip.xtl` shows it (`expected/sound-strip.out`) |
| `Music.xtl` | the music director: the set that plays at a kind of place (`mu:f_or`), a plan of looping phrases from a music file's rules (least and most repeats, the weights of what follows, a window no phrase may crowd, rounds of companion sets and of other tempos) and a seed (`mu:p_lan`, `mu:n_umbers`; the names `mu:t_okens`, a set's versions `mu:v_ersions`), the loudness from the world's settings (`mu:v_olume`), the line a page plays (`mu:l_ine`), and `md:p_layHeard` with every picture carrying it (`mu:p_lay`). `music-plan.xtl` shows the castle's (`expected/music-plan.out`) |
| `Village.xtl` | the village behind the castle's wall, from a seed: lots along winding streets about the gate, each a house, a hall, a stall, a watch tower or the keep (`vg:l_ots`), where they stand behind a map (`vg:b_ehind`), its houses and halls of several colors, each with a door and windows (`vg:c_olors`, `vg:models`), and its scene lines with chimney smoke (`vg:c_alls`); the same seed is the same village behind every map |
| `View.xtl` | what a mode shows, three ways from one value: a map made ready to draw once (`vw:s_tage`), a view of it with pieces and a caption (`vw:e_mpty`, `vw:o_ne`, `vw:c_aption`), the drawing in text (`vw:t_ext`), the flat isometric picture as SVG (`vw:p_icture`), the scene for a 3D player (`vw:s_cene`), the picture's map and its inverse (`vw:t_o`, `vw:b_ack`), a view of many pieces (`vw:m_any`; a model that begins with `*` is a burst of particles and one that begins with `#` a label written over the picture), a view with one more piece (`vw:w_ith`; the piece `eye` is where you look from: the scene is then seen through it, in perspective), the tile under a click, raised tiles hiding lower ones (`vw:t_ile`), which of the sound strip's controls a point is on (`vw:s_trip`) and which of the settings panel's rows (`vw:p_anel`; a model that begins with `%` is the open panel's chosen row; a model that begins with `^` is the strip's level and mute, one that begins with `~` the music's lines), a mini map of the tiles a piece may walk on, with the piece on it (`vw:m_ini`: a model that begins with `@`), the order tiles are drawn in (`vw:f_arToNear`), and where a text is in a long picture, fast (`vw:f_ind`, as `st:f_ind` finds it) |
| `Sky.xtl` | the light of an hour of the day as numbers: the sun's height and the day's light (`sk:e_levation`, `sk:d_aylight`), the whole light (`sk:a_t`: the direction to the sun, its color and strength, the sky's two colors, the haze), the scene's `sun`, `sky` and `fog` calls (`sk:c_alls`), the flat picture's wash (`sk:t_int`), a color as a page writes it (`sk:h_ex`). `sk:s_now` is a light under falling snow. Lightning is a storm over a light (`sk:s_torm`, from a seed and the least and most seconds between strikes and their strength): when it has struck by a time (`sk:p_assed`), how bright the flash is then (`sk:b_right`: fading over `sk:fade` seconds; never two strikes closer than `sk:apart`, 3 seconds), and the light under it (`sk:f_lash`, `sk:l_ightAt`); a scenario's `lightning` says it (`md:l_ightning`, checked), and a view shows it with a `!` model (`lib/View`: the flash's light in the scene, a cold white wash over the flat picture). `vw:l_it` lights a stage with it; a scenario's `time` says the hour and its `weather` the snow, and `md:s_tage` builds the stage every mode uses from them (`vw:w_inter` is the smooth stage under snow) |
| `Talk.xtl` | a talk with a character (the mode `talk`): a dialog tree read from TOML and checked (`tk:p_roblem`), its answers by number, arrows or a click, what it changes in the world in its outcome (`tk:n_ew` ... `tk:o_utcome`), the character's measures (`tk:m_ind`); the castle's bridge troll and every character a walk is cast with |
| `Strategy.xtl` | how a character reacts in a talk, as data: its measures, the tags that move them and the rules that send the talk elsewhere (`sg:r_ead`, `sg:r_eact`, `sg:s_tart`, `sg:c_ondition`, `sg:h_olds`) |
| `Cast.xtl` | characters met on a walk: a cast read from the walk's scenario and checked (`cs:r_ead`, `cs:p_roblem`), and any walk mode wrapped so that walking into a character opens its talk and the walk goes on when it ends, what the talks changed in the outcome (`cs:n_ew`, `cs:s_tep`, `cs:s_tepTold`, a walk telling a talk what can be found out where it opens, `cs:l_egal`, `cs:s_tatus`, `cs:v_iew`, `cs:o_utcome`, `cs:t_alking`) |
| `Why.xtl` | a key that changes nothing answered: how many times in a row a mode has said the same why (`wy:t_ries`) and the line with its tries from the second on (`wy:l_ine`), so a key pressed again still changes what is seen |
| `Terrain.xtl` | a map's ground as one smooth surface: the ground under every tile and at every corner (`tr:g_round`, `tr:c_orners`), the mesh (`tr:m_esh`: corners, triangles facing up, a color a corner), the height under a point and where a piece stands (`tr:h_eight`, `tr:s_tand`), and the scene's `terrain` call (`tr:c_all`) |

`vw:s_mooth` is `vw:s_tage` with that surface as the scene's ground;
`ground-surface.xtl` shows the battlefield's (its output is the golden
`expected/ground-surface.out`).

A mode is a library exporting `mode`, `help`, `n_ew`, `s_tep`, `l_egal`,
`s_tatus`, `v_iew` and `o_utcome` (the head of `Mode.xtl` says what
each is); [`games/walk`](../games/walk) is the first, and `test.xtl`
holds two stubs, a puzzle with no clock and a game of turns.

The maps are in [`world/`](../world): `zones.toml` (the five zones)
and a file a map (`battlefield.toml`, where Defend the Bridge is
played). `fixtures/` holds small maps for the tests, one for each way a
map can be wrong.

`sim-loop.xtl` is the loop as a game uses it, on the event script
`expected/sim-loop.in` (malformed lines included); the log it prints
replays the same game.

From X_eTaL-games, by pin (see
[its `lib/README.md`](https://github.com/softwarewrighter/X_eTaL-games/blob/main/lib/README.md)):
`Ecs` (an entity-component system as arrays, with its macro library),
`Svg` (pictures as SVG text and the clicks on them), `State`, `Board`,
`Text`, `Play`.

`test.xtl` exercises every function on small cases;
`scripts/test-lib.sh` (`just test-lib`, in the gate) checks it, each
library's exported types and each `## >>` example against `expected/`.
[`docs/style.md`](../docs/style.md) says when a helper belongs here:
as soon as a second game needs it.
