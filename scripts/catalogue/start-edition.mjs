// npm run start-edition -- <system> <serial> [--slug <slug>] [--worktree]
//
// Everything before the first real decision on an official-style English edition (docs/edition-playbook.md):
//   --worktree   first make ../retro-repro-<slug> on claude/<slug> off origin/main, link node_modules and the
//                platform's logos from the main checkout, and carry on inside it
//   1. the PAL check (stops if the release is not eligible; "verify" goes on with a warning)
//   2. fetch the art into the library and start games/<slug>/ (npm run fetch, npm run start-game), unless started
//   3. in a worktree, keep the art in the MAIN checkout's games/<slug>/art/ and link it in (art is never in git)
//   4. report the scans against print size, and whether psxdatacenter had hi-res covers or only the small ones
//   5. scaffold games/<slug>-original/: recipe.json (sources, crops and the front's PlayStation lift), design.json
//      (the change rows every edition shares, already approved), settings.json, sources.md, style.json, STATUS.md
// It never overwrites an existing file. What is left is the game's own rows: title, copy, logos, disc.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2), opt = n => args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : null;
const [pid, q] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--slug'].includes(args[i - 1])));
if (!pid || !q) { console.error('Usage: npm run start-edition -- <system> <serial> [--slug <slug>] [--worktree]'); process.exit(1); }
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const node = (script, ...a) => execFileSync(process.execPath, [script, ...a], { stdio: 'inherit' });

const L = await import('./lib.mjs');
const serialKey = q.toUpperCase().replace(/^([A-Z]{4})[\s_-]?(\d{5})$/, '$1-$2');
const find = () => L.catalogue(pid).find(g => g.serials.includes(serialKey));
let g = find();
if (!g) { console.error(`${q}: not in the ${pid} catalogue.`); process.exit(1); }
const slug = opt('slug') || g.slug || L.norm(g.title).replace(/\s+/g, '-').slice(0, 50), ed = `${slug}-original`;

// ---------- worktree ----------
const main = path.dirname(path.resolve(git('rev-parse', '--git-common-dir')));
if (args.includes('--worktree')) {
  const wt = path.join(path.dirname(main), `retro-repro-${slug}`);
  if (fs.existsSync(wt)) { console.error(`${wt} exists already: run this without --worktree from inside it.`); process.exit(1); }
  git('fetch', 'origin'); git('worktree', 'add', '-b', `claude/${slug}`, wt, 'origin/main');
  fs.symlinkSync(path.join(main, 'node_modules'), path.join(wt, 'node_modules'));
  const P = L.platform(pid).housePlatform || 'ps1-pal', logos = path.join(main, 'assets/logos', P);
  if (fs.existsSync(logos)) fs.symlinkSync(logos, path.join(wt, 'assets/logos', P));
  console.log(`worktree ${wt} (claude/${slug}), node_modules and assets/logos/${P} linked`);
  execFileSync(process.execPath, ['scripts/catalogue/start-edition.mjs', ...args.filter(a => a !== '--worktree'), ...(opt('slug') ? [] : ['--slug', slug])], { stdio: 'inherit', cwd: wt });
  process.exit(0);
}

// ---------- 1. PAL check ----------
const v = g.pal?.verdict;
console.log(`${g.title} (${g.serial}) · PAL check: ${v}${g.pal?.checked ? `, checked ${g.pal.checked}` : ''}`);
if (v === 'not eligible') { console.error('Not eligible: this release had a PAL edition. Stop and tell Jake.'); process.exit(1); }
if (v === 'verify') console.warn(`VERIFY: ${(g.pal.evidence || []).join('; ')}. Check before building, and note it for Jake.`);

// ---------- 2. fetch and start ----------
const lib = L.gameDir(pid, g.serial);
// Jake's own scans (added on the pipeline board) can be there before anything was fetched: fetch the rest anyway.
if (!L.readJson(path.join(lib, 'sources.json'), {})?.fetched) node('scripts/catalogue/fetch.mjs', pid, g.serial);
const here = path.resolve('.'), inWorktree = here !== main, art = path.join('games', slug, 'art'), mainArt = path.join(main, art);
if (!fs.existsSync(path.join('games', slug))) node('scripts/catalogue/start-game.mjs', pid, g.serial, slug);

// ---------- 3. art lives in the main checkout ----------
if (inWorktree) {
  const st = fs.lstatSync(art, { throwIfNoEntry: false });
  if (st && !st.isSymbolicLink()) {
    if (!fs.existsSync(mainArt)) { fs.mkdirSync(path.dirname(mainArt), { recursive: true }); fs.renameSync(art, mainArt); }
    else fs.rmSync(art, { recursive: true });
  }
  if (!fs.lstatSync(art, { throwIfNoEntry: false })) fs.symlinkSync(mainArt, art);
  console.log(`art: ${mainArt} (linked; untracked: never git add games/${slug}/art)`);
}

// ---------- 4. scans against print size ----------
const src = L.readJson(path.join(lib, 'sources.json'), { files: [] }), info = L.readJson(path.join(lib, 'info.json'), {}) || {};
const ok = f => f.size && !/north-america|europe|united-states|fanart|3d|reconstructed/.test(f.path);
const best = role => L.bestFile(src, role, ok); // Jake's own scans first
const need = Object.fromEntries(Object.entries(L.platform(pid).print).map(([k, mm]) => [k, Math.round(mm / 25.4 * 300)])), scans = { front: best('front'), back: best('back'), disc: best('disc'), logo: best('logo') };
const hires = (src.files || []).some(f => /psxdatacenter\.com\/images\/hires\//.test(f.url || ''));
console.log(`psxdatacenter: ${hires ? 'hi-res covers' : 'small covers only (no hi-res scan online)'}`);
for (const [k, f] of Object.entries(scans)) console.log(`  ${k.padEnd(5)} ${f ? `${f.path} ${f.size.join(' x ')}${need[k] && f.size[0] < need[k] ? `  (print needs about ${need[k]} px)` : ''}` : 'none'}`);
const lowRes = Object.entries(need).filter(([k, n]) => !scans[k] || scans[k].size[0] < n).map(([k]) => k);

// ---------- 5. the edition scaffold ----------
const dir = path.join('games', ed); fs.mkdirSync(dir, { recursive: true });
const write = (f, s) => { const p = path.join(dir, f); if (fs.existsSync(p)) return console.log(`  kept ${p}`); fs.writeFileSync(p, typeof s === 'string' ? s : JSON.stringify(s, null, 1) + '\n'); console.log(`  wrote ${p}`); };
const lb = g.launchbox || {}, pub = info.publisher || lb.developer || '', dev = info.developer || pub, year = (String(info.released || lb.released || '').match(/\d{4}/) || [''])[0];
const serial = g.serial.replace('-', ' '), today = new Date().toISOString().slice(0, 10), na = (g.western || []).includes('North America');
const where = na ? 'released in Japan and North America only' : 'released only in Japan';
const spec = (await import(`../../platforms/${L.platform(pid).housePlatform || 'ps1-pal'}/spec.js`)).default, win = spec.case.fw / (spec.case.fh * spec.front.band);
const rel = f => f ? f.path : 'TODO';
const [fw, fh] = scans.front?.size || [0, 0], fcrop = [0, 0, fw, Math.min(fh, Math.round(fw / win))];
const discCrop = scans.disc && /\.png$/i.test(scans.disc.path) ? [0, 0, ...scans.disc.size] : 'disc';
write('recipe.json', {
  about: `${g.title}, Original, in English: ${pub}'s ${year} Japanese box (${serial}) as if ${pub} had released it in PAL with only the words changed. Every op's id is a row of the change list in design.json. Boxes are in source pixels. TODO: back-panel crop (the back without its spine strips and legal column), then the game's own ops from the proof sheets. Build: npm run recipe -- ${ed} --sheet`,
  art: slug, fonts: {},
  outputs: {
    'original/front.png': { source: rel(scans.front), crop: fcrop, size: [2000], ops: [
      { id: 'F1', op: 'lift', rects: [[Math.round(fw * .84), 0, fw, Math.round(fw * .165)]], ink: 'all', grain: 4, soft: 4 }] },
    'original/back-panel.png': { source: rel(scans.back), crop: scans.back ? [0, 0, ...scans.back.size] : [0, 0, 1, 1], size: { mm: [103, 128], dpi: 600 }, ops: [] },
    'original/disc-art.png': { source: rel(scans.disc), crop: discCrop, size: [1400], ops: [] },
  },
});
const row = (id, piece, original, change, why, status = 'approved') => ({ id, piece, original, change, why, status, note: '' });
write('design.json', {
  game: slug, variant: 'Original, in English', status: 'brief',
  brief: { idea: `\`games/${ed}\` · edition name “Original, in English”\n\n${pub}’s ${year} Japanese box (${serial}) as if ${pub} had put it out in Europe, with only the words changed. TODO: one paragraph on what the box shows and what this edition has to solve.\n\nEvery change below is a row of the change list and an op in \`games/${ed}/recipe.json\`. Mark a row *rejected* and the build leaves it out; add a note and Claude adjusts the recipe. Build with \`npm run recipe -- ${ed} --sheet\`.`,
    palette: '', type: '', front: '', back: '', disc: '', manual: 'No manual in this edition yet.', poster: '', extras: '', references: na ? `North American release: see the catalogue (npm run catalogue -- show ${pid} "${g.title}").` : '' },
  qa: [], actions: lowRes.length ? [{ id: 'a1', text: `Scan the Japanese ${lowRes.join(', ')} at 600 dpi (online: ${lowRes.map(k => scans[k] ? `${k} ${scans[k].size[0]} px` : `no ${k}`).join(', ')})`, owner: 'jake', piece: lowRes[0], done: false, at: today, doneAt: '' }] : [],
  moodboard: [], pieces: Object.fromEntries(['front', 'back', 'disc', 'manual', 'poster', 'inlay'].map(k => [k, { status: '', note: '' }])), order: 10,
  changes: [
    row('F1', 'front', 'PlayStation logo, top right', 'Lifted; the PAL frame puts its own logo box top left', 'Every PAL front'),
    row('F5', 'front', `${serial} and the © line along the foot`, 'Dropped with the strip below the window; the © line moves to the back’s legal column', 'The PAL band covers the foot'),
    row('B1', 'back', 'PlayStation logo box', 'Lifted, the ground rebuilt', 'The PAL right column carries the logos'),
    row('B5', 'back', '注意 caution box in Japanese', 'The house English caution box in the same yellow-headed frame', 'Every Original edition'),
    row('B6', 'back', 'For Japan Only and the players / memory card icons', 'Lifted; the PAL frame draws the feature boxes', 'Every PAL back'),
    row('B9', 'back', 'Legal column, NTSC J, price, barcode and the spine strips', 'Dropped; the PAL right column and spines replace them', 'Every PAL back'),
    row('S1', 'spine', 'Japanese spine card', `Standard PAL spine lettering: ${g.title.split(':')[0].toUpperCase()}`, 'DECISIONS.md: standard PAL spine, always', 'proposed'),
    row('D1', 'disc', 'PlayStation logo and the NTSC J box', 'Lifted; the PAL disc layout sets its own', 'Every PAL disc'),
    row('D2', 'disc', `${serial}, the legal lines, FOR JAPAN ONLY / MADE IN JAPAN and the Compact Disc mark`, 'Lifted; the PAL disc layout sets them', 'Every PAL disc'),
  ],
});
write('settings.json', {
  schema: 3, platform: L.platform(pid).housePlatform || 'ps1-pal', specOverrides: {},
  game: { title: g.title, serial, edition: 'Original, in English', parent: slug },
  cover: { layers: [], spine: g.title.split(':')[0].toUpperCase(), tag: '', pub, cat: '', feat: 'TODO\nMemory Card 1 Block', foot: 'Fan-made reproduction',
    legal: `${g.title} © ${year} ${pub}. Fan-made reproduction of the ${year} Japanese release, localised into English. Not an official release and not affiliated with the original publisher or platform holder. ${g.title} was ${where}: this is an imagined PAL edition.`,
    warn: '', frontDigits: false, frontRepro: false, wmRight: 8, cdScale: 1.4, disc_style: 'art', discInk: 'light', discFpub: false, discFootY: 111.4, rcBlack: true, backBg: 'art',
    blurb: '', chKey: 'none', tlKey: 'none', showTitle: false, tlS: 1, reproBadge: true, backStyle: '', menu: '', fpubPlate: false },
  images: { art: `../${slug}/art/original/front.png`, logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg', cd: '../../assets/logos/ps1-pal/compact-disc-white.png',
    shots: [], badges: [], flags: [], tlogo: '', bg: '', discArt: `../${slug}/art/original/disc-art.png`, fpubL: [], fpub: '', pub: '', discPub: '', panel: `../${slug}/art/original/back-panel.png`, discFpub: '' },
});
write('sources.md', `# ${g.title} – Original, in English – sources

An edition of ${g.title}: ${pub}’s ${year} Japanese packaging (${serial}) localised into English. Built from the edit
recipe \`games/${ed}/recipe.json\`; every change is a row of the change list in \`design.json\`.
\`npm run audit -- ${ed}\` reads this file.

## Back of box
- Japanese scans: ${Object.values(scans).filter(Boolean).map(f => `${f.path} (${f.size[0]} px)`).join(', ')}, from ${g.info || 'psxdatacenter'} and LaunchBox${lb.id ? ` https://gamesdb.launchbox-app.com/games/details/${lb.id}` : ''}. Kept in ../${slug}/art/, never in git.
- PAL check: the catalogue (\`npm run catalogue -- pal ${pid} ${g.serial}\`), ${v}${g.pal?.checked ? `, checked ${g.pal.checked}` : ''}.
- © ${year} ${pub}: TODO, read off the Japanese back.
- ASSUMED: translations not written yet.
`);
write('style.json', { terms: [g.title.split(':')[0], pub, dev].filter((t, i, a) => t && a.indexOf(t) === i), allow: [], features: [] });
write('STATUS.md', `# ${g.title} – Original, in English

Status: brief
Platform: ps1-pal · ${serial}
Direction: ${pub}’s ${year} Japanese box as if ${pub} had released it in PAL, with only the words changed. Built from the edit recipe (docs/recipe.md).
Brief: games/${ed}/design.json (change list)
PRs: none
Next: the game’s own change rows and ops (docs/edition-playbook.md), then \`npm run recipe -- ${ed} --sheet\`.

## Decisions for this game

- None yet. Studio-wide rulings are in \`DECISIONS.md\`.

## Waiting on Jake

${lowRes.length ? `- 600 dpi scans of the Japanese ${lowRes.join(', ')}.` : '- Nothing yet.'}

## Notes

- Started ${today} with \`npm run start-edition\`.
`);
console.log(`\nNext: look at the scans (npm run look -- <file> --game ${ed}), fill the back-panel crop and the game's rows, then npm run recipe -- ${ed} --sheet`);
