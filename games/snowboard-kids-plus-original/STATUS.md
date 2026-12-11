# Snowboard Kids Plus – Original, in English

Status: first pass for review
Platform: ps1-pal · SLPS 01823
Direction: Atlus’s 1999 Japanese box as if Atlus had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/snowboard-kids-plus-original/design.json (change list, q1–q2)
PRs: PR 70 (first pass, merged); second pass (patches) on claude/snowboard-kids-patches
Next: Jake reviews the second pass (real English N64 logo, clean fills); q2 headline still open; then the 600 dpi scans if he has the box.

## Decisions for this game

- None yet. Studio-wide rulings are in `DECISIONS.md`.

## Waiting on Jake

- q1: English re-lettered title (built) or the Japanese logo kept and moved up.
- q2: back headline position.
- 600 dpi scans of the Japanese back and disc (online scans are 640–730 px). The front painting now comes from the 1500 px soundtrack cover.

## Notes

- Started 2026-12-07 from the brief queue with `npm run start-edition`. Front, back and disc only, no manual.
- Source boxes were read off a 25 px grid drawn over each scan; the back crop stops at x 586, where the blue legal column starts.
- The back panel is taller than the scan: the scan sits at the bottom (`place.y: 1`) and the white above is filled with the paper white (#fdfdfd).
- Front third pass (7 December 2026): the painting is cropped from original/ost-cover.png (Jake’s Original Soundtrack cover, same art at 1.81× the box scan), set 50 px above the box framing so the soundtrack’s logo stays out of the crop.
