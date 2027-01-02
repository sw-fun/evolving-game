# The castle

Every game, level and place of Evolving Game, and the way from one to
the next. This is the game the others are parts of.

## How it works

- **Venues are data.** [`castle.toml`](castle.toml) lists every place:
  its title, the mode that plays it and its scenario, where it is on
  the map, the venue whose winning makes it known, what it needs of
  the world, and what it is about. A game is added by adding a venue.
- **The map is a mode** ([`Atlas.xtl`](Atlas.xtl), `map`), over a small
  map of the castle and its country
  ([`world/realm.toml`](../../world/realm.toml)). You see the places
  you have found; an open one is gone to by a click (or its number);
  a locked one says what it needs. D shows and opens every place.
- **A place not built yet** is still there
  ([`Sketch.xtl`](Sketch.xtl), `placeholder`): it says what it will
  be, and can be called done, with a real outcome. Building its game
  later is changing its kind and scenario in the file.
- **One program goes round them** ([`play.xtl`](play.xtl)): the map,
  then the venue chosen, then the map again, with one world state
  carried through. What you win in one game is there in the next: the
  gold kept at the bridge is the next level's to spend; a bridge held
  opens the crossing; a place won shows where it leads.

- **Experience, quests and achievements.** Winning brings experience
  (`resource.xp` in the world). [`castle.toml`](castle.toml) also lists
  the deeds: quests, known from the start, and achievements, hidden
  until earned; each is achieved when the names of the world it needs
  reach its least, and brings experience of its own
  ([`Deeds.xtl`](Deeds.xtl)). Each has a side: common (experience,
  gold, places won, the battlefield walked), the defender's (the
  bridges held, the gate fallen) or the attacker's (the bridge
  stormed in each season, a creep through, a siege failed, a siege won
  with the dungeon's gear, the winter camp walked, and the camp and
  the battlefield on foot both walked);
  a kind or a side not known is a message naming the file and the
  field. [`deeds-check.xtl`](deeds-check.xtl) proves the attacker's
  deeds earned by sieges and walks played. The program awards them after every game,
  the map says when there are new ones, and the hall of deeds
  ([`Ledger.xtl`](Ledger.xtl), `board`) shows them all: one long list
  in three sections (Common, Defender, Attacker, each with its count),
  so many lines at a time with a scroll bar. Up and Down, Home and End
  (`key up`, `key end` ...), Page Up and Page Down (`choose 7 -1`,
  `choose 7 1`) and the mouse wheel (`choose 6 -1`, `choose 6 1`, a
  notch) scroll it; B or Space goes back. A way to scroll that moves
  nothing (Up at the top, End at the end) says so on the foot line.

- **Music.** Every place plays a set of looping phrases: calm at the
  splash, the front door, the roads, the treasury, the hall and a talk;
  explore on foot and in the maze; sinister in the dungeon and the
  ray maze; battle at the bridge ([`music.toml`](music.toml)). The
  order of the phrases is a plan the program works out from the
  file's rules and a seed ([`lib/Music.xtl`](../../lib/Music.xtl)):
  rounds of A, the bed B once or twice, C, the turnaround D; no phrase
  too often in a row; now and then a round of a companion set or of
  the set in a slower or faster tempo; about forty minutes before it
  plays again. Leaving a place for one of another set, the music
  changes fast: a short bridge piece at the next bar line (release
  after a battle left, to-victory after one won and then a round of
  victory, fall after one lost and then defeat; call-to-arms into a
  battle, riddle into a walk or a maze), and the new set's
  first phrase at its end ([`../../docs/music-credits.md`](../../docs/music-credits.md)
  names the tunes they quote). Where no bridge fits (into the
  dungeon or the ray maze, back from a walk or a maze) the phrase
  playing fades out at its next bar line and the new set's first
  phrase comes in at once. The picture names it, and the page plays it, as loud as the
  world's `settings.music` (0 to 10) and silent with
  `settings.mute`. Every picture has a sound strip in a corner (the
  top right; the bottom right of a screen with its own menu): a click
  on the speaker, or \, mutes and unmutes; the minus and plus, or the
  keys - and + (= too, and [ and ]), make it quieter and louder. The
  sound is one for the whole game, whatever game slot, player or place:
  it is kept in the save as `sound.music` and `sound.mute`, in a
  browser at once, so a reload keeps it; a save keeping none plays at
  `front.toml`'s `sound`, volume 1, muted. The front door's Settings
  rows (Music volume, Music on or muted) are the same sound, heard at
  once ([`sound-check.xtl`](sound-check.xtl)). The music is the user's
  own, encoded from WAVs
  into `assets/music` by `just music`.

- **Settings without leaving.** In every game the strip's gear (or
  the key ,) opens a settings panel and pauses the game as it stands:
  the music's volume and on or muted, Dark places (higher contrast in
  every dark place, or as they are: kept as the world's
  `settings.contrast`), then Resume playing (the gear,
  , or Esc too), or Exit to start menu (the profile's home on the
  front door) ([`pause-check.xtl`](pause-check.xtl)).

- **Seen from anywhere.** In every game V sees the 3D board from high
  above, or as it was, and O turns it a quarter round, so a tall
  tower or wall hides less; the look is kept in the world as
  `settings.view` (0 to 7). The labels over the board follow, and a
  click on the board (the page sends `up X Y`, the pointer let go
  there) is the click on the flat picture that shows the same place,
  so a game knows only its own clicks
  ([`lib/look.xtl`](../../lib/look.xtl)). The flat picture is always
  seen as it is.

- **Kept between visits.** In a browser the world (gold, experience,
  places won, deeds) is saved after every game and read back when the
  page is opened again. A profile's home has Start over, which asks
  first, then forgets what that profile has won and keeps its character,
  its settings and every other profile. At the command line
  nothing is kept, so a run is only what its events make it.

- **Three games taken from X_eTaL-games.** The gate maze
  ([`Warren.xtl`](Warren.xtl), `maze`), the dungeon
  ([`Depths.xtl`](Depths.xtl), `dungeon`) and the second maze
  ([`Passage.xtl`](Passage.xtl), `raycaster`) are that repository's
  maze, dungeon and raycaster, their rules libraries used as they are:
  each mode here enters one from the map, hands it the keys, and makes
  its way out an outcome (experience; the dungeon's gold comes out
  with you). Their data are `maze.toml`, `dungeon.toml` and
  `raycaster.toml` here. The gate maze's way out is chosen by the
  seed among the open blocks at least half the longest walk from the
  start, so a maze is not always as long as it can be, and a steady
  light grows over the view as you near it (from `glow` steps away in
  `maze.toml`). In it and in the dungeon a key held goes on: a tap is
  one step or turn, and held, the key is taken again after 0.3 s and
  every 0.2 s until it is let go (`lib/Held.xtl`). The ends of its
  dead ends hold gold, gear, or a giant
  rat that drives you a step back, or a token (a tower-wright's: a
  free tower in your next Castle Defense; a recruiter's: a free creep
  in your next siege), dealt from the deck in `maze.toml`, each drawn
  ahead on the floor and on the map as its `shape` (a pile of coins, a
  shield, a helm, a rat, a token with a tower or a creep's arrow);
  what you take comes out with you by the way out
  ([`maze-check.xtl`](maze-check.xtl)). The dungeon also holds gear, a symbol each
  (only the monsters are letters: r a rat, g a goblin): [ armor, % a
  health kit, * a revive, and on some maps the tokens, ^ a free tower
  and ~ a free creep. Walk onto one to pick it up;
  found the way out, it comes out with you into the world
  (`gear.armor`, `gear.healthkit`, `gear.revive`), is shown on your
  home screen, and goes into your next siege as the attacker (the
  defense game's `attack` mode). [`gear-check.xtl`](gear-check.xtl)
  proves it. The tokens come out as `gear.free-tower` and
  `gear.free-creep`, added to what the world holds, and are spent in
  the next battle ([`finds-check.xtl`](finds-check.xtl)). In the second maze something comes after you: it
  stirs a few steps behind you, waits, then walks the maze toward you
  by the shortest way, its pace and wait by difficulty
  (`raycaster.toml`'s `pace` and `wait`: on Novice a tile in 1.6 s
  after 8 s, on Hard in 0.75 s after 3 s; you walk one in 0.4 s). If
  it reaches you on Novice you are back at the start and it back where
  it began, waiting again (`caught`: Novice cannot be lost); on any
  other difficulty the maze is lost and stays open to try again.
  Gear from the market takes a catch first, on any difficulty: a
  shield, then armor, then a health kit, one a catch; you stand where
  you are, the chaser goes back where it began and waits again, and
  the caption says what took the blow and what is left. What is used
  is gone from the world however the maze ends. A potion of
  invincibility from the market is a way through for a maze you
  cannot beat: P drinks it, and for 25 seconds (`raycaster.toml`'s
  `potion`) the chaser cannot catch you; worn off, it goes back where
  it began and waits again. Out of the door after drinking one, the
  maze is passed, not won: the places after it open as after a win,
  but it brings no experience, it is not counted among the places won,
  and it earns no deed ([`pass-check.xtl`](pass-check.xtl) proves the
  rule, the same for every way bought through a place). A line at the
  foot of the picture says how long it still holds, or how many you
  carry; P with no potion says the market sells them.
  The gate maze and the dungeon have their own ways through, G in
  both, paid from the gold you carry only once you are out, and passed
  as the potion's maze is: in the gate maze a guide (`maze.toml`'s
  `guide`, 40 gold) leads you to the way out by the shortest way, a
  step every 0.3 s; in the dungeon the monsters take a bribe
  (`dungeon.toml`'s `bribe`, 50 gold) and are gone. The winter camp's
  towers' crews take one too (the walk game's README). With too little
  gold, G says so; the offer is drawn at the foot of the maze and under
  the dungeon's map ([`ways-check.xtl`](ways-check.xtl)).
  It is drawn among the walls and on the mini map.
  [`chase-check.xtl`](chase-check.xtl) proves it, and that the maze
  can be walked to the door ahead of it. The second maze is walked as
  on foot: walking into a wall at a slant slides you along it, and a
  click on the view turns you toward the place clicked and walks you
  there (to the floor clicked, or up to the wall), until a wall stops
  you or a key goes down ([`glide-check.xtl`](glide-check.xtl)).

- **The city.** Inside the gate, the village seen behind the wall is
  walked on foot (the walk's `Roaming`, the scenario
  `../walk/city.toml`): its houses make a maze; you start deep in it
  and find the way through the streets to the keep's door.

- **The winter camp.** The besiegers' tents and cook fires in the
  snow, walked on foot (the walk's `Roaming`, the scenario
  `../walk/camp.toml`) from the south to the palisade's gate, your own
  way over open ground: towers rise from the ground as you near the
  wall and shoot while you are within their reach. It is the
  attacker's first level: no tower stands on the road, so walking
  straight up it you take hits but come to the gate; running round the
  towers is quicker and costs less. The difficulty chosen sets your
  health and how much a shot hurts: on Novice the towers cannot shoot
  you down and the caption hints the way round. Shot down, the walk
  stays where you fell and says so: Enter or a click tries again from
  the start, B (or Esc) goes back to the map, the attack lost and
  nothing changed.

- **Cards.** A walk whose scenario names a painting (`art`) opens with
  a card of it ([`Overture.xtl`](Overture.xtl), `card`): space or a
  click goes on, B goes back. The long bridge opens with the bridge painting, the
  city with the keep.
- **The long bridge.** The walk across the bridge to the castle's gate
  (the scenario `../walk/crossing.toml`). Its troll keeps it: it opens
  only once you are past him (`fact.troll-way` 1), on the map (where
  it also needs the bridge held) and on the road of levels.
- **The road through the fields.** The attacker's approach, as the
  painting from the tower shows it: out of the forest and along the
  winding road between the fields and their walls to the town's gate
  (the scenario `../walk/fields.toml`, its map
  [`world/fields.toml`](../../world/fields.toml)). The field walls stop
  you; the road goes through their gaps. It opens with the painting
  from the tower. It is dusk, and lightning now and then shows the
  dark fields under a cold white light that fades in under half a
  second (never two strikes in three seconds).
- **The hill fort.** A level of Castle Defense on the outlying fort's
  hill: the road winds to and fro up the hill to the fort's gate (the
  scenario `../defense/hill-fort.toml`, its map
  [`world/hill-fort.toml`](../../world/hill-fort.toml)).
- **The bridge troll.** A talk ([`lib/Talk.xtl`](../../lib/Talk.xtl), `talk`,
  [`troll.toml`](troll.toml)) with Grubb, who keeps the long bridge
  and wants fifty gold, or the answer to his riddle, before you cross.
  His greeting moves and is spoken in his own voice (heard once, at the
  sound strip's level); the round button at the foot of its frame, on
  the right, plays it again. His later lines have his painting. Carrying
  sixty gold or more, he asks one of his hard riddles. He has eight
  riddles, four of them hard, and
  which one he asks is dealt by the game's seed and the gold you
  carry, so coming back with other gold may bring another.
  The talk shows the gold you carry at its top right, so his toll can
  be weighed against it.
  Getting past him is what opens the long bridge; there is no fighting
  him. He says something; you choose an answer by its number, by Up
  and Down and Enter, or by a click; he replies, and the talk goes on.
  The ways past him: pay his toll, answer his riddle, haggle (once a
  wrong answer to the riddle has made him willing), or ask his name and
  make a poem of it. Carrying a little less than his toll, you may offer
  two under it, and he takes it with a remark. Carrying less (five gold
  or more), say so: he comes down to all you carry, and you may haggle
  a coin off, then another, and no more. A few coins, far under, he will
  not take: earn some more (the treasury) and come back. Or praise his bridge and sneak past while he admires
  it: a chance, dealt by the game's seed and the gold you carry, that
  he never looks up; else he catches you, adds three to the toll as a
  fine and sends you back to his greeting (caught once, he watches you:
  the same chance fails again). Insult him past his patience and he is angry;
  insult him again, or run for it, and you end up in the river; or
  walk away. Losing is not for good: he is there to be
  talked to again, and winning later opens the way.

  A talk is a state machine. Its state is where the talk is, what has
  been said, and the character's measures; each answer is a step, and
  the character's strategy chooses the reaction among the written
  ones. Grubb's strategy ([`lib/Strategy.xtl`](../../lib/Strategy.xtl), its
  measures, tags and rules in `troll.toml`) is greed and pride: flattery
  lowers his toll a gold a time, and haggling by two, never below forty
  (his lines say the toll as it stands: "Fifty gold" becomes
  "Forty-eight gold"); each insult uses up his patience, and out of it he is angry
  until you apologize or go; a wrong answer to the riddle makes him
  willing to haggle. Some answers depend on the world: paying is one
  only with the gold for it, and some are only there once you have
  learned something earlier in the talk. What you pay or learn is kept
  in the world (`resource.gold`, `fact.troll-name`,
  `fact.troll-riddle`), and so is the way: `fact.troll-way` 1 when he
  lets you over, -1 when he throws you off. Won, the place is done and
  brings experience.

  A talk is TOML: nodes (the character's lines and 2 to 4 answers, an
  answer perhaps a slot of alternatives, the first that may be given
  shown), answers (your words, the reply, the next node or an end, what they
  do, their tags and when they are shown), and the strategy (measures
  with their start, floor and ceiling; how each tag moves them; rules
  that, when a measure crosses a line, send the talk elsewhere or say
  another reply). A file that is wrong, such as an answer leading to a
  node there is not, a tag the strategy lacks or a measure there is
  not, is a message naming the file and the field. His portrait is the
  user's own painting, `docs/images/bridge-troll.webp` (served as
  `art/bridge-troll.webp`), tinted red when he is angry or you have
  lost; his greeting (`greeting` in `troll.toml`) is
  `docs/images/bridge-troll-greet.webp` and `.ogg`, made from the
  user's own video by `scripts/troll-greet.sh`. [`talk-check.xtl`](talk-check.xtl) walks every ending and his
  strategy; [`images/look/troll.png`](../../images/look/troll.png)
  shows the talk.

  A character can also stand on a cell of a walk's map
  ([`lib/Cast.xtl`](../../lib/Cast.xtl)): the walk's scenario lists
  its `characters`, each with its `cell`, its `talk` file and the
  `model` it is drawn as. Walking into one opens its talk, the walk
  waiting; when the talk ends the walk goes on from where it was, and
  what the talk changed comes out with the walk's outcome.
  [`meet-check.xtl`](meet-check.xtl) walks to the gate past Grubb
  standing on the road (`fixtures/bridge-grubb.toml`), pays him and
  walks on; a cast that is wrong is a message naming the file and the
  field.

- **The idle games are a reward.** A new profile sees neither the
  treasury nor the war chest: not on the map, not on a road, not on its
  home. Holding the first bridge (Defend the Bridge: summer) unlocks
  the treasury; storming it (Storm the Bridge: summer) unlocks the war
  chest (each venue's `from` in [`castle.toml`](castle.toml)). The win
  that unlocks one says so once, on a card of its own over the idle
  game's painting ([`Unlock.xtl`](Unlock.xtl), `unlock`: "Unlocked: the
  treasury", what it is and where to find it; any key or a click goes
  on). From then on the profile's home has its line, saying what it
  is, and the front door's help says it too. They are no level of a
  side's map: an idle game is played between the places, from the
  home or from the level map, where each unlocked one is a gold coin
  at the top right of either side's map, its letter on it (T the
  treasury, W the war chest) and a tooltip saying what it is; its
  letter or a click on the coin goes there, and the caption names it
  ([`road-check.xtl`](road-check.xtl)).
- **The treasury.** An idle game ([`Hoard.xtl`](Hoard.xtl), `idle`,
  [`treasury.toml`](treasury.toml)) that multiplies your winnings.
  Your gold is its coins: it opens with the gold you carry, buying
  spends it, and leaving keeps what is left (space or B carries the
  coins out, Esc leaves with them too). The coins come in while you
  watch, the count rising each second, but only up to this visit's:
  what every place won elsewhere since your last visit left (15 a
  place, before anything is bought, at a coin a second) and a purse of
  30 every visit (a coin a second); then it says all is in and that
  winning a place fills it again. 1 2 3 4 buy a mint, a counting house,
  a merchant fleet and a royal bank, each making the coins come faster
  and every place won bring more, each opening when you own five of
  the one before. C, or a click, strikes a coin by hand, ten strikes
  for each place won. Every key answers: one that changes nothing (a
  strike with none left, a thing not open or too dear) says why, and
  pressed again counts the tries ("(tried 2 times)"). Every deed in the hall of deeds is renown (each
  place won brings more), and relics found in the dungeon, the mazes
  and at the bridge each make one thing better: what things cost, the
  rate, what waits for you, or a strike. Its picture lies over the
  treasury painting. [`idle-check.xtl`](idle-check.xtl) measures what
  the treasury and the war chest pay against a won battle.
- **The war chest.** The attacker's idle game, the camp's counterpart
  of the treasury ([`Warchest.xtl`](Warchest.xtl), `chest`,
  [`warchest.toml`](warchest.toml)), multiplying your winnings the
  same way (your gold is its crowns; 20 crowns a place won before
  anything is bought, and a purse of 40 every visit, both coming in
  while you watch): 1 2 3 4 5 buy foragers, a raiding party,
  a siege workshop, a mercenary company and a war council (which
  doubles everything), each opening when you own enough of the one
  before; space or B carries the chest out as gold. R, or a click,
  raids by hand, five raids for each place won. Every deed raises a war
  banner (each place won brings more), and trophies taken at the gate, in the dungeon and in the
  mazes each make one thing better. It is the treasury's game on its
  own file: the file names what it keeps in the world (`chest.*`, never
  the treasury's `idle.*`), its words, its painting and its hand key.
  The gold either one carries out is the world's `resource.gold`, the
  gold every other game spends (Castle Defense starts a level with
  it).
- **The market.** The merchant's stall ([`Market.xtl`](Market.xtl),
  `market`, [`market.toml`](market.toml)), where that gold buys gear.
  It is known from the start: a coin with M on it at the top right of
  either side's level map, after the idle games unlocked; M or a click
  on it goes there, as does the Market line of a game's home. The
  goods, with their prices (each between a
  twentieth and a fifth of what a won battle brings at most): armor
  (55 gold), a shield (40), a potion of strength (50), a health kit
  (30), a potion of agility (35, five carried), a scroll of stealth
  (45), a scroll of smoke (40), at most three of each of the others
  carried, and a potion of invincibility (55), one carried. Each is kept in the
  world under its gear name (`gear.armor`, `gear.shield`,
  `gear.strength`, `gear.healthkit`, `gear.agility`, `gear.stealth`,
  `gear.smoke`, `gear.invincible`), and its line says where it is spent: armor and health
  kits in a siege as the attacker, as the dungeon's are; the potion of
  invincibility in the second maze, which it passes rather than wins;
  the others on foot where towers shoot (R, H, F and X, or the
  gauge's buttons; strength and stealth as the walk starts). Each line
  fits the panel (at most 100 letters). A shield, armor and a health kit also each take one catch in
  the second maze. 1 to 8, a click on a line, or Enter on the line chosen (Up and
  Down choose) buys one; space or B is done, and Esc leaves the same
  way: the gold left and the goods are kept either way. Every key
  answers: a buy you cannot pay for says what it costs and what you
  have, a fourth of a good says you carry the most, and any other key
  says which keys buy. A visit is never a place won.
  [`market-check.xtl`](market-check.xtl) proves the buying, the gear
  spent in a siege, and the prices against a battle; a wrong file is a
  message naming the file and the field.

- **The level maps.** Each side's levels are a mesh
  ([`Roads.xtl`](Roads.xtl), `roads`, [`levels.toml`](levels.toml)):
  the castle's places, each on a place of a small grid (a column and a
  row) and joined to others, both ways, from a tutorial to the hard
  ones, drawn as a graph over a painting (the keep for the defender,
  the bazaar for the attacker). The world's `session.side` says which
  (1 defends, 2 attacks): one graph a side. The
  tutorial is open from the start; a level opens when any level joined
  to it is won, so the tutorial won opens two paths, and paths cross
  and join again, so a level can be bypassed by another way round. A
  level whose entry needs more (the long bridge: `needs =
  "fact.troll-way"`) opens only once that is so, and says why while it
  is locked ("locked, pass the troll first"). A level won stays won,
  and the levels joined to it are open. Only the levels won and open
  are shown, each named by its short label under its circle (no
  number), with the roads between them; resting the pointer on a
  circle shows its tooltip (the venue's full title, the tutorial
  named so, and for a dim ring what opens it). Every level is played
  at the difficulty chosen, which the map's caption says once ("You
  play on Novice."); `levels.toml`'s tiers order the campaign and are
  not shown, but for the tutorial's; a level joined to one of them is a dim ring with no
  name, so you see where a path leads, and the rest is hidden until
  it is near. The picture is scaled to the levels shown, so it never
  scrolls, even with every level shown (`campaign.all`, the key D of
  the realm's map). A done one has a check, an open one is gold, and
  an attacker's place with no attack version yet says so (the
  defender's is played); chosen, a dim ring says what opens it. An
  idle game unlocked (the treasury, the war chest), and the market,
  is a coin at the top right, outside the mesh: it opens nothing. The
  arrows follow the land's roads out of the place your banner stands
  on: each road answers the arrow nearest its heading (up is north,
  as the land is always seen), and goes to the nearest level named
  along it; at a fork a sign over each road names its arrow, and a
  line above the chosen one says where each leads. Enter, space or a
  click on its circle goes there, if it is open, by setting
  `campaign.go`; B, backspace or Esc goes back. A key that does
  nothing (an arrow with no road that way, Enter on a locked level)
  says why at the foot, and pressed
  again counts the tries
  ([`why-check.xtl`](why-check.xtl), with the hall's, the idle games'
  and Castle Defense's). The file is
  checked when read: a join to no level of the side, a level no join
  reaches from the tutorial, two levels on one place, a column or row
  that is no digit, each is a message naming the file and the field.
  [`road-check.xtl`](road-check.xtl) plays both meshes on scripts of
  events: the opening as levels are won, a bypass, every level
  reached, the picture at the start, midway and full (drawn as text:
  `rd:s_ketch`), the arrows and clicks, the tooltips (escaped for
  SVG), and the files that are wrong.
- **The land map.** In a browser that draws 3D, the level map is the
  land itself ([`Land.xtl`](Land.xtl),
  [`../../assets/land/places.toml`](../../assets/land/places.toml)):
  the two kingdoms in 3D, each level shown at its place (defending,
  your own kingdom's; attacking, the other's), near what it is: the gate
  maze at the castle's gate, the dungeon and the second maze by its
  walls, the city in its town, the battlefield before the castle and
  the winter camp on the way from the border; the bridges, the troll and
  the long bridge out at the water and the clefts. A few more places
  (woods, a meadow, a crossroads and an inn in each kingdom) are kept
  for quests to come and not shown yet. The land is under low cloud but
  round your castle, the levels named and the roads from the castle to
  them; a level shown only as a dim ring is under thin cloud. Your
  banner walks the roads from the level chosen before to the one
  chosen now (from the castle at first: a defender's own, an
  attacker's the enemy's), and the camera follows it; the wheel zooms
  toward the pointer and a drag flies over the land, always looking
  the same way. Each place shown has a flag: black and white checkered
  won, a green arrowhead open and not yet played, a red X lost and
  open to try again (kept as `venue.ID.lost` until it is won); the
  shapes differ, so the colors are never the only sign. Resting the
  pointer on a place shows its name, its level and how it stands; a
  click on a place walks the banner there, and a click on the place
  it stands on goes to its level, if it is open. The title, the menu
  bar and the words stay over it, and the graph is the picture where
  there is no 3D (`?flat`). [`land-check.xtl`](land-check.xtl) shows
  each side's places, clouds, paths and scenes, the arrows' roads and
  signs, a click on a place, and the flags won, open and lost.
- **Game slots.** The first screen is five game slots
  ([`Slots.xtl`](Slots.xtl)), empty at first. An empty slot begins a
  new game: "Good or evil?" first, each kingdom's story told under the
  choice and its banner drawn, then a typed name, the calling and the
  look (on a tablet, a tap on the name screen opens its on-screen
  keyboard); the game is kept in its slot at once. While a new game is
  made, Backspace or B steps back a screen (from good or evil, to the
  slots, keeping nothing), and Esc leaves. Until a level of the game
  is played, its home has Change character: good or evil, the calling
  and the look again (the name kept; B steps back, and from good or
  evil home again with nothing changed). A used slot shows its
  game (the name, the kingdom it serves and its banner, the calling,
  the level and the places held) and resumes it. Free a slot lists the
  games; one chosen is asked again in the picture (No chosen), and Yes
  forgets it. A save from before the slots keeps every game: each
  profile is a slot (more than five if it held more), serving the
  Lowlands, and a save from before the profiles is the game "player"
  ([`slots-check.xtl`](slots-check.xtl), with
  [`fixtures/old-save.txt`](fixtures/old-save.txt) and
  [`fixtures/old-world.txt`](fixtures/old-world.txt)).
- **Two kingdoms at war.** [`kingdoms.toml`](kingdoms.toml), read and
  checked by [`Kingdoms.xtl`](Kingdoms.xtl): the Kingdom of the
  Lowlands (good: Blue-blood the Pure, blue and yellow, Fordhall on
  the flat) and the Kingdom of the Craggy Coast (evil: Crimson the
  Cruel, red and black, Skerryhold on its crag), each a name, a king,
  colors, a banner, a castle, lands, a story and what it fights for.
  The world keeps the kingdom a game serves (`character.kingdom`);
  defending holds its own castle and attacking besieges the other's,
  and the home, the side's choice and the level maps say so ("Defend
  Fordhall", "Attack Skerryhold"). A file that is wrong is a message
  naming the file and the field
  ([`kingdoms-check.xtl`](kingdoms-check.xtl)).
- **Why we fight.** [`talks.toml`](talks.toml), read and checked by
  [`Rally.xtl`](Rally.xtl) (`rally`): the king of the kingdom you
  serve, or one of his captains, speaks to you in the kingdom's own
  voice at six moments, each once a game: a new game begins, before
  your first siege, your first place won, a place lost, before your
  first hard level, and on the eve of the castle (before the gate
  maze). The talk is drawn over the kingdom's banner; any key or a
  click goes on. A talk is for a kingdom, a moment and a side
  (defend, attack or any), and `{name}` in it is your name; every
  kingdom needs a talk for every moment, and a file that is wrong is a
  message naming the file and the field
  ([`rally-check.xtl`](rally-check.xtl)). The profile named debug
  hears none.
- **Fordhall bright and in gloom.** Fordhall has two paintings of the
  same street, one bright and one in gloom (`paintings` in
  [`kingdoms.toml`](kingdoms.toml); Skerryhold has none). Which one is
  shown follows the war ([`War.xtl`](War.xtl)): Fordhall is in gloom
  while the Craggy Coast holds any of the Lowlands' places, and bright
  otherwise. The Lowlands' why-we-fight talks and the market's stall
  stand over the painting that matches. Choosing the side, defending
  Fordhall is its bright street and attacking it is its street in
  gloom; on good or evil, the Lowlands' story is told over the bright
  one. When a game changes Fordhall's fortunes, a card comes up before
  the map ([`Turn.xtl`](Turn.xtl), `turn`,
  [`turns.toml`](turns.toml)): the painting fades from one mood to the
  other and says why (the siege lifted, or dark days); any key or a
  click goes on ([`turn-check.xtl`](turn-check.xtl),
  [`war-check.xtl`](war-check.xtl)).
- **The kingdoms' lands.** The level maps are the kingdoms' lands:
  the defender's mesh is the places of the kingdom you serve, the
  attacker's the other kingdom's (a Crimson player defends the
  coast's places and attacks the Lowlands'). Each place named flies its holder's banner in its
  circle, and its tooltip and the caption say who holds it: a place you
  hold keeps your banner, a place you storm takes it. A label may
  differ by whose lands a place is (`label = "Hill fort|Cliff fort"`,
  the Lowlands' first). The hall of deeds is titled by the kingdom
  served ("The hall of deeds of the Lowlands")
  ([`road-check.xtl`](road-check.xtl), [`castle.xtl`](castle.xtl)).
- **The war and the scoreboard.** The war is one state in the world
  ([`War.xtl`](War.xtl)): who holds each place of either kingdom's
  lands (`war.held.K.ID`), and how many sieges each kingdom has won
  and lost (`war.won.K`, `war.lost.K`). After every game the castle's
  program records it: a place won is taken by the kingdom you serve,
  and a siege (a defense or an attack) won or lost counts for both
  kingdoms, won by one and lost by the other. The level maps fly the
  banners the war says. The scoreboard
  ([`Scoreboard.xtl`](Scoreboard.xtl), `scoreboard`), the third line of
  a game's home, shows each kingdom's banner, name and king, the
  places it holds, its sieges won and lost and its deeds, your kingdom
  framed; B or the space bar goes back. Starting over forgets the war
  ([`war-check.xtl`](war-check.xtl)).
- **A match against the AI.** The scoreboard's M is the other
  kingdom's turn: its AI besieges one of the places you hold (one you
  have won, or else the first) and you defend it. From then on every
  siege's other side is the AI's plan, written from a seed as the
  siege begins: its waves when you defend, its towers when you attack
  ([`../defense/Opponent.xtl`](../defense/Opponent.xtl)). In a match a
  siege of your own lands lost is the place lost to the other kingdom,
  until you win it again ([`match-check.xtl`](match-check.xtl)).
- **The front door.** Before the castle ([`Front.xtl`](Front.xtl),
  `front`, [`front.toml`](front.toml)): the slots, the character (a
  calling, a build, pronouns, a title for a Witch/Warlock, a cloak),
  the game's home (play, the hall of deeds, the scoreboard, the
  treasury and the war chest once each is unlocked, the market, settings, back to the slots, start
  over), then the side
  and how hard. What the calling screen says each calling does is what
  it does: the callings file ([`world/callings.toml`](../../world/callings.toml),
  `lib/Calling`) on foot, where things are bought and for a Herald's
  more experience from a place won (`play.xtl`), and
  `games/defense/effects.toml` in Castle Defense. An advantage grows
  with the profile's level (1, and one more for every 100 experience)
  to a cap, and the profile's home says what it is now, under its
  heading ("Level 4 Spy: towers see you 1.25 tiles closer, and miss
  35% of shots."), the experience, gold and gear below. Up and Down choose a line, Left and
  Right change it, Enter, space, a click or its number takes it,
  Backspace goes back. Settings is a list: the default difficulty,
  pronouns, title, cloak, the music's volume (0 to 10, 1 at first,
  the game's sound: `sound.music`; Left and Right stop at the ends,
  taking the line goes round) and mute (`sound.mute`, 1 when muted,
  at first).
  [`front-check.xtl`](front-check.xtl) plays it on
  scripts of events.
- **The menu bar.** Along the top of every front-door screen and the
  road of levels ([`Menu.xtl`](Menu.xtl)): Home (H), Hall of deeds
  (D), Settings (S), Help (?) and Leave (Q), each a button to click or
  a key, in small letters or capitals. Help shows the screen's help
  over it until the next key or click; Leave goes back to the
  slots. Hall is grayed out where no game is chosen (the slots, a new
  name being typed). While a name is typed the letters are the name's: click
  the bar (or ? for help). From the road, the bar leaves saying where
  to (`menu.go`: 2 the hall, 3 settings, 4 the profiles), and the
  castle's program goes there.
- **Portraits.** [`Portrait.xtl`](Portrait.xtl) draws a character
  standing, seen from the front, as SVG: `pt:s_vg` places the figure
  in a picture and `pt:c_ard` gives a whole 300 by 400 card. A calling
  (1 Soldier, 2 Merchant, 3 Spy, 4 Thief, 5 Witch or Warlock,
  6 Engineer, 7 Herald) adds what it carries and wears: a sword and a
  tabard, a coin purse and a fine hat, a hood and a half-mask, a
  dagger and a dark scarf, a staff and a pointed hat, a hammer and an
  apron, a horn and a banner. A build from 1 (masculine) to 7
  (feminine) changes the body by small steps: shoulders and jaw
  narrower, the waist shaped, the hair longer, the brows finer, a
  beard at 1 and 2 and stubble at 3. The cloak is in the color given.
  [`portrait-check.xtl`](portrait-check.xtl) prints a few cards;
  [`images/look/portraits.png`](../../images/look/portraits.png) shows
  every build of the soldier and the witch, and every calling.

[`Venues.xtl`](Venues.xtl) reads the venues for the others.

## Play it

```bash
just run castle        # the scripted tour of the venues, the map and a placeholder
just play castle       # the castle at the terminal (type the events)
just test-game castle  # compare with the expected output
```

A quest or an achievement is added as a venue is: a `[deed.NAME]` in
the file.

The events: `choose 1 N` goes to venue N from the map (a click on its
marker does the same); `key D` shows every place; in a place not built
yet `key space` calls it done and `key b` goes back; `choose 0 0`
leaves any game for the map. On the front door and the road of
levels, `key h`, `key d`, `key s`, `key ?` and `key q` are the menu
bar's (or a click on it). Each game's own events are its own.

## Data

[`castle.toml`](castle.toml): the venues. [`levels.toml`](levels.toml):
each side's mesh of levels, by the venues' ids, with their places and joins.
[`market.toml`](market.toml): the market's goods, their prices, the
most of each carried, and where each is spent. The games' scenarios are
their own (`../defense/level-1.toml`, `../walk/roam.toml` ...).

## Workarounds

None.
