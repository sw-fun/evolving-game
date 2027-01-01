# Asks for X_eTaL (the language)

Language features the games need that X_eTaL does not have, and bugs
in it the games uncovered. These are expected to be rare: where a
game wants a form the language lacks, the first answer is a macro
library here (`lib/<Name>.xtlm`, `docs/plan.md` D19), and an ask is
for what a macro cannot do. This repository does not change X_eTaL: each ask
is written here and taken to that repository, the game uses the
workaround noted or waits, and the workaround is removed when the ask
has landed in the commit this repository is pinned to.

Each entry: status (open, filed, landed, dropped), kind (feature, bug
or performance), what needs it, why, a minimal repro or example, and
the workaround in use. Details that do not fit a table row go in a
section below it.

| Status | Kind | Ask | Needed by | Workaround |
| ------ | ---- | --- | --------- | ---------- |
| landed | performance | A built-in join of boxed texts (raze), and cheaper copying of long texts | every view's picture (`lib/View`), each tick | landed as `e_nlist` (X_eTaL step 205), after our pin; until the pins move, join in pairs (`t:j_oin`) |
| landed | bug | A data path a library reads for the program is found beside the library, not the program | every scenario read by `lib/` and `tests/` (`lib/Mode`, `lib/World`, ...), at the command line | none at a pin with G13 (X_eTaL step 196): the pins stay at 8c49bd8 until it is answered; still so at d1360677 (checked 2026-12-31, the four pins moved and moved back): filed as EG5, landed in X_eTaL ae3f4808; the four pins moved to b5587e34 (2026-12-31). A reading error now names the whole path found, so `lib/Cast` keeps only the reason of a `[]T_ABLE` error (the message already names the file as written) |
| open | feature | Host events for the mouse wheel, and the keys Page Up and Page Down | the hall of deeds' scrolling (`games/castle/Ledger.xtl`, D41) | the page gives them as commands, `choose 6 N` (the wheel) and `choose 7 N` (the page keys), only to a picture marked `data-scrolls` |
| landed | bug | A named closure in a function body is never freed: it keeps the whole frame it was made in (every argument and local) for the rest of the run | every mode, every tick (`lib/Mode`'s loop, `lib/View`'s pictures, 56 places): idle at the level map the castle grew about 200 KB a tick and the page stopped (unreachable) after about 13 000 ticks | made in place, `n_ame := { cut -> { x -> ... } } 0`, or lifted to a top-level helper where it is used at two types; `scripts/check-leaks.sh` refuses any other (D112); landed as EG3 in X_eTaL 0d28135c (step 301, D264: a function holds its own name weakly), after our pin: the workaround stays until the pins move (EG5) |
| filed | feature | Memory instruments: the run's live values and bytes, by kind, at the command line and from a run in the page; a lint for a named closure in a body until the bug above is fixed | finding the next leak without a bisection by hand | `scripts/check-leaks.sh` measures the castle's peak memory idle at the map (the OS's figure, not the run's); filed as EG4 in X_eTaL (new, not yet triaged; the lint is not needed once EG3 is pinned) |

### A built-in join of boxed texts, and cheaper text copying

Every tick, `lib/View` writes the whole picture: an SVG of about 200
KB whose scene (the ground, about 100 KB) and flat tiles (about 100
KB) were worked out once, in the stage, but must be copied into the
new text. At the pin, copying a text costs about 10 ns a character
(a 200 000-character `c_at` takes 2 ms), and with no built-in join,
`t:j_oin` joins texts in pairs, copying everything once a level: 600
texts of 170 characters take 11 ms. Before the workaround a walk's
tick (the fields, the city) spent most of its 35 to 60 ms joining the
tiles' texts and concatenating the picture; most venues on foot in
the page now take 15 to 35 ms a tick, still mostly copying.
Measured again in the city (with the holiday pieces): its picture is
about 294 KB and takes 22 ms at the command line, of which joining
its 58 bands of tiles is about 9 ms, concatenating the picture about
8 ms, and the scene about 5 ms; in the page the city's tick is about
38 ms of its 50 ms budget.

Repro (at the command line, `[]TS` for the time):

```
"t:" u_se< "Text"
texts := 600 r_eshape e_nclose 170 r_eshape "<polygon points=\"1 2 3\"/>"
big := 100000 r_eshape "abcdefgh"
t_ally t:j_oin texts          # about 11 ms
t_ally big c_at big           # about 2 ms
```

Wanted: a built-in join (raze) that copies each character once, as
upstream's own ask for raze (fast paths for array idioms, G10) would
give, and texts copied at memory speed.

Workaround in use (`lib/View`): the stage keeps the flat tiles joined
a band at a time (one text a diagonal of the board, where a piece can
come between them), so a tick joins about 50 texts, not about 600;
the picture and the scene are concatenated in a balanced order, so
each long text is copied about twice, not once for every short text
in front of it; and a scene's pieces are stood on the terrain in one
call, not two.

### A data path a library reads for the program

Since X_eTaL step 196 (G13, D208), `[]T_ABLE` and `[]L_IST` find a
relative path beside the file whose text makes the call. A library
that reads a file its program names (`lib/Mode` reads the scenario
`castle.toml` that `games/castle/play.xtl` hands it) now looks for it
in `lib/`, so every command-line run of the castle, the walk and the
defense stops with `[]T_ABst: .../lib/castle.toml: No such file or
directory`. The program cannot make the path absolute: nothing gives
it the working directory or its own folder, and `--cfg` sets only
flags. The page is not touched (its files have no folder).

Repro (X_eTaL bcdd353): `lib/Read.xtl` holds
`l:r_ead := { f -> f []L_IST "on" }`; `prog/main.xtl` holds
`"r:" u_se< "Read"` and `_ := p_rint! r:r_ead "data.toml"`, beside
`prog/data.toml`; `cd prog && xetal run main.xtl` (with `XETAL_PATH`
naming `lib`) looks for `lib/data.toml`.

At X_eTaL d1360677 (checked 2026-12-31, with the three siblings
pinned to it) it is unchanged: every game's goldens stop the same way
(`.../lib/camp.toml: No such file or directory`). X_eTaL's `f_ile<`
macro gives the program's path as typed (`play.xtl`, relative), so it
cannot give a program an absolute folder either; an absolute path is
used as written, but the libraries name the file they were handed in
their messages, so absolute paths would put the machine's folders in
every golden. Not in X_eTaL's list of our asks (EG1 to EG4): filed
there as EG5; landed in X_eTaL ae3f4808 (the pins moved to b5587e34).

Wanted, any one: a relative path found beside the program being run
(the main file) when the file that names it is a library on
`XETAL_PATH`; or a system value giving the program's folder (or the
working directory), so a library can make the path absolute; or a
leading `./` meaning the working directory, as before.

### Host events for the mouse wheel, and Page Up and Page Down

X_eTaL's host events (`[]E_VENT`) are tick, down, move, up, click,
key, choose and end, and a key is one of UP, DOWN, LEFT, RIGHT, ENTER,
ESCAPE, BACKSPACE, TAB, DELETE, HOME, END or a printing key. The hall
of deeds scrolls a long list, by the page keys and the mouse wheel as
a player expects. Repro: the line `key pageup` given to a program
that reads `[]E_VENT @` is not an event (bad-event), and there is no
line for a notch of the wheel. Wanted: the keys PAGEUP and PAGEDOWN,
and a wheel event (`wheel DY`). Workaround in use: the page gives
them to a picture that says it scrolls (its svg's `data-scrolls`) as
the commands `choose 6 N` (a notch of the wheel, N -1 up or 1 down)
and `choose 7 N` (Page Up or Page Down); `games/castle/Ledger.xtl`
reads both (docs/plan.md D41).

### A named closure in a function body is never freed

Every X_eTaL value is reference counted (`Rc`), so a value goes back
the moment its last holder lets go, with no collector. A function
literal bound to a name inside a function body breaks that: the
closure holds the frame it is made in, and the frame holds the
closure (by its name), so the pair is a cycle no count reaches zero
on. Every call of the function then keeps its whole frame, every
argument and local, for the rest of the run, whether the closure uses
them or not. Found from a report of the page stopped at the castle's
level map (the WebAssembly trapped, unreachable, after about 13 000
ticks idle: its memory, which never shrinks, had run out).

The repro, at the pin, 1000 and 3000 calls:

```
u:t_est := { big ->
  g_ := { x -> x + 1 }
  g_ t_ally big
}
u:l_oop := { k ->
  0 = k ? 0
  _ := u:t_est (f_ormat k) c_at 100000 r_eshape "abcdefghij"
  u:l_oop k - 1
}
_ := p_rint! f_ormat u:l_oop 3000
```

Peak memory: 2328 MB at 1000 calls, 6954 MB at 3000; without the line
`g_ := ...`, 17 MB and 18 MB. The same closure made in place, `g_ := {
cut -> { x -> x + 1 } } 0`, holds 17 MB and 18 MB too: the frame the
closure keeps is then the maker's, which does not hold the closure.

What would fix it, any of: the closure keeps its own name by a weak
reference, or in a letrec cell the frame does not own; or a closure
captures only the names its body uses (`g_` above would keep
nothing). The workaround loses one thing: a closure made in place is
not generalized (it is an application's result), so one used at two
types (`w_ide` in `games/defense`, at Float and at Bool) is lifted to
a top-level helper instead. Until the fix lands, a lint for the
shape, `name_ := {` in a body, would help every repository;
`scripts/check-leaks.sh` is ours.

### Memory instruments

A leak like the one above showed only as the page stopping after
twenty minutes. What would have found it in seconds: the run's live
values, their bytes and their kinds, printed at the command line on a
flag and readable from a run in the page (the debug report would
carry it), and the debugger (DAP) showing the same at a stop. Until
then `scripts/check-leaks.sh` compares the operating system's peak
for the castle idle at its map at 1000 and 3000 ticks.
