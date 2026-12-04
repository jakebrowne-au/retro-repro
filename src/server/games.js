// Dev-server endpoints for game folders:
//   GET /api/games              list of { slug, title, platform }
//   GET /api/games/:slug        games/<slug>/settings.json
//   PUT /api/games/:slug        { part: 'cover'|'manual', platform, game, cover|manual } merged into settings.json
// Images are served as plain files from /games/<slug>/...
import fs from 'node:fs';
import path from 'node:path';
import { migrate, SCHEMA } from '../schema/migrate.js';

const root = path.resolve(import.meta.dirname, '../..');
// RR_GAMES_DIR points somewhere else (the tests use a fixture copy of Harmful Park).
const gamesDir = process.env.RR_GAMES_DIR ? path.resolve(process.env.RR_GAMES_DIR) : path.join(root, 'games');
const SLUG = /^[a-z0-9][a-z0-9-]{0,60}$/;

export function readGame(slug) {
  if (!SLUG.test(slug)) throw new Error('bad game name');
  const file = path.join(gamesDir, slug, 'settings.json');
  return migrate(JSON.parse(fs.readFileSync(file, 'utf8')));
}

export function listGames() {
  if (!fs.existsSync(gamesDir)) return [];
  return fs.readdirSync(gamesDir).filter(s => SLUG.test(s) && fs.existsSync(path.join(gamesDir, s, 'settings.json'))).map(slug => {
    try { const d = readGame(slug); return { slug, title: d.game?.title || '', platform: d.platform }; } catch { return { slug, title: '(unreadable settings.json)', platform: '' }; }
  });
}

export function gamesPlugin() {
  return {
    name: 'retro-repro-games',
    configureServer(server) {
      server.middlewares.use('/api/games', async (req, res) => {
        const send = (status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(body, null, 2)); };
        try {
          const slug = decodeURIComponent(req.url.replace(/^\/+|\?.*$/g, ''));
          if (!slug && req.method === 'GET') return send(200, listGames());
          if (!SLUG.test(slug)) return send(400, { error: 'bad game name' });
          if (req.method === 'GET') return send(200, readGame(slug));
          if (req.method === 'PUT') {
            let body = ''; for await (const chunk of req) body += chunk;
            const { part, platform, game, ...rest } = JSON.parse(body);
            if (part !== 'cover' && part !== 'manual') return send(400, { error: 'part must be cover or manual' });
            const file = path.join(gamesDir, slug, 'settings.json');
            const doc = fs.existsSync(file) ? migrate(JSON.parse(fs.readFileSync(file, 'utf8'))) : { schema: SCHEMA, images: {} };
            doc.platform = platform || doc.platform || 'ps1-pal';
            doc.game = { ...(doc.game || {}), ...(game || {}) };
            doc[part] = rest[part];
            fs.mkdirSync(path.dirname(file), { recursive: true });
            fs.writeFileSync(file, JSON.stringify(doc, null, 2) + '\n');
            return send(200, { ok: true });
          }
          send(405, { error: 'method not allowed' });
        } catch (err) { send(500, { error: err.message }); }
      });
    },
  };
}
