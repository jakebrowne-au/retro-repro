// npm run sheet -- <slug…|--all> [--no-build] [--out=<file.png>]
// Re-renders the named games (front, back and disc only: no PSDs) and lays them out on one contact sheet, a row per
// game, so a whole set can be reviewed in one image without opening files one by one. --no-build reuses what is
// already in out/<slug>/. Writes out/sheets/sheet-<date>.png unless --out is given.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { listSlugs, root } from './lib/headless.js';

const args = process.argv.slice(2);
const slugs = args.includes('--all') ? listSlugs() : args.filter(a => !a.startsWith('--'));
if (!slugs.length) { console.error('Usage: npm run sheet -- <slug…|--all> [--no-build] [--out=<file.png>]'); process.exit(1); }
if (!args.includes('--no-build')) execFileSync(process.execPath, [path.join(root, 'scripts/build-game.js'), ...slugs, '--no-psd'], { stdio: 'inherit' });

const ROW = 600, GAP = 24, LABEL = 44;
const rows = slugs.map(s => ({ slug: s, files: ['front', 'back', 'disc', 'inside'].map(p => path.join(root, 'out', s, p + '.png')).filter(f => fs.existsSync(f)) })).filter(r => r.files.length);
const uri = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const b = await chromium.launch(), page = await b.newPage();
const png = await page.evaluate(async ({ rows, ROW, GAP, LABEL }) => {
  const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  for (const r of rows) r.imgs = await Promise.all(r.uris.map(load));
  const widths = rows.map(r => r.imgs.reduce((a, i) => a + i.width * ROW / i.height + GAP, GAP));
  const c = document.createElement('canvas'); c.width = Math.ceil(Math.max(...widths)); c.height = rows.length * (ROW + LABEL + GAP) + GAP;
  const x = c.getContext('2d'); x.fillStyle = '#1b1b1d'; x.fillRect(0, 0, c.width, c.height);
  rows.forEach((r, j) => { let px = GAP; const py = GAP + j * (ROW + LABEL + GAP);
    x.fillStyle = '#eee'; x.font = '600 28px sans-serif'; x.fillText(r.slug, GAP, py + 30);
    for (const i of r.imgs) { const w = i.width * ROW / i.height; x.drawImage(i, px, py + LABEL, w, ROW); px += w + GAP; } });
  return c.toDataURL('image/png');
}, { rows: rows.map(r => ({ slug: r.slug, uris: r.files.map(uri) })), ROW, GAP, LABEL });
await b.close();
const out = (args.find(a => a.startsWith('--out=')) || '').slice(6) || path.join(root, 'out', 'sheets', `sheet-${new Date().toISOString().slice(0, 10)}.png`);
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(png.split(',')[1], 'base64'));
console.log(`${rows.length} games on ${path.relative(root, out)}`);
