# Langrisser IV & V – Original, in English

Status: review (round 1 built, no disc scan)
Platform: ps1-pal · SLPS 01818
Direction: Masaya’s 1999 Japanese box as if Masaya had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/langrisser-iv-and-v-original/design.json (change list, Q&A q1–q3)
PRs: see the claude/langrisser-iv-and-v branch
Next: Jake goes through the change list on the desk and scans the disc; then add a disc output to the recipe and rebuild with `npm run recipe -- langrisser-iv-and-v-original --sheet`.

## Decisions for this game

- The online front still has its obi, so the front is cropped from 80 px in (row F0).
- The back is kept and only localised (Gradius Gaiden ruling in DECISIONS.md).
- No disc scan online: the recipe has no disc output and the disc is drawn on the front art as a placeholder.

## Waiting on Jake

- Change list and Q&A on the desk: disc, headline direction, a front scan without the obi.
- 600 dpi scans of the Japanese front (no obi), back and Disc 1.
- A reader of Japanese for the back copy (ASSUMED in sources.md).

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`.
