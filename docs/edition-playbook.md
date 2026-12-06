# Official English edition: the playbook

One page for a new game's official-style English edition (the Japanese release as if its publisher had put it out
in PAL, with only the words changed). Read this instead of re-reading the pilot; `docs/recipe.md` is the op reference.

## 0. The brief queue (“do the queue”)
Jake picks games and sources scans himself on the pipeline board (`src/ui/pipeline/`): each game's panel has a
**Source for the edition** checklist (front, back and disc against print size, a clear logo optional), takes his scans
by drag and drop into the library as `own/<role>-<n>.<ext>` (source `owner`, always preferred over fetched art), and
a **Queue for brief** button. When he says “do the queue” in a fresh session:

```
npm run catalogue -- queue ps1
```

lists the queued games, oldest first, with what is sourced. Take them one at a time, each in its own worktree and PR
(steps 1–5 below): front, back and disc only, no manual. Starting a game takes it off the queue. If a session gets
long, finish the game in hand, open its PR and tell Jake to start a new session for the rest: long sessions cost more.

## 1. Start (one command)
From any up-to-date worktree (the main checkout may be on an old branch):

```
npm run start-edition -- ps1 <serial> --worktree
```

It makes `../retro-repro-<slug>` on `claude/<slug>`, links `node_modules` and the logos, runs the PAL check (stops if
not eligible), fetches the art, keeps it in the MAIN checkout and links it in, reports the scans against print size
(and whether psxdatacenter had hi-res covers), and scaffolds `games/<slug>-original/`: recipe.json with the sources,
crops and the front's PlayStation lift, design.json with the rows every edition shares (approved), settings.json,
sources.md, style.json and STATUS.md. Never `git add` `games/<slug>/art` (it is a link).

## 2. Look, don't open
- `npm run look -- <file> --game <slug>-original --box x0,y0,x1,y1` enlarges a box to out/look/ for reading
  Japanese text or finding an edge.
- Add `--sample` for the box's colours against its ground and a suggested `lift` ink and threshold.
- View those crops, not whole scans and renders.

## 3. Rows, then ops
Write the game's own rows in `design.json` `changes` (title and logo, back copy, medals and stickers, disc title;
`proposed`, with a `qa` question where there is a real choice), then one op per row in `recipe.json`. Translations
go in sources.md marked ASSUMED.

## 4. One sheet per round
`npm run recipe -- <slug>-original --sheet` builds, renders and writes **out/recipe/<slug>-original/sheet.jpg**:
renders on top, proofs below. Look at that one image each round. The proofs show the PAL frame on the scan (logo
box, PAL bar, feature row, disc furniture, darkened where the trim cuts), so clashes show before you tune by render.
Open a full render only to check a detail.

## 5. Finish
`npm run check -- <slug>-original`, an entry in `docs/action-items.md`, the status cards, then commit (only your
files), push and open the PR. Jake reviews on the desk and says “merge”.

## Known traps
- No hi-res scan online: build from what there is, and put 600 dpi scans in the actions.
- The back renderer cover-fits the panel to 103 × 122 mm plus 3 mm bleed: `place.scale` above 1 crops the sides fast.
- A LaunchBox disc is a transparent PNG photo: crop it by hand (`[0, 0, w, h]`, the scaffold does), not `"disc"`.
- A title logo where the PAL logo box goes must move (lift by shape, re-set from a clear logo).
