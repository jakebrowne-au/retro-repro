// Front art, disc art and the publisher logo from the Japanese scans.
// front.png: the PlayStation front (1600 px square) cropped to the 123 x 103.5 mm window above the PAL band
//   (x 0-1600, y 148-1495, above the pink SHOOTING GAME band). The publisher's plate at the top right sits on the
//   blue Art Nouveau frame, which is mirror-symmetric about the centre, so it is rebuilt from the frame's left side,
//   mirrored; the console logo at the bottom right is replaced by the same clouds from the Saturn front, and the
//   copyright line at the bottom left is rebuilt from the clouds around it.
// konami.png: the publisher's logo lifted off its white plate on the PlayStation front, outlined in white.
// disc-art.png: the Saturn disc (1450 px; the PlayStation disc scan is too small to print), keeping its picture:
//   the publisher's plate is rebuilt column by column from the picture above and below it (the PAL marks sit over it), the dark clear zone round
//   the hub is filled with the clouds, and everything below the picture (the console band and small print) is black.
import { run } from './run.mjs';
await run({ F: 'launchbox/ps-front.jpg', S: 'launchbox/saturn-front.jpg', D: 'launchbox/saturn-disc.png', C: 'clouds.png' }, async ({ F, S, D, C }, H) => {
  const R = {}, k = F.width / 1600, W = F.width, Ht = F.height;
  const c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(F, 0, 0);
  // konami.png first, off the untouched plate (x 1300-1552, y 40-312)
  { const px = Math.round(1300 * k), py = Math.round(40 * k), pw = Math.round(252 * k), ph = Math.round(272 * k), o = H.canvas(pw, ph), ox = o.getContext('2d');
    ox.drawImage(F, px, py, pw, ph, 0, 0, pw, ph); H.keyWhite(ox, pw, ph, { min: 215, chroma: 40 });
    R['konami.png'] = H.outline(H.trim(o), Math.round(5 * k)).toDataURL('image/png'); }
  // the plate: mirrored from the left of the frame (x' = 1600 - x), blended in over a soft edge
  { const x0 = Math.round(1270 * k), y0 = Math.round(12 * k), x1 = Math.round(1584 * k), y1 = Math.round(336 * k), w = x1 - x0, h = y1 - y0;
    const m = H.canvas(w, h), mx = m.getContext('2d'); mx.translate(w, 0); mx.scale(-1, 1); mx.drawImage(F, W - x1, y0, w, h, 0, 0, w, h);
    const mask = H.canvas(w, h), kx = mask.getContext('2d'); kx.filter = `blur(${Math.round(4 * k)}px)`; kx.fillStyle = '#000'; kx.fillRect(9 * k, 9 * k, w - 18 * k, h - 18 * k);
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'destination-in'; mx.drawImage(mask, 0, 0); x.drawImage(m, x0, y0); }
  // the console logo (x 1350-1562, y 1240-1462) and the copyright line (x 0-330, y 1418-1478): push-pull from around
  { const id = x.getImageData(0, 0, W, Ht), mask = new Uint8Array(W * Ht);
    const box = (a, b, cc, d) => { for (let y = Math.round(b * k); y < Math.round(d * k); y++) for (let X = Math.round(a * k); X < Math.min(W, Math.round(cc * k)); X++) mask[y * W + X] = 1; };
    // the copyright line: only its dark letters, so the clouds and the stalk behind stay
    for (let y = Math.round(1418 * k); y < Math.round(1480 * k); y++) for (let X = 0; X < Math.round(330 * k); X++) { const i = (y * W + X) * 4; if (Math.max(id.data[i], id.data[i + 1], id.data[i + 2]) < 120) mask[y * W + X] = 1; }
    const md = H.dil(mask, W, Ht, Math.round(3 * k)); H.fill(id.data, W, Ht, md, { grain: 6, soft: 3 }); x.putImageData(id, 0, 0); }
  // the console logo (x 1353-1560, y 1247-1452): the Saturn front has the same picture with clean clouds there. It is
  // registered onto the PlayStation front (Saturn = 0.865 x PlayStation + (90, -17.3), found by matching the title
  // logo) and cloned in seamlessly: the difference between the two scans round the box is spread smoothly over it
  // (push-pull) and added to the Saturn pixels, so tone and colour meet the PlayStation print at every edge. The
  // Saturn crop stops at PlayStation x 1514, so the last strip is the clouds beside it, mirrored.
  { const sc = .865, ox = 90, oy = -17.3, bx = Math.round(1348 * k), by = Math.round(1244 * k), bx1 = W, by1 = Math.round(1458 * k), xs = Math.round(1508 * k);
    const reg = H.canvas(W, Ht), rx = reg.getContext('2d'); rx.filter = `blur(${(1.4 * k).toFixed(2)}px)`; rx.setTransform(k / sc, 0, 0, k / sc, -ox * k / sc, -oy * k / sc); rx.drawImage(S, 0, 0, 1400, S.height * 1400 / S.width); rx.setTransform(1, 0, 0, 1, 0, 0);
    // past the Saturn crop: the strip beside it, mirrored
    { const w2 = W - xs; rx.filter = 'none'; rx.save(); rx.translate(xs * 2, 0); rx.scale(-1, 1); rx.drawImage(reg, xs - w2, 0, w2, Ht, xs - w2, 0, w2, Ht); rx.restore(); }
    const pd = x.getImageData(0, 0, W, Ht), sd = rx.getImageData(0, 0, W, Ht), p = pd.data, q = sd.data;
    const diff = new Uint8ClampedArray(W * Ht * 4), mask = new Uint8Array(W * Ht);
    for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { const i = y * W + X; if (X >= bx && X < bx1 && y >= by && y < by1) mask[i] = 1;
      for (let c3 = 0; c3 < 3; c3++) diff[i * 4 + c3] = 128 + (p[i * 4 + c3] - q[i * 4 + c3]) / 2; }
    // only a band round the box matters; push-pull spreads it inwards
    H.fill(diff, W, Ht, mask, { grain: 0, soft: 1 });
    for (let y = by; y < by1; y++) for (let X = bx; X < bx1; X++) { const i = y * W + X; for (let c3 = 0; c3 < 3; c3++) p[i * 4 + c3] = q[i * 4 + c3] + (diff[i * 4 + c3] - 128) * 2; }
    x.putImageData(pd, 0, 0); }
  { const o = H.canvas(W, Math.round(1347 * k)); o.getContext('2d').drawImage(c, 0, -Math.round(148 * k)); R['front.png'] = o.toDataURL('image/png'); }
  // the disc
  { const Wd = D.width, kd = Wd / 1450, dc = H.canvas(Wd, Wd), dx = dc.getContext('2d'); dx.drawImage(D, 0, 0);
    const id = dx.getImageData(0, 0, Wd, Wd), d = id.data, mask = new Uint8Array(Wd * Wd), cx = Wd / 2;
    // the plate (x 140-384, y 590-850): each column blended from the picture just above to just below, which keeps the
    // missile's near-upright edges, then a light push-pull pass to soften the seams
    { const y0 = Math.round(588 * kd), y1 = Math.round(852 * kd); for (let X = Math.round(140 * kd); X < Math.round(384 * kd); X++) { const a = (y0 * Wd + X) * 4, b = (y1 * Wd + X) * 4;
      for (let y = y0 + 1; y < y1; y++) { const t = (y - y0) / (y1 - y0), i = (y * Wd + X) * 4; for (let q = 0; q < 3; q++) d[i + q] = d[a + q] * (1 - t) + d[b + q] * t; } } }
    for (let y = Math.round(586 * kd); y < Math.round(592 * kd); y++) for (let X = Math.round(138 * kd); X < Math.round(386 * kd); X++) mask[y * Wd + X] = 1;
    for (let y = Math.round(848 * kd); y < Math.round(854 * kd); y++) for (let X = Math.round(138 * kd); X < Math.round(386 * kd); X++) mask[y * Wd + X] = 1;
    H.fill(d, Wd, Wd, mask, { grain: 4, soft: 2 }); dx.putImageData(id, 0, 0);
    // the clear zone (radius 296 on the 1450 px disc): clouds behind, the picture laid back over with a soft rim
    const zr = 296 * kd, out = H.canvas(Wd, Wd), ox = out.getContext('2d');
    const s = kd; ox.save(); ox.translate(cx, cx); ox.scale(s, s); ox.fillStyle = ox.createPattern(C, 'repeat'); ox.fillRect(-Wd / s, -Wd / s, Wd * 2 / s, Wd * 2 / s); ox.restore();
    const pic = H.canvas(Wd, Wd), px = pic.getContext('2d'); px.drawImage(dc, 0, 0);
    const g = px.createRadialGradient(cx, cx, zr - 6 * kd, cx, cx, zr + 8 * kd); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    px.globalCompositeOperation = 'destination-out'; px.fillStyle = g; px.fillRect(0, 0, Wd, Wd); ox.drawImage(pic, 0, 0);
    // below the picture (y 972 on): black, with the picture's lower edge softened into it
    const by = 972 * kd, bg = ox.createLinearGradient(0, by - 4 * kd, 0, by + 3 * kd); bg.addColorStop(0, 'rgba(14,12,12,0)'); bg.addColorStop(1, 'rgba(14,12,12,1)');
    ox.fillStyle = bg; ox.fillRect(0, by - 4 * kd, Wd, 7 * kd); ox.fillStyle = '#0e0c0c'; ox.fillRect(0, by + 3 * kd, Wd, Wd);
    // the scan's dark outer rim: the picture carried out to the corners by stretching the last clean ring outwards
    const rim = H.canvas(Wd, Wd), rx = rim.getContext('2d'); rx.drawImage(out, 0, 0);
    const rd = rx.getImageData(0, 0, Wd, Wd), r0 = 690 * kd, q = rd.data, src = ox.getImageData(0, 0, Wd, Wd).data;
    for (let y = 0; y < Wd; y++) for (let X = 0; X < Wd; X++) { const ddx = X - cx, ddy = y - cx, r = Math.hypot(ddx, ddy); if (r < r0) continue;
      const sx = Math.round(cx + ddx * r0 / r), sy = Math.round(cx + ddy * r0 / r), j = (sy * Wd + sx) * 4, i = (y * Wd + X) * 4; q[i] = src[j]; q[i + 1] = src[j + 1]; q[i + 2] = src[j + 2]; q[i + 3] = 255; }
    rx.putImageData(rd, 0, 0); R['disc-art.png'] = rim.toDataURL('image/png'); }
  return R;
});
