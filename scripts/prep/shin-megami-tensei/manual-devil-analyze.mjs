// Writes the manual of games/shin-megami-tensei: “Devil Analyze” (Jake's pick, 6 December 2026; research/shin-megami-tensei.md,
// Manual concepts 1). 24 pages at 119 × 119 mm: the demon database inside the hero's Demon Summoning Program, in the
// Original box's verdigris green with the title's red.
// The one idea: the folio is the moon. It waxes page by page to full on the centre spread (the Jakyou Manor, where the
// book is busiest) and wanes towards new on the back page, as the moon in the game turns.
// Demon cards: race, level and alignment from the SMT I demon search tool (sources.md); Kazuma Kaneko's art fills the
// `kaneko:<id>` slots from art/manual/kaneko/<id>.png when Jake supplies scans; until then each card shows an empty plate.
// Run: node scripts/prep/shin-megami-tensei/manual-devil-analyze.mjs
import fs from 'fs';

const OUT = 'games/shin-megami-tensei/settings.json', A = 'art/';
const W = 119, GROUND = '#0d1c18', DEEP = '#07110e', PANEL = '#132a24', VERD = '#5f9c86', RED = '#e3161d', BONE = '#ece6d6', SOFT = '#9fb7ad', RULE = '#2a4a40';
const BODY = 'Barlow,"Libre Franklin",sans-serif', MONO = '"Share Tech Mono","Courier New",monospace', SERIF = '"Shippori Mincho B1","EB Garamond",serif';

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.45, f: BODY, c: BONE, lh: 1.42, wt: 400, bc: RED, ...o });
const mono = (x, y, w, text, o = {}) => T(x, y, w, text, { f: MONO, s: 2, c: SOFT, ls: .12, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c = VERD, lw = .3, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const ring = (cx, cy, r, o = {}) => ({ t: 'poly', pts: Array.from({ length: 72 }, (_, i) => [cx + r * Math.cos(i / 72 * 2 * Math.PI), cy + r * Math.sin(i / 72 * 2 * Math.PI)]), ...o });
const ground = () => [box(-4, -4, W + 8, W + 8, { fill: GROUND }), box(-4, 104, W + 8, 19, { fill: DEEP }), line(-4, 104, W + 4, 104, RULE, .3)];

// the moon: f = lit fraction (0 new, 1 full); waxing lights the right side, waning the left
const moon = (cx, cy, r, f, waxing) => { const N = 36, k = Math.cos(f * Math.PI), s = waxing ? 1 : -1, pts = [];
  for (let i = 0; i <= N; i++) { const t = -Math.PI / 2 + i / N * Math.PI; pts.push([cx + s * r * Math.cos(t), cy + r * Math.sin(t)]); }
  for (let i = N; i >= 0; i--) { const t = -Math.PI / 2 + i / N * Math.PI; pts.push([cx + s * k * r * Math.cos(t), cy + r * Math.sin(t)]); }
  return [ring(cx, cy, r, { fill: '#1d3a32', stroke: '#3d6a5c', lw: .2 }), ...(f > .02 ? [{ t: 'poly', pts, fill: BONE }] : [])]; };
const lit = n => Math.min(n, 25 - n) / 12;
const phase = n => { const e = Math.round(lit(n) * 8); return e === 0 ? 'NEW MOON' : e === 8 ? 'FULL MOON' : `${e}/8 MOON`; };
// folio: the moon and its phase on the outer corner, the page number beside it
const folio = n => { const odd = n % 2 === 1, mx = odd ? 106 : 13;
  return [...moon(mx, 111, 3.4, lit(n), n <= 12), mono(odd ? 70.5 : 18.5, 109.9, 30, phase(n), { a: odd ? 'right' : 'left', s: 1.6 }),
    mono(odd ? 70.5 : 18.5, 112.3, 30, String(n).padStart(2, '0'), { a: odd ? 'right' : 'left', c: RED, s: 1.9 })]; };
// header: the program line, the section, a rule and the title in the box's serif
const head = (n, sec, title) => { const ox = n % 2 === 1 ? 9 : 10;
  return [mono(ox, 6.6, 70, 'DEMON SUMMONING PROGRAM · DEVIL ANALYZE', { s: 1.75 }), mono(ox + 50, 6.6, 50, sec, { s: 1.75, a: 'right', c: RED }),
    line(ox, 9.8, ox + 100, 9.8, VERD, .4), T(ox, 11.6, 100, title, { f: SERIF, wt: 800, s: 7, c: BONE, lh: 1 })]; };
const page = (n, title, blocks, type = 'layout') => ({ id: `p${String(n).padStart(2, '0')}`, type, title, blocks: type === 'layout' ? [...ground(), ...blocks, ...folio(n)] : blocks });
const print = (src, x, y, w, h, cap, o = {}) => [img(src, x, y, w, h, { frame: ['#cfe0d8', .5], shadow: true, ...o }), ...(cap ? [mono(x, y + h + 1.2, w, cap.toUpperCase(), { s: 1.55, c: SOFT })] : [])];

// a demon card: Kaneko plate, name, race and level, the Law–Chaos bar, a line of myth
const card = (d, x, y, w, h) => { const pw = Math.min(h - 2, w * .42), bx = x + pw + 4, bw = w - pw - 6, ax = d.ali === 'L' ? bx : bx + bw;
  return [box(x, y, w, h, { fill: PANEL, stroke: RULE, lw: .25 }),
    box(x + 1, y + 1, pw, h - 2, { fill: DEEP, stroke: '#2f5246', lw: .2 }),
    mono(x + 1, y + h / 2 - 1.4, pw, 'KANEKO', { a: 'center', s: 1.5, c: '#3d6a5c' }), mono(x + 1, y + h / 2 + 1, pw, 'ART PLATE', { a: 'center', s: 1.5, c: '#3d6a5c' }),
    img(`kaneko:${d.id}`, x + 1, y + 1, pw, h - 2, { fit: 'contain' }),
    mono(bx, y + 2, bw, `${d.race.toUpperCase()}  ·  LV ${d.lv}`, { s: 1.75, c: RED }),
    T(bx, y + 4.8, bw, d.name, { f: SERIF, wt: 800, s: 4.6, c: BONE, lh: 1 }),
    T(bx, y + 10.8, bw, d.myth, { s: 2, lh: 1.36, c: '#d6dcd6', h: h - 19 }),
    line(bx, y + h - 5.2, bx + bw, y + h - 5.2, '#3d6a5c', .35), mono(bx, y + h - 4.2, 12, 'LAW', { s: 1.4, c: d.ali === 'L' ? BONE : SOFT }), mono(bx + bw - 12, y + h - 4.2, 12, 'CHAOS', { s: 1.4, a: 'right', c: d.ali === 'C' ? RED : SOFT }),
    ring(ax, y + h - 5.2, 1.1, { fill: d.ali === 'L' ? BONE : RED, stroke: DEEP, lw: .2 })]; };

// The SMT I demon search tool (sources.md): race, level, alignment. Myth lines: general mythology, written for this book.
const D = {
  odin: { name: 'Odin', race: 'Deity', lv: 58, ali: 'L', myth: 'All-father of the Norse gods, who gave an eye for wisdom and hanged himself on the World Tree to win the runes.' },
  loki: { name: 'Loki', race: 'Deity', lv: 40, ali: 'L', myth: 'The Norse trickster, a shape-changer who helps the gods and betrays them in turn, and will fight against them at the end of the world.' },
  lakshmi: { name: 'Lakshmi', race: 'Megami', lv: 64, ali: 'L', myth: 'Hindu goddess of fortune and beauty, born from the churning of the ocean of milk, consort of Vishnu.' },
  sarasvati: { name: 'Sarasvati', race: 'Megami', lv: 39, ali: 'L', myth: 'Hindu goddess of learning, music and the arts, who rides a swan and plays the veena.' },
  kushinada: { name: 'Kushinada', race: 'Megami', lv: 28, ali: 'L', myth: 'The princess of the Kojiki, saved from the eight-headed serpent Yamata no Orochi by Susano-o, who became her husband.' },
  shiva: { name: 'Shiva', race: 'Tenma', lv: 88, ali: 'C', myth: 'Hindu god of destruction and renewal, whose dance ends one world so the next can begin.' },
  yama: { name: 'Yama', race: 'Tenma', lv: 60, ali: 'C', myth: 'The first mortal to die, who became lord of the dead and judge of souls in Hindu and Buddhist lore.' },
  agni: { name: 'Agni', race: 'Tenma', lv: 47, ali: 'C', myth: 'The Vedic god of fire, messenger between gods and people, who carries every offering up in his flames.' },
  bishamonten: { name: 'Bishamonten', race: 'Kishin', lv: 75, ali: 'C', myth: 'Guardian of the north among the Four Heavenly Kings of Buddhism, an armoured warrior and one of Japan’s Seven Lucky Gods.' },
  mikazuchi: { name: 'Mikazuchi', race: 'Kishin', lv: 65, ali: 'C', myth: 'Take-Mikazuchi, the Japanese god of thunder and the sword, who subdued the land of Izumo.' },
  gabriel: { name: 'Gabriel', race: 'Seraph', lv: 96, ali: 'L', myth: 'The archangel of revelation, messenger of God in Jewish, Christian and Islamic scripture.' },
  raphael: { name: 'Raphael', race: 'Seraph', lv: 91, ali: 'L', myth: 'The archangel of healing, who guides the young Tobias in the Book of Tobit.' },
  uriel: { name: 'Uriel', race: 'Seraph', lv: 83, ali: 'L', myth: 'The archangel named the Fire of God, keeper of the gate of Eden in some traditions.' },
  power: { name: 'Power', race: 'Divine', lv: 40, ali: 'L', myth: 'One of the nine choirs of angels, the soldiers of heaven who hold back the forces of darkness.' },
  archangel: { name: 'Archangel', race: 'Divine', lv: 34, ali: 'L', myth: 'The eighth choir of angels, messengers sent to carry the most important tidings.' },
  angel: { name: 'Angel', race: 'Divine', lv: 14, ali: 'L', myth: 'The lowest choir, closest to humankind: guardians and messengers.' },
  ananta: { name: 'Ananta', race: 'Dragon', lv: 74, ali: 'C', myth: 'The endless serpent of Hindu myth, on whose coils Vishnu rests between the ages of the world.' },
  vritra: { name: 'Vritra', race: 'Dragon', lv: 56, ali: 'C', myth: 'The Vedic serpent of drought who held back the waters until Indra struck him down.' },
  garuda: { name: 'Garuda', race: 'Avian', lv: 72, ali: 'L', myth: 'King of birds and mount of Vishnu, sworn enemy of serpents.' },
  yatagarasu: { name: 'Yatagarasu', race: 'Avian', lv: 65, ali: 'L', myth: 'The three-legged crow sent from heaven to guide Emperor Jimmu through the mountains of Kumano.' },
  phoenix: { name: 'Phoenix', race: 'Avian', lv: 57, ali: 'L', myth: 'The bird that burns at the end of its long life and rises again from its own ashes.' },
};
Object.entries(D).forEach(([id, d]) => (d.id = id));
const RACES = ['Deity', 'Megami', 'Tenma', 'Kishin', 'Seraph', 'Divine', 'Dragon', 'Avian', 'Avatar', 'Holy', 'Element', 'Femme', 'Yoma', 'Night', 'Fairy', 'Fallen', 'Snake', 'Flight', 'Beast', 'Touki', 'Brute', 'Jirae', 'Therian', 'Messian', 'Gaean', 'Vile', 'Tyrant', 'Drake', 'Raptor', 'Wilder', 'Jaki', 'Ghost', 'Spirit', 'Undead', 'Foul'];

// a race page: a short race line and its cards
const racePage = (n, sec, title, intro, ids) => { const ox = n % 2 === 1 ? 9 : 10, k = ids.length, top = intro ? 28.5 : 22, h = (100.5 - top - (k - 1) * 2) / k;
  return page(n, title, [...head(n, sec, title), ...(intro ? [T(ox, 21.5, 100, intro, { s: 2.2, c: SOFT, lh: 1.38 })] : []),
    ...ids.flatMap((id, i) => card(D[id], ox, top + i * (h + 2), 100, h))]); };

const P = [];
// 0 cover: the Original front over the standard PAL manual band, as on every PAL manual (DECISIONS.md)
P.push({ id: 'p00', type: 'cover', title: 'Cover', palCover: true, blocks: [] });

// 1 before you play
P.push(page(1, 'Before you play', [
  ...head(1, '§ 0', 'Before you play'),
  mono(9, 21.5, 100, 'READ THIS BEFORE YOU RUN THE PROGRAM.', { c: RED, s: 1.9 }),
  T(9, 26.5, 101, '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.', { s: 2.85, lh: 1.45, h: 76 }),
]));

// 2 contents
const CONTENTS = [['Tokyo, 199X', 3], ['Controls', 4], ['Starting out', 5], ['The Demon Summoning Program', 6], ['Talking to demons', 7], ['The moon', 8], ['Law, Neutral, Chaos', 9], ['Reading a card', 10], ['Deity · Megami', 11], ['The Jakyou Manor', 12], ['Tenma · Kishin', 14], ['Seraph · Divine', 15], ['Dragon · Avian', 16], ['The races', 17], ['Field notes', 18], ['Behind the scenes', 19], ['Notes for this edition', 20], ['Your own entries', 21], ['Memo', 22]];
P.push(page(2, 'Contents', [
  ...head(2, '§ –', 'Contents'),
  ...CONTENTS.flatMap(([t, n], i) => [T(10, 21.6 + i * 4.3, 80, t, { s: 2.3, wt: 500 }), line(10, 25.1 + i * 4.3, 110, 25.1 + i * 4.3, RULE, .18), mono(90, 21.9 + i * 4.3, 20, String(n).padStart(2, '0'), { a: 'right', c: RED, s: 2 })]),
]));

// 3 the story
P.push(page(3, 'Tokyo, 199X', [
  ...head(3, '§ 1', 'Tokyo, 199X'),
  T(9, 22, 58, 'The end of the century. In Tokyo, a boy who lives alone with his mother dreams of a labyrinth in another dimension, a door that whispers, a young man nailed to a cross and a mysterious woman.\n\nHe wakes to news of a murder in the park. Then a message reaches him over his computer network, and the program it carries lets him talk to demons and call them to his side.\n\nDemons are already loose in the city. A charismatic leader plans a coup with a demon army behind him, and America answers with force. When the missiles fall, the boy will have to decide what kind of world rises from the ruins: the angels’ thousand-year kingdom of order, the demons’ endless freedom, or neither.', { s: 2.4, lh: 1.43, h: 80 }),
  ...print('ss1', 70, 23, 40, 30, 'The capital, before'),
  ...print('ss4', 70, 62, 40, 30, ''),
]));

// 4 controls (ASSUMED: to check in the game)
const CONTROLS = [['D-pad', 'Walk; turn left and right in the 3D city and dungeons'], ['Circle', 'Confirm, talk, examine'], ['Cross', 'Cancel, go back'], ['Triangle', 'Open the command menu'], ['Start', 'Show the map'], ['Select', 'Not used']];
P.push(page(4, 'Controls', [
  ...head(4, '§ 2', 'Controls'),
  mono(10, 21.5, 100, 'CONTROLLER · STANDARD LAYOUT', { c: RED, s: 1.9 }),
  { t: 'table', x: 10, y: 26, w: 100, cols: [.24, .76], rows: [['Button', 'Use'], ...CONTROLS], s: 2.4, rh: 6.4, head: true, hf: RED, hc: BONE, fills: [PANEL, GROUND], c: BONE, line: RULE, f: BODY },
  T(10, 74, 100, 'Battles are chosen from menus: fight, talk to a demon, summon or return your allies, use an item or try to run. Choose an action for each member of your party, then watch the round play out.', { s: 2.4, lh: 1.45 }),
]));

// 5 starting out
P.push(page(5, 'Starting out', [
  ...head(5, '§ 3', 'Starting out'),
  T(9, 22, 101, 'Insert the disc, close the disc cover and switch the console on. Press Start at the title screen and choose a new game, or continue from your memory card.\n\nThe four heroes of the story have no names of their own. Before the game begins you name your hero and his companions, then share out his abilities: strength, intelligence, magic, vitality, agility and luck. Choose with care. They shape how he fights, how he casts spells and how demons treat him.\n\nSaving needs a memory card with 1 to 4 free blocks.', { s: 2.65, lh: 1.44, h: 48 }),
  ...print('ss2', 9, 73, 46, 26, ''), ...print('ss3', 62.5, 73, 46, 26, ''),
]));

// 6 the program
P.push(page(6, 'The Demon Summoning Program', [
  ...head(6, '§ 4', 'The program'),
  mono(10, 21.5, 100, 'RECEIVED OVER THE NETWORK · SENDER: STEVEN', { c: RED, s: 1.9 }),
  T(10, 26.5, 100, 'The program arrives on the hero’s computer by email, and with it he can do what no one else can: speak with demons and keep them as allies.\n\nDemons who join you are stored in the program as data. Summon them to fight beside you, return them when you have no need of them, and bring them to the Jakyou Manor to fuse them into new and stronger demons. **Devil Analyze** keeps a record of every demon you meet, and it is what the rest of this book reproduces.', { s: 2.55, lh: 1.44, h: 52 }),
  ...['TALK', 'SUMMON', 'RETURN', 'ANALYZE', 'FUSE'].flatMap((t, i) => [box(10 + i * 20.4, 84, 18.4, 8, { fill: i === 3 ? RED : PANEL, stroke: i === 3 ? BONE : RULE, lw: .3, r: .6 }), mono(10 + i * 20.4, 86.6, 18.4, t, { a: 'center', c: BONE, s: 1.9 })]),
  mono(10, 95, 100, 'WHAT THE PROGRAM DOES', { s: 1.6 }),
]));

// 7 talking to demons
P.push(page(7, 'Talking to demons', [
  ...head(7, '§ 5', 'Talking to demons'),
  T(9, 22, 58, 'Not every demon has to be fought. Choose **Talk** in battle and the demon may answer. Some will ask for money, an item or a little of your life before they agree to join you; others want only to be left alone, and some are simply hungry.\n\nWhat a demon thinks of you depends on who you are. Demons of Law warm to heroes who walk the path of Law, demons of Chaos to those who lean towards Chaos. The moon changes their mood too (see the next page).\n\nIf a demon is already in your party, another of its kind will not join you.', { s: 2.4, lh: 1.43, h: 82 }),
  ...print('ss5', 70, 23, 40, 30, 'A demon answers'),
  ...print('ss6', 70, 62, 40, 30, ''),
]));

// 8 the moon
P.push(page(8, 'The moon', [
  ...head(8, '§ 6', 'The moon'),
  T(10, 22, 100, 'A small moon in the corner of the screen shows the phase, and it turns as you walk, from new to full and back. At the **full moon** demons are restless: talking to them is a gamble, and some will not listen at all. At the **new moon** they are calm.\n\nThis book keeps the same moon. Look at the foot of each page: it waxes to full on the centre spread, the Jakyou Manor, and wanes again towards the back cover.', { s: 2.6, lh: 1.44, h: 40 }),
  ...Array.from({ length: 9 }, (_, i) => moon(16 + i * 11, 74, 4.2, i / 8, true)).flat(),
  ...Array.from({ length: 9 }, (_, i) => mono(10 + i * 11, 80.5, 12, i === 0 ? 'NEW' : i === 8 ? 'FULL' : `${i}/8`, { a: 'center', s: 1.5 })),
  mono(10, 88, 100, 'THE MOON IN THIS BOOK: NEW ON PAGE 1, FULL ON PAGES 12 AND 13', { s: 1.55, c: SOFT }),
]));

// 9 alignment
P.push(page(9, 'Law, Neutral, Chaos', [
  ...head(9, '§ 7', 'Law, Neutral, Chaos'),
  T(9, 22, 101, 'Every demon belongs to Law or to Chaos, and so, in the end, will you. What you say, whom you help and which demons you keep move the hero along the line between them. Two friends walk beside you for a time, one who believes in order and one who believes in strength. Where you stand when the world ends decides which kind of world comes after.', { s: 2.55, lh: 1.44, h: 32 }),
  line(14, 66, 105, 66, '#3d6a5c', .5), ring(14, 66, 2.2, { fill: BONE }), ring(59.5, 66, 2.2, { fill: VERD }), ring(105, 66, 2.2, { fill: RED }),
  T(9, 71, 30, 'LAW', { f: SERIF, wt: 800, s: 4.4, c: BONE, lh: 1 }), T(44.5, 71, 30, 'NEUTRAL', { f: SERIF, wt: 800, s: 4.4, c: VERD, lh: 1, a: 'center' }), T(80, 71, 30, 'CHAOS', { f: SERIF, wt: 800, s: 4.4, c: RED, lh: 1, a: 'right' }),
  T(9, 77.5, 32, 'A thousand years of order, under heaven.', { s: 2.1, lh: 1.36, c: SOFT }), T(44.5, 77.5, 30, 'Neither: a world for people, if you can defend it.', { s: 2.1, lh: 1.36, c: SOFT, a: 'center' }), T(80, 77.5, 30, 'Freedom without end, where the strong rule.', { s: 2.1, lh: 1.36, c: SOFT, a: 'right' }),
]));

// 10 reading a card
P.push(page(10, 'Reading a card', [
  ...head(10, '§ 8', 'Reading a card'),
  T(10, 21.5, 100, 'Each entry in Devil Analyze is one demon. The rest of this book shows a few from eight of the races: the full database is yours to fill.', { s: 2.3, c: SOFT, lh: 1.38 }),
  ...card(D.angel, 10, 33, 100, 34),
  mono(10, 72, 100, 'KEY', { c: RED, s: 1.8 }),
  T(10, 76, 100, '**Plate** Kazuma Kaneko’s drawing of the demon.\n**Race** the family it belongs to. Fusion follows race.\n**LV** the level at which it appears.\n**Alignment bar** where it stands, from Law to Chaos. Demons of your own leaning are easier to talk to.', { s: 2.3, lh: 1.5, h: 26 }),
]));

// 11 Deity, Megami
P.push(racePage(11, '§ 9.1', 'Deity · Megami', 'Gods of the old pantheons, and the goddesses for whom the series is named.', ['odin', 'lakshmi', 'sarasvati']));

// 12–13 centre spread: the Jakyou Manor, a fusion seal drawn across the gutter
const seal = (cx, cy) => [ring(cx, cy, 44, { stroke: VERD, lw: .5 }), ring(cx, cy, 40, { stroke: '#3d6a5c', lw: .25 }),
  ...[0, 1].map(j => ({ t: 'poly', pts: [0, 1, 2].map(i => { const a = -Math.PI / 2 + j * Math.PI / 3 * 3 + i * 2 * Math.PI / 3; return [cx + 40 * Math.cos(a), cy + 40 * Math.sin(a)]; }), stroke: VERD, lw: .35 })),
  ring(cx, cy, 15, { fill: DEEP, stroke: RED, lw: .5 })];
const PAIRS = [['Deity', 'Megami'], ['Seraph', 'Divine'], ['Tenma', 'Kishin'], ['Dragon', 'Avian']];
P.push(page(12, 'The Jakyou Manor', [
  ...head(12, '§ 10 · CENTRE', 'The Jakyou Manor'),
  ...seal(119, 63),
  T(10, 21.5, 62, 'In a back street of the city stands a house where demons are made. Bring two of your allies to its master and he will fuse them into one new demon. Which demon you get depends on the races you put in, and its level on theirs; a third demon makes the rarest results possible.\n\nAt the full moon the manor is at its most dangerous: a fusion can go wrong, and the demon that comes out may not be the one you expected.', { s: 2.3, lh: 1.42, h: 52 }),
  mono(10, 77, 60, 'TWO IN, ONE OUT', { c: RED, s: 1.9 }),
  ...PAIRS.flatMap(([a, b], i) => [box(10, 81 + i * 5.4, 20, 4.4, { fill: PANEL, stroke: RULE, lw: .2, r: .5 }), mono(10, 82 + i * 5.4, 20, a.toUpperCase(), { a: 'center', s: 1.7, c: BONE }),
    mono(30, 82 + i * 5.4, 4, '+', { a: 'center', c: RED }), box(34, 81 + i * 5.4, 20, 4.4, { fill: PANEL, stroke: RULE, lw: .2, r: .5 }), mono(34, 82 + i * 5.4, 20, b.toUpperCase(), { a: 'center', s: 1.7, c: BONE }),
    mono(54, 82 + i * 5.4, 4, '=', { a: 'center', c: RED }), box(58, 81 + i * 5.4, 12, 4.4, { fill: DEEP, stroke: RED, lw: .25, r: .5 }), mono(58, 82 + i * 5.4, 12, '?', { a: 'center', s: 1.9, c: RED })]),
]));
P.push(page(13, 'The Jakyou Manor, continued', [
  ...head(13, '§ 10 · CENTRE', ''),
  ...seal(0, 63),
  mono(52, 21.5, 58, 'AT THE FULL MOON', { c: RED, s: 1.9, a: 'right' }),
  T(52, 26, 58, 'The demons in your program are data, and the manor reads them like any other. Feed it two races and it writes a third. This page is left for the results you discover: write each fusion you make into the circles below.', { s: 2.3, lh: 1.42, h: 30, a: 'right' }),
  ...Array.from({ length: 6 }, (_, i) => { const x = 50 + (i % 3) * 20.5, y = 66 + Math.floor(i / 3) * 18; return [ring(x + 8, y + 6, 6.5, { stroke: VERD, lw: .3 }), line(x, y + 15, x + 16, y + 15, '#3d6a5c', .2)]; }).flat(),
  mono(48, 100, 62, 'YOUR FUSIONS', { s: 1.5, a: 'right' }),
]));

// 14–16 race pages
P.push(racePage(14, '§ 9.2', 'Tenma · Kishin', 'Gods of destruction and the warrior guardians of the Buddhist heavens.', ['shiva', 'yama', 'bishamonten']));
P.push(racePage(15, '§ 9.3', 'Seraph · Divine', 'The armies of heaven, from the highest archangels to the angels nearest to us.', ['gabriel', 'uriel', 'power']));
P.push(racePage(16, '§ 9.4', 'Dragon · Avian', 'Great serpents of the deep, and the birds that hunt them.', ['ananta', 'garuda', 'yatagarasu']));

// 17 the races
P.push(page(17, 'The races', [
  ...head(17, '§ 9.5', 'The races'),
  T(9, 21.5, 101, 'Devil Analyze sorts every demon into one of these races. Eight are shown in this book; the rest are waiting in the streets and tunnels of Tokyo.', { s: 2.3, c: SOFT, lh: 1.38 }),
  ...RACES.flatMap((r, i) => { const col = i % 5, row = Math.floor(i / 5), x = 9 + col * 20.4, y = 32 + row * 9.6, shown = i < 8;
    return [box(x, y, 18.6, 7.6, { fill: shown ? PANEL : DEEP, stroke: shown ? VERD : RULE, lw: .25, r: .5 }), mono(x, y + 1.3, 18.6, String(i + 1).padStart(2, '0'), { a: 'center', s: 1.3, c: shown ? RED : '#3d6a5c' }), mono(x, y + 3.6, 18.6, r.toUpperCase(), { a: 'center', s: 1.75, c: shown ? BONE : SOFT })]; }),
]));

// 18 field notes (ASSUMED until checked in the game)
P.push(page(18, 'Field notes', [
  ...head(18, '§ 11', 'Field notes'),
  T(10, 22, 58, '**Talk first.** A demon that joins you is worth more than the money it would drop.\n\n**Mind your leaning.** Demons of the other side are harder to persuade, and some will not join you at all.\n\n**Watch the moon.** Save your most important conversations, and your fusions, for the quieter phases.\n\n**Fuse often.** Old allies make new ones. A demon left behind in the program does nothing for you.\n\n**Save at every chance.** Tokyo is not kind to the careless.', { s: 2.45, lh: 1.44, h: 80 }),
  ...print('ss7', 71, 23, 39, 29, ''), ...print('ss8', 71, 60, 39, 29, ''),
]));

// 19 behind the scenes
P.push(page(19, 'Behind the scenes', [
  ...head(19, '§ 12', 'Behind the scenes'),
  T(9, 22, 61, 'Shin Megami Tensei first came out on the Super Famicom on 30 October 1992 and set the pattern for everything that followed: demons you talk to as well as fight, fusion, the moon, and an ending decided by Law and Chaos. It was later released on the PC Engine and the Mega-CD.\n\nIn 2001 Atlus remade it for PlayStation, with new 32-bit graphics, as the road to Shin Megami Tensei III: Nocturne. It came out in Japan on 31 May 2001. Kazuma Kaneko, the series’ demon artist, renewed the designs for it.\n\nNo version was ever released in English. Fans finished their own translation of this PlayStation version in 2022, and this edition imagines the PAL release it never had.', { s: 2.35, lh: 1.42, h: 82 }),
  ...print('jpfront', 74, 23, 36, 37, 'The 2001 Japanese cover', { fit: 'contain' }),
  ...print('jpdisc', 76, 67, 32, 32, 'The Japanese disc', { fit: 'cover', frame: null, shadow: false, r: 16 }),
]));

// 20 notes for this edition
P.push(page(20, 'Notes for this edition', [
  ...head(20, '§ 13', 'Notes for this edition'),
  T(10, 22, 100, 'This box follows the 2001 Japanese release with only its words put into English: the front, the back and the disc are as Atlus printed them, and the English title is set to match the brushed kanji, which stays beneath it.\n\nThe English on the back is our translation of the Japanese. Races, levels and alignments in this book come from the SMT I demon database; the myth lines are ours. Kazuma Kaneko’s plates are left empty until they are scanned from his own books.\n\nThe English names follow the 2022 fan translation of this PlayStation version, by Fothsid (programming), Tom (translation) and FlashPV (art).\n\nFan-made reproduction for display and personal use.', { s: 2.4, lh: 1.44, h: 80 }),
]));

// 21 your own entries: blank cards
const blank = (x, y, w, h) => [box(x, y, w, h, { fill: PANEL, stroke: RULE, lw: .25 }), box(x + 1, y + 1, h - 2, h - 2, { fill: DEEP, stroke: '#2f5246', lw: .2 }),
  mono(x + h + 2, y + 2, 40, 'RACE  ·  LV', { s: 1.6, c: RED }), line(x + h + 2, y + 9, x + w - 3, y + 9, '#3d6a5c', .2), line(x + h + 2, y + 14, x + w - 3, y + 14, '#3d6a5c', .2),
  line(x + h + 2, y + h - 4.5, x + w - 3, y + h - 4.5, '#3d6a5c', .35), mono(x + h + 2, y + h - 3.6, 12, 'LAW', { s: 1.4 }), mono(x + w - 15, y + h - 3.6, 12, 'CHAOS', { s: 1.4, a: 'right' })];
P.push(page(21, 'Your own entries', [
  ...head(21, '§ 14', 'Your own entries'),
  T(9, 21.5, 101, 'Write in the demons you meet that this book leaves out.', { s: 2.3, c: SOFT }),
  ...[0, 1, 2, 3].flatMap(i => blank(9, 27 + i * 19.3, 101, 17.6)),
]));

// 22 memo
P.push(page(22, 'Memo', [
  ...head(22, '§ –', 'Memo'),
  ...Array.from({ length: 15 }, (_, i) => line(10, 27 + i * 5.2, 110, 27 + i * 5.2, RULE, .2)),
]));

// 23 back cover: the moon, nearly new again
P.push(page(23, 'Back cover', [
  box(-4, -4, W + 8, W + 8, { fill: DEEP }),
  ...moon(59.5, 44, 17, lit(23), false),
  T(10, 68, 99, 'The moon wanes. The demons are quiet, for now.', { f: SERIF, wt: 800, s: 4, c: BONE, a: 'center', lh: 1.2 }),
  T(10, 96, 99, 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Shin Megami Tensei © 1992, 2001 Atlus. Shin Megami Tensei was released only in Japan: this is an imagined PAL edition.', { s: 1.7, c: SOFT, lh: 1.4 }),
  mono(10, 110, 99, 'SLPS 03170', { s: 1.9, c: BONE }),
], 'back'));

const pageImages = {
  jpfront: A + 'launchbox/box-front-japan.jpg', jpdisc: A + 'psxdc/hires-D-ALL.jpg',
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => [`ss${i}`, `${A}psxdc/ss${i}.jpg`])),
  ...Object.fromEntries(Object.keys(D).map(id => [`kaneko:${id}`, `${A}manual/kaneko/${id}.png`])),
};
const doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
doc.manual = { title: 'Shin Megami Tensei', serial: 'SLPS 03170', theme: 'localised', pw: '119', ph: '119', trim: true, accent: RED, accent2: GROUND, pages: P };
doc.images = { ...doc.images, manual: { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg', pages: pageImages } };
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
console.log(`${OUT}: ${P.length} pages`);
