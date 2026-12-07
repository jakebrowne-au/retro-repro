# Game Boy and Game Boy Color boxes

`platforms/gb-pal/` draws the PAL Game Boy cardboard box; `platforms/gbc-pal/` reuses its renderers with Game Boy
Color look defaults (a light band with dark lettering). A game names one of them in `settings.json` (`"platform":
"gb-pal"`). The demo games `games/gb-template` and `games/gbc-template` show the template on the design desk and in
the viewer, with every slot outlined (`cover.showSlots`).

**Status: provisional.** No PAL box has been measured with a ruler yet. The front band, Nintendo oval, wordmark, seal,
publisher slot and sides are read off online scans of real PAL boxes (below); the outside size and the back are still
assumed, and `npm run audit` warns until a box is measured.

## Pieces
- `dieline`: the print file. The whole box flat, as a reverse tuck end box (Nintendo's handheld boxes open at both
  ends): glue flap, back, left side, front, right side; the top tuck hinges on the back and the bottom tuck on the
  front; dust flaps on the sides. Cut line solid grey, folds dashed (`cover.dieLines: false` hides them for a clean
  proof). 3 mm bleed unless `cover.bleed` is false. At 129 × 129 × 24 mm it is 330 × 203 mm, so `npm run build:game`
  writes `dieline-A3.pdf` (A3 landscape, 100%, crop marks) for the Canon Pro 1000.
- `front` and `back`: the same panels on their own, for the viewer and for comparing with other games.

## Panels
- Front (measured from scans): the silver band down the left, 0.195 of the width, with the Nintendo oval at the top
  (`images.mark`) and the GAME BOY wordmark turned to read bottom to top below it (`images.logo`, a horizontal file;
  `front.logo.rot` turns it). Art to the right (`images.art`), title logo (`images.tlogo`) or set title at the top,
  publisher slot (`images.fpub`, the Nintendo oval on Nintendo's games) bottom left and the licence seal slot
  (`images.seal`) bottom right. No PAL VERSION strip (`front.pal: null`; none of the reference fronts has one). The
  front repro line follows `cover.frontRepro`. Game Boy Color: same band, paler silver, a narrower GAME BOY COLOR
  wordmark.
- Back: header strip with the title and a logo slot (`images.mark`, else `images.logo`), tagline, three screenshots in
  Game Boy proportions (160 × 144, `images.shots`), blurb, features, legal text, publisher slot (`images.pub`), EAN-13
  panel with the serial, and the repro line (`cover.foot`), which always prints.
- Sides (measured from scans): the back's colour, the title logo or title reading top to bottom from the top, the
  Nintendo oval turned the same way at the foot. Ends (assumed): logo slot and title; the top end is printed upside
  down on the flat so it reads from the front once folded.
- Back (measured from scans, spec `back`): no header strip. Game Boy (Kirby's Dream Land UK and Link's Awakening UK
  share the layout): title logo or title top left; tagline and blurb in the left column; down the right an outlined
  age-warning box (`images.ce`, the Nintendo oval and `cover.ceText`), two screenshots in Game Boy proportions
  (`images.shots`) and the bold italic “for use with” line (`cover.backNote`). Footer: product code (`cover.backCode`,
  else the serial) over the white EAN-13 panel bottom left, the seal (`images.seal`) with its wording in capitals
  (`cover.sealText`) in the middle, the Nintendo oval (`images.mark`) bottom right with the legal lines
  (`cover.legal`) and the fan-made line (`cover.foot`), which always prints. Game Boy Color (Super Mario Bros. Deluxe
  EU): a top row with a small title, “ONLY FOR” and the wordmark badge (`images.logo`); text across 0.69 of the width;
  three captioned screenshots down the right (`cover.shotCaption`); no age-warning box; the same footer. Colours:
  `cover.gbBack` and `cover.gbBackInk` (the reference backs use a game colour with white or dark lettering).
- Version line (`cover.version`, measured from the Pokémon Blue UK front, spec `front.version`): rounded type bottom
  left of the art, white with a soft outline in `cover.versionLine`. `cover.showTitle: false` keeps the title off the
  front when the logo is already in the art.
- Colours: `cover.gbBand` and `cover.gbInk` (band and lettering), `cover.gbBack` and `cover.gbBackInk` (back panel),
  `images.bg` behind the back.

Logos, seals and publisher marks are never drawn: the slots take the owner's own files from `assets/logos/gb-pal/`
(or `gbc-pal/`), which git ignores.

## Logo files (untracked, in the main checkout)
From Wikimedia Commons (public domain as simple text logos), downloaded 8 December 2026:
- `gb-pal/nintendo-game-boy-logo.svg`: File:Nintendo Game Boy Logo.svg (the italic GAME BOY wordmark, #393C9F).
- `gb-pal/game-boy-wordmark-box-navy.svg`: the same file with only its fill changed to #393A6A, the navy read off the
  Super Mario Land EU front. The template uses this one.
- `gb-pal/nintendo-red.svg` (copied to `gbc-pal/`): File:Nintendo red logo.svg, the red oval.
- `gbc-pal/game-boy-color-logo-horizontal.svg`: File:Game Boy Color logo horizontal.svg (one-line GAME BOY COLOR, as
  on the box band). `gbc-pal/game-boy-color-logo.svg` is the stacked version, unused.
- `gb-pal/game-boy-logo.svg`: File:Gameboy logo.svg (black, with the Nintendo pill), unused.

## Reference scans
Online scans saved to `reference/gb-pal/` (gitignored), from the LaunchBox Games Database image pages, 8 December
2026. Measured as shares of the front width and height with a 1 % grid:

| Box | Band | Nintendo oval (x, y) | Wordmark (x, y) |
| --- | --- | --- | --- |
| Super Mario Land, EU front (1470 px) | 0.193 | 0.008–0.168, 0.019–0.058 | 0.006–0.168, 0.075–0.982 |
| Super Mario Land, DE front (1466 px) | 0.197 | – | – |
| Link's Awakening, EU front (1462 px) | 0.196 | – | – |
| Kirby's Dream Land, UK front (800 px) | 0.196 | 0.018–0.168, 0.018–0.054 | – |
| Super Mario Bros. Deluxe (GBC), EU front (1477 px) | 0.193 | 0.017–0.170, 0.023–0.062 | 0.050–0.150, 0.090–0.985 |
| Wario Land 3 (GBC), EU front (1477 px) | – | 0.030–0.170, 0.035–0.065 | 0.055–0.150, 0.090–0.985 |

Backs (shares of the back's width and height; the spec comments carry every number): Kirby's Dream Land UK and
Link's Awakening UK for the Game Boy layout (title, text column, age box, two shots, note, barcode, seal, oval, legal),
Super Mario Bros. Deluxe EU for the Game Boy Color one, Super Mario Land EU (1990, bilingual, one screenshot) looked
at as the earlier style.

Seal and publisher slot: Super Mario Land EU front (seal x 0.845–0.980, y 0.860–0.985; Nintendo oval x 0.220–0.373,
y 0.938–0.985). Sides: Link's Awakening EU side (title 0.05–0.37 of the height, oval 0.82–0.985) and Kirby's Dream
Land EU side (title 0.03–0.35); their widths (264/1456, 275/1465 and Super Mario Bros. Deluxe 271/1476 of the height)
give a depth of 23.4–24.2 mm at 129 mm, which backs the assumed 24 mm. Scans are flattened online copies with trimmed edges, so a ruler on
a real box still decides the final numbers.

## Where the size comes from
Retail box-protector listings, checked 7 December 2026:
- Retroshell Game Boy case: "Nintendo Game Boy box (PAL) 129 x 129 x 24 mm" fits; US boxes 130 x 130 x 30 mm do not
  (https://shop.retroshell.com/product/retroshell-game-boy-magnetic-uv-hard-acrylic-game-case-premium-protection-cover/).
- Handheld Legend protector for Game Boy and Game Boy Advance boxes: 125 × 125 × 23 mm
  (https://handheldlegend.com/products/original-game-boy-game-boy-advance-game-box-protector).
- Silent Modding CleanBox: inner about 130 × 127 × 32 mm, for Game Boy, Game Boy Color and Game Boy Advance boxes,
  "which share the same format" (https://www.silentmodding.com/fr/cleanbox-boite-acrylique-game-boy-gbc-gba-box-32mm.html).

## To finish the template
1. Scan one or two PAL Game Boy boxes you own (and one Game Boy Color box) at 600 dpi into `reference/gb-pal/`:
   front, back, one side, top and bottom, and if one can be opened flat, the flat box (it gives the flaps). Check the
   online-scan numbers above against them, then rebuild the back to match.
2. Measure with a ruler: width, height and depth of the closed box, the tongue and dust flaps, the glue flap.
3. `npm run measure -- reference/gb-pal/<scan> --width <mm>` for the band, logo, seal and barcode positions; replace
   each `assumed` in the spec with the number and the box it came from, and set `status: 'measured'`.
4. Then the cart label (`platforms/gb-pal/`, a new piece) and the manual size.
