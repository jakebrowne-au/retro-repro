# Gunparade March – Original, in English

Status: review (round 1 built)
Platform: ps1-pal · SCPS 10136
Direction: Sony Computer Entertainment’s 2000 Japanese box as if SCE Europe had released it, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/gunparade-march-original/design.json (change list, Q&A q1–q3)
PRs: see the claude/gunparade-march branch
Next: Jake goes through the change list on the desk; then adjust the recipe and rebuild with `npm run recipe -- gunparade-march-original --sheet`.

## Decisions for this game

- The back is dense game content (two modes), so it is kept and only localised (Gradius Gaiden ruling in DECISIONS.md).
- The orange katakana stays on the front and disc for now: at 512 px lifting it smears the photo (q2).
- Disc lifts on the orange stripes are soft at 500 px; redo them from a 600 dpi scan.

## Waiting on Jake

- Change list and Q&A on the desk: the subtitle wording, the katakana, Phantom Beasts / Shikon.
- 600 dpi scans of the Japanese front, back and disc (online 500–654 px).
- A reader of Japanese for the back copy (ASSUMED in sources.md).

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`.
