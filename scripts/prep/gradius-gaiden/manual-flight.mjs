// Writes the manual of games/gradius-gaiden-original: the “Flight manual” (Jake's pick, 6 December 2026;
// research/gradius-gaiden.md, Manual concepts 1). 20 pages at 119 × 119 mm: the pilot's manual issued with the four new
// hyperspace fighters, in the Original box's deep-space navy with the logo's yellow and the disc's orange.
// The one idea: the power meter runs along the foot of every page as the folio, and the light moves one cell along it
// every three pages, from Speed Up on page 1 to ? on page 18. The back cover is the ? cell: the barrier.
// Copy: from ../gradius-gaiden's manual (every claim sourced in its sources.md). Art: the edition's front, the four line
// drawings and the walkers from the Japanese inlay, the inlay page itself, psxdatacenter's screenshots.
// Run: node scripts/prep/gradius-gaiden/manual-flight.mjs
import fs from 'fs';

const OUT = 'games/gradius-gaiden-original/settings.json', A = '../gradius-gaiden/art/';
const W = 119, NAVY = '#0b1030', DEEP = '#060a1f', PANEL = '#141c48', YEL = '#ffe61e', ORA = '#ff8a1e', INK = '#eef0fb', SOFT = '#9aa3d0', RULE = '#2c3772';
const BODY = 'Barlow,"Libre Franklin",sans-serif', MONO = '"Share Tech Mono","Courier New",monospace', COND = '"Barlow Condensed","Roboto Condensed",sans-serif';
const TONE = { cyan: '#5fd3ff', pink: '#ff6fc3', green: '#7ee07a', lavender: '#c3a9ff' };

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.45, f: BODY, c: INK, lh: 1.42, wt: 400, bc: YEL, ...o });
const mono = (x, y, w, text, o = {}) => T(x, y, w, text, { f: MONO, s: 2, c: SOFT, ls: .12, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c = YEL, lw = .3, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const ground = () => [box(-4, -4, W + 8, W + 8, { fill: NAVY }), box(-4, 104, W + 8, 19, { fill: DEEP })];

// the power meter as in the game: six cells, one lit in orange
const CELLS = ['SPEED UP', 'MISSILE', 'DOUBLE', 'LASER', 'OPTION', '?'];
const meter = (x, y, w, h, lit, cells = CELLS, s = 1.75) => { const g = .9, cw = (w - g * (cells.length - 1)) / cells.length;
  return cells.map((t, i) => ({ t: 'pill', x: x + i * (cw + g), y, w: cw, h, text: t, s, wt: 700, fill: i === lit ? ORA : PANEL, c: i === lit ? DEEP : '#b9c3f2', stroke: i === lit ? YEL : '#4a58a8' })); };
const litOf = n => Math.min(5, Math.floor((n - 1) / 3));
// folio: the meter along the foot, the page number beside it
const folio = n => { const odd = n % 2 === 1;
  return [...meter(odd ? 10 : 18, 108.2, 91, 4.4, litOf(n)), mono(odd ? 101.5 : 9, 109.3, 8, String(n).padStart(2, '0'), { a: odd ? 'right' : 'left', c: YEL, s: 2.2 })]; };
// header: the manual line, the section mark, a yellow rule and the title
const head = (n, sec, title) => { const ox = n % 2 === 1 ? 9 : 10;
  return [mono(ox, 6.6, 70, 'GRADIUS GAIDEN · PILOT’S FLIGHT MANUAL', { s: 1.8 }), mono(ox + 50, 6.6, 50, sec, { s: 1.8, a: 'right', c: ORA }),
    line(ox, 9.8, ox + 100, 9.8, YEL, .45), T(ox, 11.8, 100, title.toUpperCase().replace('Β', 'β'), { f: COND, wt: 800, s: 7.4, c: YEL, ls: .25, lh: 1 })]; };
const page = (n, title, blocks, type = 'layout') => ({ id: `p${String(n).padStart(2, '0')}`, type, title, blocks: type === 'layout' ? [...ground(), ...blocks, ...folio(n)] : blocks });
const print = (src, x, y, w, h, cap, o = {}) => [img(src, x, y, w, h, { frame: ['#dfe4ff', .6], shadow: true, ...o }), ...(cap ? [mono(x, y + h + 1.2, w, cap.toUpperCase(), { s: 1.6, c: SOFT })] : [])];

const P = [];
// 0 cover: the Original front, and a navy band in place of the PAL band
P.push(page(0, 'Cover', [
  box(-4, -4, W + 8, W + 8, { fill: DEEP }),
  img('gg:front', 0, -4, 119, 100.1),
  box(-4, 96.1, W + 8, 26.9, { fill: NAVY }), line(-4, 96.1, W + 4, 96.1, YEL, .6),
  T(9, 103.6, 70, 'PILOT’S FLIGHT MANUAL', { f: COND, wt: 800, s: 6, c: YEL, ls: .5, lh: 1 }),
  mono(9, 110.8, 75, 'HYPERSPACE FIGHTERS · VIC VIPER · LORD BRITISH · JADE KNIGHT · FALCHION β', { s: 1.5, c: SOFT }),
  mono(80, 105.2, 30, 'SLPM 86042', { s: 2, c: INK, a: 'right' }),
], 'cover'));

// 1 pre-flight safety
P.push(page(1, 'Pre-flight safety', [
  ...head(1, '§ 0', 'Pre-flight safety'),
  mono(9, 21.5, 100, 'READ BEFORE YOUR FIRST SORTIE.', { c: ORA, s: 1.9 }),
  T(9, 26.5, 101, '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Fly in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.', { s: 2.85, lh: 1.45, h: 78 }),
]));

// 2 contents
const CONTENTS = [['Briefing', 3], ['Cockpit', 4], ['Take-off', 5], ['The power meter', 6], ['Gauge Edit', 7], ['The hangar', 8], ['Type sheet · Vic Viper', 9], ['Type sheet · Lord British', 10], ['Type sheet · Jade Knight', 11], ['Type sheet · Falchion β', 12], ['Barriers', 13], ['Sortie chart · stages 1–4', 14], ['Sortie chart · stages 5–9', 15], ['Debrief', 16], ['Behind the scenes', 17], ['Staff and notes', 18]];
P.push(page(2, 'Contents', [
  ...head(2, '§ –', 'Contents'),
  ...CONTENTS.flatMap(([t, n], i) => [T(10, 22.5 + i * 5.1, 80, t, { s: 2.5, wt: 500 }), line(10, 26.5 + i * 5.1, 110, 26.5 + i * 5.1, RULE, .18), mono(90, 22.8 + i * 5.1, 20, String(n).padStart(2, '0'), { a: 'right', c: YEL, s: 2.2 })]),
]));

// 3 briefing: the story
P.push(page(3, 'Briefing', [
  ...head(3, '§ 1', 'Briefing'),
  mono(9, 21.5, 100, 'OBJECTIVE  THE CENTRE OF THE BLACK NEBULA', { s: 1.9, c: ORA }),
  T(9, 26.5, 56, 'The third war with the Bacterian empire ended when the core of its forces was destroyed, and the planet Gradius was saved.\n\nHundreds of cycles of peace followed. Then the old fear returned. Nobody had ever been allowed near the Black Nebula, the Expanse of Darkness. When an exploration ship vanished inside it, nearby planets and colonies began to fall to an unknown invader.\n\nThe forces of Gradius, out of practice after the long peace, lost battle after battle. The high command has one card left to play: four new hyperspace fighters, sent to strike at the heart of the invasion.', { s: 2.45, lh: 1.43, h: 78 }),
  ...print('ss1', 69, 27, 41, 30.75, 'From the opening film'),
  ...print('ss2', 69, 66, 41, 30.75, ''),
]));

// 4 cockpit: controls
const CONTROLS = [['D-pad', 'Move your fighter'], ['Cross', 'Shoot'], ['Circle', 'Missile'], ['Square', 'Take the lit power-up'], ['Triangle', 'Rapid fire'], ['Start', 'Pause']];
P.push(page(4, 'Cockpit', [
  ...head(4, '§ 2', 'Cockpit'),
  mono(10, 21.5, 100, 'CONTROLLER · STANDARD LAYOUT', { c: ORA, s: 1.9 }),
  { t: 'table', x: 10, y: 26, w: 100, cols: [.3, .7], rows: [['Button', 'In flight'], ...CONTROLS], s: 2.5, rh: 6, head: true, hf: YEL, hc: DEEP, fills: [PANEL, NAVY], c: INK, line: RULE, f: BODY },
  T(10, 72, 100, 'Collect a power capsule and the next cell of the power meter lights up. Press **Square** to take the power-up that is lit.', { s: 2.4, lh: 1.45 }),
  ...meter(10, 88, 100, 6, 1, CELLS, 2.1),
  mono(10, 96, 100, 'A CAPSULE HAS LIT MISSILE: PRESS SQUARE TO FIT IT', { s: 1.7, c: SOFT }),
]));

// 5 take-off: getting started
P.push(page(5, 'Take-off', [
  ...head(5, '§ 3', 'Take-off'),
  T(9, 22.5, 101, 'Insert the disc, close the disc cover and switch the console on. Press Start at the title screen.\n\nChoose a one-player or two-player game. In Gradius Gaiden **two players fly at the same time**, a first for the series. Then choose your fighter and, after it, your barrier. Before take-off you can rearrange the power meter.\n\nIn Options you can set the difficulty, from Easiest to Hardest in seven steps, change the meter’s starting order and choose a male or female announcer. High scores and settings are saved to a memory card with 1 free block.', { s: 2.7, lh: 1.44, h: 46 }),
  ...print('ss3', 9, 71, 48, 33 * .97, ''), ...print('ss6', 61.5, 71, 48, 33 * .97, ''),
]));

// 6 the power meter
P.push(page(6, 'The power meter', [
  ...head(6, '§ 4', 'The power meter'),
  T(10, 22.5, 100, 'Orange enemies and whole enemy formations leave red power capsules behind. Each capsule lights the next cell of the meter. Press Square to take the power-up that is lit, and the light goes back to the start. Collect a capsule while the last cell is lit and the light returns to Speed Up.\n\nMissile, Double and Laser can each be taken twice: the second time raises them to level 2. Double and Laser replace each other, but a level once reached is kept until you lose a life – and losing a life loses your power-ups.\n\nAfter twelve red capsules a blue one appears: it clears the screen of small enemies and their shots.', { s: 2.6, lh: 1.43, h: 58 }),
  mono(10, 83, 100, 'ONE CAPSULE, ONE CELL', { c: ORA, s: 1.8 }),
  ...[0, 1, 2].flatMap(k => meter(10, 87 + k * 5.6, 100, 4.4, k + 1, CELLS, 1.7)),
]));

// 7 gauge edit
P.push(page(7, 'Gauge Edit', [
  ...head(7, '§ 5', 'Gauge Edit'),
  T(9, 22.5, 101, 'Gradius Gaiden lets you rebuild the meter itself. **Gauge Edit** puts the six cells in any order before you start, and Options sets the order every game begins with.\n\nPut Option first, and a single capsule brings one into play. After losing a life you will be back in shape far sooner.', { s: 2.8, lh: 1.45, h: 32 }),
  mono(9, 57, 100, 'AS ISSUED', { c: SOFT, s: 1.8 }), ...meter(9, 61, 101, 6, 0, CELLS, 2),
  mono(9, 73, 100, 'AFTER GAUGE EDIT · OPTION FIRST', { c: ORA, s: 1.8 }), ...meter(9, 77, 101, 6, 0, ['OPTION', 'SPEED UP', 'MISSILE', 'DOUBLE', 'LASER', '?'], 2),
  { t: 'line', pts: [[71, 67.6], [71, 70], [16, 70], [16, 76]], c: YEL, lw: .35, arrow: true },
]));

// 8 the hangar: the Japanese inlay's line drawings, as printed
P.push(page(8, 'The hangar', [
  ...head(8, '§ 6', 'The hangar'),
  img('inlay', 10, 22, 100, 85.6 * 100 / 100, { fit: 'contain', frame: ['#dfe4ff', .5] }),
]));

// 9–12 type sheets
const SHIPS = [
  ['vic', 'Vic Viper', 'cyan', 'The hero of the series, with the weapons Gradius began with. Few weak points: a good choice at any level.', ['Speed Up', 'Missile', 'Double', 'Laser', 'Option', '?'],
    [['Missile', 'Fired down at an angle, it runs along the ground. At level 2 it passes through small enemies.'], ['Double', 'A second shot fired up and forward. At level 2 a third shot fires backwards as well.'], ['Laser', 'A long beam that passes through enemies. At level 2 it is about half as long again and hits harder.']]],
  ['lord', 'Lord British', 'pink', 'The second player’s ship from Salamander. Its weapons are all aimed forwards, so watch your back.', ['Speed Up', '2-Way', 'Ripple', 'Disruptor', 'Option', '?'],
    [['2-Way Missile', 'Missiles fired up and down at once. They vanish when they touch the ground; at level 2 they slide along it.'], ['Ripple Laser', 'Rings that widen as they fly forwards, but do not pass through enemies. At level 2 their after-images hit too.'], ['Disruptor', 'A beam that reaches the edge of the screen at once, passing through enemies. At level 2 it widens after firing.']]],
  ['jade', 'Jade Knight', 'green', 'First built to support the Vic Viper. Its Round Laser leaves it no blind side, but its guns are light against guardians.', ['Speed Up', 'Spread', 'Round', 'Pulse', 'Option', '?'],
    [['Spread Bomb', 'Dropped at an angle, it bursts on impact and the blast does damage too. At level 2 it splits in two on the way down.'], ['Round Laser', 'A single shot, and a ring of laser that spreads out all around the ship. At level 2 the ring reaches further.'], ['Pulse Laser', 'Short twin beams that pass through enemies. At level 2 they become three.']]],
  ['falchion', 'Falchion β', 'lavender', 'Designed for close combat, then given weapons for long range – hence the β. Short reach, heavy punch.', ['Speed Up', 'Rolling', 'Auto Aim', 'Gravity', 'Option', '?'],
    [['Rolling Missile', 'Fired straight down, it passes through enemies; on the ground it splits and runs both ways. At level 2 it travels further.'], ['Auto Aiming', 'A forward shot, plus shots that seek out enemies above and ahead. At level 2 they cover the whole half circle above.'], ['Gravity Bullet', 'A shell that bursts into a black hole when it hits an enemy or the ground, damaging all around it. At level 2 the blast is wider.']]],
];
SHIPS.forEach(([id, name, tone, role, cells, weps], i) => { const n = 9 + i, col = TONE[tone], ox = n % 2 === 1 ? 9 : 10;
  P.push(page(n, name, [
    ...head(n, `§ 7.${i + 1} · TYPE SHEET`, name),
    box(ox, 21.5, 100, 3.6, { fill: col }), mono(ox + 2, 22.1, 96, `HYPERSPACE FIGHTER  ·  ${String(i + 1).padStart(2, '0')} OF 04  ·  ${name.toUpperCase().replace('Β', 'β')}`, { s: 1.75, c: DEEP }),
    box(ox, 27, 44, 58, { fill: DEEP, stroke: RULE, lw: .25 }),
    ...Array.from({ length: 9 }, (_, k) => line(ox + 2 + k * 5, 28, ox + 2 + k * 5, 84, '#18225a', .15)), ...Array.from({ length: 11 }, (_, k) => line(ox + 1, 29 + k * 5.2, ox + 43, 29 + k * 5.2, '#18225a', .15)),
    img(`wire:${id}`, ox + 2, 29, 40, 54, { fit: 'contain' }),
    T(ox + 48, 27, 52, role, { s: 2.35, lh: 1.42, c: INK, wt: 500, h: 15 }),
    ...weps.flatMap(([w, d], k) => [T(ox + 48, 44 + k * 13.6, 52, w.toUpperCase(), { f: COND, wt: 800, s: 3, c: col, ls: .2, lh: 1 }), T(ox + 48, 47.6 + k * 13.6, 52, d, { s: 2.05, lh: 1.36, h: 9.6 })]),
    mono(ox, 89.5, 100, 'THIS FIGHTER’S METER', { c: SOFT, s: 1.7 }), ...meter(ox, 93, 100, 5, -1, cells.map(t => t.toUpperCase()), 1.8),
  ]));
});

// 13 barriers
const BARR = [['Shield', 'Two orbs in front of your ship. They block attacks from the front only, but take a lot of punishment. Scenery wears them down too.'], ['Force Field', 'Wraps the whole ship and blocks attacks from every side, but lasts only three hits, and scenery wears it down.'], ['Guard', 'Fixed above and below the ship. It pushes you off scenery without wearing out and stops three enemy shots, but leaves your nose and tail open.'], ['Limit', 'Three seconds of complete invincibility from the moment you take it.']];
const glyph = (k, x, y) => { const cx = x + 6, cy = y + 6, c = '#5fd3ff', ship = { t: 'poly', pts: [[cx - 3.2, cy - 1.2], [cx + 3.4, cy], [cx - 3.2, cy + 1.2]], fill: INK };
  if (k === 0) return [ship, { t: 'box', x: cx + 3.6, y: cy - 3.2, w: 2.4, h: 2.4, r: 1.2, fill: c }, { t: 'box', x: cx + 3.6, y: cy + .8, w: 2.4, h: 2.4, r: 1.2, fill: c }];
  if (k === 1) return [ship, { t: 'box', x: cx - 5.2, y: cy - 4, w: 10.6, h: 8, r: 4, stroke: c, lw: .5 }];
  if (k === 2) return [ship, { t: 'box', x: cx - 4.2, y: cy - 4.4, w: 8.4, h: 1.6, fill: c }, { t: 'box', x: cx - 4.2, y: cy + 2.8, w: 8.4, h: 1.6, fill: c }];
  return [{ ...ship, fill: YEL }, ...[[0, -5], [4.3, -2.5], [4.3, 2.5], [0, 5], [-4.3, 2.5], [-4.3, -2.5]].map(([dx, dy]) => line(cx + dx * .55, cy + dy * .55, cx + dx, cy + dy, YEL, .4))]; };
P.push(page(13, 'Barriers', [
  ...head(13, '§ 8', 'Barriers'),
  T(9, 22.5, 101, 'After your fighter, choose one of four barriers. It takes the **?** cell of the power meter.', { s: 2.4 }),
  ...BARR.flatMap(([t, d], k) => { const y = 31 + k * 18.5; return [box(9, y, 101, 16.5, { fill: PANEL, stroke: RULE, lw: .2 }), box(10.5, y + 2.2, 12, 12, { fill: DEEP }), ...glyph(k, 10.5, y + 2.2),
    T(26, y + 2, 82, t.toUpperCase(), { f: COND, wt: 800, s: 3.2, c: YEL, ls: .2, lh: 1 }), T(26, y + 6.3, 82, d, { s: 2.1, lh: 1.36, h: 9.5 })]; }),
]));

// 14–15 sortie chart: the nine stages as a route
const STAGES = [['Beyond the White Storm', 'Snowfields in a constant blizzard, with avalanches and slabs of ice that rise out of the ground. Guardian: Blizzard Crawler.'],
  ['Requiem for Revengers', 'A scrapyard where wrecked machines, and the remains of old guardians, fight back. The route splits: Grave waits above, Nobil below.'],
  ['Into the Crystal Cage', 'Crystals bend every laser that touches them, yours and the enemy’s alike. Guardian: Shining Core.'],
  ['Ruins of Silence', 'Moai that crumble into rubble when destroyed, Moai with laser eyes and a Moai totem. Guardian: Moai Dimension.'],
  ['Organic Fortress', 'Living walls that swell and shrink. Power capsules fade quickly here. Guardian: Mad Skin.'],
  ['Green Inferno', 'Vines and spores in a world of plants. The guardian changes form twice: Stinger Kid, Hunter Fang, Gigas Rose.'],
  ['On the Event Horizon', 'A volcano – until a black hole opens behind you and swallows rocks, enemies, the scenery and your missiles. Guardian: Kraken.'],
  ['Formidable Guardians', 'Seven guardians one after another, from Laser Tetran to Neo Big Core.'],
  ['Fate…', 'A high-speed run, then the fortress itself, with Heavy Ducker, the indestructible Sol and the last enemy, O.V.U.M.']];
const sortie = (n, from, to, shots) => { const ox = n % 2 === 1 ? 9 : 10, k = to - from, rowH = k === 4 ? 20.5 : 16.6, out = [...head(n, `§ 9 · SORTIE CHART`, `Stages ${from + 1}–${to}`)];
  out.push(line(ox + 4, 24, ox + 4, 22 + k * rowH, ORA, .45, { dash: [1, .8] }));
  for (let i = from; i < to; i++) { const y = 22 + (i - from) * rowH, sh = shots[i - from];
    out.push(box(ox + 1, y + .6, 6, 6, { r: 3, fill: i === 8 ? ORA : DEEP, stroke: YEL, lw: .4 }), mono(ox + 1, y + 1.9, 6, String(i + 1), { a: 'center', c: i === 8 ? DEEP : YEL, s: 2.2 }),
      T(ox + 10, y + .8, sh ? 56 : 90, STAGES[i][0].toUpperCase(), { f: COND, wt: 800, s: 3, c: YEL, ls: .2, lh: 1 }),
      T(ox + 10, y + 4.6, sh ? 56 : 90, STAGES[i][1], { s: 2.05, lh: 1.36, h: rowH - 5.4 }));
    if (sh) out.push(img(sh, ox + 70, y + .4, 30, rowH - 1.6, { frame: ['#dfe4ff', .4] })); }
  return out; };
P.push(page(14, 'Sortie chart I', sortie(14, 0, 4, ['ss4', 'ss8', 'ss11', 'ss13'])));
P.push(page(15, 'Sortie chart II', sortie(15, 4, 9, ['ss17', '', '', '', ''])));

// 16 debrief: hints
P.push(page(16, 'Debrief', [
  ...head(16, '§ 10', 'Debrief'),
  T(10, 22.5, 58, '**Extra fighters** come at 20,000 points, then every 150,000.\n\n**Option first.** Use Gauge Edit to put Option near the front: after losing a life you will be back in shape far sooner.\n\n**Bank your shots.** Crystals bend your laser as well as the enemy’s. Aim at one to hit an enemy hiding behind cover.\n\n**Black hole.** It swallows missiles. Only the Jade Knight’s Spread Bomb bursts before it is pulled in.\n\n**The second loop.** Clear all nine stages and it begins, harder, with enemies that fire back as they are destroyed. Finish the game on Normal without continuing to unlock a stage select.', { s: 2.55, lh: 1.42, h: 82 }),
  ...print('walkers', 72, 24, 38, 38, 'Walkers on the snow, from the Japanese inlay', { fit: 'cover' }),
]));

// 17 behind the scenes
P.push(page(17, 'Behind the scenes', [
  ...head(17, '§ 11', 'Behind the scenes'),
  T(9, 22.5, 60, 'Gradius Gaiden – gaiden means side story – was made by Konami Computer Entertainment Tokyo and released in Japan on 28 August 1997. Director Teisaku Seki’s team, most of whom had just made Gradius Deluxe Pack, finished it in less than a year. It was the first Gradius for two players at once, and its snowfield first stage was chosen to surprise players who knew the series by heart.\n\nA North American release, bundled with Salamander Deluxe Pack Plus, was announced and then cancelled. Gaiden first left Japan in 2006 as part of Gradius Collection on PSP, without its two-player mode. This edition imagines the PAL release it never had.', { s: 2.45, lh: 1.42, h: 82 }),
  ...print('jpfront', 73, 23, 37, 37, 'The 1997 Japanese cover', { fit: 'contain' }),
  ...print('jpdisc', 76, 66, 31, 31, 'The Japanese disc', { fit: 'cover', frame: null, shadow: false, r: 15.5 }),
]));

// 18 staff and notes
P.push(page(18, 'Staff and notes', [
  ...head(18, '§ 12', 'Staff and notes'),
  T(10, 22.5, 52, '**Director** Teisaku Seki\n**Producer** Kazumi Kitaue\n**Programming** Kei Chigasaki, Ryō Sonoba, Takayuki Kobayashi, Yukihiro Yamazaki\n**Graphic design** Teisaku Seki, Kazue Seki, Jun Asami\n**Music** Norikazu Miura\n**Sound direction and programming** Akira Sōji\n**Sound editing** Yasuaki Matsumoto\n**Guitar** Kyōban Suzuki\n**Package illustration** Yoshihiro Hashizume\n**Translation** Harry Inaba\n**Announcers** Michael Guinn, Lynn Eve Harris', { s: 2.35, lh: 1.5, h: 80 }),
  line(64.5, 23, 64.5, 103, RULE, .25),
  mono(67, 22.5, 43, 'NOTES FOR THIS EDITION', { c: ORA, s: 1.8 }),
  T(67, 27, 43, 'This box follows the 1997 Japanese release, with only its words put into English: the front, the back with its three screenshots, the disc and the inlay’s line drawings are as Konami printed them.\n\nThe English on the back is our translation of the Japanese. Staff are listed as in Japanese Wikipedia, given name first.\n\nFan-made reproduction for display and personal use.', { s: 2.2, lh: 1.42, h: 76 }),
]));

// 19 back cover: the ? cell, lit – the barrier
P.push(page(19, 'Back cover', [
  box(-4, -4, W + 8, W + 8, { fill: DEEP }),
  ...meter(10, 40, 99, 9, 5, CELLS, 2.2),
  T(10, 54, 99, 'BARRIER', { f: COND, wt: 800, s: 12, c: YEL, a: 'right', ls: 1, lh: 1 }),
  mono(10, 68, 99, 'THE LAST CELL. FLY SAFE.', { s: 2.1, c: SOFT, a: 'right' }),
  T(10, 97, 99, 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Gradius Gaiden © 1997 Konami. Gradius Gaiden was released only in Japan: this is an imagined PAL edition.', { s: 1.7, c: SOFT, lh: 1.4 }),
  mono(10, 110, 99, 'SLPM 86042', { s: 1.9, c: INK }),
], 'back'));

const pageImages = {
  'gg:front': A + 'original/front.png', inlay: A + 'psxdc/I-2.jpg', walkers: A + 'ducker-snow.png', jpfront: A + 'psxdc/F-ALL.jpg', jpdisc: A + 'psxdc/D-ALL.jpg',
  'wire:vic': A + 'wire-vic-viper.png', 'wire:lord': A + 'wire-lord-british.png', 'wire:jade': A + 'wire-jade-knight.png', 'wire:falchion': A + 'wire-falchion.png',
  ...Object.fromEntries([1, 2, 3, 4, 6, 8, 11, 13, 17].map(i => [`ss${i}`, `${A}psxdc/ss${i}.jpg`])),
};
const doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
doc.manual = { title: 'Gradius Gaiden', serial: 'SLPM 86042', theme: 'localised', pw: '119', ph: '119', trim: true, accent: YEL, accent2: NAVY, pages: P };
doc.images = { ...doc.images, manual: { pages: pageImages } };
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
console.log(`${OUT}: ${P.length} pages`);
