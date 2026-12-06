// Raiden DX, “Original, in English” (research/raiden-dx.md; Jake's pick, 6 December 2026): Nihon System's 1997 Japanese
// release (SLPS 00728) as if it had come out in Europe that year, with only the words changed.
// Writes games/raiden-dx/art/original/:
// front.png       the first pass's clean front (art/front.png, 1380 × 1162) with the katakana reading ディー・エックス and its
//                 red bar lifted and set again as RAIDEN DX: the same yellow italic capitals, black edge, on the same red
//                 bar. Nothing else is added to the painting (DECISIONS.md, “keep added text off the painting”).
// back-panel.png  the back, 103 × 128 mm at 600 dpi (3 mm bleed top and bottom): the Japanese back kept where it stood
//                 (the pale RAIDEN DX letters, the sky, both captures, the course select screen, the cockpit), its
//                 Japanese lines lifted and set again in English in the same places and colours. The scan is a little
//                 squarer than the PAL panel, so a band of sky is opened under the first bullet (where the English needs
//                 the room) and rebuilt from the sky around it. The console logo, the caution box, the developer's name,
//                 the address and the feature icons go; an English caution box and SEIBU KAIHATSU take their places,
//                 clear of the PAL frame's feature boxes along the foot.
// disc-art.png    the first pass's pink disc (art/disc-art.png, 1667 px) with its katakana reading lifted and RAIDEN DX
//                 set in its place in the disc's own two inks (pale fill, grey edge), to match the front
// seibu.png       SEIBU KAIHATSU in white capitals with a dark edge, for the front, the disc and the spine (the Japanese
//                 セイブ開発 is the first pass's art/seibu.png)
// Scan coordinates are pixels of the 638 px LaunchBox back (art/launchbox/back.jpg) and of art/front.png.
// Translations: Claude, 6 December 2026, from the back scan (ASSUMED; sources.md).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
import { A } from './run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { LF8: font('libre-franklin-latin-800-normal'), LF7: font('libre-franklin-latin-700-normal'), LF6: font('libre-franklin-latin-600-normal') };

export const FILES = { F: 'front.png', B: 'launchbox/back.jpg', D: 'disc-art.png' };
export const BACK = {
  red: 'RAIDEN', head: 'keeps on evolving!',
  b1: ['Three courses, each with its own stages and play:', 'Training, Novice and Expert. Choose any you like.'],
  b2: ['Every course, Training, Novice or Expert, ends with a rating of your skill.'],
  b3: ['Secrets and bonus features are scattered through', 'all three courses, to keep you flying long', 'after you have cleared every level.'],
  caution: 'Read this instruction manual and your PlayStation instruction manual before use. Young children should have an adult read them first.',
  dev: 'SEIBU KAIHATSU', pub: 'Published in Japan by Nihon System',
};

export async function build() {
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f}: run npm run prep:raiden-dx first, or see art/README.md.`);
  return runIn(A, FILES, async (I, H) => {
    const R = {};
    for (const [k, w] of [['LF8', '800'], ['LF7', '700'], ['LF6', '600']]) { const ff = new FontFace('R_' + k, `url(${FONTS[k]})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const ctx = c => c.getContext('2d', { willReadFrequently: true });

    // ---- front: lift the katakana and its bar (x 270–1060, y 948–1062), set RAIDEN DX ----
    { const F = I.F, W = F.width, Ht = F.height, c = H.canvas(W, Ht), x = ctx(c); x.drawImage(F, 0, 0);
      const x0 = 276, y0 = 944, x1 = 1066, y1 = 1066, w = x1 - x0, h = y1 - y0, id = x.getImageData(x0, y0, w, h), d = id.data, m = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = y * w + X, r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], Y = y + y0, XX = X + x0;
        const yellow = r > 150 && g > 150 && b < 120, red = r > 150 && g < 90 && b < 90, dark = Math.max(r, g, b) < 60;
        // the kanji's red strokes come down to about y 948 between x 330 and 900: keep red above y 958 there
        if (red && Y < 958) continue;
        if (yellow || (red && Y > 995) || (dark && Y > 1040 && Y < 1062 && XX > 282 && XX < 1046)) m[i] = 1; }
      // the black edge hugs the letters and the bar: growing the mask takes it without touching the mech round them
      H.fill(d, w, h, H.dil(m, w, h, 7), { grain: 10, soft: 3 }); x.putImageData(id, x0, y0);
      // the red bar: a long parallelogram, slanting like the original (x 280–1048, y 1002–1054)
      x.fillStyle = '#e3241e'; x.beginPath(); x.moveTo(300, 1002); x.lineTo(1050, 1002); x.lineTo(1036, 1054); x.lineTo(282, 1054); x.closePath(); x.fill();
      x.strokeStyle = '#140c08'; x.lineWidth = 5; x.stroke();
      // RAIDEN DX in yellow italic capitals with a heavy black edge, its baseline on the bar as the katakana's was
      const T = 'RAIDEN DX'; let fz = 92; x.font = `800 ${fz}px R_LF8`; x.letterSpacing = '6px'; while (x.measureText(T).width > 700) { fz -= 1; x.font = `800 ${fz}px R_LF8`; }
      x.save(); x.translate(660, 1036); x.transform(1, 0, -.24, 1, 0, 0); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
      x.lineWidth = 18; x.strokeStyle = '#120a06'; x.strokeText(T, 0, 0); x.fillStyle = '#f4e81c'; x.fillText(T, 0, 0);
      x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.55)'; x.strokeText(T, -1.5, -2); x.restore();
      R['original/front.png'] = c.toDataURL('image/png'); }

    // ---- back panel ----
    { const SW = 505, SH = 544, GAP = 68, TOP = 15, CH = TOP + SH + GAP, at = sy => sy < 180 ? sy + TOP : sy + TOP + GAP; // composite rows
      const s = H.canvas(SW, CH), sx = ctx(s);
      sx.drawImage(I.B, 0, 4, SW, 1, 0, 0, SW, TOP); sx.fillStyle = '#6a6488'; sx.fillRect(0, TOP + 180, SW, GAP); /* the band starts opaque: fill() rebuilds colour, not alpha */ sx.drawImage(I.B, 0, 0, SW, 180, 0, TOP, SW, 180); sx.drawImage(I.B, 0, 180, SW, SH - 180, 0, TOP + 180 + GAP, SW, SH - 180);
      const id = sx.getImageData(0, 0, SW, CH), d = id.data, m = new Uint8Array(SW * CH);
      const box = (a, b, c2, e, test) => { for (let y = at(b); y < at(e); y++) for (let X = a; X < c2; X++) { const i = y * SW + X; if (!test || test(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1; } };
      for (let y = TOP + 180; y < TOP + 180 + GAP; y++) for (let X = 0; X < SW; X++) m[y * SW + X] = 1; // the opened band of sky
      box(6, 8, 94, 94); // console logo
      // headline and bullet 1 sit over the pale letters, so only their own ink is lifted (white, the kanji's red, and the
      // black edge round them, taken by growing the mask), and the letters are rebuilt through the strokes
      const ink = new Uint8Array(SW * CH), inkBox = (a, b, c2, e, test) => { for (let y = at(b); y < at(e); y++) for (let X = a; X < c2; X++) { const i = y * SW + X; if (test(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) ink[i] = 1; } };
      inkBox(100, 36, 505, 95, (r, g, b) => Math.min(r, g, b) > 165 || (r > 140 && g < 110 && b < 110)); // headline (its white rule at y 96–99 stays)
      inkBox(8, 120, 505, 164, (r, g, b) => Math.min(r, g, b) > 160); // bullet 1
      { const g2 = H.dil(ink, SW, CH, 2); for (let i = 0; i < SW * CH; i++) if (g2[i]) m[i] = 1; }
      box(8, 164, 448, 180); box(8, 180, 448, 204); box(8, 204, 298, 249); // bullets 2 and 3, on the sky, clear of the course panel
      box(4, 396, 252, 544); // caution box and feature icons
      box(286, 462, 505, 544); // developer's name and address
      H.fill(d, SW, CH, H.dil(m, SW, CH, 1), { grain: 5, soft: 2 }); sx.putImageData(id, 0, 0);
      // under the console logo: black, with the top of the pale R rebuilt (below the logo its stem is x 22–45 and its leg
      // x 55–102, the gap between them x 45–55), a counter in its bowl, so the letters read whole
      { const pd = sx.getImageData(24, at(104), 18, 50).data, av = [0, 1, 2].map(k => { let t = 0; for (let i = k; i < pd.length; i += 4) t += pd[i]; return Math.round(t / (pd.length / 4)); }), pur = `rgb(${av})`; sx.fillStyle = '#07060b'; sx.fillRect(4, at(6), 92, at(96) - at(6));
        sx.fillStyle = pur; sx.fillRect(22, at(12), 80, at(96) - at(12)); sx.fillStyle = '#07060b'; sx.fillRect(45, at(40), 28, 36); sx.fillRect(45, at(86), 10, at(96) - at(86));
        const g = sx.getImageData(4, at(6), 92, at(96) - at(6)); let q = 11; for (let i = 0; i < g.data.length; i += 4) { q = (q * 16807) % 2147483647; const n = (q / 2147483647 - .5) * 14; for (let k = 0; k < 3; k++) g.data[i + k] += n; } sx.putImageData(g, 4, at(6)); }
      const K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = ctx(c), PX = 103 / SW; // mm per composite px
      const M = v => v * K6, Y = v => v * K6; // panel mm (y from the top of the bleed)
      x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, SW, CH, 0, 0, W, Ht);
      const fit = (t, f, max, w) => { let z = max; for (;;) { x.font = `${f.replace('Z', M(z) + 'px')}`; if (x.measureText(t).width <= M(w) || z < .8) return z; z *= .98; } };
      const line = (t, f, z, X, y, o = {}) => { x.save(); x.font = f.replace('Z', M(z) + 'px'); x.textBaseline = 'alphabetic'; x.textAlign = o.a || 'left'; x.lineJoin = 'round';
        if (o.ol) { x.lineWidth = M(o.ol[1]); x.strokeStyle = o.ol[0]; x.strokeText(t, M(X), Y(y)); } x.fillStyle = o.c || '#fff'; x.fillText(t, M(X), Y(y)); x.restore(); };
      const LF8 = '800 Z R_LF8', LF7 = '700 Z R_LF7', LF6 = '600 Z R_LF6';
      // headline: RAIDEN in the kanji's red with a black edge, then the line in white, on the white rule (y 96 → mm)
      { const base = at(92) * PX, x0 = 21.6, x1 = 101.5; let z = 8; for (;;) { x.font = `800 ${M(z)}px R_LF8`; const w = x.measureText(BACK.red + ' ').width + x.measureText(BACK.head).width; if (w <= M(x1 - x0) || z < 3) break; z *= .98; }
        x.font = `800 ${M(z)}px R_LF8`; const wr = x.measureText(BACK.red + ' ').width / K6;
        line(BACK.red, LF8, z, x0, base, { c: '#e3241e', ol: ['#14100c', .9] }); line(BACK.head, LF8, z, x0 + wr, base, { c: '#fff', ol: ['#14100c', .7] }); }
      // bullets: white gothic with a dark edge, square markers as on the scan (filled, then open)
      const bullet = (lines, y, filled, w = 96) => { const z = Math.min(...lines.map(l => fit(l, LF7, 3.15, w - 6))), lh = z * 1.32;
        x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = M(.35); const q = z * .78, qx = M(3), qy = Y(y - q);
        if (filled) x.fillRect(qx, qy, M(q), M(q)); else { x.fillStyle = 'rgba(20,16,28,.55)'; x.fillRect(qx, qy, M(q), M(q)); x.strokeRect(qx, qy, M(q), M(q)); } x.restore();
        lines.forEach((l, i) => line(l, LF7, z, 3 + q + 1.4, y + i * lh, { ol: ['rgba(18,14,30,.92)', .55] })); return y + lines.length * lh; };
      let y = bullet(BACK.b1, at(138) * PX, true);
      y = bullet(BACK.b2, y + 3.4, false, 99);
      bullet(BACK.b3, y + 3.4, false, 60);
      // the foot of the cockpit darkens towards the PAL frame, so the lifted caution box and names leave no trace
      { const g = x.createLinearGradient(0, Y(95), 0, Y(104)); g.addColorStop(0, 'rgba(8,6,12,0)'); g.addColorStop(1, 'rgba(8,6,12,.88)'); x.fillStyle = g; x.fillRect(0, Y(95), W, Y(9)); x.fillStyle = 'rgba(8,6,12,.88)'; x.fillRect(0, Y(104), W, Ht - Y(104)); }
      // the foot: caution box and the developer, between the captures (end mm 96.5) and the feature boxes (mm 113)
      { const bx = M(2.4), by = Y(98.2), bw = M(54), bh = M(13), z = v => M(v), SANS = 'R_LF7';
        const rr = (X1, Y1, w, h, q) => { x.beginPath(); x.moveTo(X1 + q, Y1); x.arcTo(X1 + w, Y1, X1 + w, Y1 + h, q); x.arcTo(X1 + w, Y1 + h, X1, Y1 + h, q); x.arcTo(X1, Y1 + h, X1, Y1, q); x.arcTo(X1, Y1, X1 + w, Y1, q); x.closePath(); };
        rr(bx, by, bw, bh, z(1.5)); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.45); x.strokeStyle = '#14110c'; x.stroke();
        rr(bx + z(.8), by + z(.8), bw - z(1.6), z(3.9), z(.8)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = z(.22); x.stroke();
        const tx = bx + z(15), ty = by + z(1.25);
        x.beginPath(); x.moveTo(tx, ty + z(3.1)); x.lineTo(tx + z(1.8), ty); x.lineTo(tx + z(3.6), ty + z(3.1)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.3); x.stroke();
        x.fillStyle = '#14110c'; x.font = `800 ${z(2.2)}px R_LF8`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + z(1.8), ty + z(2.05));
        x.textAlign = 'left'; x.font = `800 ${z(2.8)}px R_LF8`; x.letterSpacing = z(.5) + 'px'; x.fillText('CAUTION', tx + z(5), by + z(2.85)); x.letterSpacing = '0px';
        const wrap = (t, w) => { const out = []; let ln = ''; for (const wd of t.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); return out; };
        x.font = `600 ${z(1.9)}px R_LF6`; x.textBaseline = 'top'; wrap(BACK.caution, bw - z(4)).forEach((l, i) => x.fillText(l, bx + z(2), by + z(5.7) + i * z(2.4)));
        const dz = fit(BACK.dev, LF8, 5.6, 40); line(BACK.dev, LF8, dz, 100.5, 105.4, { a: 'right', ol: ['#0c0a10', .6] });
        line(BACK.pub, LF6, 2.2, 100.5, 109.6, { a: 'right', ol: ['#0c0a10', .35] }); }
      R['original/back-panel.png'] = c.toDataURL('image/png'); }
    // ---- disc: the katakana (x 505–1200, y 1372–1468) lifted, RAIDEN DX set in its place ----
    { const D = I.D, N = D.width, k = N / 1667, c = H.canvas(N, N), x = ctx(c); x.drawImage(D, 0, 0);
      const x0 = Math.round(500 * k), y0 = Math.round(1368 * k), w = Math.round(705 * k), h = Math.round(104 * k), id = x.getImageData(x0, y0, w, h), d = id.data, m = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if ((r + g + b) / 3 < 170) m[i] = 1; }
      H.fill(d, w, h, H.dil(m, w, h, Math.round(3 * k)), { grain: 6, soft: 2 }); x.putImageData(id, x0, y0);
      const T = 'RAIDEN DX'; let fz = 96 * k; x.font = `800 ${fz}px R_LF8`; x.letterSpacing = 5 * k + 'px'; while (x.measureText(T).width > 640 * k) { fz -= 1; x.font = `800 ${fz}px R_LF8`; }
      x.save(); x.translate(852 * k, 1456 * k); x.transform(1, 0, -.24, 1, 0, 0); x.textAlign = 'center'; x.lineJoin = 'round';
      x.lineWidth = 7 * k; x.strokeStyle = '#5a4446'; x.strokeText(T, 0, 0); x.fillStyle = '#fbe0dc'; x.fillText(T, 0, 0); x.restore();
      R['original/disc-art.png'] = c.toDataURL('image/png'); }

    // ---- SEIBU KAIHATSU, white with a dark edge ----
    { const T = 'SEIBU KAIHATSU', c = H.canvas(1400, 200), x = ctx(c); x.font = '800 120px R_LF8'; x.letterSpacing = '4px'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      x.lineWidth = 16; x.strokeStyle = '#120c0a'; x.strokeText(T, 20, 100); x.fillStyle = '#fff'; x.fillText(T, 20, 100); R['original/seibu.png'] = H.trim(c).toDataURL('image/png'); }
    return R;
  }, { FONTS, BACK });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) console.log((await build()).join(', '));
