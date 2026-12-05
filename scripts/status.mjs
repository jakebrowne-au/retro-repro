// npm run status                     a table of every game: status, open PRs, next action, art, ASSUMED claims, renders
// npm run status -- <slug…>          the game's status card in full, plus the same facts (what /game reads)
//   --audit                          also run the packaging audit for each game (about 2 s a game)
//
// Reads games/<slug>/STATUS.md (template: docs/templates/STATUS.md). The header lines are "Key: value"; everything
// else is shown as written. The facts beside it are worked out from the files, so they are never stale:
//   art       files in games/<slug>/art/ (untracked, so this is what is on this machine)
//   assumed   claims still marked ASSUMED in sources.md
//   waiting   open items under the game's heading in docs/action-items.md
//   render    when out/<slug>/ was last built; approved: when `npm run snap` last saved its baseline
// A folder whose settings point into another game's art/ is listed as an edition of that game.
// The table is also written to out/studio-status.md.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2), runAudit = args.includes('--audit');
const named = args.filter(a => !a.startsWith('--'));
const gamesDir = path.join(root, 'games');
const read = f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');

const slugs = fs.readdirSync(gamesDir).filter(s => /^[a-z0-9][a-z0-9-]*$/.test(s)
  && (fs.existsSync(path.join(gamesDir, s, 'STATUS.md')) || fs.existsSync(path.join(gamesDir, s, 'settings.json')))).sort();
for (const s of named) if (!slugs.includes(s)) { console.error(`No game "${s}". Known: ${slugs.join(', ')}`); process.exit(1); }

function countFiles(dir) {
  if (!fs.existsSync(dir)) return 0;
  let n = 0;
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e);
    let st; try { st = fs.statSync(p); } catch { continue; } // a broken link counts as missing
    if (st.isDirectory()) n += countFiles(p); else if (e !== 'README.md' && !e.startsWith('.')) n++;
  }
  return n;
}
const day = t => (t ? new Date(t).toISOString().slice(0, 10) : '–');
const mtime = f => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);

const actions = read(path.join(root, 'docs', 'action-items.md'));
function waiting(title, slug) {
  const parts = actions.split(/^## /m).slice(1);
  const sec = parts.find(p => { const h = p.split('\n')[0].trim().toLowerCase(); return h === title.toLowerCase() || h === slug; });
  return sec ? (sec.match(/^\s*- \[ \]/gm) || []).length : 0;
}

function info(slug) {
  const dir = path.join(gamesDir, slug), card = read(path.join(dir, 'STATUS.md'));
  const head = {};
  for (const line of card.split('\n')) { const m = line.match(/^([A-Z][A-Za-z ]+):\s*(.*)$/); if (m && !(m[1] in head)) head[m[1].toLowerCase()] = m[2].trim(); }
  let doc = null; try { doc = JSON.parse(read(path.join(dir, 'settings.json')) || 'null'); } catch { doc = null; }
  const title = (card.match(/^# (.+)$/m) || [])[1] || doc?.game?.title || slug;
  const parent = doc && Object.values(doc.images || {}).flat().map(String).map(p => (p.match(/^\.\.\/([a-z0-9-]+)\/art\//) || [])[1]).find(Boolean);
  const outDir = path.join(root, 'out', slug);
  const render = Math.max(...['front', 'back', 'disc'].map(p => mtime(path.join(outDir, p + '.png'))));
  const approved = mtime(path.join(root, 'out', 'approved', slug, 'manifest.json'));
  return {
    slug, title, card, head, doc, parent,
    status: head.status || (parent ? `edition of ${parent}` : doc ? 'no card' : '–'),
    platform: doc?.platform || (head.platform || '').split('·')[0].trim() || '–',
    serial: doc?.game?.serial || (head.platform || '').split('·')[1]?.trim() || '',
    art: countFiles(path.join(dir, 'art')) || (parent ? `(${parent})` : 0),
    assumed: (read(path.join(dir, 'sources.md')).match(/ASSUMED/g) || []).length,
    waiting: parent ? 0 : waiting(title, slug),
    render: render || 0, approved,
  };
}

function auditText(slug) {
  let out;
  try { out = execFileSync(process.execPath, [path.join(root, 'scripts', 'audit.js'), slug, '--json'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch (e) { out = e.stdout; } // the audit exits 1 when something fails, with the JSON still on stdout
  try { const j = JSON.parse(out); return `${j.errors ? `${j.errors} fail` : 'pass'}, ${j.warnings} warn${j.accepted ? `, ${j.accepted} accepted` : ''}`; }
  catch { return 'could not run'; }
}

const games = (named.length ? named : slugs).map(info);
if (runAudit) for (const g of games) g.audit = g.doc?.cover || g.doc?.manual ? auditText(g.slug) : '–';

if (named.length) {
  for (const g of games) {
    console.log(g.card.trim() || `# ${g.title}\n\n(No STATUS.md yet: copy docs/templates/STATUS.md to games/${g.slug}/STATUS.md.)`);
    console.log(`\n## Facts (worked out now)\n`);
    console.log(`- Settings: ${g.doc ? `games/${g.slug}/settings.json (${g.platform}${g.serial ? `, ${g.serial}` : ''})` : 'none'}${g.parent ? `, an edition of ${g.parent}` : ''}`);
    const ed = slugs.filter(s => s !== g.slug && info(s).parent === g.slug);
    if (ed.length) console.log(`- Editions: ${ed.join(', ')}`);
    console.log(`- Art on this machine: ${g.art} files in games/${g.slug}/art/`);
    console.log(`- ASSUMED claims in sources.md: ${g.assumed}`);
    console.log(`- Open items in docs/action-items.md: ${g.waiting}`);
    console.log(`- Last render: ${day(g.render)}; approved baseline: ${g.approved ? day(g.approved) : 'none (npm run snap)'}`);
    if (g.audit) console.log(`- Audit: ${g.audit}`);
    console.log('');
  }
  process.exit(0);
}

const cols = [['Game', g => g.slug], ['Status', g => g.status], ['PRs', g => g.head.prs || '–'], ['Art', g => String(g.art)],
  ['ASSUMED', g => String(g.assumed)], ['Waiting', g => String(g.waiting || '–')], ['Render', g => day(g.render)],
  ['Approved', g => (g.approved ? day(g.approved) : '–')], ...(runAudit ? [['Audit', g => g.audit]] : []), ['Next', g => g.head.next || '–']];
const rows = games.map(g => cols.map(([, f]) => f(g)));
const w = cols.map(([h], i) => Math.min(i === cols.length - 1 ? 70 : 34, Math.max(h.length, ...rows.map(r => r[i].length))));
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s.padEnd(n));
console.log(cols.map(([h], i) => cut(h, w[i])).join('  '));
for (const r of rows) console.log(r.map((c, i) => cut(c, w[i])).join('  '));
const counts = {}; for (const g of games) counts[g.status] = (counts[g.status] || 0) + 1;
console.log(`\n${games.length} games: ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ')}.`);

const md = [`# Studio status`, '', `Generated by \`npm run status\` on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC.`, '',
  `| ${cols.map(c => c[0]).join(' | ')} |`, `|${cols.map(() => '---').join('|')}|`,
  ...rows.map(r => `| ${r.map(c => c.replace(/\|/g, '\\|')).join(' | ')} |`), ''].join('\n');
fs.mkdirSync(path.join(root, 'out'), { recursive: true });
fs.writeFileSync(path.join(root, 'out', 'studio-status.md'), md);
console.log('Also written to out/studio-status.md.');
