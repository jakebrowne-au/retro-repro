// npm run catalogue -- import <system> [--refresh]
//
// Builds ~/Documents/retro-library/<system>/index.json: every Japanese release of the system, with its serials and
// official title (psxdatacenter's release lists), matched to LaunchBox's metadata (title, developer, publisher, date,
// genres, overview and its list of images), and a Japan-only flag from whether a western release exists.
// Sources are cached in ~/Documents/retro-library/_sources/; --refresh downloads them again (LaunchBox's dump is
// about 110 MB and changes daily; the lists change rarely). Text only: no images are downloaded here.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { execFileSync } from 'node:child_process';
import { platform, sourcesDir, indexFile, writeJson, norm, get, loadChoices } from './lib.mjs';

export async function importSystem(pid, { refresh = false } = {}) {
  const P = platform(pid);

  // ---- psxdatacenter release lists ----
  const lists = {};
  for (const [region, url] of Object.entries(P.lists)) {
    const f = sourcesDir('psxdatacenter', path.basename(url));
    if (refresh || !fs.existsSync(f)) { console.log(`· downloading ${url}`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, await get(url)); }
    lists[region] = parseList(fs.readFileSync(f, 'latin1'), new URL(url));
    console.log(`· ${region}: ${lists[region].length} releases`);
  }

  // ---- LaunchBox metadata ----
  const lbDir = sourcesDir('launchbox'), xml = path.join(lbDir, 'Metadata.xml');
  if (refresh || !fs.existsSync(xml)) {
    console.log('· downloading LaunchBox Metadata.zip (about 110 MB)');
    fs.mkdirSync(lbDir, { recursive: true });
    fs.writeFileSync(path.join(lbDir, 'Metadata.zip'), await get('https://gamesdb.launchbox-app.com/Metadata.zip', { gap: 0 }));
    execFileSync('unzip', ['-o', '-q', path.join(lbDir, 'Metadata.zip'), 'Metadata.xml', '-d', lbDir]);
  }
  console.log('· reading LaunchBox metadata');
  const lb = await readLaunchBox(xml, P.launchbox);
  console.log(`· LaunchBox: ${lb.games.size} ${P.launchbox} games, ${[...lb.games.values()].reduce((a, g) => a + g.images.length, 0)} images`);

  // ---- match ----
  const byName = new Map();
  // Indexed with and without spaces, because romanisations split words differently ("Kurunarakoi" / "Kuru Nara Koi").
  for (const g of lb.games.values()) for (const n of [g.name, ...g.alt]) for (const k of [norm(n), norm(n).replace(/ /g, '')]) if (k && !byName.has(k)) byName.set(k, g.id);
  const western = new Set();
  for (const r of ['us', 'eu']) for (const x of lists[r] || []) for (const k of keys(x.title)) western.add(k);
  const fixes = loadChoices(pid).games; // Jake's match fixes: { "<serial>": { "launchbox": 12345 } }

  const games = (lists.jp || []).map(x => {
    let id = fixes[x.serial]?.launchbox ?? null, how = id ? 'fixed' : null;
    if (!id) for (const k of keys(x.title)) for (const kk of [k, k.replace(/ /g, '')]) if (!id && byName.has(kk)) { id = byName.get(kk); how = k === norm(x.title) ? 'title' : 'part of title'; }
    const g = id ? lb.games.get(+id) : null;
    const lbWest = g ? [...new Set(g.images.filter(i => i.type.startsWith('Box - Front') && WEST.has(i.region)).map(i => i.region))] : [];
    const listWest = keys(x.title).some(k => western.has(k));
    return {
      serial: x.serial, serials: x.serials, discs: x.serials.length,
      title: (g?.name || titleCase(altTitle(x.title) || bare(x.title))) + (edition(x.title) ? ` [${titleCase(edition(x.title))}]` : ''), official: x.title, edition: edition(x.title), languages: x.languages,
      info: x.info,
      jpOnly: !(lbWest.length || listWest), western: [...lbWest, ...(listWest ? ['western list'] : [])],
      launchbox: g ? { id: g.id, match: how, developer: g.developer, publisher: g.publisher, released: g.released, genres: g.genres, players: g.players, rating: g.rating, wikipedia: g.wikipedia, overview: g.overview?.slice(0, 600), images: g.images } : null,
    };
  });
  const out = { platform: pid, built: new Date().toISOString(), sources: { lists: P.lists, launchbox: 'https://gamesdb.launchbox-app.com/Metadata.zip' }, games };
  writeJson(indexFile(pid), out);
  const matched = games.filter(g => g.launchbox).length, jp = games.filter(g => g.jpOnly).length;
  console.log(`\n${games.length} Japanese releases: ${matched} matched to LaunchBox, ${jp} likely Japan-only.\nWritten to ${indexFile(pid)}`);
  return out;
}

const WEST = new Set(['North America', 'United States', 'Canada', 'Europe', 'United Kingdom', 'Germany', 'France', 'Spain', 'Italy', 'Australia', 'The Netherlands', 'Sweden', 'Oceania', 'Finland', 'Norway', 'Greece']);

/** Lookup keys for a title: the whole title, then each part between " - " (last first), e.g. "HIGH BROWN GAG & PURE
 *  SHOOTING - HARMFUL PARK" → "high brown gag and pure shooting harmful park", "harmful park", … */
function keys(title) {
  const t = bare(title), alt = altTitle(title);
  const parts = t.split(/\s+-\s+/).map(norm).filter(p => p.length > 3);
  return [...new Set([norm(t), ...(alt ? [norm(alt)] : []), ...parts.reverse()])].filter(Boolean);
}
// psxdatacenter puts two kinds of thing in square brackets at the end of a title: a disc count ("[ 2 DISCS ]"), a
// reissue label ("[KONAMI THE BEST]", "[PSONE BOOKS]") or an English title ("[THE ADVENTURE OF LITTLE RALPH]").
const brackets = t => [...t.matchAll(/\[([^\]]*)\]/g)].map(m => m[1].trim());
const bare = t => t.replace(/(\s*-?\s*\[[^\]]*\])+\s*$/g, '').trim();
const REISSUE = /BEST|BOOKS|SUPERLITE|SIMPLE|SELECTION|COLLECTION|REPRINT|LIMITED|PREMIUM|SPECIAL|VALUE|1500|2800|HYAKUTEN|TOKUTEN|SET\b|PACK|EDITION|VERSION|BOX|RE-?RELEASE|SHOKAI|GENTEI/i;
const edition = t => brackets(t).find(b => REISSUE.test(b) && !/DISCS?$/i.test(b)) || null;
const altTitle = t => brackets(t).find(b => !REISSUE.test(b) && !/^\d+\s*DISCS?$/i.test(b)) || null;
const titleCase = s => s.toLowerCase().replace(/\b([a-z])/g, c => c.toUpperCase()).replace(/\b(Of|The|And|A|To|In|On|No)\b/g, (w, _, i) => (i ? w.toLowerCase() : w)).replace(/\b(Ii|Iii|Iv|Vi|Vii|Viii|Ix|Xi)\b/g, w => w.toUpperCase());

function parseList(html, base) {
  const out = [];
  for (const row of html.split(/<tr>/i).slice(1)) {
    const serial = row.match(/class="col2"[^>]*>([\s\S]*?)<\/td>/i), title = row.match(/class="col3"[^>]*>([\s\S]*?)<\/td>/i);
    if (!serial || !title) continue;
    const serials = serial[1].split(/<br\s*\/?>/i).map(s => s.replace(/<[^>]+>|&nbsp;/g, '').trim()).filter(s => /^[A-Z]{4}-\d{5}$/.test(s));
    if (!serials.length) continue;
    const info = (row.match(/href="([^"]+\.html)"/i) || [])[1];
    out.push({
      serial: serials[0], serials,
      title: title[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(),
      languages: ((row.match(/class="col4"[^>]*>([\s\S]*?)<\/td>/i) || [])[1] || '').replace(/<[^>]+>|&nbsp;/g, '').trim(),
      info: info ? new URL(info, base).href : null,
    });
  }
  return out;
}

/** Two passes over the 500 MB XML: the platform's games first, then the images and alternate names for them. */
async function readLaunchBox(file, platformName) {
  const games = new Map();
  const blocks = async (tags, fn) => {
    const rl = readline.createInterface({ input: fs.createReadStream(file, 'utf8'), crlfDelay: Infinity });
    let tag = null, buf = [];
    for await (const line of rl) {
      if (!tag) { const m = line.match(/^\s*<(\w+)>\s*$/); if (m && tags.includes(m[1])) { tag = m[1]; buf = []; } continue; }
      if (line.trim() === `</${tag}>`) { fn(tag, fields(buf)); tag = null; continue; }
      buf.push(line);
    }
  };
  const fields = lines => { const o = {}; let key = null;
    for (const l of lines) { const m = l.match(/^\s*<(\w+)>([\s\S]*?)(<\/\1>)?\s*$/);
      if (m && !key) { if (m[3]) o[m[1]] = unxml(m[2]); else { key = m[1]; o[key] = unxml(m[2]); } }
      else if (key) { const e = l.match(new RegExp(`^([\\s\\S]*?)</${key}>\\s*$`)); if (e) { o[key] += '\n' + unxml(e[1]); key = null; } else o[key] += '\n' + unxml(l); } }
    return o; };
  await blocks(['Game'], (_, g) => {
    if (g.Platform !== platformName) return;
    games.set(+g.DatabaseID, { id: +g.DatabaseID, name: g.Name, alt: [], developer: g.Developer || null, publisher: g.Publisher || null,
      released: g.ReleaseDate?.slice(0, 10) || g.ReleaseYear || null, genres: g.Genres || null, players: g.MaxPlayers ? +g.MaxPlayers : null,
      rating: g.CommunityRating ? +(+g.CommunityRating).toFixed(2) : null, wikipedia: g.WikipediaURL || null, overview: g.Overview || null, images: [] });
  });
  await blocks(['GameImage', 'GameAlternateName'], (tag, x) => {
    const g = games.get(+x.DatabaseID); if (!g) return;
    if (tag === 'GameAlternateName') g.alt.push(x.AlternateName);
    else g.images.push({ file: x.FileName, type: x.Type, region: x.Region || null });
  });
  return { games };
}
const unxml = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
