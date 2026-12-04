// npm run build:game -- <slug> [--no-psd]     renders one game into out/<slug>/
// npm run build:all                           renders every game in games/
//   --out=<dir>                               write somewhere other than out/
//   --booklet-gutter=<mm>                     keep the A5 booklet's pages that far off the fold (default 0)
//
// Output: back, front and disc PNGs at 300 dpi, the A4 cover sheet as PNG and PDF, layered PSDs of
// the back and front, the manual print and reading PDFs, and the A5 booklet PDF for a print shop's own saddle
// stitching (scripts/lib/booklet-pdf.js). The code is the same as the editors'
// export buttons, run in headless Chromium.
import fs from 'node:fs';
import path from 'node:path';
import { startHeadless, readSettings, listSlugs, root } from './lib/headless.js';
import { bookletPdf } from './lib/booklet-pdf.js';

const args = process.argv.slice(2);
const all = args.includes('--all'), psd = !args.includes('--no-psd');
const gutter = +((args.find(a => a.startsWith('--booklet-gutter=')) || '').slice(17) || 0);
const outRoot = (args.find(a => a.startsWith('--out=')) || '').slice(6) || path.join(root, 'out');
const slugs = all ? listSlugs() : args.filter(a => !a.startsWith('--'));
if (!slugs.length) { console.error('Usage: npm run build:game -- <slug>   (or npm run build:all)'); process.exit(1); }

function checkSpec(platform) {
  const file = path.join(root, 'platforms', platform, 'spec.js');
  if (fs.existsSync(file) && /\bTODO\b/.test(fs.readFileSync(file, 'utf8').replace(/\/\/.*$/gm, '')))
    throw new Error(`platforms/${platform}/spec.js still has TODO measurements. Measure the scans first (npm run measure).`);
}

const h = await startHeadless();
let failed = 0;
try {
  for (const slug of slugs) {
    const t0 = Date.now();
    try {
      const doc = readSettings(slug);
      checkSpec(doc.platform || 'ps1-pal');
      const outDir = path.join(outRoot, slug);
      fs.mkdirSync(outDir, { recursive: true });
      const results = [];
      if (doc.cover) results.push(await h.withPage('cover', async (page, errors) => { const r = await page.evaluate(([s, d, o]) => window.rrCover(s, d, o), [slug, doc, { psd }]); if (errors.length) throw new Error(errors.join('\n')); return r; }));
      if (doc.manual) results.push(await h.withPage('manual', async (page, errors) => { const r = await page.evaluate(([s, d]) => window.rrManual(s, d, { booklet: true }), [slug, doc]); if (errors.length) throw new Error(errors.join('\n'));
        const b = r.booklet; delete r.booklet;
        const pdf = bookletPdf({ ...b, gutter, title: doc.game?.title || slug, pages: b.pages.map(p => ({ right: p.right, png: Buffer.from(p.png, 'base64') })) });
        if (pdf.error) r.notes.push(`booklet: ${pdf.error}`); else { r.files['manual-booklet-A5.pdf'] = pdf.data.toString('base64'); r.notes.push(...pdf.notes.map(n => `booklet: ${n}`)); }
        return r; }));
      const written = [];
      for (const r of results) {
        for (const [name, data] of Object.entries(r.files)) { fs.writeFileSync(path.join(outDir, name), Buffer.from(data, 'base64')); written.push(name); }
        for (const n of r.notes) console.warn(`  note: ${n}`);
      }
      console.log(`${slug}: ${written.length} files in ${path.relative(root, outDir) || outDir}/ (${((Date.now() - t0) / 1000).toFixed(1)} s)\n  ${written.join(', ')}`);
    } catch (err) { failed++; console.error(`${slug}: ${err.message}`); }
  }
} finally { await h.close(); }
process.exit(failed ? 1 : 0);
