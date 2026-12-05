// Dev-server endpoints for the asset viewer (src/ui/assets):
//   GET /api/assets/game/<slug>   every image file in games/<slug>/art/: pixel size, bytes, and its line in the folder's
//                                 provenance table (art/README.md) or the catalogue library's sources.json
//   GET /api/assets/shared        the shared logos (assets/logos/**) and the logo-type slots of every game (publisher,
//                                 developer, console marks, badges): format, pixel size or vector facts, which games use
//                                 each file
// How sharply each file prints in each slot is measured in the browser, by drawing the pieces at 1 unit = 1 mm
// (src/ui/assets/measure.js), because only the renderer knows how big each image is drawn.
import fs from 'node:fs';
import path from 'node:path';
import { imageSize } from '../../scripts/catalogue/lib.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const gamesDir = process.env.RR_GAMES_DIR ? path.resolve(process.env.RR_GAMES_DIR) : path.join(root, 'games');
const logosDir = path.join(root, 'assets', 'logos');
const SLUG = /^[a-z0-9][a-z0-9-]{0,60}$/;
const IMG = /\.(png|jpe?g|gif|webp|svg)$/i;
const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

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

/** Facts about one image file: format, pixels (or the SVG's size and whether it is really vector), bytes. */
export function fileFacts(file) {
  const st = fs.statSync(file), ext = path.extname(file).slice(1).toLowerCase().replace('jpeg', 'jpg');
  if (ext === 'svg') {
    const s = fs.readFileSync(file, 'utf8');
    const vb = (s.match(/viewBox="([^"]+)"/) || [])[1]?.trim().split(/[\s,]+/).map(Number);
    const embedded = (s.match(/<image\b/g) || []).length;
    return { format: 'svg', vector: !embedded, embedded, paths: (s.match(/<(path|polygon|rect|circle|ellipse)\b/g) || []).length,
      size: vb ? [Math.round(vb[2]), Math.round(vb[3])] : null, bytes: st.size, mtime: Math.round(st.mtimeMs) };
  }
  const fd = fs.openSync(file, 'r'), buf = Buffer.alloc(Math.min(st.size, 512 * 1024)); fs.readSync(fd, buf, 0, buf.length, 0); fs.closeSync(fd);
  return { format: ext, vector: false, size: imageSize(buf), bytes: st.size, mtime: Math.round(st.mtimeMs) };
}

/** A game's art/README.md provenance: { "<path>": "the rest of its table row" } for rows that name a file in backticks. */
function provenance(slug) {
  const out = {};
  let md = ''; try { md = fs.readFileSync(path.join(gamesDir, slug, 'art', 'README.md'), 'utf8'); } catch { return out; }
  for (const line of md.split('\n')) {
    const m = line.match(/^\|\s*`([^`]+)`\s*\|(.*)\|\s*$/);
    if (m) out[m[1].replace(/^art\//, '')] = m[2].split('|').map(s => s.trim()).filter(Boolean).join(' · ');
    const b = line.match(/^-\s*`([^`]+)`:\s*(.+)$/);
    if (b && !out[b[1]]) out[b[1]] = b[2].trim();
  }
  return out;
}

export function gameAssets(slug) {
  if (!SLUG.test(slug)) throw new Error('bad game name');
  const dir = path.join(gamesDir, slug, 'art'), prov = provenance(slug);
  // A library copy made by start-game has a sources.json next to it in the library; the README table covers it.
  return { slug, files: walk(dir).map(p => ({ path: `art/${p}`, ...fileFacts(path.join(dir, p)), source: prov[p] || prov[path.basename(p)] || null })) };
}

// Image slots that hold marks rather than art: console marks, publisher and developer logos, ratings and badges.
const MARK_SLOTS = ['logo', 'mark', 'cd', 'pub', 'fpub', 'discPub', 'discFpub', 'discCd', 'vs', 'badges', 'flags', 'fpubL'];

export function sharedAssets() {
  const games = fs.existsSync(gamesDir) ? fs.readdirSync(gamesDir).filter(s => SLUG.test(s) && fs.existsSync(path.join(gamesDir, s, 'settings.json'))) : [];
  const files = new Map(); // absolute path -> { rel, uses: [{ game, slot }] }
  const use = (abs, rel, game, slot) => { if (!files.has(abs)) files.set(abs, { rel, uses: [] }); if (game) files.get(abs).uses.push({ game, slot }); };
  for (const rel of walk(logosDir)) use(path.join(logosDir, rel), `assets/logos/${rel}`);
  for (const game of games) {
    const doc = json(path.join(gamesDir, game, 'settings.json')) || {}, im = doc.images || {};
    const each = (slot, v) => { for (const p of [v].flat().filter(x => typeof x === 'string')) {
      const abs = path.resolve(gamesDir, game, p);
      const inLogos = abs.startsWith(logosDir + path.sep);
      if (inLogos || MARK_SLOTS.includes(slot.split(/[.:]/).pop()) || /(^|:)(fpub|pub|logo|mark|cd)$/.test(slot))
        use(abs, inLogos ? `assets/logos/${path.relative(logosDir, abs).split(path.sep).join('/')}` : `games/${game}/${p}`, game, slot);
    } };
    for (const [k, v] of Object.entries(im)) if (k !== 'manual' && k !== 'layers') each(k, v);
    for (const [k, v] of Object.entries(im.manual || {})) if (k !== 'pages') each(`manual.${k}`, v);
    for (const [k, v] of Object.entries(im.manual?.pages || {})) if (/:(fpub|pub|logo|mark|cd)$/.test(k) || String(v).includes('assets/logos/')) each(`manual page ${k}`, v);
  }
  return { files: [...files.entries()].map(([abs, f]) => ({ path: f.rel, uses: f.uses, missing: !fs.existsSync(abs), ...(fs.existsSync(abs) ? fileFacts(abs) : {}),
    games: [...new Set(f.uses.map(u => u.game))] })).sort((a, b) => a.path.localeCompare(b.path)) };
}

/** Saves a traced SVG into assets/logos/<platform>/traced/ (ignored by git, as every logo is) with a .json note of
 *  where it came from. Jake's ruling of 5 December 2026: trace only his own scans, locally, never committed. */
export function saveTrace({ platform, name, svg, source, options, replace }) {
  if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(platform || '')) throw new Error('platform: lower-case letters, digits and dashes');
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(name || '')) throw new Error('name: lower-case letters, digits and dashes');
  if (typeof svg !== 'string' || !/^<svg[\s>]/.test(svg.trim()) || /<script|on\w+=|<foreignObject|xlink:href="(?!#)/i.test(svg)) throw new Error('not a plain SVG');
  const dir = path.join(logosDir, platform, 'traced'), file = path.join(dir, `${name}.svg`), rel = `assets/logos/${platform}/traced/${name}.svg`;
  if (fs.existsSync(file) && !replace) return { exists: true, path: rel, error: 'already exists' };
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, svg);
  fs.writeFileSync(file.replace(/\.svg$/, '.json'), JSON.stringify({ traced: new Date().toISOString(), source: source || null, options: options || null, tool: 'imagetracer.js 1.2.6 (src/ui/assets/trace.js)' }, null, 2) + '\n');
  return { path: rel };
}

export function assetsPlugin() {
  return {
    name: 'retro-repro-assets',
    configureServer(server) {
      server.middlewares.use('/api/assets', (req, res) => {
        const send = (status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(body)); };
        try {
          const u = req.url.split('?')[0].replace(/^\/+/, '').split('/').map(decodeURIComponent);
          if (u[0] === 'shared') return send(200, sharedAssets());
          if (u[0] === 'trace' && req.method === 'POST') {
            let body = ''; req.on('data', c => { body += c; if (body.length > 20e6) req.destroy(); });
            req.on('end', () => { try { const out = saveTrace(JSON.parse(body || '{}')); send(out.exists ? 409 : 200, out); } catch (err) { send(400, { error: err.message }); } });
            return;
          }
          if (u[0] === 'game' && u[1]) return send(200, gameAssets(u[1]));
          send(404, { error: 'not found' });
        } catch (err) { send(400, { error: err.message }); }
      });
    },
  };
}
