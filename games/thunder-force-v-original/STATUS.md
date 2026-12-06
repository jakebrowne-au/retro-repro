# Thunder Force V: Perfect System – Original, in English

Status: review
Platform: ps1-pal · SLPS 01406
Direction: Technosoft’s 1998 Japanese PlayStation box as if Technosoft had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/thunder-force-v-original/design.json (change list)
PRs: PR (claude/thunder-force-v)
Next: Jake goes through the change list on the desk; Claude adjusts the recipe from his notes. No manual this time.

## Decisions for this game

- The title logo moves right of the PAL logo box (it sat where the box goes), as Working Designs moved it on the North American front.
- No manual in this edition (task brief, 6 December 2026).

## Waiting on Jake

- Picks in the Q&A: title treatment, medal (translate or drop), spine wording, whether the North American release should guide names.
- 600 dpi scans of the Japanese front, back and disc: the best online are 500 px, 678 px and a 1000 px disc photo, so the print is soft.
- A reader of Japanese to check the back’s headline, six bullets and the medal.

## Notes

- Build: `npm run recipe -- thunder-force-v-original --proof`, then `npm run build:game -- thunder-force-v-original`. Art goes to games/thunder-force-v/art/original/ (gitignored).
- The disc is a photo, not a flat scan: soft patches remain where the PlayStation plate, the legal lines and the katakana crossed the white wireframe. A flat scan would fix them.
- The front medal is re-placed lower so the logo’s V clears its ribbon.
