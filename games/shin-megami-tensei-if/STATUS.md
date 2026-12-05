# Shin Megami Tensei if…

Status: review
Platform: ps1-pal · SLPM 87153
Direction: Original, in English (the 2002 Japanese release localised as a PAL one) with Devil Analyze, vol. 3: the
series as a matching set with Shin Megami Tensei and II.
Brief: research/shin-megami-tensei.md (The series)
PRs: 54 (with the first game)
Next: Jake reviews front, back, disc and the 24-page manual in the viewer.

## Decisions for this game

- Same treatment as the first game (Jake, 6 December 2026): English title in red Shippori Mincho B1 over the kept kanji,
  Japanese back localised, Devil Analyze manual.
- Built by `npm run prep:shin-megami-tensei` (scripts/prep/shin-megami-tensei/2-series.mjs and manual-vol3.mjs):
  edit the scripts, not settings.json’s manual pages.

## Waiting on Jake

- English-patch captures, if any, for the back and the manual prints (they show Japanese text for now).
- Kaneko demon art for the 13 card plates: art/manual/kaneko/<id>.png (ids in the manual script).
- 600 dpi scans of front, back and disc: the disc is rebuilt from a 1,200 px scan and the lifted text leaves soft patches.
- Check in the game: controls, statistics, the moon, the Jakyou Manor (ASSUMED in sources.md).
- Serial: the scans print SLPM 87153; the catalogue lists SLPM 87154. Check Jake’s copy.

## Notes

- Art: games/shin-megami-tensei-if/art/ (launchbox/, psxdc/, original/ built, manual/kaneko/ for Jake).
