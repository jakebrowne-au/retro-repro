# Darius Gaiden – Original, in English

Status: review (round 1 built)
Platform: ps1-pal · SLPS 00574
Direction: Interbec’s 1996 Japanese box as if Interbec had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/darius-gaiden-original/design.json (change list, Q&A q1–q3)
PRs: see the claude/darius-gaiden branch
Next: Jake goes through the change list on the desk; then adjust the recipe and rebuild with `npm run recipe -- darius-gaiden-original --sheet`.

## Decisions for this game

- The back is strong and busy, so it is kept and only localised (Gradius Gaiden ruling in DECISIONS.md).

## Waiting on Jake

- Change list and Q&A on the desk: keep the logo’s 外伝 (built: kept), Interbec logo on the front (built: yes), headline wording.
- 600 dpi scans of the Japanese front, back and disc (online back is 800 px, about half print size).
- A reader of Japanese for the back copy (ASSUMED in sources.md).

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`. Disc boxes read off a 25 px grid.
