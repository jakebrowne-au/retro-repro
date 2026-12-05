# Shin Megami Tensei

Status: review
Platform: ps1-pal · SLPS 03170
Direction: Original, in English (the 2001 Japanese release localised as a PAL one) with the Devil Analyze manual.
Brief: research/shin-megami-tensei.md
PRs: 54 (brief and build)
Next: Jake reviews front, back, disc and the 24-page manual in the viewer. Then Shin Megami Tensei II and if… as a
matching set (same title lettering, spine and manual concept).

## Decisions for this game

- Original edition and Devil Analyze manual picked by Jake (6 December 2026). One new message kept for later.
- English title set in Shippori Mincho B1 ExtraBold, red, leaning like the brush kanji; 真・女神転生 kept small beneath.
- The Japanese back is kept and localised (it is strong), as with Gradius Gaiden.
- Built by `npm run prep:shin-megami-tensei` (scripts/prep/shin-megami-tensei/): edit the scripts, not settings.json’s
  manual pages.

## Waiting on Jake

- English-patch captures to replace the four Japanese screenshots on the back, and for the manual prints.
- Kaneko demon art for the 21 card plates: art/manual/kaneko/<id>.png (ids in manual-devil-analyze.mjs).
- 600 dpi scans of front, back and disc (the disc is rebuilt from a 640 px scan and prints soft); the manual if he has it.
- Check in the game: controls, the six statistics, the moon phases, the Jakyou Manor (all ASSUMED in sources.md).

## Notes

- Art: games/shin-megami-tensei/art/ (launchbox/, psxdc/ with hires-F/B/D, original/ built, manual/kaneko/ for Jake).
- Demon data: ore-game.com SMT I demon search tool (first 50 rows only were read; Fandom and megatenwiki refuse fetches).
