# Thunder Force V: Perfect System – Original, in English

Status: review
Platform: ps1-pal · SLPS 01406
Direction: Technosoft’s 1998 Japanese PlayStation box as if Technosoft had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/thunder-force-v-original/design.json (change list)
PRs: PR 67 (first pass, merged); second pass on claude/thunder-force-v-relook
Next: Jake goes through the change list on the desk; Claude adjusts the recipe from his notes. No manual this time.

## Decisions for this game

- Second pass (Jake, 7 December 2026): the front is rebuilt from the US magazine advert (same painting, five times the detail); the lifted logo’s ground becomes a soft halo and the advert’s contest block a dark corner, so no smeared patches show. The medal is redrawn in English.
- The title logo moves right of the PAL logo box (it sat where the box goes), as Working Designs moved it on the North American front.
- No manual in this edition (task brief, 6 December 2026).

## Waiting on Jake

- Picks in the Q&A: spine wording, whether the North American release should guide names.
- 600 dpi scans of the Japanese back and disc: the best online are 678 px and a 1000 px disc photo.
- A reader of Japanese to check the back’s headline, six bullets and the medal.

## Notes

- Build: `npm run recipe -- thunder-force-v-original --proof`, then `npm run build:game -- thunder-force-v-original`. Art goes to games/thunder-force-v/art/original/ (gitignored).
- The disc is a photo, not a flat scan: the second pass lifts tight to each mark and puts the disc’s own scratch texture back over the fill; faint green specks remain where the katakana crossed the wireframe. A flat scan would fix them.
- Recipe ops added in the second pass: `patch` (clone real print) and `glow` (airbrushed halo), docs/recipe.md.
