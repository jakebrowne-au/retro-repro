// Dev-server endpoints for the design desk (src/ui/desk): briefs, Q&A, action items and mood boards, kept per variant
// in games/<slug>/design.json (see docs/design-desk.md for the format).
//   GET  /api/design                  the tree: sets → games → variants (each variant one games/<slug>/ folder)
//   GET  /api/design/<slug>           that folder's design.json, plus its game's (the game-wide notes live there)
//   PUT  /api/design/<slug>           replace that folder's design.json (the page sends the whole file)
//   POST /api/design/<slug>/copy      { from, part: 'cover'|'manual' }: copy one part of settings.json from another variant
//   POST /api/design/<slug>/ref?name= raw image body: saved to games/<game>/art/refs/<name> for the mood board
//   GET  /api/design/<slug>/art       every image under games/<game>/art/ (to pick mood board references from)
// A folder without design.json is still listed: it falls back to settings.json and STATUS.md.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const gamesDir = process.env.RR_GAMES_DIR ? path.resolve(process.env.RR_GAMES_DIR) : path.join(root, 'games');
const SLUG = /^[a-z0-9][a-z0-9-]{0,60}$/;
const IMG = /\.(png|jpe?g|gif|webp|svg)$/i;
const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };

export const BRIEF_FIELDS = ['idea', 'palette', 'type', 'front', 'back', 'disc', 'manual', 'poster', 'extras', 'references'];
export const PIECES = ['front', 'back', 'disc', 'manual', 'poster', 'inlay'];

export function blankDesign(slug) {
  const s = json(path.join(gamesDir, slug, 'settings.json')) || {};
  const card = read(path.join(gamesDir, slug, 'STATUS.md'));
  const status = (card.match(/^Status:\s*(.+)$/m) || [])[1]?.trim() || '';
  return {
    game: s.game?.parent || slug,
    variant: s.game?.edition || '',
    status,
    brief: Object.fromEntries(BRIEF_FIELDS.map(k => [k, ''])),
    qa: [], actions: [], moodboard: [],
    pieces: Object.fromEntries(PIECES.map(k => [k, { status: '', note: '' }])),
  };
}

export function readDesign(slug) {
  const d = json(path.join(gamesDir, slug, 'design.json'));
  const b = blankDesign(slug);
  if (!d) return { ...b, missing: true };
  return { ...b, ...d, brief: { ...b.brief, ...(d.brief || {}) }, pieces: { ...b.pieces, ...(d.pieces || {}) } };
}

const folders = () => fs.existsSync(gamesDir)
  ? fs.readdirSync(gamesDir).filter(s => SLUG.test(s) && fs.existsSync(path.join(gamesDir, s, 'settings.json'))).sort() : [];

/** Sets → games → variants. A folder with discOf is a disc of another variant, listed under it. */
export function tree() {
  const all = folders().map(slug => {
    const d = readDesign(slug), s = json(path.join(gamesDir, slug, 'settings.json')) || {};
    const open = d.qa.filter(q => !q.a).length, todo = d.actions.filter(a => !a.done);
    return {
      slug, game: d.game, set: d.set || '', platform: s.platform || 'ps1-pal', status: d.status || '', discOf: d.discOf || '',
      // A folder with no variant name is the game's own scaffold folder (start-edition) or an unnamed pass: label it
      // plainly and list it after the named editions, so a finished edition is always the first entry.
      variant: d.variant || (slug === d.game ? 'Game folder (scaffold)' : slug), order: d.order ?? (d.variant ? 50 : 90), title: d.title || s.game?.title || slug, serial: s.game?.serial || '',
      openQuestions: open, jakeTodo: todo.filter(a => a.owner === 'jake').length, claudeTodo: todo.filter(a => a.owner !== 'jake').length,
      hasDesign: !d.missing,
    };
  });
  const games = new Map();
  for (const v of all.filter(v => !v.discOf)) {
    if (!games.has(v.game)) games.set(v.game, { slug: v.game, title: '', set: '', variants: [] });
    games.get(v.game).variants.push({ ...v, discs: all.filter(x => x.discOf === v.slug) });
  }
  for (const g of games.values()) {
    const head = g.variants.find(v => v.slug === g.slug) || g.variants[0];
    const gd = readDesign(g.slug);
    g.title = gd.gameTitle || head.title.replace(/\s+[–:-]\s+.*$/, '');
    g.jakeTodo = (gd.gameWide?.actions || []).filter(a => !a.done && a.owner === 'jake').length;
    g.set = g.variants.map(v => v.set).find(Boolean) || '';
    g.variants.sort((a, b) => a.order - b.order || a.variant.localeCompare(b.variant));
  }
  const sets = new Map();
  for (const g of [...games.values()].sort((a, b) => (a.set || a.title).localeCompare(b.set || b.title) || a.title.localeCompare(b.title))) {
    const k = g.set || '';
    if (!sets.has(k)) sets.set(k, []);
    sets.get(k).push(g);
  }
  // Games without a set are listed one by one, in title order with the sets.
  const out = [];
  for (const [name, list] of sets) if (name) out.push({ set: name, games: list }); else for (const g of list) out.push({ set: '', games: [g] });
  return out.sort((a, b) => (a.set || a.games[0].title).localeCompare(b.set || b.games[0].title));
}

function walk(dir, base = dir, out = []) {
  let list; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const d of list) {
    if (d.name.startsWith('.')) continue;
    const full = path.join(dir, d.name);
    let isDir = d.isDirectory(), isFile = d.isFile();
    if (d.isSymbolicLink()) { try { const s = fs.statSync(full); isDir = s.isDirectory(); isFile = s.isFile(); } catch { continue; } }
    if (isDir) walk(full, base, out);
    else if (isFile && IMG.test(d.name)) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

export function designPlugin() {
  return {
    name: 'retro-repro-design',
    configureServer(server) {
      server.middlewares.use('/api/design', async (req, res) => {
        const send = (status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(body)); };
        const body = async (raw = false) => { const chunks = []; for await (const c of req) chunks.push(c); const b = Buffer.concat(chunks); return raw ? b : JSON.parse(b.toString('utf8') || '{}'); };
        try {
          const url = new URL(req.url, 'http://x');
          const [slug, action] = url.pathname.replace(/^\/+|\/+$/g, '').split('/').map(decodeURIComponent);
          if (!slug && req.method === 'GET') return send(200, tree());
          if (!SLUG.test(slug) || !fs.existsSync(path.join(gamesDir, slug, 'settings.json'))) return send(404, { error: 'no such game folder' });
          const design = readDesign(slug), gameDir = path.join(gamesDir, SLUG.test(design.game) ? design.game : slug);
          if (!action && req.method === 'GET') {
            // the edit recipe's proof sheets (npm run recipe -- <slug> --proof), shown beside the change list
            const pd = path.join(path.dirname(gamesDir), 'out', 'recipe', slug), proofs = fs.existsSync(pd) ? fs.readdirSync(pd).filter(f => f.endsWith('-proof.jpg')).sort().map(f => `/out/recipe/${slug}/${f}`) : [];
            return send(200, { slug, design, proofs, recipe: fs.existsSync(path.join(gamesDir, slug, 'recipe.json')), game: design.game !== slug ? readDesign(design.game) : null });
          }
          if (!action && req.method === 'PUT') {
            const d = await body(); delete d.missing;
            fs.writeFileSync(path.join(gamesDir, slug, 'design.json'), JSON.stringify(d, null, 2) + '\n');
            return send(200, { ok: true });
          }
          if (action === 'art' && req.method === 'GET') return send(200, { base: `/games/${path.basename(gameDir)}/art/`, files: walk(path.join(gameDir, 'art')).sort() });
          if (action === 'ref' && req.method === 'POST') {
            const name = (url.searchParams.get('name') || 'ref.png').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+/, '');
            if (!IMG.test(name)) return send(400, { error: 'images only (png, jpg, gif, webp, svg)' });
            const dir = path.join(gameDir, 'art', 'refs'); fs.mkdirSync(dir, { recursive: true });
            let file = name, n = 1; while (fs.existsSync(path.join(dir, file))) file = name.replace(/(\.[a-z]+)$/, `-${++n}$1`);
            fs.writeFileSync(path.join(dir, file), await body(true));
            return send(200, { src: `refs/${file}` });
          }
          if (action === 'copy' && req.method === 'POST') {
            const { from, part } = await body();
            if (!SLUG.test(from) || !['cover', 'manual'].includes(part)) return send(400, { error: 'from must be a game folder, part cover or manual' });
            const src = json(path.join(gamesDir, from, 'settings.json')), file = path.join(gamesDir, slug, 'settings.json'), dst = json(file);
            if (!src?.[part]) return send(400, { error: `${from} has no ${part}` });
            dst[part] = src[part];
            // The images that part points at come along, made relative to this folder when they lived in the other one.
            const fix = v => typeof v === 'string' && !v.startsWith('../') && !v.startsWith('/') && IMG.test(v) ? `../${from}/${v}` : v;
            for (const [k, v] of Object.entries(src.images || {})) if (!(k in (dst.images ||= {}))) dst.images[k] = fix(v);
            fs.writeFileSync(file, JSON.stringify(dst, null, 2) + '\n');
            return send(200, { ok: true });
          }
          send(405, { error: 'method not allowed' });
        } catch (err) { send(500, { error: err.message }); }
      });
    },
  };
}
