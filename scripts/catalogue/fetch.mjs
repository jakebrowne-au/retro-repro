// npm run fetch -- <system> <serial|search…>     download every image the catalogue knows of for these games
// npm run fetch -- <system> --flagged [--limit=n] the same for every flagged game, highest priority first
//   --refresh                                    download again files already in the library
//   --dry-run                                    list what would be downloaded
//
// Into ~/Documents/retro-library/<system>/<serial>/:
//   launchbox/   every LaunchBox image of the game (box front, back, spine, disc, clear logo, screenshots, flyers…)
//   psxdc/       psxdatacenter's hi-res covers (front, back, inlays, disc) and screenshots
//   info.json    the facts on psxdatacenter's page (common title, developer, publisher, date, genre)
//   sources.json one entry per file: where it came from, when, its pixel size, bytes and SHA-1, and its role
//                (front, back, disc, logo, screenshot, other). This is what the readiness score reads.
// Downloads are paced (psxdatacenter is a small fan site) and resumable: run it again and only what is missing comes.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { platform, catalogue, gameDir, readJson, writeJson, get, imageSize, norm } from './lib.mjs';

const [pid, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
const words = rest.filter(a => !a.startsWith('--'));
if (!pid || (!words.length && !opt.flagged)) { console.error('Usage: npm run fetch -- <system> <serial|search…>   or   npm run fetch -- <system> --flagged [--limit=n]'); process.exit(1); }
const P = platform(pid);
const games = catalogue(pid);

let targets;
if (opt.flagged) targets = games.filter(g => g.flagged).sort((a, b) => (a.priority || 9) - (b.priority || 9)).slice(0, opt.limit ? +opt.limit : undefined);
else targets = words.map(w => {
  const s = w.toUpperCase().replace(/^([A-Z]{4})[\s_-]?(\d{5})$/, '$1-$2');
  const hit = games.filter(g => g.serials.includes(s));
  const found = hit.length ? hit : games.filter(g => norm(g.title).includes(norm(w)));
  if (found.length !== 1) { console.error(found.length ? `"${w}" matches ${found.length} games; use the serial.` : `Nothing matches "${w}".`); process.exit(1); }
  return found[0];
});
if (!targets.length) { console.log('No games to fetch. Flag some first: npm run catalogue -- flag ps1 <serial>'); process.exit(0); }

const WEST = /North America|United States|Canada|Europe|United Kingdom|Germany|France|Spain|Italy|Australia|Netherlands|Sweden|Oceania|Finland|Norway|Greece|Brazil|Korea|China|Russia/;
const NA = /North America|United States|Canada/;
function lbRole(img, g) {
  // Keep other regions' art, but score only the release's own box: Japanese for a Japanese release, American for an
  // American one.
  if (img.region && (g.region === 'us' ? !NA.test(img.region) : WEST.test(img.region))) return 'other';
  if (/^Box - Front( - Reconstructed)?$/.test(img.type)) return 'front';
  if (img.type === 'Box - Back' || img.type === 'Box - Back - Reconstructed') return 'back';
  if (img.type === 'Disc') return 'disc';
  if (img.type === 'Clear Logo') return 'logo';
  if (/^Screenshot - (Gameplay|Game Title)/.test(img.type)) return 'screenshot';
  return 'other';
}
const slugify = s => norm(s).replace(/\s+/g, '-');

async function plan(g) {
  const items = [];
  const counts = {};
  for (const img of g.launchbox?.images || []) {
    const base = `${slugify(img.type)}${img.region ? '-' + slugify(img.region) : ''}`;
    const n = counts[base] = (counts[base] || 0) + 1;
    items.push({ source: 'launchbox', type: img.type, region: img.region, role: lbRole(img, g), url: `https://images.launchbox-app.com/${encodeURIComponent(img.file)}`, path: `launchbox/${base}${n > 1 ? '-' + n : ''}${path.extname(img.file)}` });
  }
  let info = null;
  if (g.info) {
    const html = (await get(g.info))?.toString('latin1');
    if (html) {
      info = parseInfo(html);
      for (const href of new Set([...html.matchAll(/href="([^"]+-(?:[A-Z]+(?:-\d+)?|ALL)\.html)"/g)].map(m => m[1]).filter(h => /\/covers\//.test(h)))) {
        const name = path.basename(href, '.html'), part = name.replace(/^[A-Z]{4}-\d{5}-/, '');
        const role = /^F(-|$)/.test(part) ? 'front' : /^B(-|$)/.test(part) ? 'back' : /^D(-|$)/.test(part) ? 'disc' : 'other';
        items.push({ source: 'psxdatacenter', type: `cover ${part}`, role, url: new URL(href.replace(/\.html$/, '.jpg'), g.info).href, path: `psxdc/${part}.jpg` });
      }
      for (const src of new Set([...html.matchAll(/src="([^"]+\/screens\/[^"]+\.(?:jpg|png|gif))"/g)].map(m => m[1])))
        items.push({ source: 'psxdatacenter', type: 'screenshot', role: 'screenshot', url: new URL(src, g.info).href, path: `psxdc/${path.basename(src)}` });
    }
  }
  return { items, info };
}

function parseInfo(html) {
  const text = html.replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').split('\n').map(s => s.trim()).filter(Boolean);
  const after = label => { const i = text.findIndex(t => t === label); return i >= 0 ? text[i + 1] : null; };
  return { officialTitle: after('Official Title'), commonTitle: after('Common Title'), serials: after('Serial Number(s)'), region: after('Region'),
    genre: after('Genre / Style'), developer: after('Developer')?.replace(/\.$/, ''), publisher: after('Publisher')?.replace(/\.$/, ''), released: after('Date Released') };
}

let total = 0, failed = 0;
for (const g of targets) {
  const dir = gameDir(pid, g.serial), srcFile = path.join(dir, 'sources.json');
  const rec = readJson(srcFile, { serial: g.serial, title: g.title, files: [] });
  console.log(`\n${g.serial}  ${g.title}`);
  let p;
  try { p = await plan(g); } catch (e) { failed++; console.error(`  could not read psxdatacenter: ${e.message}`); continue; }
  if (p.info && !opt['dry-run']) writeJson(path.join(dir, 'info.json'), { ...p.info, url: g.info, fetched: new Date().toISOString() });
  let got = 0, kept = 0;
  for (const it of p.items) {
    const file = path.join(dir, it.path), known = rec.files.find(f => f.path === it.path);
    if (known && fs.existsSync(file) && !opt.refresh) { kept++; continue; }
    if (opt['dry-run']) { console.log(`  would get ${it.path}  ← ${it.url}`); continue; }
    try {
      const buf = await get(it.url, { gap: it.source === 'launchbox' ? 300 : 1200 });
      if (!buf) { console.log(`  missing on the site: ${it.url}`); continue; }
      fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, buf);
      const entry = { path: it.path, role: it.role, source: it.source, type: it.type, region: it.region || null, url: it.url,
        size: imageSize(buf), bytes: buf.length, sha1: crypto.createHash('sha1').update(buf).digest('hex'), fetched: new Date().toISOString() };
      rec.files = rec.files.filter(f => f.path !== it.path).concat(entry);
      got++; total++;
      writeJson(srcFile, rec); // after every file, so a stopped run loses nothing
    } catch (e) { failed++; console.error(`  failed: ${e.message}`); }
  }
  if (!opt['dry-run']) { rec.fetched = new Date().toISOString(); writeJson(srcFile, rec); }
  console.log(`  ${got} downloaded, ${kept} already here, ${p.items.length} known${p.info?.commonTitle ? ` · psxdatacenter: ${p.info.commonTitle}, ${p.info.developer || '?'}, ${p.info.released || '?'}` : ''}`);
}
console.log(`\n${total} files downloaded${failed ? `, ${failed} failed (run again to retry)` : ''}. See the scores: npm run catalogue -- ready ${pid}`);
process.exit(failed ? 1 : 0);
