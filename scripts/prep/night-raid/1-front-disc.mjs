// Front art, disc art and the publisher logo from the Japanese scans (art/psxdc/).
// front.png: the Japanese front (psxdc/F-ALL.jpg, 1422 px square) cropped to the 123 x 103.5 mm window above the PAL
//   band, from the top, which keeps the title where it was. The Japanese console logo at the top right is replaced by
//   the streaks beside it, copied across and blended in (the streaks run nearly level, so they carry on unbroken).
// takumi.png: the publisher logo, white, lifted off the back's purple ground by its lightness.
// disc-art.png: the Japanese disc (psxdc/D-ALL.jpg), a silver one-colour print of the cover art with the title at the
//   foot. The printed marks on the left (console logo, region box, serial and small print, disc logo) and the
//   publisher logo on the right are rebuilt from the print around them, and the hub hole is filled, so the renderer's
//   own marks and hub go on top.
import { run } from './run.mjs';
await run({ F: 'psxdc/F-ALL.jpg', B: 'psxdc/B-ALL.jpg', D: 'psxdc/D-ALL.jpg' }, async ({ F, B, D }, H) => {
  const R = {};
  {
    const S = F.width, OW = S, OH = Math.round(S * 103.5 / 123), o = H.canvas(OW, OH), x = o.getContext('2d');
    x.drawImage(F, 0, 0, S, OH, 0, 0, OW, OH);
    // the console logo's black box: x 1180-1422, y 16-240 on the 1422 px scan (scaled for other sizes)
    const k = S / 1422, bx = Math.round(1176 * k), by = Math.round(14 * k), bw = OW - bx, bh = Math.round(230 * k);
    const src = H.canvas(bw, bh), sx = src.getContext('2d'); sx.drawImage(o, bx - bw, by, bw, bh, 0, 0, bw, bh);
    // feather the copy's left edge into what is there
    const g = sx.createLinearGradient(0, 0, 40 * k, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
    sx.globalCompositeOperation = 'destination-in'; sx.fillStyle = g; sx.fillRect(0, 0, bw, bh);
    const vg = sx.createLinearGradient(0, 0, 0, bh); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.08, '#000'); vg.addColorStop(.92, '#000'); vg.addColorStop(1, 'rgba(0,0,0,0)');
    sx.fillStyle = vg; sx.fillRect(0, 0, bw, bh);
    x.drawImage(src, bx - 30 * k, by); x.drawImage(src, bx + bw - 90 * k, by); // twice, to reach the edge
    R['front.png'] = o.toDataURL('image/png');
  }
  {
    // from the back (psxdc/B-ALL.jpg, 1620 px wide), where it sits on a smooth purple ground: x 655-905, y 1042-1155
    const k = B.width / 1620, cx = Math.round(655 * k), cy = Math.round(1042 * k), cw = Math.round(250 * k), ch = Math.round(113 * k);
    const c = H.canvas(cw, ch), x = c.getContext('2d'); x.drawImage(B, cx, cy, cw, ch, 0, 0, cw, ch);
    const id = x.getImageData(0, 0, cw, ch), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const mn = Math.min(d[i], d[i + 1], d[i + 2]), ch = Math.max(d[i], d[i + 1], d[i + 2]) - mn, a = Math.max(0, Math.min(1, (mn - 160) / 60)) * Math.max(0, Math.min(1, (90 - ch) / 30));
      d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * 255); }
    // the ground's halftone leaves stray light dots: drop any pixel with few lit neighbours
    const al = new Uint8Array(cw * ch); for (let i = 0; i < cw * ch; i++) al[i] = d[i * 4 + 3];
    for (let y = 0; y < ch; y++) for (let X = 0; X < cw; X++) { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = X + dx; if (yy >= 0 && xx >= 0 && yy < ch && xx < cw && al[yy * cw + xx] > 128) n++; }
      if (n < 4) d[(y * cw + X) * 4 + 3] = 0; }
    x.putImageData(id, 0, 0); R['takumi.png'] = H.trim(c).toDataURL('image/png');
  }
  {
    const W = D.width, Ht = D.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(D, 0, 0);
    // positions on the 1462 px scan: marks x 105-575, y 625-1060; publisher logo x 1050-1330, y 662-860; hub at (731, 736)
    const id = x.getImageData(0, 0, W, Ht), d = id.data, k = W / 1462, m = new Uint8Array(W * Ht);
    const box = (x0, y0, x1, y1) => { for (let y = Math.round(y0 * k); y < y1 * k; y++) for (let X = Math.round(x0 * k); X < x1 * k; X++) m[y * W + X] = 1; };
    box(105, 625, 575, 1060); box(1050, 662, 1330, 860);
    const cx = 731 * k, cy = 736 * k; for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) if (Math.hypot(X - cx, y - cy) < 150 * k) m[y * W + X] = 1;
    // The print runs in long bands slanting up to the right (about 22 degrees), so a masked pixel is rebuilt from the
    // nearest unmasked print on either side along that slant, weighted by distance, with the scan's grain added.
    const ux = Math.cos(-.384), uy = Math.sin(-.384), src = new Uint8ClampedArray(d); let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const at = (X, y) => { X = Math.round(X); y = Math.round(y); return X >= 0 && y >= 0 && X < W && y < Ht && !m[y * W + X] ? (y * W + X) * 4 : -1; };
    for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { if (!m[y * W + X]) continue; const hit = [];
      for (const s2 of [1, -1]) for (let t = 1; t < 700 * k; t++) { const j = at(X + s2 * ux * t, y + s2 * uy * t); if (j >= 0) { hit.push([j, t]); break; } }
      if (!hit.length) continue; const tw = hit.reduce((a, h) => a + 1 / h[1], 0), n = (rnd() - .5) * 26, i = (y * W + X) * 4;
      for (let q = 0; q < 3; q++) d[i + q] = hit.reduce((a, h) => a + src[h[0] + q] / h[1], 0) / tw + n; }
    x.putImageData(id, 0, 0);
    R['disc-art.png'] = c.toDataURL('image/png');
  }
  return R;
});
