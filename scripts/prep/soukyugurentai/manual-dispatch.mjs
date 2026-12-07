// Writes Terra Diver: Oubu Sortie's manual, the “Soukyugurentai Squadron Operating Manual” (research/soukyugurentai.md;
// Jake: “take your best recommendations”, 7 December 2026): 16 pages at 119 × 119 mm, free layout.
// The one idea: the manual is a Jinsei internal document. The game is a megacorp's private air force, its box back is a
// company bulletin with staff records and its cut-scenes are captioned 映像資料 (“footage on file”), so every page is a
// memo: the company header, a document number, a row of approval seals, the page title over a rule in the colour of
// one of the four craft, and a filing line at the foot. Pilots are staff ID cards, the craft an asset register, the
// enemies a competitor intelligence file and Special Mode a classified annex for the Oubu.
// Gameplay facts: games/soukyugurentai-original/sources.md, or ASSUMED there (controls, scoring detail).
// Run: node scripts/prep/soukyugurentai/manual-dispatch.mjs (or npm run prep:soukyugurentai)
import fs from 'fs';

const W = 119, A = '../soukyugurentai/art/', OUT = 'games/soukyugurentai-original/settings.json', N = 16;
const BODY = 'Barlow,"Libre Franklin",sans-serif', COND = '"Barlow Condensed",Barlow,sans-serif', MONO = '"Share Tech Mono","Courier New",monospace';
const C = { paper: '#f3f0e8', ink: '#17171a', text: '#2a2a2e', soft: '#6d6a64', rule: '#c9c3b6', panel: '#e7e2d6', red: '#c8231b', black: '#101012', green: '#3d7f3a', term: '#9fe08a' };
const CRAFT = { toryu: '#d1372a', shiden: '#3a5fc8', houga: '#4c9a3a', oubu: '#e3a417' };
const TONES = [CRAFT.oubu, CRAFT.toryu, CRAFT.shiden, CRAFT.houga];

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.45, f: BODY, c: C.text, lh: 1.38, wt: 400, bc: C.ink, ...o });
const cap = (x, y, w, text, o = {}) => T(x, y, w, text, { f: MONO, s: 1.6, c: C.soft, ls: .1, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c = C.rule, lw = .25, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const ring = (cx, cy, r, o = {}) => ({ t: 'poly', pts: Array.from({ length: 72 }, (_, i) => [cx + r * Math.cos(i / 72 * 2 * Math.PI), cy + r * Math.sin(i / 72 * 2 * Math.PI)]), ...o });
const fig = (src, x, y, w, h, c, o = {}) => [img(src, x, y, w, h, { frame: [C.ink, .35], ...o }), ...(c ? [cap(x, y + h + 1.1, w, c.toUpperCase(), { s: 1.35 })] : [])];

// a red company seal, as stamped in an approval box
const seal = (cx, cy, r, word = 'JINSEI') => [ring(cx, cy, r, { stroke: C.red, lw: .32, alpha: .85 }), cap(cx - r, cy - .75, 2 * r, word, { a: 'center', s: r * .5, c: C.red, ls: 0 })];
// the approval row: three boxes, the last two stamped
const approvals = (x, y) => ['ISSUED', 'CHECKED', 'APPROVED'].flatMap((t, i) => { const bx = x + i * 8.2;
  return [box(bx, y, 8.2, 9, { stroke: C.ink, lw: .2 }), line(bx, y + 2.6, bx + 8.2, y + 2.6, C.ink, .15), cap(bx, y + .6, 8.2, t, { a: 'center', s: 1.05, c: C.ink, ls: .02 }),
    ...(i ? seal(bx + 4.1, y + 5.8, 2.6) : [cap(bx, y + 4.6, 8.2, 'Corp.\nSecurity', { a: 'center', s: 1.15, f: BODY, c: C.ink, lh: 1.1, ls: 0 })])]; });
const ox = n => n % 2 === 1 ? 9 : 10;
const head = (n, doc, title) => { const x = ox(n), col = TONES[n % 4];
  return [box(-4, -4, W + 8, 11, { fill: C.black }), cap(x, 3.7, 80, 'JINSEI HEAVY INDUSTRIES CO., LTD. · ORBITAL DIVISION · DEFENCE SECTION 2', { s: 1.4, c: '#d9d4c8' }),
    cap(x + 60, 3.7, 40, 'INTERNAL ONLY', { a: 'right', s: 1.4, c: C.term }),
    cap(x, 10.2, 74, `DOC. SOQ-026-${String(n).padStart(2, '0')} · ${doc}`, { s: 1.45 }),
    T(x, 13.6, 74, title, { f: COND, wt: 800, s: 6.6, c: C.ink, lh: 1 }), box(x, 21.4, 74, .8, { fill: col }),
    ...approvals(x + 75.4, 9.6)]; };
const foot = n => { const x = ox(n), odd = n % 2 === 1;
  return [line(x, 109.2, x + 100, 109.2, C.ink, .3), cap(odd ? x : x + 30, 110.3, 70, 'FILE SOQ-026 · DO NOT REMOVE FROM THE HANGAR', { s: 1.3, a: odd ? 'left' : 'right' }),
    cap(odd ? x + 70 : x, 110, 30, `PAGE ${String(n + 1).padStart(2, '0')} / ${N}`, { s: 1.8, c: C.ink, a: odd ? 'right' : 'left' })]; };
const page = (n, title, blocks, type = 'layout') => ({ id: `p${String(n).padStart(2, '0')}`, type, title, blocks: [box(-4, -4, W + 8, W + 8, { fill: C.paper }), ...blocks(ox(n)), ...foot(n)] });
// a memo: TO / FROM / SUBJECT lines, then the body
const memo = (x, y, rows) => rows.flatMap(([k, v], i) => [cap(x, y + i * 4.1, 16, k, { s: 1.5, c: C.ink }), T(x + 15, y - .45 + i * 4.1, 85, v, { s: 2.2, wt: 600, c: C.ink })]);
const stamp = (x, y, text, rot = -8, c = C.red) => [box(x, y, text.length * 2.55 + 4, 7.6, { stroke: c, lw: .55, rot, alpha: .85 }),
  T(x + 2, y + 1.3, text.length * 2.55, text, { f: COND, wt: 800, s: 5, c, rot, ls: .25, lh: 1 })];

// a staff ID card: photo, name, number, department, craft stripe
const idCard = (x, y, w, h, p) => [box(x, y, w, h, { fill: '#ffffff', stroke: C.ink, lw: .25, r: 1.2 }), box(x, y, w, 4.2, { fill: C.black, r: 1.2 }), box(x, y + 2.4, w, 1.8, { fill: C.black }),
  cap(x + 2, y + 1.2, w - 4, 'JINSEI · STAFF IDENTIFICATION', { s: 1.2, c: '#d9d4c8' }),
  img(p.photo, x + 2, y + 6, 15.5, 19, { frame: [C.ink, .25], ay: .2 }),
  T(x + 19.5, y + 6, w - 21, p.name, { f: COND, wt: 800, s: 3.6, c: C.ink, lh: 1 }),
  cap(x + 19.5, y + 10.4, w - 21, `NO. ${p.no} · AGE ${p.age}`, { s: 1.4, c: C.ink }),
  T(x + 19.5, y + 13.4, w - 21, p.dept, { s: 1.85, lh: 1.3, c: C.text }),
  box(x, y + h - 5.2, w, 5.2, { fill: p.col }), cap(x + 2, y + h - 3.9, w - 4, `CRAFT ${p.craft}`, { s: 1.6, c: p.col === CRAFT.oubu ? C.ink : '#ffffff' })];

const LEGAL = 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Soukyugurentai: Oubushutsugeki (Terra Diver) © 1996 Eighting/Raizing, licensed to Data East Corp. This PlayStation version was released only in Japan: this is an imagined PAL edition.';
const SS = n => `ss${n}`;

export function build() {
  const P = [];
  P.push({ id: 'p00', type: 'cover', title: 'Cover', palCover: true, coverArt: 'cover-art', blocks: [
    box(-4, 91.2, W + 8, 6.2, { fill: C.black, alpha: .82 }), cap(0, 93.1, W, 'SQUADRON OPERATING MANUAL · JINSEI INTERNAL ISSUE · DOC. SOQ-026', { a: 'center', s: 1.7, c: C.term, ls: .16 })] });

  P.push(page(1, 'Safety notice', x => [...head(1, 'SAFETY', 'Safety notice'),
    T(x, 26, 100, '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.', { s: 2.5, lh: 1.42, h: 80 })]));

  const INDEX = [['Notice of dispatch', 3], ['Standard operating procedure', 4], ['Controls', 5], ['The N.A.L.S. lock-on', 6], ['Personnel file', 7], ['Asset register', 8], ['Performance review', 9], ['Competitor intelligence', 10], ['Classified annex: S.O.Q-026 Oubu', 11], ['Two-pilot operations', 12], ['Distribution list', 13], ['Field notes', 14]];
  P.push(page(2, 'Index of documents', x => [...head(2, 'INDEX', 'Index of documents'),
    { t: 'table', x, y: 27, w: 100, cols: [.2, .62, .18], rows: [['Doc.', 'Subject', 'Page'], ...INDEX.map(([t, p]) => [`026-${String(p).padStart(2, '0')}`, t, String(p + 1)])], s: 2.2, rh: 6, head: true, hf: C.black, hc: '#ffffff', fills: [C.panel, C.paper], c: C.text, line: C.rule, f: BODY }]));

  P.push(page(3, 'Notice of dispatch', x => [...head(3, 'MEMO', 'Notice of dispatch'),
    ...memo(x, 26.4, [['TO', 'Soukyugurentai squadron, all pilots'], ['FROM', 'Jinsei Corporate Security'], ['SUBJECT', 'The 2057 revolution']]), line(x, 38.6, x + 100, 38.6, C.ink, .2),
    T(x, 40.6, 57, 'It is the year 2057. The **Jinsei Corporation**, run by the Miama family, has grown large enough to keep its own air force: the **Soukyugurentai**, flying the company’s S.O.Q. craft.\n\nIt has also grown large enough to make enemies. The **SMELF**, the Small and Medium Enterprises Liberation Front, has taken up arms against it, and it is not alone.\n\nYou are hereby dispatched. Defend the company’s interests. Return the craft in good order.', { s: 2.3, lh: 1.4, h: 66 }),
    ...fig(SS(12), x + 60, 41, 40, 30, 'Footage on file · 2057-04-11'), ...fig(SS(2), x + 60, 78, 40, 23, 'Jinsei property')]));

  P.push(page(4, 'Standard operating procedure', x => [...head(4, 'PROCEDURE', 'Standard operating procedure'),
    T(x, 26.5, 57, '**1.** Insert the disc, close the disc cover and switch the console on. Press the Start button at the title screen.\n\n**2.** Choose one or two pilots. A second pilot joins on controller 2.\n\n**3.** Choose your craft. Each pilot’s staff record comes up as you choose; read it.\n\n**4.** Fly. Your sortie is recorded against your staff number.\n\n**5.** Saving takes **1 block** on a memory card.', { s: 2.3, lh: 1.4, h: 78 }),
    ...fig(SS(5), x + 60, 27, 40, 30, 'Staff record on selection'), ...fig(SS(11), x + 60, 66, 40, 30, 'Sortie in progress')]));

  const CONTROLS = [['D-pad', 'Fly the craft (the analogue stick on an Analogue Controller)'], ['Square button', 'Shot. Hold it to spread the lock-on web; let go to fire'], ['Cross button', 'Bomb'], ['Circle button', 'Switch the web’s shape'], ['Start button', 'Pause']];
  P.push(page(5, 'Controls', x => [...head(5, 'PROCEDURE', 'Controls'), cap(x, 26.2, 100, 'STANDARD LAYOUT · TO BE CHECKED IN THE GAME · CHANGE IT IN OPTIONS', { c: C.red, s: 1.45 }),
    { t: 'table', x, y: 30, w: 100, cols: [.3, .7], rows: [['Control', 'Action'], ...CONTROLS], s: 2.3, rh: 7.4, head: true, hf: C.black, hc: '#ffffff', fills: [C.panel, C.paper], c: C.text, line: C.rule, f: BODY },
    T(x, 79, 100, 'The controls are the company’s; the judgement is yours. Hold the shot only as long as the web needs: while it is spread you are not firing your guns.', { s: 2.3, lh: 1.4, h: 20 })]));

  // the lock-on diagram: the craft, the web fanning out, targets in brackets
  const cone = (cx, cy, r, a) => ({ t: 'poly', pts: [[cx, cy], ...Array.from({ length: 13 }, (_, i) => { const t = -Math.PI / 2 - a + 2 * a * i / 12; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; })], fill: 'rgba(227,164,23,.22)', stroke: CRAFT.oubu, lw: .35 });
  const tgt = (x, y, s = 2) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ t: 'line', pts: [[x + a * s, y + b * s * .45], [x + a * s, y + b * s], [x + a * s * .45, y + b * s]], c: C.red, lw: .35 }));
  P.push(page(6, 'The N.A.L.S. lock-on', x => [...head(6, 'SYSTEMS', 'The N.A.L.S. lock-on'),
    cap(x, 26.2, 100, 'NO BLIND SPOT ALL RANGE LASER SYSTEM', { c: C.red, s: 1.6 }),
    T(x, 30, 52, 'Every S.O.Q. craft carries the **N.A.L.S.** Hold the shot and a **web** spreads out from your craft. Every enemy inside it is locked on, several at once.\n\nLet go, and lasers chase down every target you have locked.\n\nThe web has two shapes: a long **cone** ahead of you, or a wide **semicircle** round you. Choose the one the situation needs.', { s: 2.3, lh: 1.4, h: 70 }),
    box(x + 55, 30, 45, 52, { fill: C.black }), cone(x + 77.5, 76, 40, .62), cone(x + 77.5, 76, 24, 1.5),
    ...tgt(x + 66, 47), ...tgt(x + 84, 41), ...tgt(x + 92, 55), ...tgt(x + 71, 62),
    { t: 'poly', pts: [[x + 77.5, 72.6], [x + 79.6, 78], [x + 77.5, 77], [x + 75.4, 78]], fill: CRAFT.oubu },
    cap(x + 56, 79, 43, 'CONE AND SEMICIRCLE', { s: 1.3, c: C.term, a: 'center' }),
    ...fig(SS(11), x, 84, 34, 22, ''), ...fig(SS(7), x + 37, 84, 34, 22, ''), cap(x + 74, 92, 26, 'LOCK, RELEASE, FILE YOUR REPORT.', { s: 1.4, c: C.ink })]));

  const STAFF = [
    { name: 'Tetsuo Shimoniida', no: '026', age: 32, dept: 'Jinsei Heavy Industries, Orbital Division, Defence Section 2', craft: 'S.O.Q-026 OUBU', col: CRAFT.oubu, photo: 'pilot-oubu' },
    { name: 'Kaoru Yashida', no: '004', age: 24, dept: 'Jinsei Heavy Industries, Orbital Division, Defence Section 2 (section chief)', craft: 'S.O.Q-004 TORYU', col: CRAFT.toryu, photo: 'pilot-toryu' },
    { name: 'Ryota Mikazuki', no: '010', age: 19, dept: 'Jinsei Heavy Industries, Orbital Division, Defence Section 2', craft: 'S.O.Q-010 SHIDEN', col: CRAFT.shiden, photo: 'pilot-shiden' },
    { name: 'Rika Kunimura', no: '025', age: 22, dept: 'Jinsei Construction, Toyonoumi Defence Department (assistant chief)', craft: 'S.O.Q-025 HOUGA', col: CRAFT.houga, photo: 'pilot-houga' }];
  P.push(page(7, 'Personnel file', x => [...head(7, 'PERSONNEL', 'Personnel file'),
    ...STAFF.flatMap((p, i) => idCard(x + (i % 2) * 51, 26 + Math.floor(i / 2) * 41.5, 49, 39, p))]));

  const ASSETS = [['craft-toryu', 'S.O.Q-004 Toryu', 'Balance type', 'Kaoru Yashida', CRAFT.toryu], ['craft-shiden', 'S.O.Q-010 Shiden', 'Speed type', 'Ryota Mikazuki', CRAFT.shiden],
    ['craft-houga', 'S.O.Q-025 Houga', 'Power type', 'Rika Kunimura', CRAFT.houga], ['craft-oubu', 'S.O.Q-026 Oubu', 'High-power type · Special Mode', 'Tetsuo Shimoniida', CRAFT.oubu]];
  P.push(page(8, 'Asset register', x => [...head(8, 'ASSETS', 'Asset register'),
    ...ASSETS.flatMap(([src, nm, type, pilot, col], i) => { const y = 26 + i * 20.6;
      return [box(x, y, 100, 18.6, { fill: i % 2 ? C.paper : C.panel, stroke: C.rule, lw: .2 }), box(x, y, 1.6, 18.6, { fill: col }),
        img(src, x + 3.4, y + 1.6, 26, 15.4, { frame: [C.ink, .25] }),
        T(x + 32, y + 2.2, 66, nm, { f: COND, wt: 800, s: 4, c: C.ink, lh: 1 }), cap(x + 32, y + 7.6, 66, type.toUpperCase(), { s: 1.5, c: C.ink }),
        T(x + 32, y + 11, 66, `Assigned to **${pilot}**. Fire pattern and web differ by craft: try each in a practice sortie.`, { s: 1.95, lh: 1.32 })]; })]));

  P.push(page(9, 'Performance review', x => [...head(9, 'REVIEW', 'Performance review'),
    T(x, 26.5, 100, 'Every sortie is scored, and the score is the company’s measure of you. **Aim for 1,500,000 points or more:** that was the target Data East set its players in 1998.\n\nThe score grows with what you destroy. Lock on to several targets at once and the lasers finish them together.', { s: 2.3, lh: 1.4, h: 30 }),
    cap(x, 57, 100, 'SORTIE RECORD · FILL IN AFTER EACH SORTIE', { c: C.red, s: 1.5 }),
    { t: 'table', x, y: 60.5, w: 100, cols: [.16, .3, .22, .32], rows: [['Date', 'Pilot and craft', 'Reached', 'Score'], ...Array.from({ length: 6 }, () => ['', '', '', ''])], s: 2.1, rh: 6.4, head: true, hf: C.black, hc: '#ffffff', fills: [C.panel, C.paper], c: C.text, line: C.rule, f: BODY }]));

  const RIVALS = [['SMELF', 'The Small and Medium Enterprises Liberation Front. Every firm Jinsei has bought, squeezed or shut down has a reason to join it.', SS(13)],
    ['Little Earth', 'Eco-terrorists. They hold that the company is killing the planet, and they are armed.', SS(16)],
    ['Bafu Interstellar Development Company', 'A rival in space, with its own interests in the orbit Jinsei calls home.', SS(3)]];
  P.push(page(10, 'Competitor intelligence', x => [...head(10, 'INTELLIGENCE', 'Competitor intelligence'),
    ...RIVALS.flatMap(([nm, txt, src], i) => { const y = 26 + i * 27.4;
      return [img(src, x, y, 34, 24, { frame: [C.ink, .25] }), cap(x + 37, y + .2, 63, `FILE ${String(i + 1).padStart(2, '0')} · HOSTILE`, { s: 1.4, c: C.red }),
        T(x + 37, y + 3, 63, nm, { f: COND, wt: 800, s: 4, c: C.ink, lh: 1 }), T(x + 37, y + 9, 63, txt, { s: 2.1, lh: 1.36, h: 14 })]; })]));

  P.push(page(11, 'Classified annex: S.O.Q-026 Oubu', x => [box(-4, -4, W + 8, W + 8, { fill: '#ece2c4' }), ...head(11, 'ANNEX · CLASSIFIED', 'Classified annex'),
    cap(x, 26.2, 100, 'S.O.Q-026 OUBU · SPECIAL MODE · PLAYSTATION ONLY', { c: C.red, s: 1.6 }),
    T(x, 30, 52, 'This edition adds a **Special Mode** that the arcade never had. In it, a fourth craft joins the squadron: the yellow **S.O.Q-026 Oubu**, Jinsei’s mightiest secret weapon, flown by Tetsuo Shimoniida.\n\nSpecial Mode ends on a **new last stage** of its own.\n\nThe PlayStation edition also adds an animated opening and ending, and a navigator who talks you through the sortie.', { s: 2.3, lh: 1.4, h: 66 }),
    ...fig('craft-oubu', x + 55, 30, 45, 30, 'Footage on file'), ...fig(SS(1), x + 55, 67, 45, 30, 'S.O.Q-026 in the hangar'), ...stamp(x + 6, 92, 'CLASSIFIED', -7)]));

  P.push(page(12, 'Two-pilot operations', x => [...head(12, 'PROCEDURE', 'Two-pilot operations'),
    T(x, 26.5, 57, 'Two pilots can fly together, the second on controller 2.\n\nKeep your webs apart: two cones on the same targets waste one pilot’s lasers. Split the screen between you, one taking what is ahead and the other what is round about.\n\nScores are kept for each pilot. The company notices who carried whom.', { s: 2.3, lh: 1.4, h: 70 }),
    ...fig(SS(10), x + 60, 27, 40, 30, 'Two craft, one sortie'), ...fig(SS(9), x + 60, 66, 40, 30, 'Over the ocean')]));

  P.push(page(13, 'Distribution list', x => [...head(13, 'CREDITS', 'Distribution list'),
    { t: 'table', x, y: 27, w: 100, cols: [.42, .58], rows: [['Department', 'Copy to'], ['Original game (arcade, 1996)', 'Raizing / Eighting'], ['PlayStation edition', 'Data East'], ['Music', 'Hitoshi Sakimoto'], ['English title', 'Terra Diver, the arcade board’s own export name'], ['This edition', 'Fan-made reproduction, English text by Retro Repro']], s: 2.2, rh: 7.2, head: true, hf: C.black, hc: '#ffffff', fills: [C.panel, C.paper], c: C.text, line: C.rule, f: BODY },
    T(x, 76, 100, 'This box follows Data East’s Japanese PlayStation release with its words put into English. The kanji logo stays as printed: no English logo was ever printed large enough to reproduce. The ship and pilot names are read from the box; the controls and some details in this manual have still to be checked against the game.', { s: 2.05, lh: 1.4, h: 28, c: C.soft })]));

  P.push(page(14, 'Field notes', x => [...head(14, 'NOTES', 'Field notes'), ...Array.from({ length: 15 }, (_, i) => line(x, 31 + i * 5.2, x + 100, 31 + i * 5.2, C.rule, .2))]));

  P.push({ id: 'p15', type: 'back', title: 'Back cover', blocks: [box(-4, -4, W + 8, W + 8, { fill: C.black }),
    img('logo-kanji', 24.5, 26, 70, 32, { fit: 'contain' }), T(10, 61, 99, 'TERRA DIVER · OUBU SORTIE', { f: BODY, wt: 600, s: 3, c: '#ffffff', a: 'center', ls: .5 }),
    T(10, 72, 99, 'Lock on. Release. File your report.', { f: COND, wt: 800, s: 4.4, c: C.red, a: 'center', lh: 1.1 }),
    T(10, 93, 99, LEGAL, { s: 1.6, c: '#8a857c', lh: 1.4 }), T(10, 110.2, 99, 'SLPS 01172', { f: MONO, s: 1.9, c: '#efe9de' })] });

  const pages = { 'cover-art': A + 'original/manual-cover.png', 'logo-kanji': A + 'original/logo-kanji.png', ...Object.fromEntries(['pilot-oubu', 'pilot-toryu', 'pilot-shiden', 'pilot-houga', 'craft-oubu', 'craft-toryu', 'craft-shiden', 'craft-houga'].map(k => [k, `${A}original/${k}.png`])),
    ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [SS(i + 1), `${A}psxdc/ss${i + 1}.jpg`])) };
  const doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  doc.manual = { title: 'Terra Diver: Oubu Sortie', serial: 'SLPS 01172', theme: 'localised', pw: '119', ph: '119', trim: true, accent: C.red, accent2: C.black, pages: P };
  doc.images = { ...doc.images, manual: { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg', pages } };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 1) + '\n');
  console.log(`${OUT}: ${P.length} pages`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) build();
