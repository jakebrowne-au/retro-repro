# Silent Möbius: Genei no Datenshi – Original, in English

Status: review (round 1 built, no disc scan)
Platform: ps1-pal · SLPS 01803
Direction: Bandai Visual’s 1998 Japanese box as if Bandai Visual had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/silent-mobius-genei-no-datenshi-original/design.json (change list, Q&A q1–q3)
PRs: see the claude/silent-mobius-genei-no-datenshi branch
Next: Jake goes through the change list on the desk and scans the disc; then add a disc output to the recipe and rebuild with `npm run recipe -- silent-mobius-genei-no-datenshi-original --sheet`.

## Decisions for this game

- No English logo exists: the katakana logo stays with its SILENT MÖBIUS line; the crop moves down 66 px to keep it above the PAL band (q1).
- The back is busy, so it is kept and only localised (Gradius Gaiden ruling in DECISIONS.md).
- No disc scan online: the recipe has no disc output and the disc is drawn on the front art as a placeholder.

## Waiting on Jake

- Change list and Q&A on the desk: front logo, subtitle wording, disc.
- 600 dpi scans of the Japanese front, back and Disc 1.
- A reader of Japanese for the box copy (ASSUMED in sources.md).

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`.
