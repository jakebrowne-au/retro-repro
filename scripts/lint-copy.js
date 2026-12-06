// npm run lint:copy -- <slug> [--fix] [--json]
//
// Checks the words on the cover and in the manual against the house style (docs/style-sheet.md):
//   - curly quotes and apostrophes, not straight ones                       (fixable)
//   - spaced en dashes, not hyphens or double hyphens used as dashes        (fixable)
//   - × for multipliers, not the letter x                                   (fixable)
//   - British/Australian spelling, not US                                   (fixable)
//   - the serial written as on the disc, e.g. SLPS 00498, and matching the game's serial (fixable)
//   - PAL-style feature lines, e.g. "1–2 Players", "Memory Card 1 Block"
//   - controller buttons named as words (Cross, Circle), not symbols or "X button"
//   - game terms capitalised as listed in games/<slug>/style.json ({"terms": ["Special", …]}); phrases in its
//     "allow" list (e.g. "ice cream", "power meter") are ordinary words and skipped by this and the spelling check
// --fix rewrites games/<slug>/settings.json with the fixable changes only, and lists what it changed.
// Exit code 1 when anything is left to fix.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2), fix = args.includes('--fix'), asJson = args.includes('--json');
const slug = args.find(a => !a.startsWith('--'));
if (!slug) { console.error('Usage: npm run lint:copy -- <slug> [--fix]'); process.exit(1); }
const file = path.join(root, 'games', slug, 'settings.json');
const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
const styleFile = path.join(root, 'games', slug, 'style.json');
const style = fs.existsSync(styleFile) ? JSON.parse(fs.readFileSync(styleFile, 'utf8')) : {};

// Fields that hold settings rather than words.
const NOT_COPY = /^(id|type|layers|platform|schema|theme|backStyle|accent2?|disc_style|discCol|discInk|backBg|layout|preset|sf|smf|font|.*Col|.*Key|.*Bg|hub|pw|ph|trim|bleed|ean|cat|img.*|images?|icons|scene|parent|a|t|f|c|bc|hf|hc|va|src|aligns|fill|stroke)$/i; // the last few: drawing keys of manual layout blocks

const US = {
  color: 'colour', colors: 'colours', colored: 'coloured', colorful: 'colourful', favorite: 'favourite', favorites: 'favourites',
  center: 'centre', centers: 'centres', centered: 'centred', gray: 'grey', honor: 'honour', armor: 'armour', armored: 'armoured',
  defense: 'defence', offense: 'offence', realize: 'realise', realized: 'realised', organize: 'organise', organized: 'organised',
  recognize: 'recognise', analyze: 'analyse', catalog: 'catalogue', traveler: 'traveller', traveling: 'travelling', canceled: 'cancelled',
  theater: 'theatre', labor: 'labour', behavior: 'behaviour', neighbor: 'neighbour', humor: 'humour', flavor: 'flavour', rumor: 'rumour',
  maneuver: 'manoeuvre', maneuvers: 'manoeuvres', jewelry: 'jewellery', fueled: 'fuelled', leveled: 'levelled', modeled: 'modelled',
  apologize: 'apologise', specialize: 'specialise', customize: 'customise', customized: 'customised', memorize: 'memorise', vapor: 'vapour',
  splendor: 'splendour', savior: 'saviour', endeavor: 'endeavour', valor: 'valour', gage: 'gauge', meter: 'metre', meters: 'metres',
};
const keepCase = (from, to) => (from === from.toUpperCase() ? to.toUpperCase() : from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);
const SERIAL = /\b(SLPS|SLPM|SCPS|SLUS|SCUS|SLES|SCES|SIPS|PAPX|ESPM)[\s_.-]*(\d{3})[\s_.-]*(\d{2})\b/gi;

// Each rule: [check name, regex, message, fixer or null]. Fixers get the match and return the replacement.
const RULES = [
  ['quotes', /["']/g, 'straight quote', m => {
    const before = m.input[m.index - 1] || '', opening = !before || /[\s(\[—–]/.test(before);
    if (m[0] === '"') return opening ? '“' : '”';
    return opening ? '‘' : '’'; // after a letter it is an apostrophe or a closing quote: both ’
  }],
  ['dashes', / - |\s?--\s?/g, 'hyphen or double hyphen used as a dash (use a spaced en dash)', () => ' – '],
  ['dashes', /(?<=[A-Za-z])–(?=[A-Za-z])/g, 'unspaced en dash between words (space it)', () => ' – '],
  ['multiplier', /\b(\d+)\s?x\b(?!-)|\bx\s?(\d+)\b/g, 'letter x used as a multiplier (use ×)', m => (m[1] ? `${m[1]}×` : `×${m[2]}`)],
  ['spelling', new RegExp(`\\b(${Object.keys(US).join('|')})\\b`, 'gi'), 'US spelling', m => keepCase(m[0], US[m[0].toLowerCase()])],
  ['serial', SERIAL, 'serial not written as on the disc (e.g. SLPS 00498)', m => `${m[1].toUpperCase()} ${m[2]}${m[3]}`],
  ['buttons', /[□△○✕◯]|\b[XO] button\b/g, 'name controller buttons as words (Cross, Circle, Square, Triangle)', null],
];

const findings = [], changes = [];
// Is position i of s inside one of style.json's "allow" phrases (e.g. "power meter", an instrument, not a length)?
const allowedAt = (s, i) => (style.allow || []).some(ph => { const lo = s.toLowerCase(), p = ph.toLowerCase(); for (let j = lo.indexOf(p); j >= 0; j = lo.indexOf(p, j + 1)) if (j <= i && i < j + p.length) return true; return false; });
function lintString(where, value, key) {
  let out = value;
  for (const [check, re, message, fixer] of RULES) {
    re.lastIndex = 0;
    const hits = [...out.matchAll(re)].filter(m => !(check === 'serial' && m[0] === `${m[1].toUpperCase()} ${m[2]}${m[3]}`) && !(check === 'spelling' && allowedAt(out, m.index)));
    for (const m of hits) findings.push({ where, check, message, text: context(out, m.index, m[0].length), fixable: !!fixer });
    if (fix && fixer && hits.length) {
      const before = out;
      out = out.replace(re, (...a) => {
        const groups = a.slice(1, -2), m = Object.assign([a[0], ...groups], { index: a[a.length - 2], input: a[a.length - 1] });
        if (check === 'serial' && a[0] === `${m[1].toUpperCase()} ${m[2]}${m[3]}`) return a[0];
        if (check === 'spelling' && allowedAt(m.input, m.index)) return a[0];
        return fixer(m);
      });
      if (out !== before) changes.push({ where, check, from: context(before, 0, 0, 60), to: context(out, 0, 0, 60) });
    }
  }
  // Serial must match the game's own serial.
  if (doc.game?.serial) for (const m of out.matchAll(SERIAL)) {
    const s = `${m[1].toUpperCase()} ${m[2]}${m[3]}`;
    if (s !== doc.game.serial) findings.push({ where, check: 'serial', message: `serial ${s} does not match the game's ${doc.game.serial}`, text: s, fixable: false });
  }
  // Game terms.
  for (const term of style.terms || []) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`, 'gi');
    const allowed = i => allowedAt(out, i);
    for (const m of out.matchAll(re)) if (!m[0].startsWith(term) && m[0] !== m[0].toUpperCase() && !allowed(m.index)) findings.push({ where, check: 'game terms', message: `write “${term}” with a capital, as a game term`, text: context(out, m.index, m[0].length), fixable: false });
  }
  // Feature lines.
  if (key === 'feat') for (const line of out.split('\n').map(l => l.trim()).filter(Boolean)) {
    const ok = /^\d(–\d)? Players?$/.test(line) && !/^1 Players$|^[2-9] Player$/.test(line)
      || /^Memory Card \d+(–\d+)? Blocks?$/.test(line) && !/ 1 Blocks$/.test(line)
      || (style.features || []).includes(line);
    if (!ok) findings.push({ where, check: 'feature line', message: 'not a PAL-style feature line (e.g. “1–2 Players”, “Memory Card 1 Block”; add others to style.json "features")', text: line, fixable: false });
  }
  return out;
}
function context(s, i, n, max = 50) {
  const a = Math.max(0, i - 18), t = s.slice(a, Math.max(i + n + 18, a + (n ? 0 : max))).replace(/\n/g, ' ⏎ ');
  return (a ? '…' : '') + (t.length > max + 10 ? t.slice(0, max + 10) + '…' : t);
}
function walk(obj, where) {
  for (const [k, v] of Object.entries(obj)) {
    if (NOT_COPY.test(k)) continue;
    const w = Array.isArray(obj) ? `${where}[${k}]` : where ? `${where}.${k}` : k;
    if (typeof v === 'string' && /[a-z]/i.test(v)) obj[k] = lintString(Array.isArray(obj) || !obj.title || k === 'title' ? w : `${where} (${obj.title}).${k}`, v, k);
    else if (v && typeof v === 'object') walk(v, w);
  }
}
walk({ game: doc.game, cover: doc.cover, manual: doc.manual }, '');

const left = fix ? findings.filter(f => !f.fixable) : findings;
if (fix && changes.length) fs.writeFileSync(file, JSON.stringify(doc, null, 2) + '\n');
if (asJson) console.log(JSON.stringify({ slug, findings: left, changes }, null, 2));
else {
  console.log(`Copy lint: ${slug}\n`);
  for (const c of changes) console.log(`fixed  ${c.where.padEnd(28)} ${c.check}`);
  for (const f of left) console.log(`${f.fixable ? 'fix  ' : 'check'}  ${f.where.padEnd(28)} ${f.message}: ${f.text}`);
  console.log(`\n${left.length} to look at${fix ? `, ${changes.length} fixed` : `, ${findings.filter(f => f.fixable).length} fixable with --fix`}.`);
}
process.exit(left.length ? 1 : 0);
