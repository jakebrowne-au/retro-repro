// npm run catalogue -- <command> <system> …
//
//   import <system> [--refresh]            build the catalogue from psxdatacenter and LaunchBox (text only)
//   list <system> [filters]                a table of games. Filters: --jp-only --flagged --started --ready --reissues
//                                          --state=<s> --search=<text> --genre=<text> --sort=score|title|rating|year
//                                          --limit=<n> (default 40) --all
//   show <system> <serial|search>          everything known about one game
//   flag <system> <serial|search…> [--priority=1-5] [--note=<text>]   mark games to collect art for
//   unflag <system> <serial…>
//   set <system> <serial> key=value…       translation=<patch URL or "none">, state=<backlog|collecting|ready|started|
//                                          parked>, priority=<n>, note=<text>, launchbox=<id> (fix a wrong match)
//   ready <system>                         flagged and fetched games ranked by readiness, with what each is missing
//
// Jake's choices go in catalogue/<system>.json (tracked). See catalogue/README.md.
import { importSystem } from './import.mjs';
import { platform, catalogue, loadChoices, saveChoices, loadIndex, norm } from './lib.mjs';

const [cmd, pid, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
const words = rest.filter(a => !a.startsWith('--'));
if (!cmd || !pid) { console.error('Usage: npm run catalogue -- <import|list|show|flag|unflag|set|ready> <system> …   (systems: ps1)'); process.exit(1); }
platform(pid);

const cut = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s.padEnd(n); };
const year = g => (g.launchbox?.released || '').slice(0, 4);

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
  console.log(`${cut('Serial', 11)} ${cut('Title', 38)} ${cut('Year', 4)} ${cut('Genre', 14)} ${cut('JP only', 7)} ${cut('State', 10)} ${cut('Ready', 5)} ${cut('LB', 3)}`);
  for (const g of list) console.log(`${cut(g.serial, 11)} ${cut((g.flagged ? '★ ' : '') + g.title, 38)} ${cut(year(g), 4)} ${cut(g.launchbox?.genres?.split(';')[0], 14)} ${cut(g.jpOnly ? 'yes' : 'no', 7)} ${cut(g.state, 10)} ${cut(g.readiness ? g.readiness.score : '–', 5)} ${cut(g.launchbox ? g.launchbox.images.length : '–', 3)}`);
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
  console.log(`Japan only: ${g.jpOnly ? 'likely' : `no (${g.western.join(', ')})`}   Languages: ${g.languages || '–'}   Discs: ${g.discs}`);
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
    if (!['translation', 'state', 'priority', 'note', 'launchbox', 'slug', 'title'].includes(k)) { console.error(`Unknown field "${k}".`); process.exit(1); }
    if (k === 'state' && !['backlog', 'collecting', 'ready', 'started', 'parked'].includes(val)) { console.error('state is one of backlog, collecting, ready, started, parked'); process.exit(1); }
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

else { console.error(`Unknown command "${cmd}".`); process.exit(1); }
