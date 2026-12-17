# Castle Defense

Enemies come up the battlefield's road in waves, over the bridge, to
the castle gate. You build towers on the open ground to stop them, in the snow,
and you see it as a defender does: from behind the castle's wall, looking out
at the road (each level says `facing = ["out"]`). This is
its first level, Defend the Bridge: three towers, three enemies, five
waves. It is also played from the other side, as the besieger (Storm
the Bridge, below).

## How it works

The rules are [`Defending.xtl`](Defending.xtl), a mode (see
[`lib/README.md`](../../lib/README.md), `Mode`). Everything is an
array: the towers built are the rows of one matrix, the level's
enemies the rows of another, and a tick is a few expressions over
them, whatever their number.

- **Every tower against every enemy is one table**: how far apart they
  are. A tower whose time between shots is up takes, of the enemies
  within its reach, the one furthest along the road.
- A shot does its damage less the enemy's armor, never less than 1. A
  fire tower's shot also hurts everything within its splash of the
  target; an ice tower's slows what it hits to half speed for a while.
- An enemy that falls pays its bounty in gold; one that reaches the
  gate costs a life and is gone.
- Won when every wave has been sent and seen off with lives left; lost
  when no life is left.
- Winning tells the world the bridge was held and keeps the gold;
  losing tells it the gate was breached.
- Free towers found in the castle's dungeon and gate maze (the world's
  `gear.free-tower`) come into the next battle: each builds the tower
  chosen at no cost, the first spent before any gold. The line under
  the picture says how many are left ("Free towers: 1"), says when one
  is used and when none is left. Played to its end, won or lost, the
  world keeps those not used. [`free.xtl`](free.xtl) proves it.

## What you see

The towers and the enemies are models described in X_eTaL and made
through Blender ([`assets/`](../../assets)): the archer tower's wooden
deck, crossbow and green pennant, the fire tower's red band and
burning brazier, the ice tower's blue crystal; a hooded runner, a
brute in iron with a club, a shield bearer. A tower turns to where it
last shot and plays its fire clip; where a shot lands there is a
burst for a moment (dust for an arrow, fire, a splash for ice). Every
enemy of the level has its piece from the start, so a piece is always
the same enemy; one not on the road waits out of sight.

## Play it

```bash
just run defense        # the scripted game: builds refused, a level won, a level lost
just play defense       # play it at the terminal (type the events)
just test-game defense  # compare with the expected output
```

The events: `tick 0.05` lets time pass; `key 1`, `key 2`, `key 3`
choose the archer, fire or ice tower; `click X Y` builds the tower
chosen on the ground tile under that point of the picture (`choose R
C` on the tile of that row and column, which is what a script writes);
`key space` sends the next wave.

Tall towers hide what stands behind them on the 3D board: `key v`
sees the board from high above (again, as it was), and `key o` turns
it a quarter round. A click on the 3D board comes from the page as
`up X Y` and builds on the tile drawn there, however the board is
seen. Every game has these keys (the castle's README, Seen from
anywhere); the tower's shots are still silent, as the page plays
only music.

## Data

[`defend.toml`](defend.toml), the scenario: what you start with, the
waves (a letter an enemy), and a table each for the towers (cost,
range, damage, cooldown, splash, slow) and the enemies (hit points,
speed, armor, bounty, letter). The map and its road are the
battlefield's, [`world/battlefield.toml`](../../world/battlefield.toml).

[`hill-fort.toml`](hill-fort.toml), a level on another map: the
outlying fort on its rise, the road winding to and fro up the hill to
its gate ([`world/hill-fort.toml`](../../world/hill-fort.toml)), with
heavier waves. `defense.xtl` wins it with a written order of building
and loses it with nothing built.

[`level-3.toml`](level-3.toml), the storm, has a road that branches:
a track leaves the road where it first turns and joins it again before
the bridge, so there is more than one way to the bridge. A level says
its branches as `branches = ["16 4, 13 4, 13 7"]`: each branch's
corners, rows and columns of the map as its file draws it (not
turned), joined by straight runs. Its first and last corners are on
the road, the last nearer the gate; the tiles between are open ground,
and are laid on the map as road, so the board shows the track. Each
enemy takes the road or a branch, as the level's seed chooses, the
same seed always the same. A branch that is wrong is a message naming
the file and the field. `defense.xtl` wins the storm with a written
order of building (towers where the ways have met) and loses it with
nothing built.

The storm and the hill fort are played at dusk, and their light is
lifted so the road can be seen: a level may say `light = ["lift
1.0"]`, from 0 (its hour's light as it is) to 1. The low sun shines
from higher and stronger, the sky's light is stronger and paler, the
haze thinner; the sun keeps its evening color. A lift that is not a
number from 0 to 1 is a message naming the file and the field.

Behind each wall stands a town: the castle's village behind the
bridges (`village = ["seed 7", "wide 35", "deep 21"]`), and behind the
hill fort its own, smaller and from another seed (`village = ["seed
13", "wide 25", "deep 15", "walled"]`), so the fort's road climbs to a
town and not to a wall with nothing behind it. `walled` carries the
map's wall on past its edges and all round the town, so the town stands
inside one wall. `defense.xtl` counts its houses, keep and chimney
smoke, and checks that the wall's run holds the town's.

[`effects.toml`](effects.toml), named by every level: what the
difficulty chosen (Novice to Impossible) and the character's calling
do to the level: the starting gold, the lives, the towers' costs and
damage, and the enemies' hit points. With no difficulty chosen a level
plays at Normal; with no calling, without a bonus. Every level names
the callings file too (`callings = ["../../world/callings.toml"]`,
`lib/Calling`): a Merchant's towers cost less, an Engineer's hit
harder, and in the attack a Merchant's creeps cost less; each grows
with the profile's level to a cap. `callings.xtl` shows the towers'
and the creeps' costs and damage for each calling, the first level of
each side won by every calling, and Castle Defense with nothing built
lost by every calling, at level 1 and at the cap.

## Against the AI

In a match against the AI (the castle's scoreboard, M), the other side
of a siege is the AI's plan instead of the written one
([`Opponent.xtl`](Opponent.xtl)), written from a seed as the level
begins (the world's `match.ai`), with the written side's means: when
you defend, as many waves as written, each worth the same bounties,
of the kinds it chooses; when you attack, the written defender's
towers, in its order, each on the open ground that reaches the most of
the road. The rules are the same.

## The other side: Storm the Bridge

The same battlefield played as the besieger, the mode `attack`
([`Attacking.xtl`](Attacking.xtl)), seen from the camp toward the
castle (its levels say no `facing`, so the map is as drawn). You send
creeps out of the siege cart, up the road and over the bridge, to the
gate; the defender builds towers by a written plan, and they shoot as
the defender's towers do.

- The creeps' buttons are drawn on the board's near edge: the runner
  (quick, frail), the brute (slow, strong) and the shield bearer
  (armored), each with its cost. A click on one sends one of it at
  once, if your gold pays for it. The keys do the same in two steps:
  `key 1`, `key 2`, `key 3` choose a creep, `key space` sends one of
  the kind chosen.
- Creeps come out of the cart a gap apart, in the order sent. A tower
  takes the creep furthest along within its reach; armor is taken off
  every hit, never below 1, so shield bearers shrug off arrows.
- Your purse is the gold you hold in the castle's world, and never
  less than the level's `start` (`start = ["gold N", "cart M"]`). The
  siege cart holds M creeps at most (sixty), however full the purse.
- A creep on the road picks up loot as it walks: so much gold a tile,
  times the wave, and never more in all than it cost to send. The wave
  is 1 at the start and rises by one every so many seconds, to the
  last (`loot = ["gold 0.5", "every 30", "waves 5"]`); the line under
  the picture says the wave and its gold a tile. So creeps sent later
  pay themselves back sooner, but the defender's towers stand by then.
  [`attack-check.xtl`](attack-check.xtl) measures what each level costs
  to win from a new profile's purse: any one kind alone wins either
  level when sent as fast as the cart lets them out (at the last wave,
  two minutes in, with more gold than it began with but for shield
  bearers in the summer), and a careless siege (a creep every four
  seconds, met by the towers one at a time) is lost, but for shield
  bearers in the snow.
- Each wave has a goal: so many creeps through the gate by its end,
  counted from the start (`goals = ["1 2 3 4 5"]`, one a wave). The
  line under the picture and a label on the board's near edge say the
  wave, its goal and how many are through. A goal met as its wave ends
  pays a bonus into the purse (`bonus = ["gold 10", "more 2"]`: so
  much, and more for each creep through beyond the goal, once a
  creep); a goal missed is said, as a warning, and the siege goes on.
- Won when the last wave has come and its goal is met: the bridge is
  stormed, the gold left is yours, and experience is 10 and 5 a creep
  through, up to the last goal. With that many through before the last
  wave, the siege waits for it. Lost when your gold cannot pay for
  another creep, or the cart is empty, none is left on the road, and
  too few are through.
- Gear brought out of the castle's dungeon (the world's `gear.armor`,
  `gear.healthkit` and `gear.revive`) goes into the next siege: each
  piece of armor takes one more off every hit on every creep; `key h`
  (taken only while a kit is carried) uses a health kit, which makes
  every creep on the road whole again; a revive stands the next creep
  to fall up again, whole, where it fell. Played to its end, won or
  lost, the world keeps the kits and revives not used; the armor is
  worn out. Under the picture the siege's stats (gold, the wave,
  the towers) take a line, the gear carried the line under it, and
  the creep chosen and what was last said the next, so none runs off
  the picture. [`gear.xtl`](gear.xtl) proves each.
- Free creeps found in the dungeon and the gate maze (the world's
  `gear.free-creep`) send the creep chosen at no cost, the first spent
  before any gold; the buttons read "free, N left" while any is
  carried, the line under the picture says when one is used and when
  none is left, and a siege is not lost while one is left to send.
  Played to its end, the world keeps those not used.
  [`free.xtl`](free.xtl) proves it.
- Played to its end, a siege leaves marks in the world for the
  castle's hall of deeds: `fact.creep-through` once a creep reached
  the gate, `fact.siege-failed` when it was lost, `fact.storm-geared`
  when it was won with gear brought.

Its levels: [`attack-1.toml`](attack-1.toml) (summer) and
[`attack-2.toml`](attack-2.toml) (snow). Each is the defender's level
format with a `cost` for each creep, the defender's plan (`defender`:
a tower, its row and column, the second it stands), the loot and the
win. The
snow level's road branches as the storm's does (`branches`). Arrows
at the fork name the road and the track, pulsing slowly until the first
creep is sent; F, or a click on an arrow, chooses the way the next
creeps take: either (each as the seed chooses), the road or the track,
and the caption says which (`attack-check.xtl` proves it). In the
castle they are the attack road's second and third places.

```bash
just test-game defense  # also plays each level won and lost (expected/attack.in)
```

[`attack.xtl`](attack.xtl) plays the levels on events from standard
input: a line `level FILE` starts that level, and the events after it
are played on it.

## Workarounds

None.
