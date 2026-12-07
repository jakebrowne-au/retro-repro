# Front Mission 2 – Original, in English

Status: review (round 1 built)
Platform: ps1-pal · SLPS 01000
Direction: Squaresoft’s 1997 Japanese box as if Squaresoft had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: research/front-mission-2.md (themed replan with manual, 7 December 2026); round 1 change list in games/front-mission-2-original/design.json
PRs: see the claude/front-mission-2 branch
Next: Jake goes through the change list on the desk; then adjust the recipe and rebuild with `npm run recipe -- front-mission-2-original --sheet`.

## Decisions for this game

- The back is strong and busy, so it is kept and only localised (Gradius Gaiden ruling in DECISIONS.md).
- The front crop starts 229 px down, so the plate sits in the PAL window and the Squaresoft logo stays in place.

## Waiting on Jake

- Change list and Q&A on the desk: whose English names to follow (built: the 2023 Remake), headline wording, katakana on the plate (built: lifted).
- 600 dpi scans of the Japanese front, back and disc (online front 1400 px, back 1620 px, both a little under print size).
- A reader of Japanese for the back copy (ASSUMED in sources.md).

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`. All boxes read off a 25 px grid.
- The back scan is wider than the panel, so the top few millimetres of sky are stretched; a 600 dpi scan with more margin fixes it.
