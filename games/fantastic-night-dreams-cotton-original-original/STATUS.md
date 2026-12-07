# Fantastic Night Dreams: Cotton Original – Original, in English

Status: review (round 1 built)
Platform: ps1-pal · SLPS 02034
Direction: Success’s 1999 Japanese box as if Success had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/fantastic-night-dreams-cotton-original-original/design.json (change list, Q&A q1–q4)
PRs: see the claude/fantastic-night-dreams-cotton-original branch
Next: Jake goes through the change list on the desk; then adjust the recipe and rebuild with `npm run recipe -- fantastic-night-dreams-cotton-original-original --sheet`.

## Decisions for this game

- The back is busy (headline, four framed screenshots, a big Cotton), so it is kept and only localised (Gradius Gaiden ruling in DECISIONS.md).
- The front logo is already in English; the crop moves down 125 px to keep ORIGINAL above the PAL band (q1).

## Waiting on Jake

- Change list and Q&A on the desk: front crop (built: moved down), spine wording (built: COTTON ORIGINAL), back crop (built: PAL shape, URL bar lifted), headline wording.
- 600 dpi scans of the Japanese front, back and disc (online back is 654 px, about a third of print size).
- A reader of Japanese for the back copy (ASSUMED in sources.md).

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`. Boxes read off a 25 px grid (10 px zooms).
- The catalogue title already ends in “Original”, so the game folder is `fantastic-night-dreams-cotton-original` and the edition `…-original-original`.
