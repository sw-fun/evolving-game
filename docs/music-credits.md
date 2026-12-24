# Music credits

The castle's music is the user's own: composed by Michael A Wright with
music-pipe-rs (MIT), rendered from MIDI and encoded here as Ogg Opus
(`assets/music/`, made by `just music`). Some pieces quote a tune in the
public domain, in a phrase of their own; each quote is listed here with
its source, as music-pipe-rs's catalog gives it.

## Bridges

The bridges are short pieces that change the music fast, from one set
to another (`games/castle/music.toml`, `bridges` and `links`).

| Bridge | Plays | Quotes | Composer | Year | Source |
| ------ | ----- | ------ | -------- | ---- | ------ |
| to-victory | a battle won, to victory | See the Conquering Hero Comes (Judas Maccabaeus), its opening, in trumpets and horns | G. F. Handel | 1747 | music21 corpus: Aird's Airs book 3 (airdsAirs/book3.abc) |
| release | a battle (or the dungeon) left, to calm or explore | Passion Chorale "Wenn ich einmal soll scheiden" (St Matthew Passion), its first phrase in Bach's own harmony, in D minor, on strings and horn | J. S. Bach | 1727 | music21 corpus: bach/bwv244.62.mxl (SATB) |
| fall | a battle lost, to defeat (or into the dungeon) | Dies irae, its first phrase, in low horns and cellos over a held D | plainchant; quoted by Berlioz 1830 | 13th century | chant, written out by hand: F E F D E C D D |
| call-to-arms | a battle entered, from calm or explore | The British Grenadiers, its opening, on fife over drums and tuba | traditional (English) | c. 1700s | music21 corpus: American fife tunes (miscFolk/americanfifeopus.abc) |
| riddle | a walk or the maze entered, from calm | Prelude in C major, WTC I, its first bars (in D) on harp with celesta | J. S. Bach | 1722 | music21 corpus: bach/bwv846.mxl |

## Holiday bridges

While a holiday's flag is on (`world/holidays.toml`), the changes of
set play these bridges in place of the ones above
(`games/castle/music.toml`, `holiday-bridges` and
`links-winter-holidays`). Each is a window of one of the user's holiday
clips (music-pipe-rs's video beds, MIT; made by `just music`): the
melody is in the public domain, the arrangement, harmony and linking
phrases are the user's own, and no lyrics are used. The window is put
in D where the clip is not (the tempo kept).

| Bridge | Plays | Clip, window | Melody | Composer | Year |
| ------ | ----- | ------------ | ------ | -------- | ---- |
| holly-joy | a battle won, to victory | joy-brass, 0 to 11.1 s, in D as made (brass, organ, choir) | Joy to the World (the tune Antioch), its first line | Lowell Mason | 1839 |
| holly-bells | a battle lost, to defeat; into the dungeon from a battle or a walk | bell-carol, 15 to 28 s, G minor down a fourth to D minor (bells, choir) | Shchedryk, the Carol of the Bells tune | Mykola Leontovych | 1916 |
| holly-herald | a battle entered | herald-choir, 15 to 28 s, G down a fourth to D (trumpet, choir, organ) | Hark! The Herald Angels Sing (from Festgesang) | Felix Mendelssohn | 1840 |
| holly-jingle | a walk or the maze entered, from calm or victory | sleigh-swing, 17.5 to 30 s, G down a fourth to D (jazz swing, sleigh bells) | Jingle Bells | James Lord Pierpont | 1857 |
| holly-silent | a battle or the dungeon left, to calm or explore | silent-snow, 0 to 10.5 s, C up a tone to D (piano, cello, flute) | Silent Night, its first line | Franz Xaver Gruber | 1818 |
| holly-tannenbaum | a walk or the maze left, to calm | evergreen-box, 0 to 10.5 s, F down a minor third to D (music box, celesta) | O Tannenbaum | traditional (German) | the carol as sung, 1824 |
| holly-god-rest | into the dungeon, from calm | comfort-and-joy, 0 to 13 s, E minor down a tone to D minor (cool jazz) | God Rest Ye Merry, Gentlemen | traditional (English) | printed c. 1760 |

## Sets

Each in one phrase, quietly; the set's other tempos (SET-NNbpm) are the
same music, so they quote it too. Sinister quotes nothing.

| Set | Phrase | Quotes | Composer | Year | Source |
| --- | ------ | ------ | -------- | ---- | ------ |
| calm | D | The Water of Tyne, recorder, bars 1-4, a 6/8 lilt over 4/4 | traditional (Northumbrian) | published 1882 | music21 corpus: Northumbrian Minstrelsy (miscFolk/northumbrianminstrelsyopus.abc) |
| explore | D | The Minstrel Boy (the air The Moreen), fiddle, bars 1-4, recast in D dorian | traditional Irish air, words Thomas Moore | 1813 | music21 corpus: American fife tunes (miscFolk/americanfifeopus.abc) |
| battle | A | Dies irae, its first phrase, trombones in octaves, one note a bar, bars 9-16 | plainchant; quoted by Berlioz 1830 | 13th century | chant, written out by hand: F E F D E C D D |
| victory | C | See the Conquering Hero Comes (Judas Maccabaeus), trumpet, bars 1-5 | G. F. Handel | 1747 | music21 corpus: Aird's Airs book 3 (airdsAirs/book3.abc) |
| defeat | D | Lamentation for Abercairney, solo violin, bars 4-6, recast in D minor | Niel Gow | c. 1790 | music21 corpus: Aird's Airs book 3 (airdsAirs/book3.abc) |
