import { chromium } from 'playwright'; import fs from 'fs';
const [src, out, x, y, w, h, z = 1] = process.argv.slice(2);
const b = await chromium.launch(), p = await b.newPage();
const d = 'data:image/jpeg;base64,' + fs.readFileSync(src).toString('base64');
const r = await p.evaluate(async ([d, x, y, w, h, z]) => { const i = new Image(); i.src = d; await i.decode(); const c = document.createElement('canvas'); c.width = w * z; c.height = h * z; const g = c.getContext('2d'); g.drawImage(i, x, y, w, h, 0, 0, w * z, h * z);
  g.fillStyle = '#0f0'; g.font = '12px sans-serif'; for (let X = 0; X < w; X += 50) { g.fillRect((X) * z, 0, 1, 8); g.fillText(x + X, X * z + 2, 18); } for (let Y = 0; Y < h; Y += 50) { g.fillRect(0, Y * z, 8, 1); g.fillText(y + Y, 2, Y * z + 12); } return c.toDataURL('image/jpeg', .85); }, [d, +x, +y, +w, +h, +z]);
fs.writeFileSync(out, Buffer.from(r.split(',')[1], 'base64')); await b.close();
