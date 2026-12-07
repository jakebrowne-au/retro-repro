# Game Boy and Game Boy Color boxes

`platforms/gb-pal/` draws the PAL Game Boy cardboard box; `platforms/gbc-pal/` reuses its renderers with Game Boy
Color look defaults (a light band with dark lettering). A game names one of them in `settings.json` (`"platform":
"gb-pal"`). The demo games `games/gb-template` and `games/gbc-template` show the template on the design desk and in
the viewer, with every slot outlined (`cover.showSlots`).

**Status: provisional.** No PAL box has been scanned or measured for the repo yet. Every value in
`platforms/gb-pal/spec.js` says `assumed`, and `npm run audit` warns until they are measured.

## Pieces
- `dieline`: the print file. The whole box flat, as a reverse tuck end box (Nintendo's handheld boxes open at both
  ends): glue flap, back, left side, front, right side; the top tuck hinges on the back and the bottom tuck on the
  front; dust flaps on the sides. Cut line solid grey, folds dashed (`cover.dieLines: false` hides them for a clean
  proof). 3 mm bleed unless `cover.bleed` is false. At 129 × 129 × 24 mm it is 330 × 203 mm, so `npm run build:game`
  writes `dieline-A3.pdf` (A3 landscape, 100%, crop marks) for the Canon Pro 1000.
- `front` and `back`: the same panels on their own, for the viewer and for comparing with other games.

## Panels (all positions assumed)
- Front: a band down the left with the console logo slot (`images.logo`) and a PAL VERSION strip, art to the right
  (`images.art`), title logo (`images.tlogo`) or set title at the top, publisher slot (`images.fpub`) bottom left and
  the licence seal slot (`images.seal`) bottom right. The front repro line follows `cover.frontRepro`.
- Back: header strip with the title and a logo slot (`images.mark`, else `images.logo`), tagline, three screenshots in
  Game Boy proportions (160 × 144, `images.shots`), blurb, features, legal text, publisher slot (`images.pub`), EAN-13
  panel with the serial, and the repro line (`cover.foot`), which always prints.
- Sides: logo slot at the top, the title reading bottom to top, serial at the foot. Ends: logo slot and title; the top
  end is printed upside down on the flat so it reads from the front once folded.
- Colours: `cover.gbBand` and `cover.gbInk` (band and lettering), `cover.gbBack` and `cover.gbBackInk` (back panel),
  `images.bg` behind the back.

Logos, seals and publisher marks are never drawn: the slots take the owner's own files from `assets/logos/gb-pal/`
(or `gbc-pal/`), which git ignores.

## Where the size comes from
Retail box-protector listings, checked 7 December 2026:
- Retroshell Game Boy case: "Nintendo Game Boy box (PAL) 129 x 129 x 24 mm" fits; US boxes 130 x 130 x 30 mm do not
  (https://shop.retroshell.com/product/retroshell-game-boy-magnetic-uv-hard-acrylic-game-case-premium-protection-cover/).
- Handheld Legend protector for Game Boy and Game Boy Advance boxes: 125 × 125 × 23 mm
  (https://handheldlegend.com/products/original-game-boy-game-boy-advance-game-box-protector).
- Silent Modding CleanBox: inner about 130 × 127 × 32 mm, for Game Boy, Game Boy Color and Game Boy Advance boxes,
  "which share the same format" (https://www.silentmodding.com/fr/cleanbox-boite-acrylique-game-boy-gbc-gba-box-32mm.html).

## To finish the template
1. Scan two or three PAL Game Boy boxes (and one Game Boy Color box) at 600 dpi into `reference/gb-pal/`: front,
   back, one side, top and bottom, and if one can be opened flat, the flat box (it gives the flaps).
2. Measure with a ruler: width, height and depth of the closed box, the tongue and dust flaps, the glue flap.
3. `npm run measure -- reference/gb-pal/<scan> --width <mm>` for the band, logo, seal and barcode positions; replace
   each `assumed` in the spec with the number and the box it came from, and set `status: 'measured'`.
4. Then the cart label (`platforms/gb-pal/`, a new piece) and the manual size.
