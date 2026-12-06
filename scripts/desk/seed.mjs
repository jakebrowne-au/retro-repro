// Seeds games/<slug>/design.json for the design desk from what already exists: edition names, statuses, the
// research dossiers (research/<game>.md) and docs/action-items.md. Folders that already have design.json are left
// alone unless --force is given.
//   node scripts/desk/seed.mjs [--force] [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { blankDesign } from '../../src/server/design.js';

const root = path.resolve(import.meta.dirname, '../..');
const force = process.argv.includes('--force'), dry = process.argv.includes('--dry');
const read = f => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch { return ''; } };

// How each folder sits in the desk. section: a heading in the research dossier whose text seeds the brief's idea.
const MAP = {
  'baroque': { variant: 'Original, in English', research: 'research/baroque.md', section: /Original/ },
  'donpachi': { set: 'DonPachi', variant: 'Original, in English', research: 'research/donpachi.md', section: /Original/ },
  'dodonpachi': { set: 'DonPachi', variant: 'Original, in English', research: 'research/donpachi.md', section: /Original/ },
  'dragon-warrior-iv': { gameTitle: 'Dragon Quest IV', variant: 'Storybook (first pass)', status: 'parked', research: 'research/dragon-warrior-iv.md', section: /brief/i },
  'gradius-gaiden': { variant: 'First pass', status: 'parked', order: 90, research: 'research/gradius-gaiden.md' },
  'gradius-gaiden-original': { game: 'gradius-gaiden', variant: 'Original, in English', order: 10, section: /Original/ },
  'harmful-park': { variant: 'Picnic', order: 10, research: 'research/harmful-park.md', section: /current version/ },
  'harmful-park-valentine': { game: 'harmful-park', variant: 'Be My Valentine', status: 'concept', order: 20, section: /Valentine/ },
  'harmful-park-admit-one': { game: 'harmful-park', variant: 'Admit One', status: 'concept', order: 30, section: /Admit One/ },
  'linda-cube-again': { variant: 'First pass', status: 'parked', order: 90, research: 'research/linda-cube-again.md' },
  'linda-cube-again-original': { game: 'linda-cube-again', variant: 'Original, in English', order: 10, section: /Original/ },
  'little-ralph': { variant: 'Eighteen, really (Option A)', order: 10, research: 'research/little-ralph.md', section: /Option A/ },
  'little-ralph-original': { game: 'little-ralph', variant: 'Original manual, in English', order: 20 },
  'little-ralph-quest-manual': { game: 'little-ralph', variant: 'Quest manual (first draft)', status: 'parked', order: 80 },
  'little-ralph-first-cover': { game: 'little-ralph', variant: 'First cover', status: 'parked', order: 90 },
  'night-raid': { variant: 'Raid (first pass)', status: 'parked', order: 90, research: 'research/night-raid.md' },
  'night-raid-original': { game: 'night-raid', variant: 'Original, in English', order: 10, section: /Edition 1/ },
  'persona': { set: 'Persona', variant: 'Original, in English', research: 'research/persona.md', section: /Original, in English/ },
  'persona-2-innocent-sin': { set: 'Persona', variant: 'Original, in English', research: 'research/persona.md', section: /Original, in English/ },
  'persona-2-eternal-punishment': { set: 'Persona', variant: 'Original, in English', research: 'research/persona.md', section: /Original, in English/ },
  'persona-2-eternal-punishment-disc-2': { game: 'persona-2-eternal-punishment', discOf: 'persona-2-eternal-punishment', variant: 'Disc 2 (Sumaru TV preview)' },
  'raiden-dx': { variant: 'Original, in English', status: 'review', order: 10, research: 'research/raiden-dx.md', section: /Original, in English/ },
  'raiden-dx-thunder': { game: 'raiden-dx', variant: 'Thunder (first pass)', status: 'parked', order: 90 },
  'shin-megami-tensei': { set: 'Shin Megami Tensei', variant: 'Original, in English', research: 'research/shin-megami-tensei.md', section: /Original/ },
  'shin-megami-tensei-ii': { set: 'Shin Megami Tensei', game: 'shin-megami-tensei-ii', variant: 'Original, in English', research: 'research/shin-megami-tensei.md' },
  'shin-megami-tensei-if': { set: 'Shin Megami Tensei', game: 'shin-megami-tensei-if', variant: 'Original, in English', research: 'research/shin-megami-tensei.md' },
  'soul-hackers': { variant: 'Original, in English', research: 'research/devil-summoner-soul-hackers.md', section: /Original/ },
  'soul-hackers-disc-2': { game: 'soul-hackers', discOf: 'soul-hackers', variant: 'Disc 2' },
  'soul-hackers-disc-3': { game: 'soul-hackers', discOf: 'soul-hackers', variant: 'Disc 3 (Innocent Sin preview)' },
  'zanac-x-zanac': { variant: 'Original, in English', order: 10, research: 'research/zanac-x-zanac.md', section: /Original, in English/ },
  'zanac-x-zanac-system': { game: 'zanac-x-zanac', variant: 'System theme (first pass)', status: 'parked', order: 90 },
};
// docs/action-items.md headings → the game whose whole-game list takes them.
const ACTIONS = [[/^Raiden DX/, 'raiden-dx'], [/^Zanac/, 'zanac-x-zanac'], [/^DonPachi/, 'donpachi'], [/^Devil Summoner/, 'soul-hackers'],
  [/^Baroque/, 'baroque'], [/^Persona/, 'persona'], [/^Harmful Park/, 'harmful-park'], [/^Gradius/, 'gradius-gaiden'],
  [/^Shin Megami Tensei II/, 'shin-megami-tensei-ii'], [/^Shin Megami Tensei/, 'shin-megami-tensei'], [/^Night Raid/, 'night-raid'],
  [/^Little Ralph|^The Adventure of Little Ralph/, 'little-ralph'], [/^Linda/, 'linda-cube-again'], [/^Dragon/, 'dragon-warrior-iv']];
const STATUS = { review: 'review', concepts: 'concept', done: 'approved', kept: 'parked', parked: 'parked', approved: 'approved' };

function section(md, re) {
  const lines = md.split('\n'), i = lines.findIndex(l => /^#{2,4} /.test(l) && re.test(l));
  if (i < 0) return '';
  const level = lines[i].match(/^#+/)[0].length, out = [];
  for (const l of lines.slice(i + 1)) { const m = l.match(/^(#+) /); if (m && m[1].length <= level) break; out.push(l); }
  let t = out.join('\n').trim();
  if (t.length > 2400) t = t.slice(0, t.lastIndexOf('\n', 2400)) + '\n…';
  return t;
}

function actions(md) {
  const by = {};
  let game = null, cur = null;
  for (const line of md.split('\n')) {
    const h = line.match(/^## (.+)/);
    if (h) { game = (ACTIONS.find(([re]) => re.test(h[1])) || [])[1] || null; if (!game) console.warn(`action items: no game for “${h[1]}”`); cur = null; continue; }
    const m = line.match(/^- \[( |x)\] (.*)/);
    if (m && game) { cur = { id: Math.random().toString(36).slice(2, 9), text: m[2], owner: 'jake', piece: '', done: m[1] === 'x', at: 'from docs/action-items.md' }; (by[game] ||= []).push(cur); continue; }
    if (cur && /^\s{2,}\S/.test(line)) cur.text += ' ' + line.trim();
    else cur = null;
  }
  for (const list of Object.values(by)) for (const a of list) a.text = a.text.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  return by;
}

const acts = actions(read('docs/action-items.md'));
let wrote = 0;
for (const slug of fs.readdirSync(path.join(root, 'games')).sort()) {
  if (!fs.existsSync(path.join(root, 'games', slug, 'settings.json'))) continue;
  const file = path.join(root, 'games', slug, 'design.json');
  if (fs.existsSync(file) && !force) continue;
  const m = MAP[slug] || {}, d = blankDesign(slug);
  if (m.game) d.game = m.game; else if (!d.game || !MAP[d.game]) d.game = slug;
  if (MAP[slug] && !m.game) d.game = slug;
  if (m.set) d.set = m.set;
  if (m.discOf) d.discOf = m.discOf;
  if (m.order != null) d.order = m.order;
  if (m.gameTitle) d.gameTitle = m.gameTitle;
  d.variant = m.variant || d.variant || 'First pass';
  d.status = m.status || STATUS[(d.status || '').split(/[ (;]/)[0].toLowerCase()] || (d.status ? 'review' : '');
  const research = m.research || MAP[d.game]?.research;
  if (research && m.section) {
    const t = section(read(research), m.section);
    if (t) d.brief.idea = t;
  }
  if (research) d.brief.references = `Research dossier: ${research}`;
  if (d.game === slug && !m.discOf) d.gameWide = { notes: '', research: research || '', actions: acts[slug] || [], moodboard: [] };
  if (!dry) fs.writeFileSync(file, JSON.stringify(d, null, 2) + '\n');
  wrote++;
  console.log(`${slug.padEnd(38)} ${d.game.padEnd(30)} ${d.variant} · ${d.status}${d.gameWide?.actions.length ? ` · ${d.gameWide.actions.length} actions` : ''}${d.brief.idea ? ' · brief seeded' : ''}`);
}
console.log(`${dry ? 'Would write' : 'Wrote'} ${wrote} design.json files.`);
