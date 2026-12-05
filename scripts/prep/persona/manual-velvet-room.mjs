// Writes the manuals of the Persona set: “The Velvet Room register”, three volumes (Jake's pick, 6 December 2026;
// research/persona.md, Manual concepts 1). 24 pages each at 119 × 119 mm: the register of Personas kept in the Velvet
// Room, in each box's own colour (violet, ice blue, red).
// The one idea: a 24-page book has 22 inside pages, and there are 22 Major Arcana, so the folio is the Arcana. Page 1
// carries 0 The Fool, page 22 XXI The World; the centre spread, the Velvet Room itself, falls on XI Justice and XII The
// Hanged Man.
// Persona cards: Arcana and base level from the megaten fusion tool's data for each game (sources.md). Myth lines are
// ours. Kazuma Kaneko's art fills the `kaneko:<id>` slots from art/manual/kaneko/<id>.png when Jake supplies scans; until
// then each card shows an empty plate.
// Run: node scripts/prep/persona/manual-velvet-room.mjs [slug…]
import fs from 'fs';

const W = 119, A = 'art/';
const ARCANA = ['The Fool', 'The Magician', 'The Priestess', 'The Empress', 'The Emperor', 'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit', 'Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance', 'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World'];
const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const BODY = 'Barlow,"Libre Franklin",sans-serif', COND = '"Barlow Condensed",Barlow,sans-serif', SERIF = '"Shippori Mincho B1","EB Garamond",serif';
let V, C;

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.45, f: BODY, c: C.bone, lh: 1.42, wt: 400, bc: C.accent, ...o });
const cap = (x, y, w, text, o = {}) => T(x, y, w, text, { f: COND, wt: 600, s: 2, c: C.soft, ls: .18, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c, lw = .3, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c: c || C.rule, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const ring = (cx, cy, r, o = {}) => ({ t: 'poly', pts: Array.from({ length: 72 }, (_, i) => [cx + r * Math.cos(i / 72 * 2 * Math.PI), cy + r * Math.sin(i / 72 * 2 * Math.PI)]), ...o });
const star = (cx, cy, r, o = {}) => ({ t: 'poly', pts: Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }), ...o });
const ground = () => [box(-4, -4, W + 8, W + 8, { fill: C.ground }), box(-4, 104, W + 8, 19, { fill: C.deep }), line(-4, 104, W + 4, 104, C.rule, .3)];

// the folio: a small tarot card on the outer corner, with the page's Arcana numeral, and its name and the page number beside it
const folio = n => { const a = n - 1, odd = n % 2 === 1, cx = odd ? 104.5 : 9.5;
  return [box(cx, 106.4, 6.4, 9.6, { fill: C.panel, stroke: C.gold, lw: .28, r: .5 }), box(cx + .7, 107.1, 5, 8.2, { stroke: C.gold, lw: .14, r: .3 }),
    T(cx, 108.2 + (ROMAN[a].length > 3 ? .3 : 0), 6.4, ROMAN[a], { f: SERIF, wt: 800, s: ROMAN[a].length > 3 ? 1.6 : 2.2, c: C.gold, a: 'center', lh: 1 }), star(cx + 3.2, 113.2, 1.1, { fill: C.gold }),
    cap(odd ? 60 : 18.5, 108.4, 42, ARCANA[a].toUpperCase(), { a: odd ? 'right' : 'left', s: 1.65 }),
    cap(odd ? 60 : 18.5, 111.2, 42, String(n).padStart(2, '0'), { a: odd ? 'right' : 'left', c: C.accent, s: 2 })]; };
const head = (n, sec, title) => { const ox = n % 2 === 1 ? 9 : 10;
  return [cap(ox, 6.6, 70, `THE VELVET ROOM REGISTER · VOL. ${V.vol}`, { s: 1.75 }), cap(ox + 50, 6.6, 50, sec, { s: 1.75, a: 'right', c: C.accent }),
    line(ox, 9.8, ox + 100, 9.8, C.gold, .35), T(ox, 11.6, 100, title, { f: SERIF, wt: 800, s: 7, c: C.bone, lh: 1 })]; };
const page = (n, title, blocks, type = 'layout') => ({ id: `p${String(n).padStart(2, '0')}`, type, title, blocks: type === 'layout' ? [...ground(), ...blocks, ...folio(n)] : blocks });
const print = (src, x, y, w, h, c, o = {}) => [img(src, x, y, w, h, { frame: [C.frame, .5], shadow: true, ...o }), ...(c ? [cap(x, y + h + 1.2, w, c.toUpperCase(), { s: 1.55 })] : [])];

// a Persona card: Kaneko plate, Arcana and level, name, a line of myth, and the Arcana numeral as a corner badge
const card = (d, x, y, w, h) => { const pw = Math.min(h - 2, w * .42), bx = x + pw + 4, bw = w - pw - 6, ai = ARCANA.indexOf(d.arcana);
  return [box(x, y, w, h, { fill: C.panel, stroke: C.rule, lw: .25 }),
    box(x + 1, y + 1, pw, h - 2, { fill: C.deep, stroke: C.rule, lw: .2 }),
    cap(x + 1, y + h / 2 - 1.4, pw, 'KANEKO', { a: 'center', s: 1.5, c: C.rule }), cap(x + 1, y + h / 2 + 1, pw, 'ART PLATE', { a: 'center', s: 1.5, c: C.rule }),
    img(`kaneko:${d.id}`, x + 1, y + 1, pw, h - 2, { fit: 'contain' }),
    cap(bx, y + 2, bw - 9, `${d.arcana.toUpperCase()}  ·  LV ${d.lv}`, { s: 1.75, c: C.accent }),
    box(x + w - 8, y + 1.6, 6, 6, { fill: C.deep, stroke: C.gold, lw: .25, r: .5 }), T(x + w - 8, y + 3.1, 6, ROMAN[ai] ?? '–', { f: SERIF, wt: 800, s: 2, c: C.gold, a: 'center', lh: 1 }),
    T(bx, y + 5, bw - 8, d.name, { f: SERIF, wt: 800, s: 4.6, c: C.bone, lh: 1 }),
    T(bx, y + 11, bw, d.myth, { s: 2, lh: 1.36, c: C.text, h: h - 12.5 })]; };
const short = t => t.replace(/The /g, '');
const arcanaPage = (n, sec, r) => { r = { ...r, title: short(r.title) }; const ox = n % 2 === 1 ? 9 : 10, k = r.ids.length, top = 28.5, h = (100.5 - top - (k - 1) * 2) / k;
  return page(n, r.title, [...head(n, sec, r.title), T(ox, 21.5, 100, r.intro, { s: 2.2, c: C.soft, lh: 1.38 }), ...r.ids.flatMap((id, i) => card(V.D[id], ox, top + i * (h + 2), 100, h))]); };
const prose = (n, sec, title, text, shots = [], o = {}) => { const ox = n % 2 === 1 ? 9 : 10, two = shots.length > 0;
  return page(n, title, [...head(n, sec, title), ...(o.kicker ? [cap(ox, 21.5, 100, o.kicker, { c: C.accent, s: 1.9 })] : []),
    T(ox, o.kicker ? 26.5 : 22, two ? 58 : 100, text, { s: o.s || 2.4, lh: 1.43, h: o.h || 80 }),
    ...(shots[0] ? print(shots[0], ox + 61, 23, 40, 30, o.cap || '') : []), ...(shots[1] ? print(shots[1], ox + 61, 62, 40, 30, '') : []), ...(o.extra || [])]); };

export function build(cfg) {
  V = cfg; C = V.colours; Object.entries(V.D).forEach(([id, d]) => (d.id = id));
  const P = [], ss = V.ss;
  P.push({ id: 'p00', type: 'cover', title: 'Cover', palCover: true, blocks: [] });
  P.push(prose(1, '§ 0', 'Before you play', '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.', [], { kicker: 'BEFORE YOU ENTER THE VELVET ROOM', s: 2.85, h: 76 }));
  const CONTENTS = [[V.story.title, 3], ['Controls', 4], ['Starting out', 5], ['Persona', 6], ['Contact', 7], [V.cards.title, 8], ['The Arcana', 9], ['Reading a card', 10], [short(V.pages[0].title), 11], ['The Velvet Room', 12], [short(V.pages[1].title), 14], [short(V.pages[2].title), 15], [short(V.pages[3].title), 16], ['The cast', 17], ['Field notes', 18], ['Behind the scenes', 19], ['Notes for this edition', 20], ['Your own entries', 21], ['Memo', 22]];
  P.push(page(2, 'Contents', [...head(2, '§ –', 'Contents'),
    ...CONTENTS.flatMap(([t, n], i) => [T(10, 21.6 + i * 4.3, 70, t, { s: 2.3, wt: 500 }), cap(66, 21.9 + i * 4.3, 32, ARCANA[n - 1].toUpperCase(), { a: 'right', s: 1.5 }), line(10, 25.1 + i * 4.3, 110, 25.1 + i * 4.3, C.rule, .18), cap(98, 21.9 + i * 4.3, 12, String(n).padStart(2, '0'), { a: 'right', c: C.accent, s: 2 })])]));
  P.push(prose(3, '§ 1', V.story.title, V.story.text, [ss[0], ss[1]], { cap: V.story.cap }));
  const CONTROLS = [['D-pad', 'Walk; in the 3D dungeons, step forward and turn'], ['Circle', 'Confirm, talk, examine'], ['Cross', 'Cancel, go back'], ['Triangle', 'Open the command menu'], ['Start', 'Show the map'], ['Select', V.select || 'Not used']];
  P.push(page(4, 'Controls', [...head(4, '§ 2', 'Controls'), cap(10, 21.5, 100, 'CONTROLLER · STANDARD LAYOUT (TO CHECK IN THE GAME)', { c: C.accent, s: 1.9 }),
    { t: 'table', x: 10, y: 26, w: 100, cols: [.24, .76], rows: [['Button', 'Use'], ...CONTROLS], s: 2.4, rh: 6.4, head: true, hf: C.accent, hc: C.bone, fills: [C.panel, C.ground], c: C.bone, line: C.rule, f: BODY },
    T(10, 74, 100, V.battle, { s: 2.4, lh: 1.45, h: 26 })]));
  P.push(prose(5, '§ 3', 'Starting out', V.start, [], { extra: [...print(ss[2], 9, 73, 46, 26, ''), ...print(ss[3], 62.5, 73, 46, 26, '')], h: 48, s: 2.6 }));
  P.push(page(6, 'Persona', [...head(6, '§ 4', 'Persona'), cap(10, 21.5, 100, 'ANOTHER SELF, CALLED UP FROM WITHIN', { c: C.accent, s: 1.9 }),
    T(10, 26.5, 100, V.persona, { s: 2.5, lh: 1.44, h: 52 }),
    ...['YOU', 'YOUR PERSONA', 'ITS ARCANA'].flatMap((t, i) => [box(10 + i * 34, 84, 32, 8, { fill: i === 1 ? C.accent : C.panel, stroke: i === 1 ? C.bone : C.rule, lw: .3, r: .6 }), cap(10 + i * 34, 86.6, 32, t, { a: 'center', c: C.bone, s: 1.9 })]),
    cap(10, 95, 100, 'EVERY PERSONA BELONGS TO ONE ARCANA', { s: 1.6 })]));
  P.push(prose(7, '§ 5', 'Contact', V.contact, [ss[4], ss[5]], { cap: 'Making contact' }));
  P.push(prose(8, '§ 6', V.cards.title, V.cards.text, [], { kicker: V.cards.kicker, s: 2.55, h: 46, extra: [
    ...Array.from({ length: 5 }, (_, i) => { const x = 14 + i * 19; return [box(x, 72, 13, 20, { fill: C.panel, stroke: C.gold, lw: .3, r: .8 }), box(x + 1, 73, 11, 18, { stroke: C.gold, lw: .15, r: .5 }), star(x + 6.5, 82, 3.2, { fill: i === 2 ? C.accent : C.gold })]; }).flat(),
    cap(10, 96, 100, V.cards.foot, { s: 1.6, a: 'center' })] }));
  P.push(page(9, 'The Arcana', [...head(9, '§ 7', 'The Arcana'), T(9, 21.5, 101, V.arcanaIntro, { s: 2.25, c: C.soft, lh: 1.38, h: 12 }),
    ...ARCANA.flatMap((a, i) => { const col = i % 6, row = Math.floor(i / 6), x = 9 + col * 17, y = 36 + row * 15.5, shown = V.shown.includes(a);
      return [box(x, y, 15.2, 13.6, { fill: shown ? C.panel : C.deep, stroke: shown ? C.gold : C.rule, lw: .25, r: .6 }), T(x, y + 2, 15.2, ROMAN[i], { f: SERIF, wt: 800, s: 2.6, c: shown ? C.gold : C.soft, a: 'center', lh: 1 }), cap(x, y + 7.6, 15.2, a.replace(/^The /, '').toUpperCase(), { a: 'center', s: 1.45, c: shown ? C.bone : C.soft })]; }),
    ...(V.minor ? [cap(9, 99, 101, V.minor, { s: 1.5 })] : [])]));
  P.push(page(10, 'Reading a card', [...head(10, '§ 8', 'Reading a card'), T(10, 21.5, 100, 'Each entry in this register is one Persona. The pages that follow show a dozen of them, from eight Arcana: the rest of the register is yours to fill.', { s: 2.3, c: C.soft, lh: 1.38 }),
    ...card(V.D[V.demo], 10, 33, 100, 34), cap(10, 72, 100, 'KEY', { c: C.accent, s: 1.8 }),
    T(10, 76, 100, '**Plate** Kazuma Kaneko’s drawing of the Persona.\n**Arcana** the card it belongs to, also shown as its numeral in the corner.\n**LV** the level at which it can first be called.\n**Myth** who it was, long before it was yours.', { s: 2.3, lh: 1.5, h: 26 })]));
  P.push(arcanaPage(11, '§ 9.1', V.pages[0]));
  // 12–13 the Velvet Room: a spread of cards laid on velvet across the gutter
  const spread = (cx, cy) => [ring(cx, cy, 40, { stroke: C.gold, lw: .35 }), ring(cx, cy, 37, { stroke: C.rule, lw: .2 }),
    ...[-2, -1, 0, 1, 2].map(i => { const a = -Math.PI / 2 + i * .52, x = cx + 26 * Math.cos(a), y = cy + 26 * Math.sin(a); return box(x - 4.5, y - 7, 9, 14, { fill: C.panel, stroke: C.gold, lw: .3, r: .6 }); })];
  P.push(page(12, 'The Velvet Room', [...head(12, '§ 10 · CENTRE', 'The Velvet Room'), box(-4, 60, W + 8, 44, { fill: C.velvet }), ...spread(119, 76),
    T(10, 21.5, 62, V.velvet, { s: 2.3, lh: 1.42, h: 36 }),
    cap(10, 62, 60, 'TWO CARDS IN, ONE PERSONA OUT', { c: C.gold, s: 1.9 }),
    ...V.pairs.flatMap(([a, b], i) => [box(10, 67 + i * 5.6, 22, 4.6, { fill: C.panel, stroke: C.rule, lw: .2, r: .5 }), cap(10, 68.2 + i * 5.6, 22, a.toUpperCase(), { a: 'center', s: 1.6, c: C.bone }),
      cap(32, 68 + i * 5.6, 4, '+', { a: 'center', c: C.gold }), box(36, 67 + i * 5.6, 22, 4.6, { fill: C.panel, stroke: C.rule, lw: .2, r: .5 }), cap(36, 68.2 + i * 5.6, 22, b.toUpperCase(), { a: 'center', s: 1.6, c: C.bone }),
      cap(58, 68 + i * 5.6, 4, '=', { a: 'center', c: C.gold }), box(62, 67 + i * 5.6, 10, 4.6, { fill: C.deep, stroke: C.gold, lw: .25, r: .5 }), cap(62, 68 + i * 5.6, 10, '?', { a: 'center', s: 1.9, c: C.gold })])]));
  P.push(page(13, 'The Velvet Room, continued', [...head(13, '§ 10 · CENTRE', ''), box(-4, 60, W + 8, 44, { fill: C.velvet }), ...spread(0, 76),
    cap(50, 21.5, 60, V.velvetKicker, { c: C.accent, s: 1.9, a: 'right' }),
    T(48, 26, 62, V.velvet2, { s: 2.3, lh: 1.42, h: 32, a: 'right' }),
    ...Array.from({ length: 6 }, (_, i) => { const x = 52 + (i % 3) * 19.5, y = 64 + Math.floor(i / 3) * 19; return [box(x, y, 11, 16, { stroke: C.gold, lw: .3, r: .6 }), line(x - 2, y + 17.6, x + 13, y + 17.6, C.rule, .2)]; }).flat(),
    cap(48, 101, 62, 'YOUR FUSIONS', { s: 1.5, a: 'right' })]));
  V.pages.slice(1).forEach((r, k) => P.push(arcanaPage(14 + k, `§ 9.${k + 2}`, r)));
  P.push(page(17, 'The cast', [...head(17, '§ 11', 'The cast'), T(9, 21.5, 101, V.castIntro, { s: 2.2, c: C.soft, lh: 1.38 }),
    ...V.cast.flatMap(([nm, role], i) => { const col = i % 2, row = Math.floor(i / 2), x = 9 + col * 51, y = 30 + row * 17.4; return [box(x, y, 49, 15.6, { fill: C.panel, stroke: C.rule, lw: .25 }), T(x + 2, y + 1.8, 45, nm, { f: SERIF, wt: 800, s: 3.1, c: C.bone, lh: 1 }), T(x + 2, y + 6.4, 45, role, { s: 1.95, lh: 1.32, c: C.text, h: 9 })]; })]));
  P.push(prose(18, '§ 12', 'Field notes', V.field, [ss[6], ss[7]]));
  P.push(page(19, 'Behind the scenes', [...head(19, '§ 13', 'Behind the scenes'), T(9, 22, 61, V.behind, { s: 2.3, lh: 1.42, h: 82 }),
    ...print('jpfront', 74, 23, 36, 37, V.jpCap, { fit: 'contain' }), ...print('jpdisc', 76, 67, 32, 32, 'The Japanese disc', { fit: 'cover', frame: null, shadow: false, r: 16 })]));
  P.push(prose(20, '§ 14', 'Notes for this edition', V.notes));
  const blank = (x, y, w, h) => [box(x, y, w, h, { fill: C.panel, stroke: C.rule, lw: .25 }), box(x + 1, y + 1, h - 2, h - 2, { fill: C.deep, stroke: C.rule, lw: .2 }),
    cap(x + h + 2, y + 2, 40, 'ARCANA  ·  LV', { s: 1.6, c: C.accent }), line(x + h + 2, y + 9, x + w - 3, y + 9, C.rule, .2), line(x + h + 2, y + 14, x + w - 3, y + 14, C.rule, .2)];
  P.push(page(21, 'Your own entries', [...head(21, '§ 15', 'Your own entries'), T(9, 21.5, 101, 'Write in the Personas you call that this register leaves out.', { s: 2.3, c: C.soft }), ...[0, 1, 2, 3].flatMap(i => blank(9, 27 + i * 19.3, 101, 17.6))]));
  P.push(page(22, 'Memo', [...head(22, '§ –', 'Memo'), ...Array.from({ length: 15 }, (_, i) => line(10, 27 + i * 5.2, 110, 27 + i * 5.2, C.rule, .2))]));
  // 23 back cover: the back of a tarot card, the same either way up
  P.push(page(23, 'Back cover', [box(-4, -4, W + 8, W + 8, { fill: C.deep }),
    box(37, 14, 45, 68, { fill: C.panel, stroke: C.gold, lw: .4, r: 1.6 }), box(39.5, 16.5, 40, 63, { stroke: C.gold, lw: .2, r: 1 }),
    ring(59.5, 48, 13, { stroke: C.gold, lw: .3 }), star(59.5, 48, 9, { fill: C.gold }), star(59.5, 26, 2.4, { fill: C.gold }), star(59.5, 70, 2.4, { fill: C.gold }),
    T(10, 86, 99, V.backLine, { f: SERIF, wt: 800, s: 3.6, c: C.bone, a: 'center', lh: 1.2 }),
    T(10, 96, 99, V.legal, { s: 1.7, c: C.soft, lh: 1.4 }), cap(10, 110, 99, V.serial, { s: 1.9, c: C.bone })], 'back'));

  const pageImages = { jpfront: A + V.jpfront, jpdisc: A + V.jpdisc, ...Object.fromEntries(ss.map(k => [k, `${A}psxdc/${k}.jpg`])), ...Object.fromEntries(Object.keys(V.D).map(id => [`kaneko:${id}`, `${A}manual/kaneko/${id}.png`])) };
  const OUT = `games/${V.slug}/settings.json`, doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  doc.manual = { title: V.title, serial: V.serial, theme: 'localised', pw: '119', ph: '119', trim: true, accent: C.accent, accent2: C.ground, pages: P };
  doc.images = { ...doc.images, manual: { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg', pages: pageImages } };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`${OUT}: ${P.length} pages`);
}

const FIELD_END = '**Save often.** The way back is never as short as it looks.';
export const VOLS = {
  persona: {
    vol: 1, slug: 'persona', title: 'Persona', serial: 'SLPS 00500', jpfront: 'psxdc/hires-F-ALL.jpg', jpdisc: 'launchbox/disc-japan.png', jpCap: 'The 1996 Japanese cover',
    colours: { ground: '#181029', deep: '#0d0819', panel: '#261a42', rule: '#3d2f5e', velvet: '#2a0f2c', accent: '#f0a02c', gold: '#e7c47a', bone: '#f1e9f6', text: '#dcd2e6', soft: '#ab9cc6', frame: '#ddd0ea' },
    ss: ['ss1', 'ss2', 'ss3', 'ss4', 'ss5', 'ss6', 'ss7', 'ss8'],
    story: { title: 'Mikage-chō', cap: 'St. Hermelin High', text: 'Mikage-chō, a quiet town. After school, a group of students at St. Hermelin High try a game that is going round: a ritual called Persona, played in a classroom with the lights off.\n\nNothing happens, until everything does. One by one they collapse, and in their dreams a masked man called Philemon speaks to them. They wake able to call up another self, a Persona.\n\nOutside, the town is changing. Demons walk the streets, the school is cut off, and the trouble seems to lead back to the SEBEC corporation and to a friend lying in hospital. To find the way out, they will have to face what each of them is hiding.' },
    battle: 'Battles play out in quarter-view. Choose an action for each member of your party: attack with a weapon or a gun, call your Persona to cast a spell, use an item, or make **Contact** and talk. Where each member stands on the battle grid decides who they can reach.',
    start: 'Insert the disc, close the disc cover and switch the console on. Press Start at the title screen and choose a new game, or continue from your memory card.\n\nYou name the hero before the story begins. Out in the town you walk an overhead map; in buildings and dungeons the view drops to first person.\n\nSaving needs a memory card with 2 free blocks.',
    persona: 'A Persona is another self: a god, demon or hero of myth that lives inside you and fights for you when called. Each one has its own spells, strengths and weaknesses.\n\nEvery member of your party can hold more than one Persona, but only one is in use at a time, and each person suits some Personas better than others. Use a Persona in battle and it grows with you.',
    contact: 'Not every demon has to be fought. Choose **Contact** and one of your party will try to talk. Each person has their own approaches: praise, threats, jokes, a song. Watch how the demon reacts to each one.\n\nPlease it and it may hand over a spell card, or simply leave. Anger it and the fight goes on. A demon that is pleased often enough may even ask to be called on again.',
    cards: { title: 'Spell cards', kicker: 'WHAT A DEMON LEAVES BEHIND', text: 'A demon you win over through Contact may give you a **spell card**: a demon’s promise, sealed in a card. On their own the cards do nothing. Take them to the Velvet Room and they become the makings of a new Persona.\n\nThe more cards you hold, the more Personas are open to you.', foot: 'COLLECT THEM ALL THROUGH CONTACT' },
    arcanaIntro: 'Every Persona belongs to one of the twenty-two Major Arcana of the tarot. Those with gold numerals appear in this register.',
    shown: ['The Magician', 'The Priestess', 'The Empress', 'The Emperor', 'Justice', 'Judgement', 'Death', 'The Devil', 'The Sun', 'The Lovers'],
    D: {
      cuchulainn: { name: 'Cu Chulainn', arcana: 'The Magician', lv: 28, myth: 'The hound of Ulster, hero of the Irish Ulster Cycle, who held a ford alone against the armies of Connacht.' },
      freyr: { name: 'Freyr', arcana: 'The Magician', lv: 59, myth: 'Norse god of rain, sunshine and harvest, who gave away his sword for love and will fight Surtr unarmed at the end of the world.' },
      lakshmi: { name: 'Lakshmi', arcana: 'The Priestess', lv: 70, myth: 'Hindu goddess of fortune and beauty, born from the churning of the ocean of milk.' },
      ishtar: { name: 'Ishtar', arcana: 'The Empress', lv: 65, myth: 'Mesopotamian goddess of love and war, who went down into the underworld and came back.' },
      odin: { name: 'Odin', arcana: 'The Emperor', lv: 43, myth: 'All-father of the Norse gods, who gave an eye for wisdom and hanged himself on the World Tree to win the runes.' },
      vishnu: { name: 'Vishnu', arcana: 'The Emperor', lv: 86, myth: 'The preserver of the Hindu trinity, who comes down to earth in a new form whenever the world needs him.' },
      athena: { name: 'Pallas Athena', arcana: 'Justice', lv: 90, myth: 'Greek goddess of wisdom and of war fought well, born fully armed from the head of Zeus.' },
      michael: { name: 'Michael', arcana: 'Judgement', lv: 62, myth: 'The archangel who leads the armies of heaven and casts the dragon down in the Book of Revelation.' },
      satan: { name: 'Satan', arcana: 'Judgement', lv: 79, myth: 'The adversary, who tests the faith of Job at God’s own bidding.' },
      hel: { name: 'Hel', arcana: 'Death', lv: 34, myth: 'Loki’s daughter and Norse queen of the dead, half living and half corpse.' },
      lucifer: { name: 'Lucifer', arcana: 'The Devil', lv: 99, myth: 'The light-bringer, the morning star who would not bow and fell from heaven.' },
      yatagarasu: { name: 'Yatagarasu', arcana: 'The Sun', lv: 41, myth: 'The three-legged crow sent from heaven to guide Emperor Jimmu through the mountains of Kumano.' },
      pixie: { name: 'Pixie', arcana: 'The Lovers', lv: 5, myth: 'A small winged sprite of English folklore: playful, curious and easily offended.' },
    },
    demo: 'pixie',
    pages: [
      { title: 'The Magician · The Priestess', intro: 'Heroes who live by their wits, and goddesses of fortune and grace.', ids: ['cuchulainn', 'freyr', 'lakshmi'] },
      { title: 'The Empress · The Emperor', intro: 'The queens and kings of the old pantheons.', ids: ['ishtar', 'odin', 'vishnu'] },
      { title: 'Justice · Judgement', intro: 'Wisdom under arms, the captain of heaven, and the one who tests.', ids: ['athena', 'michael', 'satan'] },
      { title: 'Death · The Devil · The Sun', intro: 'The queen of the dead, the fallen star, and the bird that brings the morning.', ids: ['hel', 'lucifer', 'yatagarasu'] },
    ],
    velvet: 'Between dream and reality stands a room lined in blue velvet, where a long-nosed man called Igor plays the piano and waits. Bring him your spell cards and he will draw a Persona out of them for one of your party. Which Persona comes out depends on the cards you give him, and who it suits depends on who receives it.',
    velvetKicker: 'IGOR WILL BE WAITING',
    velvet2: 'Each card holds a little of the demon that gave it. Igor reads them, joins them, and calls up what they make together. This page is left for what you find: draw each Persona you make into the cards below.',
    pairs: [['Magician', 'Priestess'], ['Empress', 'Emperor'], ['Justice', 'Judgement'], ['Death', 'Devil']],
    castIntro: 'Students of St. Hermelin High, and the friends who find their way into the story. Names as the English translation gives them.',
    cast: [['The hero', 'A quiet second-year at St. Hermelin. You choose his name.'], ['Maki', 'A classmate in hospital, and at the heart of what is happening.'], ['Mark', 'A graffiti artist with a short fuse and a good heart.'], ['Nanjo', 'Heir to a great family, proud and sharp.'], ['Brown', 'The class clown, who never stops talking.'], ['Elly', 'Back from abroad, and well read in the occult.'], ['Ayase', 'Cheerful, flighty and hard to pin down.'], ['Yukino', 'An older student, steady when things go wrong.']],
    field: '**Talk first.** Every member of the party can make Contact, and each in their own way. Try them all.\n\n**Mind who wears what.** A Persona that suits its user grows faster and hits harder.\n\n**Keep your cards.** Spell cards are worth more in the Velvet Room than in your pocket.\n\n**Use the grid.** Where each member stands decides whom they can reach, and who can reach them.\n\n' + FIELD_END,
    behind: 'Megami Ibunroku Persona came out in Japan on 20 September 1996. It began as a spin-off from Shin Megami Tensei, keeping its demons, its negotiation and its fusion but moving them into a Japanese town and a high school.\n\nKazuma Kaneko, the series’ demon artist, designed the cast and the Personas.\n\nAtlus brought it to North America in 1996 as Revelations: Persona, with names, faces and places changed and a whole route through the story taken out. It was never released in Europe.',
    notes: 'This box follows the 1996 Japanese release with only its words put into English. The front, the back and the disc are as Atlus printed them; PERSONA replaces the katakana, and 女神異聞録 (Megami Ibunroku, “Record of the Goddess’s Strange Tales”) stays where it was.\n\nThe English on the back is our translation of the Japanese. Arcana and levels in this register come from the game’s data as collected for the megaten fusion tool; the myth lines are ours. Kazuma Kaneko’s plates are left empty until they are scanned from his own books. Controls are to be checked in the game.\n\nNames follow the English fan translation of this Japanese release.\n\nFan-made reproduction for display and personal use.',
    backLine: 'Be your true mind.',
    legal: 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Megami Ibunroku Persona © 1996 Atlus. Persona was never released in Europe: this is an imagined PAL edition.',
  },
  'persona-2-innocent-sin': {
    vol: 2, slug: 'persona-2-innocent-sin', title: 'Persona 2: Innocent Sin', serial: 'SLPS 02100', jpfront: 'launchbox/box-front-japan.jpg', jpdisc: 'psxdc/hires-D-ALL.jpg', jpCap: 'The 1999 Japanese cover',
    colours: { ground: '#10151f', deep: '#080b12', panel: '#1b2333', rule: '#2f3b52', velvet: '#122036', accent: '#e8303a', gold: '#c9d4e6', bone: '#eef2f8', text: '#d3dae6', soft: '#9aa8bf', frame: '#dfe5ee' },
    ss: ['ss1', 'ss2', 'ss3', 'ss4', 'ss5', 'ss6', 'ss7', 'ss8'],
    story: { title: 'Sumaru City', cap: 'Seven Sisters High', text: 'Sumaru City, home to 1.28 million people. At Seven Sisters High, known to everyone as Sevens, a rumour is going round: the school emblem is a cursed crest, and anyone who wears it will have their face ruined.\n\nThen it comes true. In Sumaru, rumours have started to become real, and a figure in a mask called JOKER is granting the wishes of anyone who calls him.\n\nTatsuya Suou, a student at Sevens, and the friends he meets along the way find they can summon another self, a Persona. Chasing the rumours across the city, they are drawn towards something that happened long ago, and that one of them would rather not remember.' },
    battle: 'Battles are turn by turn. Choose an action for each member of your party: fight, call your Persona to cast a spell, use an item, or make **Contact** and talk. Spells cast in the right order by different Personas can combine into a **fusion spell**, far stronger than either alone.',
    start: 'Insert the disc, close the disc cover and switch the console on. Press Start at the title screen and choose a new game, or continue from your memory card.\n\nYou walk the city on an overhead map and explore buildings and dungeons in quarter-view. Talk to everyone: in Sumaru, what people say tends to come true.\n\nSaving needs a memory card with 3 free blocks.',
    persona: 'A Persona is another self: a god, demon or hero of myth that lives inside you and fights for you when called. Each member of the party has one of their own from the start, and can take on others.\n\nA Persona that is used grows in rank, and with each rank it learns more. Some Personas, raised far enough, change into a stronger form.',
    contact: 'Not every demon has to be fought. Choose **Contact** and talk. Each member of your party has their own ways in, and some approaches only work when two or three of you speak together.\n\nPlease a demon and it may give you a **tarot card**, or tell you something worth knowing. Anger it and the fight goes on. A demon that is delighted enough may come back of its own accord.',
    cards: { title: 'Tarot cards and rumours', kicker: 'IN SUMARU, WHAT PEOPLE SAY BECOMES REAL', text: 'Demons won over through Contact give **tarot cards**. Bring the right cards to the Velvet Room and they become a new Persona.\n\nRumours change the city itself. Hear a rumour, pass it on to the right people, and it comes true: a shop sells something it never did, a back street leads somewhere new. Use them well.', foot: 'CARDS FROM DEMONS · RUMOURS FROM PEOPLE' },
    arcanaIntro: 'Every Persona belongs to one of the twenty-two Major Arcana of the tarot. The Arcana with gold numerals appear in this register.',
    minor: 'Some Personas belong to the Minor Arcana instead: Sword, Cup, Wand and Coin.',
    shown: ['The Magician', 'The Priestess', 'The Emperor', 'The Sun', 'The Lovers', 'The Moon', 'Judgement', 'The Devil'],
    D: {
      isis: { name: 'Isis', arcana: 'The Magician', lv: 54, myth: 'Egyptian goddess of magic, who gathered the pieces of her murdered husband Osiris and brought him back to life.' },
      seimei: { name: 'Abe no Seimei', arcana: 'The Magician', lv: 41, myth: 'The most famous onmyōji of Heian Japan, master of spirits and of the stars.' },
      izanami: { name: 'Izanami', arcana: 'The Priestess', lv: 51, myth: 'Mother of the Japanese islands, who died giving birth to fire and became queen of the land of the dead.' },
      odin: { name: 'Odin', arcana: 'The Emperor', lv: 55, myth: 'All-father of the Norse gods, who gave an eye for wisdom and hanged himself on the World Tree to win the runes.' },
      vulcanus: { name: 'Vulcanus', arcana: 'The Sun', lv: 1, myth: 'The Roman god of fire and the forge, who made the armour of gods and heroes.' },
      apollo: { name: 'Apollo', arcana: 'The Sun', lv: 53, myth: 'Greek god of light, music and prophecy, who drove the sun across the sky.' },
      eros: { name: 'Eros', arcana: 'The Lovers', lv: 1, myth: 'The Greek god of love, whose arrows strike gods and mortals alike.' },
      venus: { name: 'Venus', arcana: 'The Lovers', lv: 57, myth: 'The Roman goddess of love and beauty, born from the sea foam.' },
      tsukuyomi: { name: 'Tsukuyomi', arcana: 'The Moon', lv: 62, myth: 'The Japanese god of the moon, born from the right eye of Izanagi, who turned from the sun in anger.' },
      michael: { name: 'Michael', arcana: 'Judgement', lv: 83, myth: 'The archangel who leads the armies of heaven and casts the dragon down in the Book of Revelation.' },
      satan: { name: 'Satan', arcana: 'Judgement', lv: 96, myth: 'The adversary, who tests the faith of Job at God’s own bidding.' },
      lucifer: { name: 'Lucifer', arcana: 'The Devil', lv: 99, myth: 'The light-bringer, the morning star who would not bow and fell from heaven.' },
      pixie: { name: 'Pixie', arcana: 'The Lovers', lv: 2, myth: 'A small winged sprite of English folklore: playful, curious and easily offended.' },
    },
    demo: 'pixie',
    pages: [
      { title: 'The Magician · The Priestess', intro: 'Magic, the stars, and the mother of the islands.', ids: ['isis', 'seimei', 'izanami'] },
      { title: 'The Emperor · The Sun', intro: 'A king of the gods, and the fire and light of the south.', ids: ['odin', 'vulcanus', 'apollo'] },
      { title: 'The Lovers · The Moon', intro: 'Love in two forms, and the god who turned his back on the sun.', ids: ['eros', 'venus', 'tsukuyomi'] },
      { title: 'Judgement · The Devil', intro: 'Heaven’s captain, its adversary, and the star that fell.', ids: ['michael', 'satan', 'lucifer'] },
    ],
    velvet: 'Between dream and reality stands a room lined in blue velvet, where Igor waits at the piano. Bring him tarot cards and he will call up a Persona from them for one of your party. The Arcana of the cards decides what can come out, and how many cards it takes.',
    velvetKicker: 'IGOR WILL BE WAITING',
    velvet2: 'Each card is a demon’s promise. Igor gathers them and gives them a shape that one of you can wear. This page is left for what you find: draw each Persona you make into the cards below.',
    pairs: [['Magician', 'Priestess'], ['Emperor', 'Sun'], ['Lovers', 'Moon'], ['Judgement', 'Devil']],
    castIntro: 'The friends who come together in Sumaru City. Names as the English translation gives them.',
    cast: [['Tatsuya Suou', 'A student at Seven Sisters High who keeps to himself.'], ['Lisa Silverman', 'A student at Sevens, devoted to Tatsuya.'], ['Eikichi Mishina', 'Leader of a gang at Kasugayama High, and a would-be rock star.'], ['Maya Amano', 'A reporter for Coolest, a magazine for teenagers.'], ['Yukino Mayuzumi', 'A photographer’s assistant who has seen Personas before.'], ['Jun Kurosu', 'A quiet boy with a past that ties the story together.']],
    field: '**Talk first.** Contact with two or three party members together opens approaches none of them have alone.\n\n**Listen to rumours.** Spreading the right one can change a shop, a street or a fight.\n\n**Try fusion spells.** Cast in the right order, two spells become one.\n\n**Rank up.** Personas that are used grow; some change into stronger forms.\n\n' + FIELD_END,
    behind: 'Persona 2: Innocent Sin came out in Japan on 24 June 1999, with Kazuma Kaneko designing the cast and Personas again. Its story ends in a way that leads straight into the second half of Persona 2, Eternal Punishment, released a year later.\n\nInnocent Sin was not released in English on the PlayStation. Fans translated it themselves, and Atlus released it officially in English only in 2011, on the PSP.\n\nThis edition imagines the PAL release the PlayStation original never had.',
    notes: 'This box follows the 1999 Japanese release with only its words put into English. The front, the back and the disc are as Atlus printed them; PERSONA 2 replaces the katakana, and 罪 (“sin”) stays, as it does on every edition.\n\nThe English on the back is our translation of the Japanese. Arcana and levels in this register come from the game’s data as collected for the megaten fusion tool; the myth lines are ours. Kazuma Kaneko’s plates are left empty until they are scanned from his own books. Controls are to be checked in the game.\n\nNames follow the English fan translation of this Japanese release.\n\nFan-made reproduction for display and personal use.',
    backLine: 'Rumours become reality.',
    legal: 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Persona 2: Innocent Sin © 1996, 1999 Atlus. Persona 2: Innocent Sin was released on PlayStation only in Japan: this is an imagined PAL edition.',
  },
  'persona-2-eternal-punishment': {
    vol: 3, slug: 'persona-2-eternal-punishment', title: 'Persona 2: Eternal Punishment', serial: 'SLPS 02825', jpfront: 'psxdc/hires-F-ALL.jpg', jpdisc: 'launchbox/disc-japan.png', jpCap: 'The 2000 Japanese cover',
    colours: { ground: '#1a0b0b', deep: '#0e0505', panel: '#2b1212', rule: '#4a2222', velvet: '#1a1238', accent: '#f06a2a', gold: '#e9b48a', bone: '#f8ece6', text: '#e6d6cf', soft: '#c09a8e', frame: '#ecd9d0' },
    ss: ['ss1', 'ss2', 'ss3', 'ss4', 'ss5', 'ss6', 'ss7', 'ss8'],
    story: { title: 'The other side', cap: 'Sumaru City', text: 'Maya Amano works in the editorial office of Coolest, a magazine for teenagers. Her days are full and busy, until she meets a boy who seems to know her.\n\nThen JOKER strikes: a grotesque killer who has shaken the whole of Sumaru City. Maya is dragged into the case whether she likes it or not. “Remember the other side,” JOKER tells her. “Forget everything,” says the boy, and walks away.\n\nRumours are starting to come true again. With a few allies and her other self, her Persona, Maya sets out to find what lies behind the city’s strange events, and behind her own sense that all this has happened before.' },
    battle: 'Battles are turn by turn. Choose an action for each member of your party: fight, call your Persona to cast a spell, use an item, or make **Contact** and talk. Spells cast in the right order by different Personas can combine into a **fusion spell**, far stronger than either alone.',
    start: 'Insert disc 1, close the disc cover and switch the console on. Press Start at the title screen and choose a new game, or continue from your memory card. Disc 2, the Sumaru TV Special Preview Disc, is a bonus disc to watch, not part of the game.\n\nYou walk the city on an overhead map and explore buildings and dungeons in quarter-view. Talk to everyone you meet: in Sumaru, what people say has a way of coming true, and the rumour mill is one of your best tools.\n\nSaving needs a memory card with 3 free blocks.',
    persona: 'A Persona is another self: a god, demon or hero of myth that lives inside you and fights for you when called. Each member of the party has one of their own from the start, and can take on others.\n\nA Persona that is used grows in rank, and with each rank it learns more. Some Personas, raised far enough, change into a stronger form.',
    contact: 'Not every demon has to be fought. Choose **Contact** and talk. Each member of your party has their own ways in, and some approaches only work when two or three of you speak together.\n\nPlease a demon and it may give you a **tarot card**, or tell you something worth knowing. Anger it and the fight goes on.',
    cards: { title: 'Tarot cards and rumours', kicker: 'THE RUMOURS ARE BACK', text: 'Demons won over through Contact give **tarot cards**. Bring the right cards to the Velvet Room and they become a new Persona.\n\nIn Sumaru, rumours still come true. Hear one, pass it on to the right people, and the city changes to match. A rumour can open a shop, arm a friend or bring an old face back.', foot: 'CARDS FROM DEMONS · RUMOURS FROM PEOPLE' },
    arcanaIntro: 'Every Persona belongs to one of the twenty-two Major Arcana of the tarot. The Arcana with gold numerals appear in this register.',
    minor: 'Some Personas belong to the Minor Arcana instead: Sword, Cup, Rod and Pentacle.',
    shown: ['The Moon', 'The Star', 'The Hanged Man', 'Justice', 'The Sun', 'The Fool', 'Judgement', 'The Devil', 'The World', 'The Lovers'],
    D: {
      maia: { name: 'Maia', arcana: 'The Moon', lv: 3, myth: 'Eldest of the Pleiades in Greek myth, a shy mountain nymph and the mother of Hermes.' },
      artemis: { name: 'Artemis', arcana: 'The Moon', lv: 63, myth: 'The Greek huntress, goddess of the wild and of the moon, twin sister of Apollo.' },
      valkyrie: { name: 'Valkyrie', arcana: 'The Star', lv: 60, myth: 'Odin’s shield-maidens, who choose which warriors fall in battle and carry them to Valhalla.' },
      odysseus: { name: 'Odysseus', arcana: 'The Hanged Man', lv: 6, myth: 'The cleverest of the Greeks at Troy, ten years finding his way home.' },
      prometheus: { name: 'Prometheus', arcana: 'The Hanged Man', lv: 61, myth: 'The Titan who stole fire from the gods for humankind, and was chained to a rock for it.' },
      hyperion: { name: 'Hyperion', arcana: 'Justice', lv: 63, myth: 'The Titan of light, father of the sun, the moon and the dawn.' },
      apollo: { name: 'Apollo', arcana: 'The Sun', lv: 62, myth: 'Greek god of light, music and prophecy, who drove the sun across the sky.' },
      ildana: { name: 'Il-Dana', arcana: 'The Sun', lv: 46, myth: 'Lugh of the Irish Tuatha Dé Danann, master of every art, who struck down Balor of the evil eye.' },
      kotarou: { name: 'Fuuma Kotarou', arcana: 'The Fool', lv: 65, myth: 'Leader of the Fūma ninja, who served the Hōjō clan in Japan’s age of war.' },
      gabriel: { name: 'Gabriel', arcana: 'Judgement', lv: 76, myth: 'The archangel of revelation, messenger of God in Jewish, Christian and Islamic scripture.' },
      lucifer: { name: 'Lucifer', arcana: 'The Devil', lv: 99, myth: 'The light-bringer, the morning star who would not bow and fell from heaven.' },
      uroboros: { name: 'Uroboros', arcana: 'The World', lv: 62, myth: 'The serpent that eats its own tail: the circle with no beginning and no end.' },
      pixie: { name: 'Pixie', arcana: 'The Lovers', lv: 2, myth: 'A small winged sprite of English folklore: playful, curious and easily offended.' },
    },
    demo: 'pixie',
    pages: [
      { title: 'The Moon · The Star', intro: 'A shy nymph, the huntress, and the choosers of the slain.', ids: ['maia', 'artemis', 'valkyrie'] },
      { title: 'The Hanged Man · Justice', intro: 'The wanderer, the Titan who paid for fire, and the father of light.', ids: ['odysseus', 'prometheus', 'hyperion'] },
      { title: 'The Sun · The Fool', intro: 'Two gods of light, and a master of shadows.', ids: ['apollo', 'ildana', 'kotarou'] },
      { title: 'Judgement · The Devil · The World', intro: 'The messenger, the fallen star, and the circle without end.', ids: ['gabriel', 'lucifer', 'uroboros'] },
    ],
    velvet: 'Between dream and reality stands a room lined in blue velvet, where Igor waits at the piano. Bring him tarot cards and he will call up a Persona from them for one of your party. The Arcana of the cards decides what can come out, and how many cards it takes.',
    velvetKicker: 'IGOR WILL BE WAITING, AS BEFORE',
    velvet2: 'Some who come to the Velvet Room have been here before, though they may not remember it. This page is left for what you find: draw each Persona you make into the cards below.',
    pairs: [['Moon', 'Star'], ['Hanged Man', 'Justice'], ['Sun', 'Fool'], ['Judgement', 'World']],
    castIntro: 'The allies who stand with Maya in Sumaru City. Names as the English release gives them.',
    cast: [['Maya Amano', 'A reporter for Coolest, and the heart of this story.'], ['Ulala Serizawa', 'Maya’s flatmate and best friend, unlucky in love.'], ['Katsuya Suou', 'A detective with the Sumaru police.'], ['Baofu', 'A man who listens in on the city’s secrets.'], ['Tatsuya Suou', 'The boy who seems to know Maya, and tells her to forget.'], ['Kei Nanjo · Eriko Kirishima', 'Old friends from the first game, who may join along the way.']],
    field: '**Talk first.** Contact with two or three party members together opens approaches none of them have alone.\n\n**Spread the right rumours.** In Sumaru, a well-placed word is worth a weapon.\n\n**Try fusion spells.** Cast in the right order, two spells become one.\n\n**Rank up.** Personas that are used grow; some change into stronger forms.\n\n' + FIELD_END,
    behind: 'Persona 2: Eternal Punishment came out in Japan on 29 June 2000, a year after Innocent Sin, and tells the other half of its story. The Japanese box held two discs: the game, and the Sumaru TV Special Preview Disc.\n\nKazuma Kaneko designed the cast and the Personas, as he had for both earlier games.\n\nAtlus released it in North America at the end of 2000, the only part of Persona 2 to reach English on the PlayStation. It was never released in Europe.',
    notes: 'This box follows the 2000 Japanese release with only its words put into English. The front, the back and both discs are as Atlus printed them; PERSONA 2 replaces the katakana, and 罰 (“punishment”) stays, as it does on every edition.\n\nThe English on the back is our translation of the Japanese. Names and spellings follow the official English release of 2000. Arcana and levels in this register come from the game’s data as collected for the megaten fusion tool; the myth lines are ours. Kazuma Kaneko’s plates are left empty until they are scanned from his own books. Controls are to be checked in the game.\n\nFan-made reproduction for display and personal use.',
    backLine: 'The truth lies behind memory.',
    legal: 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Persona 2: Eternal Punishment © 1996, 1999, 2000 Atlus. Persona 2: Eternal Punishment was never released in Europe: this is an imagined PAL edition.',
  },
};

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) for (const s of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VOLS)) build(VOLS[s]);
