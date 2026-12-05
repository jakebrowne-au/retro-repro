// PS1 PAL case: every measured value used by the frame renderers, in millimetres.
// Values marked "measured" were checked against real PAL scans (see the handoff table in
// docs/handoff.md). Values marked "assumed" still need checking on a real case.
// Some values are ratios, because the prototypes compute them from the case size; the comment
// gives the size they produce on the standard case. Change nothing here without re-running
// `npm test`, which compares every render against the original prototypes.
export default {
  id: 'ps1-pal',
  name: 'PlayStation PAL case',
  status: 'measured',

  // Case and insert sizes. Applied to a game's settings as the "PAL PS1 case" preset.
  case: { fw: 123, fh: 125, bw: 164, bh: 122, sp: 13, strip: 14 },
  // Inside the case. Assumed until measured on a real case.
  inside: { trayFloor: [138, 122] /* assumed */, spineDepth: 13 /* assumed */, bookletOpening: [123, 125] /* assumed */ },

  back: {
    // Right column: 35 mm wide (or 26% of the panel, whichever is smaller), black, 2.5 mm inner padding.
    rightColumn: { max: 35, maxShare: 0.26, pad: 2.5 },
    // Feature boxes: 4.9 mm tall, 1.0 mm apart, top edge 11.8 mm above the bottom trim.
    feature: { h: 4.9, gap: 1.0, top: 11.8 },
    // Bottom-line PAL box: 10.8 x 1.7 mm, top edge 4.9 mm above the trim; footer baseline 3.8 mm above it.
    palBox: { w: 10.8, h: 1.7, top: 4.9 },
    footBaseline: 3.8,
    // Red notice box: at least 20 mm tall.
    notice: { minH: 20 },
    // EAN-13 panel: 20 mm tall (30 mm wide = right column minus padding), bottom 3.5 mm above the trim.
    barcode: { h: 20, bottom: 3.5 },
  },

  spine: {
    // Measured from five PAL backs (reference/ps1-pal/README.md), approved 2026-12-04. The prototype had
    // logoAspect 1.04, logoTop 3.2, palGap 1.5 and palH 1.6, which put the PAL bar about 0.9 mm low; the visual
    // tests still check that version (tests/legacy-spec.js).
    // Logo box: 0.83 x spine width (10.8 mm at 13 mm), 0.97 times as tall (10.5 mm, 10.8 mm outside the 0.3 mm
    // outline), top at 2.6 mm, centred (x 1.1).
    logoShare: 0.83, logoAspect: 0.97, logoTop: 2.6,
    // PAL bar: 1.9 mm under the logo box (y 15.0 at 13 mm), 1.5 mm tall.
    palGap: 1.9, palH: 1.5,
    // Title: min(sp x 0.58, 7.6) mm. Serial: min(sp x 0.22, 2.9) mm, baselines from H - 3.5, 1.18 x size apart.
    titleShare: 0.58, titleMax: 7.6,
    serialShare: 0.22, serialMax: 2.9, serialBaseline: 3.5, serialStep: 1.18,
  },

  // Logo boxes (front, back, spines, disc) hold one console logo: the uploaded logo already carries the
  // PlayStation name under the symbol, so the wordmark is not repeated under it (it stays in the front band).
  logoMark: false,
  // Spine, back-panel and disc PAL bars use the front bar's lettering and hairline (front.palBar), as on PAL packaging,
  // instead of the prototype's small condensed type (requested by the owner, 2026-12-04).
  palMatch: true,
  // The manual cover's band wordmark is centred, as on PAL manuals such as Tekken 3 (owner's request, 2026-12-04).
  manualMarkCentre: true,

  front: {
    // Black band from 0.828 x H.
    band: 0.828,
    // Logo box as fractions of W and H: 20 mm square at (3.1, 3.2) on the 123 x 125 booklet.
    logo: { x: 0.025, y: 0.0256, w: 0.1625, h: 0.159 },
    // PAL bar under the logo box.
    palBar: {
      y: 0.209, h: 0.027,
      // Look matched to PAL front scans (Devil's Deception, Resident Evil): "PAL" cap height about 0.6 of the bar,
      // letters wide (about 1.1 x cap height), so a bold grotesque stretched 1.25 across; hairline edge only.
      text: { size: 0.84, stretch: 1.25, font: 'Arial,Helvetica,"Liberation Sans",sans-serif' }, stroke: 0.1,
    },
    // Thin light keyline round the logo box, as on PAL fronts.
    keyline: 0.2,
    // Wordmark area in the band: from 29.2 mm to 3.8 mm short of the right trim, right-aligned.
    wordmark: { left: 29.2, right: 3.8 },
    // Manual cover band wordmark (with spec.manualMarkCentre), measured from the Crash Bandicoot 2 PAL manual (owner's
    // scan, 2026-12-04): the wordmark is 0.73 of the band tall with its top 0.125 of the band down, centred on 0.52 of
    // the width; maxW caps its width as a share of the cover. The small print moves under the wordmark's baseline.
    manualWordmark: { h: 0.74, top: 0.125, cx: 0.52, maxW: 0.84 },
  },

  disc: {
    // 118 mm label, exported at 120 mm (1 mm bleed); print stops at the 23 mm hub.
    d: 118, exportBleed: 1, hub: 23,
    hubRing: 18.1, // radius of the black ring around the hub
    logo: { x: 16.2, y: 45.8, size: 15.6 },
    ringTextR: 55.6, // radius of the small-print arc
  },

  // Checked by `npm run audit`.
  safe: {
    trim: 3.5,          // recommended: main text at least 3.5 mm from trim (warning below this)
    trimHard: 2,        // assumed: never closer than 2 mm, to allow for hand trimming (error below this)
    spineFold: 1,       // assumed: spine text at least 1 mm from either fold (error below this)
    minReversed: 1.8,   // smallest reversed (light on dark) type
    discEdge: 2.5,      // assumed: text distance from the disc's outer edge
  },

  // Manual booklet: about 119 x 119 mm, inferred from three PAL manual scans made at the same 300 dpi as the
  // fronts and backs (which measure 123 x 125 and 164 x 122). Assumed until checked with a ruler. The prototype
  // used the front insert's 123 x 125. A game's manual size is set in its settings (manual.pw, manual.ph).
  manual: { pw: 119 /* assumed */, ph: 119 /* assumed */, bleed: 3 },
  print: { sheet: 'A4' },
};
