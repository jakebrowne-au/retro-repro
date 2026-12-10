# Terra Diver: Oubu Sortie (Soukyugurentai: Oubushutsugeki) – Original, in English – sources

An edition of Soukyugurentai: Oubushutsugeki: Data East’s Japanese PlayStation packaging (SLPS 01172) localised into
English, to the brief in `research/soukyugurentai.md` (a Jinsei Corporation dispatch order). Front and back come from the
edit recipe `games/soukyugurentai-original/recipe.json` (every change is a row of the change list in `design.json`);
the disc and the manual from `scripts/prep/soukyugurentai/` (`npm run prep:soukyugurentai`).
`npm run audit -- soukyugurentai-original` reads this file.

## Art
- Japanese front 940 px and back 1173 px (hi-res scans), PS1 advert 1843 px and screenshots: psxdatacenter,
  https://psxdatacenter.com/games/J/S/SLPS-01172.html. Kept in ../soukyugurentai/art/, never in git.
- Kanji clear logo (PS1), 400 px: LaunchBox, https://gamesdb.launchbox-app.com/games/details/159458-arcade-hits-soukyuu-gurentai
  (its kana reading taken out by the prep step).
- Arcade flyer front and back, 1539 px: World of Arcades, https://world-of-arcades.net/R8zing/Terra_Diver/Flyer.htm
  (source of the N.A.L.S. wording; not printed on this edition).
- No disc or manual scan exists online: the disc is built from the concept, the manual written new.
- PAL check: the catalogue (`npm run catalogue -- pal ps1 SLPS-01172`), eligible, checked 2026-12-05.

## Title and names
- Terra Diver is the game’s English name: the arcade board carries the English text and sets it by region.
  https://en.wikipedia.org/wiki/Terra_Diver, https://world-of-arcades.net/R8zing/Terra_Diver/TDiver.htm
- “Oubu Sortie” for 黄武出撃: our translation (出撃, sortie). ASSUMED.
- Ship numbers, types and names (S.O.Q-004 Toryu, -010 Shiden, -025 Houga, -026 Oubu) and the pilots’ names, ages and
  departments: read off the Japanese back (readings from its furigana). Departments in English are our translation, ASSUMED.
  Pilot and ship list cross-checked with https://psxdatacenter.com/games/J/S/SLPS-01172.html.

## Back of box
- Headline （株）尽星に最強の秘密兵器 ついに登場！ → “Jinsei Corp.’s mightiest secret weapon / here at last!”: our
  translation, ASSUMED.
- © 1996 Eighting/Raizing, licensed to Data East Corp.: read off the Japanese back’s legal column.
- “Footage on file”: the game’s 映像資料 caption on its cut-scenes (psxdatacenter screenshots ss1–ss4).
- 1–2 players, memory card 1 block, analogue controller: the Japanese back’s icon row.

## Manual
- Year 2057, Jinsei Corporation (the Miama family), the Soukyugurentai and its S.O.Q. craft, the N.A.L.S. laser;
  enemies SMELF (Small and Medium Enterprises Liberation Front), Little Earth (eco-terrorists), Bafu Interstellar
  Development Company; three ships each with its own fire pattern and laser web, a cone or semicircle web; standard shot
  plus bomb; composer Hitoshi Sakimoto: https://en.wikipedia.org/wiki/Terra_Diver
- “2057 revolution” (2057革命) and the 1,500,000-point target (目指せ！1,500,000点以上): the PS1 advert, psxdatacenter.
- 2057-04-11 timestamp: the opening footage (psxdatacenter screenshot ss12).
- The web spreads while the button is held, locks every enemy in it, and fires homing lasers on release; N.A.L.S. = No
  blind spot All range Laser System: the arcade flyer (World of Arcades).
- PS1 Special Mode with a fourth ship (Oubu) and a new last stage, animated opening and ending, a voiced navigator:
  https://en.wikipedia.org/wiki/Terra_Diver
- Two players at once: the back (1–2 players) and LaunchBox (cooperative).
- ASSUMED: the PlayStation button layout (Square shot and web, Cross bomb, Circle web shape), the second player on
  controller 2, scores kept per pilot, the Bafu company’s orbital interests, the rivals’ motives as worded.
