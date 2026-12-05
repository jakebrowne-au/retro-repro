// Front, logo and disc art from the Japanese PlayStation release and Akira Toriyama's cover illustration.
// logo.png: the English title logo, DRAGON QUEST IV Chapters of the Chosen (`launchbox/logo-chosen.jpg`, 7560 px, on
//   white), lifted off its white ground at 2400 px and outlined in white.
// front.png: the window above the PAL band (123 x 103.5 mm, 2000 px across), laid out as the 2001 Japanese front is: a
//   pale silver ground, the title logo across the top and Toriyama's framed illustration below it, running off the
//   foot (`launchbox/toriyama-frame.jpg`, 2637 px, the cover picture on white, multiplied onto the ground so the white
//   drops out and the hero, his sword and the dragon break out of the frame as on the box). The logo is baked
//   in from logo.png; logo.png is also the title on the box back and the manual.
// disc-art.png: the 2001 disc (`psxdc/D.jpg`, 1495 x 1476), silver with the logo and the dragon printed in red, made
//   round and square (the scan is very slightly oval), with its console logo, region box, small print and Compact Disc
//   logo rebuilt from the silver around them. The photo's rim is replaced by the silver carried out to the corners.
import { run } from './run.mjs';
await run({ L: 'launchbox/logo-chosen.jpg', T: 'launchbox/toriyama-frame.jpg', D: 'psxdc/D.jpg' }, async ({ L, T, D }, H) => {
  const R = {};
  // logo: content x 400-7230, y 300-5100 of the 7560 x 5500 file
  let logo; { const sx = 360, sy = 260, sw = 6920, sh = 4880, w = 2400, h = Math.round(w * sh / sw), c = H.canvas(w + 40, h + 40), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(L, sx, sy, sw, sh, 20, 20, w, h);
    H.keyWhite(x, c.width, c.height, { min: 236, chroma: 22 }); logo = H.outline(H.trim(c), 10); R['logo.png'] = logo.toDataURL('image/png'); }
  // front
  { const W = 2000, Ht = Math.round(W * 103.5 / 123), c = H.canvas(W, Ht), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, Ht); g.addColorStop(0, '#eceef1'); g.addColorStop(.55, '#d6d9df'); g.addColorStop(1, '#c3c7cf'); x.fillStyle = g; x.fillRect(0, 0, W, Ht);
    // soft light streaks running down to the right, as on the Japanese front's silver
    x.save(); x.globalAlpha = .2; for (let i = -6; i < 14; i++) { const x0 = i * 190; const sg = x.createLinearGradient(x0, 0, x0 + 120, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.9)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = sg; x.beginPath(); x.moveTo(x0, 0); x.lineTo(x0 + 120, 0); x.lineTo(x0 + 120 + Ht * .55, Ht); x.lineTo(x0 + Ht * .55, Ht); x.closePath(); x.fill(); } x.restore();
    let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const id = x.getImageData(0, 0, W, Ht); for (let i = 0; i < W * Ht; i++) { const n = (rnd() - .5) * 6; for (let k = 0; k < 3; k++) id.data[i * 4 + k] += n; } x.putImageData(id, 0, 0);
    // the illustration: content x 380-2430, y 50-1484 of the 2637 x 1484 file, 1880 px across, sat on the foot
    const ax = 380, ay = 50, aw = 2050, ah = 1434, dw = 1880, dh = Math.round(dw * ah / aw), dx = Math.round((W - dw) / 2), dy = Ht - dh;
    x.globalCompositeOperation = 'multiply'; x.drawImage(T, ax, ay, aw, ah, dx, dy, dw, dh); x.globalCompositeOperation = 'source-over';
    // the title logo across the top, clear of the console badge at the top left, over the top of the frame as the sword
    // tip and the wings are
    { const lh = 660, lw = Math.round(lh * logo.width / logo.height), lx = 1090 - lw / 2, ly = 22; x.drawImage(logo, lx, ly, lw, lh); }
    R['front.png'] = c.toDataURL('image/png'); }
  // disc: the printed disc spans x 32-1455, y 30-1441 of the scan
  { const S = 1423, c = H.canvas(S, S), x = c.getContext('2d'); x.drawImage(D, 32, 30, 1423, 1411, 0, 0, S, S); const id = x.getImageData(0, 0, S, S), d = id.data, ky = S / 1411;
    // the console logo and region box are rebuilt whole; in the small print and the Compact Disc logo only the grey ink
    // is taken out, so the red lines of the dragon's wing that run under them stay. The fill learns only from the silver.
    const mask = new Uint8Array(S * S), inside = (X, y, a, b, c2, e) => X >= a - 32 && X < c2 - 32 && y >= (b - 30) * ky && y < (e - 30) * ky;
    const red = i => d[i * 4] - d[i * 4 + 1] > 38, ink = i => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return r - g < 38 && Math.max(r, g, b) - Math.min(r, g, b) < 60 && (r + g + b) / 3 < 200; };
    const inkOnly = new Uint8Array(S * S);
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) { const i = y * S + X;
      if (inside(X, y, 108, 612, 324, 792) || inside(X, y, 104, 832, 324, 884)) mask[i] = 1;
      else if ((inside(X, y, 108, 792, 324, 832) || inside(X, y, 322, 606, 588, 772) || inside(X, y, 318, 772, 350, 856) || inside(X, y, 322, 862, 524, 1018)) && ink(i)) inkOnly[i] = 1; }
    // FOR JAPAN ONLY / MADE IN JAPAN run across the wing: there, grey mixed into the pink counts as ink too
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) { const i = y * S + X; if (!inside(X, y, 330, 862, 600, 912)) continue; const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      if (r - g < 75 && (r + g + b) / 3 < 212) inkOnly[i] = 1; }
    const grown = H.dil(inkOnly, S, S, 2); for (let i = 0; i < S * S; i++) if (grown[i] && (!red(i) || inkOnly[i])) mask[i] = 1;
    const f = new Uint8ClampedArray(d), m2 = new Uint8Array(mask), c0 = S / 2; for (let i = 0; i < S * S; i++) { const r = Math.hypot(i % S - c0, Math.floor(i / S) - c0); if (r < 130 || r > S * .49 || red(i)) m2[i] = 1; }
    H.fill(f, S, S, m2, { grain: 5, soft: 2 }); for (let i = 0; i < S * S; i++) if (mask[i]) for (let q = 0; q < 3; q++) d[i * 4 + q] = f[i * 4 + q];
    // where those words lay over the wing, the gap is filled from the wing itself, and the wing's dot screen, copied from
    // 24 px further along it, is laid back over
    { const w = new Uint8ClampedArray(d), m3 = new Uint8Array(S * S), wing = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) if (mask[i] && inside(i % S, Math.floor(i / S), 330, 862, 600, 912)) { m3[i] = 1; wing[i] = 1; }
      const orig = new Uint8ClampedArray(d); H.fill(w, S, S, m3, { grain: 0, soft: 1 });
      for (let i = 0; i < S * S; i++) if (wing[i]) { const near = [i - 24 * S - 24, i + 24 * S + 24, i - 30, i + 30].find(j => j >= 0 && j < S * S && !m3[j] && red(j)); const pink = w[i * 4] - w[i * 4 + 1] > 38;
        for (let q = 0; q < 3; q++) d[i * 4 + q] = pink && near !== undefined ? orig[near * 4 + q] : w[i * 4 + q]; } }
    // the clear hub: the scan's own ring and hole sit inside the clear zone the renderer draws (radius 0.31 of the disc),
    // so that zone is laid flat in the silver just outside it
    { let rs = 0, gs = 0, bs = 0, n = 0; for (let t = 0; t < 360; t += 3) { const a = t * Math.PI / 180, X = Math.round(c0 + Math.cos(a) * S * .17), y = Math.round(c0 + Math.sin(a) * S * .17), j = (y * S + X) * 4; if (red(y * S + X)) continue; rs += d[j]; gs += d[j + 1]; bs += d[j + 2]; n++; }
      for (let i = 0; i < S * S; i++) { const r = Math.hypot(i % S - c0, Math.floor(i / S) - c0) / S; if (r < .158) { const t = Math.max(0, Math.min(1, (.158 - r) / .006)); d[i * 4] = d[i * 4] * (1 - t) + rs / n * t; d[i * 4 + 1] = d[i * 4 + 1] * (1 - t) + gs / n * t; d[i * 4 + 2] = d[i * 4 + 2] * (1 - t) + bs / n * t; } } }
    const r0 = S * .488, out = H.canvas(S, S), ox = out.getContext('2d'), od = ox.createImageData(S, S), q = od.data;
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) { const ddx = X - c0, ddy = y - c0, r = Math.hypot(ddx, ddy), i = (y * S + X) * 4; let sx = X, sy = y;
      if (r > r0) { sx = Math.round(c0 + ddx * r0 / r); sy = Math.round(c0 + ddy * r0 / r); } const j = (sy * S + sx) * 4; q[i] = d[j]; q[i + 1] = d[j + 1]; q[i + 2] = d[j + 2]; q[i + 3] = 255; }
    ox.putImageData(od, 0, 0); R['disc-art.png'] = out.toDataURL('image/png'); }
  return R;
});
