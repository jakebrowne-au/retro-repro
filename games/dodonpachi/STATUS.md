# DoDonPachi

Status: review
Platform: ps1-pal · SLPS 01364
Direction: Original, in English (SPS box localised) with the TATE manual; set of two with donpachi.
Brief: research/donpachi.md (Edition per game; Manual concepts 1)
PRs: 58 (brief), 61 (build), front rework (this branch)
Next: Jake reviews the boxes and manual; swap in his 600 dpi scans.

## Decisions for this game

- 6 December 2026: Original, in English, with the TATE manual (Jake: “Agree with your recommendations”). DonPachi uses the 1996 first-print front. Curtain fire kept for later.

- 7 December 2026: the front goes on black like DonPachi (Jake picked option A): the SPS logo over a blurred blow-up of the in-game boss. Not a pure “words only” change, by his choice.

## Waiting on Jake

- Review, scans, retail disc and checks: see `docs/action-items.md` under DonPachi.

## Notes

- Rebuild with `npm run prep:donpachi`. Art lives in the main checkout's games/dodonpachi/art/.
- Spine carries a series hexagon (`cover.spineNo`). No inlay piece exists in the renderer, so the Cyclone Best art is on the DonPachi back.
- TATE manual: pages are written in the reader's frame and turned by `tate()` in scripts/prep/donpachi/manual-tate.mjs.
