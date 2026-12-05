// The 1999 Japanese manual, ready to be set in English: lifts the Japanese lettering out of every page of the scans
// (art/manual-1999/scans/, from retro-type.com, pointed to by Jake on 5 December 2026) and rebuilds the ground under
// it, then cuts the spreads into pages at 300 dpi:
//   art/manual-1999/page-00.png   the front cover (from the 600 dpi cover scan)
//   art/manual-1999/page-01 … 22  the inside pages, numbered as printed
//   art/manual-1999/page-23.png   the back cover
// Where the text sits is in manual-1999-masks.json. The Little Ralph “Original” manual (games/little-ralph-original)
// draws these pages and sets the translation over them; the Two Ralphs manual cuts its pictures from them.
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const A = 'games/little-ralph/art/manual-1999/';
const M = JSON.parse(fs.readFileSync(new URL('./manual-1999-masks.json', import.meta.url)));
if (!fs.existsSync(A + 'scans/Manual-01-02.png')) { console.error(`Missing ${A}scans/: copy the retro-type scans there first.`); process.exit(1); }

for (const [spread, rects] of Object.entries(M.spreads)) {
  const [l, r] = spread.split('-').map(Number), pad = n => String(n).padStart(2, '0');
  await runIn(A, { s: `scans/Manual-${spread}.png` }, async ({ s }, H) => {
    const W = s.width, Hh = s.height, k = W / 1400;
    const cv = H.canvas(W, Hh), x = cv.getContext('2d'); x.drawImage(s, 0, 0);
    for (const box of RECTS) {
      const all = box[4] === 'all', m = 8;
      const x0 = Math.max(0, Math.round(box[0] * k) - m), y0 = Math.max(0, Math.round(box[1] * k) - m);
      const x1 = Math.min(W, Math.round(box[2] * k) + m), y1 = Math.min(Hh, Math.round(box[3] * k) + m), w = x1 - x0, h = y1 - y0;
      const img = x.getImageData(x0, y0, w, h), d = img.data, inner = new Uint8Array(w * h);
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (xx >= m && yy >= m && xx < w - m && yy < h - m) inner[yy * w + xx] = 1;
      let text = inner;
      if (!all) {
        // Two passes: the ground guessed from the box's edges, then from everything that is not lettering.
        let ground = inner;
        for (const T of [110, 70]) {
          const g = new Uint8ClampedArray(d); H.fill(g, w, h, ground, { grain: 0, soft: 0 });
          const t = new Uint8Array(w * h);
          for (let i = 0; i < w * h; i++) if (inner[i] && Math.abs(d[i * 4] - g[i * 4]) + Math.abs(d[i * 4 + 1] - g[i * 4 + 1]) + Math.abs(d[i * 4 + 2] - g[i * 4 + 2]) > T) t[i] = 1;
          ground = H.dil(t, w, h, 3); for (let i = 0; i < w * h; i++) ground[i] &= inner[i] | 0;
        }
        text = ground;
      }
      H.fill(d, w, h, text, { grain: 6, soft: 2 });
      x.putImageData(img, x0, y0);
    }
    const half = Math.round(W / 2), out = {};
    for (const [n, sx, sw] of [[L, 0, half], [R, half, W - half]]) {
      const p = H.canvas(sw, Hh); p.getContext('2d').drawImage(cv, sx, 0, sw, Hh, 0, 0, sw, Hh);
      out[`page-${n}.png`] = p.toDataURL('image/png');
    }
    return out;
  }, { RECTS: rects, L: pad(l), R: pad(r) });
  console.log('  pages', l, r);
}

// Covers: the 600 dpi scan, halved to 300 dpi. The back (left half) is kept as printed.
await runIn(A, { s: 'scans/Manual-Cover-600dpi.png' }, async ({ s }, H) => {
  const W = Math.round(s.width / 2), Hh = Math.round(s.height / 2), half = Math.round(W / 2), out = {};
  for (const [name, sx] of [['page-23.png', 0], ['page-00.png', s.width / 2]]) {
    const p = H.canvas(half, Hh), x = p.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(s, sx, 0, s.width / 2, s.height, 0, 0, half, Hh); out[name] = p.toDataURL('image/png');
  }
  return out;
});
console.log('  covers');

// The townscape along the foot of page 7, faded out at the top: the Two Ralphs manual lays it under every page.
await runIn(A, { s: 'page-07.png' }, async ({ s }, H) => {
  const y0 = 950, h = s.height - y0, c = H.canvas(s.width, h), x = c.getContext('2d');
  x.drawImage(s, 0, y0, s.width, h, 0, 0, s.width, h);
  const g = x.createLinearGradient(0, 0, 0, h * .45); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, s.width, h);
  return { 'town.png': c.toDataURL('image/png') };
});
console.log('  town');

// Scanner sheen: the glossy dark pages caught the light (grey glare down page 22, pale patches on the blue back). Page
// 22 has no print left once its text is lifted, so it becomes a flat black with grain. The back keeps its print and
// loses the light: the ground's slow changes in brightness (found with the art and lettering masked out, then blurred
// wide) are taken out, leaving the paper's fine mottle.
await runIn(A, { a: 'page-22.png', b: 'page-23.png' }, async ({ a, b }, H) => {
  const out = {};
  { const W = a.width, Hh = a.height, c = H.canvas(W, Hh), x = c.getContext('2d'), im = x.createImageData(W, Hh), d = im.data;
    let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < W * Hh; i++) { const n = (rnd() - .5) * 5; d[i * 4] = 17 + n; d[i * 4 + 1] = 13 + n; d[i * 4 + 2] = 15 + n; d[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); out['page-22.png'] = c.toDataURL('image/png'); }
  { const W = b.width, Hh = b.height, c = H.canvas(W, Hh), x = c.getContext('2d'); x.drawImage(b, 0, 0);
    const img = x.getImageData(0, 0, W, Hh), d = img.data;
    // Work on a quarter-size copy for the lighting.
    const q = 4, w = Math.ceil(W / q), h = Math.ceil(Hh / q), sc = H.canvas(w, h), sx = sc.getContext('2d'); sx.drawImage(b, 0, 0, w, h);
    const sd = sx.getImageData(0, 0, w, h), g = sd.data, mask = new Uint8Array(w * h);
    // The ground is the blue: anything much lighter, warmer or greyer than it (art, lettering, the stray white line) is masked.
    for (let i = 0; i < w * h; i++) { const r = g[i * 4], gg = g[i * 4 + 1], bb = g[i * 4 + 2]; if (bb - r < 45 || r > 110 || gg > 120) mask[i] = 1; }
    const m2 = H.dil(mask, w, h, 3); H.fill(g, w, h, m2, { grain: 0, soft: 0 }); sx.putImageData(sd, 0, 0);
    // Two passes, wide then narrow (the narrow one catches the bright strips along the edges). The blur reads the ground
    // mirrored past the border, so the edges are not pulled dark.
    const blur = (src, r) => { const p = r * 3, bc = H.canvas(w + 2 * p, h + 2 * p), bx = bc.getContext('2d');
      bx.drawImage(src, p, p); for (const [sx0, sy0, sw, sh, dx, dy, fx, fy] of [[0, 0, p, h, p, p, -1, 1], [w - p, 0, p, h, w + p, p, -1, 1], [0, 0, w, p, p, p, 1, -1], [0, h - p, w, p, p, h + p, 1, -1]]) {
        bx.save(); bx.translate(dx, dy); bx.scale(fx, fy); bx.drawImage(src, sx0, sy0, sw, sh, 0, 0, sw, sh); bx.restore(); }
      const o = H.canvas(w + 2 * p, h + 2 * p), ox = o.getContext('2d'); ox.filter = `blur(${r}px)`; ox.drawImage(bc, 0, 0);
      return ox.getImageData(p, p, w, h).data; };
    const corr = new Float32Array(w * h * 3);
    for (const [r, k] of [[40, .9], [8, .75]]) {
      const L = blur(sc, r); let mr = 0, mg = 0, mb = 0, n = 0;
      for (let i = 0; i < w * h; i++) if (!m2[i]) { mr += L[i * 4]; mg += L[i * 4 + 1]; mb += L[i * 4 + 2]; n++; }
      mr /= n; mg /= n; mb /= n;
      const gd = sx.getImageData(0, 0, w, h);
      for (let i = 0; i < w * h; i++) { const dr = (L[i * 4] - mr) * k, dg = (L[i * 4 + 1] - mg) * k, db = (L[i * 4 + 2] - mb) * k;
        corr[i * 3] += dr; corr[i * 3 + 1] += dg; corr[i * 3 + 2] += db; gd.data[i * 4] -= dr; gd.data[i * 4 + 1] -= dg; gd.data[i * 4 + 2] -= db; }
      sx.putImageData(gd, 0, 0);
    }
    for (let y = 0; y < Hh; y++) for (let X = 0; X < W; X++) { const j = (Math.min(h - 1, (y / q) | 0) * w + Math.min(w - 1, (X / q) | 0)) * 3, i = (y * W + X) * 4;
      d[i] -= corr[j]; d[i + 1] -= corr[j + 1]; d[i + 2] -= corr[j + 2]; }
    // The edges: a pale band of light along each side, 40–200 px in, and the dark shadow of the paper's edge outside it.
    // Each column near an edge is shifted, per channel, to the ground of the columns further in (art masked out); the
    // outermost columns repeat the first clean one.
    { const band = 260, ref = [band, band + 300], ground = (X0, X1) => { let r = 0, g = 0, b = 0, n = 0;
        for (let X = X0; X < X1; X++) for (let y = 40; y < Hh - 40; y += 2) { const i = (y * W + X) * 4; if (d[i + 2] - d[i] < 45 || d[i] > 110) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
        return [r / n, g / n, b / n]; };
      for (const side of [1, -1]) {
        const col = k => side > 0 ? W - 1 - k : k, R = ground(...(side > 0 ? [W - ref[1], W - ref[0]] : ref));
        let edge = 0; for (let k = 0; k < 40; k++) { const g0 = ground(col(k), col(k) + 1); if (g0[2] > R[2] * .85) { edge = k; break; } }
        for (let k = band; k >= 0; k--) {
          const X = col(k), src = k < edge ? col(edge) : X, G = ground(src, src + 1), t = Math.min(1, (band - k) / 40);
          for (let y = 0; y < Hh; y++) { const i = (y * W + X) * 4, j = (y * W + src) * 4;
            for (let c2 = 0; c2 < 3; c2++) d[i + c2] = d[j + c2] - (G[c2] - R[c2]) * t; }
        }
      }
      x.putImageData(img, 0, 0); }
    // The stray white line at the foot (a crease in the scan).
    { const x0 = 330, y0 = 1330, cw = 80, ch = Hh - y0, sub = x.getImageData(x0, y0, cw, ch); x.putImageData(img, 0, 0);
      const sub2 = x.getImageData(x0, y0, cw, ch), dd = sub2.data, mk = new Uint8Array(cw * ch);
      for (let i = 0; i < cw * ch; i++) if (dd[i * 4] > 90 && dd[i * 4 + 2] - dd[i * 4] < 60) mk[i] = 1;
      H.fill(dd, cw, ch, H.dil(mk, cw, ch, 2), { grain: 5, soft: 1 }); x.putImageData(sub2, x0, y0); }
    out['page-23.png'] = c.toDataURL('image/png'); }
  return out;
});
console.log('  sheen');
