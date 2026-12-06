# Gaia Seed

Status: review
Platform: ps1-pal · SLPS 00624
Direction: Original, in English with the Gaia’s briefing manual (Jake's pick, 6 December 2026): the 1996 angel cover with ♣ SIDE-SCROLLING SHOOTER in place of the katakana, the Japanese back localised, the slate-blue disc redrawn, and a 20-page manual told as Gaia's orders to Chronos, its folio counting down the distance to Uranos in AU.
Brief: research/gaia-seed.md
PRs: PR 64 (brief and build) open
Next: Jake reviews the build (`npm run sheet -- gaia-seed`; manual pages via `npm run diff -- gaia-seed` in out/current/gaia-seed/), then says “merge PR 64”.

## Decisions for this game

- Picked Original, in English and Gaia's briefing (6 December 2026). Seed packet, Shield Power and Seven tracks are kept for later.
- The obi's first line (“Destroy Uranos, the prototype Gaia Seed.”) goes on the back and the manual's back cover, not the front: DECISIONS.md keeps added text off the painting.
- Built by `npm run prep:gaia-seed` (scripts/prep/gaia-seed/): edit the scripts, not settings.json's manual pages.

## Waiting on Jake

- 600 dpi scans of front, back, disc, spine, obi and the manual (see docs/action-items.md). The front is a fan reconstruction and the back only 515 px.
- Check in the game: controls (ASSUMED), boss names, lives and continues.

## Notes

- Art: games/gaia-seed/art/ (launchbox/, psxdc/ from the library; original/ built).
- Techno Soleil's mark is keyed from the 640 px disc photo, so it is soft; a disc scan will sharpen it.
