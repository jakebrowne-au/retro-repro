// Baroque, “Original, in English” (research/baroque.md; Jake's pick, 6 December 2026): Sting's 1999 Japanese first
// print (SLPM 86341) as if Sting had released it in PAL, with only the words changed.
// Writes games/baroque/art/original/:
// logo.png        the red BAROQUE (with ®) keyed from the disc, its kana and subtitle left behind, enlarged with a hard
//                 alpha edge so it prints sharp
// sting.png       the STING logo keyed from the disc (red); sting-blue.png in the back's blue
// front.png       the first-print front in the 123 × 103.5 mm window: Eisaku Kitō's figure kept, the wall of Japanese text
//                 behind it lifted (off the white ground by fill, off the figure by a small grey-scale closing) and set
//                 again in English, in the same grey Mincho texture, multiplied over the art as the original is; the
//                 corner PlayStation logo lifted; BAROQUE re-keyed in its place with “Distorted Delusions” under it
// back-panel.png  the back's art and copy, 103 × 128 mm at 600 dpi: the three paragraphs set in English where they stood,
//                 the white margins kept white, the caution box in English, the questionnaire line replaced by the
//                 tagline, BAROQUE across the top margin and STING at the foot
// disc-art.png    the disc's buckling white grid, redrawn as vectors on black at 1,400 px, with BAROQUE, the subtitle and
//                 STING where the original has them
// Scan coordinates are pixels of the 512 px psxdatacenter front, the 654 px back and the 785 px LaunchBox disc.
// Translations: Claude, 6 December 2026, from the scans (ASSUMED until checked against the fan patch; sources.md).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { MIN6: font('shippori-mincho-b1-latin-600-normal'), MIN8: font('shippori-mincho-b1-latin-800-normal'), GAR: font('eb-garamond-latin-400-normal'), GARI: font('eb-garamond-latin-400-italic'), GAR6: font('eb-garamond-latin-600-normal') };

export const FILES = { F: 'psxdc/F-ALL.jpg', B: 'psxdc/B-ALL.jpg', D: 'launchbox/disc-japan.png' };

// The front's text wall, in English. The Japanese is a run of overheard lines from the tower and the town (the heat
// wave, the Koriel, the disguised angels, Sisyphus); this keeps its fragments, broken mid-sentence as the original is.
// ASSUMED: translated from what can be read at 512 px; to be matched to the fan patch's wording when the scan comes.
export const WALL = [
  '…what are they studying up there? Nobody knows. Research, they call it, but',
  'it isn’t. The great heat wave too, and the Koriel, all of it came from',
  'there, I think. The upper angels have been altered, improved, they say,',
  'and God is the Koriel’s rebellion, or its failure. Nobody will say which.',
  'So how did it all get so twisted? Why did it bend like this, and why',
  'only one with a mind vast enough could ever hope to understand it,',
  'one of the disguised angels, the ones who walk among us as friends.',
  'He is shut away at the bottom of the tower, so the rumour goes. Below it.',
  'They wouldn’t take me. No, that was the order of the upper angels, they said.',
  'But cultivation, breeding, none of it ever got through to us down here.',
  'It’s me. I died, didn’t I? I died, I died, I died. Ahh. I remember now.',
  'Someone was screaming. If there is a sin, they said, then it is this:',
  'to look at the world from one place only. Yes. That’s it. I think so.',
  'Even Sisyphus, rolling his stone up again, must have felt the same.',
];
export const BACK = [
  'A 3D world that changes every time you play. Items whose use and timing matter. Facing the misshapen, the mystery of the Nerve Tower, talking with the distorted. A moment’s judgement and courage change everything, and move it on!',
  'Even the hero’s life and death are keys to the story. It moves on each time, and as you piece together fragments of an incomprehensible truth, the whole picture comes into view.',
  'Overwhelming depth and a meticulously built world. A shocking truth awaits the player thrown into fate’s miniature garden!',
];
export const TAGLINE = 'How can our sins be healed?';
const CAUTION = 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.';

export async function build() {
  const A = 'games/baroque/art/';
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f}: run npm run fetch -- ps1 SLPM-86341, then copy the library's files in (see art/README.md).`);
  return runIn(A, FILES, async (I, H) => {
    const R = {};
    for (const [k, w, st] of [['MIN6', '600'], ['MIN8', '800'], ['GAR', '400'], ['GARI', '400', 'italic'], ['GAR6', '600']]) { const ff = new FontFace('B_' + k, `url(${FONTS[k]})`, { weight: w, style: st || 'normal' }); await ff.load(); document.fonts.add(ff); }
    const lum = (r, g, b) => .3 * r + .59 * g + .11 * b;
    const ctx = c => c.getContext('2d', { willReadFrequently: true });

    // ---- keyed logos from the disc: red ink on the black, grey grid lines left out ----
    const key = (D, [x0, y0, x1, y1], up, col) => {
      const w = x1 - x0, h = y1 - y0, s = H.canvas(w, h), sx = ctx(s); sx.drawImage(D, -x0, -y0);
      const id = sx.getImageData(0, 0, w, h), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], a = Math.max(0, Math.min(1, (r - Math.max(g, b) - 30) / 70)); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255; }
      sx.putImageData(id, 0, 0);
      const o = H.canvas(w * up, h * up), ox = ctx(o); ox.imageSmoothingQuality = 'high'; ox.filter = `blur(${up * .35}px)`; ox.drawImage(s, 0, 0, w * up, h * up); ox.filter = 'none';
      const od = ox.getImageData(0, 0, w * up, h * up), q = od.data, [cr, cg, cb] = col;
      for (let i = 0; i < q.length; i += 4) { const a = q[i + 3] / 255, t = Math.max(0, Math.min(1, (a - .32) / .3)); q[i] = cr; q[i + 1] = cg; q[i + 2] = cb; q[i + 3] = Math.round(t * t * (3 - 2 * t) * 255); }
      ox.putImageData(od, 0, 0); return H.trim(o); };
    const RED = [196, 32, 44], LOGO = key(I.D, [480, 330, 768, 374], 5, RED), STING = key(I.D, [640, 470, 735, 506], 6, RED), STINGB = key(I.D, [640, 470, 735, 506], 6, [22, 92, 176]);
    R['original/logo.png'] = LOGO.toDataURL('image/png'); R['original/sting.png'] = STING.toDataURL('image/png'); R['original/sting-blue.png'] = STINGB.toDataURL('image/png');

    // ---- front ----
    { const F = I.F, SW = F.width, SH = F.height, s = H.canvas(SW, SH), sx = ctx(s); sx.drawImage(F, 0, 0);
      const id = sx.getImageData(0, 0, SW, SH), d = id.data, N = SW * SH;
      // corner logo, serial and the small BAROQUE on the head: lifted by fill
      const all = new Uint8Array(N); for (const [x0, y0, x1, y1] of [[416, 0, 512, 102], [0, 488, 90, 512], [80, 136, 187, 163]]) for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) all[y * SW + X] = 1;
      // white ground: a pixel with near-white within 4 px; the grey text on it is lifted by fill
      const mn = new Uint8Array(N); for (let i = 0; i < N; i++) mn[i] = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      const near = new Uint8Array(N), R4 = 4;
      for (let y = 0; y < SH; y++) for (let X = 0; X < SW; X++) { let hit = 0; for (let dy = -R4; dy <= R4 && !hit; dy++) { const yy = y + dy; if (yy < 0 || yy >= SH) continue; for (let dx = -R4; dx <= R4; dx++) { const xx = X + dx; if (xx >= 0 && xx < SW && mn[yy * SW + xx] > 226) { hit = 1; break; } } } near[y * SW + X] = hit; }
      const m = new Uint8Array(N);
      for (let i = 0; i < N; i++) { if (all[i]) { m[i] = 1; continue; } const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], L = lum(r, g, b), ch = Math.max(r, g, b) - Math.min(r, g, b);
        if (near[i] && L > 132 && L < 236 && ch < 34) m[i] = 1; }
      H.fill(d, SW, SH, H.dil(m, SW, SH, 1), { grain: 3, soft: 1.5 });
      // on the figure the kana are printed over the art, so they darken it: find pixels much darker than the local
      // brightest (a round max of radius 4, smoothed), and fill them from the art around them
      const lm = new Float32Array(N); for (let i = 0; i < N; i++) lm[i] = lum(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      const mxl = new Float32Array(N), RR = 4;
      for (let y = 0; y < SH; y++) for (let X = 0; X < SW; X++) { let v = 0; for (let dy = -RR; dy <= RR; dy++) for (let dx = -RR; dx <= RR; dx++) { if (dx * dx + dy * dy > RR * RR + 1) continue; const yy = Math.min(SH - 1, Math.max(0, y + dy)), xx = Math.min(SW - 1, Math.max(0, X + dx)); v = Math.max(v, lm[yy * SW + xx]); } mxl[y * SW + X] = v; }
      const bgl = new Float32Array(N); for (let y = 0; y < SH; y++) for (let X = 0; X < SW; X++) { let s = 0, n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const yy = y + dy, xx = X + dx; if (yy >= 0 && yy < SH && xx >= 0 && xx < SW) { s += mxl[yy * SW + xx]; n++; } } bgl[y * SW + X] = s / n; }
      // glyph pixels: well under the local brightest and not at the figure's edge; rebuilt from the art around them
      const gm = new Uint8Array(N); for (let i = 0; i < N; i++) { if (near[i] || all[i] || mxl[i] > 190) continue; if (lm[i] / Math.max(4, bgl[i]) < .62) gm[i] = 1; }
      H.fill(d, SW, SH, H.dil(gm, SW, SH, 1), { grain: 5, soft: 1 });
      sx.putImageData(id, 0, 0);
      // into the window: rows 4–435 of the scan, its full width, at 2,000 px
      const OW = 2000, OH = Math.round(OW * 103.5 / 123), Y0 = 4, k = OW / SW, o = H.canvas(OW, OH), x = ctx(o); x.imageSmoothingQuality = 'high';
      x.drawImage(s, 0, Y0, SW, OH / k, 0, 0, OW, OH);
      // the English wall: grey Mincho, ragged right and running off the edge, multiplied over the art like the kana
      const t = H.canvas(OW, OH), tx = ctx(t); tx.fillStyle = '#fff'; tx.fillRect(0, 0, OW, OH);
      const pitch = 32 * k, size = 19 * k; tx.font = `600 ${size}px B_MIN6`; tx.fillStyle = 'rgb(146,146,152)'; tx.textBaseline = 'alphabetic';
      WALL.forEach((l, i) => tx.fillText(l, 44 * k, (91 - Y0) * k + i * pitch));
      if (!window.NOWALL) { x.save(); x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.restore(); }
      // BAROQUE where it sat on the head, “Distorted Delusions” under it in place of バロック
      const lw = 97 * k, lh = lw * LOGO.height / LOGO.width, lx = 84 * k, ly = (141 - Y0) * k; x.drawImage(LOGO, lx, ly, lw, lh);
      x.font = `italic 400 ${3.4 * k}px B_GARI`; x.fillStyle = `rgb(${RED})`; x.textAlign = 'right'; x.fillText('Distorted Delusions', lx + lw * .93, ly + lh + 4.4 * k);
      R['original/front.png'] = o.toDataURL('image/png'); }

    // ---- back: 600 dpi, 103 × 128 mm, trim from y 3 mm; the scan's x 72–490 fills the 103 mm ----
    { const B = I.B, X0 = 72, X1 = 490, SW = X1 - X0, SP = SW / 103, K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = ctx(c);
      const SH = B.height, s = H.canvas(SW, SH), sx = ctx(s); sx.drawImage(B, -X0, 0);
      // the three paragraphs are white on the art: lift light pixels in their boxes (and all of the corner logo's overlap)
      const id = sx.getImageData(0, 0, SW, SH), d = id.data, m = new Uint8Array(SW * SH);
      for (const [a, b, c2, e, every] of [[146, 47, 488, 93], [144, 260, 488, 297], [264, 355, 490, 395], [92, 36, 124, 74, 1]]) for (let y = b; y < e; y++) for (let X = a - X0; X < c2 - X0; X++) { const i = y * SW + X; if (every || Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 128) m[i] = 1; }
      H.fill(d, SW, SH, H.dil(m, SW, SH, 2), { grain: 4, soft: 2 }); sx.putImageData(id, 0, 0);
      const sc = K6 / SP, M = v => v * K6, Y = v => 3 * K6 + v * K6, AR = [105, 42, 490, 402]; // the art's box on the scan
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, Ht); x.imageSmoothingQuality = 'high';
      x.drawImage(s, AR[0] - X0, AR[1], AR[2] - AR[0], AR[3] - AR[1], (AR[0] - X0) * sc, Y(AR[1] / SP), (AR[2] - AR[0]) * sc, (AR[3] - AR[1]) * sc);
      const wrap = (t, w) => { const out = []; let ln = ''; for (const wd of t.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); return out; };
      const para = (t, mx, my, mw, mh, s0) => { let s = s0, ls; for (;;) { x.font = `600 ${M(s)}px B_GAR6`; ls = wrap(t, M(mw)); if (ls.length * s * 1.28 <= mh || s < s0 * .7) break; s *= .97; }
        x.save(); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,12,.95)'; x.shadowBlur = M(.6); x.textBaseline = 'top'; ls.forEach((l, i) => x.fillText(l, M(mx), Y(my) + i * M(s * 1.28))); x.restore(); };
      const mm = v => (v - X0) / SP;
      para(BACK[0], mm(152), 50 / SP, mm(484) - mm(152), 10.4, 2.5);
      para(BACK[1], mm(152), 263 / SP, mm(484) - mm(152), 8, 2.5);
      para(BACK[2], mm(270), 357 / SP, mm(486) - mm(270), 9, 2.4);
      // the top margin: BAROQUE and the subtitle
      { const h = 6.2, w = h * LOGO.width / LOGO.height; x.drawImage(LOGO, M(3), Y(2.2), M(w), M(h)); x.font = `italic 400 ${M(2.6)}px B_GARI`; x.fillStyle = `rgb(${RED})`; x.textBaseline = 'alphabetic'; x.fillText('Distorted Delusions', M(4.5 + w), Y(8.1)); }
      // the foot: caution box, tagline, STING
      { const bx = M(3), by = Y(96.4), bw = M(50), bh = M(15.2), z = v => M(v);
        const rr = (X1, Y1, w, h, q) => { x.beginPath(); x.moveTo(X1 + q, Y1); x.arcTo(X1 + w, Y1, X1 + w, Y1 + h, q); x.arcTo(X1 + w, Y1 + h, X1, Y1 + h, q); x.arcTo(X1, Y1 + h, X1, Y1, q); x.arcTo(X1, Y1, X1 + w, Y1, q); x.closePath(); };
        rr(bx, by, bw, bh, z(1.5)); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.45); x.strokeStyle = '#14110c'; x.stroke();
        rr(bx + z(.8), by + z(.8), bw - z(1.6), z(4.2), z(.8)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = z(.22); x.stroke();
        const SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif', tx = bx + z(12.5), ty = by + z(1.4);
        x.beginPath(); x.moveTo(tx, ty + z(3.2)); x.lineTo(tx + z(1.85), ty); x.lineTo(tx + z(3.7), ty + z(3.2)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.3); x.stroke();
        x.fillStyle = '#14110c'; x.font = `800 ${z(2.3)}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + z(1.85), ty + z(2.05));
        x.textAlign = 'left'; x.font = `800 ${z(2.9)}px ${SANS}`; x.fillText('CAUTION', tx + z(5.2), by + z(2.95));
        x.font = `600 ${z(1.95)}px ${SANS}`; x.textBaseline = 'top'; wrap(CAUTION, bw - z(4)).forEach((l, i) => x.fillText(l, bx + z(2), by + z(6.2) + i * z(2.6))); }
      x.font = `italic 400 ${M(4.1)}px B_GARI`; x.fillStyle = '#16141a'; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillText(TAGLINE, M(101), Y(106.4));
      x.fillStyle = `rgb(${RED})`; x.fillRect(M(57), Y(108.5), M(44), M(.3));
      { const w = 17, h = w * STINGB.height / STINGB.width; x.drawImage(STINGB, M(101 - w), Y(117.6 - h), M(w), M(h)); }
      R['original/back-panel.png'] = c.toDataURL('image/png'); }

    // ---- disc: the buckling grid, redrawn ----
    { const N = 1400, mm = N / 120, o = H.canvas(N, N), x = ctx(o); x.fillStyle = '#17191e'; x.fillRect(0, 0, N, N);
      // a regular grid of 6.6 mm squares, pushed about by a twist and a swell centred right of the hole (as on the disc)
      const C = [.81 * N, .54 * N], sig = .2 * N, step = 6.6 * mm;
      const warp = (px, py) => { const dx = px - C[0], dy = py - C[1], r2 = dx * dx + dy * dy, g = Math.exp(-r2 / (2 * sig * sig)), th = .9 * g, sw = 1 + .22 * g;
        const cs = Math.cos(th), sn = Math.sin(th); return [C[0] + (dx * cs - dy * sn) * sw + .05 * N * g * Math.sin(py / (.07 * N)), C[1] + (dx * sn + dy * cs) * sw]; };
      x.strokeStyle = 'rgba(206,214,228,.82)'; x.lineWidth = .2 * mm; x.lineJoin = 'round';
      const off = N / 2 % step;
      for (let v = off - step; v <= N + step; v += step) { for (const dir of [0, 1]) { x.beginPath(); for (let u = -step; u <= N + step; u += 6) { const [px, py] = warp(dir ? v : u, dir ? u : v); u === -step ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); } }
      const lw = 40.6 * mm, lh = lw * LOGO.height / LOGO.width, lx = 74 * mm, ly = 51.2 * mm; x.drawImage(LOGO, lx, ly, lw, lh);
      x.font = `italic 400 ${3.3 * mm}px B_GARI`; x.fillStyle = `rgb(${RED})`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillText('Distorted Delusions', lx + lw * .96, ly + lh + 4.2 * mm);
      { const w = 13.6 * mm, h = w * STING.height / STING.width; x.drawImage(STING, 98.6 * mm, 72.2 * mm, w, h); }
      R['original/disc-art.png'] = o.toDataURL('image/png'); }
    return R;
  }, { FONTS, WALL, BACK, TAGLINE, CAUTION, NOWALL: !!process.env.NOWALL });
}
