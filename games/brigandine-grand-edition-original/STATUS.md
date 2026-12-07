# Brigandine: Grand Edition – Original, in English

Status: review (round 1 built)
Platform: ps1-pal · SLPS 02661
Direction: E3 Staff’s 2000 Japanese box as if E3 Staff had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/brigandine-grand-edition-original/design.json (change list, Q&A q1–q4)
PRs: see the claude/brigandine-grand-edition branch
Next: Jake goes through the change list on the desk; then adjust the recipe and rebuild with `npm run recipe -- brigandine-grand-edition-original --sheet`.

## Decisions for this game

- The back is busy (portrait, knights, screenshots, headline), so it is kept and only localised (Gradius Gaiden ruling in DECISIONS.md).
- The front logo is already in English; the crop moves down 66 px to keep GRAND EDITION above the PAL band (q1).
- Names follow Atlus’s English Brigandine (q2). Publisher is E3 Staff (the scaffold said Hearty Robin, the developer).

## Waiting on Jake

- Change list and Q&A on the desk: front crop, names, E3 Staff logo on the disc, one disc or two.
- 600 dpi scans of the Japanese front, back and Disc 1 (online 680–1000 px).
- A reader of Japanese for the back copy (ASSUMED in sources.md).

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`.
