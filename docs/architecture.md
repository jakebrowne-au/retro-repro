# Architecture

```
legacy/                 the two original prototypes, untouched; the visual tests compare against them
platforms/<id>/         everything console-specific: spec.js (measurements in mm) and the frame renderers
  ps1-pal/              back.js (back inlay and spines), front.js, disc.js, manual.js (manual cover), index.js
  ps1-jewel/            the PAL frames on a jewel case size
  gb-pal/ gbc-pal/      Game Boy and Game Boy Color cardboard box: flat dieline plus front and back (docs/game-boy.md)
src/platforms.js        registry: id → { spec, frames, manual }, plus resolveSpec(id, overrides)
src/render/             shared drawing code: text, colour, patterns, barcode, images, icons
  cover/  manual/       renderer state (bound before drawing) and shared pieces
  export/               png300 (pHYs), the A4 sheet, manual PDFs (jsPDF), layered PSD (ag-psd)
src/schema/             defaults and migrate(): prototype exports (ps1-cover v1–2, manual) → schema 3
src/ui/                 the cover and manual editors and the gallery (Vite pages), downloads, AI client, game folders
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
with three gold screenshot frames and the `menu` items as a row of numbered medallions. Dragon Quest IV uses it, with a front built by `npm run prep:dragon-warrior-iv` after the 2001 Japanese cover
(the title logo over Toriyama's framed illustration on a silver ground).

## Logo files
Logo slots take SVG as well as PNG, and SVG prints sharpest. A game can point `images.logo` and `images.mark` at
`assets/logos/ps1-pal/console-logo.svg` and `console-wordmark-white.svg` (the owner's own files, never committed).
`cover.wmRight` (mm) overrides how far the front band wordmark sits from the right trim (spec default 3.8).

Picnic scenes drawn from the game rather than invented: `arsenal` (the four weapons on plates), `attacks` (their
Specials) and `chain` (rising gem values and the 50,000 snowman). A page can also set `capture` (what to grab, such as
"a bonus illustration"); the image `manual.pages["<id>:art"]` then prints as a taped photo in the scene's place, and
the preview shows a labelled gap until it is supplied.

`images.fpubL` (a list) stacks developer and publisher logos in the front's bottom-left corner above the band, on a
white plate unless `cover.fpubPlate` is false, as on PAL fronts such as Crash Bandicoot 2. `images.fpub` stays the
single logo on the right (for example the Sony Computer Entertainment mark).

On the PS1 PAL menu back, a fourth and fifth `images.shots` entry fill the column beside the menu card as taped prints
when there is no character cut-out. In the picnic manual, `manual.pages["back:art"]` puts real key art across the back
page with `back:s1` to `back:s3` as screenshot prints beneath it.

## Quest theme (The Adventure of Little Ralph)
`manual.theme: "quest"` (`src/render/manual/quest.js`) draws parchment pages under a crenellated castle wall, titles
in the game’s own black dialogue boxes, a stone-and-grass footer and orange HUD-style folios. Warning, contents,
controls, entries and credits pages reuse the house layouts underneath. Extras per page:
- `scene`: `fruits` (the fruit chain), `sword`, `stages` (with `stagesEasy`, the stage where Easy ends, and
  `stagesNote`), `versus` (a boss duel). Shrunk or left out rather than pushing copy off the page.
- `icons` (`"fruit|heart|img:who:0|shield|chest"`): a small tile beside each entry, drawn (`fruit`, `heart`, `shield`,
  `chest`, `sword`, `slash`, `thrust`, `charge`, `power`) or taken from a page image with `img:<key>`.
- `manual.pages["<id>:fig"]` with `figH` (mm): a cut-out figure beside an entries page.
- `manual.pages["<id>:screen"]` with `screen` (`"Score@.8,.08;Hearts@.3,.08"`, label at fractions of the image) and
  `screenTitle`: a labelled screenshot diagram.
- `manual.pages["<id>:p1"]` to `p3` with `printCaps` (`|`-separated) and `printAspect`: framed prints with captions.
- `capture`: what to grab; the preview shows a labelled gap in the scene’s place until `<id>:art` is supplied.

`cover.backStyle: "quest"` on the PS1 PAL back sets the tagline and blurb in dialogue boxes, overlaps four framed
screenshots and adds a fruit-chain row from `cover.chain` (`|`-separated values), `chainTitle` and `heartNote`.

Game art that is cut from scans is rebuilt by a script per game, such as `npm run prep:little-ralph`
or `npm run prep:linda-cube-again` (`scripts/prep/<slug>/`), so the untracked files can always be made again from the owner’s scans.

## Ark theme (Linda Cube Again)
`manual.theme: "ark"` (`src/render/manual/ark.js`) is drawn from the game's own screens: pale granite paper under a
granite title bar, page titles on the game's green bevelled menu buttons, pictures in granite window frames, and a
granite foot strip with the folio on a small button. The granite is a speckled tile generated with a fixed seed, so
renders always match. Warning, contents, controls, entries and credits pages reuse the house layouts underneath.
Extras per page:
- `scene`: `seasons` (an eight-year bar of season cells ending at the meteor, from `years`, `seasons`, `yearsNote`),
  `quota` (a granite panel per scenario with ♂ ♀ and its quota, from `quota: "Name:30|…"` and `quotaNote`) or
  `battle` (the party in the middle of four blocks, from `blocks`, `party` and `blocksNote`).
- `icons`: `paw`, `tent`, `meat`, `coin`, `plane`, `crate`, `mars`, `venus`, `ark`, `season`, or `img:<key>`.
- `<id>:screen` with `screen` and `screenTitle`, and `<id>:p1` to `p3` with `printCaps`, as in the quest theme.
  On entries pages, `footPrints` (mm) sets the prints at the foot and keeps the entries above them.

`cover.backStyle: "ark"` on the PS1 PAL back puts the tagline on a green button, a 2 × 2 grid of granite-framed
screenshots (`cover.arkShotW`, its share of the panel width) beside the character cut-out, and the blurb in a granite
window with white text.

## Blueprint theme (Gradius Gaiden)
`manual.theme: "blueprint"` (`src/render/manual/blueprint.js`) follows the game's own inlay: pale drafting paper on
2.5 mm and 10 mm blue grids, a black grid title band with the page title in neon Share Tech Mono and a strip of six
power-meter cells, a black grid foot, and the folio in a lit orange meter cell. The fonts are Share Tech and Share Tech
Mono (OFL), loaded from `fonts/themes.css`. Extras per page:
- `ship`: a black panel with the fighter's wireframe (`wire`, an image key), `shipName`, `role`, and its own meter
  (`gauge`, letters, and `gaugeNames`); `panelH` sets its height. The page's entries sit below it.
- `scene: "meter"`: the power meter (`meter`, `gaugeNames`, `meterNote`), with `meterEdit` and `editNote` for a
  Gauge Edit row underneath.
- `icons`: `cell:X` (a meter cell lettered X), `num:N`, `shield`, `force`, `guard`, `limit`, `capsule`, `blue`, or
  `img:<key>`. `<id>:p1` to `p3` with `printCaps` and `footPrints`, as in the quest theme.

`cover.backStyle: "blueprint"` on the PS1 PAL back puts the tagline in a neon grid bar, `cover.bpShots` (default 3)
neon-framed screenshots with `shotCaps`, the blurb in a black grid window, a row of fighters (`cover.fighters`, drawn
from the shot images after the screenshots) and the power meter (`cover.meter`, with `cover.meterLit` cells lit).
On the disc, `cover.discFpub: false` leaves out the publisher's mark at the top, and `cover.discFootY` (mm) moves the
foot line.

## Raid theme (Night Raid)
`manual.theme: "raid"` (`src/render/manual/raid.js`) follows Night Raid's own look: pale silver pages (the disc is a
silver print) with faint blue speed streaks from the front, a title band of the red nebula from the Japanese inlay's
story page (`manual.pages["theme:nebula"]`, made by `npm run prep:night-raid`) with the page title in widely spaced
glowing capitals over a bracketed subtitle (`sub`), the game's green score thermometer down the outer edge, and the
folio as the red WAVE gauge with the bombs as green dots, filling as the book goes on. Extras per page:
- `scene: "wave"` (the WAVE gauge filling, the wings launched, a chain, from `waveNote`, `waveSteps` and `waveH`) or
  `scene: "thermo"` (the score thermometer from −100 to +100, from `thermoNote`, `thermoUp` and `thermoDown`).
- `icons`: `wing`, `chain`, `guard`, `gauge`, `item`, `power`, `bomb`, `plus`, `minus`, `zero`, `enemy`, `num:<n>` or
  `img:<key>`. `<id>:p1` to `p3` with `printCaps`, and `footPrints` on entries pages, as in the other themes.
- The back page takes `line`, a line set across the nebula, and `back:art` (the clear logo).

`cover.backStyle: "raid"` on the PS1 PAL back (on `images.bg`, the nebula) sets the tagline in spaced capitals, four
screenshots in the game's bracketed frames with `shotCaps`, the blurb in a dark window edged in cyan and red, the
WAVE diagram (`cover.waveSteps`, `cover.waveNote`) and a row of `cover.callouts` chips when there is room.

## Thunder theme (Raiden DX)
`manual.theme: "thunder"` (`src/render/manual/thunder.js`) follows Raiden DX's own look: pale lavender pages under a
deep violet band lettered faintly with RAIDEN DX, as on the Japanese box back, the page title in white condensed
capitals (Anton, `fonts/themes.css`) over the yellow-to-red bar of the course select screen, a column of bomb marks down
the outer edge, a dark plate at the foot, and the folio as a course select plate with the page number in green-yellow.
`scene: "courses"` draws the three course plates with one lit, and `scene: "weapons"` the five power-up items in their
colours. Entries pages take item icons (`icons`: vulcan, laser, plasma, nuclear, homing, bomb, cluster, medal,
medal-blue, power, oneup). The box back (`cover.backStyle: "thunder"`, `platforms/ps1-pal/back.js`) puts the clear logo
and the slogan over `images.bg` (the lavender ground made by `npm run prep:raiden-dx`), four framed screenshots, a dark
violet blurb panel and the power-up items. Everything is drawn from shapes and type: no logos and no characters.

## System theme (Zanac × Zanac)
`manual.theme: "system"` (`src/render/manual/system.js`) follows Zanac × Zanac's own look: pale steel pages with the
player select screen's faint diagonal mesh, a starfield title band with the page title in Orbitron (`fonts/open/`)
in the logo's chrome blue, the logo's red slash and the slanted charge gauge beside it, a column of the game's numbered
blue item boxes (0 to 7) down the outer edge, and the folio as an orange item with the page number. Extras per page:
- `scene: "ships"` (coloured plates with a plain chevron each, from `shipNote`, `shipSteps`, `shipCols`, `shipH`),
  `scene: "chips"` (the eight numbered sub-weapon items, from `chipNote`, `chipSteps`, `chipKind`, `chipH`) or
  `scene: "gauge"` (the charge gauge filling, from `gaugeNote`, `gaugeSteps`, `gaugeH`).
- `icons`: `num:<n>`, `orange:<n>`, `green:<n>`, `grey:<n>`, `power`, `box`, `ship:<colour>` or `img:<key>`. `<id>:p1`
  to `p3` with `printCaps`, and `footPrints` on entries pages, as in the other themes.
- The back page takes `line`, set over the red slash, and `back:art` (the clear logo).

`cover.backStyle: "system"` on the PS1 PAL back (on `images.bg`, the starfield made by `npm run prep:zanac-x-zanac`)
sets the tagline in chrome capitals, four screenshots in steel frames with `shotCaps`, the blurb in a dark window, the
eight sub-weapons (`cover.chipSteps`, `cover.chipNote`, `cover.chipKind`) and a row of `cover.callouts` when there is
room.

## Viewer (the gallery)
`npm run dev`, then open `/src/ui/gallery/index.html` (also linked from the studio home page). It shows every game with
the build's own code (`src/ui/gallery/render.js`) and the facts from `/api/studio` (`src/server/studio.js`: status
card, check report, approved baseline, last diff, built files).
- **By game** (one game's cover, disc variations and manual pages) or **by piece** (every front, back, disc, disc
  variation, inside insert, manual cover or manual page, side by side).
- **Images**: live (current settings), built (`out/<slug>/`) or approved (`out/approved/<slug>/`, from `npm run snap`).
- Click a piece to **flick through**: ← → pieces, ↑ ↓ games (or piece types), E the next edition of the same game,
  O guides (trim, bleed, safe area, spine folds, disc edge and hub, from the spec), C compare (with the approved
  version, or else another edition), D the diff from `npm run diff`, S manual spreads as printed, Z fit / 1:1 pixels /
  actual size, I the status card and check report. The address keeps the place, so a link opens the same piece.
- Editions: a game whose images all come from another game's `art/` is listed under it (the Harmful Park concepts).
- The pieces come from the platform (`pieces` in `platforms/<id>/index.js`), so another console's pieces (a long box
  wrap, a spine card) show without changes to the viewer.

## Pipeline board
`npm run dev`, then `/src/ui/pipeline/index.html` (linked from the studio home page). Every catalogued release in its
stage, from `/api/catalogue` (`src/server/catalogue.js`, which reads the library index and `catalogue/<system>.json`):
backlog → collecting → ready → concept → building → review → done, plus parked, reference and excluded. A started
game's column comes from its status card (research, concepts and picked are “concept”; approved and printed “done”).
- **Wanted** shows Jake's lists, flagged and started games; **Everything** the whole catalogue. Reissues and
  catalogue games with a PAL PS1 release are kept out of the way (the PAL check is a hint on the card for wanted games).
- **Search** (`/`) covers every name the sources give a game (official, English, Japanese romanisations, LaunchBox
  alternates, Redump), serials with or without the dash, genre, category, developer, publisher and stage, and always
  searches everything. Words must start a word, so “tiny” finds Tiny Bullets and not Destiny.
- Click a card for the details: PAL evidence and a ruling, flag, priority, state and note (saved to
  `catalogue/<system>.json` through `/api/catalogue/set`), readiness and what is missing, the fetched art (served
  read-only from the library at `/library/…`) or LaunchBox's, and the next command to run.

## Manual flipper
`/src/ui/book/index.html` (studio home page, and Manuals in the viewer). A game's manual drawn live with the build's
code: **Book** turns the pages as a reader would (cover alone, then spreads, then the back cover, with a page-turn), and
**Print sheets** shows each side of each A4 sheet in the print PDF's folding order with the fold line. **Fit** or
**Real size**: Calibrate once by matching a bank card (85.6 mm) on screen, saved in the browser. Keys: ← → turn,
Home and End, B and P for the view, F and R for the size.

## Asset viewer
`/src/ui/assets/index.html` (studio home page). **By game**: every image in print with its slot, the pixels drawn,
the printed size and the print dpi, measured by drawing each cover piece and manual page at 1 unit = 1 mm with the
build's own code (`src/ui/assets/measure.js`, the recording context in `src/headless/record.js`), so crops and zooms
count; the files under 300 dpi first; then every file in `art/` with its pixels, source (the folder's README table)
and whether it is used. **Shared logos and marks**: `assets/logos/**` and every game's logo slots (console marks,
publishers, developers, badges) with format (true vector, SVG with a bitmap inside, or bitmap), size, which games
use each, and a missing or worth-replacing list; “Measure print dpi in every game” fills in the worst dpi per file.
**Trace to SVG** turns one of the owner's own bitmaps or scans into an SVG in the browser
(`src/ui/assets/trace.js`, imagetracer.js in `src/vendor/`, public domain): the logo's own main colours are found first
(not k-means averages), small images are enlarged before tracing, and the original, the SVG and a difference map sit
side by side with a match score. Saving writes `assets/logos/<platform>/traced/<name>.svg` and a `.json` note
(`POST /api/assets/trace`), never committed.
Data from `/api/assets/game/<slug>` and `/api/assets/shared` (`src/server/assets.js`).

## Parodius theme (Sexy Parodius)
`manual.theme: "parodius"` (`src/render/manual/parodius.js`) follows Sexy Parodius's own look: pale peach pages over
the clouds and stars of the Japanese box back (`manual.pages["theme:clouds"]`), a title band of the blue Art Nouveau
scrollwork from the top of the front (`["theme:nouveau"]`, both made by `npm run prep:sexy-parodius`) with the page
title in round red letters outlined in white over a dark red shadow (Fredoka, `fonts/themes.css`) and the subtitle
(`sub`) on a pink pill, little hearts down the outer edge, the pink band of the PlayStation front at the foot,
pictures tipped in green edges as on the box back, and the folio as the power-up meter, its lit cell moving page by
page, with the number in a yellow bell. Extras per page:
- `scene: "meter"` (a capsule lighting the meter, from `meterNote`, `meterSteps`, `meterLit` and `meterCap`) or
  `scene: "bells"` (the bells in the order they change colour, from `bellNote` and `bellSteps`).
- `icons`: `bell-yellow`, `bell-blue`, `bell-green`, `bell-white`, `bell-red`, `bell-purple`, `capsule`, `coin`,
  `heart`, `star`, `mission`, `num:<n>` or `img:<key>`. `<id>:p1` to `p3` with `printCaps`, and `footPrints` on
  entries pages, as in the other themes.
- The back page takes `line` and `back:art` (the title logo) over the clouds.

`cover.backStyle: "parodius"` on the PS1 PAL back (on `images.bg`, the clouds) sets the tagline in the title
lettering, four screenshots tipped in green edges with `shotCaps` on pink, the blurb on a cream panel edged in pink,
the bells diagram (`cover.bellSteps`, `cover.bellNote`) and a row of `cover.callouts` pills in yellow and pink when
there is room.

## Logos over art, discs and light backs
- `scripts/outline-logo.mjs <in> <out>` adds a white outline round a logo so it can sit on the art without a plate.
  `cover.fpubBox` (off by default) instead puts a white plate behind the right-hand front logo and the disc's.
- `cover.discVariants: [{ name, cover: {…}, images: {…} }]` are alternative discs for the same game; the gallery shows
  them under the main disc. `disc_style: "gingham"` (with `discCol`) and `cover.discLogo` (the back's title logo across
  the top of the disc) are there for them, and for any game.
- `cover.backLight` sets the back's footer in dark ink for a light back ground.
- Manual covers: the band wordmark is centred (`spec.manualMarkCentre`), and `manual.pages["cover:pub"]` and
  `["cover:fpub"]` put the publisher and Sony logos on the art above the band, as on PAL manuals such as Tekken 3.
- Themed manuals draw the original PS1 controller on the controls page (`manual.pad: "legacy"` keeps the old pad).
- Picnic entries pages with `cards: true` lay out each entry as a taped snapshot (`manual.pages["<id>:<n>"]`) with its
  name and description, two to a row (the bestiary); a long staff list goes into two columns.

## Layout pages, and the localised and tworalphs themes (Little Ralph)
A page with `type: "layout"` draws a list of `blocks` positioned in millimetres (`src/render/manual/layout.js`, which
documents every block: `text`, `head`, `img` with `crop`, `fit` and `fade`, `box`, `poly`, `line`, `pill`, `note` (a
pencil scribble in Caveat, with `under`, `circle` and `arrow`) and `table`). Generators write them: hand-placing them in
settings.json is impractical.
- `manual.theme: "localised"` draws `manual.pages["<id>:bg"]` (a cleaned scan of the original page, at 300 dpi held to the
  spine) under the blocks: the original manual set in English. `games/little-ralph-original`, made by
  `scripts/prep/little-ralph/manual-original.mjs` over the pages from `npm run prep:little-ralph` step 7
  (`7-manual-1999.mjs`, which lifts the Japanese lettering out of the boxes in `manual-1999-masks.json`).
- `manual.theme: "tworalphs"` draws cream pages under a sky gradient with the townscape (`two:town`) faint at the foot,
  navy titles in M PLUS Rounded 1c with an orange first letter, and the folio in a navy disc. Pictures are crops of the
  cleaned 1999 pages. `games/little-ralph`, made by `scripts/prep/little-ralph/manual-two-ralphs.mjs`.
