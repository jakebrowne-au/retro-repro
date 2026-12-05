// Dev-server endpoints for the pipeline board (src/ui/pipeline):
//   GET  /api/catalogue?pid=ps1              every release, compact: names, facts, PAL verdict, state, board column,
//                                            readiness, tags and a thumbnail (rebuilt when any source file changes)
//   GET  /api/catalogue/game?pid=ps1&serial= one release in full: overview, every LaunchBox image, fetched files
//   POST /api/catalogue/set {pid, serial, set} Jake's choices for one release (flag, priority, state, note, PAL ruling)
//   GET  /library/<pid>/<serial>/<file>      fetched images from the library, read-only
// The catalogue lives outside the repo (scripts/catalogue/README.md); the choices go to catalogue/<pid>.json.
import fs from 'node:fs';
import path from 'node:path';
import { catalogue, indexFile, choicesFile, loadChoices, saveChoices, gameDir, readJson, library, PLATFORMS } from '../../scripts/catalogue/lib.mjs';
import { studioInfo } from './studio.js';

// The board's columns, in order. A started game's column comes from its status card.
export const COLUMNS = ['backlog', 'verifying', 'collecting', 'ready', 'concept', 'building', 'review', 'done', 'parked', 'reference', 'excluded', 'ineligible'];
const FROM_STATUS = { research: 'concept', concepts: 'concept', picked: 'concept', building: 'building', review: 'review', approved: 'done', printed: 'done', paused: 'parked' };

export function column(g, status) {
  if (['parked', 'reference', 'excluded'].includes(g.state)) return g.state;
  if (g.state === 'started') return FROM_STATUS[status] || 'concept';
  // Games Jake wants (on a list or flagged) move through the pipeline whatever the PAL check says: it is a hint, shown
  // on the card. The rest of the catalogue is sorted by it, so the backlog stays browsable.
  const wanted = g.tags?.length || g.flagged;
  if (!wanted && g.pal.verdict === 'ineligible') return 'ineligible';
  if (!wanted && g.pal.verdict === 'verify') return 'verifying';
  return g.state; // backlog, collecting or ready
}

const SERIAL = /^[A-Z]{4}-\d{5}$/;
let cache = null;
const stamp = pid => { const m = f => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } }; return [m(indexFile(pid)), m(choicesFile(pid)), m(path.join(library, pid))].join('|'); };
let idxCache = null;
function index(pid) {
  const t = fs.statSync(indexFile(pid)).mtimeMs;
  if (idxCache?.pid !== pid || idxCache.t !== t) idxCache = { pid, t, idx: JSON.parse(fs.readFileSync(indexFile(pid), 'utf8')) };
  return idxCache.idx;
}

/** The best fetched front for a card, or LaunchBox's Japanese (or American) box front. */
function thumb(pid, g, files) {
  const own = (files?.files || []).filter(f => f.role === 'front' && f.size).sort((a, b) => b.size[0] - a.size[0])[0];
  if (own) return `/library/${pid}/${g.serial}/${own.path}`;
  const want = g.region === 'us' ? /North America|United States/ : /Japan/;
  const lb = (g.launchbox?.images || []).find(i => i.type === 'Box - Front' && want.test(i.region || '')) || (g.launchbox?.images || []).find(i => i.type === 'Box - Front' && !i.region);
  return lb ? `https://images.launchbox-app.com/${encodeURIComponent(lb.file)}` : null;
}

export function boardData(pid) {
  if (!PLATFORMS[pid]) throw new Error(`unknown system ${pid}`);
  if (!fs.existsSync(indexFile(pid))) return { pid, missing: true, columns: COLUMNS, games: [] };
  const key = stamp(pid);
  if (cache?.key === key && cache.pid === pid) return cache.data;
  const studio = Object.fromEntries(studioInfo().map(s => [s.slug, s]));
  const games = catalogue(pid, index(pid)).map(g => {
    const files = g.readiness ? readJson(path.join(gameDir(pid, g.serial), 'sources.json'), null) : null;
    const st = g.slug ? studio[g.slug] : null;
    return {
      serial: g.serial, serials: g.serials, title: g.title, official: g.official, names: g.names || [], region: g.region,
      edition: g.edition || null, year: (g.launchbox?.released || '').slice(0, 4) || null, genre: g.launchbox?.genres || null,
      developer: g.launchbox?.developer || null, publisher: g.launchbox?.publisher || null, rating: g.launchbox?.rating ?? null,
      pal: g.pal, state: g.state, column: column(g, st?.status), status: st?.status || null, next: st?.next || null,
      flagged: !!g.flagged, priority: g.priority || null, tags: g.tags || [], listTitle: g.listTitle || null, contains: g.contains || null,
      note: g.note || null, palNote: g.palNote || null, intakeNote: g.intakeNote || null, translation: g.translation || null, slug: g.slug || null,
      readiness: g.readiness, thumb: (st?.built?.front ? `/out/${g.slug}/front.png?${st.built.front}` : null) || thumb(pid, g, files), images: g.launchbox?.images?.length || 0,
    };
  });
  const data = { pid, built: index(pid).built, sources: index(pid).sources, columns: COLUMNS, games };
  cache = { key, pid, data };
  return data;
}

export function gameData(pid, serial) {
  const g = catalogue(pid, index(pid)).find(x => x.serial === serial);
  if (!g) return null;
  const files = readJson(path.join(gameDir(pid, serial), 'sources.json'), null);
  const info = readJson(path.join(gameDir(pid, serial), 'info.json'), null);
  return { ...boardData(pid).games.find(x => x.serial === serial), launchbox: g.launchbox, info: g.info, infoPage: info,
    files: (files?.files || []).map(f => ({ ...f, src: `/library/${pid}/${serial}/${f.path}` })), fetched: files?.fetched || null };
}

const FIELDS = { flag: v => (v ? true : undefined), priority: v => (v ? +v : undefined), state: v => v || undefined, note: v => v || undefined,
  pal: v => v || undefined, palNote: v => v || undefined };
const STATES = ['backlog', 'collecting', 'ready', 'parked', 'reference', 'excluded'];

export function setChoice(pid, serial, set) {
  if (!SERIAL.test(serial) || !index(pid).games.some(g => g.serial === serial)) throw new Error('unknown serial');
  const c = loadChoices(pid), e = c.games[serial] ||= { title: index(pid).games.find(g => g.serial === serial).title };
  for (const [k, v] of Object.entries(set || {})) {
    if (!(k in FIELDS)) throw new Error(`can't set ${k}`);
    if (k === 'state' && v && !STATES.includes(v)) throw new Error(`state is one of ${STATES.join(', ')} (started comes from npm run start-game)`);
    if (k === 'state' && e.state === 'started') throw new Error('this game is started: change its status card instead');
    if (k === 'pal' && v && !['eligible', 'verify', 'ineligible'].includes(v)) throw new Error('bad PAL ruling');
    const val = FIELDS[k](v);
    if (val === undefined) delete e[k]; else e[k] = val;
    if (k === 'pal') { if (val) e.palChecked = new Date().toISOString().slice(0, 10); else { delete e.palChecked; delete e.palNote; } }
  }
  saveChoices(pid, c);
  cache = null;
  return gameData(pid, serial);
}

const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp' };

export function cataloguePlugin() {
  return {
    name: 'retro-repro-catalogue',
    configureServer(server) {
      const send = (res, status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(body)); };
      server.middlewares.use('/api/catalogue', async (req, res) => {
        const u = new URL(req.url, 'http://x'), pid = u.searchParams.get('pid') || 'ps1';
        try {
          if (u.pathname === '/' && req.method === 'GET') return send(res, 200, boardData(pid));
          if (u.pathname === '/game' && req.method === 'GET') { const g = gameData(pid, u.searchParams.get('serial')); return g ? send(res, 200, g) : send(res, 404, { error: 'not found' }); }
          if (u.pathname === '/set' && req.method === 'POST') {
            let body = ''; for await (const chunk of req) body += chunk;
            const b = JSON.parse(body || '{}');
            return send(res, 200, setChoice(b.pid || pid, b.serial, b.set));
          }
          send(res, 404, { error: 'not found' });
        } catch (err) { send(res, 400, { error: err.message }); }
      });
      // Library files: only images, only inside the library folder.
      server.middlewares.use('/library', (req, res, next) => {
        const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
        const file = path.resolve(library, rel);
        if (!file.startsWith(library + path.sep) || rel.split('/').some(p => p.startsWith('.') || p.startsWith('_')) || !TYPES[path.extname(file).toLowerCase()] || !fs.existsSync(file)) return next();
        res.setHeader('content-type', TYPES[path.extname(file).toLowerCase()]);
        res.setHeader('cache-control', 'max-age=3600');
        fs.createReadStream(file).pipe(res);
      });
    },
  };
}
