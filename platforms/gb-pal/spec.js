// Game Boy PAL cardboard box: every value the box renderers use, in millimetres.
//
// PROVISIONAL. No PAL box has been measured with a ruler for this repo yet; the front band, logo, seal and side
// positions are read off online scans of real PAL boxes (docs/game-boy.md, Reference scans). The outside size comes from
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
    // The silver band down the left edge of every PAL Game Boy box (1989–98 artwork), measured from the reference
    // scans in docs/game-boy.md as shares of the front width: Super Mario Land EU 0.193, Super Mario Land DE 0.197,
    // Link's Awakening EU 0.196, Kirby's Dream Land UK 0.196. Silver foil scans read #c5c9c6 (Super Mario Land EU);
    // sheen is a left-to-right gradient standing in for the foil. ink is the GAME BOY lettering: #393a6a (Super Mario
    // Land EU) to #3c4a8f (Kirby UK); the owner's logo file carries its own colour, ink only colours set text.
    band: { w: 0.195, col: '#c9cccb', sheen: ['#dfe2e1', '#c2c5c4'], ink: '#393a6a' },
    // Nintendo oval at the top of the band (images.mark). x and w are shares of the front width, y and h of its
    // height: Super Mario Land EU 0.008–0.168 × 0.019–0.058, Kirby UK 0.018–0.168 × 0.018–0.054.
    mark: { x: 0.012, y: 0.019, w: 0.156, h: 0.039 },
    // GAME BOY wordmark (images.logo, a horizontal file) turned to read bottom to top (rot −90°), filling the band
    // below the oval. Super Mario Land EU: x 0.006–0.168, y 0.075–0.982 of the front.
    logo: { rot: -90, x: 0.006, y: 0.075, w: 0.162, h: 0.907 },
    // No PAL VERSION strip: none of the reference fronts has one (null hides it; { h, bottom } brings it back).
    pal: null,
    // Licence seal slot (owner's own scan of the seal goes in images.seal). Super Mario Land EU: x 0.845–0.980,
    // y 0.860–0.985 of the front.
    seal: { w: 17.4, h: 17.4, right: 2.6, bottom: 1.9 },
    // Publisher slot (images.fpub; the Nintendo oval on Nintendo's own games), bottom left of the art. Super Mario
    // Land EU: x 0.220–0.373, y 0.938–0.985 of the front; left is measured from the band's edge.
    fpub: { w: 19.7, h: 6.1, left: 3.2, bottom: 1.9 },
    // Title area (when cover.showTitle): left edge and width as shares of the art area. Assumed.
    title: { x: 0.06, w: 0.86, top: 7, max: 13, min: 6 },
    // Version line (cover.version), set in rounded type over the foot of the art. Pokémon Blue UK front: “Blue” and
    // “Version” left-aligned 0.03 of the width right of the band (x 0.225), baselines 0.915 and 0.972 of the height,
    // capitals 0.04 high. size is the font size as a share of the height, line the outline width as a share of size.
    version: { x: 0.03, base: 0.972, lead: 0.057, size: 0.057, line: 0.2, font: 'Fredoka' },
  },

  back: {
    // PAL Game Boy back (1992–98 artwork), measured from the reference scans in docs/game-boy.md: Kirby's Dream Land
    // UK and Link's Awakening UK share one layout (Super Mario Land EU, 1990, is an earlier bilingual one). Every
    // value is a share of the back's width (x, w) or height (y, h); averaged where the two boxes differ.
    // No header strip: the title logo sits top left on the back colour. Kirby x 0.04–0.51, y 0.04–0.28; Zelda
    // x 0.02–0.42, y 0.02–0.21.
    title: { x: 0.035, y: 0.03, w: 0.5, h: 0.22 },
    // Tagline and blurb under the title, left column. Kirby text x 0.04–0.57, y 0.31–0.72; Zelda x 0.02–0.58,
    // y 0.24–0.70.
    text: { x: 0.035, y: 0.26, w: 0.55, bottom: 0.72 },
    // Right column, top: the outlined age-warning box (CE slot images.ce, Nintendo oval, cover.ceText). Kirby
    // x 0.62–0.92, y 0.05–0.18; Zelda x 0.60–0.88, y 0.05–0.19.
    ce: { x: 0.61, y: 0.05, w: 0.29, h: 0.135 },
    head: null,
    // Screenshots stacked down the right column (Game Boy screen 160 × 144). Kirby x 0.62–0.87, y 0.21–0.44 and
    // 0.47–0.69; Zelda x 0.60–0.875, y 0.21–0.43 and 0.46–0.69.
    shots: { n: 2, x: 0.61, y: 0.21, w: 0.26, gap: 0.025, aspect: 160 / 144, caption: 0 },
    // Bold italic “for use with” line under the screenshots (cover.backNote). Kirby and Zelda y 0.725–0.79.
    note: { x: 0.61, y: 0.725, w: 0.28 },
    // Product code above the barcode (cover.backCode, else the serial; y is the middle of the line). Kirby y 0.765,
    // Zelda y 0.775.
    serial: { x: 0.035, y: 0.77 },
    // White barcode panel bottom left. Kirby x 0.04–0.31, y 0.79–0.98; Zelda x 0.01–0.28, y 0.79–0.98.
    barcode: { x: 0.035, y: 0.79, w: 0.27, h: 0.19 },
    // Seal slot (images.seal). Kirby x 0.405–0.49, y 0.73–0.82; Zelda x 0.32–0.41, y 0.74–0.83.
    seal: { x: 0.36, y: 0.735, w: 0.09 },
    // Seal wording in capitals under it (cover.sealText). Kirby x 0.34–0.55, y 0.86–0.975; Zelda x 0.31–0.52,
    // y 0.87–0.98.
    sealText: { x: 0.33, y: 0.865, w: 0.22 },
    // Nintendo oval (images.mark) bottom right. Kirby x 0.62–0.88, y 0.82–0.88; Zelda x 0.60–0.82, y 0.87–0.92.
    oval: { x: 0.61, y: 0.83, w: 0.25, h: 0.055 },
    // Trademark and copyright lines (cover.legal), then the fan-made line (cover.foot), under the oval. Kirby
    // y 0.895–0.97; Zelda y 0.94–0.98.
    legal: { x: 0.61, y: 0.9, w: 0.3 },
  },

  side: {
    // Both sides carry the back's colour, the title reading top to bottom from the top, and the Nintendo oval
    // (images.mark) turned the same way at the foot of one side (the other carries legal text on real boxes).
    // Link's Awakening EU side: title 0.05–0.37 of the height; oval 0.82–0.985, 0.10–0.30 of the depth from the
    // front-facing edge. Kirby's Dream Land EU side: title 0.03–0.35. Shares of h (height) and d (depth).
    title: { top: 0.045, len: 0.33, h: 0.7 },
    mark: { bottom: 0.015, len: 0.165, x: 0.1, h: 0.21 },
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
