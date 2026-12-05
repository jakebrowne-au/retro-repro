// Front art, disc art and the developer's name from the Japanese scans.
// front.png: the front (1380 x 1398; LaunchBox's scan is of the 2000 Major Wave reissue, whose picture is the same as
//   the 1997 release's) cropped to the 123 x 103.5 mm window above the PAL band (x 0-1380, y 30-1192), which leaves
//   out the reissue's logo and its maker's line at the foot. The console logo at the top right (x 1150-1375,
//   y 28-234) is rebuilt from the smoky sky around it.
// disc-art.png: the 1997 disc (1667 px), pale pink with the picture printed faintly, without its console logo, region
//   box, small print, Compact Disc logo and the developer's and publisher's names (all rebuilt from the picture around
//   them); the title stays. The photo's grey rim is replaced by the picture carried out to the corners.
// seibu.png: the developer's name, セイブ開発, lifted off the disc in white.
import { run } from './run.mjs';
await run({ F: 'launchbox/front.png', D: 'launchbox/disc.png' }, async ({ F, D }, H) => {
  const R = {}, k = F.width / 1380, W = F.width, Ht = F.height;
  { const c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(F, 0, 0); const id = x.getImageData(0, 0, W, Ht), mask = new Uint8Array(W * Ht);
    for (let y = Math.round(26 * k); y < Math.round(236 * k); y++) for (let X = Math.round(1148 * k); X < Math.round(1378 * k); X++) mask[y * W + X] = 1;
    H.fill(id.data, W, Ht, mask, { grain: 22, soft: 6 }); x.putImageData(id, 0, 0);
    const o = H.canvas(W, Math.round(1162 * k)); o.getContext('2d').drawImage(c, 0, -Math.round(30 * k)); R['front.png'] = o.toDataURL('image/png'); }
  const Wd = D.width, kd = Wd / 1667, dc = H.canvas(Wd, Wd), dx = dc.getContext('2d'); dx.drawImage(D, 0, 0);
  const id = dx.getImageData(0, 0, Wd, Wd), d = id.data;
  // seibu.png first, from the untouched disc (x 1180-1572, y 760-850): dark ink to white
  { const x0 = Math.round(1180 * kd), y0 = Math.round(760 * kd), w = Math.round(392 * kd), h = Math.round(90 * kd), o = H.canvas(w, h), ox = o.getContext('2d'), im = ox.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = ((y + y0) * Wd + X + x0) * 4, l = (d[i] + d[i + 1] + d[i + 2]) / 3, a = Math.max(0, Math.min(1, (165 - l) / 60)), j = (y * w + X) * 4;
      im.data[j] = im.data[j + 1] = im.data[j + 2] = 255; im.data[j + 3] = Math.round(a * 255); }
    ox.putImageData(im, 0, 0); R['seibu.png'] = H.trim(o).toDataURL('image/png'); }
  const mask = new Uint8Array(Wd * Wd), box = (a, b, c2, e) => { for (let y = Math.round(b * kd); y < Math.round(e * kd); y++) for (let X = Math.round(a * kd); X < Math.round(c2 * kd); X++) mask[y * Wd + X] = 1; };
  box(120, 695, 410, 1020); box(120, 1000, 400, 1072); box(385, 700, 650, 1080); box(390, 1065, 570, 1155); box(1165, 745, 1600, 912);
  // the high-frequency grain of the picture at the same radius, turned 35 degrees about the hole (or 60, or the other
  // way, whichever lands clear of the patches), is laid back over the smooth fill, so the patches keep the photo's
  // texture without pulling in the rim
  const orig = new Uint8ClampedArray(d), bl = H.canvas(Wd, Wd), blx = bl.getContext('2d'); blx.filter = `blur(${(6 * kd).toFixed(1)}px)`; blx.drawImage(D, 0, 0); const bd = blx.getImageData(0, 0, Wd, Wd).data;
  // the fill works on a copy in which the dark hole and everything past the printed area are unknown too, so their black
  // does not bleed into the patches; only the patches are taken back from it
  { const f = new Uint8ClampedArray(d), m2 = new Uint8Array(mask), c1 = Wd / 2;
    for (let i = 0; i < Wd * Wd; i++) { const r = Math.hypot(i % Wd - c1, Math.floor(i / Wd) - c1); if (r < 175 * kd || r > 790 * kd) m2[i] = 1; }
    H.fill(f, Wd, Wd, m2, { grain: 0, soft: 5 }); for (let i = 0; i < Wd * Wd; i++) if (mask[i]) for (let q = 0; q < 3; q++) d[i * 4 + q] = f[i * 4 + q]; }
  const c0 = Wd / 2, turns = [35, -35, 60, -60].map(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]);
  for (let i = 0; i < Wd * Wd; i++) { if (!mask[i]) continue; const px = i % Wd - c0, py = Math.floor(i / Wd) - c0;
    for (const [co, si] of turns) { const sx = Math.round(c0 + px * co - py * si), sy = Math.round(c0 + px * si + py * co); if (sx < 0 || sy < 0 || sx >= Wd || sy >= Wd) continue; const j = sy * Wd + sx; if (mask[j]) continue;
      for (let q = 0; q < 3; q++) d[i * 4 + q] = Math.max(0, Math.min(255, d[i * 4 + q] + (orig[j * 4 + q] - bd[j * 4 + q]) * .9)); break; } }
  dx.putImageData(id, 0, 0);
  // the rim: everything past radius 785 is the picture at radius 785, carried straight outwards
  const cx = Wd / 2, r0 = 785 * kd, out = H.canvas(Wd, Wd), ox = out.getContext('2d'), od = ox.createImageData(Wd, Wd), q = od.data;
  for (let y = 0; y < Wd; y++) for (let X = 0; X < Wd; X++) { const ddx = X - cx, ddy = y - cx, r = Math.hypot(ddx, ddy), i = (y * Wd + X) * 4;
    let sx = X, sy = y; if (r > r0) { sx = Math.round(cx + ddx * r0 / r); sy = Math.round(cx + ddy * r0 / r); } const j = (sy * Wd + sx) * 4; q[i] = d[j]; q[i + 1] = d[j + 1]; q[i + 2] = d[j + 2]; q[i + 3] = 255; }
  ox.putImageData(od, 0, 0); R['disc-art.png'] = out.toDataURL('image/png');
  return R;
});
