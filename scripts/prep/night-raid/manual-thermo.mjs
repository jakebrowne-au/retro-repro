// Writes the manual of games/night-raid-original: “The Thermo” (Jake's pick, 6 December 2026; research/night-raid.md,
// Manual concepts 1). 20 pages at 119 × 119 mm. The booklet is the Score Thermo: a thermometer runs down the outer edge
// of every page as the folio, reading +100 on the cover and falling 20 with each spread. The first half is printed
// positive (navy ink on pale paper, the cover's streaks along the head). The centre spread is ZERO, the three score
// tables, with the zero line through the staples. After it the manual flips: white on black over the inlay's nebula
// turned cold, for the minus side of the game. The back page reads −100.
// The cover is the platform's standard manual cover (the Original front over the black PAL panel; Jake, 6 December
// 2026), so it sets palCover: true.
// Copy: from ../night-raid's manual (every claim sourced in its sources.md). Art: the edition's cut files
// (art/original/), psxdatacenter's screenshots and scans, the LaunchBox title screen.
// Run: node scripts/prep/night-raid/manual-thermo.mjs
import fs from 'fs';

const OUT = 'games/night-raid-original/settings.json', A = '../night-raid/art/';
const W = 119, PAPER = '#f2f4fb', NAVY = '#0c1236', BLUE = '#2340d8', GOLD = '#e8930c', LIME = '#cde84a', RULE = '#c9cfe6';
const BLACK = '#02050b', ICE = '#e6f3ff', CYAN = '#63e3ff', DIM = '#8fa3bf', RULEN = '#24384f';
const BODY = 'Barlow,"Libre Franklin",sans-serif', COND = '"Barlow Condensed","Roboto Condensed",sans-serif';

const spreadOf = n => Math.ceil(n / 2), valOf = n => 100 - spreadOf(n) * 20; // +100 on the cover, −100 on the back
const neg = n => n >= 10;                                                       // p10 onwards is printed negative
const sign = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.5, f: BODY, c: NAVY, lh: 1.44, wt: 400, bc: BLUE, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c, lw = .3, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const ink = n => (neg(n) ? ICE : NAVY), acc = n => (neg(n) ? CYAN : BLUE), soft = n => (neg(n) ? DIM : '#56608a');

// the page's ground: pale paper with the cover's streaks along the head, or black with the cold nebula
const ground = n => neg(n)
  ? [box(-4, -4, W + 8, W + 8, { fill: BLACK }), img('nr:cold', -4, -4, W + 8, W + 8, { alpha: .55 })]
  : [box(-4, -4, W + 8, W + 8, { fill: PAPER }), img('nr:streaks', -4, -4, W + 8, 13.5, { ay: .2, fade: { b: 4 } })];

// the thermometer folio, on the outer edge (the cover is a right-hand page, so odd pages are left-hand ones)
const thermo = (n, v = valOf(n), x0 = null) => {
  const odd = n % 2 === 0, x = x0 ?? (odd ? 111.2 : 4.6), top = 16, bot = 100, zy = (top + bot) / 2, k = (zy - top) / 100, tw = 3.2;
  const I = ink(n), out = [box(x, top - 1.6, tw, bot - top + 3.2, { r: 1.6, stroke: I, lw: .3, fill: neg(n) ? '#0a1424' : '#ffffff' })];
  for (let t = -100; t <= 100; t += 20) { const y = zy - t * k, big = t % 100 === 0;
    out.push(line(odd ? x - (big ? 2.2 : 1.2) : x + tw, y, odd ? x : x + tw + (big ? 2.2 : 1.2), y, I, big ? .3 : .18)); }
  for (const t of [100, 0, -100]) out.push(T(odd ? x - 9.6 : x + tw + 2.6, zy - t * k - 1.2, 7, sign(t), { f: COND, wt: 700, s: 1.9, c: soft(n), a: odd ? 'right' : 'left', lh: 1 }));
  if (v) { const y1 = zy - v * k; out.push(box(x + .7, Math.min(zy, y1), tw - 1.4, Math.abs(v * k), { r: .9, fill: v > 0 ? GOLD : CYAN })); }
  out.push(line(x - .6, zy, x + tw + .6, zy, I, .45));
  // the bulb, with the page number in it
  out.push(box(x - 1.4, bot + 2, tw + 2.8, tw + 2.8, { r: (tw + 2.8) / 2, fill: v > 0 ? GOLD : v < 0 ? CYAN : I }));
  out.push(T(x - 1.4, bot + 3.15, tw + 2.8, String(n), { f: COND, wt: 800, s: 2.3, c: v ? NAVY : neg(n) ? NAVY : PAPER, a: 'center', lh: 1 }));
  return out;
};
// header: the manual line, the reading and the title
const L0 = n => (n % 2 === 0 ? 9 : 15), CW = 95;
const head = (n, title, kicker) => { const x = L0(n), v = valOf(n);
  return [T(x, 6.2, 60, 'NIGHT RAID · INSTRUCTION MANUAL', { f: COND, wt: 600, s: 1.9, c: neg(n) ? DIM : '#ffffff', ls: .35 }),
    T(x + CW - 30, 6.2, 30, `THERMO ${sign(v)}×`, { f: COND, wt: 700, s: 1.9, c: neg(n) ? CYAN : '#ffffff', a: 'right', ls: .3 }),
    T(x, 15.2, CW, title.toUpperCase(), { f: COND, wt: 800, s: 7.6, c: ink(n), ls: .2, lh: 1 }),
    ...(kicker ? [T(x, 23.4, CW, kicker, { f: COND, wt: 600, s: 2.4, c: acc(n), ls: .2 })] : []),
    line(x, 27.4, x + CW, 27.4, acc(n), .45)].map(b => ({ ...b, _head: 1 })); };
const body = (n, x, y, w, text, o = {}) => T(x, y, w, text, { c: ink(n), bc: neg(n) ? CYAN : BLUE, ...o });
const print = (n, src, x, y, w, h, cap) => [img(src, x, y, w, h, { frame: [neg(n) ? '#9fb4cc' : NAVY, .4] }),
  ...(cap ? [T(x, y + h + 1, w, cap.toUpperCase(), { f: COND, wt: 600, s: 1.75, c: soft(n), ls: .25 })] : [])];
// The pages below set their x for the old side (x 9 on odd pages, 15 on even ones); shift moves each page's content to
// the side away from its thermometer.
const shift = (b, dx) => ({ ...b, ...(b.x !== undefined ? { x: b.x + dx } : {}), ...(b.pts ? { pts: b.pts.map(([x, y]) => [x + dx, y]) } : {}) });
const page = (n, title, blocks, type = 'layout', extra = {}) => { const dx = n === 9 || n === 10 || n === 19 ? 0 : n % 2 === 1 ? 6 : -6;
  return { id: `p${String(n).padStart(2, '0')}`, type, title, ...extra, blocks: type === 'layout' ? [...ground(n), ...blocks.map(b => { if (!b._head) return shift(b, dx); const { _head, ...r } = b; return r; }), ...thermo(n)] : blocks }; };

const P = [];
// 0 cover: the standard PAL manual cover
P.push(page(0, 'Cover', [], 'cover', { palCover: true }));

// 1 before you play
P.push(page(1, 'Before you play', [
  ...head(1, 'Before you play', 'Health and the disc'),
  body(1, 9, 31, CW, '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop playing at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.', { s: 2.7, h: 74 }),
]));

// 2 contents: the pages as readings on the thermometer
const CONTENTS = [['Story', 3], ['Getting started', 4], ['Controls', 5], ['Hug Launcher', 6], ['Chain blasts', 7], ['The Score Thermo', 8], ['Zero: three ways to score', 9], ['Below zero', 11], ['Items', 12], ['Inside Batinbo', 13], ['Hints and tips', 15], ['Behind the scenes', 16], ['Translator’s notes', 17], ['Your scores', 18]];
P.push(page(2, 'Contents', [
  ...head(2, 'Contents', 'Read it from the top: the reading falls as you go'),
  ...CONTENTS.flatMap(([t, n], i) => { const y = 31 + i * 5, v = valOf(n), c = v > 0 ? GOLD : v < 0 ? '#2a9fc0' : NAVY;
    return [T(15, y, 64, t, { s: 2.55, wt: 500 }), line(15, y + 4, 110, y + 4, RULE, .18),
      T(80, y + .25, 14, sign(v) + '×', { f: COND, wt: 700, s: 2.2, c, a: 'right' }), T(96, y + .25, 14, String(n).padStart(2, '0'), { f: COND, wt: 800, s: 2.4, c: BLUE, a: 'right' })]; }),
]));

// 3 story
P.push(page(3, 'Story', [
  ...head(3, 'Story', 'AD 3309'),
  body(3, 9, 31, 53, 'AD 3309. Mankind lives under the rule of its computers.\n\nFrom Batinbo, the mother computer at the South Pole, the machines are turning the green planet into a planet of machines. Mankind has lost its war against them and been wiped out, and it seems that no living thing is left anywhere on Earth.\n\n**But mankind’s war is not over.**\n\nEighty-seven years after the great war, in the desert that was once called Asia, a single computer starts a program. It is Vector, the life program that mankind left behind as it died. Its last mission is to bring mankind back – and without a sound, Vector slips inside Batinbo…', { s: 2.42, h: 72 }),
  ...print(3, 'ss1', 65, 32, 39, 29.25, 'From the opening'),
  img('nr:nebula', 65, 67, 39, 32, { frame: [NAVY, .4] }),
  T(67, 79, 35, 'STORY', { f: COND, wt: 300, s: 5, c: '#ffffff', a: 'center', ls: 2.2 }),
]));

// 4 getting started
P.push(page(4, 'Getting started', [
  ...head(4, 'Getting started', 'Two modes'),
  body(4, 15, 31, CW, 'Insert the disc, close the disc cover and switch the console on. At the title screen, choose a mode.', { s: 2.6 }),
  box(15, 43, 46, 30, { fill: '#ffffff', stroke: RULE, lw: .3, r: 1.2 }), box(64, 43, 46, 30, { fill: '#ffffff', stroke: RULE, lw: .3, r: 1.2 }),
  T(18, 46, 40, 'ARCADE', { f: COND, wt: 800, s: 4.2, c: BLUE, lh: 1 }),
  body(4, 18, 52, 40, 'The arcade game, six stages long, for one player. The arcade game’s two-player mode is not in this version.', { s: 2.3 }),
  T(67, 46, 40, 'SCORE ATTACK', { f: COND, wt: 800, s: 4.2, c: GOLD, lh: 1 }),
  body(4, 67, 52, 40, 'New to this version. Play for score and chase three records: the highest, the lowest and the nearest zero.', { s: 2.3 }),
  body(4, 15, 77, 54, 'High scores and settings are saved to a memory card with 1 free block. Night Raid works with the standard controller and the analogue controller, and vibrates with a DUALSHOCK.', { s: 2.35 }),
  ...print(4, 'title', 72, 77, 38, 28.5, 'The title screen'),
]));

// 5 controls
P.push(page(5, 'Controls', [
  ...head(5, 'Controls', 'Hold, tap, launch'),
  { t: 'table', x: 9, y: 31, w: CW, cols: [.28, .72], rows: [['Button', 'In flight'], ['D-pad', 'Move your ship (or the left stick)'], ['Square', 'Shot'], ['Cross', 'Hug Launcher'], ['Circle', 'Bomb']], s: 2.6, rh: 6.6, head: true, hf: NAVY, hc: '#ffffff', fills: ['#ffffff', '#e4e8f6'], c: NAVY, line: RULE, f: BODY },
  body(5, 9, 69, CW, 'Hold **Square** for automatic fire. Once your shot is at level 3 or higher, tapping Square quickly makes it stronger.\n\nAfter a Hug Launcher has hit, tap **Cross** to keep its chain going.', { s: 2.6 }),
]));

// 6 hug launcher, with the gauge drawn
const step = (x, y, n, label, c) => [box(x, y, 28, 9, { r: 1.2, fill: c }), T(x, y + 2.2, 28, `${n}  ${label}`, { f: COND, wt: 800, s: 3.2, c: '#ffffff', a: 'center', lh: 1, ls: .3 })];
P.push(page(6, 'Hug Launcher', [
  ...head(6, 'Hug Launcher', 'Wings with a will of their own'),
  body(6, 15, 31, CW, 'When the **WAVE** gauge at the foot of the screen is full, press **Cross**. Your ship’s wings break away and fly at the enemies ahead, wiping out their bullets as they go. They home in by themselves, and every enemy they hit turns into score items.\n\nThe Hug Launcher only protects you once it connects. While the wings are hitting enemies your ship is invincible, and it stays so as the chain ends. Launch at empty space and you have no such cover.', { s: 2.45, h: 42 }),
  ...step(15, 78, 1, 'FILL', '#5b6aa8'), ...step(48.5, 78, 2, 'LAUNCH', BLUE), ...step(82, 78, 3, 'CHAIN', GOLD),
  line(43.5, 82.5, 48, 82.5, NAVY, .35, { arrow: true }), line(77, 82.5, 81.5, 82.5, NAVY, .35, { arrow: true }),
  T(15, 90.5, 30, 'WAVE', { f: COND, wt: 800, s: 2.2, c: NAVY, lh: 1 }),
  box(25, 90.5, 85, 3.2, { r: .6, stroke: NAVY, lw: .3, fill: '#ffffff' }), box(25.5, 91, 84, 2.2, { r: .4, grad: { to: 'r', stops: [[0, '#8ea0ff'], [1, LIME]] } }),
  T(15, 96, CW, 'The gauge fills again with time, and faster while you work the D-pad.', { s: 2.1, c: '#56608a', wt: 500 }),
]));

// 7 chain blasts
const CHAIN = [['Launch', 'With the WAVE gauge full, press Cross. The wings go for the enemies ahead.'], ['Chain', 'While the wings are on an enemy, tap Cross quickly to send them on to the next, and the next. Steer with the D-pad as you tap for longer chains.'], ['Keep it going', 'The chain carries on while there are enemies near the last one hit, and every hit makes the launch last longer.'], ['Bonus', 'Each launch scores a bonus for the number of hits in its chain.'], ['Recharge', 'When the chain ends the wings return. The WAVE gauge refills over time.']];
P.push(page(7, 'Chain blasts', [
  ...head(7, 'Chain blasts', 'Renbaku: one blast sets off the next'),
  ...CHAIN.flatMap(([t, d], i) => { const y = 31 + i * 14.4;
    return [box(9, y, 7, 7, { r: 3.5, fill: i === 3 ? GOLD : BLUE }), T(9, y + 1.8, 7, String(i + 1), { f: COND, wt: 800, s: 3, c: '#ffffff', a: 'center', lh: 1 }),
      T(19, y - .2, 85, t.toUpperCase(), { f: COND, wt: 800, s: 3, c: NAVY, lh: 1, ls: .3 }), body(7, 19, y + 3.6, 85, d, { s: 2.35 })]; }),
]));

// 8 the score thermo: the scale drawn across the page
const scaleY = 80, sx = v => 62.5 + v * .45;
P.push(page(8, 'The Score Thermo', [
  ...head(8, 'The Score Thermo', 'Your multiplier, from +100 to −100'),
  body(8, 15, 31, CW, 'Destroyed enemies drop small score items. The thermometer at the left of the screen is your score multiplier: every point you score is multiplied by it.\n\nEach item you catch raises it by 4, and each item that slips off the screen lowers it by 5. Left alone it drifts slowly back towards zero. Below zero, every enemy you destroy takes points away: **in Night Raid your score can fall below zero.**', { s: 2.45, h: 38 }),
  box(sx(-100), scaleY - 1.6, 90, 3.2, { r: 1.6, grad: { to: 'r', stops: [[0, CYAN], [.5, '#ffffff'], [1, GOLD]] }, stroke: NAVY, lw: .3 }),
  ...[-100, -50, 0, 50, 100].flatMap(v => [line(sx(v), scaleY + 2, sx(v), scaleY + 3.6, NAVY, .25), T(sx(v) - 6, scaleY + 4.4, 12, sign(v), { f: COND, wt: 700, s: 2.1, c: NAVY, a: 'center', lh: 1 })]),
  line(sx(0), scaleY - 4, sx(0), scaleY + 2, NAVY, .5),
  line(sx(30), scaleY - 6.5, sx(52), scaleY - 6.5, GOLD, .5, { arrow: true }), T(sx(28), scaleY - 12.6, 40, '+4 for each item caught', { f: COND, wt: 700, s: 2.3, c: GOLD, lh: 1 }),
  line(sx(-30), scaleY - 6.5, sx(-52), scaleY - 6.5, '#2a9fc0', .5, { arrow: true }), T(sx(-100), scaleY - 12.6, 38, '−5 for each item missed', { f: COND, wt: 700, s: 2.3, c: '#2a9fc0', lh: 1, a: 'right' }),
  T(15, 93, CW, 'LEFT ALONE, THE READING DRIFTS BACK TOWARDS ZERO. THE NEXT SPREAD IS ZERO.', { f: COND, wt: 700, s: 2, c: '#56608a', a: 'center', ls: .3 }),
]));

// 9–10 the centre spread: ZERO. The left page is the last positive one, the right the first negative; the word is
// split at the staples and the zero line is the fold.
P.push(page(9, 'Zero: three ways to score', [
  T(20, 9, 99, 'ZE', { f: COND, wt: 800, s: 40, c: NAVY, a: 'right', lh: 1, ls: -.5 }),
  T(15, 49, 60, 'THREE WAYS TO SCORE', { f: COND, wt: 800, s: 3.2, c: BLUE, ls: .4 }),
  body(9, 15, 54, 74, 'Night Raid keeps three records: the highest score, the lowest score and the score nearest zero. The arcade game ranked players on all three, and Score Attack chases them again.', { s: 2.4 }),
  box(15, 74, 72, 22, { r: 1.2, fill: '#ffffff', stroke: GOLD, lw: .5 }),
  T(19, 77, 64, 'PLUS', { f: COND, wt: 800, s: 6, c: GOLD, lh: 1 }),
  body(9, 19, 85.5, 64, 'The usual race. Catch everything, keep the thermometer high, and the highest score wins.', { s: 2.45 }),
  line(119, 0, 119, 119, NAVY, .5, { dash: [1, .8] }),
]));
P.push(page(10, 'Zero: three ways to score', [
  T(0, 9, 90, 'RO', { f: COND, wt: 800, s: 40, c: ICE, lh: 1, ls: -.5 }),
  box(9, 48, 62, 22, { r: 1.2, fill: 'rgba(2,5,11,.7)', stroke: CYAN, lw: .5 }),
  T(13, 51, 56, 'MINUS', { f: COND, wt: 800, s: 6, c: CYAN, lh: 1 }),
  body(10, 13, 59.5, 54, 'Let the items fall, sink the thermometer below zero and dig as deep as you dare. The lowest score wins.', { s: 2.45 }),
  box(9, 74, 62, 22, { r: 1.2, fill: 'rgba(2,5,11,.7)', stroke: ICE, lw: .5 }),
  T(13, 77, 56, 'NEAR ZERO', { f: COND, wt: 800, s: 6, c: ICE, lh: 1 }),
  body(10, 13, 85.5, 54, 'Play the whole game and finish with a score as close to zero as you can manage.', { s: 2.45 }),
  line(0, 0, 0, 119, CYAN, .5, { dash: [1, .8] }),
]));

// 11 below zero
P.push(page(11, 'Below zero', [
  ...head(11, 'Below zero', 'The other side of the thermometer'),
  body(11, 9, 31, 52, 'Below zero the game turns inside out. Every enemy you destroy now **takes points away**, and the deeper the thermometer sinks, the more each one costs.\n\nTo dig, let the score items go: each one that slips off the screen lowers the reading by 5. Catch one by mistake and it climbs 4 again.\n\nThe reading drifts back towards zero when you leave it alone, so a Minus run has to keep losing, all the way to the end.', { s: 2.42, h: 70 }),
  ...print(11, 'ss5', 65, 32, 39, 29.25, 'The thermometer, far left'),
  T(65, 70, 39, 'A MINUS SCORE IS A REAL SCORE: THE LOWEST ONE WINS ITS OWN TABLE.', { f: COND, wt: 700, s: 2.3, c: CYAN, ls: .3 }),
]));

// 12 items
const ITEMS = [['Power-up', 'Raises your shot one level, up to four. At the top level your shot spreads.'], ['Bomb', 'One more bomb in stock. A bomb clears the screen.'], ['Score item', 'Dropped by destroyed enemies, and by every enemy the Hug Launcher hits. Catch them to raise the thermometer; let them fall to sink it.'], ['Hidden items', 'Besides these, a few hidden items wait to be found.']];
P.push(page(12, 'Items', [
  ...head(12, 'Items', 'Pick-ups'),
  ...ITEMS.flatMap(([t, d], i) => { const y = 31 + i * 17.5;
    return [box(15, y, CW, 15, { r: 1.2, fill: 'rgba(10,22,40,.75)', stroke: RULEN, lw: .3 }), T(18.5, y + 2, 30, t.toUpperCase(), { f: COND, wt: 800, s: 3, c: CYAN, lh: 1, ls: .3 }), body(12, 18.5, y + 6, CW - 7, d, { s: 2.3 })]; }),
]));

// 13–14 inside Batinbo
P.push(page(13, 'Inside Batinbo', [
  ...head(13, 'Inside Batinbo', 'Six stages'),
  body(13, 9, 31, CW, 'The way to Batinbo’s heart is six stages long. You fly through corridors of machinery lit red, caverns overgrown with something that was once alive, fields of crystal, works of turning gears and a fortress of moving blocks, with a guardian waiting at the end of each. The sixth stage is the last guardian alone.', { s: 2.42 }),
  ...print(13, 'ss3', 9, 60, 46, 34.5, 'Machine corridors'), ...print(13, 'ss6', 58, 60, 46, 34.5, 'Overgrown caverns'),
]));
P.push(page(14, 'Inside Batinbo', [
  ...head(14, 'Inside Batinbo', 'Deeper'),
  ...print(14, 'ss11', 15, 31, 46, 34.5, 'The gear works'), ...print(14, 'ss13', 64, 31, 46, 34.5, 'A fortress of blocks'),
  ...print(14, 'ss10', 15, 72, 46, 34.5 * .8, 'A guardian'),
  T(64, 74, 46, 'THE READING HERE IS −40. KEEP GOING.', { f: COND, wt: 700, s: 2.4, c: CYAN, ls: .3 }),
]));

// 15 hints and tips
P.push(page(15, 'Hints and tips', [
  ...head(15, 'Hints and tips', 'Survival'),
  body(15, 9, 31, CW, '• The Hug Launcher only protects you once it hits. Launch it at enemies, never as a last-moment escape.\n\n• The wings wipe out the bullets ahead of them, so a launch into a thick spray of bullets clears the way.\n\n• Every item that falls off the screen costs 5 on the thermometer. Stay where you can catch the drops – unless you are digging for a Minus score.\n\n• Each extra hit lengthens the launch: keep tapping Cross while there are enemies about.\n\n• Players of the arcade game found that in the top left corner of the screen most enemies stop firing. Whether you use it is up to you.', { s: 2.5, h: 70 }),
]));

// 16 behind the scenes
P.push(page(16, 'Behind the scenes', [
  ...head(16, 'Behind the scenes', 'History'),
  body(16, 15, 31, 56, 'Night Raid was made by Takumi Corporation, a small Tokyo studio. It was Takumi’s fourth shooting game, after Giga Wing, Mars Matrix and Giga Wing 2, and like them it pairs an unusual scoring system with a move that is attack and defence at once.\n\nIt reached arcades in 2001 on Taito’s G-NET hardware, with Taito as publisher. The PlayStation version followed in Japan on 10 October 2002. It added Score Attack mode and a new rendered opening, but left out the two-player mode. It never left Japan; this edition imagines the PAL release it never had.', { s: 2.3, h: 72 }),
  ...print(16, 'jpfront', 75, 32, 35, 35, 'The Japanese cover'), ...print(16, 'jpdisc', 77, 72, 31, 31, 'The Japanese disc'),
]));

// 17 translator's notes
P.push(page(17, 'Translator’s notes', [
  ...head(17, 'Translator’s notes', 'Words'),
  body(17, 9, 31, CW, '**Hug Launcher.** ハグランチャー, hagu ranchā: English words written in katakana. The wings ‘hug’ an enemy before moving on to the next. Some players write it Hagu Launcher.\n\n**Chain blasts.** 連爆, renbaku, ‘linked blasts’: the run of explosions the wings set off. The Japanese back cover’s battle cry is 連爆せよ!, ‘Chain them!’\n\n**Emergency order.** 緊急司令, the red stamp on the Japanese spine card, whose order – board Vector, destroy Batinbo – heads this edition’s back.\n\n**Batinbo and Vector.** バティンボ and ベクタ. Neither has an official English spelling; ours are the ones English-speaking players have used.\n\n**WAVE.** The gauge is labelled in English on the screen, so it keeps its name here.', { s: 2.35, h: 72 }),
]));

// 18 your scores: a log for all three tables
P.push(page(18, 'Your scores', [
  ...head(18, 'Your scores', 'Plus · Minus · Near Zero'),
  { t: 'table', x: 15, y: 31, w: CW, cols: [.22, .26, .26, .26], rows: [['Date', 'Plus', 'Minus', 'Near Zero'], ...Array.from({ length: 10 }, () => ['', '', '', ''])], s: 2.4, rh: 6.4, head: true, hf: CYAN, hc: BLACK, fills: ['rgba(10,22,40,.8)', 'rgba(16,32,56,.8)'], c: ICE, line: RULEN, f: BODY },
  T(15, 104, CW, 'Fan-made reproduction. Not an official release.', { s: 1.8, c: DIM }),
]));

// 19 back cover: −100
P.push(page(19, 'Back cover', [
  box(-4, -4, W + 8, W + 8, { fill: BLACK }), img('nr:cold', -4, -4, W + 8, W + 8, { alpha: .7 }),
  img('nr:logo', 22, 18, 75, 41, { fit: 'contain' }),
  T(12, 66, 95, 'But mankind’s war is not over.', { f: COND, wt: 600, s: 4.4, c: ICE, a: 'center' }),
  ...thermo(19, -100, 4.6),
  T(15, 96, 92, 'SLPM 87048', { f: COND, wt: 700, s: 2.2, c: CYAN, ls: .3 }),
  T(15, 100, 92, 'Night Raid © 2002 Takumi Corporation. Fan-made reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Night Raid was released only in Japan: this is an imagined PAL edition.', { s: 1.65, c: DIM, lh: 1.4 }),
]));

const S = JSON.parse(fs.readFileSync(OUT, 'utf8'));
S.manual = { title: 'Night Raid', serial: 'SLPM 87048', theme: 'localised', pw: '119', ph: '119', trim: true, accent: GOLD, accent2: NAVY, pages: P };
S.images.manual = { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg',
  pages: { 'nr:streaks': A + 'original/streaks.png', 'nr:cold': A + 'original/nebula-cold.png', 'nr:nebula': A + 'nebula.png', 'nr:logo': A + 'original/logo.png', title: A + 'launchbox/title.jpg',
    jpfront: A + 'psxdc/F-ALL.jpg', jpdisc: A + 'psxdc/D-ALL.jpg', ...Object.fromEntries([1, 3, 5, 6, 10, 11, 13].map(i => [`ss${i}`, A + `psxdc/ss${i}.jpg`])) } };
fs.writeFileSync(OUT, JSON.stringify(S, null, 2) + '\n');
console.log(`${P.length} pages → ${OUT}`);
