// Gaia Seed, “Original, in English” (research/gaia-seed.md; Jake's pick, 6 December 2026): Techno Soleil's 1996 Japanese
// release (SLPS 00624) as if it had come out in Europe that winter, with only the words changed.
// Writes games/gaia-seed/art/original/:
// front.png       the 1996 front in the 123 × 103.5 mm window (rows 140–1150 of the 1,200 px reconstruction, at 2,000 px):
//                 the corner PlayStation plate, the copyright line and the Techno Soleil mark lifted by fill; the
//                 katakana half of the logo lock-up (♣ ガイアシード ♣) lifted and set again as ♣ SIDE-SCROLLING SHOOTER ♣
//                 (the obi's second line) in the style of ♣ PROJECT SEED TRAP ♣. Nothing else is added to the painting
//                 (DECISIONS.md, “keep added text off the painting”), so the obi's first line goes to the back.
// techno.png      the Techno Soleil mark keyed white from the disc photo (its dark ground keys cleanly; on the front it
//                 sits over the planet's pale limb), for the front's publisher slot, the back and the disc
// back-panel.png  the back, 103 × 128 mm at 600 dpi (3 mm bleed top and bottom): the Japanese back's art column kept (the
//                 wave, the sleeping figure, the four captures), Chronos's red line and the three green bars set again in
//                 English where they stood; the caution box, the address and the icons lifted and the foot rebuilt by
//                 fill; an English caution box, the obi's line and Techno Soleil along the foot
// logo.png        the clear logo with both lock-ups left out (the disc, the manual's back cover)
// disc-art.png    the slate-blue disc redrawn at 1,400 px (the only disc online is a 640 px photo with glare): the same
//                 dark ground, lens flares and star glints, the logo from the 1,200 px clear logo with its lock-ups
//                 left out, and PROJECT SEED TRAP set large where the katakana was
// Scan coordinates are pixels of the 1,200 px front (art/launchbox/box-front-reconstructed-japan.png), the 515 px back
// (art/launchbox/box-back-japan.png) and the 1,200 px clear logo (art/launchbox/clear-logo-japan.png).
// Translations: Claude, 6 December 2026, from the scans (ASSUMED; sources.md).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { RC7: font('roboto-condensed-latin-700-normal'), RC5: font('roboto-condensed-latin-500-normal'), MIN8: font('shippori-mincho-b1-latin-800-normal'), LF8: font('libre-franklin-latin-800-normal'), LF6: font('libre-franklin-latin-600-normal') };

export const FILES = { D: 'launchbox/disc-japan.png', F: 'launchbox/box-front-reconstructed-japan.png', B: 'launchbox/box-back-japan.png', L: 'launchbox/clear-logo-japan.png' };
export const COPY = {
  lockup: 'SIDE-SCROLLING SHOOTER',
  quote: '“Destroying Uranos is my mission…”',
  bars: ['A self-repairing shield, for a whole new way to play', 'An original side-scrolling shooter', 'Seven stages, every one different'],
  obi: 'Destroy Uranos, the prototype Gaia Seed.',
  caution: 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.',
  sub: 'PROJECT SEED TRAP',
};

export async function build() {
  const A = 'games/gaia-seed/art/';
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f}: run npm run fetch -- ps1 SLPS-00624, then copy the library's files in (see art/README.md).`);
  return runIn(A, FILES, async (I, H) => {
    const R = {};
    for (const [k, w] of [['RC7', '700'], ['RC5', '500'], ['MIN8', '800'], ['LF8', '800'], ['LF6', '600']]) { const ff = new FontFace('G_' + k, `url(${FONTS[k]})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const ctx = c => c.getContext('2d', { willReadFrequently: true });
    const rect = (m, W, [x0, y0, x1, y1], test) => { for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) if (!test || test(y * W + X)) m[y * W + X] = 1; };

    // ---- the Techno Soleil mark, keyed white off the disc's dark ground (640 px photo, x 466–552, y 268–376) ----
    const TS = [1022, 952, 1196, 1194]; // where it sits on the front, lifted below
    const techno = (() => { const [x0, y0, x1, y1] = [466, 268, 552, 376], w = x1 - x0, h = y1 - y0, up = 8, s = H.canvas(w, h), sx = ctx(s); sx.drawImage(I.D, -x0, -y0);
      const id = sx.getImageData(0, 0, w, h), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const L = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2], a = Math.max(0, Math.min(1, (L - 128) / 48)); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255; }
      // the star glint under the wordmark and the flare's rim at the right are not part of the mark
      for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) if ((X > 76 && y < 60) || X > 82) d[(y * w + X) * 4 + 3] = 0;
      sx.putImageData(id, 0, 0);
      const o = H.canvas(w * up, h * up), ox = ctx(o); ox.imageSmoothingQuality = 'high'; ox.filter = `blur(${up * .45}px)`; ox.drawImage(s, 0, 0, w * up, h * up); ox.filter = 'none';
      const od = ox.getImageData(0, 0, w * up, h * up), q = od.data;
      for (let i = 0; i < q.length; i += 4) { const a = q[i + 3] / 255, t = Math.max(0, Math.min(1, (a - .38) / .24)); q[i + 3] = Math.round(t * t * (3 - 2 * t) * 255); }
      ox.putImageData(od, 0, 0); return H.trim(o); })();
    R['original/techno.png'] = techno.toDataURL('image/png');

    // the lock-up style: silver condensed capitals with a dark navy edge and a pale glow; trefoil seed marks either side
    const lockup = (x, X, Y, cap, text, maxW) => {
      let z = cap / .71; x.font = `700 ${z}px G_RC7`; x.letterSpacing = (z * .02) + 'px';
      const club = (cx, cy, r) => { const pts = [[0, -1], [-.92, .62], [.92, .62]].map(([a, b]) => [cx + a * r * .62, cy + b * r * .62]);
        x.save(); x.shadowColor = 'rgba(220,236,255,.95)'; x.shadowBlur = r * 1.1; x.fillStyle = '#121828';
        for (const [px, py] of pts) { x.beginPath(); x.arc(px, py, r * .56, 0, 7); x.fill(); } x.restore();
        for (const [px, py] of pts) { const g = x.createRadialGradient(px - r * .18, py - r * .2, 0, px, py, r * .5); g.addColorStop(0, '#c9d2e4'); g.addColorStop(.55, '#4b5670'); g.addColorStop(1, '#141a2c'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r * .46, 0, 7); x.fill(); } };
      const r = cap * .56, gap = cap * .34, tw = () => x.measureText(text).width;
      let sq = 1; if (maxW && tw() + 2 * (r * 2 + gap) > maxW) sq = (maxW - 2 * (r * 2 + gap)) / tw();
      club(X + r, Y - cap / 2, r);
      const tx = X + r * 2 + gap; x.save(); x.translate(tx, Y); x.scale(sq, 1); x.lineJoin = 'round';
      x.shadowColor = 'rgba(226,240,255,1)'; x.shadowBlur = cap * .55; x.lineWidth = cap * .16; x.strokeStyle = 'rgba(232,242,255,.9)'; x.strokeText(text, 0, 0); x.strokeText(text, 0, 0); x.shadowBlur = 0;
      const g = x.createLinearGradient(0, -cap, 0, 0); g.addColorStop(0, '#6a707c'); g.addColorStop(.5, '#3c414c'); g.addColorStop(1, '#262a33'); x.fillStyle = g; x.fillText(text, 0, 0); x.restore();
      club(tx + tw() * sq + gap + r, Y - cap / 2, r); return tx + tw() * sq + gap + 2 * r; };

    // ---- front ----
    { const F = I.F, SW = F.width, SH = F.height, s = H.canvas(SW, SH), sx = ctx(s); sx.drawImage(F, 0, 0);
      const id = sx.getImageData(0, 0, SW, SH), d = id.data, m = new Uint8Array(SW * SH);
      rect(m, SW, [1000, 8, 1190, 196]); // the PlayStation plate
      rect(m, SW, [16, 1160, 352, 1196]); // copyright line
      rect(m, SW, TS, i => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return Math.min(r, g, b) > 92 && Math.max(r, g, b) - Math.min(r, g, b) < 60; }); // the mark's white strokes only
      rect(m, SW, [706, 874, 960, 928], i => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return Math.max(r, g, b) - Math.min(r, g, b) < 58 || b - r < 40; }); // ♣ ガイアシード ♣: its grey glyphs and pale glow, not the blue planet behind
      H.fill(d, SW, SH, H.dil(m, SW, SH, 3), { grain: 6, soft: 3 }); sx.putImageData(id, 0, 0);
      lockup(sx, 711, 914, 20, COPY.lockup, 1062 - 711);
      const Y0 = 140, OW = 2000, OH = Math.round(OW * 103.5 / 123), k = OW / SW, o = H.canvas(OW, OH), x = ctx(o); x.imageSmoothingQuality = 'high';
      x.drawImage(s, 0, Y0, SW, OH / k, 0, 0, OW, OH);
      R['original/front.png'] = o.toDataURL('image/png'); }

    // ---- back panel: 103 × 128 mm at 600 dpi. The scan's art column (x 0–405, all 458 rows) is scaled so its height fills
    // 125 mm from the top bleed, and cropped equally left and right (about 14 px each side) to the 103 mm width ----
    { const B = I.B, SW = 405, SH = B.height, s = H.canvas(SW, SH), sx = ctx(s); sx.drawImage(B, 0, 0);
      const id = sx.getImageData(0, 0, SW, SH), d = id.data, m = new Uint8Array(SW * SH);
      rect(m, SW, [80, 26, 405, 62], i => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return r - Math.max(g, b) > 38 || (r < 110 && g < 70 && b < 70 && r > g + 15); }); // Chronos's line (red brush and its shadow)
      rect(m, SW, [0, 342, 200, SH]); // caution box and the icons under it
      rect(m, SW, [200, 356, 405, 424], i => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return Math.min(r, g, b) > 150; }); // company name and address: white type on the wave
      H.fill(d, SW, SH, H.dil(m, SW, SH, 2), { grain: 4, soft: 2 }); sx.putImageData(id, 0, 0);
      const K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = ctx(c), PX = 125 / SH, OX = (103 - SW * PX) / 2, M = v => v * K6;
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, Ht); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, SW, SH, M(OX), 0, M(SW * PX), M(SH * PX));
      const P = v => v * PX, PXX = v => OX + v * PX; // scan px → mm (y, x)
      // Chronos's line: red brush serif, right-aligned where the Japanese stood
      { const q = COPY.quote.replace('…', '...'); let z = 5.4; x.font = `800 ${M(z)}px G_MIN8`; while (x.measureText(q).width > M(PXX(398) - PXX(92)) && z > 2) { z *= .98; x.font = `800 ${M(z)}px G_MIN8`; }
        x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(70,6,12,.7)'; x.fillText(q, M(PXX(398) + .22), M(P(54) + .22)); x.fillStyle = '#d0141e'; x.fillText(q, M(PXX(398)), M(P(54))); x.textAlign = 'left'; }
      // the green bars, redrawn: each runs to the panel's edge; lengthened to the left where the English needs it
      const BARS = [[118, 76, 93], [180, 109, 126], [250, 143, 160]];
      BARS.forEach(([bx, by, be], i) => { const z = 2.75, y0 = M(P(by)), h = M(P(be - by)); x.font = `700 ${M(z)}px G_RC7`; const tw = x.measureText(COPY.bars[i]).width, x0 = Math.min(M(PXX(bx)), W - tw - M(5.5));
        const g = x.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#7fd36a'); g.addColorStop(.18, '#34a83a'); g.addColorStop(.6, '#127a26'); g.addColorStop(1, '#0a4f18'); x.fillStyle = g; x.fillRect(x0, y0, W - x0, h);
        x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(x0, y0, W - x0, M(.18)); x.fillStyle = '#0a3a12'; x.fillRect(x0, y0, M(.25), h);
        x.save(); x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,30,8,.9)'; x.shadowBlur = M(.35); x.fillText(COPY.bars[i], W - M(3), y0 + h / 2 + M(.15)); x.restore(); });
      // the foot: an English caution box on the white, where the Japanese one was; the obi's line and Techno Soleil on the wave
      const wrap = (t, w) => { const out = []; let ln = ''; for (const wd of t.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); return out; };
      { const bx = M(3), by = M(95.5), bw = M(44), bh = M(15), z = M;
        const rr = (X1, Y1, w, h, q) => { x.beginPath(); x.moveTo(X1 + q, Y1); x.arcTo(X1 + w, Y1, X1 + w, Y1 + h, q); x.arcTo(X1 + w, Y1 + h, X1, Y1 + h, q); x.arcTo(X1, Y1 + h, X1, Y1, q); x.arcTo(X1, Y1, X1 + w, Y1, q); x.closePath(); };
        rr(bx, by, bw, bh, z(1.5)); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.45); x.strokeStyle = '#14110c'; x.stroke();
        rr(bx + z(.8), by + z(.8), bw - z(1.6), z(4.2), z(.8)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = z(.22); x.stroke();
        const tx = bx + z(10), ty = by + z(1.4);
        x.beginPath(); x.moveTo(tx, ty + z(3.2)); x.lineTo(tx + z(1.85), ty); x.lineTo(tx + z(3.7), ty + z(3.2)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.3); x.stroke();
        x.fillStyle = '#14110c'; x.font = `800 ${z(2.3)}px G_LF8`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + z(1.85), ty + z(2.05));
        x.textAlign = 'left'; x.font = `800 ${z(2.9)}px G_LF8`; x.letterSpacing = z(.4) + 'px'; x.fillText('CAUTION', tx + z(5.2), by + z(2.95)); x.letterSpacing = '0px';
        x.font = `600 ${z(1.85)}px G_LF6`; x.textBaseline = 'top'; wrap(COPY.caution, bw - z(4)).forEach((l, i) => x.fillText(l, bx + z(2), by + z(6.2) + i * z(2.45))); }
      { x.save(); x.font = `800 ${M(2.7)}px G_MIN8`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,20,1)'; x.shadowBlur = M(.7);
        x.fillText(COPY.obi, M(100.5), M(94)); x.fillText(COPY.obi, M(100.5), M(94)); x.restore();
        const w = 12, h = w * techno.height / techno.width; x.save(); x.shadowColor = 'rgba(0,0,20,.9)'; x.shadowBlur = M(.5); x.drawImage(techno, M(100 - w), M(111 - h), M(w), M(h)); x.restore(); }
      R['original/back-panel.png'] = c.toDataURL('image/png'); }

    // ---- the logo without its lock-ups (disc), and the disc ----
    { const L = I.L, LW = L.width, LH = L.height, s = H.canvas(LW, LH), sx = ctx(s); sx.drawImage(L, 0, 0);
      sx.clearRect(0, 462, 500, 60); sx.clearRect(745, 462, LW - 745, 60); // ♣ PROJECT SEED TRAP ♣ and ♣ ガイアシード ♣
      const LOGO = H.trim(s);
      R['original/logo.png'] = LOGO.toDataURL('image/png');
      const N = 1400, mm = N / 120, o = H.canvas(N, N), x = ctx(o), C = N / 2;
      const g = x.createRadialGradient(C * .8, C * .7, 0, C, C, C); g.addColorStop(0, '#5a6672'); g.addColorStop(.45, '#38434e'); g.addColorStop(1, '#1c242c'); x.fillStyle = g; x.fillRect(0, 0, N, N);
      // lens flares: soft pale discs, as on the printed disc
      for (const [fx, fy, fr, a] of [[.36, .4, .2, .1], [.62, .34, .13, .08], [.74, .62, .1, .07], [.3, .64, .07, .06]]) { const q = x.createRadialGradient(fx * N, fy * N, 0, fx * N, fy * N, fr * N); q.addColorStop(0, `rgba(220,232,240,${a * 1.6})`); q.addColorStop(.75, `rgba(200,216,230,${a})`); q.addColorStop(1, 'rgba(200,216,230,0)'); x.fillStyle = q; x.beginPath(); x.arc(fx * N, fy * N, fr * N, 0, 7); x.fill(); }
      // stars and four-point glints, seeded
      let sd = 19; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 260; i++) { const px = rnd() * N, py = rnd() * N, r = .4 + rnd() * rnd() * 2.6; x.fillStyle = `rgba(240,246,255,${.35 + rnd() * .6})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
      for (const [gx, gy, gr] of [[.24, .79, 18], [.83, .36, 14], [.24, .3, 12], [.68, .8, 10], [.18, .55, 9]]) { const X = gx * N, Y = gy * N; const q = x.createRadialGradient(X, Y, 0, X, Y, gr * 1.4); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.beginPath(); x.arc(X, Y, gr * 1.4, 0, 7); x.fill();
        x.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b] of [[1, .08], [.08, 1]]) { x.beginPath(); x.ellipse(X, Y, gr * 2.4 * a, gr * 2.4 * b, 0, 0, 7); x.fill(); } }
      // the logo across the top, the S dropping towards the hub, as on the printed disc
      { const lw = 74 * mm, lh = lw * LOGO.height / LOGO.width; x.drawImage(LOGO, C - lw * .52, 8.5 * mm, lw, lh); }
      // PROJECT SEED TRAP, large, where the katakana was
      { x.font = `700 ${7.2 * mm}px G_RC7`; x.letterSpacing = .5 * mm + 'px'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
        x.lineWidth = .9 * mm; x.strokeStyle = 'rgba(16,22,34,.9)'; x.strokeText(COPY.sub, C, 98 * mm); x.fillStyle = '#f2f5fa'; x.fillText(COPY.sub, C, 98 * mm); x.letterSpacing = '0px'; }
      { const w = 9, h = w * techno.height / techno.width; x.drawImage(techno, 86 * mm, 70.5 * mm, w * mm, h * mm); }
      R['original/disc-art.png'] = o.toDataURL('image/png'); }
    return R;
  }, { FONTS, COPY });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) console.log((await build()).join(', '));
