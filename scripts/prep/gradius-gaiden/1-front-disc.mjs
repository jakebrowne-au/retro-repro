// Front art, disc art and the publisher logo from the Japanese scans and the key art.
// front.png: Yoshihiro Hashizume's key art without lettering (keyart/key-art.jpg, 3599 x 4096) cropped to the
//   123 x 103.5 mm window above the PAL band, with the clean title logo (launchbox/03-clear-logo-japan.png) set low
//   across the ships as on the Japanese front, clear of the publisher logo at the lower right.
// disc-art.png: the Japanese disc's two-colour print of the key art (psxdc/D-ALL.jpg), rebuilt from the restored key art
//   so that no printed mark has to be patched out, with the title logo in the disc's colours (details below).
// konami.png: the publisher logo lifted off its white plate on the Japanese front (psxdc/F-ALL.jpg), outlined in white.
import { run } from './run.mjs';
await run({ K: 'keyart/key-art.jpg', KR: 'keyart/restored-soares.jpg', L: 'launchbox/03-clear-logo-japan.png', F: 'psxdc/F-ALL.jpg', D: 'psxdc/D-ALL.jpg' }, async ({ K, KR, L, F, D }, H) => {
  const R = {};
  {
    const OW = 2000, OH = Math.round(OW * 103.5 / 123), y0 = 420, sw = K.width, sh = sw * 103.5 / 123, o = H.canvas(OW, OH), x = o.getContext('2d');
    x.drawImage(K, 0, y0, sw, sh, 0, 0, OW, OH);
    // logo: 70% of the width, centred a little left of middle, its foot 6% above the band
    const lw = OW * .7, lh = lw * L.height / L.width, lx = OW * .455 - lw / 2, ly = OH * .94 - lh;
    x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 18; x.drawImage(L, lx, ly, lw, lh); x.restore();
    R['front.png'] = o.toDataURL('image/png');
  }
  {
    // the logo plate: x 1141-1378, y 34-286 on the 1412 px scan; keyed from just inside its edge
    const c = H.canvas(226, 240), x = c.getContext('2d'); x.drawImage(F, 1147, 40, 226, 240, 0, 0, 226, 240);
    H.keyWhite(x, 226, 240, { min: 200, chroma: 60 });
    R['konami.png'] = H.trim(H.outline(H.trim(c), 5)).toDataURL('image/png');
  }
  {
    // The scan's disc is a two-colour print of the key art (navy shadows, orange lights). It is rebuilt here from the
    // restored key art (keyart/restored-soares.jpg), so nothing has to be patched where the marks were: each pixel's
    // brightness is matched to the scan's (histogram matching over the art above the hub) and takes the scan's colour
    // for that brightness. The title logo is printed in the scan's pale lavender with a navy edge, 70 mm wide and
    // low on the disc, with room for the small print under it.
    const W = D.width, Ht = D.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(D, 0, 0); const d = x.getImageData(0, 0, W, Ht).data;
    const white = i => d[i * 4] > 235 && d[i * 4 + 1] > 235 && d[i * 4 + 2] > 235;
    let l = 0, r = W - 1, t = 0, b = Ht - 1; const my = Ht >> 1, mx = W >> 1;
    while (l < W && white(my * W + l)) l++; while (r > 0 && white(my * W + r)) r--; while (t < Ht && white(t * W + mx)) t++; while (b > 0 && white(b * W + mx)) b--;
    const cx = (l + r) / 2, cy = (t + b) / 2, R0 = (r - l + b - t) / 4, Y = (p, i) => .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2];
    const sY = [], sum = Array.from({ length: 256 }, () => [0, 0, 0, 0]);
    for (let y = Math.round(cy - R0 * .9); y < cy - R0 * .25; y++) for (let X = Math.round(cx - R0 * .9); X < cx + R0 * .9; X++) { if (Math.hypot(X - cx, y - cy) > R0 * .93) continue;
      const i = (y * W + X) * 4, v = Math.round(Y(d, i)); sY.push(v); const s2 = sum[v]; s2[0] += d[i]; s2[1] += d[i + 1]; s2[2] += d[i + 2]; s2[3]++; }
    sY.sort((p, q) => p - q);
    // colour for each brightness: the scan's average, gaps filled from the nearest bins
    const lut = sum.map(s2 => s2[3] ? [s2[0] / s2[3], s2[1] / s2[3], s2[2] / s2[3]] : null);
    for (let v = 0; v < 256; v++) if (!lut[v]) { let a2 = v, b2 = v; while (a2 > 0 && !lut[a2]) a2--; while (b2 < 255 && !lut[b2]) b2++; lut[v] = lut[a2] && lut[b2] ? lut[a2].map((q, k) => (q + lut[b2][k]) / 2) : (lut[a2] || lut[b2]); }
    const N = 1400, o = H.canvas(N, N), ox = o.getContext('2d'), kw = KR.width, top = 936 - 8 * kw / 120;
    ox.drawImage(KR, 0, top, kw, kw, 0, 0, N, N); const od = ox.getImageData(0, 0, N, N), q = od.data;
    const kY = new Uint32Array(256); for (let i = 0; i < N * N; i++) kY[Math.round(Y(q, i * 4))]++;
    const map = new Uint8Array(256); let acc = 0; for (let v = 0; v < 256; v++) { acc += kY[v]; const qn = (acc - kY[v] / 2) / (N * N); map[v] = sY[Math.min(sY.length - 1, Math.floor(qn * sY.length))]; }
    for (let i = 0; i < N * N; i++) { const c2 = lut[map[Math.round(Y(q, i * 4))]]; q[i * 4] = c2[0]; q[i * 4 + 1] = c2[1]; q[i * 4 + 2] = c2[2]; }
    ox.putImageData(od, 0, 0);
    // title logo, recoloured: navy edge, blue streaks, pale lavender letters
    const lg = H.canvas(L.width, L.height), lx = lg.getContext('2d'); lx.drawImage(L, 0, 0); const li = lx.getImageData(0, 0, L.width, L.height), ld = li.data;
    const st = [[0, [38, 47, 120]], [.55, [88, 104, 204]], [1, [232, 232, 251]]];
    for (let i = 0; i < ld.length; i += 4) { const v = Math.max(ld[i], ld[i + 1], ld[i + 2]) / 255, j = v < st[1][0] ? 0 : 1, f = (v - st[j][0]) / (st[j + 1][0] - st[j][0]); for (let k = 0; k < 3; k++) ld[i + k] = st[j][1][k] + (st[j + 1][1][k] - st[j][1][k]) * f; }
    lx.putImageData(li, 0, 0); const k = N / 120, lw = 70 * k, lh = lw * L.height / L.width;
    ox.save(); ox.shadowColor = 'rgba(10,14,50,.6)'; ox.shadowBlur = 10; ox.drawImage(lg, 60 * k - lw / 2, 78.5 * k, lw, lh); ox.restore();
    R['disc-art.png'] = o.toDataURL('image/png');
  }
  return R;
});
