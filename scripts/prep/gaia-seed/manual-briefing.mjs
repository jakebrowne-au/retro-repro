// Writes Gaia Seed's manual, “Gaia’s briefing” (Jake's pick, 6 December 2026; research/gaia-seed.md, Manual concepts 1):
// 20 pages at 119 × 119 mm.
// The one idea: the manual is Gaia's transmission to Chronos, the pilot she has chosen, in the calm voice of the game's
// opening narration. Light type on deep night blue, the S blade from the logo running down the gutter edge.
// The folio is the distance to Uranos, counting down: 24.9 AU on the first inside page (Neptune, where Adamas sets out),
// Jupiter and the Uranos fleet by the middle of the book, then fractions of an AU through the colony, and 0.00 AU on
// the last inside page, at the flagship. An arc of the outer planets in the outer corner marks where Adamas is.
// The AU readout is this edition's invention (sources.md); gameplay facts are sourced there or marked ASSUMED.
// Run: node scripts/prep/gaia-seed/manual-briefing.mjs
import fs from 'fs';

const W = 119, A = 'art/', SLUG = 'gaia-seed', LAST = 18;
const BODY = 'Barlow,"Libre Franklin",sans-serif', HEAD = 'Cinzel,"EB Garamond",serif', MONO = '"Share Tech Mono","Courier New",monospace', COND = '"Barlow Condensed","Roboto Condensed",sans-serif';
const C = { ground: '#070c22', ground2: '#0f1a3e', ink: '#eef2fb', text: '#c9d3ea', soft: '#7f8db3', ice: '#9fc2ff', blade: '#2b44d6', red: '#d23a44', rule: '#26335f', panel: '#0d1736' };
// distance to Uranos on each inside page (1–18): Neptune to Jupiter by page 9, then the colony and the flagship
const AU = [24.9, 22.0, 19.1, 16.2, 13.3, 10.4, 7.6, 4.8, 2.0, .9, .6, .4, .25, .15, .08, .04, .01, 0];
const PLANETS = [['NEPTUNE', 24.9], ['URANUS', 14.0], ['SATURN', 4.3], ['JUPITER', 0]]; // ASSUMED: mean gaps to Jupiter's orbit
const au = n => { const v = AU[n - 1]; return v >= 1 ? v.toFixed(1) : v.toFixed(2); };

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.5, f: BODY, c: C.text, lh: 1.42, wt: 400, bwt: 600, bc: C.ink, ...o });
const cap = (x, y, w, text, o = {}) => T(x, y, w, text, { f: MONO, s: 1.7, c: C.soft, ls: .16, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c, lw = .25, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c: c || C.rule, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const arc = (cx, cy, r, a0, a1, o = {}) => ({ t: 'line', pts: Array.from({ length: 33 }, (_, i) => { const a = a0 + (a1 - a0) * i / 32; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }), ...o });
const dot = (cx, cy, r, o = {}) => ({ t: 'poly', pts: Array.from({ length: 28 }, (_, i) => [cx + r * Math.cos(i / 28 * 2 * Math.PI), cy + r * Math.sin(i / 28 * 2 * Math.PI)]), ...o });
const shot = (src, x, y, w, h, c) => [img(src, x, y, w, h, { frame: [C.ice, .3] }), ...(c ? [cap(x, y + h + 1.2, w, c.toUpperCase(), { s: 1.4 })] : [])];

// the S blade: a long thin blue sliver down the gutter edge of every inside page, as the S drops through the cover
const blade = n => { const odd = n % 2 === 1, x = odd ? 2.2 : W - 2.2, d = odd ? 1 : -1;
  return [{ t: 'poly', pts: [[x, 4], [x + d * 2.2, 40], [x + d * .6, 112], [x, 112], [x + d * .9, 40]], fill: C.blade }, { t: 'line', pts: [[x + d * .5, 8], [x + d * 1.5, 40], [x + d * .55, 100]], c: '#cfd9ff', lw: .18 }]; };

// the folio: the distance to Uranos in the outer corner, over an arc of the outer planets with Adamas's mark
const folio = n => { const odd = n % 2 === 1, x0 = odd ? 71 : 10, w = 38, base = 112.4, pos = d => x0 + w * (1 - Math.sqrt(d / 24.9)), cx = x0 + w / 2, R = 160;
  const yOn = X => base - 4.8 + (R - Math.sqrt(R * R - (X - cx) ** 2)); // a shallow arc, the orbits seen edge-on
  const out = [arc(cx, base - 4.8 + R, R, -Math.PI / 2 - .125, -Math.PI / 2 + .125, { c: C.rule, lw: .3 })];
  for (const [nm, d] of PLANETS) { const X = pos(d); out.push(dot(X, yOn(X), nm === 'JUPITER' ? .9 : .65, { fill: nm === 'JUPITER' ? C.red : C.soft }), cap(X - 6, yOn(X) + 1.3, 12, nm, { a: 'center', s: 1.3, ls: .08 })); }
  const X = pos(AU[n - 1]); out.push({ t: 'poly', pts: [[X, yOn(X) - 1.1], [X - .9, yOn(X) - 2.8], [X + .9, yOn(X) - 2.8]], fill: C.ice });
  const rx = odd ? 109 : 10;
  out.push(cap(odd ? rx - 40 : rx, base - 13.2, 40, 'DISTANCE TO URANOS', { a: odd ? 'right' : 'left', s: 1.45, c: C.soft }),
    T(odd ? rx - 40 : rx, base - 11.4, 40, `${au(n)} AU`, { f: MONO, s: 3.4, c: C.ice, a: odd ? 'right' : 'left', lh: 1, ls: .1 }),
    cap(odd ? 10 : 70, base - 1.6, 39, `PAGE ${n + 1}`, { a: odd ? 'left' : 'right', s: 1.5 }));
  return out; };
const head = (n, sec, title) => { const ox = n % 2 === 1 ? 10 : 9;
  return [cap(ox, 6.4, 70, `GAIA TO CHRONOS · ${String(n).padStart(2, '0')}`, { s: 1.45 }), cap(ox + 50, 6.4, 50, sec, { s: 1.45, a: 'right', c: C.ice }),
    line(ox, 9.4, ox + 100, 9.4, C.rule, .3), T(ox, 11.6, 100, title, { f: HEAD, wt: 800, s: 5.6, c: C.ink, lh: 1, ls: .1 })]; };
const page = (n, title, blocks, type = 'layout') => { const b = typeof blocks === 'function' ? blocks(n) : blocks;
  return { id: `p${String(n).padStart(2, '0')}`, type, title, blocks: [box(-4, -4, W + 8, W + 8, { grad: { to: 'b', stops: [[0, C.ground2], [.55, C.ground], [1, C.ground]] } }), ...blade(n), ...b, ...folio(n)] }; };
const prose = (n, sec, title, text, o = {}) => page(n, title, n2 => { const ox = n2 % 2 === 1 ? 10 : 9, sh = o.shots || [];
  return [...head(n2, sec, title), ...(o.kicker ? [T(ox, 20.6, 100, o.kicker, { f: HEAD, wt: 600, s: 2.6, c: C.ice, lh: 1.2 })] : []),
    T(ox, o.kicker ? 25.6 : 21.4, sh.length ? 57 : 100, text, { s: o.s || 2.75, lh: 1.42, h: o.h || 66 }),
    ...(sh[0] ? shot(sh[0], ox + 61, 22.5, 39, 29.25, o.cap || '') : []), ...(sh[1] ? shot(sh[1], ox + 61, 59, 39, 29.25, o.cap2 || '') : []), ...(o.extra ? o.extra(ox) : [])]; });
// a definition list: term in the logo's condensed capitals, gloss beside it
const terms = (ox, y, rows, o = {}) => rows.flatMap(([k, v, col], i) => { const yy = y + i * (o.rh || 11.5);
  return [box(ox, yy, 1.2, (o.rh || 11.5) - 2.5, { fill: col || C.ice }), T(ox + 3.4, yy - .3, o.w || 96, k, { f: COND, wt: 800, s: 3.1, c: C.ink, lh: 1, ls: .12 }), T(ox + 3.4, yy + 3.8, o.w || 96, v, { s: 2.45, lh: 1.32, h: (o.rh || 11.5) - 4 })]; });

const SS = Array.from({ length: 18 }, (_, i) => `ss${i + 1}`);
const LEGAL = 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Gaia Seed: Project Seed Trap © 1996 Techno Soleil Corporation. Gaia Seed was never released in Europe on the PlayStation: this is an imagined PAL edition.';

export function build() {
  const P = [];
  P.push({ id: 'p00', type: 'cover', title: 'Cover', palCover: true, blocks: [] });
  P.push(prose(1, 'BEFORE LAUNCH', 'Before you launch', '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.', { kicker: 'Chronos. Read this before I wake you.', s: 2.6, h: 74 }));
  const CONTENTS = [['The Earth, healed', 3], ['Uranos', 4], ['Adamas, and you', 5], ['Controls', 6], ['Reading the screen', 7], ['Shield Power', 8], ['Main weapons', 9], ['Sub-weapons', 10], ['Intense Fire', 11], ['Boss Limit', 12], ['The route: stages 1–3', 13], ['The route: stages 4–5', 14], ['The route: stages 6–7', 15], ['Options', 16], ['Notes for this edition', 17], ['The flagship', 18]];
  P.push(page(2, 'Contents', n => [...head(n, 'BEFORE LAUNCH', 'Contents'), T(9, 20.6, 100, 'Every page brings you closer. Watch the distance in the corner.', { f: HEAD, wt: 600, s: 2.4, c: C.ice }),
    ...CONTENTS.flatMap(([t, p], i) => { const y = 25.6 + i * 4.3; return [T(9, y, 70, t, { s: 2.35 }), line(9, y + 3.5, 109, y + 3.5, C.rule, .15), cap(70, y + .55, 39, `${au(p)} AU`, { a: 'right', c: C.ice, s: 1.9 })]; })]));
  P.push(prose(3, 'THE MISSION', 'The Earth, healed', 'In the far future your people reached out into space, and the Earth paid for it. Its air, its seas and its seasons broke down.\n\nSo they built me. I am **Gaia**, the machine that keeps the Earth’s environment, and the **Gaia Seed Project** was the work of putting it right.\n\nIt worked. The Earth is green again. I tell you this so that you know what you are defending.', { shots: [SS[0]], cap: 'The opening: the theory of the controller is complete', kicker: 'This is how it began.' }));
  P.push(prose(4, 'THE MISSION', 'Uranos', 'I was not the first. Before me there was another of my kind, built and then forgotten: a **proto-Gaia**. Its name is **Uranos**.\n\nUranos has turned back towards the Earth, and its fleet stands at Jupiter. Your people asked me what should be done.\n\nI answered them: **destroy it**.', { kicker: 'I was not the first.', extra: ox => [dot(ox + 34, 82, 1.4, { fill: C.red }), dot(ox + 66, 82, 1.4, { fill: C.red }), cap(ox, 92, 100, 'TWO RED EYES IN THE DARK. YOU HAVE SEEN THEM ON THE COVER.', { a: 'center', s: 1.4 })], h: 52 }));
  P.push(prose(5, 'THE MISSION', 'Adamas, and you', 'The weapon is **Adamas**: a strategic fighter, guided from afar, that repairs itself as it flies.\n\nIts pilot is a virtual one, chosen by me. That is you, **Chronos**.\n\nYour names are old ones. In the stories your people told, Gaia was the Earth, Uranos was the sky she married first, and Chronos was the son who brought him down. I chose them on purpose.', { shots: [SS[1]], cap: 'Adamas in flight, stage 1', kicker: 'I chose you, Chronos.' }));
  const CONTROLS = [['D-pad', 'Fly Adamas in eight directions'], ['Square', 'Fire the main weapon (hold for rapid fire)'], ['Cross', 'Intense Fire, when its gauge is full'], ['Circle', 'Fire the sub-weapon'], ['Start', 'Pause; start the game'], ['Select', 'Not used in flight']];
  P.push(page(6, 'Controls', n => [...head(n, 'ADAMAS', 'Controls'), cap(9, 20.8, 100, 'DEFAULT LAYOUT · TO CHECK IN THE GAME (OPTIONS MAY CHANGE IT)', { c: C.ice, s: 1.5 }),
    { t: 'table', x: 9, y: 25.4, w: 100, cols: [.24, .76], rows: [['Button', 'In flight'], ...CONTROLS], s: 2.3, rh: 6.4, head: true, hf: C.blade, hc: C.ink, fills: [C.panel, C.ground], c: C.text, line: C.rule, f: BODY },
    T(9, 75, 100, 'Adamas answers at once and stops where you let go. Small, exact movements keep you alive between the bullets better than wide sweeps.', { s: 2.3, lh: 1.4, h: 18 })]));
  P.push(page(7, 'Reading the screen', n => [...head(n, 'ADAMAS', 'Reading the screen'), T(10, 20.6, 100, 'What I show you, and where.', { f: HEAD, wt: 600, s: 2.4, c: C.ice }),
    ...shot(SS[14], 10, 26, 52, 39, 'Stage 4, with the Boss Limit running'),
    ...terms(66, 26, [['SCORE · HI', 'Your score and the best so far.'], ['STAGE', 'Where you are on the route, 1 to 7.'], ['SHIELD POWER', 'Bottom left: what your shield has left.'], ['INTENSE FIRE', 'Bottom right: fills over time; READY when full.', C.red], ['BOSS LIMIT', 'Centre: the time left to win a boss fight.']], { rh: 9.2, w: 40 })]));
  P.push(prose(8, 'ADAMAS', 'Shield Power', 'Adamas carries a **shield that repairs itself**. Bullets, collisions and walls all drain it; leave it alone and it fills again, slowly.\n\nWhen the shield is empty, the next hit destroys Adamas and costs you one of your reserve fighters. When the last is gone, the mission is over.\n\nSo do not spend your shield because it will come back. Spend it only when you must, and then give it time.', { kicker: 'It heals. Do not rely on it.', extra: ox => [box(ox, 84, 100, 3.4, { fill: C.panel, stroke: C.rule, lw: .2 }), box(ox, 84, 62, 3.4, { grad: { to: 'r', stops: [[0, '#1b3cff'], [1, '#9fc2ff']] } }), cap(ox, 89.6, 100, 'SHIELD POWER: DRAINS ON EVERY HIT, REFILLS WITH TIME', { s: 1.4 })], h: 56 }));
  P.push(page(9, 'Main weapons', n => [...head(n, 'ADAMAS', 'Main weapons'), T(10, 20.6, 100, 'Two guns. Collect the colour you want.', { f: HEAD, wt: 600, s: 2.4, c: C.ice }),
    ...terms(10, 27, [['NEEDLE SHOT', 'Red items. Rapid fire straight ahead, spreading wider at each level.', '#e2424c'], ['LASER SHOT', 'Blue items. A straight laser that pierces, cutting deeper at each level.', '#4c7dff']], { rh: 15, w: 56 }),
    T(10, 60, 56, 'Each item of the colour you carry raises that gun one level, to **level 4**. After that, its items are bonuses. Pick up the other colour and you change guns.', { s: 2.3, lh: 1.4, h: 24 }),
    ...shot(SS[8], 71, 27, 38, 28.5, 'Stage 3, Factory Area'), ...shot(SS[4], 71, 64, 38, 28.5, '')]));
  P.push(page(10, 'Sub-weapons', n => [...head(n, 'ADAMAS', 'Sub-weapons'), T(9, 20.6, 100, 'A second gun, for what the first cannot reach.', { f: HEAD, wt: 600, s: 2.4, c: C.ice }),
    ...terms(9, 27, [['CYPHA WAVE', 'Green items. Two shots up and two down, first behind you and then ahead: it finds enemies at your back.', '#3fc06a'], ['ENERGY BLASTER', 'Yellow items. One shot up and one down that burst on walls and floors, catching enemies nearby.', '#f2c838']], { rh: 16, w: 100 }),
    T(9, 62, 100, 'As with the main guns, an item of the other colour swaps one sub-weapon for the other.\n\n**Formations.** Some enemies fly in groups. Destroy every one in a formation and you earn **ten times** their bonus.', { s: 2.3, lh: 1.4, h: 30 })]));
  P.push(prose(11, 'ADAMAS', 'Intense Fire', 'The red gauge at the bottom right fills as time passes. When it reads **READY**, you may release **Intense Fire**.\n\nWith the Needle Shot it becomes a spray of **homing particle beams**; with the Laser Shot, a **broad, heavy laser**. Either way it strikes **every enemy on the screen** and clears away some of their bullets.\n\nThen the gauge empties and begins again. Choose your moment.', { kicker: 'When I say ready, you may.', shots: [SS[12]], cap: 'Intense Fire ready, bottom right', extra: ox => [box(ox, 90, 57, 3.4, { fill: C.panel, stroke: C.rule, lw: .2 }), box(ox, 90, 57, 3.4, { grad: { to: 'r', stops: [[0, '#5a0a10'], [1, '#ff4a52']] } }), cap(ox, 91, 57, 'READY', { a: 'center', s: 1.6, c: C.ink })] }));
  P.push(prose(12, 'ADAMAS', 'Boss Limit', 'When a guardian of Uranos appears, a clock appears with it: the **Boss Limit**. Destroy the guardian before it runs out, or simply **survive** until it does, and the stage is yours.\n\nBut when it reaches zero the guardian overloads its gravity engine, the **G-Vector**, and destroys itself. The blast **empties your shield**. Be ready for it.\n\nSome guardians raise an **AI field** (an absorptive intangible field) that swallows your shots and flashes white. It cannot hurt you. Find another way in.', { shots: [SS[9]], cap: 'Boss Limit, centre', s: 2.5, h: 74 }));
  const STAGES = [
    [13, 'The route: stages 1–3', [['1 · BATTLE START', 'Leave Neptune, cross the asteroid belt, and warp to Jupiter, where the Uranos fleet is waiting.'], ['2 · BREAKTHROUGH', 'Past Jupiter, through the gaps in the fleet’s fire, and into a colony.'], ['3 · FACTORY AREA', 'Block 13, deep inside, half drowned. The attacks grow heavier.']], [SS[3], SS[7]]],
    [14, 'The route: stages 4–5', [['4 · FORTRESS AREA', 'Mountains and desert painted on the colony’s inner wall. Shoot the great missiles and the painting tears away, and the fortress lies behind.'], ['5 · ATMOSPHERE CONTROL', 'A sea of cloud, thunder and rain. More guardians, and heavier fire.']], [SS[10], SS[16]]],
    [15, 'The route: stages 6–7', [['6 · RESOURCE AREA', 'Caves of stone and desert, along the colony’s outer wall. The wall opens, and the enemy comes in from outside.'], ['7 · URANOS FLAGSHIP', 'The flagship itself. Its fighters will swarm to stop you reaching its underside. Do not stop.']], [SS[17]]]];
  for (const [n, title, rows, sh] of STAGES) P.push(page(n, title, n2 => { const ox = n2 % 2 === 1 ? 10 : 9;
    return [...head(n2, 'THE ROUTE', title), ...terms(ox, 22, rows, { rh: rows.length === 3 ? 18.5 : 24, w: 56 }), ...shot(sh[0], ox + 61, 22.5, 39, 29.25, ''), ...(sh[1] ? shot(sh[1], ox + 61, 57, 39, 29.25, '') : [])]; }));
  P.push(prose(16, 'BEFORE LAUNCH', 'Options', 'Before you launch you may change the game’s settings in **Options**, among them the buttons and the sound.\n\nThere is a **sound test**: every piece of music has its own title. Listen to them. They are the sound of the route ahead.\n\nThe narration that opens and closes the mission can be heard in **English** or **Japanese**, with subtitles in the other.\n\nThere is more than one ending. Which you see depends on how you face the last guardian, and on the clock. I will not tell you more.', { s: 2.7, h: 74, kicker: 'Set it as you like. I will wait.' }));
  P.push(page(17, 'Notes for this edition', n => [...head(n, 'END OF TRANSMISSION', 'Notes for this edition'), T(10, 21.4, 60, 'Gaia Seed was made by **Techno Soleil** of Takasaki, its first game, and came out in Japan on **13 December 1996**. It was directed and produced by Yoshiyuki Hashidume, programmed with Tomoyuki Hashidume, and scored by Naoto Ishikawa.\n\nIt never came to Europe. This box follows the Japanese print with only its words put into English; the front, the back and the disc are as Techno Soleil printed them. The words on the box and in this manual are our translation, and the controls have still to be checked against the game.', { s: 2.2, lh: 1.38, h: 82 }),
    ...shot('jpfront', 73, 22, 36, 36, 'The 1996 Japanese cover'), img('jpdisc', 77, 63.5, 28, 28, { fit: 'contain', r: 14 })]));
  P.push(page(18, 'The flagship', n => [cap(10, 6.4, 100, 'GAIA TO CHRONOS · 18', { s: 1.45 }),
    dot(59.5, 46, 1.6, { fill: C.red }), arc(59.5, 46, 9, 0, 2 * Math.PI, { c: C.rule, lw: .25 }), arc(59.5, 46, 16, 0, 2 * Math.PI, { c: C.rule, lw: .18 }),
    T(14, 68, 91, 'This is as close as I can bring you.', { f: HEAD, wt: 600, s: 3.4, c: C.ink, a: 'center', lh: 1.3 }),
    T(14, 78, 91, 'The rest of the way is yours, Chronos. Come back to me.', { s: 2.4, c: C.text, a: 'center' })]));
  P.push({ id: 'p19', type: 'back', title: 'Back cover', blocks: [box(-4, -4, W + 8, W + 8, { fill: '#04071a' }),
    img('gs-logo', 19.5, 30, 80, 40, { fit: 'contain' }),
    T(10, 78, 99, 'Destroy Uranos, the prototype Gaia Seed.', { f: HEAD, wt: 600, s: 3, c: C.ink, a: 'center', lh: 1.2 }),
    T(10, 92, 99, LEGAL, { s: 1.6, c: '#7a86a8', lh: 1.4 }), T(10, 110, 99, 'SLPS 00624', { f: MONO, s: 1.9, c: C.ink })] });

  const pages = { 'gs-logo': A + 'original/logo.png', jpfront: A + 'launchbox/box-front-japan.jpg', jpdisc: A + 'launchbox/disc-japan.png', ...Object.fromEntries(SS.map(k => [k, `${A}psxdc/${k}.jpg`])) };
  const OUT = `games/${SLUG}/settings.json`, doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  doc.manual = { title: 'Gaia Seed', serial: 'SLPS 00624', theme: 'localised', pw: '119', ph: '119', trim: true, accent: C.blade, accent2: C.ground, pages: P };
  doc.images = { ...doc.images, manual: { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg', pages } };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`${OUT}: ${P.length} pages`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) build();
