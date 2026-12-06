// Writes Zanac × Zanac's manual, “Head to tail” (Jake's pick, 6 December 2026; research/zanac-x-zanac.md, Manual
// concepts 1): 32 pages at 119 × 119 mm, two manuals bound back to back.
// From the front cover it is Zanac, 1986: cream stock, two inks (blue and red), squared type, the playfield as a grid.
// Turn the book over and upside down and the back cover is the front of Zanac Neo, 2001: black, chrome and teal. Each
// half runs fifteen pages to the centre spread, where the two halves meet upside down to each other and the red × of
// the title crosses the fold (the × is the same shape either way up, so each half draws its own half of it).
// The folio is a year. From the 1986 cover the pages count 1986, 1987 … 2000; from the 2001 cover they count 2001,
// 2000 … 1987. Each year carries one line of Compile's history at the foot, and a time bar marks where you are.
// Pages of the 2001 half set flip: true and are designed the right way up; the renderer turns them over.
// Gameplay facts: games/zanac-x-zanac/sources.md (Wikipedia, Impress Game Watch, the box) or ASSUMED there.
// Run: node scripts/prep/zanac-x-zanac/manual-head-to-tail.mjs
import fs from 'fs';

const W = 119, A = 'art/', SLUG = 'zanac-x-zanac', LAST = 31;
const ORB = 'Orbitron,"Share Tech",sans-serif', ST = '"Share Tech",Archivo,sans-serif', MONO = '"Share Tech Mono","Courier New",monospace', SANS = 'Archivo,"Roboto Condensed",sans-serif';
// the two halves' inks
const OLD = { ground: '#f1e9d2', ink: '#1f3f9a', text: '#1c2550', soft: '#5a6390', red: '#d6332b', rule: 'rgba(31,63,154,.35)', grid: 'rgba(31,63,154,.11)', panel: 'rgba(31,63,154,.07)', head: ORB, body: ST, frame: '#1f3f9a' };
const NEO = { ground: '#05070c', ink: '#e9eef7', text: '#c5cedc', soft: '#7f8aa0', red: '#ff3b2f', rule: 'rgba(120,210,205,.35)', grid: null, panel: 'rgba(95,208,200,.08)', head: ORB, body: SANS, frame: '#5fd0c8', teal: '#5fd0c8' };
let C = OLD, RIGHT = true, YEAR = 1986;

// Compile, one line a year (sources.md, Folio)
const HISTORY = {
  1986: 'Zanac on the MSX in July, then the Disk System in November',
  1987: 'Zanac EX on the MSX2; Zanac reaches America on cartridge',
  1988: 'Aleste on the Master System; Disc Station begins on the MSX',
  1989: 'Gunhed, known abroad as Blazing Lazers, on the PC Engine',
  1990: 'Gun-Nac on the Famicom; MUSHA on the Mega Drive',
  1991: 'Spriggan on the PC Engine CD; Puyo Puyo’s debut on the MSX',
  1992: 'Puyo Puyo in the arcades; Robo Aleste on the Mega-CD',
  1993: 'Super Puyo Puyo on the Super Famicom',
  1994: 'Puyo Puyo Tsu in the arcades',
  1995: 'Puyo Puyo Tsu on the Saturn',
  1996: 'Puyo Puyo Sun in the arcades; a fan festival at Makuhari Messe',
  1997: 'Puyo Puyo Sun on the Saturn',
  1998: 'Compile files for rehabilitation in March',
  1999: 'Puyo Puyo~n on the Dreamcast',
  2000: 'Puyo Puyo Box on the PlayStation',
  2001: 'Zanac × Zanac on the PlayStation, 29 November',
};

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.45, f: C.body, c: C.text, lh: 1.4, wt: 400, bc: C.red, ...o });
const cap = (x, y, w, text, o = {}) => T(x, y, w, text, { f: MONO, s: 1.6, c: C.soft, ls: .12, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c, lw = .25, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c: c || C.rule, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const poly = (pts, o = {}) => ({ t: 'poly', pts, ...o });
const print = (src, x, y, w, h, c, o = {}) => [img(src, x, y, w, h, { frame: [C.frame, .4], ...o }), ...(c ? [cap(x, y + h + 1.1, w, c.toUpperCase(), { s: 1.35 })] : [])];
// the margins of the page as read: outer 9 mm, inner 11 mm
const ML = () => (RIGHT ? 11 : 9), MW = 99;
// a numbered chip: a rounded tile with its numeral (drawn for the book, not the sprite)
const chip = (x, y, s, n, col) => [box(x, y, s, s, { fill: col, r: s * .22 }), box(x + s * .1, y + s * .1, s * .8, s * .8, { stroke: 'rgba(255,255,255,.55)', lw: .2, r: s * .16 }),
  T(x, y + s * .2, s, String(n), { f: ORB, wt: 900, s: s * .58, c: '#fff', a: 'center', lh: 1 })];

function background() {
  const b = [box(-4, -4, W + 8, W + 8, { fill: C.ground })];
  if (C === OLD) for (let v = 0; v <= W; v += 5) b.push(line(v, -4, v, W + 4, C.grid, .12), line(-4, v, W + 4, v, C.grid, .12));
  else b.push(box(-4, -4, W + 8, 30, { grad: { to: 'b', stops: [[0, 'rgba(60,170,170,.22)'], [1, 'rgba(60,170,170,0)']] } }));
  return b;
}
// the folio: the year in the outer corner, Compile's line for that year, and the time bar from 1986 to 2001
function folio() {
  const y = 108.6, x0 = ML(), bar0 = RIGHT ? x0 : x0 + 22, bar1 = RIGHT ? x0 + MW - 22 : x0 + MW, step = (bar1 - bar0) / 15, at = bar0 + (YEAR - 1986) * step;
  const out = [line(bar0, y, bar1, y, C.rule, .3)];
  for (let i = 0; i <= 15; i++) out.push(line(bar0 + i * step, y - (i % 5 ? .6 : 1.1), bar0 + i * step, y + (i % 5 ? .6 : 1.1), C.rule, .2));
  out.push(poly([[at, y - 1.6], [at + 1.4, y], [at, y + 1.6], [at - 1.4, y]], { fill: C.red }));
  out.push(cap(bar0 - 4, y + 1.8, 8, '1986', { a: 'center', s: 1.15 }), cap(bar1 - 4, y + 1.8, 8, '2001', { a: 'center', s: 1.15 }));
  out.push(T(RIGHT ? x0 + MW - 20 : x0, y - 3.6, 20, String(YEAR), { f: ORB, wt: 900, s: 4.6, c: C.ink, a: RIGHT ? 'right' : 'left', lh: 1 }));
  out.push(cap(bar0, y - 4.2, bar1 - bar0, HISTORY[YEAR], { a: RIGHT ? 'left' : 'right', s: 1.45, c: C.soft }));
  return out;
}
const head = (sec, title) => { const x = ML();
  return [cap(x, 6.2, 60, C === OLD ? 'ZANAC · 1986' : 'ZANAC NEO · 2001', { s: 1.45, c: C.soft }), cap(x + MW - 60, 6.2, 60, sec, { s: 1.45, a: 'right', c: C.red }),
    line(x, 9.2, x + MW, 9.2, C.rule, .3), T(x, 11.6, MW, title, { f: C.head, wt: 900, s: 5.6, c: C.ink, lh: 1, ls: .25 }),
    box(x, 18.6, 14, .8, { fill: C.red })]; };
// a page: idx is its place in the booklet (0 the 1986 cover, 31 the 2001 cover); half 'old' or 'neo'
function page(idx, title, blocks) {
  const neo = idx >= 16; C = neo ? NEO : OLD; YEAR = neo ? 2002 - (31 - idx) : 1985 + idx;
  // as read: a left-hand page in the booklet is odd; the 2001 half is upside down, so its sides swap
  RIGHT = neo ? idx % 2 === 1 : idx % 2 === 0;
  const b = typeof blocks === 'function' ? blocks() : blocks;
  return { id: `p${String(idx).padStart(2, '0')}`, type: 'layout', title, ...(neo ? { flip: true } : {}), blocks: [...background(), ...b, ...folio()] };
}
const prose = (idx, sec, title, text, o = {}) => page(idx, title, () => { const x = ML(), sh = o.shots || [], tw = o.tw || (sh.length ? 56 : MW);
  return [...head(sec, title), ...(o.kicker ? [cap(x, 21.6, MW, o.kicker, { c: C.red, s: 1.6 })] : []),
    T(x, o.kicker ? 25.6 : 22.4, tw, text, { s: o.s || 2.45, h: o.h || 76 }),
    ...(sh[0] ? print(sh[0], x + 59, 23, 40, 30, o.cap || '', o.px ? { pixel: true } : {}) : []), ...(sh[1] ? print(sh[1], x + 59, 61, 40, 30, o.cap2 || '') : []),
    ...(o.extra ? o.extra(x) : [])]; });
const table = (x, y, w, cols, rows, o = {}) => ({ t: 'table', x, y, w, cols, rows, s: 2.2, rh: 6, head: true, hf: C === OLD ? C.ink : '#1a2a3a', hc: C === OLD ? C.ground : C.teal, fills: [C.panel, 'rgba(0,0,0,0)'], c: C.text, line: C.rule, f: C.body, ...o });

// the centre spread: a red chevron whose point is on the fold, so the two pages make the ×, and the years in its arms
function crossing(idx, years, note) {
  return page(idx, 'The crossing', () => { const x = ML(), apex = [W + .01, 59.5], th = 5.4;
    const arm = (y0) => poly([[-4, y0 - th / 2], [-4, y0 + th / 2], [apex[0], apex[1] + th / 2 * (y0 < 59.5 ? 1 : -1) * .2], [apex[0], apex[1] - th / 2 * (y0 < 59.5 ? 1 : -1) * .2]], { fill: C.red, alpha: .92 });
    const out = [arm(-1), arm(120)];
    out.push(T(x, 37, 60, 'The crossing', { f: ORB, wt: 900, s: 5.2, c: C.ink, lh: 1 }), T(x, 44, 46, note, { s: 2, lh: 1.34, h: 16 }));
    years.forEach(([yr, t], i) => { const yy = 57 + i * 5, xx = x + 4 + Math.abs(i - (years.length - 1) / 2) * 7.5;
      out.push(T(xx, yy, 14, String(yr), { f: ORB, wt: 900, s: 2.8, c: C.red, lh: 1 }), T(xx + 13, yy + .2, 40, t, { s: 1.9, lh: 1.25, h: 4 })); });
    return out; });
}

// the 2001 half as read, from its cover: the year each page carries
const NEO_ORDER = [['Welcome back', 2001], ['Contents', 2000], ['ProjectZANAC', 1999], ['Controls', 1998], ['Reading the screen', 1997], ['The ships', 1996], ['Sub-weapons', 1995], ['Charge and blast', 1994], ['Hit chains', 1993], ['Items', 1992], ['Ten stages', 1991], ['The pilots', 1990], ['Hints and tips', 1989], ['Behind the scenes', 1988], ['The crossing', 1987]];
export const SS = Array.from({ length: 16 }, (_, i) => `ss${i + 1}`);
const LEGAL = 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Zanac × Zanac © 2001 Compile. Zanac and Zanac Neo are trademarks of Compile. Zanac × Zanac was never released in Europe on the PlayStation: this is an imagined PAL edition.';

export function build() {
  const P = [];
  // ---------- ZANAC 1986 ----------
  P.push({ id: 'p00', type: 'cover', title: 'Cover', palCover: true, blocks: [] });
  P.push(prose(1, 'BEFORE YOU PLAY', 'Two books in one', 'This manual is two. From this cover it is **Zanac**, the 1986 original. Turn the book over and upside down, and the other cover is **Zanac Neo**, the new game of 2001. The two halves meet in the middle.\n\nThe page numbers are years. This half counts from 1986; the other counts back from 2001. Along the foot of every page, a line of Compile’s history for that year.\n\n**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If this applies to you or your family, see a doctor before playing. Stop at once if you feel dizzy or unwell.\n\nPlay in a well-lit room, sit well back from the screen and rest for 15 minutes every hour. Hold the disc by its edges and keep it in its case.', { s: 2.25, h: 82 }));
  const C86 = [['Two books in one', 1986], ['Contents', 1987], ['The System', 1988], ['Controls', 1989], ['Three versions', 1990], ['Power-ups', 1991], ['The game that watches you', 1992], ['Twelve areas', 1993], ['Score Trial and Edit', 1994], ['Hints', 1995], ['The makers', 1996], ['After Zanac', 1997], ['Your scores', 1998], ['Notes for this edition', 1999], ['The crossing', 2000]];
  const CNEO = NEO_ORDER.slice(2, 14);
  P.push(page(2, 'Contents', () => { const x = ML(); return [...head('BEFORE YOU PLAY', 'Contents'), cap(x, 21.4, MW, 'PAGES ARE YEARS · FIND THE YEAR AT THE FOOT', { s: 1.45, c: C.red }),
    ...C86.flatMap(([t, y], i) => { const yy = 25.4 + i * 4.35; return [T(x, yy, 60, t, { s: 2.2 }), line(x, yy + 3.4, x + 52, yy + 3.4, C.rule, .12), cap(x + 40, yy + .4, 12, String(y), { a: 'right', c: C.red, s: 1.8 })]; }),
    box(x + 57, 24, 42, 66, { stroke: C.rule, lw: .25 }), cap(x + 59, 26, 38, 'TURN OVER: ZANAC NEO', { s: 1.4, c: C.red }),
    ...CNEO.flatMap(([t, y], i) => { const yy = 30.4 + i * 4.8; return [T(x + 59, yy, 30, t, { s: 1.95 }), cap(x + 85, yy + .3, 12, String(y), { a: 'right', c: C.red, s: 1.6 })]; })]; }));
  P.push(prose(3, 'ZANAC', 'The System', 'Somewhere in space, an ancient weapon has woken: **the System**, a war machine left running long after anyone remembered why it was built. It is spreading, and it is coming.\n\nYou fly the **AFX-6502 Zanac**, a single fighter, through **twelve areas** to find the System and destroy it. At the end of each area waits a fortress, and every fortress must fall before its time runs out.\n\nThe System is not a simple machine. It watches you, and it learns.', { shots: ['ss16'], cap: 'Zanac, as it was', px: true, extra: x => [...chip(x + 59, 66, 9, 'Z', OLD.ink), cap(x + 71, 67.6, 28, 'AFX-6502 ZANAC\nONE SHIP AGAINST THE SYSTEM', { s: 1.45, lh: 1.5 })] }));
  const K86 = [['D-pad', 'Move your ship'], ['Square', 'Fire the main weapon (hold for rapid fire)'], ['Circle or Cross', 'Fire the special weapon'], ['R1', 'Special version only: the extra tricks of some special weapons'], ['Start', 'Pause']];
  P.push(page(4, 'Controls', () => { const x = ML(); return [...head('ZANAC', 'Controls'), cap(x, 21.4, MW, 'DUALSHOCK OR STANDARD CONTROLLER · TO CHECK IN THE GAME', { s: 1.45, c: C.red }),
    table(x, 25.4, MW, [.3, .7], [['Button', 'In Zanac'], ...K86], { rh: 6.6 }),
    T(x, 67, MW, 'The PlayStation version maps the Famicom’s two buttons to the PlayStation’s. Zanac Neo adds a charge shot; its controls are on the other side of this book, under 1998.', { s: 2.2, h: 14 }),
    box(x, 84, MW, 14, { fill: C.panel, stroke: C.rule, lw: .2 }), T(x + 3, 86, MW - 6, '**A main weapon and a special weapon.** You always have both. The main weapon fires straight ahead; the special weapon is whichever numbered power-up you took last.', { s: 2.05, lh: 1.35, h: 11 })]; }));
  P.push(page(5, 'Three versions', () => { const x = ML(); return [...head('ZANAC', 'Three versions'),
    T(x, 22.4, 52, 'Choose **Zanac** at the title screen and the game select appears, just as it does in the original.\n\n**Disk version.** The Family Computer Disk System game of 1986.\n\n**ROM version.** The cartridge game, with its harder **ROM Plus** setting.\n\n**Special version.** A hard new arrangement with a ship of its own. Several special weapons gain new tricks, worked with R1.\n\n**Score Trial.** Short stages for a high score (1994 in this book).', { s: 2.2, h: 76 }),
    ...print('jpback', x + 56, 23, 43, 37, 'The game select', { fit: 'cover', crop: [288, 55, 138, 118] }),
    cap(x + 56, 66, 43, 'FROM THE JAPANESE BOX', { s: 1.3 })]; }));
  P.push(page(6, 'Power-ups', () => { const x = ML(); return [...head('ZANAC', 'Power-ups'),
    T(x, 22.4, MW, '**Blue boxes** float down from the top of the screen. Each one powers up your **main weapon**: more shots, and faster. Lose a life and the power you had built up is lost with it.\n\nNumbered power-ups, **0 to 7**, give you a **special weapon**. There are eight, from shots that fire in a direction of your choosing, to shields, to shots that nothing can stop. Take a different number to switch weapons; take the **same number again** and the weapon you carry grows stronger.', { s: 2.25, h: 46 }),
    ...Array.from({ length: 8 }, (_, i) => chip(x + 2 + i * 12.2, 74, 9.4, i, i % 2 ? OLD.red : OLD.ink)).flat(),
    cap(x, 86, MW, 'EIGHT SPECIAL WEAPONS · SAME NUMBER AGAIN TO POWER UP', { a: 'center', s: 1.45 }),
    line(x + 6.7, 72, x + 6.7 + 7 * 12.2, 72, C.rule, .2, { dash: [.8, .8] })]; }));
  P.push(page(7, 'The game that watches you', () => { const x = ML(); return [...head('ZANAC', 'The game that watches you'),
    T(x, 22.4, MW, 'Zanac’s System has a secret: the **ALC**, its automatic level control. It keeps an eye on how you play, and answers in kind. Two decades before anyone talked about adaptive difficulty, Zanac was doing it.', { s: 2.3, h: 18 }),
    box(x, 44, 47, 44, { fill: C.panel, stroke: C.rule, lw: .2 }), box(x + 52, 44, 47, 44, { fill: C.panel, stroke: C.rule, lw: .2 }),
    T(x + 3, 46.5, 41, 'IT GETS HARDER', { f: ORB, wt: 900, s: 2.6, c: C.red, lh: 1 }), T(x + 55, 46.5, 41, 'IT EASES OFF', { f: ORB, wt: 900, s: 2.6, c: C.ink, lh: 1 }),
    T(x + 3, 52, 41, 'When you fire the main weapon a lot\n\nWhen you collect power-ups\n\nWhen you miss a fortress’s time limit', { s: 2.1, lh: 1.25, h: 33 }),
    T(x + 55, 52, 41, 'When you lose a life\n\nWhen you start a new area\n\nWhen you shoot down its reconnaissance planes', { s: 2.1, lh: 1.25, h: 33 }),
    cap(x, 92, MW, 'A CALM, CAREFUL GAME KEEPS THE SYSTEM CALM TOO', { a: 'center', s: 1.5, c: C.red })]; }));
  P.push(page(8, 'Twelve areas', () => { const x = ML(); return [...head('ZANAC', 'Twelve areas'),
    T(x, 22.4, MW, 'Twelve areas stand between you and the System. Each ends at a **fortress**: destroy it before the timer runs out, or fly on without its bonus. Clear the twelfth and the game is over.', { s: 2.3, h: 15 }),
    ...Array.from({ length: 12 }, (_, i) => { const cx = x + (i % 6) * 16.6, cy = 42 + Math.floor(i / 6) * 22; return [box(cx, cy, 14.6, 18, { stroke: C.ink, lw: .3, fill: i === 11 ? 'rgba(214,51,43,.12)' : C.panel }), T(cx, cy + 3, 14.6, String(i + 1).padStart(2, '0'), { f: ORB, wt: 900, s: 4.4, c: i === 11 ? C.red : C.ink, a: 'center', lh: 1 }), cap(cx, cy + 11.5, 14.6, i === 11 ? 'SYSTEM' : 'AREA', { a: 'center', s: 1.3 }), box(cx + 5.3, cy + 14.2, 4, 2, { fill: i === 11 ? C.red : C.ink, r: .4 })]; }).flat(),
    cap(x, 88.5, MW, '■ A FORTRESS AT THE END OF EVERY AREA', { s: 1.45 })]; }));
  P.push(prose(9, 'ZANAC', 'Score Trial and Edit', '**Score Trial** runs from the first area of the ROM version to the final fortress at its fourth level: eighteen short stages, from fairly easy to superhuman. Play them one at a time and chase the best score on each.\n\n**Edit mode** opens once certain conditions are met. In it you can change how many enemies and shots share the screen, how accurately the enemy aims, your special weapon type, the map, how enemies move, and whether destroying a fortress early earns a time bonus.', { kicker: 'EXTRAS', extra: x => Array.from({ length: 18 }, (_, i) => box(x + i * 5.5, 86, 4.4, 4.4, { fill: i < 6 ? C.ink : i < 12 ? 'rgba(31,63,154,.45)' : C.red, r: .5 })).concat([cap(x, 92, MW, 'EIGHTEEN STAGES · EASY TO SUPERHUMAN', { s: 1.45 })]), h: 58 }));
  P.push(prose(10, 'ZANAC', 'Hints', '**Keep it calm.** The System answers how you play. Fire when you need to, not all the time, and it sends fewer against you.\n\n**Mind the clock.** A fortress missed on time makes the System angrier. Get to its core quickly.\n\n**Choose a weapon and stay with it.** Taking the same number again is how a special weapon grows.\n\n**Shoot the scouts.** Bringing down its reconnaissance planes eases the System off.', { s: 2.4, h: 76 }));
  P.push(page(11, 'The makers', () => { const x = ML(); return [...head('ZANAC', 'The makers'),
    T(x, 22.4, MW, 'Zanac was made at Compile in Hiroshima and published in Japan by Pony Canyon. It came out on the **MSX** in July 1986 and on the **Family Computer Disk System** that November, then on cartridge, and FCI brought it to America in 1987.', { s: 2.25, h: 22 }),
    table(x, 46, MW, [.42, .58], [['Role', 'Name'], ['Design', 'Masamitsu Niitani'], ['Design and art', 'Kōji “Janus” Teramoto'], ['Design and programming', 'Takayuki “Jemini” Hirono'], ['Programming', 'Masamitsu Niitani'], ['Music', 'Masatomo Miyamoto']], { rh: 6.4 }),
    T(x, 88, MW, 'Fifteen years later, Hirono came back to produce Zanac Neo.', { s: 2.2, c: C.red, h: 8 })]; }));
  P.push(prose(12, 'ZANAC', 'After Zanac', 'Zanac’s makers went on to some of the best shooters of their day: **Aleste**, **Gunhed** (Blazing Lazers), **Gun-Nac**, **MUSHA**, **Spriggan** and **Robo Aleste**. And in 1991 Compile made a puzzle game called **Puyo Puyo**, which became its biggest success of all.\n\nRead the foot of each page in this half and the years tell the rest. By 2001 Compile was in trouble, and Zanac × Zanac would be its last shooter.', { kicker: '1986 TO 2001', s: 2.4 }));
  P.push(page(13, 'Your scores', () => { const x = ML(); return [...head('ZANAC', 'Your scores'), T(x, 22, MW, 'Write them down. The System will not remember for you.', { s: 2.2, c: C.soft }),
    table(x, 28, MW, [.3, .2, .3, .2], [['Version', 'Area', 'Score', 'Date'], ...['Disk', 'Disk', 'ROM', 'ROM', 'ROM Plus', 'Special', 'Special', 'Score Trial', 'Score Trial', 'Edit'].map(v => [v, '', '', ''])], { rh: 6.3, s: 2.05 })]; }));
  P.push(prose(14, 'ZANAC', 'Notes for this edition', 'This box follows Compile’s 2001 Japanese release with only its words put into English. The front, the back and the disc are as Compile printed them; under the logo, the katakana reading of the title has become a line for the anniversary.\n\nThe words on the back are our translation of the Japanese. The controls in this manual have still to be checked against the game.\n\nThis manual is new: two books bound back to back, one for each game on the disc, so the box carries both eras. The inlay under the disc is the 1986 game.', { s: 2.35 }));
  P.push(crossing(15, [[1986, 'Zanac, MSX and Disk System'], [1988, 'Aleste'], [1990, 'Gun-Nac and MUSHA'], [1991, 'Puyo Puyo begins'], [1992, 'Robo Aleste'], [1994, 'Puyo Puyo Tsu']], 'Fifteen years from one Zanac to the other. This half has walked them forwards; the other half walks them back. Here, at the fold, the two books cross.'));
  // ---------- ZANAC NEO 2001 (upside down) ----------
  P.push(crossing(16, [[2001, 'Zanac × Zanac'], [2000, 'Puyo Puyo Box'], [1999, 'Puyo Puyo~n'], [1998, 'Compile in trouble'], [1997, 'Puyo Puyo Sun'], [1996, 'A festival for the fans']], 'Fifteen years back from Zanac Neo to the game it grew from. Turn the book over and the other half carries on from 1986.'));
  P.push(prose(17, 'NEO', 'Behind the scenes', 'Zanac × Zanac came out in Japan on **29 November 2001**, for Zanac’s fifteenth anniversary. It was produced by **Takayuki Hirono**, who had worked on the original, with the original team. It was shown that summer at Tokyo Character Show 2001.\n\nIt was first planned as a two-disc set, and Zanac Neo’s story and characters were written for it but appear almost nowhere in the game. It was Compile’s last shooter; after the company’s bankruptcy no one took it over and copies became rare. It returned on the PlayStation Store’s Game Archives on 28 July 2010. It never came to Europe.', { s: 2.25, shots: ['jpfront'], cap: 'The 2001 Japanese front', h: 80 }));
  P.push(prose(18, 'NEO', 'Hints and tips', 'For a first run, take **Knife-Edge**. Its 0, 3 and 7 are the sub-weapons to lean on.\n\nTaking a chip or an item makes you **invincible** for a few seconds: long enough to cancel shots.\n\nSave a charge for a crowd: **chain explosions score double**.\n\nChasing a long Hit chain? Sweep the whole screen. **Ground targets count.**\n\nFighting a long boss? Pick up sub-weapon items in **blast mode** to keep it going.', { s: 2.4, shots: ['ss13', 'ss8'], cap: 'In the clouds', cap2: 'A core to crack' }));
  P.push(prose(19, 'NEO', 'The pilots', 'Zanac Neo has a whole cast that the game itself hardly shows. Its three pilots appear only as shadows on the loading screens and in the staff roll:\n\n**Hokuto Yūki**\n**Noa Clonebit**\n**Myctness Ikstess**\n\nTheir story was written for a two-disc Zanac × Zanac that never happened. These are their names as we have them; their faces stay in the dark.', { kicker: 'THE CAST THAT NEVER APPEARS', tw: 56, extra: x => [0, 1, 2].map(i => [box(x + 60 + i * 13.4, 30, 11.4, 15, { fill: '#0d1420', stroke: C.rule, lw: .2 }), poly([[x + 62.5 + i * 13.4, 45], [x + 62.5 + i * 13.4, 41], [x + 64 + i * 13.4, 37.5], [x + 65.7 + i * 13.4, 36.6], [x + 67.4 + i * 13.4, 37.5], [x + 68.9 + i * 13.4, 41], [x + 68.9 + i * 13.4, 45]], { fill: '#1d2a3c' }), { t: 'poly', pts: Array.from({ length: 24 }, (_, j) => [x + 65.7 + i * 13.4 + 2.1 * Math.cos(j / 24 * 6.283), 34 + 2.5 * Math.sin(j / 24 * 6.283)]), fill: '#1d2a3c' }]).flat().concat([cap(x + 60, 47, 40, 'NAMES TO CHECK IN THE STAFF ROLL', { s: 1.3 })]), h: 70 }));
  P.push(page(20, 'Ten stages', () => { const x = ML(); return [...head('NEO', 'Ten stages'),
    T(x, 22.4, 46, 'Zanac Neo starts at **stage 0** and runs to **stage 9**: ten stages through asteroid fields, over cloud and desert, and into the System’s own fortresses.\n\nEarly stages are kind. It gets harder as you go, and harder still if you play well: like the original, it watches you.', { s: 2.1, h: 30 }),
    ...Array.from({ length: 10 }, (_, i) => { const yy = 96 - i * 4.6; return [box(x, yy, 46, 3.6, { fill: i % 2 ? 'rgba(95,208,200,.1)' : 'rgba(95,208,200,.18)' }), T(x + 1.5, yy + .7, 30, `STAGE ${i}`, { f: MONO, s: 1.7, c: i === 9 ? C.red : C.teal, lh: 1 })]; }).flat(),
    ...['ss5', 'ss11', 'ss15', 'ss14'].flatMap((s, i) => print(s, x + 50 + (i % 2) * 25, 23 + Math.floor(i / 2) * 26, 23, 17.25, ['Asteroids', 'Above the clouds', 'The desert fortress', 'The city'][i]))]; }));
  P.push(page(21, 'Items', () => { const x = ML(); const it = [['P', 'Power Chip', 'Powers up your main weapon, step by step, from a single slow shot to three streams of fire.', '#2346b4'], ['3', 'Orange item', 'Keeps its number. Take it to switch to that sub-weapon, or to level it up.', '#e07a1c'], ['5', 'Green item', 'Counts from 0 to 7. Take it and your sub-weapon goes up a level; shoot it and it counts on from two numbers back.', '#3a9a3a'], ['?', 'Cargo', 'Drops in from the depths and hovers for a few seconds before flying off. Take its item, or shoot it down and catch the item as it falls.', '#59606c']];
    return [...head('NEO', 'Items'), ...it.flatMap(([n, t, d, col], i) => { const yy = 23 + i * 19; return [...chip(x, yy, 11, n, col), T(x + 15, yy, 84, t, { f: ORB, wt: 900, s: 2.8, c: C.ink, lh: 1 }), T(x + 15, yy + 4.6, 84, d, { s: 2.15, lh: 1.32, h: 12 })]; })]; }));
  P.push(page(22, 'Hit chains', () => { const x = ML(); return [...head('NEO', 'Hit chains'),
    T(x, 22.4, 56, 'Destroy two or more targets in a row before any escape off the screen, and a **Hit counter** appears at the top left. Keep destroying everything that comes, enemies, blocks, cargo and ground targets alike, and it climbs from 002 all the way to **999**.\n\nEvery target in a chain adds its bonus to a running total. The counter stops at 999; the bonus never does.\n\nLet a target escape and the chain breaks. Lose a life and it lives on, if you destroy the next target in time.', { s: 2.15, h: 76 }),
    ...['002', '010', '050', '200', '999'].flatMap((n, i) => [T(x + 60, 24 + i * 13, 39, n, { f: ORB, wt: 900, s: 3.4 + i * .9, c: i === 4 ? C.red : C.ink, lh: 1 }), cap(x + 60, 30 + i * 13 + i * .6, 39, i === 4 ? 'AND STILL COUNTING' : 'HITS', { s: 1.3 })])]; }));
  P.push(page(23, 'Charge and blast', () => { const x = ML(); return [...head('NEO', 'Charge and blast'),
    T(x, 22.4, MW, 'Press **Triangle** or **R1** and your ship glows white and fires a ball of energy. It wipes out every enemy shot and breaks through enemies until it fades. Enemies it destroys explode and set off those around them: **a chain explosion scores double**.\n\n**Hold** the button with at least one bar charged for **blast mode**. Your main weapon becomes a band of fire, your sub-weapon turns green, and both destroy enemy shots. The gauge drains as you go; take sub-weapon items to keep it going.', { s: 2.2, h: 46 }),
    cap(x, 74, MW, 'THE GAUGE · LOWER LEFT OF THE SCREEN', { s: 1.4, c: C.teal }),
    box(x, 78, 60, 6, { stroke: C.teal, lw: .3, r: 1 }), box(x + 1, 79, 28.6, 4, { fill: C.teal, r: .6 }), box(x + 30.4, 79, 14, 4, { fill: 'rgba(95,208,200,.45)', r: .6 }),
    T(x + 63, 78.6, 36, 'Fills over time, and by one bar for each sub-weapon item', { s: 1.9, lh: 1.25, h: 8 }),
    ...[['ONE BAR', 'A charge shot'], ['TWO BARS', 'A wider, stronger blast'], ['HOLD', 'Blast mode, while it lasts']].flatMap(([k, v], i) => [cap(x + i * 33.5, 89, 32, k, { c: C.red, s: 1.5 }), T(x + i * 33.5, 92, 32, v, { s: 1.95, h: 6 })])]; }));
  const KNIFE = ['Reverse Cannon|Fires against the D-pad', 'Wind Crusher|A weaving shot that passes through', 'Reflector|Soaks up shots and fires them back', 'Neo Circular α|Orbs circle your ship', 'Drill Missile|Drills into its target', 'Divide Cannon|Bursts into a fan of beams', 'Blast Bomb|Slow, but a huge blast', 'Hyper Velocity|A blade that sweeps wide'];
  P.push(page(24, 'Sub-weapons', () => { const x = ML(); return [...head('NEO', 'Sub-weapons'),
    T(x, 22.4, MW, 'Every ship carries eight sub-weapons, numbered 0 to 7, and each ship’s eight are its own. Take an item to switch; take the same number again to power it up, from level 0 to a top level of between 2 and 6. Each keeps its level when you switch away. Lose a life and they all go back to 0. Knife-Edge’s eight:', { s: 2.15, h: 20 }),
    ...KNIFE.flatMap((k, i) => { const [n, d] = k.split('|'), cx = x + (i % 2) * 51, cy = 45 + Math.floor(i / 2) * 13.4; return [...chip(cx, cy, 8.6, i, '#e07a1c'), T(cx + 11, cy + .3, 39, n, { f: ORB, wt: 700, s: 2.2, c: C.ink, lh: 1 }), T(cx + 11, cy + 3.8, 39, d, { s: 1.95, h: 6 })]; })]; }));
  P.push(page(25, 'The ships', () => { const x = ML(); const sh = [['AFX-68030', 'Knife-Edge', 'Red. ProjectZANAC’s first ship: the fastest, the easiest for Hit chains, and right for any pilot.', '#d9332b'], ['AFX-80586', 'Scar-Face', 'Blue. A next-generation all-rounder, a little slower, with strong weapons that have quirks. For experts.', '#2b6fd6'], ['AFX-3000R', 'Hammer-Duke', 'Green. Built to break through: a new engine, about half Knife-Edge’s speed, weapons that pierce and lock on.', '#3e9a3a'], ['AFX-6502FC', 'FC-Custom', 'Grey. The first Zanac itself. No charge or blast mode, but every sub-weapon cancels shots. Clear Zanac Neo with a Family Computer Zanac save on your memory card to fly it.', '#7a808a']];
    return [...head('NEO', 'The ships'), ...print('ss1', x + 59, 22.6, 40, 30, 'Player select'),
      ...sh.flatMap(([c2, n, d, col], i) => { const yy = 22.4 + i * 21.4, w = i < 2 ? 56 : MW; return [box(x, yy, 1.4, 17, { fill: col }), cap(x + 3.4, yy, 30, c2, { s: 1.4, c: col }), T(x + 3.4, yy + 2.6, w - 4, n, { f: ORB, wt: 900, s: 3.2, c: C.ink, lh: 1 }), T(x + 3.4, yy + 7.4, w - 4, d, { s: 2.05, lh: 1.3, h: 11 })]; })]; }));
  P.push(page(26, 'Reading the screen', () => { const x = ML(); const ix = x, iy = 23, iw = 64, ih = 48;
    const tag = (fx, fy, tx, ty, t) => [line(ix + fx * iw, iy + fy * ih, tx, ty, C.teal, .25), box(ix + fx * iw - .8, iy + fy * ih - .8, 1.6, 1.6, { fill: C.red, r: .8 }), T(tx + (tx > ix + iw ? 1 : -31), ty - 1.2, 30, t, { s: 1.9, lh: 1.2, a: tx > ix + iw ? 'left' : 'right', h: 7 })];
    return [...head('NEO', 'Reading the screen'), ...print('ss10', ix, iy, iw, ih, ''),
      ...tag(.32, .07, ix + iw + 3, 26, '**Score**'), ...tag(.82, .1, ix + iw + 3, 36, '**Hit counter**, with the chain’s running bonus'), ...tag(.62, .55, ix + iw + 3, 50, '**Sub-weapon item**: its number shows which'), ...tag(.15, .96, ix + iw + 3, 64, '**Charge gauge**, lower left'),
      T(x, 76, MW, 'Watch the gauge. A full bar is a way out of any crowd; two bars is a way through it.', { s: 2.2, h: 12 })]; }));
  const KNEO = [['D-pad', 'Move'], ['Square', 'Main weapon'], ['Circle or Cross', 'Sub-weapon'], ['Triangle or R1', 'Charge shot; hold for blast mode'], ['Start', 'Pause']];
  P.push(page(27, 'Controls', () => { const x = ML(); return [...head('NEO', 'Controls'),
    table(x, 23, MW, [.34, .66], [['Button', 'In Zanac Neo'], ...KNEO], { rh: 6.6 }),
    T(x, 66, MW, 'The sub-weapon and charge buttons are as the Japanese manual’s sources give them. The main weapon, the D-pad and Start are still to be checked in the game.', { s: 2.1, c: C.soft, h: 12 }),
    box(x, 82, MW, 14, { fill: C.panel, stroke: C.rule, lw: .2 }), T(x + 3, 84, MW - 6, '**One or two players.** Records save to a memory card with 1 free block. An analogue controller works too.', { s: 2.1, h: 10 })]; }));
  P.push(page(29, 'Contents', () => { const x = ML(); return [...head('ZANAC NEO', 'Contents'), cap(x, 21.4, MW, 'THIS HALF COUNTS BACK FROM 2001', { s: 1.45, c: C.red }),
    ...NEO_ORDER.flatMap(([t, y], i) => { const yy = 25.4 + i * 4.6; return [T(x, yy, 70, t, { s: 2.25 }), line(x, yy + 3.5, x + MW, yy + 3.5, C.rule, .12), cap(x + 70, yy + .4, 29, String(y), { a: 'right', c: C.red, s: 1.9 })]; })]; }));
  P.push(prose(28, 'NEO', 'ProjectZANAC', 'Long ago, humanity barely drove off **the System**, a war machine left adrift in space that had run out of control. But the System it destroyed was only one small part. The rest had multiplied, and for thirty years the attacks went on.\n\nThen a pilot chased down the unit one System used to send its data, and decoded its signals. They led to the **core System**, the first one ever made. Destroy it, and every other System stops.\n\nThe core outclasses them all. Everything rides on the ZANAC squadron and the three new fighters of **ProjectZANAC**.', { kicker: 'FIFTEEN YEARS ON', shots: ['ss6', 'ss7'], cap: 'Into deep space', cap2: 'The System’s works', h: 78 }));
  P.push(prose(30, 'NEO', 'Welcome back', 'You are reading the other half of this book: **Zanac Neo**, the new game made for Zanac’s fifteenth anniversary, with four ships, eight sub-weapons each, a charge shot, blast mode and Hit chains up to 999.\n\nThe page numbers here are years, counting back from 2001. Turn the book over for the original, Zanac, 1986. The two halves meet at the centre.\n\nAt the title screen, choose **Zanac Neo**, then your ship.', { kicker: 'ZANAC NEO · 2001', shots: ['ss2'], cap: 'Stage 0', extra: x => [T(x + 59, 63, 40, 'ZANAC × ZANAC', { f: ORB, wt: 900, s: 3, c: C.red, lh: 1 }), T(x + 59, 68, 40, '1986 × 2001', { f: MONO, s: 2, c: C.teal })], h: 70 }));
  // the back page: Zanac Neo's own front cover, upside down, with the PAL panel
  P.push({ id: 'p31', type: 'back', title: 'Zanac Neo cover', palCover: true, flip: true, coverArt: 'neo-cover', blocks: [] });
  return P.sort((a, b) => a.id.localeCompare(b.id));
}

export function write() {
  const P = build();
  // the Neo contents (idx 28) lists the years the pages carry; check them against the built pages
  const yearOf = idx => (idx >= 16 ? 2002 - (31 - idx) : 1985 + idx);
  const titles = Object.fromEntries(P.map((p, i) => [p.title, yearOf(i)]));
  const pages = { neo: A + 'original/logo.png', 'neo-cover': A + 'original/manual-2001.png', jpfront: A + 'launchbox/front.jpg', jpback: A + 'launchbox/back.jpg', z86: A + 'original/zanac86-blue.png', ...Object.fromEntries(SS.map(k => [k, `${A}psxdc/${k}.jpg`])) };
  const OUT = `games/${SLUG}/settings.json`, doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  doc.manual = { title: 'Zanac × Zanac', serial: 'SLPS 03354', theme: 'localised', pw: '119', ph: '119', trim: true, accent: '#d6332b', accent2: '#1f3f9a', notes: 'Head to tail: two manuals back to back; the 2001 half is printed upside down.', pages: P };
  doc.images = { ...doc.images, manual: { cover: A + 'original/manual-1986.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg', pages } };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`${OUT}: ${P.length} pages`, titles['ProjectZANAC'], titles['Behind the scenes']);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) write();
