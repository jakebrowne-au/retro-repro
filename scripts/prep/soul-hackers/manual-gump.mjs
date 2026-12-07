// Writes the Soul Hackers manual: “GUMP operating manual” (Jake's pick, 6 December 2026; research/devil-summoner-
// soul-hackers.md, Manual concepts 1). 24 pages at 119 × 119 mm: the user guide for the gun-shaped summoning computer,
// in black and GUMP green, the late-90s handheld LCD look (Share Tech Mono for the readouts, Barlow for the text).
// The one idea: demons kept in the GUMP burn Magnetite, so the folio is a MAG counter on the outer corner that drains page
// by page, 9999 on page 1 to 0000 on page 22, with a ten-cell gauge beside it; the back cover says to recharge.
// Demon entries: race, level, personality and MG from the megaten fusion tool's Soul Hackers data (sources.md); myth
// lines are ours. Kazuma Kaneko's art fills the `kaneko:<id>` slots from art/manual/kaneko/<id>.png when Jake supplies
// scans; until then each entry shows an empty plate.
// Names follow the 3DS English release (Jake's rule for the Persona set, 6 December 2026).
// Run: node scripts/prep/soul-hackers/manual-gump.mjs
import fs from 'fs';

const W = 119, A = 'art/', SLUG = 'soul-hackers';
const BODY = 'Barlow,"Libre Franklin",sans-serif', COND = '"Barlow Condensed",Barlow,sans-serif', MONO = '"Share Tech Mono","Courier New",monospace';
const C = { ground: '#0b100c', deep: '#050806', panel: '#122016', lcd: '#16261a', rule: '#26402c', accent: '#8ff25e', amber: '#f2b23a', bone: '#eaf3e6', text: '#cfdccb', soft: '#88a088', frame: '#cfe8c8' };

const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.45, f: BODY, c: C.text, lh: 1.42, wt: 400, bc: C.accent, ...o });
const mono = (x, y, w, text, o = {}) => T(x, y, w, text, { f: MONO, s: 2, c: C.soft, ls: .08, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (x0, y0, x1, y1, c, lw = .3, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c: c || C.rule, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
// faint LCD scan lines over the ground, and the foot strip that holds the folio
const ground = () => [box(-4, -4, W + 8, W + 8, { fill: C.ground }), ...Array.from({ length: 30 }, (_, i) => line(-4, -2 + i * 4.2, W + 4, -2 + i * 4.2, '#0f1811', .5)),
  box(-4, 104, W + 8, 19, { fill: C.deep }), line(-4, 104, W + 4, 104, C.rule, .3)];

// the folio: an LCD readout on the outer corner, MAG and a ten-cell gauge draining from page 1 to page 22, and the page number
const mag = n => Math.round(9999 * (22 - n) / 21);
const folio = n => { const odd = n % 2 === 1, x0 = odd ? 76 : 9, v = mag(n), cells = Math.ceil(v / 1000), low = v < 2000;
  return [box(x0, 106.2, 34, 9.6, { fill: C.lcd, stroke: C.rule, lw: .25, r: .8 }),
    mono(x0 + 1.6, 107.3, 10, 'MAG', { s: 1.6, c: C.soft }), mono(x0 + 1.6, 110.4, 14, String(v).padStart(4, '0'), { s: 3.6, c: low ? C.amber : C.accent, lh: 1 }),
    ...Array.from({ length: 10 }, (_, i) => box(x0 + 15.6 + i * 1.7, 108.6, 1.2, 4.8, { fill: i < cells ? (low ? C.amber : C.accent) : '#1d3322' })),
    mono(odd ? 45 : 46, 109.3, 28, `P.${String(n).padStart(2, '0')}`, { a: odd ? 'right' : 'left', s: 2, c: C.soft })]; };
const head = (n, sec, title) => { const ox = n % 2 === 1 ? 9 : 10;
  return [mono(ox, 6.4, 70, 'GUMP OPERATING MANUAL', { s: 1.7 }), mono(ox + 50, 6.4, 50, sec, { s: 1.7, a: 'right', c: C.accent }),
    line(ox, 9.6, ox + 100, 9.6, C.accent, .3), mono(ox, 11.4, 100, `> ${title}`, { s: 5.6, c: C.bone, lh: 1, ls: 0 })]; };
const page = (n, title, blocks, type = 'layout') => ({ id: `p${String(n).padStart(2, '0')}`, type, title, blocks: type === 'layout' ? [...ground(), ...blocks, ...folio(n)] : blocks });
const print = (src, x, y, w, h, c) => [box(x - .8, y - .8, w + 1.6, h + 1.6, { fill: C.lcd, stroke: C.rule, lw: .25, r: .6 }), img(src, x, y, w, h),
  ...(c ? [mono(x, y + h + 1.4, w, c.toUpperCase(), { s: 1.5 })] : [])];
// round 2 (7 December 2026): Nemissa reads over Hitomi's shoulder: a pink handwritten aside, one per spread at most,
// never on the controls pages
const NEM = '#ff6fae', nem = (x, y, text, o = {}) => ({ t: 'note', x, y, text, s: 3.3, c: NEM, rot: -4, alpha: .95, ...o });
const prose = (n, sec, title, text, shots = [], o = {}) => { const ox = n % 2 === 1 ? 9 : 10, two = shots.length > 0;
  return page(n, title, [...head(n, sec, title), ...(o.kicker ? [mono(ox, 20.6, 100, o.kicker, { c: C.accent, s: 1.8 })] : []),
    T(ox, o.kicker ? 25.6 : 21.6, two ? 58 : 100, text, { s: o.s || 2.4, lh: 1.43, h: o.h || 80 }),
    ...(shots[0] ? print(shots[0], ox + 61, 23, 39, 29, o.cap || '') : []), ...(shots[1] ? print(shots[1], ox + 61, 62, 39, 29, o.cap2 || '') : []), ...(o.extra || [])]); };

// a registry entry: Kaneko plate, race and level, name, personality and MG, a line of myth
const entry = (d, x, y, w, h) => { const pw = Math.min(h - 2, w * .4), bx = x + pw + 4, bw = w - pw - 6;
  return [box(x, y, w, h, { fill: C.panel, stroke: C.rule, lw: .25 }),
    box(x + 1, y + 1, pw, h - 2, { fill: C.deep, stroke: C.rule, lw: .2 }),
    mono(x + 1, y + h / 2 - 1.4, pw, 'KANEKO', { a: 'center', s: 1.4, c: C.rule }), mono(x + 1, y + h / 2 + 1, pw, 'ART PLATE', { a: 'center', s: 1.4, c: C.rule }),
    img(`kaneko:${d.id}`, x + 1, y + 1, pw, h - 2, { fit: 'contain' }),
    mono(bx, y + 1.8, bw, `${d.race.toUpperCase()} · LV ${String(d.lv).padStart(2, '0')}`, { s: 1.7, c: C.accent }),
    T(bx, y + 4.6, bw, d.name, { f: MONO, s: 4.2, c: C.bone, lh: 1 }),
    mono(bx, y + 9.6, bw, `PERSONALITY ${d.tone.toUpperCase()}  ·  MG ${d.mg}`, { s: 1.55, c: C.amber }),
    T(bx, y + 12.6, bw, d.myth, { s: 1.95, lh: 1.34, h: h - 13.8 })]; };
const registry = (n, sec, title, intro, ids) => { const ox = n % 2 === 1 ? 9 : 10, k = ids.length, top = 27.5, h = (100.5 - top - (k - 1) * 2) / k;
  return page(n, title, [...head(n, sec, title), T(ox, 20.8, 100, intro, { s: 2.15, c: C.soft, lh: 1.38 }), ...ids.map((id, i) => entry(D[id], ox, top + i * (h + 2), 100, h)).flat()]); };

// race, level, personality (tone) and MG from the fusion tool's data/dssh/demon-data.json; myth lines are ours
const D = {
  pixie: { name: 'Pixie', race: 'Fairy', lv: 2, tone: 'Kind', mg: 32, myth: 'A small winged sprite of English folklore: playful, curious and easily offended. Every summoner’s first friend.' },
  jackfrost: { name: 'Jack Frost', race: 'Fairy', lv: 15, tone: 'Sly', mg: 239, myth: 'The spirit of winter who paints frost on the windows, here a grinning snowman with a cold touch.' },
  pyrojack: { name: 'Pyro Jack', race: 'Fairy', lv: 20, tone: 'Sly', mg: 318, myth: 'Jack-o’-lantern, the soul turned away by heaven and hell, wandering the marshes with a coal in a turnip.' },
  nekomata: { name: 'Nekomata', race: 'Beast', lv: 28, tone: 'Sly', mg: 445, myth: 'A cat of Japanese legend that lived so long its tail split in two, and learned to walk on its hind legs.' },
  cuchulainn: { name: 'Cu Chulainn', race: 'Genma', lv: 39, tone: 'Calm', mg: 464, myth: 'The hound of Ulster, hero of the Irish Ulster Cycle, who held a ford alone against the armies of Connacht.' },
  yatagarasu: { name: 'Yatagarasu', race: 'Avian', lv: 50, tone: 'Kind', mg: 594, myth: 'The three-legged crow sent from heaven to guide Emperor Jimmu through the mountains of Kumano.' },
  titania: { name: 'Titania', race: 'Fairy', lv: 52, tone: 'Calm', mg: 826, myth: 'Queen of the fairies, who quarrels with Oberon over a changeling boy in A Midsummer Night’s Dream.' },
  lakshmi: { name: 'Lakshmi', race: 'Megami', lv: 58, tone: 'Kind', mg: 921, myth: 'Hindu goddess of fortune and beauty, born from the churning of the ocean of milk.' },
  thor: { name: 'Thor', race: 'Kishin', lv: 58, tone: 'Calm', mg: 689, myth: 'The Norse thunder god, whose hammer Mjölnir comes back to his hand after every throw.' },
  cerberus: { name: 'Cerberus', race: 'Beast', lv: 60, tone: 'Calm', mg: 953, myth: 'The three-headed hound that guards the gate of Hades, letting the dead in and none of them out.' },
  garuda: { name: 'Garuda', race: 'Avian', lv: 63, tone: 'Calm', mg: 749, myth: 'King of birds and mount of Vishnu, sworn enemy of the serpents, who stole the nectar of the gods.' },
  odin: { name: 'Odin', race: 'Deity', lv: 65, tone: 'Sly', mg: 1032, myth: 'All-father of the Norse gods, who gave an eye for wisdom and hanged himself on the World Tree to win the runes.' },
};
Object.entries(D).forEach(([id, d]) => (d.id = id));

const P = [];
P.push({ id: 'p00', type: 'cover', title: 'Cover', palCover: true, blocks: [] });
P.push(prose(1, '§ 0', 'Before you play', '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The discs.** Hold them by their edges, keep them clean and out of direct sunlight, and put them back in the case after use.', [], { kicker: 'READ BEFORE FIRST BOOT', s: 2.85, h: 76 }));
const CONTENTS = [['Boot: Amami City', 3], ['Controls', 4], ['Starting out', 5], ['The GUMP', 6], ['Talk', 7], ['Loyalty', 8], ['Magnetite', 9], ['Reading an entry', 10], ['Registry 01–03', 11], ['Fusion', 12], ['Registry 04–06', 14], ['Registry 07–09', 15], ['Registry 10–12', 16], ['The Spookies', 17], ['Paradigm X', 18], ['Behind the scenes', 19], ['Notes for this edition', 20], ['Your own entries', 21], ['Memo', 22]];
P.push(page(2, 'Contents', [...head(2, '§ –', 'Contents'),
  ...CONTENTS.flatMap(([t, n], i) => [T(10, 20.8 + i * 4.3, 70, t, { s: 2.3, wt: 500, c: C.bone }), mono(66, 21.1 + i * 4.3, 30, `MAG ${String(mag(n)).padStart(4, '0')}`, { a: 'right', s: 1.5 }), line(10, 24.3 + i * 4.3, 110, 24.3 + i * 4.3, C.rule, .18), mono(98, 21 + i * 4.3, 12, String(n).padStart(2, '0'), { a: 'right', c: C.accent, s: 2 })])]));
P.push(prose(3, '§ 1', 'Boot: Amami City', 'Amami City is a model town, wired from end to end. Algon Soft is about to open **Paradigm X** to every citizen: a virtual city where people can shop, meet and play without leaving home.\n\nYou are a member of the **Spookies**, a group of young hackers. Before the gates open, you break into the closed beta.\n\nInside, people’s souls are being taken. A gun-shaped computer, the **GUMP**, comes into your hands, and with it the power to call demons. Your friend **Hitomi** now shares her body with one: **Nemissa**.\n\nThis manual is the GUMP’s own.', ['ss4', 'ss6'], { cap: 'Amami City', cap2: 'The Spookies’ hideout', extra: [nem(64, 96.6, 'Hitomi says hi. I’m more fun.', { w: 46, s: 3 })] }));
const CONTROLS = [['D-pad', 'Walk; in the 3D dungeons, step forward and turn'], ['Circle', 'Confirm, talk, examine'], ['Cross', 'Cancel, go back'], ['Triangle', 'Open the command menu'], ['Start', 'Show the map'], ['Select', 'Not used']];
P.push(page(4, 'Controls', [...head(4, '§ 2', 'Controls'), mono(10, 20.6, 100, 'CONTROLLER · STANDARD LAYOUT (TO CHECK IN THE GAME)', { c: C.accent, s: 1.8 }),
  { t: 'table', x: 10, y: 25.4, w: 100, cols: [.24, .76], rows: [['Button', 'Use'], ...CONTROLS], s: 2.4, rh: 6.4, head: true, hf: C.rule, hc: C.bone, fills: [C.panel, C.ground], c: C.bone, line: C.rule, f: BODY },
  T(10, 73, 100, 'In battle, choose **Fight**, **Talk**, **Comp**, **Escape** or **Auto** for the round. Under Fight, each member of the party takes a **Sword**, **Gun**, **Summon**, **Item**, **Move** or **Guard** action. Comp opens the GUMP without leaving the battle.', { s: 2.4, lh: 1.45, h: 26 })]));
P.push(prose(5, '§ 3', 'Starting out', 'Insert disc 1, close the disc cover and switch the console on. Press Start at the title screen and choose a new game, or continue from your memory card. When the game asks for disc 2, change discs and press Circle.\n\nYou name the hero before the story begins. Out in Amami City you move between places on the city map; in buildings and dungeons the view drops to first person.\n\nSaving needs a memory card with 1 to 4 free blocks.', [], { h: 48, s: 2.6, extra: [...print('ss3', 9, 72, 46, 26, 'Home'), ...print('ss5', 62.5, 72, 46, 26, 'Out in the city')] }));
const FN = [['SUMMON', 'Call a demon from the GUMP into the party'], ['RETURN', 'Send a demon back to the GUMP'], ['ANALYSE', 'Read a demon’s race, level and skills'], ['MAP', 'The map draws itself as you walk'], ['SAVE', 'Save anywhere, mid-dungeon included'], ['FUSE', 'Fuse two demons into one (§ 9)']];
P.push(page(6, 'The GUMP', [...head(6, '§ 4', 'The GUMP'), mono(10, 20.6, 100, 'A COMPUTER IN THE SHAPE OF A GUN', { c: C.accent, s: 1.8 }),
  T(10, 25.6, 100, 'Every Devil Summoner carries a COMP, a summoning computer. Yours is a **GUMP**, built into a gun. It stores the demons you win over and keeps them ready to call. Open it from the command menu, or with **Comp** in battle.', { s: 2.45, lh: 1.44, h: 22 }),
  ...FN.flatMap(([k, t], i) => { const x = 10 + (i % 2) * 51, y = 50 + Math.floor(i / 2) * 15.6; return [box(x, y, 49, 13.6, { fill: C.panel, stroke: C.rule, lw: .25, r: .8 }), box(x + 1.6, y + 1.6, 15, 5.6, { fill: C.lcd, stroke: C.accent, lw: .25, r: .5 }), mono(x + 1.6, y + 2.8, 15, k, { a: 'center', s: 1.9, c: C.accent }), T(x + 1.6, y + 8.4, 46, t, { s: 2, lh: 1.3, c: C.bone })]; })]));
P.push(prose(7, '§ 5', 'Talk', 'Not every demon has to be fought. Choose **Talk** and you can try to win it over instead. Answer its questions, give it what it asks for, and it may agree to join you and go into the GUMP.\n\nEach demon speaks in its own way, and some can’t be talked to at all. Push your luck and it may turn on you, or simply leave.\n\nA demon will only join a summoner it respects: one whose level is high enough.', ['ss12', 'ss14'], { cap: 'Fight · Talk · Comp · Escape · Auto', cap2: 'The party’s actions', extra: [nem(71, 96.4, 'If it bores you, fuse it.', { w: 38 })] }));
const TONES = [['WILD', 'likes a fight'], ['CALM', 'keeps its head'], ['SLY', 'looks after itself'], ['KIND', 'looks after others'], ['DUMB', 'does as it pleases']];
P.push(page(8, 'Loyalty', [...head(8, '§ 6', 'Loyalty'), mono(10, 20.6, 100, 'A DEMON OBEYS BY ITS OWN NATURE', { c: C.accent, s: 1.8 }),
  T(10, 25.6, 100, 'A demon in your party is not a tool. Each has a **personality**, and it follows your orders as far as its **loyalty** to you allows. Give orders that suit its nature and its loyalty grows; go against it and the demon may ignore you, or act on its own.', { s: 2.4, lh: 1.44, h: 22 }),
  ...TONES.flatMap(([k, t], i) => [box(10, 50 + i * 9.4, 100, 8, { fill: i % 2 ? C.ground : C.panel, stroke: C.rule, lw: .2 }), mono(13, 52.2 + i * 9.4, 24, k, { s: 2.6, c: C.amber }), T(40, 52.4 + i * 9.4, 68, t, { s: 2.3, c: C.bone })]),
  mono(10, 98, 100, 'EVERY REGISTRY ENTRY GIVES THE DEMON’S PERSONALITY', { s: 1.5 })]));
P.push(page(9, 'Magnetite', [...head(9, '§ 7', 'Magnetite'), mono(9, 20.6, 100, 'THE GUMP RUNS ON IT', { c: C.accent, s: 1.8 }),
  T(9, 25.6, 101, '**Magnetite** (MAG) is the energy that keeps a summoned demon in this world. Every demon you have called out draws on your store as you walk, the strong ones more than the weak. Win battles to build it up again.\n\nRun dry, and your demons start to suffer.\n\nWatch the corner of every page in this manual: the counter is the GUMP’s, and it has been running since you opened it.', { s: 2.45, lh: 1.44, h: 46 }),
  box(9, 74, 101, 22, { fill: C.lcd, stroke: C.rule, lw: .3, r: 1 }), mono(13, 77, 30, 'MAG', { s: 2.2 }), mono(13, 81, 50, '9999', { s: 9, c: C.accent, lh: 1 }),
  ...Array.from({ length: 10 }, (_, i) => box(52 + i * 5.4, 79.4, 4, 12, { fill: C.accent })), mono(52, 93, 54, 'FULL · PAGE 01', { s: 1.5, a: 'right' }), nem(74, 19.6, 'Feed me, then.')]));
P.push(page(10, 'Reading an entry', [...head(10, '§ 8', 'Reading an entry'), T(10, 20.8, 100, 'The registry holds a dozen demons the GUMP knows. The rest is yours to fill.', { s: 2.25, c: C.soft, lh: 1.38 }),
  ...entry(D.pixie, 10, 29, 100, 32), mono(10, 66, 100, 'KEY', { c: C.accent, s: 1.8 }),
  T(10, 70, 100, '**Plate** Kazuma Kaneko’s drawing of the demon.\n**Race and LV** its family, and the level it is met at.\n**Personality** how it takes your orders (§ 6).\n**MG** its Magnetite figure (to check in the game).\n**Myth** who it was, long before it was yours.', { s: 2.3, lh: 1.5, h: 30 })]));
P.push(registry(11, '§ 9.1', 'Registry 01–03', 'Fairies: the first demons most summoners meet.', ['pixie', 'jackfrost', 'pyrojack']));
// 12–13 fusion, across the gutter: two demons in, one out, wired through the GUMP
const node = (x, y, label, o = {}) => [box(x, y, 26, 14, { fill: o.out ? C.lcd : C.panel, stroke: o.out ? C.accent : C.rule, lw: .35, r: 1 }), mono(x, y + 5.2, 26, label, { a: 'center', s: 2.2, c: o.out ? C.accent : C.bone })];
P.push(page(12, 'Fusion', [...head(12, '§ 10 · CENTRE', 'Fusion'), box(-4, 58, W + 8, 46, { fill: C.deep }),
  T(10, 20.8, 100, 'Two demons go in; one new demon comes out. Fusion used to need a laboratory. The GUMP does it anywhere, from the Comp menu, as long as you carry both demons.\n\nWhat comes out depends on the races of the two that go in, and what they knew may carry over.', { s: 2.4, lh: 1.44, h: 34 }),
  ...node(10, 64, 'DEMON A'), ...node(10, 84, 'DEMON B'), line(36, 71, 70, 81, C.accent, .4), line(36, 91, 70, 81, C.accent, .4), line(70, 81, 123, 81, C.accent, .4, { dash: [1, 1] }),
  mono(40, 99, 60, 'INPUT', { s: 1.5 }), nem(60, 61.5, 'Two dull ones make one less dull one.', { w: 50, s: 3 })]));
P.push(page(13, 'Fusion, continued', [...head(13, '§ 10 · CENTRE', 'Output'), box(-4, 58, W + 8, 46, { fill: C.deep }),
  line(-4, 81, 40, 81, C.accent, .4, { dash: [1, 1] }), box(40, 70, 30, 22, { fill: C.lcd, stroke: C.accent, lw: .4, r: 1 }), mono(40, 76, 30, 'GUMP', { a: 'center', s: 3, c: C.accent }), mono(40, 82, 30, 'FUSE', { a: 'center', s: 2, c: C.soft }),
  line(70, 81, 84, 81, C.accent, .4), ...node(84, 74, 'NEW', { out: true }), mono(60, 99, 50, 'OUTPUT', { s: 1.5, a: 'right' }),
  mono(9, 20.8, 100, 'YOUR FUSIONS', { c: C.accent, s: 1.8 }),
  ...Array.from({ length: 5 }, (_, i) => [line(9, 30 + i * 5.4, 110, 30 + i * 5.4, C.rule, .2), mono(9, 26.6 + i * 5.4, 12, `${String(i + 1).padStart(2, '0')}`, { s: 1.6 })]).flat()]));
P.push(registry(14, '§ 9.2', 'Registry 04–06', 'A cat, a hero and a crow.', ['nekomata', 'cuchulainn', 'yatagarasu']));
P.push(registry(15, '§ 9.3', 'Registry 07–09', 'A queen, a goddess and a god of thunder.', ['titania', 'lakshmi', 'thor']));
P.push(registry(16, '§ 9.4', 'Registry 10–12', 'The strongest the GUMP has on file. They will cost you.', ['cerberus', 'garuda', 'odin']));
P.at(-1).blocks.push(nem(80, 106.6, 'Worth every drop.', { s: 3 }));
const CAST = [['You', 'A young hacker of the Spookies, and now a Devil Summoner. You choose the name.'], ['Hitomi Tono', 'A Spookies member and your friend, who never meant to share her body with anyone.'], ['Nemissa', 'The demon who woke inside Hitomi. Curious about everything in the human world.'], ['Spooky', 'Founder and leader of the Spookies.'], ['Six', 'Spookies member. Never far from a joke.'], ['Lunch', 'Spookies member, at home in any network.']];
P.push(page(17, 'The Spookies', [...head(17, '§ 11', 'The Spookies'), T(9, 20.8, 101, 'A group of hackers who meet in a hideout in Amami City.', { s: 2.2, c: C.soft, lh: 1.38 }),
  ...CAST.flatMap(([nm, role], i) => { const col = i % 2, row = Math.floor(i / 2), x = 9 + col * 51, y = 28 + row * 17.4; return [box(x, y, 49, 15.6, { fill: C.panel, stroke: C.rule, lw: .25 }), T(x + 2, y + 1.8, 45, nm, { f: MONO, s: 3, c: C.bone, lh: 1 }), T(x + 2, y + 6.2, 45, role, { s: 1.95, lh: 1.32, h: 9 })]; }),
  ...print('ss17', 9, 82, 30, 18, ''), ...print('ss18', 44, 82, 30, 18, ''), mono(78, 90, 32, 'CAPTURES: JAPANESE DISC', { s: 1.4, a: 'right' })]));
// 18 round 2: the Paradigm X closed-beta login, the screen that starts the game, over a thin green wireframe city
const SKY = [[0, 14], [7, 14], [7, 6], [13, 6], [13, 10], [19, 10], [19, 2], [24, 2], [24, 9], [31, 9], [31, 4], [37, 4], [37, 12], [44, 12], [44, 0], [48, 0], [48, 8], [56, 8], [56, 5], [63, 5], [63, 11], [70, 11], [70, 3], [75, 3], [75, 9], [84, 9], [84, 6], [91, 6], [91, 13], [96, 13], [96, 14]];
P.push(page(18, 'Paradigm X', [...head(18, '§ 12', 'Paradigm X'),
  box(10, 20, 100, 40, { fill: C.deep, stroke: C.accent, lw: .3, r: 1 }),
  ...Array.from({ length: 6 }, (_, i) => line(12 + i * 19, 59.6, 32 + i * 19, 45.6 + (i % 3) * 2, C.rule, .18)),
  { t: 'line', pts: SKY.map(([x, y]) => [12 + x, 44 + y]), c: C.accent, lw: .25, alpha: .55 },
  mono(14, 22.6, 92, 'PARADIGM X · CLOSED BETA · LOG IN', { s: 1.7, c: C.accent }),
  mono(14, 28, 40, 'ID:', { s: 3, c: C.bone }), box(26, 27.4, 44, 4.6, { fill: C.lcd, stroke: C.rule, lw: .2 }), mono(27.4, 28.2, 40, '_', { s: 3, c: C.accent }),
  mono(14, 35, 40, 'PASS:', { s: 3, c: C.bone }), box(26, 34.4, 44, 4.6, { fill: C.lcd, stroke: C.rule, lw: .2 }), mono(27.4, 35.2, 40, '********', { s: 3, c: C.accent }),
  mono(74, 30.4, 32, 'ACCESS PENDING', { s: 1.8, c: C.amber, a: 'right' }),
  T(10, 63, 100, 'Paradigm X is a city inside the network, with streets, shops and a forum hall, open to anyone with a login. Algon Soft promises it will bring Amami together.\n\nAt times the GUMP shows you another person’s memories: a **Vision Quest**. You live a part of their life, and the story grows deeper for it.\n\n**Save often.** In a city that feeds on souls, the way out is never as short as it looks.', { s: 2.35, lh: 1.43, h: 38 })]));
P.push(page(19, 'Behind the scenes', [...head(19, '§ 13', 'Behind the scenes'),
  T(9, 21, 61, 'Soul Hackers came out on the Saturn in November 1997. This PlayStation version, ported by Tose, followed on 8 April 1999 with new events, a casino in Paradigm X, a digest of past events, PocketStation support and the once-rare extra dungeon.\n\nThe first Japanese print came in three discs: two for the game and a third, a preview of **Persona 2: Innocent Sin**, out that June. Later prints dropped the preview.\n\nKazuma Kaneko drew the characters and demons. The game first reached English on the Nintendo 3DS in 2013, and this edition takes its names from that release.', { s: 2.2, lh: 1.42, h: 82 }),
  ...print('jpfront', 73, 23, 37, 30, 'The 1999 Japanese cover'), img('jpdisc', 76, 64, 31, 31, { r: 15.5 }), mono(76, 96.6, 31, 'THE JAPANESE DISC 1', { s: 1.5, a: 'center' })]));
P.push(prose(20, '§ 14', 'Notes for this edition', 'This is a fan-made reproduction: the Japanese release of 1999 as it might have appeared in Europe, with the words in English. It is not an official release.\n\nThe box keeps Atlus’s cover. SOUL HACKERS was already in English; DEVIL SUMMONER is brushed in above the logo, in place of the red katakana that crossed it. The back copy is translated from the Japanese box.\n\nNames follow the 2013 English release. Demon figures come from community data for the Japanese game; anything marked “to check” has not yet been checked in the game.\n\nThe screens are from the Japanese disc.'));
const blank = (x, y, w, h) => [box(x, y, w, h, { fill: C.panel, stroke: C.rule, lw: .25 }), box(x + 1, y + 1, h - 2, h - 2, { fill: C.deep, stroke: C.rule, lw: .2 }),
  mono(x + h + 2, y + 2, 50, 'RACE · LV · PERSONALITY', { s: 1.5, c: C.accent }), line(x + h + 2, y + 9, x + w - 3, y + 9, C.rule, .2), line(x + h + 2, y + 14, x + w - 3, y + 14, C.rule, .2)];
P.push(page(21, 'Your own entries', [...head(21, '§ 15', 'Your own entries'), T(9, 20.8, 101, 'Register the demons you win over that this manual leaves out.', { s: 2.25, c: C.soft }), ...[0, 1, 2, 3].flatMap(i => blank(9, 26.6 + i * 19.3, 101, 17.6))]));
P.push(page(22, 'Memo', [...head(22, '§ –', 'Memo'), ...Array.from({ length: 15 }, (_, i) => line(10, 26 + i * 5.2, 110, 26 + i * 5.2, C.rule, .2)),
  mono(10, 100, 100, 'MAG LOW · RECHARGE IN BATTLE', { s: 1.6, c: C.amber })]));
// 23 back cover: the GUMP's screen, out of Magnetite
P.push(page(23, 'Back cover', [box(-4, -4, W + 8, W + 8, { fill: C.deep }),
  box(29.5, 16, 60, 40, { fill: C.lcd, stroke: C.rule, lw: .4, r: 2 }), mono(29.5, 22, 60, 'MAG 0000', { a: 'center', s: 6, c: C.amber, lh: 1 }),
  ...Array.from({ length: 10 }, (_, i) => box(36 + i * 4.8, 33, 3.6, 8, { fill: '#1d3322' })), mono(29.5, 46, 60, 'RECHARGE REQUIRED', { a: 'center', s: 2.2, c: C.soft }),
  T(10, 66, 99, 'Demon allies, talk and fusion.', { f: MONO, s: 3.6, c: C.bone, a: 'center', lh: 1.2 }),
  T(10, 80, 99, 'Devil Summoner: Soul Hackers © 1997, 1999 Atlus. All rights reserved. Fan-made reproduction of the Japanese release, localised into English. Not an official release and not affiliated with the original publisher or platform holder.', { s: 1.7, c: C.soft, lh: 1.4 }),
  mono(10, 110, 99, 'SLPS 01921–3', { s: 1.9, c: C.bone })], 'back'));

const SS = ['ss3', 'ss4', 'ss5', 'ss6', 'ss7', 'ss8', 'ss12', 'ss14', 'ss17', 'ss18'];
const pageImages = { jpfront: A + 'psxdc/hires-F-ALL.jpg', jpdisc: A + 'psxdc/D-ALL.jpg', ...Object.fromEntries(SS.map(k => [k, `${A}psxdc/${k}.jpg`])), ...Object.fromEntries(Object.keys(D).map(id => [`kaneko:${id}`, `${A}manual/kaneko/${id}.png`])) };
export function build() {
  const OUT = `games/${SLUG}/settings.json`, doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  doc.manual = { title: 'Devil Summoner: Soul Hackers', serial: 'SLPS 01921', theme: 'localised', pw: '119', ph: '119', trim: true, accent: C.accent, accent2: C.ground, pages: P };
  doc.images = { ...doc.images, manual: { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg', pages: pageImages } };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`${OUT}: ${P.length} pages`);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) build();
