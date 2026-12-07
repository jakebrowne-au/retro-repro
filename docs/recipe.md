# Edit recipes: the official English edition as data

Jake's default for every game is an **official-style English edition**: the Japanese release as if its publisher had put
it out in Europe, with only the words changed (6 December 2026). That job is the same every time: lift the corner
PlayStation logo, put the title into English, set the back's copy in English where it stood, swap the caution box,
drop the legal column. So instead of a new prep script per game, an edition carries a **recipe**: a list of edits on
the scans, run by one shared tool.

```
npm run recipe -- <slug>                 build every output into games/<art>/art/
npm run recipe -- <slug> --only front    only outputs whose name contains "front"
npm run recipe -- <slug> --proof         also write out/recipe/<slug>/<output>-proof.jpg
npm run recipe -- <slug> --render        then render the box (build:game, no PSDs)
npm run recipe -- <slug> --sheet         proof + render + one contact sheet: out/recipe/<slug>/sheet.jpg
npm run look -- <file> --game <slug> --box x0,y0,x1,y1 [--sample]   enlarge a box; --sample suggests a lift ink
```

Pilot: `games/genei-tougi-original/recipe.json`. Also: `games/thunder-force-v-original/recipe.json` (a logo re-set
from a clear logo, a medal moved and re-lettered, a disc from a photo with `crop` given by hand).

## The loop

A new edition starts with `npm run start-edition -- ps1 <serial> --worktree` (docs/edition-playbook.md).

1. **Change list.** Before drawing, write `changes` in the edition's `design.json`: one row per thing the Japanese
   original shows that a localiser would touch (id, piece, original, change, why, status). Settled conventions
   (PAL frame, caution box, legal column) start `approved`; real choices start `proposed`, with a question in `qa`
   when there are alternatives.
2. **Recipe.** One or more ops per row, each tagged with the row's `id`.
3. **Build and proof.** `--proof` draws every op's box on the scan (red lift, blue text, green image, yellow panel),
   labelled with its id. Outputs that feed the box (settings.json `images.art`, `panel`, `discArt`; or `"frame":
   "front" | "back" | "disc"` on the output) also show the PAL frame from `scripts/recipe/frame.mjs`: the logo box, PAL
   bar, feature row and disc furniture as white tints, and what the trim cuts off darkened. Tune boxes from the proof; the proof's scale is printed in its size (sources over 1600 px
   wide are shrunk).
4. **Desk.** The change list shows on the design desk with the proof sheets. Jake sets each row to approved,
   *change it* (with a note) or rejected. The runner skips ops whose row is rejected; notes are for Claude to act on.
5. **Render** the box with `npm run build:game -- <slug>` as usual (settings.json points at the recipe's outputs).

## recipe.json

```jsonc
{
  "art": "genei-tougi",                       // the game folder whose art/ holds the sources and receives the outputs
  "fonts": { "Lilita One": { "file": "fonts/open/lilita-one-latin-400-normal.woff2", "weight": 400 } },
  "outputs": {                                // built in order; a later output can use an earlier one by name
    "original/front.png": {
      "source": "psxdc/F-ALL.jpg",            // under the art folder
      "crop": [0, 0, 1448, 1218],             // source px [x0, y0, x1, y1], or "disc" (find the disc on a white scan)
      "size": [2000],                         // [w] keeps the crop's shape; [w, h]; or { "mm": [103, 128], "dpi": 600 }
      "place": { "x": 0.5, "y": 0.5, "scale": 1 }, // optional: where the crop sits when the shapes differ (edges are stretched)
      "ops": [ … ]
    },
    "original/logo.png": { "source": "…", "crop": […], "key": { … } }   // a cut-out instead of a picture
  }
}
```

Every box is in **source pixels** of the output's source, read straight off the scan or the proof.

### Ops

Source pass (on the scan at its own size, before scaling):

- `lift` – take printed matter off and rebuild the print around it.
  - `rects`, `ink`: which pixels in the boxes are the printing. `all` (the whole box), `light`/`dark` (`min`/`max`), `inked` (anything not paper-white: a full-colour logo turned
    one-colour for a disc),
    `red`, `green`, `yellow`, `blue`, `brighter`/`darker` (than a blurred copy, by `by`: strokes on a busy picture).
  - `shape: { src, box, search }` instead of rects: lift a printed logo by its own outline. `src` is a clean cut-out
    of the same logo (often lifted off the disc), `box` roughly where it sits; the runner finds the exact position and
    scale and lifts exactly that shape. Best for title logos over art.
  - `grow` (px the mask is widened), `soft`, `grain`, `keep` (rects never lifted).
  - `texture: [x0, y0, x1, y1]`: a clean patch of the same ground (wood, halftone, streaks). The fill is smooth, so
    the patch's detail is tiled back over it. With `ink: "all"` this replaces a whole block of lettering on a
    textured ground cleanly.

- `recolour` – change the colour of printed matter in place: the same `rects` and `ink` as `lift`; matched pixels take
  `colour` (alpha kept). `edge: { px, colour }` paints a solid keyline that wide round them, even on a transparent
  ground. Use it on a clean logo whose subtitle is printed in another colour on the box (Thunder Force V: the clear
  logo's white “Perfect System” set in the Japanese box's red with a white edge).

- `patch` – clone real print over a hole instead of a smooth fill: `from` (a rect in `src`'s px; `src` defaults to
  this source) drawn at `to` (`[x, y]`, or a rect to scale into), `flip` (`x`, `y`, `xy`), `feather` (px, default 12).
  Ops run in order, so a patch after a lift covers the lift's fill with real detail.

Draw pass (on the output, but still in source pixels):

- `text` – `text` (`\n` for lines), `box`, `font`, `weight`, `italic`, `size` (else fitted to the box), `fit`
  (`false`, or `"grow"` to fill the box), `wrap`, `align`, `valign`, `lineHeight`, `tracking`, `lean`, `rotate`,
  `case`, `fill` (colour or `{ stops, dir }`), `stroke: [{ colour, width }]` and `shadow: [{ colour, x, y, blur,
  width }]` (widths and offsets as fractions of the type size).
- `image` – `src` (art file or an earlier output), `box`, `align`, `fit`, `tint` (one ink, keeping alpha), `opacity`,
  `blend`, `shadow`.
- `rect` – `box`, `fill`, `radius`, `stroke`. `gradient` – `box`, `stops`, `dir`.
- `glow` – a soft airbrushed ellipse, like the halo printed behind a title: `box`, `colour`, `alpha`, `core` (how far
  out the centre's strength holds). Draw it over a lifted logo's ground before the new title goes on.
- `caution` – the house English caution box in the Japanese yellow-headed frame; `box`, optional `text`.

Keys (`key` on an output): `{ "ink": "light" | "dark", "range": [lo, hi] }` takes alpha from brightness;
`{ "flood": "dark", "max": 75 }` cuts a logo off a dark ground (everything dark joined to the crop's edge goes, so a
logo's own black parts stay). Then `scale` (sharp-edged enlargement), `colour`, `outline: { px, colour }`.

## When to write code instead

A recipe covers the localisation. A **redesigned** back or a creative edition still gets its own prep script (Night
Raid's new back, the concept manuals). If an op keeps being written by hand in prep scripts, move it into
`scripts/recipe/page.js` instead. The official-style manual (the Japanese manual re-set page by page) is the next
mode to add, when a game has a manual scan.
