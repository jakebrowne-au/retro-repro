# Baroque

Status: review
Platform: ps1-pal · SLPM 86341
Direction: Original, in English (the 1999 Japanese first print localised as a PAL one) with The descent manual.
Brief: research/baroque.md
PRs: 57 (brief, merged); build merged; redesign PR (open, 7 December 2026)
Next: Jake reviews front, back, disc and the 24-page manual; 600 dpi scans replace the 512 px front.

## Decisions for this game

- Original, in English and The descent picked by Jake (6 December 2026). The misshapen pearl kept for later.
- The front's wall of Japanese text is set again in English (Shippori Mincho B1 600, grey, multiplied over the art), same
  rows and size as the kana; BAROQUE is re-keyed from the disc, with “Distorted Delusions” for the subtitle.
- The manual folio is the floor (1F, B1F … B21F), with a depth gauge on the outer edge; pages darken from paper to black.
- Built by `npm run prep:baroque` (scripts/prep/baroque/): edit the scripts, not settings.json's manual pages.
  `NOWALL=1` renders the front without the English wall, to check the clean-up.

- Redesign (7 December 2026, Jake's OK on the brief): the front is the figure printed in two inks (black and Baroque red)
  with grain, from the cleaned scan on a steep curve, the art running to the foot (cover.frontBand false), a large red
  BAROQUE top right and a lighter, finer English wall. Back: the arch's dim letters (GE, EU, GO, IT) inked out; the
  right column is part of the panel (cover.rcBlack false) and carries the manual's depth gauge. Disc: the grid is
  knocked out behind the logo. Manual: the cover uses manual-cover.png (the front's top); Death, The Angelic Rifle,
  Consciousness Orbs, Baroques and Field notes gained a faded capture.

## Waiting on Jake

- 600 dpi scans of front, back, disc, spine and the manual. Only a 512 px front exists online, so the figure is soft and
  its overprinted kana were rebuilt by fill.
- English-patch captures for the back and the manual prints (the screens are Japanese).
- Whether to credit the fan patch team (Plissken; The Nerve Tower).
- Check in the game: controls, floor readout and the names (ASSUMED in sources.md).

## Notes

- Art: games/baroque/art/ (launchbox/, psxdc/ from the library; original/ built).
- The disc art is the Limited Edition print (SLPM 86328) from LaunchBox; the grid is redrawn, so it does not matter.
