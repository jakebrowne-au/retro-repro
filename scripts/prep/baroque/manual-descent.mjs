// Writes Baroque's manual, “The descent” (Jake's pick, 6 December 2026; research/baroque.md, Manual concepts 1): 24 pages
// at 119 × 119 mm, read from the top of the Nerve Tower down.
// The one idea: every page is a floor. The folio is the floor, counting down in the game's own readout (1F on the first
// inside page, then B1F … B21F), a depth gauge on the outer edge marks how far down you are, and each page is a shade
// darker than the one before, from the white of the cover to black. The last inside page is the bottom floor, where the
// Archangel lies on the orb.
// Gameplay facts: games/baroque/sources.md (Wikipedia, the box) or ASSUMED there. The floor readout style is ASSUMED.
// Run: node scripts/prep/baroque/manual-descent.mjs
import fs from 'fs';

const W = 119, A = 'art/', SLUG = 'baroque';
const BODY = '"EB Garamond",Georgia,serif', SERIF = '"Shippori Mincho B1","EB Garamond",serif', MONO = '"Share Tech Mono","Courier New",monospace';
const RED = '#c4202c', LAST = 22;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toHex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const floor = n => n === 1 ? '1F' : `B${n - 1}F`;
// the page's colours from its depth: paper at 1F to near black at the bottom
let C;
const shade = n => { const t = Math.pow((n - 1) / (LAST - 1), .92), ground = mix('#f4f0e8', '#08070a', t), dark = t < .5;
  const ink = dark ? '#1b1816' : '#efe9de';
  return { ground, ink, text: dark ? '#2a2522' : '#ddd5c8', soft: dark ? mix(ground, '#1b1816', .55) : mix(ground, '#efe9de', .55), rule: mix(ground, ink, .22), panel: mix(ground, ink, .07), red: t < .3 ? RED : '#ff8a8f', frame: dark ? '#ffffff' : '#d8d0c4' }; };

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.5, f: BODY, c: C.text, lh: 1.38, wt: 400, bc: C.red, ...o });
const cap = (x, y, w, text, o = {}) => T(x, y, w, text, { f: MONO, s: 1.7, c: C.soft, ls: .14, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c, lw = .25, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c: c || C.rule, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const ring = (cx, cy, r, o = {}) => ({ t: 'poly', pts: Array.from({ length: 96 }, (_, i) => [cx + r * Math.cos(i / 96 * 2 * Math.PI), cy + r * Math.sin(i / 96 * 2 * Math.PI)]), ...o });
const print = (src, x, y, w, h, c, o = {}) => [img(src, x, y, w, h, { frame: [C.frame, .45], shadow: true, ...o }), ...(c ? [cap(x, y + h + 1.2, w, c.toUpperCase(), { s: 1.45 })] : [])];

// a plate: a capture with no frame, its edges faded into the page's ground, so it takes the depth's tone; at the side
// (beside the text) or across the foot
const plate = ({ src, cap: c, at }, ox) => { const [x, y, w, h] = at === 'side' ? [ox + 59, 22.5, 41, 31] : [ox, 73, 100, 27];
  return [img(src, x, y, w, h, { fade: at === 'side' ? 3.5 : { l: 6, r: 6, t: 7, b: 3 }, alpha: .9 }), cap(x, y + h + 1.2, w, c.toUpperCase(), { s: 1.45, a: at === 'side' ? 'left' : 'right' })]; };
// the folio: the floor readout in the outer corner, and the depth gauge down the outer edge with this page's mark
const folio = n => { const odd = n % 2 === 1, gx = odd ? 112.8 : 6.2, top = 12, bot = 104, y = top + (bot - top) * (n - 1) / (LAST - 1), fx = odd ? 88 : 10;
  return [line(gx, top, gx, bot, C.rule, .25), ...Array.from({ length: LAST }, (_, i) => line(gx - (i % 5 ? .6 : 1.1), top + (bot - top) * i / (LAST - 1), gx + (i % 5 ? .6 : 1.1), top + (bot - top) * i / (LAST - 1), C.rule, .18)),
    box(gx - 1.5, y - .45, 3, .9, { fill: C.red }),
    cap(gx - 6, top - 3.6, 12, '1F', { a: 'center', s: 1.3 }), cap(gx - 6, bot + 1.4, 12, floor(LAST), { a: 'center', s: 1.3 }),
    box(fx, 107.2, 21, 7, { stroke: C.red, lw: .3 }), cap(fx, 108.6, 21, floor(n), { a: 'center', s: 3.4, c: C.red, ls: .2 }),
    cap(odd ? 40 : 33, 109.8, 46, `PAGE ${n + 1} · FLOOR ${floor(n)}`, { a: odd ? 'right' : 'left', s: 1.3 })]; };
const head = (n, sec, title) => { const ox = n % 2 === 1 ? 9 : 10;
  return [cap(ox, 6.4, 70, 'BAROQUE · THE DESCENT', { s: 1.5 }), cap(ox + 50, 6.4, 50, sec, { s: 1.5, a: 'right', c: C.red }),
    line(ox, 9.4, ox + 100, 9.4, C.rule, .3), T(ox, 11.4, 100, title, { f: SERIF, wt: 800, s: 6.4, c: C.ink, lh: 1 })]; };
const page = (n, title, blocks, type = 'layout') => { C = shade(n); const b = typeof blocks === 'function' ? blocks(n) : blocks;
  return { id: `p${String(n).padStart(2, '0')}`, type, title, blocks: type === 'layout' ? [box(-4, -4, W + 8, W + 8, { fill: C.ground }), ...b, ...folio(n)] : b }; };
const prose = (n, sec, title, text, o = {}) => page(n, title, n2 => { const ox = n2 % 2 === 1 ? 9 : 10, sh = o.shots || [];
  return [...head(n2, sec, title), ...(o.kicker ? [cap(ox, 21, 100, o.kicker, { c: C.red, s: 1.7 })] : []),
    T(ox, o.kicker ? 25.5 : 21.5, sh.length || o.plate?.at === 'side' ? 57 : 100, text, { s: o.s || 2.5, lh: 1.4, h: o.h || 80 }),
    ...(sh[0] ? print(sh[0], ox + 60, 22.5, 40, 30, o.cap || '') : []), ...(sh[1] ? print(sh[1], ox + 60, 61, 40, 30, o.cap2 || '') : []), ...(o.plate ? plate(o.plate, ox) : []), ...(o.extra ? o.extra(ox) : [])]; });

export const SS = ['ss1', 'ss2', 'ss3', 'ss4', 'ss5', 'ss6', 'ss7', 'ss8', 'ss9', 'ss10', 'ss11', 'ss12'];
const LEGAL = 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Baroque © 1998, 1999 Sting. Baroque was never released in Europe on the PlayStation: this is an imagined PAL edition.';

export function build() {
  const P = [];
  P.push({ id: 'p00', type: 'cover', title: 'Cover', palCover: true, blocks: [] });
  P.push(prose(1, 'THE TOWN', 'Before you go down', '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.', { kicker: 'READ THIS ON THE SURFACE', s: 2.75, h: 78 }));
  const CONTENTS = [['The Blaze', 3], ['The Koriel’s charge', 4], ['Controls', 5], ['The town', 6], ['Reading the screen', 7], ['Vitality', 8], ['Death', 9], ['The Nerve Tower', 10], ['Items', 11], ['The Angelic Rifle', 12], ['Consciousness Orbs', 13], ['Meta-Beings', 14], ['Those you will meet', 15], ['Baroques', 16], ['Field notes', 17], ['Behind the scenes', 18], ['Notes for this edition', 19], ['Your descents', 20], ['Memo', 21], ['The bottom floor', 22]];
  P.push(page(2, 'Contents', n => [...head(n, 'THE TOWN', 'Contents'), cap(10, 20.4, 100, 'EVERY PAGE IS ONE FLOOR FURTHER DOWN', { s: 1.5, c: C.red }),
    ...CONTENTS.flatMap(([t, p], i) => { const y = 24.6 + i * 4.05; return [T(10, y, 70, t, { s: 2.3 }), line(10, y + 3.3, 110, y + 3.3, C.rule, .15), cap(78, y + .5, 32, floor(p), { a: 'right', c: C.red, s: 1.9 })]; })]));
  P.push(prose(3, 'THE TOWN', 'The Blaze', 'On 14 May 2032 the world burnt. A great heat wave, the **Blaze**, swept across the planet, and nothing that lived through it came out the same.\n\nWhat is left of humanity has been bent out of shape, each person by their own delusions: their **baroques**. Some still talk to you. Some only repeat themselves. Some have stopped being people at all.\n\nIn the middle of the wasteland stands the **Nerve Tower**, and it goes down.', { shots: [SS[0], SS[1]], cap: 'What is left' }));
  P.push(prose(4, 'THE TOWN', 'The Koriel’s charge', 'You have no name, no voice and no memory. You know only that you have done something terrible, and that you cannot remember what.\n\nThe **Koriel**, robed members of the **Order of Malkuth**, send you into the Nerve Tower. You have been given the power to **purify**: to free the creatures inside from the delusions that made them. At the bottom of the tower lies the **Archangel**, who leads the Order.\n\nGo down. Purify what you find. Perhaps your sin is waiting at the bottom too.', { shots: [SS[2]], cap: 'The way in' }));
  const CONTROLS = [['D-pad', 'Walk forward and back; turn left and right'], ['L1 / R1', 'Step sideways'], ['Circle', 'Confirm; talk; examine'], ['Cross', 'Cancel'], ['Square', 'Attack with your weapon'], ['Triangle', 'Open the item menu'], ['Start', 'Pause'], ['Select', 'Show the floor map']];
  P.push(page(5, 'Controls', n => [...head(n, 'THE TOWN', 'Controls'), cap(9, 20.6, 101, 'STANDARD LAYOUT · TO CHECK IN THE GAME', { c: C.red, s: 1.6 }),
    { t: 'table', x: 9, y: 25, w: 101, cols: [.26, .74], rows: [['Button', 'In the tower'], ...CONTROLS], s: 2.35, rh: 6.2, head: true, hf: C.ink, hc: C.ground, fills: [C.panel, C.ground], c: C.text, line: C.rule, f: BODY },
    T(9, 84, 101, 'You see the tower through his eyes. The D-pad walks and turns, as in the dungeon games of old: turn to face what you want to strike before you strike it.', { s: 2.35, lh: 1.4, h: 18 })]));
  P.push(prose(6, 'THE TOWN', 'The town', 'Each time you wake, you wake in what is left of the town at the foot of the tower. Talk to everyone. What they say changes as you go deeper, and the story is told as much by them as by anything below.\n\nWhen you are ready, walk into the tower. Nothing you see on one visit will be where it was on the next.\n\nSaving needs a memory card with **3 free blocks**.', { shots: [SS[3], SS[4]], cap: 'Waking' }));
  P.push(page(7, 'Reading the screen', n => [...head(n, 'THE TOWER', 'Reading the screen'), T(10, 21.5, 100, 'Two numbers keep you alive. Watch them both.', { s: 2.4, c: C.soft }),
    ...print(SS[5], 10, 27, 60, 45, ''),
    ...[['HP', 'Your health. Lose it all and you die.'], ['VT', 'Vitality. It drains as you walk; when it is gone, HP drains instead.'], ['FLOOR', 'How far down you are, in the readout this manual borrows.']].flatMap(([k, v], i) => [box(74, 27 + i * 15.5, 36, 13.5, { fill: C.panel, stroke: C.rule, lw: .2 }), cap(76, 28.6 + i * 15.5, 32, k, { c: C.red, s: 2.4 }), T(76, 32.6 + i * 15.5, 32, v, { s: 2, lh: 1.3, h: 7.4 })]),
    T(10, 77, 100, 'The number in the circle on the screen is the floor. On the way down, it only grows.', { s: 2.35, lh: 1.4, h: 22 })]));
  P.push(prose(8, 'THE TOWER', 'Vitality', 'Hunger is the first enemy. Your **Vitality** falls with every step you take in the tower. When it reaches nothing, your **HP** starts to fall in its place, and it does not stop.\n\nEat to live. The **flesh** and **hearts** you find restore you; some do more than others, and not all of them are safe.\n\nThere is no shame in turning back for the town. There is no turning back at all once you are dead.', { shots: [SS[6]], cap: 'Something to eat' }));
  P.push(prose(9, 'THE TOWER', 'Death', 'You will die in the tower. You are meant to.\n\nThere is **no game over**. When you die you wake again in the town, without what you carried, and the tower behind you has changed its shape. But the world has not gone back to where it was. People say new things. Doors that were shut may open.\n\nEvery death is a step forward in the story. Remember what you learnt on the way down; it is all you get to keep.', { kicker: 'AND AFTERWARDS', plate: { src: SS[1], cap: 'The world has moved on', at: 'side' }, extra: ox => [ring(ox + 50, 84, 9, { stroke: C.rule, lw: .3 }), ring(ox + 50, 84, 5.5, { stroke: C.red, lw: .3 }), cap(ox, 96, 100, 'WAKE · DESCEND · DIE · WAKE', { a: 'center', s: 1.6 })], h: 58 }));
  P.push(prose(10, 'THE TOWER', 'The Nerve Tower', 'The tower is not built; it grows. Its floors are laid out afresh every time you enter, and each one hides a **portal** that takes you to the floor below.\n\nAs the story moves on, the tower reaches deeper than it did before. Floors you could not reach become the way on.\n\nThere is no map to give you here. This manual can only count the floors for you, one page at a time.', { shots: [SS[7], SS[8]], cap: 'Further down' }));
  P.push(prose(11, 'THE TOWER', 'Items', 'You will find weapons and armour, things to eat, and stranger things that seem to do nothing at all.\n\nIn Baroque, **how and when** you use an item matters as much as having it. Something useless on one floor may be the only answer on another. If you are not sure what a thing does, keep it, and try it somewhere new.\n\nYou can carry only so much. What you leave behind in the tower stays behind.', { shots: [SS[9]], cap: 'What you carry' }));
  P.push(prose(12, 'THE TOWER', 'The Angelic Rifle', 'You are given the **Angelic Rifle** before you go down. Whatever it hits dies, in a single shot.\n\nIts bullets are **Littles**: small creatures that are the embodiment of pain, kept in glass ampoules. There are very few of them. Spend one only when you have to.\n\nA full rifle is a promise you can keep once or twice. An empty one is only something heavy to carry.', { kicker: 'ONE SHOT, ONE DEATH', plate: { src: SS[9], cap: 'Worth a Little?', at: 'side' }, extra: ox => [...Array.from({ length: 6 }, (_, i) => [box(ox + 18 + i * 11, 80, 5, 12, { stroke: C.red, lw: .3, r: 2.4 }), box(ox + 19.2 + i * 11, 85, 2.6, 5.6, { fill: i < 2 ? C.red : C.rule, r: 1.2 })]).flat(), cap(ox, 95.5, 100, 'AMPOULES', { a: 'center', s: 1.5 })], h: 52 }));
  P.push(prose(13, 'THE DEPTHS', 'Consciousness Orbs', 'In the tower are **Consciousness Orbs**. Throw an item into one and it is not lost: in your next life, someone in the town will hand it back to you.\n\nThat is the only way to carry anything past your death. Choose carefully what you send ahead. At first the orbs will keep only a few things for you.', { kicker: 'WHAT CROSSES OVER', plate: { src: SS[10], cap: 'Deeper still', at: 'side' }, extra: ox => [ring(ox + 50, 80, 13, { stroke: C.ink, lw: .35 }), ring(ox + 50, 80, 9, { stroke: C.rule, lw: .2 }), ring(ox + 46, 76, 2.4, { fill: C.panel }), cap(ox, 97, 100, 'THROW IT IN NOW · TAKE IT BACK LATER', { a: 'center', s: 1.5 })], h: 44 }));
  P.push(prose(14, 'THE DEPTHS', 'Meta-Beings', 'The creatures of the tower were human once. Each of them lost itself to the delusion inside it, and the delusion is what you fight.\n\nThey are **Meta-Beings**. You can kill them. Or you can do what you were sent to do, and **purify** them.\n\nNot all of them want to be saved.', { shots: [SS[10], SS[11]], cap: 'Meta-Beings' }));
  const WHO = [['The Koriel', 'The robed ones of the Order of Malkuth, who send you down.'], ['The Archangel', 'Leader of the Order. He lies on an orb at the very bottom of the tower.'], ['The Horned Girl', 'She speaks the thoughts of others, and has lost her own.'], ['Alice', 'One of the people of the town. Who she is, you will learn on the way down.'], ['Eliza', 'Another of the people of the town, with a story of her own.'], ['The Littles', 'Small, winged, and made of pain.']];
  P.push(page(15, 'Those you will meet', n => [...head(n, 'THE DEPTHS', 'Those you will meet'), T(9, 21.5, 101, 'Names as the English translation gives them. What they want is for you to find out.', { s: 2.25, c: C.soft }),
    ...WHO.flatMap(([nm, role], i) => { const col = i % 2, row = Math.floor(i / 2), x = 9 + col * 51, y = 28.5 + row * 24; return [line(x, y, x + 49, y, C.red, .3), T(x, y + 2, 49, nm, { f: SERIF, wt: 800, s: 3.6, c: C.ink, lh: 1 }), T(x, y + 7.6, 49, role, { s: 2.2, lh: 1.32, h: 14 })]; })]));
  P.push(prose(16, 'THE DEPTHS', 'Baroques', 'The word comes from the Portuguese **barroco**: a pearl that grew wrong. Misshapen, irregular, and prized all the same.\n\nIn this world a **baroque** is a delusion: the thing a person cannot stop believing, the shape their mind has grown into. After the Blaze, everyone has one. Some have nothing else left.\n\nListen for them. Every baroque you hear is a piece of the truth, bent out of shape.', { kicker: 'A PEARL THAT GREW WRONG', plate: { src: SS[0], cap: 'What is left of the town', at: 'side' }, extra: ox => [{ t: 'poly', pts: Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * Math.PI, r = 9 + 1.6 * Math.sin(a * 3) + .9 * Math.cos(a * 5); return [ox + 50 + r * Math.cos(a), 86 + r * .9 * Math.sin(a)]; }), fill: C.panel, stroke: C.ink, lw: .3 }], h: 56 }));
  P.push(prose(17, 'THE DEPTHS', 'Field notes', '**Watch your Vitality.** It runs out before your nerve does.\n\n**Keep the rifle for the worst.** Every Little you spend is one you will not have.\n\n**Feed the orbs.** What you throw in now is what you start with next time.\n\n**Go back and listen.** After every death, talk to everyone again. Something will have changed.\n\n**Try things.** An item that does nothing here may be the answer further down.', { s: 2.55, h: 50, plate: { src: SS[7], cap: 'One more floor', at: 'foot' } }));
  P.push(page(18, 'Behind the scenes', n => [...head(n, 'THE BOTTOM', 'Behind the scenes'), T(9, 21.5, 60, 'Baroque was made by **Sting** and first came out in Japan on the Sega Saturn on 21 May 1998. This PlayStation version followed on **28 October 1999**, with the subtitle 歪んだ妄想, “distorted delusions”.\n\nIt was directed and written by Kazunari Yonemitsu, with characters by Hyōju Mū and music by Masaharu Iwata. Eisaku Kitō led the CG design and made the figure on the cover.\n\nThe game was remade for the PlayStation 2 in 2007, and that version reached English. The PlayStation original never did.', { s: 2.25, lh: 1.38, h: 82 }),
    ...print('jpfront', 73, 23, 37, 37, 'The 1999 Japanese cover', { fit: 'contain' }), ...print('jpdisc', 75.5, 68, 32, 32, 'The Japanese disc', { frame: null, shadow: false, r: 16 })]));
  P.push(prose(19, 'THE BOTTOM', 'Notes for this edition', 'This box follows Sting’s 1999 Japanese first print with its words put into English. The back and the disc’s buckling grid are as Sting printed them.\n\nKitō’s figure on the front is printed in two inks, black and Baroque red, because the only copy of the cover to be found is too small to print as it was. The wall of text behind him was Japanese; here it is English, in a paler grey. The words on the front and the back are our translation of the Japanese, and follow the English fan translation of the game wherever it has the same lines.\n\nThe controls and the floor readout in this manual have still to be checked against the game.', { s: 2.45 }));
  P.push(page(20, 'Your descents', n => [...head(n, 'THE BOTTOM', 'Your descents'), T(10, 21.5, 100, 'Each life is one way down. Write it here before you forget it, because the tower will.', { s: 2.25, c: C.soft }),
    { t: 'table', x: 10, y: 28, w: 100, cols: [.12, .2, .38, .3], rows: [['Life', 'Deepest', 'Sent through an orb', 'Learnt'], ...Array.from({ length: 10 }, (_, i) => [String(i + 1), '', '', ''])], s: 2.1, rh: 6.4, head: true, hf: C.ink, hc: C.ground, fills: [C.panel, C.ground], c: C.text, line: C.rule, f: BODY }]));
  P.push(page(21, 'Memo', n => [...head(n, 'THE BOTTOM', 'Memo'), ...Array.from({ length: 15 }, (_, i) => line(9, 27 + i * 5.2, 110, 27 + i * 5.2, C.rule, .2))]));
  P.push(page(22, 'The bottom floor', n => [cap(10, 6.4, 100, 'BAROQUE · THE DESCENT', { s: 1.5 }),
    ring(59.5, 54, 17, { stroke: C.rule, lw: .3 }), ring(59.5, 54, 12, { stroke: C.rule, lw: .2 }), line(59.5, 20, 59.5, 54, C.red, .35),
    T(14, 80, 91, 'Here, at the bottom of the tower, the Archangel lies on a Consciousness Orb.', { f: SERIF, wt: 600, s: 3.2, c: C.ink, a: 'center', lh: 1.35 }),
    T(14, 92, 91, 'There are no more pages below this one.', { s: 2.3, c: C.soft, a: 'center' })]));
  C = shade(LAST);
  P.push({ id: 'p23', type: 'back', title: 'Back cover', blocks: [box(-4, -4, W + 8, W + 8, { fill: '#050406' }),
    img('baroque-logo', 29.5, 34, 60, 9.4, { fit: 'contain' }), T(10, 47, 99, 'Distorted Delusions', { f: BODY, s: 2.8, c: RED, a: 'center' }),
    T(10, 66, 99, 'How can our sins be healed?', { f: SERIF, wt: 600, s: 3.6, c: '#efe9de', a: 'center', lh: 1.2 }),
    T(10, 92, 99, LEGAL, { s: 1.65, c: '#8a837a', lh: 1.4 }), T(10, 110, 99, 'SLPM 86341', { f: MONO, s: 1.9, c: '#efe9de' })] });

  const pages = { 'baroque-logo': A + 'original/logo.png', jpfront: A + 'psxdc/F-ALL.jpg', jpdisc: A + 'launchbox/disc-japan.png', ...Object.fromEntries(SS.map(k => [k, `${A}psxdc/${k}.jpg`])) };
  const OUT = `games/${SLUG}/settings.json`, doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  doc.manual = { title: 'Baroque', serial: 'SLPM 86341', theme: 'localised', pw: '119', ph: '119', trim: true, accent: RED, accent2: '#08070a', pages: P };
  doc.images = { ...doc.images, manual: { cover: A + 'original/manual-cover.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg', pages } };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`${OUT}: ${P.length} pages`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) build();
