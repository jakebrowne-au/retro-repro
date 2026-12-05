// back-ground.png: the box back's ground, as the Japanese back sets it: a pale lavender sky with RAIDEN DX lettered
// across it in tall purple capitals (Anton, from fonts/open, after the back's own lettering), fading to a deeper
// violet at the foot. 1500 x 1300 px, for the PAL back's panel.
import { chromium } from 'playwright';
import fs from 'fs';
const A = 'games/raiden-dx/art/';
const font = 'data:font/woff2;base64,' + fs.readFileSync('fonts/open/anton-latin-400-normal.woff2').toString('base64');
const b = await chromium.launch(), p = await b.newPage();
const url = await p.evaluate(async font => {
  const f = new FontFace('Anton', `url(${font})`); await f.load(); document.fonts.add(f);
  const W = 1500, H = 1300, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d9d4ea'); g.addColorStop(.45, '#c4bde0'); g.addColorStop(1, '#5a4a8e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.font = '400 560px Anton'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
  const t = 'RAIDEN DX', tw = x.measureText(t).width, s = (W * 1.02) / tw; x.save(); x.translate(W / 2, 520); x.scale(s, 1);
  x.fillStyle = 'rgba(96,72,170,.55)'; x.fillText(t, 0, 0); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 4; x.strokeText(t, 0, 0); x.restore();
  // faint horizontal scan lines, as the back's print shows
  x.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2);
  return c.toDataURL('image/png');
}, font);
fs.writeFileSync(A + 'back-ground.png', Buffer.from(url.split(',')[1], 'base64')); await b.close();
