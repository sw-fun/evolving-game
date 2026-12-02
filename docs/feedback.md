# Feedback

What players and testers reported, one item an entry, and what was
done about it. Reports arrive as emails the user forwards; an entry
says what was reported in our words and never who reported it (no
names, no addresses). The maintenance saga (`lanes/maintenance`, plan
D25) has a step for each item to fix.

Status: new (logged, not triaged), triaged (a step exists), fixed (the
commit), won't fix (why), duplicate (of which).

| Item | Reported | What | Status | Step |
|------|----------|------|--------|------|
| F1 | 2026-11-21 | Starting a new game erased the player's profile. New game, clicked by accident while looking for the hall of deeds, erased the profile and its progress and asked for a new profile, where a way back to the main menu was expected. Confirmed in the code: the header's New game button removes the whole save from the browser, so every profile goes, not only the current game's progress. | fixed: the page's New game is gone; a profile's home has Start over, which asks first (No chosen) and forgets that profile's winnings alone | 001 |
| F2 | 2026-11-24 | The fields are too dark: not unplayable (beaten), but better if you could see. Suggested: brighter, or a lantern the player carries. The user's answer: lightning that every so often shows the field under light. | fixed: lightning over the fields, the gaps drawn by the seed (4 to 10 s, never under 3), each a flash fading in 0.4 s, in the 3D light and over the flat picture; no thunder (75142f4) | 002 |
| F3 | 2026-11-21 | Detailed notes on the progression, the bridges, the city, the mazes, the dungeon and the treasury. | split into F7 to F18 (the email's text) | |
| F4 | 2026-11-22 | Gameplay and navigation issues. | split into F19 to F21 (the email's text) | |
| F5 | 2026-11-23 | Path colors; characters that move too fast; the restart buttons. Only a summary was forwarded. | new: needs the email's text | |
| F6 | 2026-11-23 | The music and map keys (M for the mini map, \ to mute) and the music's transitions. | fixed: M is the map in every game, \ mutes, [ ] the volume; bridges between music sets (D21, D23) | |
| F7 | 2026-11-21 | Praise: the look is professional; the order of the places suits the progression; attack and defend both there. | no action | |
| F8 | 2026-11-21 | The bridges' approaches could branch: more than one path to the bridge. | fixed (D32): the storm and the snow attack have a track cutting the road's loop, each walker's way dealt from the seed | 008 |
| F9 | 2026-11-21 | The storm bridge is hard to see: the path approaching the bridge is lost in the low visibility (summer and snow are fine). | moved to the year's saga: the storm becomes Spring's showers, lit by lightning (D26) | 003, reserved |
| F10 | 2026-11-21 | The gate maze seems made as you play, always as long as it can be. Confirmed in the code: X_eTaL-games' maze puts the way out at the open block farthest from the start, so every maze is its longest walk. | fixed (D36): the way out is a block at least half the longest walk from the start, dealt by the seed | 006 |
| F11 | 2026-11-21 | The city needs a map, or a key for a view from above. | fixed: the city's mini map (M) | |
| F12 | 2026-11-21 | In the city, walking against the white buildings goes into them: a door and a window show inside, with none outside; walking near the buildings is awkward. Keep the walker off the walls. | fixed (D35): on foot you stop short of a building and slide along it | 004 |
| F13 | 2026-11-21 | The city could have buildings of more colors, with doors and windows. | fixed (D35): houses and halls have doors and windows on every side, three colors of house and two of hall, dealt by the seed | 007 |
| F14 | 2026-11-21 | The gate maze: monsters, gold or gear at the ends of dead ends. | fixed (D36): a deck of finds dealt to dead ends (purses, a shield, a helm, giant rats), kept by leaving by the way out | 010 |
| F15 | 2026-11-21 | The gate maze: a light that grows as you near the way out (asked for as a strobe; a steady glow or slow pulse instead, no flashing, for players sensitive to it). | fixed (D36): a steady warm glow, no flashing, growing over the last 20 steps to the way out | 009 |
| F16 | 2026-11-21 | The second maze: something chasing you to the exit; its look is too busy (like a screen saver). | fixed (D38): a hooded chaser walks the maze toward you at half your pace; the walls are four shades of gray stone | 012 |
| F17 | 2026-11-21 | The dungeon: more items as letters (armor, health kits, revives), won there and used when attacking the tower. | fixed (D37): armor, health kits and revives in the dungeon, carried out and spent in the next siege | 011 |
| F18 | 2026-11-21 | The treasury gives more gold than playing the games; its rates (or multipliers) need balancing against the battles. | fixed (56d1519): the treasury and the war chest earn only from places won elsewhere, nothing while you wait, and strikes by hand are so many a place won (D30; measured by games/castle/idle-check.xtl) | 005 |
| F19 | 2026-11-22 | Everything must be done in order before the treasury or the war chest can be reached. So in the data: the treasury is made known by winning the dungeon; the war chest by the camp. The user's answer (D27): the idle games are a reward, hidden at first and unlocked by the first early place won on that side. | fixed (1ac51cd): the first bridge held unlocks the treasury, the first stormed the war chest; said once on a card; then a line on the profile's home, no longer the end of a road | 017 |
| F20 | 2026-11-22 | Attacking on foot (the winter camp, the battlefield on foot) you can walk off the path straight to the gate or the bridge; this will matter once defense towers stand along it. | fixed (D34): a scenario may keep a walk on foot to its road; the camp and the battlefield on foot keep within a tile of it | 014 |
| F21 | 2026-11-22 | The long bridge has no mouse support. | fixed (D33): a click on the ground walks you there, on the flat picture and through your eyes | 013 |
| F22 | 2026-11-27 | From F2, the user: a global setting giving every dark scene higher contrast. | fixed (D47): settings, Dark places: higher contrast, kept in the world | 015 |
| F23 | 2026-11-27 | The user: the city could use a mini map. It has one (M, as every walk; its help says so), but the caption on the screen does not say so, so it is easy to miss. | fixed (D35): the on-foot caption says M: map | 016 |
| F24 | 2026-11-28 | The user: in the summer bridge attack the creeps move very slowly (a debug report: 397 ms a tick, the budget 50, the profile holding 262236 gold). Confirmed natively: the attack kept room for every creep the purse could buy (26000) and weighed every tower against each, each tick. | fixed: the siege cart holds sixty (D29) | 019 |
| F25 | 2026-11-28 | The user: ?debug did not show the map of every place; D went to the hall of deeds. Confirmed: ?debug typed its keys (a profile named debug, then D) into the screens of the first stored profile, so it worked only in an empty save. | fixed: ?debug, like ?fresh, neither reads nor stores the save (the browser test checks it with profiles stored) | 020 |
| F26 | 2026-11-29 | After a game, back on the menu, the mouse does nothing until Esc is pressed: the pointer stays locked from a walk seen through your eyes. | fixed (D45): the page lets the pointer go whenever the view is not seen through your eyes | 026 |
| F27 | 2026-11-29 | The hill front is too dark: the path can barely be seen, and the city behind the wall not at all. The storm bridge is darker than the snow bridge (F9 again). | fixed (D46): the storm bridge and hill fort lifted (path brightness 20 and 9.5 to 58, the snow bridge 81) | 027 |
| F28 | 2026-11-29 | No lightning was seen while defending a bridge. Lightning is only in the fields walk so far; the storm bridge's comes with the year (F9). | won't fix: as designed; the storm's lightning is F9 | 003 |
| F29 | 2026-11-29 | The bridge troll's talk does not show the gold you carry, so his toll (up to 50, D28) cannot be weighed. | fixed (D42): every talk shows the gold you carry | 028 |
| F30 | 2026-11-29 | The troll: haggle to other amounts for other outcomes (a little less and he lets you by with a remark), or try to sneak past, with a chance of being caught. | fixed (D43): two under his toll gets you by with a remark, a few coins are refused; a sneak after praising his bridge, seeded luck, caught means a fine of 3 on the toll | 029 |
| F31 | 2026-11-29 | In the city, brushing along the buildings still looks like being inside their walls. | duplicate (F12, fixed in D35, not yet live when reported) |  |
| F32 | 2026-11-29 | The mini map reads inside out: the ways should be dark and the walls light, so it reads as a maze. | fixed (D52): the mini map draws the ways dark on light stone | 030 |
| F33 | 2026-11-29 | The dungeon answers a key about a second late. | fixed (D53): a key waited behind slow picture searches (1057 ms); now 68 ms, a browser check keeps it under 400 | 031 |
| F34 | 2026-11-29 | The dungeon and the gate maze: more finds, some giving free creeps or towers for the battles. | triaged | 035 |
| F35 | 2026-11-29 | The second maze: mouse support, and sliding along a wall instead of stopping at it. | fixed (D54): the second maze slides you along walls, and a click walks you there | 032 |
| F36 | 2026-11-29 | The treasury, unlocked by the first bridge held (D27), shows on the profile's home but not on the map, and was missed; show it on the map too. | triaged | 033 |
| F37 | 2026-11-29 | Attacking on foot you can walk off the path into the camp. | duplicate (F20, fixed in D34, not yet live when reported) |  |
| F38 | 2026-11-29 | The winter camp: towers that rise as you near the wall, and you make your own way to the gate among them. | fixed (D44): the camp is open ground where six hidden towers rise within 4 tiles and shoot; the battlefield on foot keeps its road | 037 |
| F39 | 2026-11-29 | Attacking is too dear and too hard (the summer siege can't be won without much gold): cheap weak creeps, creeps that pick up a little gold as they go, the treasury usable for attacks. | fixed (D48): creeps pick up gold on the road, capped at their cost; measured: both sieges won from a new profile with gold to spare | 034 |
| F40 | 2026-11-30 | Attacking: click a creep to send it, without the Send button. | fixed: a click on a creep's button sends it; no Send button | 036 |
| F41 | 2026-11-30 | Attacking: the wave stays 0 and the reward does not grow; let it count up over time and pay more as it does. | fixed (D48): the attack had no wave; now one rises every 30 s to 5 and pays more | 034 |
