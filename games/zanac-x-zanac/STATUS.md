# Zanac × Zanac

Status: review
Platform: ps1-pal
Direction: Original, in English (Jake's pick, 6 December 2026): the Japanese box with only its words changed, the
katakana line under the logo replaced by “THE 15TH ANNIVERSARY OF ZANAC · 1986–2001”, the back localised, the disc
rebuilt with the line on a navy ribbon, and the 32-page Head to tail manual (two manuals back to back, year folio).
Brief: research/zanac-x-zanac.md
PRs: PR 27 merged (first pass, now games/zanac-x-zanac-system); PR 59 (brief and this build)
Next: Jake reviews the set in the gallery; merge PR 59 on his word.

## Decisions for this game

- Original, in English, with the Head to tail manual; Crossed kept for later (6 December 2026).
- The anniversary line replaces the katakana reading under the logo (6 December 2026).

## Waiting on Jake

- His review, and the scans and captures in `docs/action-items.md` (the back above all: only 548 px online).

## Notes

- `npm run prep:zanac-x-zanac` rebuilds everything: 1-front.mjs (first pass), original.mjs (box, disc, inlay, 1986
  cover), manual-head-to-tail.mjs (writes the manual into settings.json).
- The 2001 half of the manual sets `flip: true` per page and the back page is Zanac Neo's cover (`palCover`, `flip`,
  `coverArt`), supported by the localised theme in `src/render/manual/layout.js`.
- The inlay (`art/original/inlay.png`, 138 × 122 mm assumed plus bleed) is not part of the build's outputs yet.
- Controls are partly ASSUMED (see sources.md).
