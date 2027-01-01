# Asks for X_eTaL-libraries

Library changes the games need: a function missing from a shared
library, a library of this repository (or of X_eTaL-games, whose
`lib/` is used here by pin) general enough to move to
X_eTaL-libraries, a library there that is too slow for a game's tick.
The most likely kind of ask. This repository does not change X_eTaL-libraries: each ask
is written here and taken to that repository, the game uses the
workaround noted or waits, and the workaround is removed when the ask
has landed in the commit this repository is pinned to.

Each entry: status (open, filed, landed, dropped), kind (feature, bug
or performance), what needs it, why, a minimal repro or example, and
the workaround in use. Details that do not fit a table row go in a
section below it.

| Status | Kind | Ask | Needed by | Workaround |
| ------ | ---- | --- | --------- | ---------- |
| open | performance | `Random`'s Philox words are slow in bulk: `seed r:s_ampleKeys ids` for 6000 identities takes 1.1 s at c7e812e on X_eTaL 8c49bd8 (about 180 microseconds a word). Repro: `"r:" u_se< "Random"` then `t_ally 1 r:s_ampleKeys o_\ 4 6000 r_eshape (r_ange 6000) c_at 18000 r_eshape 0`. A game draws a few numbers a tick, so nothing waits on this; terrain made from a seed (thousands of tiles at once) will | `lib/Rng` (world generation, later) | none needed yet; draws are made in one call a tick, not one call a number |
| open | performance | `Strings`' `st:f_ind` builds a table as big as the text times the pattern, so finding a 50-character text in a 24000-character picture takes 16 ms (a 9-character one 3 ms), and a picture searched a few times an event made the dungeon answer a key a second late in the page (feedback F33). Repro: `t_ally (50 r_eshape "a") st:f_ind 24000 r_eshape "ab"`. Looking only where the pattern's first character is (`w_here`, then a table of those starts by the pattern's length) takes 0.7 ms on the same picture; `st:i_nfix?`, `st:o_ccurrences` and `st:s_plit` would gain too | `lib/View` (a picture's size), the dungeon, the mazes (`Depths.xtl`, `Passage.xtl`, `Warren.xtl`) | `vw:f_ind` in `lib/View`, the same starts found that way; used in place of `st:f_ind` on pictures, and removed when the ask lands |
| open | feature | A commit of X_eTaL-libraries, and one of X_eTaL-games, each pinned to the latest X_eTaL (23c71ea3 or later), so the four pins can move together (plan D11). This repository's own programs are ready: since X_eTaL step 233 (D253) a name underlined on a later letter is refused, and every program here now lexes clean under 23c71ea3 (`legal_` is `l_egal`, `step_` is `s_tep`, and so on). Landed at d1360677 (libraries 5a3bea79, games f3fd1fec); asked again for X_eTaL b5587e34, which has EG5 (the data path). | the move to the latest X_eTaL (step pins-latest) | stay on 8c49bd8 until both land |

X_eTaL-manifolds' ask GL8 (seeded draws in `Random`) is answered for
this repository by `Random`'s Philox functions, which `lib/Rng` uses.
