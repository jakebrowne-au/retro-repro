// Front, disc art, the publisher's name and the back's parchment from the Japanese scans.
// front.png: the front (`launchbox/front.jpg`, 635 x 650) with the Japanese console logo at the top right replaced by
//   the hair and machinery just left of it, mirrored, cut to the window above the PAL band (y 0-534, which leaves out the publisher's
//   logo and small print at the foot) and enlarged twice. The Japanese title logo stays, as on the original.
// disc-art.png: the disc (`launchbox/disc.png`, 1050 px, transparent outside), red with the line art and the title, made
//   square, with its console logo, region box, serial, small print, Compact Disc logo and the publisher's logo rebuilt
//   from the red round them (only the light lettering is taken out where it lies over line art); the rim carried out.
// banpresto.png: the publisher's logo lifted off the disc as white on clear.
// parchment.png: a warm parchment ground like the Japanese back's; the box back.
import { run } from './run.mjs';
await run({ F: 'launchbox/front.jpg', D: 'launchbox/disc.png' }, async ({ F, D }, H) => {
  const R = {};
  { const W = F.width, Ht = F.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(F, 0, 0); const id = x.getImageData(0, 0, W, Ht), d = id.data;
    // the logo lies over grey machinery and the hero's blue hair: the strip of picture just left of it (machinery and
    // hair alike) is mirrored across into its place, which carries both on without a seam at the join
    const X0 = 541, Y1 = 103;
    for (let y = 0; y < Y1; y++) for (let X = X0; X < W; X++) { const sx = 2 * X0 - X - 1, i = (y * W + X) * 4, j = (y * W + sx) * 4; d[i] = d[j]; d[i + 1] = d[j + 1]; d[i + 2] = d[j + 2]; }
    // a few rows below are blended so the hair runs on into the original
    for (let y = Y1; y < Y1 + 6; y++) { const t = (y - Y1 + 1) / 7; for (let X = X0; X < W; X++) { const sx = 2 * X0 - X - 1, i = (y * W + X) * 4, j = (y * W + sx) * 4; for (let q = 0; q < 3; q++) d[i + q] = d[j + q] * (1 - t) + d[i + q] * t; } }
    x.putImageData(id, 0, 0);
    const y0 = 0, wh = 534, s = 2, o = H.canvas(W * s, wh * s), ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(c, 0, y0, W, wh, 0, 0, W * s, wh * s);
    R['front.png'] = o.toDataURL('image/png'); }
  { const Wd = D.width, Hd = D.height, c = H.canvas(Wd, Hd), x = c.getContext('2d'); x.drawImage(D, 0, 0); const id = x.getImageData(0, 0, Wd, Hd), d = id.data;
    let x0 = Wd, x1 = 0, y0 = Hd, y1 = 0; for (let y = 0; y < Hd; y++) for (let X = 0; X < Wd; X++) if (d[(y * Wd + X) * 4 + 3] > 128) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    // the publisher's logo first, from the untouched disc (x 755-915, y 500-590): light parts white, dark parts clear
    { const bx = 755, by = 500, w = 160, h = 90, k = 3, t = H.canvas(w * k, h * k), tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.drawImage(c, bx, by, w, h, 0, 0, w * k, h * k);
      const td = tx.getImageData(0, 0, w * k, h * k), q = td.data; for (let i = 0; i < w * h * k * k; i++) { const r = q[i * 4], g = q[i * 4 + 1], b = q[i * 4 + 2], lo = Math.min(r, g, b), a = Math.max(0, Math.min(1, (lo - 110) / 60)); q[i * 4] = q[i * 4 + 1] = q[i * 4 + 2] = 255; q[i * 4 + 3] = Math.round(a * 255); }
      tx.putImageData(td, 0, 0); R['banpresto.png'] = H.trim(t).toDataURL('image/png'); }
    const full = new Uint8Array(Wd * Hd), ink = new Uint8Array(Wd * Hd), box = (m, a, b, c2, e) => { for (let y = b; y < e; y++) for (let X = a; X < c2; X++) m[y * Wd + X] = 1; };
    box(full, 68, 448, 236, 612); box(full, 68, 636, 236, 662); box(full, 750, 496, 920, 594); box(full, 250, 674, 356, 728);
    const inkBox = new Uint8Array(Wd * Hd); box(inkBox, 240, 450, 404, 486); box(inkBox, 240, 512, 404, 606); box(inkBox, 240, 610, 400, 660); box(inkBox, 250, 674, 356, 726); box(inkBox, 740, 592, 956, 634);
    for (let i = 0; i < Wd * Hd; i++) if (inkBox[i]) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; const pink = r > 160 && g < 120 && b < 160 && r - g > 90; if (!pink && (r + g + b) / 3 > 75) ink[i] = 1; }
    const inkD = H.dil(ink, Wd, Hd, 3); for (let i = 0; i < Wd * Hd; i++) if (!inkBox[i]) inkD[i] = 0;
    const mask = new Uint8Array(Wd * Hd); for (let i = 0; i < Wd * Hd; i++) mask[i] = full[i] || inkD[i];
    // the fill learns from the red only: line art, the hole and the rim are masked in the copy too
    const S = Math.max(x1 - x0, y1 - y0) + 1, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, f = new Uint8ClampedArray(d), m2 = new Uint8Array(mask);
    for (let i = 0; i < Wd * Hd; i++) { const r = Math.hypot(i % Wd - cx, Math.floor(i / Wd) - cy), lum = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3; const R0 = d[i * 4], G0 = d[i * 4 + 1], B0 = d[i * 4 + 2], pink = R0 > 160 && G0 < 120 && B0 < 160 && R0 - G0 > 90; if (r < 120 || r > S * .485 || d[i * 4 + 3] < 250 || !pink) m2[i] = 1; }
    H.fill(f, Wd, Hd, m2, { grain: 8, soft: 3 }); for (let i = 0; i < Wd * Hd; i++) if (mask[i]) for (let q = 0; q < 3; q++) d[i * 4 + q] = f[i * 4 + q];
    const r0 = S * .482, out = H.canvas(S, S), ox = out.getContext('2d'), od = ox.createImageData(S, S), q = od.data, h0 = S / 2;
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) { const dx = X - h0, dy = y - h0, r = Math.hypot(dx, dy), i = (y * S + X) * 4; let sx = cx + dx, sy = cy + dy;
      if (r > r0) { sx = cx + dx * r0 / r; sy = cy + dy * r0 / r; } const j = (Math.round(sy) * Wd + Math.round(sx)) * 4; q[i] = d[j]; q[i + 1] = d[j + 1]; q[i + 2] = d[j + 2]; q[i + 3] = 255; }
    ox.putImageData(od, 0, 0); R['disc-art.png'] = out.toDataURL('image/png'); }
  { const W = 1600, Ht = 1400, c = H.canvas(W, Ht), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, Ht); g.addColorStop(0, '#f1e5c8'); g.addColorStop(1, '#e3d0a4'); x.fillStyle = g; x.fillRect(0, 0, W, Ht);
    let s = 13; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 1400; i++) { const bx = rnd() * W, by = rnd() * Ht, r = 20 + rnd() * 120, rg = x.createRadialGradient(bx, by, 0, bx, by, r); rg.addColorStop(0, `rgba(160,120,60,${.03 + rnd() * .05})`); rg.addColorStop(1, 'rgba(160,120,60,0)'); x.fillStyle = rg; x.fillRect(bx - r, by - r, 2 * r, 2 * r); }
    x.strokeStyle = 'rgba(110,80,40,.12)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 9000; i++) { const fx = rnd() * W, fy = rnd() * Ht, a = rnd() * 7, l = 4 + rnd() * 14; x.moveTo(fx, fy); x.lineTo(fx + Math.cos(a) * l, fy + Math.sin(a) * l); } x.stroke();
    const v = x.createRadialGradient(W / 2, Ht / 2, Ht * .3, W / 2, Ht / 2, Ht * .85); v.addColorStop(0, 'rgba(120,80,30,0)'); v.addColorStop(1, 'rgba(120,80,30,.28)'); x.fillStyle = v; x.fillRect(0, 0, W, Ht);
    R['parchment.png'] = c.toDataURL('image/png'); }
  return R;
});
