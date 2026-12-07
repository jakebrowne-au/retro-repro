# Darius Gaiden – Original, in English – sources

An edition of Darius Gaiden: Interbec’s 1996 Japanese packaging (SLPS 00574, developed by Bec, licensed from Taito)
localised into English. Built from the edit recipe `games/darius-gaiden-original/recipe.json`; every change is a row of
the change list in `design.json`. `npm run audit -- darius-gaiden-original` reads this file.

## Back of box
- Japanese scans: launchbox/box-front-japan.jpg (1412 px), launchbox/box-back-japan.jpg (800 px), launchbox/disc-asia.png (1432 px), launchbox/clear-logo-japan.png (400 px), from https://psxdatacenter.com/games/J/D/SLPS-00574.html and LaunchBox https://gamesdb.launchbox-app.com/games/details/17371. Kept in ../darius-gaiden/art/, never in git.
- PAL check: the catalogue (`npm run catalogue -- pal ps1 SLPS-00574`), eligible, checked 2026-12-05.
- © line, read off the Japanese back and front: “LICENSED FROM TAITO CORP. © BEC”; publisher 株式会社ベック (Interbec logo). https://psxdatacenter.com/games/J/D/SLPS-00574.html
- 1–2 players, read off the Japanese back’s players icon (プレイヤー 1~2人); no memory card icon on the box. https://psxdatacenter.com/games/J/D/SLPS-00574.html
- ASSUMED: every English line on the back is my translation of the Japanese copy, not checked by a reader of Japanese:
  - 迫力のCGムービー / オープニングとエンディングに美しいCGムービーを追加! → “Stunning CG movies” / “Beautiful new CG movies for the opening and the endings!”
  - 更なる進化、加速する世界観。この深海に新たなる伝説を刻むのは、今だ。 → “Evolving further. A world gathering speed. Now is the time to carve a new legend in these depths.”
  - 全28ゾーンから7ステージを選択。マルチエンディングを実現。 → “Pick 7 stages from 28 zones in all, with multiple endings.”
  - アーケードさながらの興奮。2人同時プレイ・途中参加可能。 → “All the thrills of the arcade. 2 players at once, join in at any time.”
  - 次々と現れる巨大ボス群 → “Giant bosses, one after another”; アーケード版完全移植 → “Arcade-perfect conversion”

## Back of box (round 2)
- The title logo top left is LaunchBox's clear logo (launchbox/clear-logo-japan.png), outlined in white with scripts/outline-logo.mjs; the third screenshot is psxdc/ss14.jpg. https://psxdatacenter.com/games/J/D/SLPS-00574.html
- “King Fossil” is named as a boss and the enemy as the Belsar empire: https://en.wikipedia.org/wiki/Darius_Gaiden. ASSUMED: that the coelacanth in ss14 is King Fossil.

## Story
- Set between Darius II and the first Darius; the Silver Hawk against the Belsar empire, which threatens what is left of humanity on planet Darius: https://en.wikipedia.org/wiki/Darius_Gaiden
- ASSUMED: “battleships built in the shapes of the creatures of the sea” (true of the series, read off the screenshots, not from a text source); the last line echoes the back’s headline.

## Getting started
- 2 players at once, joining at any time: the Japanese back (アーケードさながらの興奮。2人同時プレイ・途中参加可能). https://psxdatacenter.com/games/J/D/SLPS-00574.html
- ASSUMED: Start on controller 2 to join, and the Options contents (difficulty, ships, buttons); not checked in the game.

## Controls
- ASSUMED: the whole button layout and rapid fire on Square. No manual scan; check in the game.

## Power-up orbs
- Green gives missiles (later firing forwards and backwards), red lengthens and strengthens the shot, blue gives a shield that more orbs strengthen; orbs come from enemies of the same colour: https://en.wikipedia.org/wiki/Darius_Gaiden
- ASSUMED: “grows into a wide laser”.

## Black hole bomb
- Three bombs at the start; a vortex pulls in enemies and bullets, then lightning strikes: https://en.wikipedia.org/wiki/Darius_Gaiden
- ASSUMED: the tip in the last line.

## Capturing mid-bosses
- Destroy the energy orb on a mid-boss’s head and collect it; it fights for you briefly, then self-destructs: https://en.wikipedia.org/wiki/Darius_Gaiden

## The zone map
- 28 zones, pick 7, multiple endings: the Japanese back (全28ゾーンから7ステージを選択。マルチエンディングを実現。). https://psxdatacenter.com/games/J/D/SLPS-00574.html. The player picks the next level after each one: https://en.wikipedia.org/wiki/Darius_Gaiden. (Wikipedia counts 27 stages; the box says 28 zones, and the box wins on a box.)
- ASSUMED: “upper or lower path” and one ending per final zone.

## Battleships
- Golden Ogre (the first boss), King Fossil and Vermilion Coronatus are named; weak spots on the head or mouth: https://en.wikipedia.org/wiki/Darius_Gaiden
- ASSUMED: the one-line descriptions, and which screenshot shows which boss.

## Two players
- 2 players at once, joining at any time: the Japanese back. https://psxdatacenter.com/games/J/D/SLPS-00574.html
- ASSUMED: separate orbs and bombs per player, and the formation tip.

## Hints and tips
- ASSUMED: all four tips are general advice, not checked in the game.

## About this edition
- Arcade 1994 on the Taito F3 System; planned as Darius III; PlayStation version in Japan on 20 December 1996 with new CG movies, developed by Bec: https://en.wikipedia.org/wiki/Darius_Gaiden. Published by Interbec: the Japanese back and disc. https://psxdatacenter.com/games/J/D/SLPS-00574.html

## Credits
- Arcade staff (producer, design and art, programming, Zuntata, music director, sound effects): https://en.wikipedia.org/wiki/Darius_Gaiden
