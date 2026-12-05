// Pattern tiles for the manual and the back, from the Saturn front's two grounds.
// pattern-blue.png, pattern-pink.png: one repeat of each pattern (the little Silhouette folk on blue, from x 175-560,
//   y 120-400; the little Mirage folk on pink, from x 900-1380, y 240-420), found by matching the pattern against
//   itself, so the tiles join without a seam when repeated.
// split.png: the two patterns side by side, blue on the left and pink on the right, 2400 x 1600 px: the box back's
//   ground.
// disc-art.png: the two patterns split down the middle, as the Japanese PlayStation disc is blue on the left and
//   magenta on the right, with the title logo (launchbox/clear-logo.png) across the top half, clear of the hub.
import { run } from './run.mjs';
await run({ F: 'launchbox/saturn-front.jpg', L: 'launchbox/clear-logo.png' }, async ({ F, L }, H) => {
  const R = {}, k = F.width / 1400, W = F.width, c = H.canvas(W, F.height), x = c.getContext('2d'); x.drawImage(F, 0, 0); const d = x.getImageData(0, 0, W, F.height).data;
  const period = (x0, y0, x1, y1, axis) => { let P = 0, best = 1e9;
    for (let s = Math.round(60 * k); s < 200 * k; s++) { let sum = 0, n = 0;
      for (let y = Math.round(y0 * k); y < (axis === 'y' ? y1 * k - s : y1 * k); y += 2) for (let X = Math.round(x0 * k); X < (axis === 'x' ? x1 * k - s : x1 * k); X += 2) {
        const i = (y * W + X) * 4, j = axis === 'x' ? i + s * 4 : i + s * W * 4; sum += Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]); n++; }
      const v = sum / n; if (v < best * .97 || (v < best && s - P > 2)) { if (v < best) { best = v; P = s; } } }
    return P; };
  const tile = (x0, y0, x1, y1) => { const px = period(x0, y0, x1, y1, 'x'), py = period(x0, y0, x1, y1, 'y'), o = H.canvas(px, py); o.getContext('2d').drawImage(c, Math.round(x0 * k), Math.round(y0 * k), px, py, 0, 0, px, py); return o; };
  const blue = tile(175, 120, 560, 400), pink = tile(1130, 215, 1390, 335);
  R['pattern-blue.png'] = blue.toDataURL('image/png'); R['pattern-pink.png'] = pink.toDataURL('image/png');
  const s = H.canvas(2400, 1600), sx = s.getContext('2d');
  sx.fillStyle = sx.createPattern(blue, 'repeat'); sx.fillRect(0, 0, 1200, 1600); sx.save(); sx.translate(1200, 0); sx.fillStyle = sx.createPattern(pink, 'repeat'); sx.fillRect(0, 0, 1200, 1600); sx.restore();
  R['split.png'] = s.toDataURL('image/png');
  {
    const N = 1500, o = H.canvas(N, N), ox = o.getContext('2d'), z = 1.4;
    ox.save(); ox.scale(z, z); ox.fillStyle = ox.createPattern(blue, 'repeat'); ox.fillRect(0, 0, N / 2 / z, N / z); ox.restore();
    ox.save(); ox.translate(N / 2, 0); ox.scale(z, z); ox.fillStyle = ox.createPattern(pink, 'repeat'); ox.fillRect(0, 0, N / 2 / z, N / z); ox.restore();
    const g = ox.createRadialGradient(N / 2, N / 2, N * .1, N / 2, N / 2, N * .55); g.addColorStop(0, 'rgba(20,10,40,0)'); g.addColorStop(1, 'rgba(20,10,40,.35)'); ox.fillStyle = g; ox.fillRect(0, 0, N, N);
    const lw = N * .62, lh = lw * L.height / L.width; ox.save(); ox.shadowColor = 'rgba(0,0,0,.55)'; ox.shadowBlur = 18; ox.drawImage(L, (N - lw) / 2, N * .27 - lh / 2, lw, lh); ox.restore();
    R['disc-art.png'] = o.toDataURL('image/png');
  }
  return R;
});
