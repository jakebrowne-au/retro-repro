// Writes the manual of games/linda-cube-again-original: the “Ranger Corps field manual” (Jake's pick, 6 December 2026;
// research/linda-cube-again.md, Manual concepts 1). 20 pages at 119 × 119 mm: the handbook issued to a new Ranger, in
// the deep red of the edition's front, back and disc. The one idea: the eight-year timeline from the back runs along the
// foot of every page, so turning pages moves from Year 1 towards IMPACT on the back cover.
// Art: Jake's scan of the official Hunters' Manual guide (art/guide/pages/pNN.jpg, rendered at 2400 px a spread);
// crops are in those pixels. Copy: from ../linda-cube-again's manual (sourced in its sources.md) and the guide's own
// captions (sources.md of this edition). Run: node scripts/prep/linda-cube-again/manual-ranger.mjs
import fs from 'fs';

const OUT = 'games/linda-cube-again-original/settings.json', G = '../linda-cube-again/art/guide/pages/';
const W = 119, RED = '#d22b23', DEEP = '#a81d18', PAPER = '#f3eee4', INK = '#1e1a19', SOFT = '#6d6460';
const BODY = '"Libre Franklin",Barlow,sans-serif', MONO = '"Share Tech Mono","Courier New",monospace', COND = '"Barlow Condensed","Roboto Condensed",sans-serif', HAND = 'hand';

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.45, f: BODY, c: INK, lh: 1.42, wt: 400, ...o });
const mono = (x, y, w, text, o = {}) => T(x, y, w, text, { f: MONO, s: 2.1, c: SOFT, ls: .12, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c = RED, lw = .3, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c, lw, ...o });
const img = (src, crop, x, y, w, h, o = {}) => ({ t: 'img', src, crop, x, y, w, h, fit: 'cover', ...o });
const stamp = (x, y, text, o = {}) => { const s = o.s || 3.2, w = o.w || text.length * s * .58 + 4; return [
  box(x, y, w, s + 2.6, { stroke: o.c || RED, lw: .45, r: .6, alpha: .85, rot: o.rot ?? -6 }),
  T(x, y + 1.15, w, text, { f: COND, wt: 700, s, c: o.c || RED, a: 'center', ls: .35, rot: o.rot ?? -6, lh: 1 })]; };
const paper = () => box(-4, -4, W + 8, W + 8, { fill: PAPER });
const folioYear = n => Math.min(8, 1 + Math.floor((n - 1) * 8 / 18));
// header: the Corps line, the section mark, a red rule and the page title
const head = (n, sec, title) => {
  const odd = n % 2 === 1, ox = odd ? 9 : 10;
  return [
    mono(ox, 7, 70, 'RANGER CORPS · FIELD MANUAL', { s: 1.9 }),
    mono(odd ? 70 : 79, 7, 30, sec, { s: 1.9, a: 'right', c: RED }),
    line(ox, 10.2, ox + 100, 10.2, RED, .5),
    T(ox, 12.4, 100, title.toUpperCase(), { f: COND, wt: 700, s: 7.2, c: INK, ls: .2, lh: 1 }),
  ];
};
// folio: eight years along the foot, the marker moving with the page; IMPACT at the right-hand end
const folio = n => {
  const x0 = 10, x1 = 109, y = 111.5, f = (n - 1) / 17, mx = x0 + (x1 - x0) * f, yr = folioYear(n), out = [line(x0, y, x1, y, '#b9aea6', .25)];
  for (let i = 0; i <= 8; i++) { const tx = x0 + (x1 - x0) * i / 8; out.push(line(tx, y - .8, tx, y + .8, '#b9aea6', .25)); }
  if (f < .8) out.push(mono(x1 - 12, y + 1.6, 12, 'IMPACT', { s: 1.55, a: 'right', c: '#b9aea6' }));
  out.push({ t: 'poly', pts: [[mx - 1.2, y - 2.4], [mx + 1.2, y - 2.4], [mx, y - .5]], fill: RED });
  out.push(mono(Math.min(mx - 15, x1 - 30), y + 1.6, 30, `YEAR ${yr} · ${n}`, { s: 1.75, a: mx - 15 > x1 - 30 ? 'right' : 'center', c: RED }));
  return out;
};
const page = (n, title, blocks, type = 'layout') => ({ id: `p${String(n).padStart(2, '0')}`, type, title, blocks: type === 'layout' ? [paper(), ...blocks, ...folio(n)] : blocks });

// specimen cards: crops of the Beast Guide's render boxes (black, with the guide's own ♂/♀ pointers)
const B33 = { L: 715, R: 1855, w: 375, rows: [165, 685, 1200], h: 380 }, B38 = { L: 725, R: 1840, w: 372, rows: [162, 682, 1203], h: 380 };
const beast = (pg, P, col, row) => [`g${pg}`, [P[col], P.rows[row], P.w, P.h]];
const SPEC = [
  [beast(33, B33, 'L', 0), 19, 'Wolf'], [beast(33, B33, 'R', 0), 95, 'Duck'], [beast(33, B33, 'L', 1), 96, 'Peacock'],
  [beast(33, B33, 'R', 1), 113, 'Turban shell'], [beast(33, B33, 'L', 2), 3, 'Lion'], [beast(33, B33, 'R', 2), 79, 'Rabbit'],
  [beast(38, B38, 'L', 0), 6, 'Sheep'], [beast(38, B38, 'R', 0), 56, 'Frog'], [beast(38, B38, 'L', 1), 30, 'Bat'],
  [beast(38, B38, 'R', 1), 118, 'Water strider'], [beast(38, B38, 'L', 2), 42, 'Jellyfish'], [beast(38, B38, 'R', 2), 66, 'Bear'],
];
const card = ([[src, crop], no, name], x, y, w) => { const h = w * 1.02; return [
  box(x - .8, y - .8, w + 1.6, h + 6.4, { fill: '#fbf8f2', stroke: '#cdbfb2', lw: .2 }),
  img(src, crop, x, y, w, h, { fit: 'cover' }),
  mono(x, y + h + 1.3, 12, `No. ${no}`, { s: 1.75, c: RED }),
  T(x + 9, y + h + 1.1, w - 9, name.toUpperCase(), { f: COND, wt: 700, s: 2.3, a: 'right', ls: .2 }),
]; };

const P = [];
// 0 cover: deep red card, one faint handprint, the logo, the issue stamp
P.push(page(0, 'Cover', [
  box(-4, -4, W + 8, W + 8, { fill: RED }),
  { t: 'img', src: 'rc:hand', x: 34, y: 6, w: 92, h: 76, fit: 'contain', alpha: .2, rot: -10 },
  mono(10, 10, 99, 'NEO KENYA FEDERATION · RANGER CORPS', { s: 2.1, c: '#fff', a: 'left' }),
  line(10, 13.6, 109, 13.6, 'rgba(255,255,255,.7)', .35),
  T(10, 18, 99, 'FIELD MANUAL', { f: COND, wt: 700, s: 9, c: '#fff', ls: .6, lh: 1 }),
  T(10, 28.5, 99, 'Hunting, capture and registration of species for the ark', { f: BODY, s: 2.6, c: '#fff', wt: 500 }),
  { t: 'img', src: 'rc:logo', x: 14, y: 50, w: 91, h: 29, fit: 'contain' },
  box(10, 92, 62, 15, { stroke: '#fff', lw: .35 }),
  mono(12.5, 94, 58, 'ISSUED TO  KEN CHALLENGER\nPOSTING    HARDIA BRANCH\nISSUED     SPRING, AMD 1991', { s: 2, c: '#fff', lh: 1.5 }),
  ...stamp(79, 95, 'LINDA³ AGAIN', { c: '#fff', s: 3, rot: -8, w: 28 }),
], 'cover'));

// 1 standing orders: health and disc care
P.push(page(1, 'Standing orders', [
  ...head(1, '§ 0', 'Standing orders'),
  mono(9, 22, 100, 'READ BEFORE ENTERING THE FIELD. FAILURE TO COMPLY IS A DISCIPLINARY MATTER.', { c: RED, s: 1.9 }),
  T(9, 28, 101, '**Order 1 · Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Order 2 · Stop at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Order 3 · Rest.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**Order 4 · Equipment.** Hold the disc by its edges, keep it clean and out of direct sunlight, and put it back in its case after use. Do not connect the console to a projection television: the picture can burn into the screen.', { s: 2.45, lh: 1.5 }),
  ...stamp(78, 93, 'APPROVED · HQ', { rot: -9 }),
]));

// 2 contents
const CONTENTS = [['Briefing', 3], ['Personnel', 4], ['Reporting for duty', 5], ['Equipment issue', 6], ['Field procedure I · the hunt', 7], ['Field procedure II · dogs and camp', 8], ['Specimen plate', 9], ['Registration procedure', 11], ['Case file A · Merry Xmas', 12], ['Case file B · Happy Child', 13], ['Case file C · Astro Ark', 14], ['Case file D · classified', 15], ['Time and the seasons', 16], ['Field notes', 17], ['Staff and notes', 18]];
P.push(page(2, 'Contents', [
  ...head(2, '§ –', 'Contents'),
  ...CONTENTS.flatMap(([t, n], i) => [T(10, 24 + i * 5.5, 80, t, { s: 2.6, wt: 500 }), line(10, 28.3 + i * 5.5, 109, 28.3 + i * 5.5, '#d8cec4', .18), mono(90, 24.3 + i * 5.5, 19, String(n).padStart(2, '0'), { a: 'right', c: RED, s: 2.2 })]),
]));

// 3 briefing: the prologue, Ken and Linda running (guide p. 4–5)
P.push(page(3, 'Briefing', [
  ...head(3, '§ 1', 'Briefing'),
  img('g08', [1460, 300, 440, 700], 63, 22, 46, 73, { frame: ['#fff', 1.2], shadow: true, rot: 2.5 }),
  mono(9, 22, 50, 'SUBJECT  THE GRIM REAPER\nCLASS    EXTINCTION EVENT\nIMPACT   SUMMER, AMD 1999', { s: 1.95, lh: 1.5, c: RED }),
  T(9, 36, 50, 'In AMD 1900 the Federation settled the planet Neo Kenya. Now the colony’s days are numbered: in the summer of AMD 1999 a meteor two hundred kilometres across – the Grim Reaper – will strike, and nothing on the planet will survive.\n\nThen a message arrives from a being called Anabis, who claims to be a god. It has sent an ark. Bring aboard one male and one female of every animal species, it says, and they will be saved.\n\nKen Challenger, fifteen years old and a member of the Ranger Corps, and his childhood friend Linda are chosen as the ark’s crew. They have eight years.', { s: 2.35, lh: 1.46, h: 66 }),
]));

// 4 personnel
P.push(page(4, 'Personnel', [
  ...head(4, '§ 2', 'Personnel'),
  img('g15', [1290, 110, 175, 690], 10, 23, 19, 60, { fit: 'contain', ax: .5 }),
  T(32, 23, 77, '**Ken Challenger** · Ranger, Hardia Branch. Fifteen when the story begins, and known to everyone as the king of turning up late.\n\n**Linda** · Ken’s childhood friend, fourteen, and half Beastian through her mother. Her surname – and a great deal more – changes from one scenario to the next.\n\n**Anabis** · The being who claims to be a god, and who sent the ark to Neo Kenya.\n\n**Ben MacDonald** · Captain of the Ranger Corps, and Ken’s commanding officer.\n\n**Hum** · Linda’s father, who married the Beastian Ann. **Miem** · Ken’s mother.', { s: 2.3, lh: 1.42 }),
  img('g08', [1320, 1200, 920, 245], 10, 86, 99, 22, { fit: 'contain' }),
  ...stamp(88, 74, 'ON FILE', { rot: 7, s: 2.6 }),
]));

// 5 reporting for duty: getting started and the menu
P.push(page(5, 'Reporting for duty', [
  ...head(5, '§ 3', 'Reporting for duty'),
  T(9, 23, 101, 'Insert the disc label side up, close the disc cover and switch the console on. Press any button at the title screen.\n\nStart a new game and choose one of the three scenarios. Each covers the same eight years on Neo Kenya, told very differently. Linda Cube Again also lets you choose a difficulty, something the PC Engine original never offered. Saving needs a memory card with 2 free blocks.', { s: 2.4, lh: 1.46 }),
  box(9, 60, 101, 46, { fill: '#e9e2d6' }),
  mono(12, 62.5, 95, 'THE MENU · SEVEN PAGES', { c: RED, s: 1.9 }),
  T(12, 67, 95, 'Bag, Gear, Tech, Dogs, TCU, Info and NaviS. Press L or R to change page. Ken and Linda are shown side by side, with the year, the season and your funds along the top.', { s: 2.35, lh: 1.45 }),
  ...['BAG', 'GEAR', 'TECH', 'DOGS', 'TCU', 'INFO', 'NAVIS'].map((t, i) => ({ t: 'pill', x: 12 + i * 13.6, y: 84, w: 12.4, h: 5, text: t, fill: i === 0 ? RED : '#fff', c: i === 0 ? '#fff' : INK, s: 2, wt: 700, stroke: '#cdbfb2' })),
  mono(12, 93, 95, 'MEMORY CARD · 2 BLOCKS   ·   1 PLAYER', { s: 1.9 }),
]));

// 6 equipment issue: the controls as a requisition form
const CONTROLS = [['D-pad', 'Move, and move the cursor'], ['Circle', 'Talk, check and confirm'], ['Cross', 'Dash, and cancel'], ['Square', 'NaviS, the navigation system'], ['R1', 'The animal guide'], ['R2', 'Tools'], ['L1', 'Trans Cargo'], ['L2', 'Equipment'], ['Select', 'Pause and settings'], ['Start', 'Make camp']];
P.push(page(6, 'Equipment issue', [
  ...head(6, '§ 4', 'Equipment issue'),
  mono(10, 22, 100, 'FORM RC-4 · CONTROLLER, STANDARD ISSUE', { c: RED, s: 1.9 }),
  { t: 'table', x: 10, y: 26, w: 99, cols: [.26, .74], rows: [['Button', 'Use in the field'], ...CONTROLS], s: 2.3, rh: 5.2, head: true, hf: INK, hc: '#fff', fills: ['#fbf8f2', '#efe8dc'], c: INK, line: '#d8cec4', f: BODY },
  T(10, 85, 99, '**In battle**, the D-pad moves the cursor and turns the party, Circle confirms and Cross cancels or checks the lie of the land. L1 or L2 turns the party left, R1 or R2 turns it right. Dashing outside towns costs HP.', { s: 2.3, lh: 1.42 }),
  ...stamp(85, 22.5, 'ISSUED', { rot: -4, s: 2.6 }),
]));

// 7 field procedure I: the hunt, with the four blocks
P.push(page(7, 'Field procedure I', [
  ...head(7, '§ 5 · FIELD PROCEDURE I', 'The hunt'),
  T(9, 23, 58, 'Touch a wild animal in the field and a battle begins. Your party is Ken, Linda and up to two hunting dogs, and beasts can stand in any of the four blocks around you.\n\n**You are not here to kill.** Wear an animal down until it stops resisting and it goes into the Trans Cargo. Hit it too hard and it bursts: no capture, and no experience either.\n\nIf Ken falls, one male and one female are lost from the cargo, and you wake up back at Ranger HQ in Hardia.', { s: 2.35, lh: 1.46 }),
  // the four blocks around the party
  ...[['FRONT', 84, 24], ['LEFT', 70, 45], ['RIGHT', 98, 45], ['BACK', 84, 66]].flatMap(([t, x, y]) => [box(x - 9, y, 18, 15, { stroke: RED, lw: .35, dash: [1, .8] }), mono(x - 9, y + 6, 18, t, { a: 'center', c: RED, s: 1.9 })]),
  box(76, 46, 16, 13, { fill: INK }), mono(76, 48.5, 16, 'KEN · LINDA\nDOG · DOG', { a: 'center', c: '#fff', s: 1.7, lh: 1.5 }),
  T(70, 84, 40, 'Beasts take the four blocks around the party. Turn to face them with L1 or L2 and R1 or R2.', { s: 2, c: SOFT, lh: 1.4 }),
  ...stamp(12, 92, 'CAPTURE, DO NOT KILL', { rot: -3, s: 3 }),
]));

// 8 field procedure II: dogs and camp
P.push(page(8, 'Field procedure II', [
  ...head(8, '§ 6 · FIELD PROCEDURE II', 'Dogs and camp'),
  T(10, 23, 47, '**Hunting dogs.** A girl in Hardia gives you your first hunting dog. Buy more, or wear a wild dog down in battle and tame it. You can keep up to ten. Two dogs fight alongside Ken and Linda; dogs act on their own, and a frightened dog may run away. A dog that is knocked out is brought round by a vet, for a fee.\n\n**Traps.** A trap catches an animal without a fight.', { s: 2.25, lh: 1.44 }),
  T(62, 23, 47, '**Camp.** Press Start in the field to make camp. Wild animals may attack in the night: set a guard, but only those who sleep get their strength back.\n\n**Meat and gear.** Captured animals can be turned into meat or equipment at the shops, or at camp once you are skilled enough. Meat can be eaten to recover.\n\n**Money.** Animals can be sold. Auctions and proxy hunters are other ways to fill the cargo.\n\n**Bird Line.** Charter flights carry you across Neo Kenya, a service new to Linda Cube Again.', { s: 2.25, lh: 1.44 }),
  line(59.5, 24, 59.5, 104, '#d8cec4', .25),
]));

// 9–10 the centre spread: specimen plate, twelve species from the Beast Guide
const plate = (n, from) => [
  ...head(n, n === 9 ? '§ 7' : '§ 7 · CONT.', n === 9 ? 'Specimen plate' : 'Two of every kind'),
  ...(n === 9 ? [mono(9, 21.5, 100, 'ONE MALE AND ONE FEMALE OF EVERY SPECIES. ♂ STRENGTHENS KEN · ♀ STRENGTHENS LINDA.', { c: RED, s: 1.75 })] : [mono(10, 21.5, 99, '120 SPECIES ON NEO KENYA · TWELVE SHOWN · NUMBERS FROM THE CORPS REGISTER', { c: RED, s: 1.75, a: 'right' })]),
  ...SPEC.slice(from, from + 6).flatMap((s, i) => card(s, (n === 9 ? 10 : 10) + (i % 3) * 33.5, 27 + Math.floor(i / 3) * 40, 29.5)),
];
P.push(page(9, 'Specimen plate', plate(9, 0)));
P.push(page(10, 'Specimen plate', plate(10, 6)));

// 11 registration procedure: the ark and the quotas
P.push(page(11, 'Registration procedure', [
  ...head(11, '§ 8', 'Registration procedure'),
  T(9, 23, 101, 'Every species needs one male and one female registered aboard the ark. Once a pair is registered the species is protected, and you can catch as many more as you like.\n\nRegistering is also how Ken and Linda grow stronger: a male strengthens Ken and a female strengthens Linda, and some animals teach new skills or awaken a beast form.\n\nEach scenario sets a quota of species. Meet it, see the story through, and the ark can launch, which ends the game.', { s: 2.4, lh: 1.46 }),
  mono(9, 68, 100, 'QUOTA · SPECIES TO REGISTER', { c: RED, s: 1.9 }),
  ...[['A · MERRY XMAS', 30], ['B · HAPPY CHILD', 50], ['C · ASTRO ARK', 100]].flatMap(([t, q], i) => [
    T(9, 73 + i * 9, 34, t, { f: COND, wt: 700, s: 3, ls: .2 }), box(44, 73.5 + i * 9, 65, 3.6, { fill: '#e2d9cc' }), box(44, 73.5 + i * 9, 65 * q / 120, 3.6, { fill: RED }),
    mono(44 + 65 * q / 120 + 1.2, 73.8 + i * 9, 16, `${q} / 120`, { s: 1.9, c: INK })]),
]));

// 12–15 the case files
const caseFile = (n, letter, name, opening, figure, text, extra = []) => page(n, `Case file ${letter}`, [
  ...head(n, `§ 9.${'ABCD'.indexOf(letter) + 1}`, `Case file ${letter} · ${name}`),
  box(9, 22, 101, 3.8, { fill: INK }), mono(11, 22.6, 97, `SCENARIO ${letter}  ·  ${name.toUpperCase()}  ·  HARDIA BRANCH`, { s: 1.8, c: '#fff' }),
  img(opening[0], opening[1], 9, 28.5, figure ? 66 : 101, 42, { frame: ['#fff', 1], shadow: true }),
  ...(figure ? [img(figure[0], figure[1], 78, 27, 31, 46, { fit: 'contain' })] : []),
  T(9, 76, 101, text, { s: 2.35, lh: 1.46, h: 30 }),
  ...extra,
]);
P.push(caseFile(12, 'A', 'Merry Xmas', ['g15', [155, 250, 700, 450]], ['g15', [1290, 110, 175, 690]], 'The story of Nek, Ken’s twin brother, and of a disappearance in Minago that leaves Linda without her memory.\n\n**Register 30 species.** The south is closed to you.', [...stamp(84, 92, 'OPEN', { rot: -7 })]));
P.push(caseFile(13, 'B', 'Happy Child', ['g21', [160, 255, 710, 420]], ['g21', [1390, 140, 300, 520]], 'Linda’s parents are murdered, and a killer known as the Puppeteer is at large. Dr Emori and his daughter Sachiko are caught up in it all.\n\n**Register 50 species.** The west is closed to you.', [...stamp(84, 92, 'OPEN', { rot: 5 })]));
P.push(caseFile(14, 'C', 'Astro Ark', ['g27', [220, 260, 600, 405]], ['g27', [1262, 180, 228, 620]], 'The hunt and nothing but the hunt: all 120 species, every area open, seven years instead of eight, and a good many jokes at the expense of A and B.\n\n**Register 100 species.**', [...stamp(84, 92, 'OPEN', { rot: -4 })]));
P.push(page(15, 'Case file D', [
  ...head(15, '§ 9.4', 'Case file D · Last Year'),
  box(9, 22, 101, 3.8, { fill: INK }), mono(11, 22.6, 97, 'SCENARIO D  ·  LAST YEAR  ·  ACCESS RESTRICTED', { s: 1.8, c: '#fff' }),
  img('g61', [330, 430, 950, 1260], 9, 28.5, 52, 69, { frame: ['#fff', 1], shadow: true }),
  T(65, 29, 45, 'A secret scenario that opens when its conditions are met: a one-year time trial.\n\nYou start with every ability, but no shop will serve you.\n\n**Register 100 species.**', { s: 2.35, lh: 1.46 }),
  box(65, 72, 40, 2.6, { fill: INK }), box(65, 76, 32, 2.6, { fill: INK }), box(65, 80, 37, 2.6, { fill: INK }),
  ...stamp(58, 86, 'CLASSIFIED', { rot: -12, s: 5, w: 44 }),
]));

// 16 time and the seasons
P.push(page(16, 'Time and the seasons', [
  ...head(16, '§ 10', 'Time and the seasons'),
  T(10, 23, 99, 'Neo Kenya’s clock never stops for long. Each time you leave a town or break camp, the season moves on, and eight years go by in roughly twelve hours of play. Inside towns, time stands still.\n\nThe seasons change the land. Water levels rise and fall, travel gets faster or slower, and animals move from one region to another. Some items rot if you carry them too long.\n\nAs the years pass, people evacuate. In the final year most of the population is gone, and the shops have closed their doors.', { s: 2.4, lh: 1.46 }),
  // one year as four seasons, then eight years to the Grim Reaper
  ...['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'].map((s, i) => ({ t: 'pill', x: 10 + i * 25, y: 79, w: 23.5, h: 5.5, text: s, fill: ['#e9c9b8', '#d9776a', '#b74536', '#7d2a22'][i], c: '#fff', s: 2.1, wt: 700 })),
  ...Array.from({ length: 8 }, (_, i) => [box(10 + i * 12.4, 89, 11.4, 6, { fill: i === 7 ? RED : '#e2d9cc' }), mono(10 + i * 12.4, 90.6, 11.4, String(1991 + i), { a: 'center', s: 1.9, c: i === 7 ? '#fff' : INK })]).flat(),
  mono(10, 97, 99, 'EIGHT YEARS TO THE GRIM REAPER', { c: RED, s: 1.8 }),
]));

// 17 field notes: the hints, with Ken's pencilled asides
P.push(page(17, 'Field notes', [
  ...head(17, '§ 11', 'Field notes'),
  T(9, 23, 70, '**Go gently.** An animal that bursts is gone for good: no capture and no experience.\n\n**Register early.** A registered species is protected, and every registration makes Ken or Linda stronger.\n\n**Watch the calendar.** Animals move with the seasons, and in the last year the shops close.\n\n**Keep a guard at camp.** Sleep restores your strength, but only if someone is keeping watch.\n\n**Look after your dogs.** A knocked-out dog needs the vet, and the vet wants paying.', { s: 2.4, lh: 1.5 }),
  { t: 'note', x: 82, y: 30, w: 28, text: 'Linda says I’m always late. I’m not late, I’m early for next time.', s: 3.1, c: '#3a3a8a', rot: 4 },
  { t: 'note', x: 82, y: 70, w: 28, text: 'Ten dogs. Mum says no.', s: 3.1, c: '#3a3a8a', rot: -5 },
]));

// 18 staff and notes
P.push(page(18, 'Staff and notes', [
  ...head(18, '§ 12', 'Staff and notes'),
  T(10, 23, 48, '**Director, scenario and game design** Shoji Masuda\n**Producer** Tetsuya Sasaki\n**Character design** CANNABIS\n**Music director** Ryoko Kihara\n**Sound composition** Takuya Yasuda\n**Main programmer** Hiroshi Hasegawa\n**Battle design** Katsuya Kira\n**SCEI executive producer** Akira Satoh\n**Ken** Kazuki Yao · **Linda** Minami Takayama\n\n**English translation** Cargodin\n**Romhacking** EsperKnight\n**Font help** Blame · **Proofreading** Mono\n**Playtesting** Gwendolyn, MatatabiMitsu, Radicaldreamerr', { s: 2.05, lh: 1.42 }),
  line(60.5, 24, 60.5, 104, '#d8cec4', .25),
  mono(63, 23, 46, 'NOTES FOR THIS EDITION', { c: RED, s: 1.9 }),
  T(63, 27.5, 46, 'Linda Cube began on the PC Engine CD in 1995. Linda Cube Again followed on PlayStation on 25 September 1997, with redrawn graphics, animated story scenes, difficulty settings, the secret Scenario D and 120 animals. It never left Japan.\n\nIn 2024 Cargodin and EsperKnight released an English patch after ten years of work. This manual follows its names. Art is from the official Hunters’ Manual guide (ASCII, 1997).', { s: 2.05, lh: 1.42 }),
]));

// 19 back cover: impact
P.push(page(19, 'Back cover', [
  box(-4, -4, W + 8, W + 8, { fill: DEEP }),
  { t: 'img', src: 'rc:hand', x: -14, y: 30, w: 80, h: 66, fit: 'contain', alpha: .14, rot: 12 },
  line(10, 46, 109, 46, 'rgba(255,255,255,.55)', .3),
  ...Array.from({ length: 9 }, (_, i) => line(10 + 99 * i / 8, 45, 10 + 99 * i / 8, 47, 'rgba(255,255,255,.55)', .3)),
  { t: 'poly', pts: [[107.8, 41.6], [110.2, 41.6], [109, 43.6]], fill: '#fff' },
  T(10, 50, 99, 'IMPACT', { f: COND, wt: 700, s: 14, c: '#fff', a: 'right', ls: 1, lh: 1 }),
  mono(10, 66, 99, 'SUMMER · AMD 1999', { s: 2.2, c: '#fff', a: 'right' }),
  T(10, 98, 99, 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Linda³ Again © 1997 Sony Computer Entertainment Inc. Under licence from Alfa System, MARS and NEC Home Electronics, Ltd.', { s: 1.7, c: 'rgba(255,255,255,.85)', lh: 1.4 }),
  mono(10, 110, 99, 'SCPS 10039', { s: 1.9, c: '#fff' }),
], 'back'));

const pageImages = {
  'rc:hand': '../linda-cube-again/art/handprint.png', 'rc:logo': '../linda-cube-again/art/original/logo-black.png',
  ...Object.fromEntries(['08', '15', '21', '27', '33', '38', '61'].map(p => [`g${p}`, `${G}p${p}.jpg`])),
};
const doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
doc.manual = { title: 'Linda³ Again', serial: 'SCPS 10039', theme: 'localised', pw: '119', ph: '119', trim: true, accent: RED, accent2: INK, pages: P };
doc.images = { ...doc.images, manual: { pages: pageImages } };
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
console.log(`${OUT}: ${P.length} pages`);
