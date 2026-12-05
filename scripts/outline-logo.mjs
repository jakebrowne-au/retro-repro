// node scripts/outline-logo.mjs <in.png> <out.png> [radius px] [colour]
// Adds a white (or the given colour's) outline round a logo with a transparent background, so it reads over cover art without a plate.
import { chromium } from 'playwright';
import fs from 'fs';
const [, , src, out, rad = '0', col = '#fff'] = process.argv;
if (!src || !out) { console.error('usage: node scripts/outline-logo.mjs <in.png> <out.png> [radius px]'); process.exit(1); }
const b = await chromium.launch(); const p = await b.newPage();
const r = await p.evaluate(async ({ s, rad, col }) => {
  const lg = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  const R = rad || Math.max(4, Math.round(Math.max(lg.width, lg.height) / 90)), pad = R + 2, W = lg.width + 2 * pad, H = lg.height + 2 * pad;
  const m = document.createElement('canvas'); m.width = W; m.height = H; const mx = m.getContext('2d'); mx.drawImage(lg, pad, pad); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = col; mx.fillRect(0, 0, W, H);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  for (let a = 0; a < 32; a++) x.drawImage(m, Math.cos(a / 32 * Math.PI * 2) * R, Math.sin(a / 32 * Math.PI * 2) * R);
  x.drawImage(lg, pad, pad); return c.toDataURL('image/png');
}, { s: 'data:image/png;base64,' + fs.readFileSync(src).toString('base64'), rad: +rad, col });
fs.writeFileSync(out, Buffer.from(r.split(',')[1], 'base64')); await b.close();
