// Cut-outs and grounds.
// wire-vic-viper.png, wire-lord-british.png, wire-jade-knight.png, wire-falchion.png: the four fighters' line drawings
//   from the second inlay page (psxdc/I-2.jpg), each keyed off the black grid by its own colour (cyan, pink, green,
//   lavender), so they print as neon lines on any dark ground.
// ducker-snow.png: the red walkers on snow from the first inlay page (psxdc/I-1.jpg), inside its frame.
// back-bg.png: the back panel's ground: the restored key art (keyart/restored-soares.jpg) darkened towards navy, with
//   the inlay's green grid laid over it, so the copy reads in front of it.
import { run } from './run.mjs';
await run({ I2: 'psxdc/I-2.jpg', I1: 'psxdc/I-1.jpg', KR: 'keyart/restored-soares.jpg' }, async ({ I2, I1, KR }, H) => {
  const R = {};
  {
    const W = I2.width, Ht = I2.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(I2, 0, 0); const src = x.getImageData(0, 0, W, Ht).data;
    const ships = {
      'vic-viper': { box: [548, 32, 1161, 677], is: (r, g, b) => b > r + 40 && g > r + 20 },
      'lord-british': { box: [540, 717, 1161, 1372], is: (r, g, b) => r > g + 60 && b > g + 15 && g < r * .58 },
      'jade-knight': { box: [226, 371, 733, 983], is: (r, g, b) => g > r + 35 && g > b + 35 },
      'falchion': { box: [951, 363, 1590, 991], is: (r, g, b) => r > g + 15 && b > g + 25 && Math.abs(r - b) < 60 && g >= r * .58 },
    };
    for (const [name, s] of Object.entries(ships)) {
      const [x0, y0, x1, y1] = s.box, w = x1 - x0, h = y1 - y0, o = H.canvas(w, h), ox = o.getContext('2d'), im = ox.createImageData(w, h), d = im.data;
      for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = ((y + y0) * W + X + x0) * 4, r = src[i], g = src[i + 1], b = src[i + 2], mx = Math.max(r, g, b), j = (y * w + X) * 4;
        if (!s.is(r, g, b)) continue; const a = Math.max(0, Math.min(1, (mx - 95) / 100)); if (!a) continue;
        const k = 255 / mx; d[j] = r * k; d[j + 1] = g * k; d[j + 2] = b * k; d[j + 3] = a * 255; }
      ox.putImageData(im, 0, 0); R[`wire-${name}.png`] = H.trim(o).toDataURL('image/png');
    }
  }
  {
    const o = H.canvas(800, 612); o.getContext('2d').drawImage(I1, 296, 142, 800, 612, 0, 0, 800, 612); R['ducker-snow.png'] = o.toDataURL('image/png');
  }
  {
    // the back panel left of the black column: about 102 x 122 mm
    const BW = 1700, BH = 2033, o = H.canvas(BW, BH), x = o.getContext('2d'), s = Math.max(BW / KR.width, BH / KR.height), dw = KR.width * s, dh = KR.height * s;
    x.drawImage(KR, (BW - dw) / 2, (BH - dh) / 2, dw, dh);
    x.fillStyle = 'rgba(6,10,40,.5)'; x.fillRect(0, 0, BW, BH);
    const g = x.createLinearGradient(0, 0, 0, BH); g.addColorStop(0, 'rgba(4,6,24,.15)'); g.addColorStop(.45, 'rgba(4,6,24,.35)'); g.addColorStop(1, 'rgba(2,3,14,.85)'); x.fillStyle = g; x.fillRect(0, 0, BW, BH);
    // the inlay's grid: 5 mm squares in a dim green
    const mm = BW / 102; x.strokeStyle = 'rgba(70,170,90,.28)'; x.lineWidth = 2; x.beginPath();
    for (let X = 0; X <= BW; X += 5 * mm) { x.moveTo(X, 0); x.lineTo(X, BH); } for (let y = 0; y <= BH; y += 5 * mm) { x.moveTo(0, y); x.lineTo(BW, y); } x.stroke();
    R['back-bg.png'] = o.toDataURL('image/png');
  }
  return R;
});
