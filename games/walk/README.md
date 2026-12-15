# Walk

One walker comes in at the bottom of the battlefield and follows the
road over the bridge to the castle gate. It is the smallest game there
can be here: it exists to be the first mode, the thing every later game
is shaped like.

## How it works

The rules are [`Walking.xtl`](Walking.xtl), a mode (see
[`lib/README.md`](../../lib/README.md), `Mode`). The state is the map
as text, the road's places as a matrix, and a vector of numbers: the
speed, the time limit, the time passed and the time walked. Where the
walker is, is not kept: it is the speed times the time walked, counted
along the road, so the same events always put it on the same tile.

- A tick's time passes, and is walked unless the walker is stopped.
- The space bar stops it and starts it again.
- Won when it reaches the gate; lost when the scenario's seconds run
  out first.
- A won walk opens the battlefield's gate in the world and brings the
  scenario's gold; boots in the world make the walker faster.

The road is not in the scenario: it is found on the zone's map, from
its entrance to its gate (`lib/World`).

## On foot

A second mode on the same battlefield, [`Roaming.xtl`](Roaming.xtl)
(the mode `roam`, the scenario [`roam.toml`](roam.toml)): you walk it
yourself and look through your own eyes. W A S D walk, Shift runs, the
arrow keys (or Q and E) and the mouse turn you; walls, water and
cliffs stop you, and standing in the gate wins. Keys are held, so its
events are a key going down and coming up (`choose 2 87`, `choose 3
87` for W) and the pointer's movement (`move 40 0`); which key does
what is the game's to say, not a page's. `roam.xtl` is it scripted and
`explore.xtl` played.

A click on the ground walks you there by yourself: you face it and
walk until you are there, a wall or the river stops you, a key walks
or turns you, you turn with the mouse, or you click again. On the flat picture the click is `click X Y` (a
point of the picture: the tile under it); on the 3D view, seen through
your eyes, it is `down U V`, where on the view from its middle (U
right, V down, in the view's heights), and you walk to where that line
of sight meets the ground. The first click there only takes the
pointer, so the mouse looks round (Esc lets it go; where the browser
refuses the pointer, that click walks); a click then is `down 0 0`,
the way you look. Whatever is shown next that is not seen
through your eyes (a map, a menu, a card) lets the pointer go, so the
mouse works there at once. `pointer.xtl` shows it on the long bridge.

A scenario may keep you to the road: `road = ["margin 1"]` lets you
walk on the road and a tile either side of it (the diagonal counted
as one), and the ground past that stops you as a wall does; the mini
map shows the way you may walk. The battlefield on foot says it, so
an attacker keeps to the way the defenders watch. `road.xtl` shows
it.

The winter camp ([`camp.toml`](camp.toml)) keeps you to no road: you
make your own way over open ground to the palisade's gate, and towers
rise from the ground as you near the wall. A scenario says them as
`towers = ["sites 6", "seed 5", "rows 9", "reach 4", "rise 3", "every
3", "hurt 1", "health 8", "off-road"]`: so many hidden sites in the
rows nearest the gate, one in each strip of the map's columns, the
tile in each drawn by the seed (never on water, a wall, a building or
within two tiles of the gate, and with `off-road` never on the road).
A site rises when you come within its reach, in tiles, and stands in
your way from then on; rise seconds later it shoots, and again every
so many seconds while you stay within reach; while one rises, in its
dust, the caption warns of it. Each shot costs hurt of your health
(the caption shows it, and a burst flares before your eyes; for a
moment the view's edges glow red and the health turns red, fading
once). Passing a
tower's reach before it has risen keeps you whole; the camp is the
attacker's tutorial, its towers slow (3 seconds to rise, 3 between
shots), and walking straight up its road you take a hit but come to
the gate.

Where a scenario says `bribe = ["45"]` and has towers, G bribes the
towers' crews with that much of the gold you carry: they hold their
fire, so no tower rises nor shoots. The gold is paid when you reach
the gate, and the walk is then passed, not won: the places after it
open as after a win, but it brings nothing. With too little gold, G
says so. A walk with no towers offers no bribe.

Where towers shoot, the market's gear is used on foot. A gauge at the
view's top right (over the 3D view too) shows your health as a bar,
the armor and shields you carry, and two buttons. R, or the Shield
button, raises a shield: it takes the next hits (`gear = ["shield 3",
"heal 4", "seconds 3"]`: three), then breaks. H, or the Kit button,
uses a health kit: it heals 4 health over 3 seconds, never past the
most you have. With none carried, a shield already up, a kit already
healing or your health whole, the key says so and nothing is spent.
F, or the Run button, drinks a potion of agility: you run 1.5 times
as fast for 4 seconds (`"fast 1.5", "burst 4"`). X, or the Smoke
button, reads a scroll of smoke where your calling's own smoke is not
ready: the towers cannot see you for 4 seconds (`"smoke 4"`). A
potion of strength is drunk as the walk starts, 3 more health for it
(`"strength 3"`), and a scroll of stealth is read: the towers see you
a tile closer and miss a quarter more of their shots (`"unseen 1",
"miss 0.25"`). However the walk ends, the world keeps the gear not
used. Towers with no `gear`, a word missing, a shield's hits that are
not whole or a miss of 1 or more are a message naming the file and
the field. `just run walk gear.xtl`
shows each.

The difficulty chosen (Novice to Impossible) sets your health, the
hurt of a shot and the least health the towers leave you, where the
scenario says it: `towers-novice = ["health 8", "hurt 1", "least 1"]`
(on Novice they cannot shoot you down), and so `towers-easy`,
`towers-hard`, `towers-impossible`; a difficulty the scenario does not
name plays as `towers` says. On Novice the scenario's `hint` is shown
with the goal. Out of health you are shot down: you stay where you
fell, and the caption says "Shot down: the attack is lost. Enter or
click: try again; B or Esc: back to the map." Enter or a click starts
the walk again from the entrance, the towers sunk and your health
whole; B gives up, the attack is lost and nothing changes in the
world. Towers that are wrong (a word missing, half a site, a reach of
0, more sites than the ground near the gate has room for, a
difficulty's least not below its health) are a message naming the
file and the field. `camp.xtl` shows the towers rising, the straight
walk at every difficulty, Novice never shot down, the held picture
when shot down, trying again and giving up, and the way round that
wins.

A character's calling helps on foot, where the scenario names the
callings file (`callings = ["../../world/callings.toml"]`, read by
`lib/Calling` through the world's `character.calling`): a Soldier has
more health; a Spy is seen by the towers from closer and their shots
sometimes miss (drawn from the towers' seed; the caption says
"Missed!"); a Witch or Warlock casts a smoke screen with X, and for a
few seconds the towers neither rise nor shoot (the caption counts the
smoke down, then the seconds until it is ready again); a Thief runs
faster. What each gives is the callings file's, and it grows with the
profile's level (1, and one more for every 100 experience) by a step a
level to a cap. `callings.xtl` shows
each calling's numbers, the camp won by every one of them, a Spy's
towers rising later and missing, the smoke and its recharge, a
Thief's run, and standing in the towers' reach on Hard shot down
whatever the calling, at level 1 and at the cap.

The same mode walks other places, each a scenario naming its zone:
[`fields.toml`](fields.toml) is the road through the fields, out of
the forest along a winding road whose field walls stop you, to a
town's gate ([`world/fields.toml`](../../world/fields.toml)); the
castle's `castle.xtl` walks it to the gate. [`city.toml`](city.toml)
is the city inside the gate, a maze of streets between the village's
houses, walked from deep in it to the keep's door. Each game has its
own city and keeps it: the village line says `"vary"`, so the world's
`game.seed` (a game's number, set when it is begun) varies its seed;
a world with none has the scenario's own. `"ways 8"` opens eight
walls of the maze, shortcuts, so there is more than one way to the
keep. `streets.xtl` shows the seeds, the ways round, and the first
fifty games' cities solved. Its dead ends hide finds (city.toml's
`finds`, `deck` and `[find.NAME]` tables): coins, a purse, a token for
a free tower or a free creep, or a rat or a dog that drives you back
out of the dead end. Each game's city has its own, dealt by its seed.
A find is drawn when you are within six tiles of it, in the view and
on the mini map. Stepping onto it takes it, and what you take comes
out with you at the keep's door; `finds.xtl` shows them. Its buildings (and a
camp's tents and fires) stop you 0.3 of a tile short of their walls, so
your eyes never go inside one (a tent stops you on the tiles round it
that its wide canvas reaches into, too); walking into one at a slant,
you slide along its wall.

The fields are walked at dusk, so they are dark; lightning shows them.
A scenario may say `lightning = ["least 4", "most 10", "strength
0.8"]`: a strike comes at least and at most so many seconds after the
last (the seed draws each gap, so a replay storms the same), and each
is one flash over the whole field, as bright as the strength (0 to 1),
fading back to dark in 0.4 seconds. Strikes are never closer than 3
seconds (a least under that is the scenario's error, as is a most
under the least or a strength outside 0 to 1), so a flash never comes
more than once in three seconds. The flash is in the scene's light
(the 3D view brightens) and washes the flat picture with a cold white;
there is no thunder. `storm.xtl` shows the strikes of a minute and the
view at a strike and between strikes.

With `"summon 3"` added to its lightning, L calls a strike at once,
three times a walk; never within 3 seconds of the last strike (the
storm's own next one is then put off to 3 seconds after it). The
caption says `L: 3 strikes.`, and `(in 2 s)` while one may not be
called yet. A scenario may also give you a lantern, `lantern =
["reach 8", "strength 0.7"]`: what is near you is lit, warm, and what
is beyond about the reach fades to the dusk's dark; the flat picture
has a warm glow that wide round you. The fields have both (a lantern
0.6 strong). The setting for dark places still lifts the light, the
lantern's with it. `lantern.xtl` shows the lantern's light, the view
with it, and L.

M shows a mini map and M again hides it: at the picture's top left,
the tiles you may walk on (the streets, in the city), dark on a light
ground where you may not walk, so it reads as a maze, the gate or
door you are looking for, and you on them, a dot with a line the way
you face. It is drawn by `lib/View` (`vw:m_ini`), over the 3D view
too; `roam.xtl` shows it in the city. The caption under every walk
says so (`M: map.`), as the mazes' do.

## Play it

```bash
just run walk          # the scripted game: scripts of events, shown
just play walk         # play it at the terminal
just run walk roam.xtl      # the battlefield on foot, scripted
just run walk picture.xtl   # the scene and the picture at two moments, as text
just run walk storm.xtl     # the fields' lightning: a minute's strikes, a flash
just run walk lantern.xtl   # the fields' lantern, and strikes called with L
just run walk streets.xtl   # a city each game, its shortcuts, fifty solved
just run walk finds.xtl     # the city's finds: dealt, drawn near, taken, brought out
just run walk pointer.xtl   # the long bridge walked by clicks
just run walk road.xtl      # kept to the road: off it stopped, along it the gate
just test-game walk    # compare with the expected output
```

The walk is shown three ways from one description (`lib/View`): the
text drawing in the terminal, a flat isometric picture (SVG), and a
scene for a 3D view. `just play walk` writes the picture of each moment
to `work/draw/walk/play-N.svg` (open one in a browser).

In a browser (`just web`, then `just serve`) the same `play.xtl` runs
as WebAssembly: the page's clock, keys and clicks are its events, and
the scene is drawn in 3D. A click on a tile makes the walk say what
the tile is.

At the terminal the events are lines you type, then Enter: `tick 1`
lets a second pass, `key space` stops or starts the walker, and the end
of input (Ctrl-D) leaves. The map is printed whenever the walker has
moved; `@` is the walker.

```
tick 1
tick 1
key space
```

## Data

[`bridge.toml`](bridge.toml), the scenario: the mode (`walk`), the
zone it is played on, the walker's speed in tiles a second, the
seconds before it is lost and the gold for winning. The map is the
battlefield's, [`world/battlefield.toml`](../../world/battlefield.toml).

## Workarounds

None.
