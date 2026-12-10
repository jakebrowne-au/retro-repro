# Game Boy Advance box template

Status: building
Platform: gba-pal · AGB-XXXX-EUR
Direction: Template demo for a GBA box on the Game Boy box dimensions, not a real game.
Brief: docs/gba-plan.md
PRs: none yet
Next: scans of real PAL GBA boxes, then override the inherited gb-pal blocks in platforms/gba-pal/spec.js.

## Decisions for this game

- 2026-12-11: Jake: use the same dimensions as the Game Boy box (129 × 129 × 24 mm).

## Waiting on Jake

- A GBA wordmark file for images.logo (the slot currently holds the Game Boy one) and PAL GBA box scans.

## Notes

- Everything is inherited from platforms/gb-pal/spec.js and assumed. Changing gb-pal moves this too.
