// npm run start-game -- <system> <serial|search> [slug]
//
// Turns a catalogue entry into a game folder, ready for research and concepts:
//   games/<slug>/settings.json  title, serial and platform only; the design comes later
//   games/<slug>/STATUS.md      the status card, at "research", with what the readiness check found missing
//   games/<slug>/sources.md     the sources file the audit reads, with the catalogue's links
//   games/<slug>/art/           a copy of the library's files (launchbox/, psxdc/), untracked as always, and a
//                               README.md listing every file with its source (tracked)
// and marks the game "started" in catalogue/<system>.json. It refuses to overwrite an existing folder.
import fs from 'node:fs';
import path from 'node:path';
import { platform, catalogue, loadChoices, saveChoices, gameDir, readJson, root, norm } from './lib.mjs';

const [pid, q, slugArg] = process.argv.slice(2);
if (!pid || !q) { console.error('Usage: npm run start-game -- <system> <serial|search> [slug]'); process.exit(1); }
const P = platform(pid);
const games = catalogue(pid);
const s = q.toUpperCase().replace(/^([A-Z]{4})[\s_-]?(\d{5})$/, '$1-$2');
const hits = games.filter(g => g.serials.includes(s)).length ? games.filter(g => g.serials.includes(s)) : games.filter(g => norm(g.title).includes(norm(q)));
if (hits.length !== 1) { console.error(hits.length ? `"${q}" matches ${hits.length} games; use the serial.` : `Nothing matches "${q}".`); process.exit(1); }
const g = hits[0];
if (g.slug) { console.error(`${g.title} is already started as games/${g.slug}.`); process.exit(1); }
const slug = slugArg || norm(g.title).replace(/\s+/g, '-').slice(0, 50);
const dir = path.join(root, 'games', slug);
if (fs.existsSync(dir)) { console.error(`games/${slug} already exists. Pass another slug.`); process.exit(1); }

const serial = g.serial.replace('-', ' '), lib = gameDir(pid, g.serial), src = readJson(path.join(lib, 'sources.json'), null), info = readJson(path.join(lib, 'info.json'), null);
fs.mkdirSync(path.join(dir, 'art'), { recursive: true });

// Art: copy the library files in, so the game folder stands on its own like the others.
let copied = 0;
for (const f of src?.files || []) {
  const from = path.join(lib, f.path), to = path.join(dir, 'art', f.path);
  if (!fs.existsSync(from)) continue;
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); copied++;
}
const byRole = r => (src?.files || []).filter(f => f.role === r && f.size).sort((a, b) => b.size[0] - a.size[0]);
const pick = r => byRole(r)[0] ? `art/${byRole(r)[0].path}` : undefined;

fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({
  schema: 3, platform: P.housePlatform, specOverrides: {},
  game: { title: g.title, serial },
  cover: { title: g.title, spine: g.title, frontRepro: false },
  images: Object.fromEntries(Object.entries({ art: pick('front'), discArt: pick('disc'), tlogo: pick('logo'), shots: byRole('screenshot').slice(0, 4).map(f => `art/${f.path}`) }).filter(([, v]) => v && (!Array.isArray(v) || v.length))),
}, null, 2) + '\n');

const r = g.readiness, lb = g.launchbox;
fs.writeFileSync(path.join(dir, 'STATUS.md'), `# ${g.title}

Status: research
Platform: ${P.housePlatform} · ${serial}
Direction: None picked yet.
Brief: research/${slug}.md (to write)
PRs: none
Next: Research dossier and two or three concepts (see DECISIONS.md, Process).

## Decisions for this game

- None yet. Studio-wide rulings are in \`DECISIONS.md\`.

## Waiting on Jake

${r?.missing.length ? r.missing.map(m => `- ${m}`).join('\n') : '- Nothing yet.'}

## Notes

- Started from the catalogue on ${new Date().toISOString().slice(0, 10)}${r ? `, readiness ${r.score}/100` : ', art not fetched yet'}. ${copied} library files copied into \`art/\`.
- The settings point the front, disc, logo and screenshots at the largest fetched files as placeholders, not a design.
`);

fs.writeFileSync(path.join(dir, 'sources.md'), `# ${g.title} – sources

Every gameplay claim on the back of the box and in the manual needs a source here, or the word ASSUMED until it has been
checked in the game. One section per manual page, named exactly as the page title. \`npm run audit -- ${slug}\` reads this file.

## Catalogue

- psxdatacenter: ${g.info || '–'}${info?.developer ? ` (${info.developer} / ${info.publisher}, ${info.released})` : ''}
- LaunchBox: ${lb ? `https://gamesdb.launchbox-app.com/games/details/${lb.id}` : 'no match'}${lb?.wikipedia ? `\n- Wikipedia: ${lb.wikipedia}` : ''}
- Translation: ${g.translation || 'not recorded'}

## Back of box

- ASSUMED: nothing written yet.
`);

const rows = (src?.files || []).map(f => `| \`${f.path}\` | ${f.role} | ${f.size ? f.size.join(' × ') : '?'} | ${f.source}${f.region ? `, ${f.region}` : ''} | ${f.url} |`);
fs.writeFileSync(path.join(dir, 'art', 'README.md'), `# ${g.title} art

Your own image files go here (they are gitignored). These came from the catalogue library
(\`~/Documents/retro-library/${pid}/${g.serial}/\`, \`npm run fetch\`), and \`sources.json\` there has dates and checksums.

| File | Role | Pixels | Source | URL |
|---|---|---|---|---|
${rows.join('\n') || '| – | | | | |'}
`);

const c = loadChoices(pid);
Object.assign(c.games[g.serial] ||= { title: g.title }, { state: 'started', slug });
delete c.games[g.serial].queued; // off the brief queue once started
saveChoices(pid, c);
console.log(`Started ${g.title} as games/${slug}: settings.json, STATUS.md, sources.md and ${copied} art files.\nNext: /game ${slug}`);
