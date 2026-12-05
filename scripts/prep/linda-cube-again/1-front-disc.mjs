// Front art and disc art from the Japanese scans.
// front.png: the Japanese front (scans/jp-F.jpg, 1453 x 1468) with its PlayStation logo lifted off the red ground,
//   cropped to the 123 x 103.5 mm window above the PAL band. The handprints sit a little low so the PAL logo box clears
//   the left hand's little finger.
// disc-art.png: the Japanese disc (scans/jp-D.png) with every printed mark lifted off the red (the logo block at the
//   left, the publisher logo, the hub ring and the rim), keeping the "A G A I N" arc; the silver Linda³ logo is moved
//   to the right of the hub, opposite the PAL logo box, clear of the publisher logo at the lower right.
// linda-silver.png: that silver logo keyed off the red.
import { run } from './run.mjs';
await run({ F: 'scans/jp-F.jpg', D: 'scans/jp-D.png' }, async ({ F, D }, H) => {
  const R = {};
  {
    const W = F.width, Ht = F.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(F, 0, 0);
    const id = x.getImageData(0, 0, W, Ht), d = id.data, m = new Uint8Array(W * Ht);
    for (let y = 18; y < 232; y++) for (let X = 1222; X < W; X++) m[y * W + X] = 1;
    H.fill(d, W, Ht, m, { grain: 9, soft: 3 }); x.putImageData(id, 0, 0);
    const oh = Math.round(W * 103.5 / 123), o = H.canvas(W, oh); o.getContext('2d').drawImage(c, 0, -120); R['front.png'] = o.toDataURL('image/png');
  }
  {
    const W = D.width, Ht = D.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.fillStyle = '#d42a22'; x.fillRect(0, 0, W, Ht); x.drawImage(D, 0, 0);
    const id = x.getImageData(0, 0, W, Ht), d = id.data, m = new Uint8Array(W * Ht), cx = W / 2, cy = Ht / 2, R0 = Math.min(W, Ht) / 2;
    const chroma = i => d[i * 4] - Math.max(d[i * 4 + 1], d[i * 4 + 2]);
    // silver logo, keyed before the fill: alpha from how grey the pixel is
    const LX = 780, LY = 1085, LW = 300, LH = 100, lc = H.canvas(LW, LH), lx = lc.getContext('2d'), li = lx.createImageData(LW, LH);
    for (let y = 0; y < LH; y++) for (let X = 0; X < LW; X++) { const i = (y + LY) * W + X + LX, o = (y * LW + X) * 4, a = Math.max(0, Math.min(1, (130 - chroma(i)) / 90)), g = d[i * 4 + 1];
      li.data[o] = li.data[o + 1] = li.data[o + 2] = Math.min(255, g * 1.08 + 8); li.data[o + 3] = Math.round(a * 255); }
    lx.putImageData(li, 0, 0); const logo = H.trim(lc); R['linda-silver.png'] = logo.toDataURL('image/png');
    for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { const i = y * W + X, r = Math.hypot(X - cx, y - cy);
      if (r > R0 * .975 || r < 248) { m[i] = 1; continue }
      if (X > 85 && X < 560 && y > 585 && y < 1030) m[i] = 1;          // logo box, legal text, NTSC J, compact disc
      if (X > 1030 && X < 1190 && y > 595 && y < 830) m[i] = 1;        // publisher logo
      if (X > LX && X < LX + LW && y > LY && y < LY + LH) m[i] = 1;    // the silver logo (moved below)
    }
    H.fill(d, W, Ht, m, { grain: 8, soft: 3 }); x.putImageData(id, 0, 0);
    const o = H.canvas(1400, 1400), ox = o.getContext('2d'); ox.drawImage(c, 0, 0, W, Ht, 0, 0, 1400, 1400);
    // right of the hub: x 80-103 mm, clear of the black ring round the hub (radius 18.1), centred on y 57 mm of the 118 mm disc (1400 px = 120 mm here)
    const k = 1400 / 120, lw = 23 * k, lh = lw * logo.height / logo.width; ox.drawImage(logo, 81 * k, 58 * k - lh / 2, lw, lh);
    R['disc-art.png'] = o.toDataURL('image/png');
  }
  return R;
});
