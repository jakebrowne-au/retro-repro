// The “Original, in English” editions of the three PlayStation Persona games, built as one set (research/persona.md;
// Jake's pick, 6 December 2026: “Agreed on all”): Atlus's Japanese boxes as if Atlus had released them in PAL, with only
// the words changed.
// Per game this writes games/<slug>/art/original/:
// front.png       the Japanese front in the 123 × 103.5 mm window above the PAL band: the corner PlayStation logo and
//                 ATLUS lifted (ATLUS is set again in the window's bottom right corner), the katakana ペルソナ / ペルソナ2
//                 lifted and PERSONA / PERSONA 2 set in its place in the series face (Shippori Mincho B1 ExtraBold) and in
//                 the colour of the lettering it replaces. Kept as Atlus printed them: 女神異聞録, BE YOUR TRUE MIND.,
//                 罪 and 罰 with INNOCENT SIN. and ETERNAL PUNISHMENT.
// back-panel.png  the Japanese back without its legal column (the PAL right column replaces it): 103 × 128 mm at 600 dpi,
//                 3 mm bleed top and bottom. Japanese lettering lifted and set in English where it stood, vertical lines
//                 turned on their side so they still run top to bottom; the caution box re-set in English.
// disc-art.png    the Japanese disc at 1,400 px, its printed lettering lifted and the English title set over the katakana.
// disc2-art.png   (Eternal Punishment) the Sumaru TV Special Preview Disc, for games/persona-2-eternal-punishment-disc-2.
// atlus.png       the ATLUS logo with its white outline (from the Shin Megami Tensei if… front, the same mark).
// Per-game numbers are scan pixels (GAMES below); copy positions are millimetres on the back panel.
// Translations: Claude, 6 December 2026, from the scans (ASSUMED until checked; see each game's sources.md).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { SERIF: font('shippori-mincho-b1-latin-800-normal'), SERIF6: font('shippori-mincho-b1-latin-600-normal'), COND: font('barlow-condensed-latin-600-normal'), COND8: font('barlow-condensed-latin-800-normal') };
const ATLUS = process.env.HOME + '/Documents/claude/retro-repro/games/shin-megami-tensei-if/art/original/atlus.png';

const CAUTION = 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.';
export const GAMES = {
  persona: {
    serial: 'SLPS-00500', title: 'PERSONA', lean: 0,
    files: { F: 'launchbox/box-front-japan-2.png', REF: 'psxdc/hires-F-ALL.jpg', B: 'psxdc/hires-B-ALL.jpg', D: 'launchbox/disc-japan.png' },
    front: { y0: 230, lifts: [['all', 1670, 0, 2000, 310], ['all', 1430, 1825, 2000, 2023]], title: { rect: [165, 1575, 1585, 1800], ink: 'dark', cx: 905, by: 1752, w: 1140, cols: ['#c41436', '#3a0714'] }, tone: .6 },
    back: { x0: 150, x1: 1455, light: true,
      lifts: [['all', 150, 0, 402, 268], ['red', 478, 275, 572, 1015], ['dim', 1236, 26, 1460, 726], ['all', 150, 1092, 778, 1440], ['dark', 1058, 1338, 1472, 1440]],
      copy: [
        { t: '★ Fully polygonal maps: a world that feels real!\n★ Battles and events in vivid quarter-view!', x: 26.9, y: 26.4, w: 57, h: 5.4, s: 2.3, lh: 2.7, rot: 90, f: 'COND8', col: '#e0141b' },
        { t: 'The newest chapter of Megami Tensei, with all of the series’ spirit and new ground to break. Its theme is school, which everyone lives through or once did, so players of every age can enjoy it. Walk fully polygonal maps. Enemies you meet need not be fought: make contact and talk to them, and strike a good bargain to win a spell card. Take your cards to the Velvet Room to wear a demon as your Persona, or fuse them into stronger ones. Magic bursts across quarter-view battles. Persona is a true RPG for every PlayStation player.', x: 86.2, y: 6.4, w: 55, h: 16.6, s: 2.2, lh: 2.78, rot: 90, f: 'COND', col: '#141414' },
      ],
      caution: [1.2, 91.2, 47.4], atlusAt: null },
    disc: { lifts: [['all', 92, 598, 332, 872], ['dark', 328, 588, 605, 975], ['all', 86, 872, 332, 940], ['dark', 328, 912, 495, 1010]], title: { rect: [138, 1108, 1335, 1302], ink: 'dim', cx: 738, by: 1272, w: 960, cols: ['#4c4c4c', '#101010'] }, footY: 110 },
  },
  'persona-2-innocent-sin': {
    serial: 'SLPS-02100', title: 'PERSONA 2', lean: -.14,
    files: { F: 'launchbox/box-front-japan.jpg', B: 'psxdc/hires-B-ALL.jpg', D: 'psxdc/hires-D-ALL.jpg' },
    front: { y0: 95, lifts: [['all', 525, 0, 640, 125], ['all', 498, 598, 640, 651], ['all', 0, 626, 125, 651]], title: { rect: [80, 368, 615, 492], ink: 'red', cx: 336, by: 470, w: 480, cols: ['#e8303a', '#a00c1c'], glow: 'rgba(255,255,255,.95)' } },
    back: { x0: 115, x1: 1045,
      lifts: [['all', 118, 36, 288, 178], ['glyph', 275, 95, 830, 200], ['white', 190, 365, 282, 858], ['glyph', 270, 522, 805, 776], ['all', 115, 795, 560, 1075], ['all', 115, 985, 705, 1075], ['all', 560, 800, 645, 1062], ['all', 600, 830, 1045, 1075]],
      copy: [
        { t: 'Control the rumours and change the course of the game.\nFusion spells cast by several Personas at once power up every battle.\nMake contact with demons using more than one character.', x: 18.3, y: 12.4, w: 79, h: 10.6, s: 2.5, lh: 3.45, f: 'SANS', wt: 700, col: '#ffffff', glow: 'rgba(40,0,0,.95)' },
        { t: 'Rumours become reality.', x: 8.4, y: 42.6, w: 46, h: 7, s: 5, rot: 90, f: 'SERIF', col: '#ffffff', glow: 'rgba(30,0,10,.9)' },
        { t: 'Sumaru City, home to 1.28 million people. At Seven Sisters High, known to everyone as Sevens, a rumour has spread: wear the school emblem, a cursed crest, and your face will be ruined. Then it comes true, and rumour after rumour becomes real… After a strange encounter, the hero and friends begin to summon another self, a Persona, and set out after the truth behind the incidents in the city. Bit by bit the link between rumour and incident comes to light. Time that stood still begins to move. It all starts at school…', x: 17.8, y: 59.6, w: 59, h: 27.6, s: 2.2, lh: 2.84, f: 'SERIF6', col: '#ffffff', glow: 'rgba(20,0,0,.95)' },
      ],
      caution: [1.2, 90, 47], atlusAt: [79, 103.2, 20] },
    disc: { lifts: [['all', 72, 392, 218, 562], ['all', 212, 392, 360, 615], ['all', 72, 560, 220, 606], ['all', 205, 595, 340, 672], ['all', 478, 866, 548, 948]], title: { rect: [288, 686, 832, 812], ink: 'dim', cx: 560, by: 790, w: 460, cols: ['#8f84ad', '#3a3254'], glow: 'rgba(255,255,255,.9)' }, footY: 108 },
  },
  'persona-2-eternal-punishment': {
    serial: 'SLPS-02825', title: 'PERSONA 2', lean: -.14,
    files: { F: 'psxdc/hires-F-ALL.jpg', B: 'psxdc/hires-B-ALL.jpg', D: 'launchbox/disc-japan.png', D2: 'launchbox/disc-japan-2.png' },
    front: { y0: 92, lifts: [['all', 800, 0, 971, 152], ['all', 0, 925, 160, 980], ['all', 610, 900, 971, 980]], title: { rect: [262, 492, 885, 618], ink: 'blue', cx: 568, by: 594, w: 560, cols: ['#9a92e8', '#3b2c8e'], glow: 'rgba(255,255,255,.95)' } },
    back: { x0: 0, x1: 811,
      lifts: [['all', 0, 0, 162, 162], ['ink', 180, 18, 446, 138], ['ink', 18, 172, 218, 322], ['ink', 213, 238, 448, 352], ['ink', 18, 438, 218, 528], ['ink', 68, 640, 448, 720], ['ink', 448, 15, 512, 428], ['ink', 513, 18, 811, 398], ['all', 0, 703, 462, 960], ['all', 458, 738, 811, 960]],
      copy: [
        { t: 'From Sin to Punishment', x: 23.4, y: 2.6, w: 33, h: 4.4, s: 3.3, f: 'SANS', wt: 800, col: '#ffe23a', glow: 'rgba(40,0,0,.9)' },
        { t: '**Persona 2: Innocent Sin** was meant to end as one complete story. But that end was also the start of a new story: **Persona 2: Eternal Punishment**.', x: 23.4, y: 8.4, w: 32.6, h: 8.6, s: 1.86, lh: 2.38, f: 'SANS', wt: 700, col: '#ffffff', glow: 'rgba(30,0,0,.95)' },
        { t: 'The game, perfected', x: 2.4, y: 22, w: 25, h: 7, s: 3, lh: 3.3, f: 'SANS', wt: 800, col: '#ffe23a', glow: 'rgba(40,0,0,.9)' },
        { t: 'New features the first game never had, on a far larger scale, open up an even wider world of Persona 2.', x: 2.4, y: 29.2, w: 24.4, h: 11.2, s: 1.86, lh: 2.38, f: 'SANS', wt: 700, col: '#ffffff', glow: 'rgba(30,0,0,.95)' },
        { t: 'New characters by demon artist **Kazuma Kaneko**', x: 27.6, y: 30.4, w: 29, h: 6.4, s: 2.6, lh: 3, f: 'SANS', wt: 800, col: '#ffe23a', glow: 'rgba(40,0,0,.9)' },
        { t: 'Distinctive characters, and Personas drawn from his own reading of myth, each with a colour all its own, play out the story.', x: 27.6, y: 37.4, w: 29, h: 7.6, s: 1.86, lh: 2.38, f: 'SANS', wt: 700, col: '#ffffff', glow: 'rgba(30,0,0,.95)' },
        { t: 'A new story', x: 2.4, y: 56.2, w: 25, h: 3.6, s: 3, f: 'SANS', wt: 800, col: '#ffe23a', glow: 'rgba(40,0,0,.9)' },
        { t: '**Maya Amano**, heroine of Innocent Sin, leads a new story, and mysteries the first game never told come to light.', x: 2.4, y: 60.4, w: 24.6, h: 6.8, s: 1.86, lh: 2.38, f: 'SANS', wt: 700, col: '#ffffff', glow: 'rgba(30,0,0,.95)' },
        { t: 'An RPG at life size', x: 24, y: 82.4, w: 32.6, h: 3.6, s: 3, f: 'SANS', wt: 800, col: '#ffe23a', glow: 'rgba(40,0,0,.9)', a: 'right' },
        { t: 'The Persona games draw on life as we live it, modern society and school, so players can see themselves in them.', x: 10.4, y: 85.8, w: 46.2, h: 4.6, s: 1.86, lh: 2.38, f: 'SANS', wt: 700, col: '#ffffff', glow: 'rgba(30,0,0,.95)' },
        { t: 'The truth lies\nbehind memory.', x: 57, y: 2.4, w: 52, h: 8, s: 4.2, lh: 4.4, rot: 90, f: 'SERIF', col: '#ffffff', glow: 'rgba(30,0,0,.9)' },
        { t: '**Maya Amano** works in the editorial office of a city magazine. Her full, busy days fall apart the day she meets a boy. Attacked by **JOKER**, the grotesque killer who has shaken the city, she is dragged into the case whether she likes it or not. The wheels of fate grind into motion, and her story begins.\n**“Remember the other side”**… JOKER leaves those riddling words; a boy says **“Forget everything”** and walks away. Will her other self, her **Persona**, tell her what is true? Is what you feel **déjà vu**, or the truth…?', x: 65.4, y: 2.4, w: 37.2, h: 48.4, s: 2.3, lh: 3.02, f: 'SERIF6', col: '#ffffff', glow: 'rgba(20,0,0,.95)' },
      ],
      caution: [1.2, 90.6, 45.2], atlusAt: [74, 98.4, 26] },
    disc: { lifts: [['all', 48, 405, 208, 572], ['all', 200, 352, 388, 738], ['all', 42, 565, 205, 602], ['all', 128, 636, 262, 794]], title: { rect: [258, 622, 925, 776], ink: 'nocream', cx: 598, by: 738, w: 560, cols: ['#3a3a3a', '#050505'] }, footY: 109, discNo: 'DISC 1' },
    disc2: { lifts: [['all', 52, 226, 150, 346], ['all', 150, 206, 264, 430]], discNo: 'DISC 2' },
  },
};

export async function build(slug) {
  const G = GAMES[slug], A = `games/${slug}/art/`;
  fs.mkdirSync(A + 'original', { recursive: true }); fs.copyFileSync(ATLUS, A + 'original/atlus.png');
  await runIn(A, { ...G.files, AT: 'original/atlus.png' }, async (I, H) => {
    const R = {}, SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif';
    for (const [k, w] of [['SERIF', '800'], ['SERIF6', '600'], ['COND', '600'], ['COND8', '800']]) { const ff = new FontFace('P_' + k, `url(${FONTS[k]})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const FAM = k => k === 'SANS' ? SANS : `P_${k}`, WT = k => ({ SERIF: 800, SERIF6: 600, COND: 600, COND8: 800 })[k] || 700;
    const lum = (r, g, b) => .3 * r + .59 * g + .11 * b;
    const TESTS = {
      all: () => true, white: (r, g, b) => Math.min(r, g, b) > 150, light: (r, g, b) => Math.min(r, g, b) > 140,
      dark: (r, g, b) => lum(r, g, b) < 150 && r >= b - 18, red: (r, g, b) => r > 100 && r > g * 1.4 && r > b * 1.3,
      blue: (r, g, b) => b > r + 8 && b > g + 18, black: (r, g, b) => lum(r, g, b) < 95 && r < g * 1.7 + 12,
      dim: (r, g, b) => lum(r, g, b) < 192, nocream: (r, g, b) => !(r > 175 && g > 150 && b > 110),
      ink: (r, g, b) => Math.min(r, g, b) > 165 || (r > 175 && g > 150 && b < 130),
    };
    // a mask from the rects, with “glyph” = light pixels that have dark ink within 3 px (lettering with a shadow, not a white coat)
    const mask = (d, W, Ht, rects) => { let m = new Uint8Array(W * Ht);
      for (const [tn, x0, y0, x1, y1] of rects) { const t = TESTS[tn];
        for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) { const i = y * W + X, r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
          if (tn === 'glyph') { if (Math.min(r, g, b) < 175) continue; let near = false; for (let dy = -3; dy <= 3 && !near; dy++) for (let dx = -3; dx <= 3; dx++) { const j = (y + dy) * W + X + dx; if (j >= 0 && j < W * Ht && Math.max(d[j * 4], d[j * 4 + 1], d[j * 4 + 2]) < 110) { near = true; break; } } if (near) m[i] = 1; }
          else if (t(r, g, b)) m[i] = 1; } }
      return m; };
    const lift = (x, W, Ht, rects, { grow = 2, grain = 5, soft = 3 } = {}) => { const id = x.getImageData(0, 0, W, Ht), d = id.data; let m = mask(d, W, Ht, rects.filter(r => r[0] !== 'all'));
      if (grow) m = H.dil(m, W, Ht, grow); for (const [tn, x0, y0, x1, y1] of rects) if (tn === 'all') for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) m[y * W + X] = 1;
      H.fill(d, W, Ht, m, { grain, soft }); x.putImageData(id, 0, 0); };
    // the lettering's own colour and box, read before it is lifted
    const sample = (x, W, Ht, rect, ink) => { const d = x.getImageData(0, 0, W, Ht).data, t = TESTS[ink], [x0, y0, x1, y1] = rect; let n = 0, s = [0, 0, 0], bb = [W, Ht, 0, 0];
      for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) { const i = (y * W + X) * 4; if (t(d[i], d[i + 1], d[i + 2])) { n++; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; bb = [Math.min(bb[0], X), Math.min(bb[1], y), Math.max(bb[2], X), Math.max(bb[3], y)]; } }
      return { col: s.map(v => Math.round(v / Math.max(1, n))), bb }; };
    const shade = (c, k) => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(',')})`;
    // the English title over the box bb (px on canvas x): same width (× grow), baseline at the box foot
    // the English title: centred on cx, baseline by, width w (canvas px), in a two-colour gradient with an optional glow
    const title = (x, cx, by, w, cols, glow) => {
      x.save(); x.font = `800 100px P_SERIF`; const fs = 100 * w / x.measureText(G.title).width;
      x.translate(cx - w / 2 - G.lean * fs * .35, by); x.transform(1, 0, G.lean, 1, 0, 0); x.font = `800 ${fs}px P_SERIF`; x.textBaseline = 'alphabetic';
      if (glow) { x.save(); x.lineJoin = 'round'; x.strokeStyle = glow; x.lineWidth = fs * .07; x.shadowColor = glow; x.shadowBlur = fs * .12; x.strokeText(G.title, 0, 0); x.restore(); }
      const g = x.createLinearGradient(0, -fs * .72, 0, 0); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
      x.fillStyle = g; x.fillText(G.title, 0, 0); x.restore(); };
    const wrap = (x, t, w) => { const out = []; for (const para of t.split('\n')) { let ln = ''; for (const wd of para.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt.replace(/\*\*/g, '')).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); } return out; };
    // a copy block: wraps, shrinks until it fits its box, ** marks yellow highlights; rot 90 turns it to read top to bottom
    const copy = (x, M, Y, b) => { let s = b.s, lh = b.lh || b.s * 1.25, ls;
      const fam = FAM(b.f), wt = b.wt || WT(b.f);
      for (;;) { x.font = `${wt} ${M(s)}px ${fam}`; ls = wrap(x, b.t, M(b.w)); if (!b.h || ls.length * lh <= b.h + .01 || s < b.s * .7) break; s *= .97; lh *= .97; }
      x.save(); if (b.rot) { x.translate(M(b.x + b.h), Y(b.y)); x.rotate(Math.PI / 2); } else x.translate(M(b.x), Y(b.y));
      x.textBaseline = 'top'; x.font = `${wt} ${M(s)}px ${fam}`;
      let hl = false; // a highlight can run on across a line break
      ls.forEach((l, i) => { const parts = l.split('**'); let cx = b.a === 'right' ? M(b.w) - x.measureText(l.replace(/\*\*/g, '')).width : 0;
        parts.forEach((p, j) => { if (j) hl = !hl; x.fillStyle = hl ? '#ffe23a' : b.col; if (b.glow) { x.shadowColor = b.glow; x.shadowBlur = M(.5); } x.fillText(p, cx, M(i * lh)); cx += x.measureText(p).width; }); });
      x.restore(); };

    const AT = I.AT;
    { // front
      let F = I.F; const SW = F.width, SH = F.height, s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(F, 0, 0);
      if (I.REF) { // the 2,000 px LaunchBox front is oversaturated: match each channel's mean and spread to psxdatacenter's
        const st = im => { const c = H.canvas(240, 240), x = c.getContext('2d'); x.drawImage(im, 0, 0, 240, 240); const d = x.getImageData(0, 0, 240, 240).data, m = [0, 0, 0], v = [0, 0, 0], n = d.length / 4;
          for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) m[k] += d[i + k] / n; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) v[k] += (d[i + k] - m[k]) ** 2 / n; return [m, v.map(Math.sqrt)]; };
        const [ma, sa] = st(F), [mb, sb] = st(I.REF), id = sx.getImageData(0, 0, SW, SH), d = id.data;
        const tn = G.front.tone ?? 1; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] += tn * ((d[i + k] - ma[k]) * (sb[k] / sa[k]) + mb[k] - d[i + k]);
        sx.putImageData(id, 0, 0); }
      const T = G.front.title;
      lift(sx, SW, SH, [[T.ink, ...T.rect]], { grow: 5, soft: 3 });
      lift(sx, SW, SH, G.front.lifts, { grow: 0, soft: 4 });
      const OW = 2000, k = OW / SW, OH = Math.round(OW * 103.5 / 123), o = H.canvas(OW, OH), x = o.getContext('2d'); x.imageSmoothingQuality = 'high';
      x.drawImage(s, 0, G.front.y0, SW, OH / k, 0, 0, OW, OH);
      title(x, T.cx * k, (T.by - G.front.y0) * k, T.w * k, T.cols, T.glow);
      { const mm = OW / 123, w = 26 * mm, h = w * AT.height / AT.width; x.drawImage(AT, OW - 3 * mm - w, OH - 3 * mm - h, w, h); }
      R['original/front.png'] = o.toDataURL('image/png');
    }

    { // back: 600 dpi, 103 × 128 mm, trim from y 3 mm; the scan's height is the 122 mm trim
      // the kept width (x0 to x1) fills the panel's 103 mm; if the scan is then short of 122 mm, its edges stretch to fill
      const B = I.B, X0 = G.back.x0, SW = G.back.x1 - X0, SP = SW / 103, K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = c.getContext('2d');
      const SH = B.height, s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(B, -X0, 0);
      lift(sx, SW, SH, G.back.lifts.map(([t, a, b, c2, d2]) => [t, a - X0, b, c2 - X0, d2]), { grow: 2, soft: 3 });
      const sc = K6 / SP, Y0 = (3 + Math.max(0, (122 - SH / SP) / 2)) * K6, M = v => v * K6, Y = v => 3 * K6 + v * K6;
      x.drawImage(s, 0, 2, SW, 1, 0, 0, SW * sc, Y0 + 2 * sc + 1);
      x.drawImage(s, 0, SH - 3, SW, 1, 0, Y0 + (SH - 3) * sc - 1, SW * sc, Ht);
      x.drawImage(s, SW - 1, 0, 1, SH, SW * sc - 1, 0, W, Ht);
      x.drawImage(s, 0, 0, SW, SH, 0, Y0, SW * sc, SH * sc);
      if (!G.back.light) { const g = x.createLinearGradient(0, Y(105), 0, Ht); g.addColorStop(0, 'rgba(6,4,6,0)'); g.addColorStop(.45, 'rgba(6,4,6,.75)'); g.addColorStop(1, 'rgba(6,4,6,.95)'); x.fillStyle = g; x.fillRect(0, Y(105), W, Ht); }
      for (const b of G.back.copy) copy(x, M, Y, b);
      if (G.back.atlusAt) { const [ax, ay, aw] = G.back.atlusAt, h = M(aw) * AT.height / AT.width; x.drawImage(AT, M(ax), Y(ay), M(aw), h); }
      { // the caution box, in English, in the original's yellow-headed frame
        const [cx0, cy0, bw0] = G.back.caution, f = bw0 / 47.6, bx = M(cx0), by = Y(cy0), bw = M(bw0), bh = M(19.6 * f), rad = M(1.6 * f), z = v => M(v * f);
        const rr = (X1, Y1, w, h, q) => { x.beginPath(); x.moveTo(X1 + q, Y1); x.arcTo(X1 + w, Y1, X1 + w, Y1 + h, q); x.arcTo(X1 + w, Y1 + h, X1, Y1 + h, q); x.arcTo(X1, Y1 + h, X1, Y1, q); x.arcTo(X1, Y1, X1 + w, Y1, q); x.closePath(); };
        rr(bx, by, bw, bh, rad); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = z(.5); x.strokeStyle = '#14110c'; x.stroke();
        rr(bx + z(.9), by + z(.9), bw - z(1.8), z(4.6), z(.9)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = z(.25); x.stroke();
        const tx = bx + z(13.5), ty = by + z(1.6); x.beginPath(); x.moveTo(tx, ty + z(3.4)); x.lineTo(tx + z(1.95), ty); x.lineTo(tx + z(3.9), ty + z(3.4)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.32); x.stroke();
        x.fillStyle = '#14110c'; x.font = `800 ${z(2.4)}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + z(1.95), ty + z(2.15));
        x.textAlign = 'left'; x.font = `800 ${z(3.1)}px ${SANS}`; x.fillText('CAUTION', tx + z(5.4), by + z(3.25));
        x.font = `600 ${z(2.25)}px ${SANS}`; x.textBaseline = 'top'; wrap(x, CAUTION, bw - z(4)).forEach((l, i) => x.fillText(l, bx + z(2), by + z(6.9) + i * z(3.05))); x.textBaseline = 'alphabetic'; }
      R['original/back-panel.png'] = c.toDataURL('image/png');
    }

    // a disc: lettering lifted at scan size, then to 1,400 px with the title set again; dn adds DISC 1 / DISC 2
    const disc = (D, cfg, out) => { const W = D.width, Ht = D.height, s = H.canvas(W, Ht), sx = s.getContext('2d'); sx.drawImage(D, 0, 0); const d = sx.getImageData(0, 0, W, Ht).data;
      const bg = i => d[i * 4 + 3] < 20 || Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 238;
      let l = 0, r2 = W - 1, t = 0, b = Ht - 1; const my = Ht >> 1, mx = W >> 1;
      while (l < W && bg(my * W + l)) l++; while (r2 > 0 && bg(my * W + r2)) r2--; while (t < Ht && bg(t * W + mx)) t++; while (b > 0 && bg(b * W + mx)) b--;
      const cx = (l + r2) / 2, cy = (t + b) / 2, R0 = (r2 - l + b - t) / 4;
      if (cfg.title) lift(sx, W, Ht, [[cfg.title.ink, ...cfg.title.rect]], { grow: 3, grain: 4, soft: 2 });
      lift(sx, W, Ht, cfg.lifts, { grow: 2, grain: 4, soft: 2 });
      const N = 1400, o = H.canvas(N, N), x = o.getContext('2d'), k = N / (2 * R0); x.imageSmoothingQuality = 'high';
      x.drawImage(s, cx - R0, cy - R0, 2 * R0, 2 * R0, 0, 0, N, N);
      if (cfg.title) { const T = cfg.title; title(x, (T.cx - cx) * k + N / 2, (T.by - cy) * k + N / 2, T.w * k, T.cols, T.glow); }
      if (cfg.discNo) { const mm = N / 120; x.fillStyle = '#fff'; x.font = `700 ${2.6 * mm}px ${SANS}`; x.textAlign = 'left'; x.fillText(cfg.discNo, 33.8 * mm, 37.4 * mm); }
      R[out] = o.toDataURL('image/png'); };
    disc(I.D, G.disc, 'original/disc-art.png');
    if (I.D2) disc(I.D2, G.disc2, 'original/disc2-art.png');
    return R;
  }, { FONTS, G: GAMES[slug], slug, CAUTION });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) for (const s of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(GAMES)) { console.log('·', s); await build(s); }
