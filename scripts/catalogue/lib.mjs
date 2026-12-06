// Shared pieces of the catalogue tools (scripts/catalogue/): where things live, the platform table, the merged
// catalogue, polite downloads, image sizes and the readiness score.
//
// Two layers, so the repo stays small and Jake's choices stay in git:
//   ~/Documents/retro-library/<platform>/index.json   every known game, rebuilt by `npm run catalogue -- import`
//                                                     (generated; never edit by hand)
//   catalogue/<platform>.json (tracked)               Jake's choices per game, by serial: flag, priority, state,
//                                                     translation, notes, slug, and match fixes (launchbox id)
// RR_LIBRARY moves the library somewhere else (an external drive, say).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const root = path.resolve(import.meta.dirname, '../..');
export const library = process.env.RR_LIBRARY ? path.resolve(process.env.RR_LIBRARY) : path.join(os.homedir(), 'Documents', 'retro-library');

// One entry per system. `launchbox` is the platform name in LaunchBox's metadata; `lists` are psxdatacenter's
// release lists (serials and official titles) by region. Another system adds an entry with its own serial source.
export const PLATFORMS = {
  ps1: {
    name: 'PlayStation',
    launchbox: 'Sony Playstation',
    lists: { jp: 'https://psxdatacenter.com/jlist.html', us: 'https://psxdatacenter.com/ulist.html', eu: 'https://psxdatacenter.com/plist.html' },
    infoBase: 'https://psxdatacenter.com/',
    // Redump's disc list with serials: the PAL check's main evidence (scripts/catalogue/pal.mjs).
    redump: 'http://redump.org/datfile/psx/serial,version',
    // Print sizes in mm of what each image becomes, for the 300 dpi readiness check (PS1 PAL case; JP jewel back).
    print: { front: 123, back: 151, disc: 118 },
    housePlatform: 'ps1-pal',
  },
};
export function platform(id) {
  const p = PLATFORMS[id];
  if (!p) { console.error(`Unknown system "${id}". Known: ${Object.keys(PLATFORMS).join(', ')}`); process.exit(1); }
  return p;
}

export const sourcesDir = (...p) => path.join(library, '_sources', ...p);
export const gameDir = (pid, serial) => path.join(library, pid, serial);
export const indexFile = pid => path.join(library, pid, 'index.json');
export const choicesFile = pid => path.join(root, 'catalogue', `${pid}.json`);

export const readJson = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
export const writeJson = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2) + '\n'); };

export function loadIndex(pid) {
  const idx = readJson(indexFile(pid));
  if (!idx) { console.error(`No catalogue for ${pid} yet. Run: npm run catalogue -- import ${pid}`); process.exit(1); }
  return idx;
}
export const loadChoices = pid => readJson(choicesFile(pid), { platform: pid, games: {} });
export function saveChoices(pid, c) {
  // Sorted by serial, so diffs in git stay readable.
  c.games = Object.fromEntries(Object.entries(c.games).sort(([a], [b]) => a.localeCompare(b)));
  writeJson(choicesFile(pid), c);
}

/** Every game with Jake's choices and the fetched files' facts merged in. */
export function catalogue(pid, idx = loadIndex(pid)) {
  const choices = loadChoices(pid).games, P = platform(pid);
  return idx.games.map(g => {
    const c = choices[g.serial] || {};
    const files = readJson(path.join(gameDir(pid, g.serial), 'sources.json'), null);
    const game = { ...g, ...c, flagged: !!c.flag, state: c.state || (files ? 'collecting' : 'backlog') };
    // Jake's ruling on PAL eligibility ("pal": "eligible", with "palNote") beats the computed one.
    game.pal = c.pal ? { verdict: c.pal, evidence: [`Ruled by Jake${c.palChecked ? ` on ${c.palChecked}` : ''}${c.palNote ? `: ${c.palNote}` : ''}`], checked: c.palChecked || null, ruled: true, computed: g.pal } : g.pal;
    game.readiness = files ? readiness(files, game, P) : null;
    if (game.readiness?.score >= 70 && game.state === 'collecting') game.state = 'ready';
    return game;
  });
}

export const norm = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/&/g, ' and ').replace(/['’`.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export const sleep = ms => new Promise(r => setTimeout(r, ms));
let last = 0;
/** GET with a pause between requests (polite to small fan sites) and a few retries. Returns a Buffer or null on 404. */
export async function get(url, { gap = 1200, tries = 3 } = {}) {
  for (let t = 1; t <= tries; t++) {
    const wait = last + gap - Date.now(); if (wait > 0) await sleep(wait);
    last = Date.now();
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'retro-repro-catalogue/1.0 (personal fan reproduction project)' } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (t === tries) throw new Error(`${url}: ${e.message}`); await sleep(2000 * t); }
  }
}

/** Pixel size of a PNG, JPEG, GIF or WebP from its header, or null. */
export function imageSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length > 10 && b.toString('latin1', 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8)];
  if (b.length > 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const k = b.toString('latin1', 12, 16);
    if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (k === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return null;
}

/** The best file for a role: Jake's own scans first (source "owner", added on the pipeline board), then the widest. */
export function bestFile(files, role, ok = () => true) {
  return (files?.files || []).filter(f => f.role === role && f.size && (f.source === 'owner' || ok(f)))
    .sort((a, b) => (b.source === 'owner') - (a.source === 'owner') || b.size[0] - a.size[0])[0] || null;
}

/** What an official edition needs sourced (front, back and disc scans at print size; a clear logo helps), for the
 *  pipeline board's checklist and `catalogue queue`. Each piece: { file, px, need, great, status } where status is
 *  missing, low (under 300 dpi), ok (300 dpi) or great (600 dpi, what Jake's own scans should be). */
export function checklist(files, P) {
  const out = {};
  for (const [role, mm] of Object.entries(P.print)) {
    const f = bestFile(files, role), need = Math.round(mm / 25.4 * 300), px = f?.size[0] || 0;
    out[role] = { file: f?.path || null, source: f?.source || null, px, need, great: need * 2, status: !f ? 'missing' : px >= need * 2 ? 'great' : px >= need ? 'ok' : 'low' };
  }
  const logo = bestFile(files, 'logo');
  out.logo = { file: logo?.path || null, source: logo?.source || null, px: logo?.size[0] || 0, optional: true, status: logo ? 'ok' : 'missing' };
  return out;
}

/** Readiness 0–100 from what was fetched: can the front, back and disc print at 300 dpi, and is there enough else.
 *  Returns { score, have: {…}, missing: [...] }. The weights favour the cover art, which can't be made up. */
export function readiness(files, game, P) {
  const best = role => Math.max(0, ...files.files.filter(f => f.role === role && f.size).map(f => f.size[0]));
  const need = mm => Math.round(mm / 25.4 * 300);
  const part = (role, mm, pts) => { const px = best(role), n = need(mm); return { px, need: n, pts: px ? Math.min(1, px / n) * pts : 0 }; };
  const front = part('front', P.print.front, 30), back = part('back', P.print.back, 20), disc = part('disc', P.print.disc, 15);
  const shots = files.files.filter(f => f.role === 'screenshot').length, logo = files.files.some(f => f.role === 'logo');
  const translated = game.translation && !/^(none|no|unknown)$/i.test(game.translation);
  const score = Math.round(front.pts + back.pts + disc.pts + Math.min(1, shots / 6) * 10 + (logo ? 10 : 0) + (translated ? 15 : 0));
  const missing = [];
  for (const [k, v] of Object.entries({ front, back, disc })) if (v.px < v.need) missing.push(v.px ? `${k} ${v.px} px (needs ${v.need})` : `${k} scan`);
  if (shots < 6) missing.push(`screenshots (${shots} of 6)`);
  if (!logo) missing.push('clear logo');
  if (!translated) missing.push(game.translation ? `translation: ${game.translation}` : 'translation status');
  return { score, have: { front: front.px, back: back.px, disc: disc.px, shots, logo }, missing };
}
