# Architecture

```
legacy/                 the two original prototypes, untouched; the visual tests compare against them
platforms/<id>/         everything console-specific: spec.js (measurements in mm) and the frame renderers
  ps1-pal/              back.js (back inlay and spines), front.js, disc.js, manual.js (manual cover), index.js
  ps1-jewel/            the PAL frames on a jewel case size
src/platforms.js        registry: id → { spec, frames, manual }, plus resolveSpec(id, overrides)
src/render/             shared drawing code: text, colour, patterns, barcode, images, icons
  cover/  manual/       renderer state (bound before drawing) and shared pieces
  export/               png300 (pHYs), the A4 sheet, manual PDFs (jsPDF), layered PSD (ag-psd)
src/schema/             defaults and migrate(): prototype exports (ps1-cover v1–2, manual) → schema 3
src/ui/                 the cover and manual editors (Vite pages), downloads, AI client, game folders
src/server/             Vite dev-server endpoints: /api/ai (Anthropic API, key from .env) and /api/games
src/headless/           the same renderers without UI, driven by Playwright for the CLI
scripts/                build-game, audit, lint-copy, new-platform, measure
games/<slug>/           settings.json (schema 3, names its platform), sources.md, style.json, art/ (untracked)
assets/logos/<id>/      your own logo files (untracked)
fonts/                  open fonts bundled; fonts/own/ for fonts you own (untracked)
tests/                  harness (same clicks on legacy and new), compare, visual.test.js
```

## How rendering works
Renderers are the prototype code moved verbatim. They read module-level state (`S`, `IMG`, `P` for the spec) that
the editor or headless page binds just before each draw, so the bodies didn’t need rewriting. Every measured value
comes from `platforms/<id>/spec.js`; some are ratios because the prototypes computed them that way, and the comments
give the mm they produce.

## Settings file (schema 3)
`{ schema: 3, platform, specOverrides, game: { title, serial }, cover: {…}, manual: { …, pages }, images: {…} }`.
`specOverrides` deep-merges over the platform spec for one game. `images` maps slots to files under
`games/<slug>/art/` or `assets/logos/`. Old exports from the prototypes load through `migrate()`.

## Tests
`npm test` renders goldens from `legacy/` on first run (rendering differs slightly between machines, so goldens are
per machine and not committed), then drives the refactored editors through the same scenarios and compares every
export pixel for pixel, plus the CLI build output. `npm run test:golden` rebuilds the goldens after a Chromium or
font update.

## Manual themes
A booklet can set `manual.theme`. Without one, pages draw exactly as the prototype did (the visual tests check this).
`"picnic"` (`src/render/manual/picnic.js`) gives cream pages with a striped awning, ticket-shaped page titles, a
gingham blanket footer with plate folios, a park-map contents page, food doodles on plates, and optional extras per
page, all original artwork from generic shapes:
- `scene`: an illustrated strip at the foot (`skyline`, `fireworks`, `picnic`, `treats`, `teacups`, `balloons`,
  `scoreboard`). It is shrunk or left out rather than ever pushing copy off the page.
- `tickets` (`"Easy|Normal|Hard"`) with `ticketsTitle`; `sticker` (`"×16"`) with `stickerNote`; `board`
  (`"5,000|each Special left;100|each gem"`) for the scoreboard scene; `cycle` (`"Potato|Ice|Pie|Jelly"`) on a
  controls page. Their words are copy like any other: source them in `sources.md`.

`"storybook"` (`src/render/manual/storybook.js`, shapes in `src/render/ornament.js`) gives parchment pages in a gold
double frame, Cinzel titles between two small props, EB Garamond text with an illuminated drop cap, diamond folios, a
hand-drawn island map for the contents, a scroll for credits and an "Adventure log" for notes pages. Extras per page:
- `scene`: `castle`, `road`, `treasure`, `casino` or `night`, fitted to the room left like the picnic scenes.
- `props` (`"map|scroll"`): the two header props (sword, shield, crown, potion, chest, castle, wagon, scroll, medal,
  cards, quill, map, moon). `numerals: true` on an entries page sets roman-numeral medallions.

The matching cover look is opt-in too: `backBg: "parchment"` with `backStyle: "tome"` gives a framed parchment back
with three gold screenshot frames and the `menu` items as a row of numbered medallions.
