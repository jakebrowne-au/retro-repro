// Grounds from the Japanese scans.
// clouds.png: the peach clouds and stars of the Saturn back (1609 px wide), from the clean strip at its left edge
//   (x 10-250, y 500-812), mirrored four ways into a tile that repeats without seams; the manual's pages, the box back
//   and the disc's clear zone. clouds-field.png: the tile three by three, the box back's ground.
// nouveau.png: the blue Art Nouveau scrollwork framing the top of the PlayStation front (1600 px), from the panel left
//   of the Medusa (x 330-600, y 40-200), mirrored into a tile; the manual's title bands.
import { run } from './run.mjs';
await run({ B: 'launchbox/saturn-back.jpg', F: 'launchbox/ps-front.jpg' }, async ({ B, F }, H) => {
  const R = {};
  const quad = (im, x0, y0, w, h) => { const o = H.canvas(w * 2, h * 2), x = o.getContext('2d');
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { x.save(); x.translate(sx < 0 ? w * 2 : 0, sy < 0 ? h * 2 : 0); x.scale(sx, sy); x.drawImage(im, x0, y0, w, h, 0, 0, w, h); x.restore(); }
    return o; };
  const kb = B.width / 1609, kf = F.width / 1600;
  const cq = quad(B, Math.round(10 * kb), Math.round(500 * kb), Math.round(240 * kb), Math.round(312 * kb)); R['clouds.png'] = cq.toDataURL('image/png');
  { const f = H.canvas(cq.width * 3, cq.height * 3), fx = f.getContext('2d'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) fx.drawImage(cq, i * cq.width, j * cq.height); R['clouds-field.png'] = f.toDataURL('image/png'); }
  { const w = Math.round(270 * kf), h = Math.round(160 * kf), o = H.canvas(w * 2, h), x = o.getContext('2d');
    x.drawImage(F, Math.round(330 * kf), Math.round(40 * kf), w, h, 0, 0, w, h); x.save(); x.translate(w * 2, 0); x.scale(-1, 1); x.drawImage(F, Math.round(330 * kf), Math.round(40 * kf), w, h, 0, 0, w, h); x.restore();
    R['nouveau.png'] = o.toDataURL('image/png'); }
  return R;
});
