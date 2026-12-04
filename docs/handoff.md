# Claude Code handoff: PS1 PAL repro studio

Paste everything below the line into Claude Code, in a new empty folder that contains the two HTML files.

---

I'm building a small studio of tools for making fan-made PAL-style PlayStation 1 reproduction packaging and manuals for my own shelf and as gifts. They're mostly for Japan-only games with English fan translations. Two working single-file HTML prototypes are in this folder:

- `ps1-cover-builder.html`: renders the back inlay, front booklet and disc label on canvas, in millimetres, at 300 dpi.
- `ps1-manual-maker.html`: lays out a saddle-stitched instruction manual and exports a print PDF.

Turn these into a proper project I can grow. Don't rewrite them from scratch; refactor them, keeping the rendering code and every measurement exactly as it is.

## What the prototypes already do

**Cover builder**

- PAL frame back inlay: 164 × 122 mm, with 13 mm spines.
- Spines carry:
  - a logo box
  - a PAL bar
  - the title reading downwards
  - a catalogue number
  - a two-line serial
- The right column is 35 mm wide and black. From top to bottom it holds:
  - a logo box
  - small print
  - a disc logo slot
  - badges
  - a red notice box at least 20 mm tall
  - a 30 × 20 mm EAN-13 barcode panel
- A feature-box strip and a compatibility line run along the bottom.
- The back has four layout modes: PAL, Free and Simple, plus a gingham background option.
  - Free mode is a drag-and-resize layer editor.
  - It includes edge-flood and colour-key background removal.
- Front booklet: 123 × 125 mm. The logo box is 20 mm at (3.1, 3.2), with the PAL bar under it. A black band from H × 0.828 holds a right-aligned wordmark.
- Disc: 118 mm, exported at 120 mm with bleed.
  - Logo box: 15.6 mm at (16.2, 45.8).
  - Hub ring radius: 18.1.
  - The small print arcs along the bottom.
  - Hub cut-out diameter: 23 mm.
- Exports:
  - PNG with a pHYs chunk for 300 dpi.
  - An A4 sheet with 3 mm bleed, crop marks, spine fold ticks and a 50 mm scale ruler.
  - JSON settings files.

**Manual maker**

- 123 × 125 mm pages. The header is a gingham strip with a white ticket-tab heading.
- Body type is Archivo at 2.75 mm, in a 64 mm column with a 33 mm sidebar for 4:3 captioned pictures.
- Page types:
  - cover
  - warning
  - contents (automatic)
  - text, with drop cap and bullet options
  - controls, with a generic gamepad diagram and leader lines
  - entries, with original food icons, power pips and highlighted point values
  - credits
  - notes
  - back
- Exports:
  - A saddle-stitch print PDF: A4 landscape, 3 mm bleed, crop marks and a ruler. The pairing for 12 pages is 12|1, 2|11, 10|3, 4|9, 8|5, 6|7.
  - A reading PDF.
  - JSON settings files.

## Things that only worked inside claude.ai

Replace these:

- `window.claude.use('downloads')` → normal browser downloads, or files written by a Node or Python CLI.
- `window.claude.use('sample')`, the AI writer and manual drafting → the Anthropic API via a small local server or CLI, reading `ANTHROPIC_API_KEY` from `.env`. Keep the prompts. Make AI features optional, so everything works without a key.
- Google Fonts → use local font files from a `fonts/` folder first, so I can drop in fonts I own, such as Franklin Gothic or Helvetica Condensed. Fall back to Libre Franklin, Archivo, Roboto Condensed and Lilita One.

## What I want built

1. A repo structure:
   - `src/render/` holds the pure canvas renderers for back, spine, front, disc and each manual page type, shared by both tools.
   - `src/ui/` holds the two editors.
   - `assets/logos/` holds my own traced logo PNGs.
   - `games/<slug>/` holds per-game settings and art.
   - Use plain ES modules with Vite, nothing heavier.
2. One shared settings schema with a version field, for title, spine text, serial, colours, sizes, copy, manual pages and image paths. Both tools read and write it. Write migrations for the old JSON exports: `kind: "ps1-cover"`, versions 1–2, plus the manual export.
3. A batch CLI: `npm run build:game -- harmful-park` and `npm run build:all`. These render every piece headlessly with Playwright or node-canvas, then write:
   - back, front and disc PNGs at 300 dpi
   - the A4 cover sheet PDF
   - the manual print PDF and reading PDF

   Output goes to `out/<slug>/`.
4. A layered PSD export of the back and front using `ag-psd`, with spines, the right column, the panel art and the text as separate layers, so I can finish things in Photoshop.
5. Visual regression tests: snapshot the Harmful Park renders and fail if they change unexpectedly.
6. Keep the measurements in one `specs/pal-ps1.js` file (values below), and let a game override them.

## Measurements (checked against real PAL scans)

| Piece | Spec |
|---|---|
| Back inlay | 164 × 122 mm |
| Spines | 13 mm each |
| Right column | 35 mm, black |
| Feature boxes | 4.9 mm tall, 1.0 mm gap, top at H−11.8 |
| Bottom-line PAL box | 10.8 × 1.7 mm |
| Spine logo box | 10.8 mm square at (1.1, 3.2) |
| Spine PAL bar | at y 15.9, 1.6 mm tall |
| Spine title | min(sp × 0.58, 7.6) mm |
| Spine serial | min(sp × 0.22, 2.9) mm, baselines from H−3.5 |
| Front | 123 × 125 mm |
| Front band | from 0.828H |
| Disc | 118 mm; print stops at the 23 mm hub |
| Safe area | all text at least 3.5 mm from trim |
| Smallest reversed type | 1.8 mm |

**Still to confirm on a real case:**

- the inside of the tray floor (template assumes 138 × 122)
- the inside depth at the spine (template assumes 13 mm)
- the booklet opening (template assumes 123 × 125)

## House style for copy

- British/Australian spelling, curly quotes and apostrophes, and spaced en dashes.
- Use × for multipliers.
- Capitalise game terms: Potato, Ice, Pie, Jelly, Special, Score Attack, Options.
- Name buttons as words in the text (Square, Triangle, Cross, Circle); use symbols only in diagrams.
- Serial format: `SLPS 00498`, written the same way everywhere.
- Feature lines in PAL style: "1–2 Players", "Memory Card 1 Block".
- Every gameplay claim must come from a source. Mark anything assumed until I've checked it in the game.

## Rules

- Never draw or bundle copyrighted characters or trademark logos (PlayStation, Compact Disc, ELSPA, publisher logos). They are always image slots filled from my own files in `assets/logos/`.
- Generic shapes, patterns and the original food icons are fine.
- Every output stays marked as a fan-made reproduction.
- Start by reading both HTML files and proposing the folder layout and refactor plan before changing anything.

## Addendum: multiple consoles

Design the project to support multiple consoles. Put all platform-specific measurements and frame renderers under `platforms/<platform-region>/` (start with `ps1-pal`, moving the current code there), keep everything else shared, and have each game's settings name its platform. Add a `npm run new:platform -- <name>` scaffold that creates an empty spec and frame renderers with TODO measurements, plus a measurement script that takes reference scans and a known insert width and prints element positions in mm.
