// Dev-server endpoint for the viewer (src/ui/gallery):
//   GET /api/studio   one entry per game: title, platform, status card, edition parent, check report, approved
//                     baseline, last diff result and the files last built into out/<slug>/
// Everything is read from files on each request, so it is never stale. Images themselves are served as plain files
// from /games/<slug>/… and /out/… by Vite.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const gamesDir = process.env.RR_GAMES_DIR ? path.resolve(process.env.RR_GAMES_DIR) : path.join(root, 'games');
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const pngs = dir => { try { return Object.fromEntries(fs.readdirSync(dir).filter(f => f.endsWith('.png')).map(f => [f.slice(0, -4), Math.round(fs.statSync(path.join(dir, f)).mtimeMs)])); } catch { return {}; } };

export function studioInfo() {
  const diffs = json(path.join(root, 'out', 'diff', 'report.json'))?.games || {};
  const slugs = fs.existsSync(gamesDir) ? fs.readdirSync(gamesDir).filter(s => /^[a-z0-9][a-z0-9-]*$/.test(s) && fs.existsSync(path.join(gamesDir, s, 'settings.json'))).sort() : [];
  return slugs.map(slug => {
    const doc = json(path.join(gamesDir, slug, 'settings.json')) || {};
    const card = read(path.join(gamesDir, slug, 'STATUS.md')) || '';
    const head = {};
    for (const line of card.split('\n')) { const m = line.match(/^([A-Z][A-Za-z ]+):\s*(.*)$/); if (m && !(m[1].toLowerCase() in head)) head[m[1].toLowerCase()] = m[2].trim(); }
    // An edition of another game: named in game.parent, or found because its images come from that game's art/
    // (e.g. a concept box). Image paths are looked for at any depth (manual page pictures sit two levels down).
    const strs = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strs) : [];
    const parent = doc.game?.parent || strs(doc.images).map(p => (p.match(/^\.\.\/([a-z0-9-]+)\/art\//) || [])[1]).find(Boolean) || null;
    return {
      slug, parent,
      title: (card.match(/^# (.+)$/m) || [])[1] || doc.game?.title || slug,
      platform: doc.platform || 'ps1-pal',
      status: head.status || null, next: head.next || null, prs: head.prs || null,
      card: card || null,
      report: read(path.join(root, 'out', slug, 'report.md')),
      approved: json(path.join(root, 'out', 'approved', slug, 'manifest.json')),
      approvedFiles: pngs(path.join(root, 'out', 'approved', slug)),
      built: pngs(path.join(root, 'out', slug)),
      diff: diffs[slug] || null,
      diffFiles: pngs(path.join(root, 'out', 'diff', slug)),
    };
  });
}

export function studioPlugin() {
  return {
    name: 'retro-repro-studio',
    configureServer(server) {
      server.middlewares.use('/api/studio', (req, res) => {
        res.setHeader('content-type', 'application/json');
        try { res.end(JSON.stringify(studioInfo())); } catch (err) { res.statusCode = 500; res.end(JSON.stringify({ error: err.message })); }
      });
    },
  };
}
