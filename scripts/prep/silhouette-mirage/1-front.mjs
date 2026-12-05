// Front art, disc art and the publisher logos from the Japanese Saturn scans (art/launchbox/; the PlayStation release's
// own scans are too small to print). The cover's ground is two repeating patterns of the game's little Silhouette
// (blue) and Mirage (pink) folk, split down the middle.
// front.png: the Saturn front (1400 px square) without its console band at the left and its small print at the foot,
//   cropped to the 123 x 103.5 mm window above the PAL band (x 172-1400, y 60-1093). The developer's logo at the top
//   right is replaced by the pink pattern itself: each masked row is copied from one pattern repeat below it, working
//   upwards, so the little figures carry on where the logo was.
// treasure.png, esp.png: the developer's and publisher's logos from the Saturn disc, where they are printed in silver
//   on a black band; lifted off by their lightness, white.
import { run } from './run.mjs';
await run({ F: 'launchbox/saturn-front.jpg', D: 'launchbox/saturn-disc.png' }, async ({ F, D }, H) => {
  const R = {}, k = F.width / 1400, W = F.width, Ht = F.height;
  const c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(F, 0, 0); const id = x.getImageData(0, 0, W, Ht), d = id.data;
  // the pink pattern's vertical repeat, from the clean pink at x 900-1380, y 240-420: the shift that best matches
  const diff = dy => { let s = 0, n = 0; for (let y = Math.round(240 * k); y < 300 * k; y += 2) for (let X = Math.round(900 * k); X < 1380 * k; X += 2) { const i = (y * W + X) * 4, j = ((y + dy) * W + X) * 4; s += Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]); n++; } return s / n; };
  let P = 0, best = 1e9; for (let dy = Math.round(80 * k); dy < 170 * k; dy++) { const v = diff(dy); if (v < best) { best = v; P = dy; } }
  // the logo: x 930-1370, y 20-220; rows filled from the bottom up, each from one repeat below
  for (let y = Math.round(220 * k); y >= Math.round(20 * k); y--) for (let X = Math.round(930 * k); X < Math.min(W, 1372 * k); X++) { const i = (y * W + X) * 4, j = ((y + P) * W + X) * 4; d[i] = d[j]; d[i + 1] = d[j + 1]; d[i + 2] = d[j + 2]; }
  x.putImageData(id, 0, 0);
  const crop = (x0, y0, w, h) => { const o = H.canvas(Math.round(w * k), Math.round(h * k)); o.getContext('2d').drawImage(c, Math.round(x0 * k), Math.round(y0 * k), Math.round(w * k), Math.round(h * k), 0, 0, o.width, o.height); return o; };
  R['front.png'] = crop(172, 60, 1228, 1033).toDataURL('image/png');
  {
    const Wd = D.width, kd = Wd / 1450, dc = H.canvas(Wd, D.height), dx = dc.getContext('2d'); dx.drawImage(D, 0, 0); const dd = dx.getImageData(0, 0, Wd, D.height).data;
    const lift = (x0, y0, x1, y1) => { const w = Math.round((x1 - x0) * kd), h = Math.round((y1 - y0) * kd), o = H.canvas(w, h), ox = o.getContext('2d'), im = ox.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = ((y + Math.round(y0 * kd)) * Wd + X + Math.round(x0 * kd)) * 4, l = Math.min(dd[i], dd[i + 1], dd[i + 2]), a = Math.max(0, Math.min(1, (l - 60) / 70)), j = (y * w + X) * 4;
        im.data[j] = im.data[j + 1] = im.data[j + 2] = 255; im.data[j + 3] = Math.round(a * 255); }
      ox.putImageData(im, 0, 0); return H.trim(o); };
    // on the 1450 px disc: the developer's logo x 160-455, y 985-1105; the publisher's x 470-610, y 1005-1070
    R['treasure.png'] = lift(160, 985, 455, 1105).toDataURL('image/png');
    R['esp.png'] = lift(470, 1005, 610, 1070).toDataURL('image/png');
  }
  return R;
});
