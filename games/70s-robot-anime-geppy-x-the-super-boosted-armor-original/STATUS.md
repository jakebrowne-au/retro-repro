# 70's Robot Anime: Geppy-X: The Super Boosted Armor – Original, in English

Status: review (round 1 built)
Platform: ps1-pal · SLPS 01995
Direction: Aroma’s 1999 Japanese box as if Aroma had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/70s-robot-anime-geppy-x-the-super-boosted-armor-original/design.json (change list, Q&A q1–q5)
PRs: see the claude/70s-robot-anime-geppy-x-the-super-boosted-armor branch
Next: Jake goes through the change list on the desk; then adjust the recipe and rebuild with `npm run recipe -- 70s-robot-anime-geppy-x-the-super-boosted-armor-original --sheet`.

## Decisions for this game

- The back is busy (stills, painting, eight features, cast and theme credits), so it is kept and only localised (Gradius Gaiden ruling in DECISIONS.md).
- The front logo is already in English and clears the PAL band; only the PlayStation corner, aroma mark and serial go.
- Built from Disc 1 (blue, disc-japan-4); disc-japan.png is Disc 4.

## Waiting on Jake

- Change list and Q&A on the desk: disc logo (built: English clear logo in colour), spine wording, aroma mark on the front, lyricist’s reading, one disc or four.
- 600 dpi scans of the Japanese front, back and Disc 1 (online 640 px, under half print size).
- A reader of Japanese for the back copy and credits (ASSUMED in sources.md).

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`.
