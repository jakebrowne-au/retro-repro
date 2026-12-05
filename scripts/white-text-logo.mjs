// node scripts/white-text-logo.mjs <in.png> <out.png>
// Turns the blue lettering of a logo white and leaves its other colours alone, for logos set over dark cover art
// (the Sony Computer Entertainment mark on dark PAL fronts has white lettering). Recolours the owner's file only.
import { chromium } from 'playwright';
import fs from 'fs';
const [, , src, out] = process.argv;
if (!src || !out) { console.error('usage: node scripts/white-text-logo.mjs <in.png> <out.png>'); process.exit(1); }
const b = await chromium.launch(); const p = await b.newPage();
const r = await p.evaluate(async s => {
  const lg = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  const c = document.createElement('canvas'); c.width = lg.width; c.height = lg.height; const x = c.getContext('2d'); x.drawImage(lg, 0, 0);
  const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const R = d[i], G = d[i + 1], B = d[i + 2]; if (B > R + 40 && B > G + 20) d[i] = d[i + 1] = d[i + 2] = 255; }
  x.putImageData(id, 0, 0); return c.toDataURL('image/png');
}, 'data:image/png;base64,' + fs.readFileSync(src).toString('base64'));
fs.writeFileSync(out, Buffer.from(r.split(',')[1], 'base64')); await b.close();
