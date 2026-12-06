# Raiden DX – sources

Every gameplay claim on the back of the box and in the manual needs a source here, or the word
ASSUMED until it has been checked in the game. One section per manual page, named exactly as the
page title. `npm run audit -- raiden-dx` reads this file.

This edition is the Japanese PlayStation release (SLPS 00728) as an imagined PAL edition. The front is LaunchBox’s
scan of the 2000 Major Wave reissue, whose picture is the same as the 1997 release’s; the disc is the 1997 disc.
Screenshots are from the Japanese PlayStation release.

Main sources:
- psxdatacenter, SLPS-00728 (Seibu Kaihatsu, published by Nihon System, 11 April 1997, 1–2 players, memory card,
  digital controller only, the buttons, screenshots ss1–20): https://psxdatacenter.com/games/J/R/SLPS-00728.html
- Japanese Wikipedia, 雷電DX (arcade 1994, a rebalanced Raiden II, the skill rating, the three courses and the lightning
  bolt on the course select screen, Training’s length and MISSION ADVANCED, Novice and Expert, the ninth stage, the
  red and blue fighters and how they handle, the weapons, missiles and bombs, every item and its scores, Sol and the
  radars, the hidden results-screen bonus, the PlayStation version’s new music, unlockable extras and easier ninth
  stage, the fighter’s name 超高空戦闘爆撃機・雷電マークII, the Gamest awards): https://ja.wikipedia.org/wiki/雷電DX
- English Wikipedia, Raiden II (Raiden DX’s three courses, the PlayStation version’s soundtracks including Viper Phase 1,
  The Master of Raiden and encyclopedia, Hamster’s 2000 reissue, Game Machine 15 September 1994):
  https://en.wikipedia.org/wiki/Raiden_II
- LaunchBox Games Database, Raiden DX on PlayStation: front, back, disc, clear logos, arcade flyer and marquee.
  https://gamesdb.launchbox-app.com/games/images/24349-raiden-dx
- The Japanese back cover (LaunchBox): the slogan 雷電は進化し続ける!, “1〜9ブロック” on the memory card.

## Back of box
The Original, in English edition keeps the Japanese back (the scan's layout, art, captures and course select screen)
and sets its lines again in English (scripts/prep/raiden-dx/original.mjs).
- Serial SLPS 00728, © 1997 Seibu Kaihatsu, Nihon System: psxdatacenter; the Japanese disc.
- 1–2 players: psxdatacenter; ja Wikipedia (2人同時プレイ). Memory card 1–9 blocks: the Japanese back (psxdatacenter
  says 1 block; the back's range is used).
- “RAIDEN keeps on evolving!”: the Japanese back's headline, 雷電は進化し続ける!, translated.
- The three bullets: the Japanese back's three lines (the three courses with different stages and play, freely chosen;
  the skill rating on each course; many secrets and bonus features across all three, for long play after every level is
  cleared), translated by Claude: ASSUMED until checked by a reader of Japanese.
- The caution box: the Japanese back's 注意 box (read this manual and the console's manual before use; young children
  with an adult), translated.
- SEIBU KAIHATSU, published in Japan by Nihon System: the back's セイブ開発 and 発売元:(株)日本システム.
- The front's RAIDEN DX bar: the romanised title in place of the katakana reading ディー・エックス (the front scan).

## Story
- The Raiden Mk-II, 超高空戦闘爆撃機 (super high-altitude fighter-bomber): ja Wikipedia.
- The Crystals’ return three years on, the fighter built from their technology: ASSUMED (series story; not checked
  against the PlayStation game’s own text).
- A new version of Raiden II, rebalanced, three courses: ja Wikipedia; en Wikipedia.

## Take-off
- Training as one stage about three times the usual length, played to its end: ja Wikipedia. “About fifteen minutes”:
  ASSUMED, a round figure for the mission clock (not found in a source; to time in the game). The map of the stage (airbase, fields, coast, sea, city, fortress) is drawn for the manual
  and is not the game's own route.

## Getting started
- BGM MODE and NEW RELEASE, Viper Phase 1 after one play, ARCADE 2–4 under GAME CONFIG, replay and gallery: ja Wikipedia
  (移植版, citing PlayStation Magazine Support Technic, May 1997).
- Start, the three courses: ja Wikipedia.
- The lightning bolt flashing yellow and red, its colour choosing the first bombs: ja Wikipedia (稲妻マーク).
- Player 1 red, player 2 blue, the skill rating at the end: ja Wikipedia.
- New soundtrack, more difficulty settings, replays and a gallery unlocked: ja Wikipedia (移植版); en Wikipedia.
- Saving settings and records to a memory card: psxdatacenter (memory card); what is saved is ASSUMED.

## Controls
- D-pad move, Triangle fire, Square rapid fire, Cross or Circle bomb, Start pause: psxdatacenter.
- Missiles fire with the shot and are fitted only by picking one up; three bombs at the start, seven at most:
  ja Wikipedia (ミサイル, ボンバー).
- Source: https://psxdatacenter.com/games/J/R/SLPS-00728.html · https://ja.wikipedia.org/wiki/雷電DX

## Courses
- Training (LEVEL 0), one stage about three times the usual length, the game ends at its end: ja Wikipedia.
- Novice, Raiden II’s stages 1–5 made a little easier: ja Wikipedia.
- Expert, nine stages laid out as in Raiden II with different scenery and enemies, the ninth opened by no misses
  and no bombs to the end of stage 8, looping harder: ja Wikipedia.
- 2,000,000 points on one credit in the PlayStation version: ja Wikipedia (移植版).
- Source: https://ja.wikipedia.org/wiki/雷電DX

## Shots
- Shot items changing colour, eight levels, switching, Vulcan, Laser, Plasma: as Weapons below.

## Missiles
- Missiles four levels, Nuclear and Homing, 5,000 for a full-power pick-up of its own colour: ja Wikipedia.

## Weapons
- Shot items changing as they drift, eight levels, switching on another colour: ja Wikipedia (アイテム; eight levels
  from en Wikipedia, Raiden II).
- Vulcan red up to seven ways, Laser blue stronger, Plasma purple bending to lock on while firing: ja Wikipedia.
- Missiles four levels, Nuclear yellow slow but strong, Homing green: ja Wikipedia.
- Source: https://ja.wikipedia.org/wiki/雷電DX · https://en.wikipedia.org/wiki/Raiden_II

## Bombs and items
- Bomb (red), Cluster Bomb (yellow) and what they do: ja Wikipedia.
- Medal 500 falling as it dulls, 3,000 when it flashes; Blue Medal 3,000 falling, 10,000 when it flashes: ja Wikipedia.
- Full Power (P), 1UP in certain stages: ja Wikipedia.
- Source: https://ja.wikipedia.org/wiki/雷電DX

## The skill rating
- The rating when the game ends (腕前判定), and the Mission Advanced conditions: as Mission Advanced below.

## Mission Advanced
- The four conditions, the buzzer during the rating, the harder Novice and then Expert that follow: ja Wikipedia.
- Source: https://ja.wikipedia.org/wiki/雷電DX

## Secrets
- Sol named after Xevious, rising from a bump: ja Wikipedia.
- Radars red, silver and gold: ja Wikipedia.
- Miclus 10,000 or 50,000: ja Wikipedia.
- The fairy, 10,000 and the items she scatters after a lost life: ja Wikipedia (フェアリー).
- The results-screen bonus by distance: ja Wikipedia (隠しボーナス).
- Seven bombs of one kind and one more for 50,000: ja Wikipedia.
- Source: https://ja.wikipedia.org/wiki/雷電DX

## Two players
- Red and blue fighters, how they handle alone and together: ja Wikipedia.
- Source: https://ja.wikipedia.org/wiki/雷電DX

## Hints and tips
- The bolt’s colour: ja Wikipedia. Switching starts the shot again from the bottom: ja Wikipedia (切り替えとなりパワー
  アップはしない); “from the bottom” is ASSUMED.
- 5,000 for a full-power shot or missile picking up its own kind: ja Wikipedia.
- Medals at their flash: ja Wikipedia. Bombs left over count towards the stage bonus: ja Wikipedia.
- Vulcan wide, Plasma following its target: ja Wikipedia.

## Behind the scenes
- Arcade 1994, a rebalanced Raiden II with three courses and the skill rating: ja Wikipedia; en Wikipedia.
- New graphics in many places: ASSUMED (from the reworked Expert scenery, ja Wikipedia).
- Game Machine, 15 September 1994, fifth: en Wikipedia.
- Nihon System, 11 April 1997, new soundtrack, Viper Phase 1, arcade original, harder settings, replays and gallery:
  psxdatacenter; ja and en Wikipedia. Hamster’s reissue in 2000: en Wikipedia.
- Never released in Europe: psxdatacenter lists only the Japanese releases.

## Behind the scenes · Translator’s notes
- As Behind the scenes and Translator’s notes.

## Translator’s notes
- 雷電 (thunder and lightning), 練習 / 初級 / 上級, 腕前判定, 超高空戦闘爆撃機・雷電マークII: ja Wikipedia.
- 雷電は進化し続ける!: the Japanese back.
- Source: https://ja.wikipedia.org/wiki/雷電DX
