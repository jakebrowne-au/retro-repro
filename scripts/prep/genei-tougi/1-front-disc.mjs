// Front art, disc art, the title logo and the publisher logo from the Japanese scans (art/psxdc/).
// front.png: the Japanese front (psxdc/F-ALL.jpg, 1448 x 1484) cropped to the 123 x 103.5 mm window above the PAL
//   band, from the top, which keeps the title where it was. The Japanese console logo at the top right sits on the dark
//   night sky over the street, and is rebuilt from the sky around it.
// disc-art.png: the Japanese disc (psxdc/D-ALL.jpg, 1438 px), the cover's deep blue with the title and the fighters'
//   silhouettes. The printed marks on the left (console logo, region box, serial and small print, disc logo), the
//   publisher logo and copyright on the right and the hub are rebuilt from the print around them, so the renderer's own
//   marks and hub go on top.
// title-logo.png: the title as the disc prints it (one pale colour on flat blue), lifted off by its lightness, then
//   coloured as the front sets it: white kanji outlined in blue over a purple shadow, SHADOW STRUGGLE in green.
// banpresto.png: the publisher logo from the disc, where it is a pale plate with the name cut out of it; lifted off by
//   its lightness, so the name stays clear and the ground shows through it.
import { run } from './run.mjs';
await run({ F: 'psxdc/F-ALL.jpg', D: 'psxdc/D-ALL.jpg' }, async ({ F, D }, H) => {
  const R = {};
  {
    const S = F.width, OW = S, OH = Math.round(S * 103.5 / 123), o = H.canvas(OW, OH), x = o.getContext('2d');
    x.drawImage(F, 0, 0, S, OH, 0, 0, OW, OH);
    // the console logo's box: x 1212-1400, y 28-232 on the 1448 px scan (masked out to the edge, with its frame)
    const k = S / 1448, id = x.getImageData(0, 0, OW, OH), m = new Uint8Array(OW * OH);
    for (let y = Math.round(18 * k); y < 244 * k; y++) for (let X = Math.round(1204 * k); X < OW; X++) m[y * OW + X] = 1;
    H.fill(id.data, OW, OH, m, { grain: 10, soft: 6 }); x.putImageData(id, 0, 0);
    R['front.png'] = o.toDataURL('image/png');
  }
  const W = D.width, Ht = D.height, k = W / 1438, dc = H.canvas(W, Ht), dx = dc.getContext('2d'); dx.drawImage(D, 0, 0);
  const dd = dx.getImageData(0, 0, W, Ht), d = dd.data;
  // the disc's print is a pale grey: every channel is high, where the blue ground and the black silhouettes keep red low
  const lo = (a, i) => Math.min(a[i], a[i + 1], a[i + 2]), alpha = (i, t) => Math.max(0, Math.min(1, (lo(d, i * 4) - t) / 50)), light = i => lo(d, i * 4) > 80;
  const inBox = (X, y, [x0, y0, x1, y1]) => X >= x0 * k && X < x1 * k && y >= y0 * k && y < y1 * k;
  {
    // title x 290-1180, y 255-525
    const T = [290, 255, 1180, 525], tw = Math.round(890 * k), th = Math.round(270 * k), c = H.canvas(tw, th), x = c.getContext('2d'), id = x.createImageData(tw, th);
    for (let y = 0; y < th; y++) for (let X = 0; X < tw; X++) { const sx = X + Math.round(T[0] * k), sy = y + Math.round(T[1] * k), i = sy * W + sx, a = alpha(i, 80);
      const j = (y * tw + X) * 4; id.data[j] = id.data[j + 1] = id.data[j + 2] = 255; id.data[j + 3] = Math.round(a * 255); }
    // the disc's flecks: dark ones crack the letters (a closing of radius 2 mends them), light ones float free (any
    // patch under 300 px is dropped)
    const al = new Float32Array(tw * th); for (let i = 0; i < tw * th; i++) al[i] = id.data[i * 4 + 3];
    const morph = (src, f) => { const o = new Float32Array(tw * th); for (let y = 0; y < th; y++) for (let X = 0; X < tw; X++) { let v = src[y * tw + X];
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const yy = y + dy, xx = X + dx; if (yy >= 0 && xx >= 0 && yy < th && xx < tw) v = f(v, src[yy * tw + xx]); } o[y * tw + X] = v; } return o; };
    const cl = morph(morph(al, Math.max), Math.min), seen = new Uint8Array(tw * th);
    for (let s0 = 0; s0 < tw * th; s0++) { if (seen[s0] || cl[s0] < 60) continue; const comp = [], st = [s0]; seen[s0] = 1;
      while (st.length) { const i = st.pop(); comp.push(i); const X = i % tw; for (const j of [i - 1, i + 1, i - tw, i + tw]) if (j >= 0 && j < tw * th && !seen[j] && cl[j] >= 60 && Math.abs((j % tw) - X) <= 1) { seen[j] = 1; st.push(j); } }
      if (comp.length < 300) for (const i of comp) cl[i] = 0; }
    for (let i = 0; i < tw * th; i++) { id.data[i * 4 + 3] = cl[i] >= 60 || al[i] > 0 && cl[i] > 0 ? Math.max(al[i], cl[i]) : 0; }
    x.putImageData(id, 0, 0);
    // SHADOW STRUGGLE starts at y 470 on the scan: green below that line
    const split = Math.round((470 - T[1]) * k), g = H.canvas(tw, th), gx = g.getContext('2d'); gx.drawImage(c, 0, 0);
    gx.globalCompositeOperation = 'source-atop'; gx.fillStyle = '#7fd04a'; gx.fillRect(0, split, tw, th - split);
    const kanji = H.canvas(tw, split); kanji.getContext('2d').drawImage(c, 0, 0);
    const blue = H.outline(kanji, Math.round(7 * k), '#2c3fd0'), sh = H.outline(kanji, Math.round(12 * k), '#5a1c8c'), dark = H.outline(g, Math.round(4 * k), '#14143a');
    const pad = Math.round(16 * k), o = H.canvas(tw + pad * 2 + 10, th + pad * 2 + 10), ox = o.getContext('2d');
    ox.drawImage(sh, pad - Math.round(12 * k) - 2 + Math.round(5 * k), pad - Math.round(12 * k) - 2 + Math.round(5 * k));
    ox.drawImage(dark, pad - Math.round(4 * k) - 2, pad - Math.round(4 * k) - 2);
    ox.drawImage(blue, pad - Math.round(7 * k) - 2, pad - Math.round(7 * k) - 2);
    ox.drawImage(g, pad, pad);
    R['title-logo.png'] = H.trim(o).toDataURL('image/png');
  }
  {
    // publisher logo x 1005-1180, y 640-702
    const P = [1005, 640, 1180, 702], pw = Math.round(175 * k), ph = Math.round(62 * k), c = H.canvas(pw, ph), x = c.getContext('2d'), id = x.createImageData(pw, ph);
    for (let y = 0; y < ph; y++) for (let X = 0; X < pw; X++) { const i = (y + Math.round(P[1] * k)) * W + X + Math.round(P[0] * k), a = alpha(i, 80), j = (y * pw + X) * 4;
      id.data[j] = id.data[j + 1] = id.data[j + 2] = 255; id.data[j + 3] = Math.round(a * 255); }
    x.putImageData(id, 0, 0); R['banpresto.png'] = H.trim(c).toDataURL('image/png');
  }
  {
    // marks over plain blue are masked whole: console logo plate and region box x 95-330, y 635-885, serial and small
    // print x 245-565, y 635-862, publisher logo and copyright x 990-1205, y 630-798; the hub at (719, 728). Lower down
    // the print crosses the fighters' silhouettes, so there (x 95-560, y 630-1010) only the pale print is masked.
    const m = new Uint8Array(W * Ht), cx = 719 * k, cy = 728 * k;
    for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { const i = y * W + X;
      if (inBox(X, y, [95, 635, 330, 885]) || inBox(X, y, [245, 635, 565, 862]) || inBox(X, y, [990, 630, 1205, 798]) || Math.hypot(X - cx, y - cy) < 140 * k) m[i] = 1;
      else if ((inBox(X, y, [95, 630, 560, 1010]) || inBox(X, y, [995, 635, 1200, 790])) && light(i)) m[i] = 1; }
    H.fill(d, W, Ht, H.dil(m, W, Ht, Math.round(5 * k)), { grain: 8, soft: 3 }); dx.putImageData(dd, 0, 0);
    R['disc-art.png'] = dc.toDataURL('image/png');
  }
  return R;
});
