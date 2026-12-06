# Devil Summoner: Soul Hackers

Status: done
Platform: ps1-pal · SLPS 01921–3
Direction: Original, in English (the Japanese three-disc release localised as a PAL one) with the GUMP operating manual.
Brief: research/devil-summoner-soul-hackers.md
PR: 56 (brief and build, merged)
Next: scans, Kaneko art and in-game checks (docs/action-items.md); "Closed beta" kept for later.

## Decisions for this game

- Only Soul Hackers is on PlayStation; the 1995 Devil Summoner is Saturn and PSP only (brief, 6 December 2026).
- Original, in English and the GUMP operating manual picked by Jake (6 December 2026). “Closed beta” kept for later.
- Names follow the 3DS English release (the only finished English script).
- DEVIL SUMMONER brushed over the red katakana in Permanent Marker (Apache 2.0); SOUL HACKERS and ソウルハッカーズ kept.
- Built by `npm run prep:soul-hackers` (scripts/prep/soul-hackers/): edit the scripts, not settings.json's manual pages.

## Waiting on Jake

- See docs/action-items.md under Devil Summoner: Soul Hackers.

## Notes

- Art: main checkout games/soul-hackers/art/ (launchbox/, psxdc/ from the library plus the hand-fetched psxdc hi-res F/B and disc 2; original/ built).
- Discs 2 and 3 are their own folders: games/soul-hackers-disc-2, games/soul-hackers-disc-3 (disc only, game.parent).
