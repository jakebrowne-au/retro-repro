// Grounds and pictures for the manual and the back.
// sky.png: the deep blue mottled sky of the Japanese inlay (psxdc/I-ALL.jpg) with its fighters' silhouettes, the
//   SHADOW STRUGGLE lettering and the small print rebuilt from the sky around them, softened: the manual's title bands
//   and the box back.
// lineup.png: the same sky with the silhouettes kept (only the lettering and small print taken out): the manual's back
//   page.
// portraits.png: the strip of seven fighters' portraits along the top of the Japanese back (psxdc/B-ALL.jpg), as
//   printed, in their white frames.
// face-<name>.png: the eight fighters' faces from the player select screen (psxdc/ss2.jpg), in its order: Kei, Bobby,
//   Chiaki, Han Fei Lan, Harry, Mark, Reymond, Neil; enlarged four times for the manual's fighter list.
import { run } from './run.mjs';
await run({ I: 'psxdc/I-ALL.jpg', B: 'psxdc/B-ALL.jpg', S: 'psxdc/ss2.jpg' }, async ({ I, B, S }, H) => {
  const R = {};
  {
    const W = I.width, Ht = I.height, k = W / 1400, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(I, 0, 0);
    const id = x.getImageData(0, 0, W, Ht), d = id.data, bl = H.canvas(W, Ht), bx = bl.getContext('2d'); bx.filter = 'blur(14px)'; bx.drawImage(I, 0, 0);
    const bd = bx.getImageData(0, 0, W, Ht).data, lum = (a, i) => (a[i] + a[i + 1] + a[i + 2]) / 3;
    const inBox = (X, y, [x0, y0, x1, y1]) => X >= x0 * k && X < x1 * k && y >= y0 * k && y < y1 * k;
    // lettering: SHADOW STRUGGLE (dark, x 340-1060, y 680-740) and the small print (light, x 40-960, y 1210-1360)
    const text = new Uint8Array(W * Ht), sil = new Uint8Array(W * Ht);
    for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { const i = y * W + X, v = lum(d, i * 4), b = lum(bd, i * 4);
      if (inBox(X, y, [340, 670, 1060, 750]) && v < b - 14) text[i] = 1;
      else if (inBox(X, y, [40, 1205, 960, 1365]) && v > b + 30) text[i] = 1;
      else if (y > Ht - 30 * k && v > b + 40) text[i] = 1; // a mark on the scan's bottom edge
      // the silhouettes are near black, far darker than the sky
      if (v < 40 && (inBox(X, y, [190, 260, 1220, 650]) || inBox(X, y, [180, 760, 1260, 1130]))) sil[i] = 1; }
    const base = new Uint8ClampedArray(d);
    H.fill(d, W, Ht, H.dil(text, W, Ht, Math.round(4 * k)), { grain: 6, soft: 3 }); x.putImageData(id, 0, 0);
    const e = Math.round(14 * k), soft = (src, b) => { const o = H.canvas(W - 2 * e, Ht - 2 * e), ox = o.getContext('2d'); ox.filter = `blur(${b}px)`; ox.drawImage(src, -e, -e); return o; };
    R['lineup.png'] = soft(c, 1.5).toDataURL('image/png');
    const both = new Uint8Array(W * Ht); for (let i = 0; i < W * Ht; i++) both[i] = text[i] || sil[i];
    d.set(base); H.fill(d, W, Ht, H.dil(both, W, Ht, Math.round(8 * k)), { grain: 6, soft: 6 }); x.putImageData(id, 0, 0);
    R['sky.png'] = soft(c, 5).toDataURL('image/png');
  }
  {
    // the strip x 214-1276, y 22-226 on the 1622 px back
    const k = B.width / 1622, sx = Math.round(214 * k), sy = Math.round(22 * k), sw = Math.round(1062 * k), sh = Math.round(204 * k);
    const c = H.canvas(sw, sh); c.getContext('2d').drawImage(B, sx, sy, sw, sh, 0, 0, sw, sh); R['portraits.png'] = c.toDataURL('image/png');
  }
  {
    const names = ['kei', 'bobby', 'chiaki', 'han', 'harry', 'mark', 'reymond', 'neil'], xs = [17, 52, 89, 126, 163, 201, 238, 275], z = 4;
    names.forEach((n, i) => { const c = H.canvas(30 * z, 37 * z), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(S, xs[i], 182, 30, 37, 0, 0, 30 * z, 37 * z); R[`face-${n}.png`] = c.toDataURL('image/png'); });
  }
  return R;
});
