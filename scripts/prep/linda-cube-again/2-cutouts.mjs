// Cut-outs and grounds.
// character.png: Ken, Linda and the ark's animals (scans/art-ark.jpg, the art book spread) keyed off the white page,
//   with the art book's page numbers taken out first.
// portrait-ken.png, portrait-linda.png: head crops of character.png for Who's who.
// title-logo.png: the clean title logo (scans/clear-logo.png, black with the katakana) outlined in white, for red grounds.
// title-logo-white.png: the same logo in white, for dark grounds.
// handprint.png: the two handprints keyed off the front's red as white on transparent (the logo's letters leave gaps,
//   which read as the print's own breaks at the faint strengths it is used at).
// back-bg.png: the back's red ground, taken from the front, darkening towards the foot, with the handprints large and faint.
import { run } from './run.mjs';
await run({ K: 'scans/art-ark.jpg', L: 'scans/clear-logo.png', F: 'front.png' }, async ({ K, L, F }, H) => {
  const R = {};
  let ch;
  {
    const W = K.width, Ht = K.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(K, 0, 0);
    x.fillStyle = '#fff'; x.fillRect(0, 850, 80, 62); x.fillRect(1195, 850, 85, 62);
    H.keyWhite(x, W, Ht, { min: 222, chroma: 30 }); ch = H.trim(c); R['character.png'] = ch.toDataURL('image/png');
    const crop = (sx, sy, s) => { const o = H.canvas(300, 300); o.getContext('2d').drawImage(c, sx, sy, s, s, 0, 0, 300, 300); return o.toDataURL('image/png') };
    R['portrait-ken.png'] = crop(150, 50, 150); R['portrait-linda.png'] = crop(285, 118, 140);
  }
  {
    const lo = H.outline(L, 14); R['title-logo.png'] = H.trim(lo).toDataURL('image/png');
    const w = H.canvas(L.width, L.height), wx = w.getContext('2d'); wx.drawImage(L, 0, 0); wx.globalCompositeOperation = 'source-in'; wx.fillStyle = '#fff'; wx.fillRect(0, 0, w.width, w.height);
    R['title-logo-white.png'] = w.toDataURL('image/png');
  }
  {
    const W = F.width, Ht = F.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(F, 0, 0);
    const id = x.getImageData(0, 0, W, Ht), d = id.data, N = W * Ht, hand = new Uint8Array(N), dark = new Uint8Array(N), al = new Float32Array(N);
    for (let i = 0; i < N; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; al[i] = Math.max(0, Math.min(1, (Math.min(g, b) - 70) / 120)) * (r > 150 ? 1 : 0); hand[i] = al[i] > .5; dark[i] = r < 110 && g < 110 && b < 110; }
    // square dilate/erode by running counts, for a closing that fills the letters lying across the palms
    const box = (src, rad, keep) => { const t = new Uint8Array(N), o = new Uint8Array(N);
      for (let y = 0; y < Ht; y++) { let n = 0; for (let X = -rad; X < W; X++) { if (X + rad < W && src[y * W + X + rad] === keep) n++; if (X - rad - 1 >= 0 && src[y * W + X - rad - 1] === keep) n--; if (X >= 0) t[y * W + X] = n > 0 ? keep : 1 - keep; } }
      for (let X = 0; X < W; X++) { let n = 0; for (let y = -rad; y < Ht; y++) { if (y + rad < Ht && t[(y + rad) * W + X] === keep) n++; if (y - rad - 1 >= 0 && t[(y - rad - 1) * W + X] === keep) n--; if (y >= 0) o[y * W + X] = n > 0 ? keep : 1 - keep; } } return o; };
    const closed = box(box(hand, 48, 1), 48, 0);
    // the letters lying across the palms are rebuilt from the print around them (alpha treated as a grey image), so the
    // palms read whole; dark ink outside the closed hand (the L's foot, the 3) is simply left out
    const ga = new Uint8ClampedArray(N * 4), lm = new Uint8Array(N);
    for (let i = 0; i < N; i++) { ga[i * 4] = ga[i * 4 + 1] = ga[i * 4 + 2] = al[i] * 255; lm[i] = dark[i] && closed[i]; }
    H.fill(ga, W, Ht, H.dil(lm, W, Ht, 3), { grain: 60, soft: 2 });
    for (let i = 0; i < N; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; d[i * 4 + 3] = closed[i] || al[i] > 0 ? ga[i * 4] : 0; }
    x.putImageData(id, 0, 0); const hp = H.trim(c); R['handprint.png'] = hp.toDataURL('image/png');
    // red ground: the front with the handprints and logo rebuilt from the red around them
    const s2 = H.canvas(W, Ht), sx = s2.getContext('2d'); sx.drawImage(F, 0, 0); const sd = sx.getImageData(0, 0, W, Ht), m = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const r = sd.data[i * 4], g = sd.data[i * 4 + 1]; if (!(r > 170 && g < 120)) m[i] = 1; }
    H.fill(sd.data, W, Ht, H.dil(m, W, Ht, 6), { grain: 10, soft: 2 }); sx.putImageData(sd, 0, 0);
    const BW = 1600, BH = 1520, b = H.canvas(BW, BH), bx = b.getContext('2d'), k = BH / Ht; bx.drawImage(s2, (BW - W * k) / 2, 0, W * k, BH);
    bx.save(); bx.globalAlpha = .16; bx.translate(BW * .6, BH * .62); bx.rotate(-.12); const hw = BW * 1.1, hh = hw * hp.height / hp.width; bx.drawImage(hp, -hw / 2, -hh / 2, hw, hh); bx.restore();
    const g = bx.createLinearGradient(0, 0, 0, BH); g.addColorStop(0, 'rgba(60,0,0,0)'); g.addColorStop(.55, 'rgba(60,0,0,.08)'); g.addColorStop(1, 'rgba(50,0,0,.42)');
    bx.fillStyle = g; bx.fillRect(0, 0, BW, BH); R['back-bg.png'] = b.toDataURL('image/png');
  }
  return R;
});
