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
