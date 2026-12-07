// npm run audit -- <slug> [--json]
//
// Packaging QA for one game, against its platform spec. It renders every piece with a recording
// canvas and checks:
//   - safe area: text closer than spec.safe.trimHard mm to the trim fails, closer than spec.safe.trim warns (in the
//     manual's centre spread, type may cross the fold);
//     spine text is checked against its ends and folds instead (disc: the outer edge and hub)
//   - smallest reversed type: light text no smaller than spec.safe.minReversed mm
//   - red notice box at least spec.back.notice.minH mm tall; barcode panel at its spec size
//   - every piece (back, front, disc, manual) marked as a fan-made reproduction
//   - manual pages that don't fit their text
//   - no logos or game art committed to git, and logo slots filled from assets/logos/
//   - every gameplay page of the manual sourced in games/<slug>/sources.md (or marked ASSUMED)
//   - the platform spec has no TODO measurements left
// Exit code 1 when anything fails. Warnings don't fail the audit.
//
// Accepted findings: a failure the owner has ruled on prints as "ok*" (accepted) and doesn't fail the audit.
//   - cover.frontRepro: false accepts the front's missing fan-made marking (he marks pieces with stickers; DECISIONS.md).
//   - settings "audit": { "accept": [{ "piece": "front", "check": "fan-made marking", "why": "…" }] } accepts others;
//     piece and check must match the finding exactly, and "why" says which ruling it rests on.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { startHeadless, readSettings, root } from './lib/headless.js';

const args = process.argv.slice(2), asJson = args.includes('--json');
const slug = args.find(a => !a.startsWith('--'));
if (!slug) { console.error('Usage: npm run audit -- <slug>'); process.exit(1); }

const findings = [];
const add = (level, piece, check, message) => findings.push({ level, piece, check, message });
const short = t => (t.length > 40 ? t.slice(0, 37) + '…' : t);
const FAN = /fan[- ]made|reproduction/i;
const EPS = 0.05;

const doc = readSettings(slug);
const platform = doc.platform || 'ps1-pal';

// --- spec TODOs ---
const specFile = path.join(root, 'platforms', platform, 'spec.js');
if (!fs.existsSync(specFile)) add('error', 'spec', 'platform', `platforms/${platform}/spec.js does not exist`);
else if (/\bTODO\b/.test(fs.readFileSync(specFile, 'utf8').replace(/\/\/.*$/gm, ''))) add('error', 'spec', 'measurements', `platforms/${platform}/spec.js still has TODO measurements`);

// --- logos and art in git ---
try {
  const tracked = execFileSync('git', ['ls-files', 'assets/logos', 'games'], { cwd: root, encoding: 'utf8' }).split('\n')
    .filter(f => /\.(png|jpe?g|gif|webp|tiff?|psd|svg)$/i.test(f));
  for (const f of tracked) add('error', 'repo', 'trademark rule', `${f} is committed to git. Logos and game art must stay in your own untracked files.`);
} catch { add('warning', 'repo', 'trademark rule', 'could not run git to check for committed logos'); }
const im = doc.images || {};
for (const k of ['logo', 'mark', 'cd', 'pub', 'fpub']) if (im[k] && !/assets\/logos\//.test(im[k]) && !/^art\//.test(im[k])) add('warning', 'cover', 'trademark rule', `image slot "${k}" points outside assets/logos/ and art/: ${im[k]}`);

// --- sources ---
const srcFile = path.join(root, 'games', slug, 'sources.md');
const sections = {};
if (fs.existsSync(srcFile)) {
  let cur = null;
  for (const line of fs.readFileSync(srcFile, 'utf8').split('\n')) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) { cur = h[1].toLowerCase(); sections[cur] = []; } else if (cur) sections[cur].push(line);
  }
} else add('error', 'manual', 'sources', `games/${slug}/sources.md is missing; every gameplay claim needs a source`);
const checkSourced = (piece, name) => {
  const body = sections[name.toLowerCase()];
  if (!body) return add('error', piece, 'sources', `"${name}" has no section in sources.md`);
  const text = body.join('\n');
  const assumed = (text.match(/ASSUMED/g) || []).length;
  if (!/https?:\/\/|^\s*[-*]?\s*Source:/im.test(text) && !assumed) add('error', piece, 'sources', `"${name}" in sources.md lists no source`);
  if (assumed) add('warning', piece, 'sources', `"${name}" has ${assumed} claim${assumed > 1 ? 's' : ''} marked ASSUMED, still to check in the game`);
};
if (doc.cover) checkSourced('back', 'Back of box');
for (const p of doc.manual?.pages || []) if (['text', 'controls', 'entries'].includes(p.type)) checkSourced('manual', p.title || '(untitled page)');

// --- renders ---
const h = await startHeadless();
let cover = null, manual = null;
try {
  if (doc.cover) cover = await h.withPage('cover', async (page, errors) => { const r = await page.evaluate(([s, d]) => window.rrAuditCover(s, d), [slug, doc]); if (errors.length) throw new Error(errors.join('\n')); return r; });
  if (doc.manual) manual = await h.withPage('manual', async (page, errors) => { const r = await page.evaluate(([s, d]) => window.rrAuditManual(s, d), [slug, doc]); if (errors.length) throw new Error(errors.join('\n')); return r; });
} finally { await h.close(); }

const minRev = (piece, texts, spec) => {
  const seen = new Set();
  for (const t of texts) if (t.light && t.size < spec.safe.minReversed - 1e-6) {
    const key = `${t.size.toFixed(2)}|${t.font}`;
    if (seen.has(key)) continue; seen.add(key);
    add('warning', piece, 'reversed type', `light text at ${t.size.toFixed(2)} mm, under the ${spec.safe.minReversed} mm minimum: "${short(t.text)}"`);
  }
};

if (cover?.unsupported) {
  add('warning', 'cover', 'platform', `the trim and layout checks are PS1-only so far; check the ${platform} pieces by eye in the viewer`);
  cover = null;
}
if (/status:\s*'provisional'/.test(fs.existsSync(specFile) ? fs.readFileSync(specFile, 'utf8') : '')) add('warning', 'spec', 'measurements', `platforms/${platform}/spec.js is provisional (assumed sizes): measure a real box before a final print`);
if (cover) {
  const { spec, pieces, settings: S, geometry: g } = cover;
  const hard = spec.safe.trimHard ?? spec.safe.trim;
  for (const id of ['back', 'front']) {
    const { w, h: H, texts } = pieces[id];
    const seen = new Set();
    for (const t of texts) {
      const cx = (t.x0 + t.x1) / 2, spine = id === 'back' && (cx < g.P0 || cx > g.P1);
      const where = spine ? 'spine' : id;
      const d = Math.min(t.y0, H - t.y1, spine ? Infinity : Math.min(t.x0, w - t.x1));
      const key = `${where}|${t.text}`;
      if (d < hard - EPS) add('error', where, 'safe area', `"${short(t.text)}" is ${Math.max(0, d).toFixed(2)} mm from the trim (hard minimum ${hard})`);
      else if (d < spec.safe.trim - EPS && !seen.has(key)) { seen.add(key); add('warning', where, 'safe area', `"${short(t.text)}" is ${d.toFixed(2)} mm from the trim (recommended ${spec.safe.trim})`); }
      if (spine) {
        const [a, b] = cx < g.P0 ? [0, g.P0] : [g.P1, w];
        const f = Math.min(t.x0 - a, b - t.x1), min = spec.safe.spineFold ?? 1;
        if (f < min - EPS) add('error', 'spine', 'safe area', `"${short(t.text)}" is ${Math.max(0, f).toFixed(2)} mm from the spine fold (minimum ${min})`);
      }
    }
    minRev(id, texts, spec);
    if (!FAN.test(texts.map(t => t.text).join(' '))) add('error', id, 'fan-made marking', `the ${id} has no fan-made reproduction marking`);
  }
  {
    const { texts } = pieces.disc, R = spec.disc.d / 2, r = (parseFloat(S.hub) > 0 ? parseFloat(S.hub) : spec.disc.hub) / 2;
    const seen = new Set();
    for (const t of texts) {
      const rad = t.pts.map(([x, y]) => Math.hypot(x - R, y - R)), out = R - Math.max(...rad), inn = Math.min(...rad) - r;
      const key = t.text.length === 1 ? 'ring' : t.text;
      if (out < spec.safe.discEdge - EPS && !seen.has(key)) { seen.add(key); add('warning', 'disc', 'safe area', `${key === 'ring' ? 'the small-print ring' : `"${short(t.text)}"`} comes within ${Math.max(0, out).toFixed(2)} mm of the disc edge (assumed minimum ${spec.safe.discEdge})`); }
      if (inn < 1 - EPS) add('error', 'disc', 'safe area', `"${short(t.text)}" runs into the hub`);
    }
    minRev('disc', texts.filter(t => t.text.length > 1), spec);
    const ring = texts.filter(t => t.text.length === 1 && t.light && t.size < spec.safe.minReversed - 1e-6);
    if (ring.length) add('warning', 'disc', 'reversed type', `the small-print ring is light text at ${ring[0].size.toFixed(2)} mm, under the ${spec.safe.minReversed} mm minimum`);
    if (!FAN.test(texts.map(t => t.text).join(''))) add('error', 'disc', 'fan-made marking', 'the disc has no fan-made reproduction marking');
  }
  if (S.layout !== 'simple') {
    const red = pieces.back.rects.filter(rc => rc.fill.toLowerCase() === '#e3141b');
    if (String(S.warn).trim()) {
      if (!red.length) add('error', 'back', 'notice box', 'no red notice box was drawn');
      for (const rc of red) if (rc.y1 - rc.y0 < spec.back.notice.minH - EPS) add('error', 'back', 'notice box', `red notice box is ${(rc.y1 - rc.y0).toFixed(2)} mm tall (minimum ${spec.back.notice.minH})`);
    } else add('warning', 'back', 'notice box', 'the red notice box is empty, so it is not printed');
    if (String(S.ean).replace(/\D/g, '').length >= 12) {
      const want = [g.RC - 2 * spec.back.rightColumn.pad, spec.back.barcode.h];
      const panel = pieces.back.rects.find(rc => /^#(fff|ffffff)$/i.test(rc.fill) && rc.x0 >= g.MX - EPS && Math.abs(rc.y1 - rc.y0 - want[1]) < EPS);
      if (!panel) add('error', 'back', 'barcode', 'no barcode panel was drawn');
      else if (Math.abs(panel.x1 - panel.x0 - want[0]) > EPS) add('error', 'back', 'barcode', `barcode panel is ${(panel.x1 - panel.x0).toFixed(2)} × ${(panel.y1 - panel.y0).toFixed(2)} mm (spec ${want[0]} × ${want[1]})`);
    } else add('warning', 'back', 'barcode', 'no barcode digits, so the barcode panel is left out');
  }
}

if (manual) {
  const { W, H, pages } = manual;
  const ms = manual.spec?.safe || {}, margin = ms.trim ?? 3.5, hardM = ms.trimHard ?? margin;
  let fan = false;
  for (const p of pages) {
    const label = `page ${p.index + 1}${p.title ? ` (${p.title})` : ''}`;
    if (p.over) add('error', 'manual', 'text fit', `${label} has more text than fits`);
    // The centre spread is one sheet, so type may run across its fold: there the inner edge is no trim.
    const mid = pages.length % 2 === 0 && pages.length > 2 ? pages.length / 2 : -1;
    const innerFree = p.index === mid - 1 ? 'r' : p.index === mid ? 'l' : '';
    for (const t of p.texts) {
      const d = Math.min(innerFree === 'l' ? Infinity : t.x0, t.y0, innerFree === 'r' ? Infinity : W - t.x1, H - t.y1);
      if (d < hardM - EPS) add('error', 'manual', 'safe area', `${label}: "${short(t.text)}" is ${Math.max(0, d).toFixed(2)} mm from the trim (hard minimum ${hardM})`);
      else if (d < margin - EPS) add('warning', 'manual', 'safe area', `${label}: "${short(t.text)}" is ${d.toFixed(2)} mm from the trim (recommended ${margin})`);
    }
    if (FAN.test(p.texts.map(t => t.text).join(' ')) && (p.type === 'cover' || p.type === 'back')) fan = true;
  }
  if (!fan) add('error', 'manual', 'fan-made marking', 'neither the manual cover nor its back page is marked as a fan-made reproduction');
}

const accepts = [...(doc.audit?.accept || [])];
if (doc.cover?.frontRepro === false) accepts.push({ piece: 'front', check: 'fan-made marking', why: 'cover.frontRepro is off: the owner marks pieces with stickers (DECISIONS.md)' });
for (const f of findings) {
  const a = f.level === 'error' && accepts.find(a => a.piece === f.piece && a.check === f.check);
  if (a) { f.level = 'accepted'; f.why = a.why || ''; }
}
const accepted = findings.filter(f => f.level === 'accepted');
const errors = findings.filter(f => f.level === 'error'), warnings = findings.filter(f => f.level === 'warning');
if (asJson) console.log(JSON.stringify({ slug, platform, errors: errors.length, warnings: warnings.length, accepted: accepted.length, findings }, null, 2));
else {
  console.log(`Packaging audit: ${slug} (${platform})\n`);
  for (const f of [...errors, ...warnings]) console.log(`${f.level === 'error' ? 'FAIL' : 'warn'}  ${f.piece.padEnd(7)} ${f.check.padEnd(17)} ${f.message}`);
  for (const f of accepted) console.log(`ok*   ${f.piece.padEnd(7)} ${f.check.padEnd(17)} ${f.message} (accepted: ${f.why})`);
  console.log(`\n${errors.length} failed, ${warnings.length} warning${warnings.length === 1 ? '' : 's'}${accepted.length ? `, ${accepted.length} accepted` : ''}.`);
}
process.exit(errors.length ? 1 : 0);
