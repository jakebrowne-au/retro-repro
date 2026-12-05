// Front, disc art, the publisher's name and the back's starfield from the Japanese scans.
// front.png: the front (`launchbox/front.jpg`, 1200 px) cut to the window above the PAL band (x 0-1200, y 140-1150).
//   The title logo on the scan sits where the PAL console badge goes, so it is taken off (rebuilt from the black of
//   space around it) with the console logo at the top right, and `launchbox/clear-logo.png` (the same logo, 1200 px,
//   transparent) is laid back in a little smaller and further right, clear of the badge.
// disc-art.png: the disc (`launchbox/disc.png`, 785 x 799, transparent outside), deep blue with the logo and the ship
//   printed faintly, made square, with its console logo, region box, small print, Compact Disc logo and the publisher's
//   name rebuilt from the blue around them; the rim carried out to the corners.
// compile.png: the publisher's name, COMPILE, lifted off the disc in white (without its web address).
// stars.png: a field of stars over black with a soft blue-green glow, like the space on the front; the box back.
import { run } from './run.mjs';
await run({ F: 'launchbox/front.jpg', L: 'launchbox/clear-logo.png', D: 'launchbox/disc.png' }, async ({ F, L, D }, H) => {
  const R = {};
  { const W = 1200, Ht = 1200, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(F, 0, 0, W, Ht); const id = x.getImageData(0, 0, W, Ht), d = id.data;
    const lit = new Uint8Array(W * Ht), inBox = (X, y) => (X >= 150 && X < 1042 && y >= 66 && y < 250) || (X >= 168 && X < 1042 && y >= 250 && y < 446) || (X >= 1000 && X < 1192 && y >= 8 && y < 188);
    for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { const i = y * W + X; if (!inBox(X, y)) continue; const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (Math.max(r, g, b) > 34) lit[i] = 1; }
    const mask = H.dil(lit, W, Ht, 5); for (let i = 0; i < W * Ht; i++) if (mask[i] && !inBox(i % W, Math.floor(i / W))) mask[i] = 0;
    H.fill(d, W, Ht, mask, { grain: 3, soft: 3 }); x.putImageData(id, 0, 0);
    const y0 = 140, wh = 1010, o = H.canvas(W, wh), ox = o.getContext('2d'); ox.drawImage(c, 0, -y0);
    const lw = 820, lh = Math.round(lw * L.height / L.width); ox.drawImage(L, 1200 - 50 - lw, 18, lw, lh);
    R['front.png'] = o.toDataURL('image/png'); }
  // disc
  { const Wd = D.width, Hd = D.height, c = H.canvas(Wd, Hd), x = c.getContext('2d'); x.drawImage(D, 0, 0); const id = x.getImageData(0, 0, Wd, Hd), d = id.data;
    let x0 = Wd, x1 = 0, y0 = Hd, y1 = 0; for (let y = 0; y < Hd; y++) for (let X = 0; X < Wd; X++) if (d[(y * Wd + X) * 4 + 3] > 128) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    // COMPILE first, from the untouched disc (x 312-472, y 706-735)
    { const cx0 = 312, cy0 = 704, w = 160, h = 32, o = H.canvas(w * 3, h * 3), ox = o.getContext('2d'), im = ox.createImageData(w * 3, h * 3);
      const t = H.canvas(w * 3, h * 3), tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.drawImage(c, cx0, cy0, w, h, 0, 0, w * 3, h * 3); const td = tx.getImageData(0, 0, w * 3, h * 3).data;
      for (let i = 0; i < w * h * 9; i++) { const r = td[i * 4], g = td[i * 4 + 1], b = td[i * 4 + 2], a = Math.max(0, Math.min(1, ((r + g) / 2 - 95) / 70)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = Math.round(a * 255); }
      ox.putImageData(im, 0, 0); R['compile.png'] = H.trim(o).toDataURL('image/png'); }
    const mask = new Uint8Array(Wd * Hd), box = (a, b, c2, e) => { for (let y = b; y < e; y++) for (let X = a; X < c2; X++) mask[y * Wd + X] = 1; };
    box(48, 336, 160, 454); box(48, 460, 160, 494); box(172, 336, 304, 456); box(172, 456, 304, 540); box(296, 700, 486, 760);
    const S = Math.max(x1 - x0, y1 - y0) + 1, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, f = new Uint8ClampedArray(d), m2 = new Uint8Array(mask);
    for (let i = 0; i < Wd * Hd; i++) { const r = Math.hypot(i % Wd - cx, Math.floor(i / Wd) - cy); if (r < 75 || r > S * .485 || d[i * 4 + 3] < 250) m2[i] = 1; }
    H.fill(f, Wd, Hd, m2, { grain: 12, soft: 3 }); for (let i = 0; i < Wd * Hd; i++) if (mask[i]) for (let q = 0; q < 3; q++) d[i * 4 + q] = f[i * 4 + q];
    const r0 = S * .482, out = H.canvas(S, S), ox = out.getContext('2d'), od = ox.createImageData(S, S), q = od.data, h0 = S / 2;
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) { const dx = X - h0, dy = y - h0, r = Math.hypot(dx, dy), i = (y * S + X) * 4; let sx = cx + dx, sy = cy + dy;
      if (r > r0) { sx = cx + dx * r0 / r; sy = cy + dy * r0 / r; } const j = (Math.round(sy) * Wd + Math.round(sx)) * 4; q[i] = d[j]; q[i + 1] = d[j + 1]; q[i + 2] = d[j + 2]; q[i + 3] = 255; }
    ox.putImageData(od, 0, 0); R['disc-art.png'] = out.toDataURL('image/png'); }
  // stars
  { const W = 1600, Ht = 1400, c = H.canvas(W, Ht), x = c.getContext('2d'); x.fillStyle = '#020306'; x.fillRect(0, 0, W, Ht);
    const g = x.createRadialGradient(W * .5, Ht * .62, 10, W * .5, Ht * .62, W * .55); g.addColorStop(0, 'rgba(70,170,170,.42)'); g.addColorStop(.35, 'rgba(30,90,120,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Ht);
    let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 2600; i++) { const px = rnd() * W, py = rnd() * Ht, r = rnd() < .94 ? .6 + rnd() * .8 : 1.4 + rnd() * 1.6, a = .35 + rnd() * .65; x.fillStyle = `rgba(${200 + rnd() * 55 | 0},${210 + rnd() * 45 | 0},255,${a})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
    R['stars.png'] = c.toDataURL('image/png'); }
  return R;
});
