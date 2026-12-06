// Zanac × Zanac, “Original, in English” (research/zanac-x-zanac.md; Jake's pick, 6 December 2026): Compile's 2001
// Japanese release (SLPS 03354) as if Compile had released it in PAL that winter, with only the words changed.
// Writes games/zanac-x-zanac/art/original/:
// logo.png         the title logo (LaunchBox clear logo, 1200 px) with its katakana reading cut away
// front.png        the front in the 123 × 103.5 mm window at 2,000 px: the first pass's clean art (corner logo and title
//                  lifted off the black), the logo laid back in, and the katakana line replaced by
//                  “THE 15TH ANNIVERSARY OF ZANAC · 1986–2001” in its place
// back-panel.png   the back, 103 × 128 mm at 600 dpi: the Japanese back's art kept where it stood (both logos, the FC menu,
//                  every capture), its Japanese lines lifted off the black and set again in English in the same places,
//                  sizes and colours; the caution box, address block and feature boxes replaced by an English caution box,
//                  the memory card line and COMPILE (the PAL frame draws the feature boxes under it)
// disc-art.png     the first pass's disc (blue, small print rebuilt) at 1,600 px with its katakana line lifted and the
//                  anniversary line set in the logo's lilac and navy
// zanac86.png      the 1986 ZANAC logo keyed off the back's black and redrawn with a hard edge; zanac86-blue.png in the
//                  manual's blue ink
// compile.png      COMPILE keyed off the disc and redrawn white with a hard edge (front, back, spine and disc)
// manual-1986.png  the 1986 cover for the Head to tail manual (the art above the PAL band)
// manual-2001.png  the Zanac Neo cover for the manual's back page (the front, cut from the top)
// inlay.png        the tray inlay behind the disc (138 × 122 mm assumed, 300 dpi): the 1986 game, so opening the case
//                  steps back fifteen years
// Scan coordinates are pixels of the 548 px LaunchBox back and the 1200 px clear logo.
// Translations: Claude, 6 December 2026, from the back scan (ASSUMED; sources.md).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
import { A } from './run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { MIN8: font('shippori-mincho-b1-latin-800-normal'), ORB7: font('orbitron-latin-700-normal'), ORB9: font('orbitron-latin-900-normal'), MARK: font('permanent-marker-latin-400-normal'), STM: font('share-tech-mono-latin-400-normal'), ST: font('share-tech-latin-400-normal') };

export const FILES = { F0: 'launchbox/front.jpg', L: 'launchbox/clear-logo.png', B: 'launchbox/back.jpg', D: 'disc-art.png', S16: 'psxdc/ss16.jpg', D0: 'launchbox/disc.png' };
export const ANNIV = 'THE 15TH ANNIVERSARY OF ZANAC · 1986–2001';
export const BACK = {
  head: ['Across fifteen years,', 'history crosses at last!!'],
  copy: ['Compile’s defining shooter', 'ZANAC,', 'converted in full!!', 'And reborn: high-speed', 'scrolling and a host', 'of sub-weapons!'],
  line: 'Old and new ZANAC, together on one disc!',
  brush1: ['Wipe them out with', 'the Charge Shot!'],
  brush2: 'Where games began.',
  card: 'Saving needs a memory card with 1 free block.',
  caution: 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.',
};

export async function build() {
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f}: run npm run prep:zanac-x-zanac -- first-pass, or see art/README.md.`);
  return runIn(A, FILES, async (I, H) => {
    const R = {};
    for (const [k, w] of [['MIN8', '800'], ['ORB7', '700'], ['ORB9', '900'], ['MARK', '400'], ['STM', '400'], ['ST', '400']]) { const ff = new FontFace('Z_' + k, `url(${FONTS[k]})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const ctx = c => c.getContext('2d', { willReadFrequently: true });
    const LS = (x, v) => { x.letterSpacing = v + 'px'; };

    // ---- the title logo without its katakana (the reading sits under y 436 on the clear logo) ----
    const LOGO = (() => { const L = I.L, cut = 436, c = H.canvas(L.width, cut), x = ctx(c); x.drawImage(L, 0, 0);
      const id = x.getImageData(0, 0, L.width, cut), d = id.data; for (let y = cut - 8; y < cut; y++) for (let X = 0; X < L.width; X++) d[(y * L.width + X) * 4 + 3] *= (cut - y) / 8; x.putImageData(id, 0, 0); return H.trim(c); })();
    R['original/logo.png'] = LOGO.toDataURL('image/png');

    // ---- the 1986 logo, keyed off the back's black (x 122–274, y 8–56) and redrawn with a hard edge ----
    const key86 = col => { const [x0, y0, x1, y1] = [122, 8, 274, 56], w = x1 - x0, h = y1 - y0, up = 10, s = H.canvas(w, h), sx = ctx(s); sx.drawImage(I.B, -x0, -y0);
      const id = sx.getImageData(0, 0, w, h), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], a = Math.max(0, Math.min(1, (b - 70) / 90)) * (b > r + 20 ? 1 : 0); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255; }
      sx.putImageData(id, 0, 0);
      const o = H.canvas(w * up, h * up), ox = ctx(o); ox.imageSmoothingQuality = 'high'; ox.filter = `blur(${up * .45}px)`; ox.drawImage(s, 0, 0, w * up, h * up); ox.filter = 'none';
      const od = ox.getImageData(0, 0, w * up, h * up), q = od.data;
      for (let i = 0; i < q.length; i += 4) { const a = q[i + 3] / 255, t = Math.max(0, Math.min(1, (a - .4) / .14)); q[i] = col[0]; q[i + 1] = col[1]; q[i + 2] = col[2]; q[i + 3] = Math.round(t * t * (3 - 2 * t) * 255); }
      ox.putImageData(od, 0, 0); return H.trim(o); };
    const Z86 = key86([104, 186, 240]), Z86B = key86([31, 63, 154]);
    R['original/zanac86.png'] = Z86.toDataURL('image/png'); R['original/zanac86-blue.png'] = Z86B.toDataURL('image/png');

    // ---- COMPILE, keyed off the disc (blue letters on a pale plate, x 313–471, y 711–732) and redrawn white ----
    const COMPILE = (() => { const [x0, y0, x1, y1] = [311, 710, 470, 732], w = x1 - x0, h = y1 - y0, up = 10, s = H.canvas(w, h), sx = ctx(s); sx.drawImage(I.D0, -x0, -y0);
      const id = sx.getImageData(0, 0, w, h), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], a = Math.max(0, Math.min(1, (b - (r + g) / 2 - 60) / 45)); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255; }
      sx.putImageData(id, 0, 0);
      const o = H.canvas(w * up, h * up), ox = ctx(o); ox.imageSmoothingQuality = 'high'; ox.filter = `blur(${up * .4}px)`; ox.drawImage(s, 0, 0, w * up, h * up); ox.filter = 'none';
      const od = ox.getImageData(0, 0, w * up, h * up), q = od.data;
      for (let i = 0; i < q.length; i += 4) { const a = q[i + 3] / 255, t = Math.max(0, Math.min(1, (a - .42) / .14)); q[i] = q[i + 1] = q[i + 2] = 255; q[i + 3] = Math.round(t * t * (3 - 2 * t) * 255); }
      ox.putImageData(od, 0, 0); return H.trim(o); })();
    R['original/compile.png'] = COMPILE.toDataURL('image/png');

    // ---- front: 2,000 px window, the clean art, the logo, the anniversary line ----
    { const OW = 2000, OH = Math.round(OW * 1010 / 1200), k = OW / 1200, o = H.canvas(OW, OH), x = ctx(o); x.imageSmoothingQuality = 'high';
      // the first pass's clean-up of the scan: the title and the corner console logo lifted off the black (they sit in
      // these boxes), the window cut from y 140, then the logo laid back in smaller and further right, clear of the badge
      { const F = I.F0, SW = 1200, c = H.canvas(SW, SW), cx0 = ctx(c); cx0.drawImage(F, 0, 0, SW, SW); const id = cx0.getImageData(0, 0, SW, SW), d = id.data;
        const lit = new Uint8Array(SW * SW), inBox = (X, y) => (X >= 150 && X < 1042 && y >= 66 && y < 250) || (X >= 168 && X < 1042 && y >= 250 && y < 446) || (X >= 1000 && X < 1192 && y >= 8 && y < 188);
        for (let y = 0; y < SW; y++) for (let X = 0; X < SW; X++) { const i = y * SW + X; if (inBox(X, y) && Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 34) lit[i] = 1; }
        const mask = H.dil(lit, SW, SW, 5); for (let i = 0; i < SW * SW; i++) if (mask[i] && !inBox(i % SW, Math.floor(i / SW))) mask[i] = 0;
        H.fill(d, SW, SW, mask, { grain: 3, soft: 3 }); cx0.putImageData(id, 0, 0);
        x.drawImage(c, 0, 140, 1200, 1010, 0, 0, OW, OH); }
      const lw = 820 * k, lx = 330 * k, ly = 18 * k, sc = lw / I.L.width;
      x.drawImage(LOGO, lx, ly, LOGO.width * sc, LOGO.height * sc);
      // the line, centred under the logo where the katakana stood
      const cx = lx + lw / 2, cy = ly + 470 * sc; let fz = 22 * k; for (;;) { x.font = `700 ${fz}px Z_ORB7`; LS(x, fz * .22); if (x.measureText(ANNIV).width <= lw * .86) break; fz *= .97; } x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineJoin = 'round'; x.lineWidth = fz * .26; x.strokeStyle = '#121a5c'; x.strokeText(ANNIV, cx, cy); x.fillStyle = '#f2f4fa'; x.fillText(ANNIV, cx, cy);
      R['original/front.png'] = o.toDataURL('image/png'); }

    // ---- back panel: 600 dpi, 103 × 128 mm; trim from y 3 mm; the scan's x 0–430 fills the 103 mm ----
    { const K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = ctx(c), SP = 430 / 103;
      const M = v => v * K6, Y = v => 3 * K6 + v * K6, S = v => v / SP; // S: scan px to mm
      const B = I.B, s = H.canvas(430, 380), sx = ctx(s); sx.drawImage(B, 0, 0);
      const id = sx.getImageData(0, 0, 430, 380), d = id.data, m = new Uint8Array(430 * 380), box = (a, b, c2, e, test) => { for (let y = b; y < e; y++) for (let X = a; X < c2; X++) { const i = y * 430 + X; if (!test || test(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1; } };
      box(0, 0, 86, 86); // corner console logo and ®
      box(118, 55, 286, 187); // the white copy
      box(282, 2, 430, 53); // the red headline
      box(4, 266, 196, 290); // 新旧二作の…
      box(318, 290, 430, 372); // the red brush lines, clear of the captures
      box(294, 290, 318, 336, (r, g, b) => r > g + 50 || Math.min(r, g, b) > 170); // where the brush crosses the third capture
      box(270, 44, 284, 56); // the ™ of the 1986 logo stays: it is under the copy box's corner only
      const md = H.dil(m, 430, 380, 1), cross = new Uint8Array(430 * 380);
      for (let y = 288; y < 338; y++) for (let X = 292; X < 320; X++) if (md[y * 430 + X]) cross[y * 430 + X] = 1;
      H.fill(d, 430, 380, cross, { grain: 3, soft: 1 });
      for (let i = 0; i < md.length; i++) if (md[i] && !cross[i]) { d[i * 4] = 4; d[i * 4 + 1] = 4; d[i * 4 + 2] = 7; }
      sx.putImageData(id, 0, 0);
      x.fillStyle = '#000'; x.fillRect(0, 0, W, Ht); x.imageSmoothingQuality = 'high';
      x.drawImage(s, 0, 0, 430, 375, 0, Y(0), W, 375 * K6 / SP);
      const fit = (lines, fam, wt, mx, my, mw, mh, max, lh = 1.18) => { let z = max; for (;;) { x.font = `${wt} ${M(z)}px ${fam}`; const w = Math.max(...lines.map(l => x.measureText(l).width)); if ((w <= M(mw) && lines.length * z * lh <= mh) || z < .8) break; z *= .97; } return z; };
      const set = (lines, fam, wt, mx, my, mw, mh, max, o = {}) => { const lh = o.lh || 1.18, z = fit(lines, fam, wt, mx, my, mw, mh, max, lh); x.save(); x.font = `${wt} ${M(z)}px ${fam}`; x.textBaseline = 'top'; x.textAlign = o.a || 'left'; x.lineJoin = 'round';
        lines.forEach((l, i) => { const tx = o.a === 'center' ? M(mx + mw / 2) : o.a === 'right' ? M(mx + mw) : M(mx), ty = Y(my) + i * M(z * lh); if (o.ol) { x.lineWidth = M(o.ol[1]); x.strokeStyle = o.ol[0]; x.strokeText(l, tx, ty); } x.fillStyle = o.c || '#fff'; x.fillText(l, tx, ty); }); x.restore(); return z; };
      const MIN = 'Z_MIN8', RED = '#e8231c';
      // the red headline, top right
      set(BACK.head, MIN, 800, S(288), S(9), S(140), S(40), 4.2, { c: RED, ol: ['#fff', .28], lh: 1.2 });
      // the white copy: two blocks of three, the second line large as 「ZANAC」 is on the scan
      { let y = S(60); const rows = [[BACK.copy[0], 2.5], [BACK.copy[1], 5.2], [BACK.copy[2], 4.4], [BACK.copy[3], 3.1], [BACK.copy[4], 3.1], [BACK.copy[5], 3.1]];
        rows.forEach(([t, z], i) => { const zz = set([t], MIN, 800, S(124), y, S(160), z * 1.2, z, { a: i === 2 ? 'right' : 'left' }); y += zz * 1.24 + (i === 2 ? 1.6 : 0); }); }
      set([BACK.line], MIN, 800, S(8), S(270), S(186), S(18), 3.2);
      // the brush lines, red with a white edge, tilted as on the scan
      x.save(); x.translate(M(S(300)), Y(S(292))); x.rotate(-3 * Math.PI / 180); x.translate(-M(S(300)), -Y(S(292)));
      set(BACK.brush1, 'Z_MARK', 400, S(300), S(292), S(126), S(46), 3.4, { c: RED, ol: ['#fff', .55], lh: 1.12, a: 'center' }); x.restore();
      set([BACK.brush2], 'Z_MARK', 400, S(310), S(344), S(118), S(24), 3.6, { c: RED, ol: ['#fff', .5], a: 'center' });
      // the foot: caution box, memory card line and COMPILE (the scan's address block and feature boxes go)
      { const bx = M(3), by = Y(92.6), bw = M(50), bh = M(14.6), z = v => M(v);
        const rr = (X1, Y1, w, h, q) => { x.beginPath(); x.moveTo(X1 + q, Y1); x.arcTo(X1 + w, Y1, X1 + w, Y1 + h, q); x.arcTo(X1 + w, Y1 + h, X1, Y1 + h, q); x.arcTo(X1, Y1 + h, X1, Y1, q); x.arcTo(X1, Y1, X1 + w, Y1, q); x.closePath(); };
        rr(bx, by, bw, bh, z(1.5)); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.45); x.strokeStyle = '#14110c'; x.stroke();
        rr(bx + z(.8), by + z(.8), bw - z(1.6), z(4.2), z(.8)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = z(.22); x.stroke();
        const SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif', tx = bx + z(12.5), ty = by + z(1.4);
        x.beginPath(); x.moveTo(tx, ty + z(3.2)); x.lineTo(tx + z(1.85), ty); x.lineTo(tx + z(3.7), ty + z(3.2)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.3); x.stroke();
        x.fillStyle = '#14110c'; x.font = `800 ${z(2.3)}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + z(1.85), ty + z(2.05));
        x.textAlign = 'left'; x.font = `800 ${z(2.9)}px ${SANS}`; x.fillText('CAUTION', tx + z(5.2), by + z(2.95));
        const wrap = (t, w) => { const out = []; let ln = ''; for (const wd of t.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); return out; };
        x.font = `600 ${z(1.95)}px ${SANS}`; x.textBaseline = 'top'; wrap(BACK.caution, bw - z(4)).forEach((l, i) => x.fillText(l, bx + z(2), by + z(6.1) + i * z(2.5)));
        const cw = M(40), ch = cw * COMPILE.height / COMPILE.width; x.drawImage(COMPILE, M(58), Y(94), cw, ch);
        x.font = `400 ${z(2.1)}px ${SANS}`; x.fillStyle = '#fff'; x.textBaseline = 'top'; x.fillText(BACK.card, M(58), Y(94) + ch + z(2.6)); }
      R['original/back-panel.png'] = c.toDataURL('image/png'); }

    // ---- disc: 1,600 px, katakana lifted, the anniversary line in the logo's own colours ----
    { const N = 1600, D = I.D, k = N / D.width, o = H.canvas(N, N), x = ctx(o); x.imageSmoothingQuality = 'high'; x.drawImage(D, 0, 0, N, N);
      // the katakana: y 262–300, x 195–590 on the 797 px disc; the red × crosses it, so red is kept
      const bx = Math.round(180 * k), by = Math.round(250 * k), bw = Math.round(430 * k), bh = Math.round(66 * k), id = x.getImageData(bx, by, bw, bh), d = id.data, m = new Uint8Array(bw * bh);
      for (let y = 0; y < bh; y++) for (let X = 0; X < bw; X++) { const i = y * bw + X, r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], red = r > b + 40 && r > g + 60, sy = 250 + y / k, sxx = 180 + X / k;
        if (red || sxx < 196 || sxx > 592 || sy > 303 || sy < 272) continue; m[i] = 1; }
      H.fill(d, bw, bh, H.dil(m, bw, bh, 2), { grain: 6, soft: 3 }); x.putImageData(id, bx, by);
      { let fz = 13 * k; for (;;) { x.font = `700 ${fz}px Z_ORB7`; LS(x, fz * .2); if (x.measureText(ANNIV).width <= 372 * k) break; fz *= .97; } } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      // a navy ribbon where the katakana stood, edged in the logo's lilac, carries the line (and covers the lift)
      x.fillStyle = '#1a1f6e'; x.fillRect(200 * k, 274 * k, 388 * k, 26 * k); x.fillStyle = '#c9b8d8'; x.fillRect(200 * k, 274 * k, 388 * k, 1.6 * k); x.fillRect(200 * k, 298.4 * k, 388 * k, 1.6 * k);
      x.lineWidth = 2 * k; x.strokeStyle = '#1a1f6e'; x.strokeText(ANNIV, 394 * k, 287.5 * k); x.fillStyle = '#e4dcef'; x.fillText(ANNIV, 394 * k, 287.5 * k);
      R['original/disc-art.png'] = o.toDataURL('image/png'); }

    // ---- the 1986 cover for the manual: cream, two inks, the playfield as a grid ----
    const CREAM = '#f1e9d2', BLUE = '#1f3f9a', RED86 = '#d6332b';
    const grid = (x, w, h, st, col, lw) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); for (let v = 0; v <= w; v += st) { x.moveTo(v, 0); x.lineTo(v, h); } for (let v = 0; v <= h; v += st) { x.moveTo(0, v); x.lineTo(w, v); } x.stroke(); };
    const pixelShot = (x, im, dx, dy, dw, dh) => { x.save(); x.imageSmoothingEnabled = false; x.drawImage(im, dx, dy, dw, dh); x.restore(); };
    // the art above the band: 125 × 101.5 mm (119 mm page plus bleed, band at 0.828 of the height), origin at the bleed
    { const mm = 1500 / 125, N = 1500, NH = Math.round(101.5 * mm), o = H.canvas(N, NH), x = ctx(o); x.fillStyle = CREAM; x.fillRect(0, 0, N, NH);
      x.save(); x.translate(-2 * mm, -2 * mm); grid(x, N + 4 * mm, NH + 4 * mm, 5 * mm, 'rgba(31,63,154,.13)', .12 * mm); x.restore();
      // the logo, right of the console logo box (which runs to 22.3 mm on the page, 25.3 mm here)
      const lw = 84 * mm, lh = lw * Z86B.height / Z86B.width, lx = 32 * mm, ly = 7 * mm; x.drawImage(Z86B, lx, ly, lw, lh);
      x.fillStyle = RED86; x.fillRect(lx, ly + lh + 2.6 * mm, lw, .8 * mm);
      x.textBaseline = 'top'; x.font = `700 ${4.4 * mm}px Z_ORB7`; LS(x, 1.4 * mm); x.fillStyle = BLUE; x.textAlign = 'left'; x.fillText('1986', lx, ly + lh + 5.2 * mm);
      x.textAlign = 'right'; x.fillStyle = RED86; x.font = `700 ${2.6 * mm}px Z_ORB7`; LS(x, .6 * mm); x.fillText('THE ORIGINAL', lx + lw, ly + lh + 6.2 * mm);
      // the 1986 playfield, hard pixels, in a blue frame
      const fx = 17 * mm, fy = 46 * mm, fw = 91 * mm, fh = 36 * mm; x.fillStyle = BLUE; x.fillRect(fx - 1.2 * mm, fy - 1.2 * mm, fw + 2.4 * mm, fh + 2.4 * mm);
      x.save(); x.beginPath(); x.rect(fx, fy, fw, fh); x.clip(); pixelShot(x, I.S16, fx, fy - (fw * 3 / 4 - fh) * .45, fw, fw * 3 / 4); x.restore();
      x.font = `400 ${2.4 * mm}px Z_STM`; LS(x, .5 * mm); x.fillStyle = BLUE; x.textAlign = 'center'; x.fillText('DISK VERSION · ROM VERSION · SPECIAL VERSION', 62.5 * mm, fy + fh + 3.2 * mm);
      x.fillStyle = RED86; x.fillText('TURN THE BOOK OVER FOR ZANAC NEO, 2001', 62.5 * mm, fy + fh + 7.4 * mm);
      R['original/manual-1986.png'] = o.toDataURL('image/png'); }

    // ---- the Zanac Neo cover of the manual (its back page): the front cut to the art above the band from the top, so
    // the logo is whole and only the tail of the ship is lost ----
    { const N = 1500, NH = Math.round(N * 101.5 / 125), o = H.canvas(N, NH), x = ctx(o); x.imageSmoothingQuality = 'high'; const F = new Image(); F.src = R['original/front.png']; await F.decode();
      x.drawImage(F, 0, 0, N, N * F.height / F.width); R['original/manual-2001.png'] = o.toDataURL('image/png'); }

    // ---- tray inlay, 138 × 122 mm at 300 dpi: the 1986 game under the disc ----
    { const mm = 300 / 25.4, W = Math.round(144 * mm), Ht = Math.round(128 * mm), o = H.canvas(W, Ht), x = ctx(o); // 3 mm bleed each side
      x.fillStyle = '#0d1a4a'; x.fillRect(0, 0, W, Ht); grid(x, W, Ht, 5 * mm, 'rgba(104,186,240,.12)', .15 * mm);
      x.save(); x.globalAlpha = .9; const sw = 144 * mm, sh = sw * 3 / 4; pixelShot(x, I.S16, 0, (Ht - sh) / 2, sw, sh); x.restore();
      x.fillStyle = 'rgba(13,26,74,.55)'; x.fillRect(0, 0, W, Ht);
      const lw = 96 * mm, lh = lw * Z86.height / Z86.width; x.drawImage(Z86, (W - lw) / 2, 16 * mm, lw, lh);
      x.font = `700 ${5 * mm}px Z_ORB7`; LS(x, 2 * mm); x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = '#f2f4fa'; x.fillText('1986', W / 2, 16 * mm + lh + 5 * mm);
      x.font = `400 ${2.6 * mm}px Z_STM`; LS(x, .6 * mm); x.fillStyle = '#9fd0f0'; x.fillText('MSX · FAMILY COMPUTER DISK SYSTEM · CARTRIDGE', W / 2, 16 * mm + lh + 12 * mm);
      x.fillText('FIFTEEN YEARS LATER, ON PLAYSTATION', W / 2, Ht - 14 * mm);
      R['original/inlay.png'] = o.toDataURL('image/png'); }
    return R;
  }, { FONTS, ANNIV, BACK });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) console.log((await build()).join(', '));
