// npm run catalogue -- <command> <system> …
//
//   import <system> [--refresh]            build the catalogue from psxdatacenter, LaunchBox and Redump (text only)
//   intake <system> [file]                 load a wanted list (catalogue/intake/<system>-discovery.txt) into the catalogue
//   list <system> [filters]                a table of games. Filters: --jp-only --flagged --started --ready --reissues
//                                          --pal=eligible|verify|ineligible --region=jp|us
//                                          --state=<s> --search=<text> --genre=<text> --sort=score|title|rating|year
//                                          --limit=<n> (default 40) --all
//   show <system> <serial|search>          everything known about one game
//   flag <system> <serial|search…> [--priority=1-5] [--note=<text>]   mark games to collect art for
//   unflag <system> <serial…>
//   set <system> <serial> key=value…       translation=<patch URL or "none">, state=<backlog|collecting|ready|started|
//                                          parked>, priority=<n>, note=<text>, launchbox=<id> (fix a wrong match)
//   ready <system>                         flagged and fetched games ranked by readiness, with what each is missing
//   queue <system> [--add <serial|search…>] [--drop <serial…>]
//                                          the brief queue: games Jake queued on the pipeline board for an official
//                                          edition, oldest first, with what is sourced (his scans or online)
//   pal <system> [serial|search…]          the PAL check: a summary, or the verdict and evidence for some games
//                                          (rule on one with: set <system> <serial> pal=eligible palNote="…")
//
// Jake's choices go in catalogue/<system>.json (tracked). See catalogue/README.md.
import { importSystem } from './import.mjs';
import { runIntake } from './intake.mjs';
import { platform, catalogue, loadChoices, saveChoices, loadIndex, norm, checklist, readJson, gameDir } from './lib.mjs';
import path from 'node:path';

const [cmd, pid, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
const words = rest.filter(a => !a.startsWith('--'));
if (!cmd || !pid) { console.error('Usage: npm run catalogue -- <import|list|show|flag|unflag|set|ready> <system> …   (systems: ps1)'); process.exit(1); }
platform(pid);

const cut = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s.padEnd(n); };
const year = g => (g.launchbox?.released || '').slice(0, 4);
const PALWORD = { eligible: 'eligible', verify: 'verify', ineligible: 'not elig.' };
function palReport(g) {
  console.log(`${g.serial}  ${g.title}  (${g.region.toUpperCase()})\n  ${g.pal.ruled ? 'Ruled' : 'Computed'}: ${g.pal.verdict}, checked ${g.pal.checked || '–'}`);
  for (const e of g.pal.evidence) console.log(`  · ${e}`);
  if (!g.pal.evidence.length) console.log('  · no PAL release found in Redump, psxdatacenter\'s PAL list or LaunchBox');
  for (const e of g.pal.hints || []) console.log(`  ~ ${e}`);
  if (g.pal.ruled) console.log(`  (computed: ${g.pal.computed.verdict})`);
}

/** Finds games by serial (SLPS-00498, SLPS 00498 or slps00498) or by words in the title. */
function find(games, q) {
  const s = q.toUpperCase().replace(/^([A-Z]{4})[\s_-]?(\d{5})$/, '$1-$2');
  const exact = games.filter(g => g.serials.includes(s));
  if (exact.length) return exact;
  // Words must start where a title's words start, so "tiny" finds Tiny Bullets but not Destiny.
  const n = norm(q), re = new RegExp(`(^| )${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
  return games.filter(g => re.test(norm(g.title)) || re.test(norm(g.official)));
}
function pickOne(games, q) {
  const hits = find(games, q);
  if (hits.length === 1) return hits[0];
  if (!hits.length) { console.error(`Nothing matches "${q}".`); process.exit(1); }
  console.error(`"${q}" matches ${hits.length} games; use the serial:`); for (const g of hits.slice(0, 15)) console.error(`  ${g.serial}  ${g.title}`); process.exit(1);
}

function table(list) {
  console.log(`${cut('Serial', 11)} ${cut('Title', 38)} ${cut('Year', 4)} ${cut('Genre', 14)} ${cut('Reg', 3)} ${cut('PAL check', 10)} ${cut('State', 10)} ${cut('Ready', 5)} ${cut('LB', 3)}`);
  for (const g of list) console.log(`${cut(g.serial, 11)} ${cut((g.flagged ? '★ ' : '') + g.title, 38)} ${cut(year(g), 4)} ${cut(g.launchbox?.genres?.split(';')[0], 14)} ${cut(g.region.toUpperCase(), 3)} ${cut(PALWORD[g.pal.verdict] + (g.pal.ruled ? '*' : ''), 10)} ${cut(g.state, 10)} ${cut(g.readiness ? g.readiness.score : '–', 5)} ${cut(g.launchbox ? g.launchbox.images.length : '–', 3)}`);
}

if (cmd === 'import') await importSystem(pid, { refresh: !!opt.refresh });

else if (cmd === 'list') {
  let list = catalogue(pid);
  // Budget and label reissues ("[Konami the Best]", "[PSone Books]") share the original's art: hidden unless asked for.
  if (!opt.reissues && !opt.search) list = list.filter(g => !g.edition);
  if (opt['jp-only']) list = list.filter(g => g.jpOnly);
  if (opt.flagged) list = list.filter(g => g.flagged);
  if (opt.started) list = list.filter(g => g.state === 'started');
  if (opt.ready) list = list.filter(g => g.readiness);
  if (opt.state) list = list.filter(g => g.state === opt.state);
  if (opt.pal) list = list.filter(g => g.pal.verdict === opt.pal);
  if (opt.region) list = list.filter(g => g.region === opt.region);
  if (opt.search) list = find(list, opt.search);
  if (opt.genre) list = list.filter(g => norm(g.launchbox?.genres).includes(norm(opt.genre)));
  const sort = opt.sort || (opt.ready ? 'score' : 'title');
  const by = { score: (a, b) => (b.readiness?.score ?? -1) - (a.readiness?.score ?? -1), rating: (a, b) => (b.launchbox?.rating ?? 0) - (a.launchbox?.rating ?? 0), year: (a, b) => year(a).localeCompare(year(b)), title: (a, b) => a.title.localeCompare(b.title) };
  list.sort(by[sort] || by.title);
  const total = list.length, n = opt.all ? total : +(opt.limit || 40);
  table(list.slice(0, n));
  console.log(`\n${total} game${total === 1 ? '' : 's'}${total > n ? `, showing ${n} (--all for every one)` : ''}.`);
}

else if (cmd === 'show') {
  const g = pickOne(catalogue(pid), words.join(' '));
  const lb = g.launchbox;
  console.log(`${g.title}  (${g.serials.join(', ')})\n`);
  console.log(`Official title: ${g.official}`);
  console.log(`Region: ${g.region === 'jp' ? 'Japan' : 'North America'}${g.region === 'jp' ? ` · Japan only: ${g.jpOnly ? 'likely' : `no (${g.western.join(', ')})`}` : ''}   Languages: ${g.languages || '–'}   Discs: ${g.discs}`);
  console.log(`PAL check: ${g.pal.verdict}${g.pal.ruled ? ' (Jake\'s ruling)' : ''}, checked ${g.pal.checked || '–'}${g.pal.evidence[0] ? ` · ${g.pal.evidence[0]}` : ''}${g.pal.evidence.length > 1 ? ` (+${g.pal.evidence.length - 1} more: catalogue -- pal ${pid} ${g.serial})` : ''}`);
  if (lb) console.log(`LaunchBox ${lb.id} (${lb.match}): ${lb.developer || '?'} / ${lb.publisher || '?'}, ${lb.released || '?'}, ${lb.genres || '?'}, ${lb.players || '?'} players, rated ${lb.rating ?? '–'}\n  https://gamesdb.launchbox-app.com/games/details/${lb.id}`);
  else console.log('LaunchBox: no match (fix with: npm run catalogue -- set ' + pid + ' ' + g.serial + ' launchbox=<id>)');
  if (g.info) console.log(`psxdatacenter: ${g.info}`);
  if (lb?.images?.length) { const t = {}; for (const i of lb.images) t[i.type] = (t[i.type] || 0) + 1; console.log(`LaunchBox images: ${Object.entries(t).map(([k, v]) => `${k} ${v}`).join(', ')}`); }
  console.log(`\nState: ${g.state}${g.flagged ? ' · flagged' : ''}${g.priority ? ` · priority ${g.priority}` : ''}${g.slug ? ` · games/${g.slug}` : ''}`);
  console.log(`Translation: ${g.translation || 'not recorded'}`);
  if (g.note) console.log(`Note: ${g.note}`);
  if (g.readiness) console.log(`Readiness: ${g.readiness.score}/100 · front ${g.readiness.have.front || 0} px, back ${g.readiness.have.back || 0} px, disc ${g.readiness.have.disc || 0} px, ${g.readiness.have.shots} screenshots${g.readiness.missing.length ? `\n  Missing: ${g.readiness.missing.join('; ')}` : ''}`);
  else console.log(`Readiness: not fetched yet (npm run fetch -- ${pid} ${g.serial})`);
  if (lb?.overview) console.log(`\n${lb.overview}${lb.overview.length >= 600 ? '…' : ''}`);
}

else if (cmd === 'flag' || cmd === 'unflag') {
  const games = catalogue(pid), c = loadChoices(pid);
  const picked = words.map(w => pickOne(games, w));
  for (const g of picked) {
    const e = c.games[g.serial] ||= { title: g.title };
    if (cmd === 'flag') { e.flag = true; if (opt.priority) e.priority = +opt.priority; if (opt.note) e.note = opt.note; }
    else delete e.flag;
    console.log(`${cmd === 'flag' ? '★' : '·'} ${g.serial}  ${g.title}`);
  }
  saveChoices(pid, c);
  if (cmd === 'flag') console.log(`\nNext: npm run fetch -- ${pid} --flagged`);
}

else if (cmd === 'set') {
  const games = loadIndex(pid).games, c = loadChoices(pid);
  const g = pickOne(games, words[0]);
  const e = c.games[g.serial] ||= { title: g.title };
  for (const kv of words.slice(1)) {
    const [k, ...v] = kv.split('='), val = v.join('=');
    if (k === 'pal' && val && !['eligible', 'verify', 'ineligible'].includes(val)) { console.error('pal is one of eligible, verify, ineligible (empty to clear)'); process.exit(1); }
    if (k === 'pal') { if (val) e.palChecked = new Date().toISOString().slice(0, 10); else { delete e.palChecked; delete e.palNote; } }
    if (!['translation', 'state', 'priority', 'note', 'launchbox', 'slug', 'title', 'pal', 'palNote'].includes(k)) { console.error(`Unknown field "${k}".`); process.exit(1); }
    if (k === 'state' && !['backlog', 'collecting', 'ready', 'started', 'parked', 'reference', 'excluded'].includes(val)) { console.error('state is one of backlog, collecting, ready, started, parked, reference, excluded'); process.exit(1); }
    if (val === '') delete e[k]; else e[k] = ['priority', 'launchbox'].includes(k) ? +val : val;
  }
  saveChoices(pid, c);
  console.log(`${g.serial}  ${g.title}: ${JSON.stringify(e)}`);
  if (words.some(w => w.startsWith('launchbox='))) console.log(`Run npm run catalogue -- import ${pid} to apply the new LaunchBox match.`);
}

else if (cmd === 'ready') {
  const list = catalogue(pid).filter(g => g.readiness).sort((a, b) => b.readiness.score - a.readiness.score);
  if (!list.length) { console.log(`Nothing fetched yet. Flag games, then: npm run fetch -- ${pid} --flagged`); process.exit(0); }
  for (const g of list) console.log(`${String(g.readiness.score).padStart(3)}  ${cut(g.serial, 11)} ${cut(g.title, 36)} ${g.readiness.missing.length ? 'missing: ' + g.readiness.missing.join('; ') : 'ready to start'}`);
}

else if (cmd === 'intake') {
  const rs = runIntake(pid, words[0]);
  const c = rs.filter(r => r.kind === 'candidate'), by = h => c.filter(r => r.how === h).length;
  console.log(`${c.length} lines: ${by('exact') + by('serial')} matched, ${by('close')} close, ${by('ambiguous')} ambiguous, ${by('none')} not found.`);
  console.log(`Report: catalogue/intake/${pid}-discovery.md · choices: catalogue/${pid}.json`);
}

else if (cmd === 'pal') {
  const games = catalogue(pid);
  if (words.length) { for (const w of words) for (const g of find(games, w)) { palReport(g); console.log(''); } }
  else {
    const base = games.filter(g => !g.edition), n = (r, v) => base.filter(g => g.region === r && g.pal.verdict === v).length;
    console.log(`PAL check (originals, reissues left out), checked ${base[0]?.pal.checked}:`);
    for (const r of ['jp', 'us']) console.log(`  ${r === 'jp' ? 'Japanese' : 'American'}: ${n(r, 'eligible')} eligible, ${n(r, 'verify')} to verify, ${n(r, 'ineligible')} not eligible`);
    console.log(`  Jake's rulings: ${games.filter(g => g.pal.ruled).length}\n\nTo verify: npm run catalogue -- list ${pid} --pal=verify --all\nOne game:  npm run catalogue -- pal ${pid} <serial|search>`);
  }
}

else if (cmd === 'queue') {
  const games = catalogue(pid);
  if (opt.add || opt.drop) {
    const c = loadChoices(pid), today = new Date().toLocaleDateString('en-CA');
    for (const w of [opt.add, opt.drop, ...words].filter(x => typeof x === 'string')) for (const g of find(games, w)) {
      const e = c.games[g.serial] ||= { title: g.title };
      if (opt.add && g.state !== 'started') e.queued ||= today; else delete e.queued;
      console.log(`${opt.add ? '+' : '-'} ${g.serial}  ${g.title}`);
    }
    saveChoices(pid, c);
  }
  const P = platform(pid), q = catalogue(pid).filter(g => g.queued && g.state !== 'started').sort((a, b) => a.queued.localeCompare(b.queued) || (a.priority || 9) - (b.priority || 9));
  if (!q.length) { console.log('The brief queue is empty. Queue games on the pipeline board (Queue for brief).'); process.exit(0); }
  const word = { great: '600 dpi', ok: '300 dpi', low: 'low', missing: 'none' };
  console.log(`The brief queue (${q.length}): one official edition each, front, back and disc, no manual. docs/edition-playbook.md\n`);
  for (const g of q) {
    const ck = checklist(readJson(path.join(gameDir(pid, g.serial), 'sources.json'), null), P);
    const parts = Object.entries(ck).map(([k, v]) => `${k} ${v.px ? v.px + ' px ' : ''}${v.optional ? (v.px ? 'have it' : 'none (optional)') : word[v.status]}${v.source === 'owner' ? ' (Jake)' : ''}`);
    console.log(`${g.queued}  ${cut(g.serial, 11)} ${cut(g.title, 40)} PAL ${g.pal.verdict}${g.note ? ` · note: ${g.note}` : ''}\n             ${parts.join(' · ')}\n             npm run start-edition -- ${pid} ${g.serial} --worktree`);
  }
}

else { console.error(`Unknown command "${cmd}".`); process.exit(1); }
