# Genei Tougi – Original, in English

Status: review
Platform: ps1-pal · SLPS 00491
Direction: Banpresto’s 1996 Japanese box as if Banpresto had released it in PAL, with only the words changed. The pilot of the edit recipe (docs/recipe.md).
Brief: games/genei-tougi-original/design.json (change list); research/genei-tougi.md
PRs: PR (claude/edit-recipe)
Next: Jake goes through the change list on the desk; Claude adjusts the recipe from his notes.

## Decisions for this game

- Fighters' names are spelt as on screen (Reymond, Marry P.).

## Waiting on Jake

- Picks: English title large with the kanji small (as built) or the kanji logo kept large; spine SHADOW STRUGGLE or GENEI TOUGI.
- A 600 dpi scan of the Japanese manual, for the official-style manual.
- A reader of Japanese to check the back’s two translations.

## Notes

- Build: `npm run recipe -- genei-tougi-original --proof`, then `npm run build:game -- genei-tougi-original`. Art goes to games/genei-tougi/art/original/ (gitignored).
- The first pass (shadow theme, PR 23) is separate and stays as it is.
- Front: a soft patch is left where the kanji’s first character stood, left of SHADOW (action item for Claude).
