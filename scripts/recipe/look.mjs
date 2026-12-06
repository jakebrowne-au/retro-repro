// A close look at a scan or a recipe output, instead of one-off crop scripts:
//   npm run look -- <image> [--game <slug>] [--box x0,y0,x1,y1] [--width 1200] [--bg #333] [--sample] [--out file]
// <image> is a path, or with --game a path inside that edition's art folder (recipe.json "art"), e.g.
//   npm run look -- psxdc/B-ALL.jpg --game thunder-force-v-original --box 120,0,520,130
// Writes the box enlarged to --width (default 1200 px; a cut-out is laid on --bg) to out/look/ and prints its path.
// --sample also prints the box's commonest colours against a ring 10 px round it (the ground), and how much of each
// lies under every recipe ink test, with a suggested ink and threshold for a `lift` of what is printed in the box.
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { HELPERS } from '../prep/lib/run.mjs';

const args = process.argv.slice(2), opt = n => args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : null;
let file = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && args[i - 1] !== '--sample'));
if (!file) { console.error('usage: npm run look -- <image> [--game <slug>] [--box x0,y0,x1,y1] [--width 1200] [--bg #333] [--sample] [--out file]'); process.exit(1); }
if (opt('game')) { const r = JSON.parse(fs.readFileSync(path.join('games', opt('game'), 'recipe.json'), 'utf8')); file = path.join('games', r.art || opt('game'), 'art', file); }
if (!fs.existsSync(file)) { console.error(`missing ${file}`); process.exit(1); }
const box = opt('box') ? opt('box').split(',').map(Number) : null, width = +(opt('width') || 1200), bg = opt('bg') || '#333', sample = args.includes('--sample');
const mime = /\.png$/i.test(file) ? 'image/png' : 'image/jpeg';

const b = await chromium.launch(), p = await b.newPage();
await p.addScriptTag({ content: HELPERS });
await p.addScriptTag({ path: 'scripts/recipe/page.js' });
const r = await p.evaluate(async ([data, box, width, bg, sample]) => {
  const img = await H.load(data), W = img.width, Ht = img.height, [x0, y0, x1, y1] = (box || [0, 0, W, Ht]).map(Math.round), bw = x1 - x0, bh = y1 - y0;
  const out = H.canvas(width, Math.round(bh * width / bw)), ox = out.getContext('2d'); ox.fillStyle = bg; ox.fillRect(0, 0, out.width, out.height);
  ox.imageSmoothingEnabled = width / bw < 3; ox.drawImage(img, x0, y0, bw, bh, 0, 0, out.width, out.height);
  const res = { png: out.toDataURL('image/png'), size: [W, Ht] };
  if (!sample) return res;
  const c = H.canvas(W, Ht), cx = c.getContext('2d'); cx.drawImage(img, 0, 0); const d = cx.getImageData(0, 0, W, Ht).data;
  const bl = H.canvas(W, Ht), bx = bl.getContext('2d'); bx.filter = 'blur(9px)'; bx.drawImage(img, 0, 0); const bd = bl.getContext('2d').getImageData(0, 0, W, Ht).data;
  const inBox = [], ring = [], M = 10;
  for (let y = Math.max(0, y0 - M); y < Math.min(Ht, y1 + M); y++) for (let X = Math.max(0, x0 - M); X < Math.min(W, x1 + M); X++) { const j = (y * W + X) * 4; if (d[j + 3] < 8) continue; (X >= x0 && X < x1 && y >= y0 && y < y1 ? inBox : ring).push(j); }
  const top = js => { const h = {}; for (const j of js) { const k = [d[j] >> 5, d[j + 1] >> 5, d[j + 2] >> 5].map(v => v * 32 + 16).join(','); h[k] = (h[k] || 0) + 1; } return Object.entries(h).sort((a, b2) => b2[1] - a[1]).slice(0, 6).map(([k, v]) => `rgb(${k}) ${(100 * v / js.length).toFixed(0)}%`); };
  const share = (js, t, o) => js.length ? js.filter(j => t(d[j], d[j + 1], d[j + 2], o, bd[j], bd[j + 1], bd[j + 2])).length / js.length : 0;
  const pct = (js, f, q) => { const v = js.map(f).sort((a, b2) => a - b2); return v[Math.min(v.length - 1, Math.floor(q * v.length))] ?? 0; };
  const mn = j => Math.min(d[j], d[j + 1], d[j + 2]), mx = j => Math.max(d[j], d[j + 1], d[j + 2]);
  // thresholds that keep the ground (ring) out: just above its 98th percentile (light) or below its 2nd (dark)
  const opts = { light: { min: Math.min(250, pct(ring, mn, .98) + 6) }, dark: { max: Math.max(5, pct(ring, mx, .02) - 6) }, brighter: { by: 20, min: 60 }, darker: { by: 20 },
    green: { min: Math.min(250, pct(ring, j => d[j + 1], .98) + 6) }, red: { min: 110 }, blue: { min: 90 }, yellow: {} };
  const table = Object.entries(RECIPE.inks).filter(([n]) => n !== 'all').map(([n, t]) => { const o = opts[n] || {}; return { ink: n, opts: o, box: share(inBox, t, o), ring: share(ring, t, o) }; });
  table.sort((a, b2) => (b2.box - 3 * b2.ring) - (a.box - 3 * a.ring));
  return { ...res, boxTop: top(inBox), ringTop: top(ring), table };
}, ['data:' + mime + ';base64,' + fs.readFileSync(file).toString('base64'), box, width, bg, sample]);
await b.close();
const out = opt('out') || path.join('out/look', `${path.basename(file).replace(/\.\w+$/, '')}${box ? '-' + box.join('_') : ''}.png`);
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(r.png.split(',')[1], 'base64'));
console.log(`${file} (${r.size.join(' x ')})${box ? ` box ${box.join(',')}` : ''} → ${out}`);
if (sample) {
  console.log(`box:  ${r.boxTop.join(' · ')}\nring: ${r.ringTop.join(' · ')}\nink        box   ring  options`);
  for (const t of r.table) console.log(`${t.ink.padEnd(10)} ${(100 * t.box).toFixed(0).padStart(3)}%  ${(100 * t.ring).toFixed(0).padStart(3)}%   ${JSON.stringify(t.opts)}`);
  const best = r.table[0];
  console.log(best && best.box > .03 && best.ring < .05 ? `suggest: { "op": "lift", "rects": [[${box}]], "ink": "${best.ink}"${Object.entries(best.opts).map(([k, v]) => `, "${k}": ${v}`).join('')} }` : 'suggest: no ink separates the print from its ground cleanly: use "ink": "all" with a "texture" patch');
}
