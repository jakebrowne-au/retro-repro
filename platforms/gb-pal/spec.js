// Game Boy PAL cardboard box: every value the box renderers use, in millimetres.
//
// PROVISIONAL. No PAL box has been measured with a ruler or scanned for this repo yet. The outside size comes from
// retail box-protector listings (sources in docs/game-boy.md) and every layout position is ASSUMED from photos of
// PAL Game Boy boxes. Replace each "assumed" value with a measured one from the owner's scans
// (npm run measure -- reference/gb-pal/<scan> --width <mm>) and note which box it came from.
// The renderers read every number from here (P.…), never a literal, so one change here moves every Game Boy game.
export default {
  id: 'gb-pal',
  name: 'Game Boy PAL box',
  status: 'provisional',

  // Outside of the closed box: front face w x h, depth d (the sides, top and bottom are d wide).
  // Assumed: 129 x 129 x 24 mm (Retroshell's measurement of a PAL Game Boy box, 2026); other listings give
  // 125–130 mm and 23–25 mm, so measure one before printing a final copy.
  box: { w: 129 /* assumed */, h: 129 /* assumed */, d: 24 /* assumed */ },

  // Flat dieline (reverse tuck end, as Nintendo's handheld boxes open at both ends).
  // Panels left to right: glue flap, back, left side, front, right side. The top tuck hinges on the back panel and
  // the bottom tuck on the front panel; dust flaps hinge on the sides.
  dieline: {
    glue: 12,          // assumed: glue flap width
    glueTaper: 3,      // assumed: glue flap corners cut back this far
    tongue: 13,        // assumed: tuck tongue past the end panel
    tongueR: 6,        // assumed: tongue corner radius
    dust: 0.72,        // assumed: dust flap length as a share of the depth
    dustTaper: 4,      // assumed: dust flap leading-edge cut
    margin: 6,         // around the dieline on the exported sheet, for crop marks
  },

  front: {
    // Vertical band down the left edge carrying the console logo, as on many PAL DMG boxes. Assumed share of w.
    band: { w: 0.17 /* assumed */, col: '#1b1b1b', ink: '#fff' },
    // Console logo slot at the top of the band (fractions of the band width / box height). Assumed.
    logo: { pad: 0.12, y: 0.03, h: 0.2 },
    // "PAL VERSION" strip at the foot of the band. Assumed.
    pal: { h: 4.2, bottom: 4 },
    // Licence seal slot (owner's own scan of the seal goes in images.seal). Assumed: bottom right, 17 mm wide.
    seal: { w: 17, h: 17, right: 4, bottom: 4 },
    // Publisher logo slot (images.fpub), bottom left of the art area. Assumed.
    fpub: { w: 26, h: 10, left: 4, bottom: 4 },
    // Title area (when cover.showTitle): left edge and width as shares of the art area. Assumed.
    title: { x: 0.06, w: 0.86, top: 7, max: 13, min: 6 },
  },

  back: {
    // Header strip with the title logo or title, and the console logo slot on the right. Assumed.
    head: { h: 18, logoW: 30 },
    shots: { n: 3, gap: 3, aspect: 160 / 144 },  // Game Boy screen is 160 x 144 pixels
    // Footer: barcode panel bottom right, legal text bottom left. Assumed.
    barcode: { w: 30, h: 17, bottom: 4, right: 4 },
    legalH: 17,
  },

  side: {
    // Console logo slot near the top of each side, title running up the side. Assumed.
    logo: { top: 4, h: 0.7 /* share of depth */ },
    titleShare: 0.42,
  },

  // Checked by the viewer's guides (and later the audit).
  safe: {
    trim: 3,       // assumed: text and logos 3 mm inside each cut and fold
    trimHard: 2,
    spineFold: 1.5,
    minReversed: 1.8,
  },

  // Pieces this platform prints (see index.js): the flat dieline is the print file, the front and back are previews.
  pieceDim(id) {
    const { w, h, d } = this.box, L = this.dieline;
    if (id === 'front' || id === 'back') return [w, h];
    if (id === 'dieline') return [L.glue + 2 * w + 2 * d, h + 2 * (d + L.tongue)];
    return null;
  },

  // Manual: PAL Game Boy manuals are a small booklet that fits inside the box. Assumed until measured.
  manual: { pw: 114 /* assumed */, ph: 114 /* assumed */, bleed: 3 },
  print: { sheet: 'A3' },
};
