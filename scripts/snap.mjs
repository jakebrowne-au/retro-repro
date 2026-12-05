// npm run snap -- <slug…|--all>     approve: save every piece of each game as its baseline in out/approved/<slug>/
// npm run diff -- <slug…|--all>     re-render and say which pieces changed since they were approved
//   --quiet                         diff: only list games and pieces that changed
//
// Pieces are the front, back with spines, disc, disc variants, the inside insert when there is one, and every manual
// page, at 300 dpi, drawn by the same code as the build. Baselines stay on this machine (out/ is untracked), like the
// test goldens, because fonts render slightly differently between machines.
//
// diff writes the new renders to out/current/<slug>/, a red-on-grey diff image of each changed piece to
// out/diff/<slug>/, and the whole result to out/diff/report.json (read by `npm run check` and the gallery).
// Exit code 1 when anything changed, appeared or disappeared.
//
// Use: approve once when Jake is happy with a game (snap). After any change to shared code, run `npm run diff -- --all`:
// only the pieces it lists need looking at. If a listed change is wanted, snap that game again.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { startHeadless, readSettings, listSlugs, root } from './lib/headless.js';

const mode = process.argv[2];
const args = process.argv.slice(3), quiet = args.includes('--quiet');
if (mode !== 'snap' && mode !== 'diff') { console.error('Run as npm run snap or npm run diff.'); process.exit(1); }
const slugs = args.includes('--all') ? listSlugs() : args.filter(a => !a.startsWith('--'));
if (!slugs.length) { console.error(`Usage: npm run ${mode} -- <slug…|--all>`); process.exit(1); }

const out = (...p) => path.join(root, 'out', ...p);
const commit = (() => { try { return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(); } catch { return ''; } })();

/** Renders one game's pieces: { 'front.png': Buffer, … }. */
async function render(h, slug) {
  const doc = readSettings(slug), files = {};
  const run = (tool, fn) => h.withPage(tool, async (page, errors) => { const r = await page.evaluate(fn, [slug, doc]); if (errors.length) throw new Error(errors.join('\n')); return r; });
  if (doc.cover) Object.assign(files, await run('cover', ([s, d]) => window.rrPieces(s, d)));
  if (doc.manual) Object.assign(files, await run('manual', ([s, d]) => window.rrManualPages(s, d)));
  return Object.fromEntries(Object.entries(files).map(([k, v]) => [k, Buffer.from(v, 'base64')]));
}

function writeAll(dir, files) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const [k, v] of Object.entries(files)) fs.writeFileSync(path.join(dir, k), v);
}

/** Compares two PNG buffers. Returns { changed, pixels, share, diff (PNG buffer) } or { size } when the sizes differ. */
function compare(a, b) {
  const A = PNG.sync.read(a), B = PNG.sync.read(b);
  if (A.width !== B.width || A.height !== B.height) return { changed: true, size: `${A.width}×${A.height} → ${B.width}×${B.height}` };
  const D = new PNG({ width: A.width, height: A.height });
  const pixels = pixelmatch(A.data, B.data, D.data, A.width, A.height, { threshold: 0.1, alpha: 0.25 });
  return { changed: pixels > 0, pixels, share: pixels / (A.width * A.height), diff: pixels ? PNG.sync.write(D) : null };
}

const h = await startHeadless();
const report = { date: new Date().toISOString(), commit, games: {} };
let changedGames = 0, failed = 0;
try {
  for (const slug of slugs) {
    const t0 = Date.now();
    let files;
    try { files = await render(h, slug); } catch (e) { failed++; console.error(`${slug}: could not render: ${e.message}`); report.games[slug] = { error: e.message }; continue; }
    if (mode === 'snap') {
      writeAll(out('approved', slug), files);
      fs.writeFileSync(out('approved', slug, 'manifest.json'), JSON.stringify({ slug, approved: report.date, commit, pieces: Object.keys(files) }, null, 2));
      console.log(`${slug}: approved ${Object.keys(files).length} pieces (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
      continue;
    }
    const base = out('approved', slug), manifestFile = path.join(base, 'manifest.json');
    writeAll(out('current', slug), files);
    fs.rmSync(out('diff', slug), { recursive: true, force: true });
    if (!fs.existsSync(manifestFile)) { report.games[slug] = { approved: null }; console.log(`${slug}: no approved baseline yet (npm run snap -- ${slug})`); continue; }
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    const pieces = {};
    for (const [name, buf] of Object.entries(files)) {
      const f = path.join(base, name);
      if (!fs.existsSync(f)) { pieces[name] = { status: 'new' }; continue; }
      const r = compare(fs.readFileSync(f), buf);
      if (!r.changed) { pieces[name] = { status: 'same' }; continue; }
      pieces[name] = r.size ? { status: 'resized', size: r.size } : { status: 'changed', pixels: r.pixels, share: +r.share.toFixed(5) };
      if (r.diff) { fs.mkdirSync(out('diff', slug), { recursive: true }); fs.writeFileSync(out('diff', slug, name), r.diff); }
    }
    for (const name of manifest.pieces) if (!(name in files)) pieces[name] = { status: 'gone' };
    const moved = Object.entries(pieces).filter(([, p]) => p.status !== 'same');
    report.games[slug] = { approved: manifest.approved, approvedCommit: manifest.commit, changed: moved.length, pieces };
    if (moved.length) changedGames++;
    if (moved.length || !quiet) {
      console.log(`${slug}: ${moved.length ? `${moved.length} of ${Object.keys(pieces).length} pieces changed` : `all ${Object.keys(pieces).length} pieces as approved`} (approved ${manifest.approved.slice(0, 10)})`);
      for (const [name, p] of moved) console.log(`  ${p.status.padEnd(8)} ${name.replace(/\.png$/, '')}${p.pixels ? `  ${p.pixels.toLocaleString('en-AU')} px (${(p.share * 100).toFixed(2)}%)` : ''}${p.size ? `  ${p.size}` : ''}`);
    }
  }
} finally { await h.close(); }

if (mode === 'diff') {
  fs.mkdirSync(out('diff'), { recursive: true });
  // Merge into the existing report, so a diff of one game keeps the others' last results.
  const file = out('diff', 'report.json');
  const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { games: {} };
  for (const [k, v] of Object.entries(report.games)) prev.games[k] = { ...v, checked: report.date, commit };
  fs.writeFileSync(file, JSON.stringify({ ...prev, date: report.date, commit }, null, 2));
  console.log(`\n${changedGames ? `${changedGames} game${changedGames > 1 ? 's' : ''} changed` : 'Nothing changed'}. Diff images in out/diff/<slug>/, report in out/diff/report.json.`);
}
process.exit(failed || changedGames ? 1 : 0);
