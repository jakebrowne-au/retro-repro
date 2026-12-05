// Writes the manual of games/little-ralph: “Two Ralphs”, Jake's pick of 5 December 2026 (research/little-ralph.md,
// Manual concepts). A polite 1999-style manual – the official voice, set in the original manual's rounded gothic, its
// sky and townscape – that grown-up Ralph has got hold of and scribbled in, in pencil. The pictures are cut from the
// 1999 Japanese manual (art/manual-1999/page-NN.png, step 7 of npm run prep:little-ralph). Facts come from that
// manual and New Corporation's 1999 site (sources.md); Ralph's notes are his opinions. Theme: "tworalphs" (layout.js).
// Run: node scripts/prep/little-ralph/manual-two-ralphs.mjs
import fs from 'fs';

const OUT = 'games/little-ralph/settings.json';
const INK = '#2b2730', NAVY = '#1f2a6b', ORANGE = '#d9661f', SOFT = '#5b5866';

// A crop of a cleaned 1999 page, given on the 1400 px spread view (as manual-1999-masks.json): source pixels.
const C = (n, [x0, y0, x1, y1]) => { const off = n % 2 ? 0 : 700.2, k = 2843 / 1400, ky = 1410 / 694; return [Math.round((x0 - off) * k), Math.round(y0 * ky), Math.round((x1 - x0) * k), Math.round((y1 - y0) * ky)]; };
const pic = (n, view, x, y, w, h, o = {}) => ({ t: 'img', src: `m${String(n).padStart(2, '0')}`, crop: C(n, view), x, y, w, h, ...o });
const head = (text, o = {}) => ({ t: 'head', x: 10, y: 8.5, text, s: 5.8, w: 96, ...o });
const T = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.4, c: INK, lh: 1.42, wt: 500, bwt: 800, bc: NAVY, ...o });
const sub = (x, y, text, o = {}) => ({ t: 'text', x, y, w: 99, text, s: 3, c: NAVY, wt: 800, ...o });
const N = (x, y, text, o = {}) => ({ t: 'note', x, y, text, s: 3.9, ...o });               // Ralph, in pencil
const rule = (x, y, w) => ({ t: 'line', pts: [[x, y], [x + w, y]], c: 'rgba(31,42,107,.18)', lw: .25 });

const pages = [];
const add = (id, title, blocks, extra = {}) => pages.push({ id, type: 'layout', title, blocks, ...extra });
pages.push({ id: 'cover', type: 'cover', title: 'The Adventure of Little Ralph' });

// 2 ------------------------------------------------------------------------------------------------ before you play
add('warning', 'Before you play', [
  // the door frame Ralph measures himself against
  { t: 'box', x: -3, y: -3, w: 15, h: 125, grad: { to: 'r', stops: [[0, '#b98550'], [.7, '#cf9c62'], [1, '#a9773f']] } },
  { t: 'line', pts: [[12, -3], [12, 122]], c: 'rgba(80,50,20,.45)', lw: .35 },
  ...[22, 47, 72, 97].map(y => ({ t: 'line', pts: [[8.5, y], [12, y]], c: 'rgba(80,50,20,.35)', lw: .25 })),
  { t: 'line', pts: [[3, 21], [14.5, 21]], c: '#4a4a55', lw: .35, hand: true, seed: 2 },
  N(14.8, 18.2, 'RALPH – 18', { s: 3.6, rot: 0 }), N(15.2, 22.4, '(the real one)', { s: 2.8, rot: 0 }),
  { t: 'line', pts: [[3, 75], [14.5, 75]], c: '#4a4a55', lw: .35, hand: true, seed: 4 },
  N(14.8, 72.2, 'RALPH – NOW', { s: 3.6, rot: 0 }), N(15.2, 76.4, 'not funny', { s: 2.8, rot: 0 }),
  head('Before you play', { x: 34, w: 75 }),
  T(34, 24, 75, 'A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, see a doctor before you play.\n\nStop playing at once and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any movement you cannot control.\n\nPlay in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\nHold the disc by its edges, keep it clean and out of direct sunlight, and put it back in its case after play.', { s: 2.25, h: 72 }),
  N(52, 98, 'Nobody reads this page.\nRead it anyway.   – R', { rot: -4, s: 4.2 }),
]);

// 3 ------------------------------------------------------------------------------------------------ contents
const toc = [['The story', 4], ['The world', 5], ['Friends', 6], ['The other lot', 7], ['Starting the game', 8], ['The screen', 9],
  ['Then and now', 10], ['Controls', 12], ['Versus mode', 13], ['Items', 14], ['Points and the fruit chain', 15], ['The eight stages', 16],
  ['Techniques', 18], ['Staff', 19]];
add('contents', 'Contents', [
  head('Contents'),
  ...toc.flatMap(([t, n], i) => { const y = 24 + i * 5.9; return [
    T(14, y, 70, t, { s: 2.75, wt: 700, c: t === 'Then and now' ? NAVY : INK }),
    { t: 'line', pts: [[14 + t.length * 1.45 + 3, y + 2.1], [96, y + 2.1]], c: 'rgba(31,42,107,.35)', lw: .35, dash: [.01, 1.1] },
    T(96, y, 10, String(n), { s: 2.75, wt: 800, c: ORANGE, a: 'right' })]; }),
  N(70, 56.4, 'me. both of me.', { circle: [12, 58.6, 30, 6.4], arrow: [[69, 59], [44, 61]], rot: -2 }),
  N(64, 76, 'skip to here', { arrow: [[63, 77.5], [48.5, 72.5]], rot: 3 }),
]);

// 4 ------------------------------------------------------------------------------------------------ the story
add('story', 'The story', [
  head('The story'),
  T(10, 23, 75, 'For as long as anyone could remember, the world had known peace. Then, without warning, the demons – dwellers of the dark – began their invasion, and people were driven back, little by little.\n\nThey began to put their hopes in a legendary Holy Sword, a sword with a will of its own that appears whenever the world is in danger. And in those days there was one boy who fought the demons.\n\n**His name was Ralph.**\n\nOrphaned young, he grew up with Leticia, who had lost her parents too, in Casua, a town in the mountains. As the demons attacked and the town prayed for the Holy Sword, he fought on alone to protect his home, and Leticia.\n\nThen, one night of rolling thunder, Valgo, a general of the demons, came to Casua. He had heard the stories about Ralph, and had come to settle things himself.', { s: 2.38, h: 86 }),
  N(87, 50, 'BOY?!\nI’m eighteen.', { arrow: [[87, 47], [80, 44]], rot: 4 }),
  N(34, 50.2, '← that’s me.', { rot: -3, s: 3.6 }),
  N(86, 104, 'He started it.', { rot: -5 }),
]);

// 5 ------------------------------------------------------------------------------------------------ the world (map)
add('world', 'The world', [
  head('The world'),
  T(10, 21, 99, 'The world is in two parts. One is the ordinary world, home to Casua and the desert beyond it, which the demons mean to conquer. The other is a lost continent, where a civilisation of magic and science once flourished. A barrier from those days still stands, and the demons have made it their stronghold.', { s: 2.25 }),
  pic(4, [760, 255, 1392, 672], 4, 39, 111, 76, { fade: { b: 4, t: 2, l: 2, r: 2 } }),
  N(60, 104, 'home.\n(what’s left of it)', { arrow: [[60, 103], [56, 89]], rot: -6 }),
  N(82, 61, 'sand. in EVERYTHING.', { arrow: [[93, 65.5], [97, 77]], rot: 5, s: 3.5 }),
  N(66, 39.5, 'how does that\neven stay up??', { arrow: [[65, 42], [59, 44.5]], rot: 3, s: 3.5 }),
], { townAlpha: .12 });

// 6 ------------------------------------------------------------------------------------------------ friends
add('friends', 'Friends', [
  head('Friends'),
  pic(5, [30, 172, 216, 672], 6, 24, 31, 83, { fade: { b: 5, t: 3 } }),
  sub(40, 24, 'Leticia'),
  T(40, 29.5, 69, 'Seventeen. She lost her parents when she was small. She was born able to use magic, though even she does not know why, and because some people fear it, she keeps it hidden. In the opening, Valgo carries her off.', { s: 2.35 }),
  N(56, 52, 'don’t tell her I said she’s nice', { rot: -3, s: 3.4 }),
  pic(5, [208, 543, 324, 666], 40, 66, 20, 21),
  sub(62, 67, 'Feirio'),
  T(62, 72.5, 47, 'A creature of a mysterious kind. It has followed Ralph ever since he found it when he was little, and backs up his attacks with covering fire.', { s: 2.35 }),
  N(66, 92, 'it eats my lunch.\nevery day.', { rot: 4, s: 3.5 }),
  rule(40, 102, 69),
  T(40, 104, 69, '**Ralph** gets two pages of his own: see Then and now, page 10.', { s: 2.3 }),
]);

// 7 ------------------------------------------------------------------------------------------------ the other lot
const cell = (x, y, n, view, name, text, note) => [
  pic(n, view, x, y, 22, 36, { fade: { b: 3 } }),
  sub(x + 24, y + 1, name, { s: 2.8, w: 25 }),
  T(x + 24, y + 6, 25, text, { s: 1.95, lh: 1.34, h: 31 }),
  ...(note ? [note] : []),
];
add('rivals', 'The other lot', [
  head('The other lot'),
  ...cell(9, 22, 6, [838, 14, 1064, 352], 'Obarle', 'Keeper of the Casua Waterworks. Knows more than anyone in town and loves machines. A bit of a meanie, but a little lonely.'),
  ...cell(60, 22, 6, [1160, 14, 1400, 392], 'Wiki', 'Thought to be 3,000 years old, and calls himself the prince of the demons. Grown up outside, a child inside.', N(86, 52, '3,000 and still a brat', { rot: -4, s: 3.2 })),
  ...cell(9, 62, 6, [742, 228, 1032, 690], 'Travant', 'Born of a sudden mutation in a reptile. His strength is said to outdo even Valgo’s.'),
  ...cell(60, 62, 6, [1062, 158, 1282, 690], 'Valgo', 'Number one among the demons, leading the invasion. He hunts the Lost Clan, heirs of the ancient civilisation; nobody knows why.', N(83, 92, 'nobody needs that\nmany muscles', { rot: 3, s: 3.2 })),
  rule(10, 103, 99),
  T(10, 104.5, 99, 'Also waiting for you: Sufio, guardian of the pyramid; Juggler, the sky dragon; Ferica, who keeps the castle gate; and someone at the very end.', { s: 2, c: SOFT }),
]);

// 8 ------------------------------------------------------------------------------------------------ starting the game
const opts = [['KEY CONFIG', 'Change the buttons, by TYPE or one by one.'], ['SOUND', 'Sound options, including PSG mode, one of this game’s special features.'],
  ['RANK', 'EASY or NORMAL. EASY ends after stage 5 of the 8, with an ending of its own.'], ['AUTO SAVE', 'ON saves to the Memory Card whenever you return to the title screen.'],
  ['SAVE · LOAD', 'Save to, or load from, the Memory Card.'], ['CLEAR', 'Clear the LOCAL RANKING or the PLAYER DATA.']];
add('start', 'Starting the game', [
  head('Starting the game'),
  pic(7, [36, 106, 262, 274], 10, 23, 38, 28, { r: .8, line: ['rgba(0,0,0,.25)', .25] }),
  T(51, 22.5, 58, 'Put the disc in your PlayStation and switch it on. After the company logo the opening demo begins: press Start for the title menu. It has three choices at first, and more appear as you get further.', { s: 2.25 }),
  sub(10, 55, 'The title menu', { s: 2.8 }),
  T(10, 60, 99, '**GAME START**  play from the beginning.   **DATA NOTE**  your records (page 9).   **OPTION**  the settings below.', { s: 2.2 }),
  sub(10, 68, 'Options', { s: 2.8 }),
  ...opts.map(([k, v], i) => T(10, 73.5 + i * 5.1, 99, `**${k}**  ${v}`, { s: 2.15 })),
  N(74, 64.5, 'PSG mode = proper old beeps.\nturn it on.', { rot: -3, s: 3.3, arrow: [[73, 67], [70, 78.5]] }),
  N(16, 106, 'EASY is for babies. (I play EASY.)', { rot: -2, s: 3.4 }),
]);

// 9 ------------------------------------------------------------------------------------------------ the screen
add('screen', 'The screen', [
  head('The screen'),
  pic(8, [800, 181, 1022, 356], 10, 23, 38, 29.5, { r: .6 }),
  T(52, 22.5, 57, '**HI**  the high score: press Select to swap it for the stage and the time left.\n**Hearts**  hearts collected, and how many make a 1UP.\n**Ralph**  lives left.   **Score**  your points so far.', { s: 2.1, lh: 1.38 }),
  N(64, 52, 'collect these. trust me.', { rot: -3, s: 3.3, arrow: [[63, 52.5], [36, 26]] }),
  pic(8, [795, 441, 1001, 586], 10, 58, 34, 24, { r: .6 }),
  T(48, 58, 61, 'Against some bosses the screen changes to a one-on-one fight, with both names and both health bars along the bottom: see page 11.', { s: 2.1 }),
  rule(10, 86, 99),
  sub(10, 88, 'The Data Note', { s: 2.8 }),
  T(10, 93.5, 99, 'Choose DATA NOTE on the title menu. **Best 20** shows the rankings: LOCAL holds your own scores, GLOBAL can merge in friends’ rankings. **Player data** lists all your play, with the password for your high score. **Combine record** merges the GLOBAL rankings on the Memory Cards in slots 1 and 2.', { s: 2.05, h: 18 }),
]);

// 10–11 ---------------------------------------------------------------------------------------- then and now (centre)
add('then-now', 'Then and now', [
  head('Then and now'),
  pic(5, [318, 66, 696, 628], 56, 22, 63, 94, { fade: { b: 6, l: 3 } }),
  { t: 'line', pts: [[46, 25.5], [58, 25.5]], c: '#4a4a55', lw: .35, hand: true, seed: 6 }, N(46.5, 21.8, '18', { s: 4.4, rot: 0 }),
  { t: 'line', pts: [[46, 62.5], [69, 62.5]], c: '#4a4a55', lw: .35, hand: true, seed: 8 }, N(47.5, 58.8, '8', { s: 4.4, rot: 0 }),
  sub(10, 24, 'Then: little Ralph', { s: 2.8, w: 36 }),
  T(10, 29.5, 36, 'Valgo’s magic turned him into a boy of about 8. That is how he looks for most of the adventure: small, quick, and armed with a sword nearly as big as he is.', { s: 2.15 }),
  sub(10, 58, 'Now: Ralph, 18', { s: 2.8, w: 36 }),
  T(10, 63.5, 36, 'His real age. Meet an enemy with strong magic and he grows back to his true form for a while – and the fight becomes one-on-one.', { s: 2.15 }),
  rule(10, 86, 36),
  T(10, 88, 36, '“Foul-mouthed and contrary – but maybe kind underneath?”', { s: 2.25, wt: 700, c: NAVY }),
  T(10, 99, 36, 'His official profile, 1999', { s: 1.8, c: SOFT }),
  N(11, 106, 'who wrote this?!', { rot: -4, s: 3.6 }),
], { folio: true });
const vs = (y, view, title, text) => [pic(14, view, 10, y, 27, 15.5, { r: .5 }), sub(40, y, title, { s: 2.6, w: 69 }), T(40, y + 4.5, 69, text, { s: 2, lh: 1.34 })];
add('duel', 'One fight, full size', [
  head('One fight, full size'),
  T(10, 21.5, 99, 'Meet strong magic, and he is himself again – for one fight. Against certain bosses the game becomes a duel, fought like a fighting game.', { s: 2.3 }),
  ...vs(34, [800, 136, 975, 236], 'Attack', 'Weak and strong attacks; press both together for a special attack. Special moves are made with command inputs (page 13).'),
  ...vs(54, [800, 273, 975, 373], 'Guard', 'Press away from your opponent. Stand or crouch to match their attack; guarding a special move still costs a little health.'),
  ...vs(74, [800, 411, 975, 501], 'Throw', 'Up close, press left or right with strong attack to grab and throw. Some characters throw in mid-air.'),
  ...vs(94, [800, 541, 975, 616], 'Jump', 'Over your opponent, or over what they throw. The Super Jump gets you out of a corner.'),
  N(78, 28.5, 'grown-up me. much better.', { rot: -4, s: 3.4 }),
]);

// 12 ------------------------------------------------------------------------------------------------ controls
const skill = (y, view, name, text) => [pic(12, view, 10, y, 12, 13, { r: .4 }), sub(25, y, name, { s: 2.6, w: 84 }), T(25, y + 4.3, 84, text, { s: 2.05, lh: 1.32 })];
add('controls', 'Controls', [
  head('Controls'),
  T(10, 21.5, 99, '**Cross** jump   **Square** attack   **Start** pause   **Select** swap the high score for the stage and time\n**← →** move, and steer your landing in mid-air   **↓** crouch   **↑** not used, except in versus mode, where it jumps', { s: 2.2, lh: 1.5 }),
  T(10, 33, 99, 'These are the default buttons. Change them under KEY CONFIG on the Options screen. The Analog Controller works the same way; its sticks are not used.', { s: 1.9, c: SOFT }),
  sub(10, 42, 'Sword skills'),
  ...skill(48, [925, 145, 990, 215], 'Jump attack', 'Attack while jumping. Press a direction just before attack to choose which way you strike.'),
  ...skill(63, [925, 232, 990, 302], 'Crouch attack', 'Hold ↓ and attack. It reaches further than a Normal attack: very handy once you have the knack.'),
  ...skill(78, [925, 320, 990, 392], 'Swing attack · double power', 'After a Normal attack, keep holding attack and Ralph raises his sword. Let go to Swing (page 18).'),
  ...skill(93, [925, 408, 990, 480], 'Helmet-splitter · triple power', 'In mid-air, hold ↓ and attack. Just the thing for anything below you.'),
  N(88, 72.5, 'Swing. learn it.\nlove it.', { rot: 5, s: 3.5 }),
]);

// 13 ------------------------------------------------------------------------------------------------ versus mode
add('versus', 'Versus mode', [
  head('Versus mode'),
  T(10, 21.5, 99, 'In a duel the pad works like a fighting game’s. **↖ ↑ ↗** jump back, straight up or forward. **←** back off, or guard standing. **↙** guard low. **↓ ↘** crouch. **→** forward.\n**Square** weak attack   **Cross** strong attack   **Square + Cross** special attack   **Start** pause', { s: 2.2, lh: 1.5 }),
  sub(10, 41, 'Ralph’s command moves'),
  { t: 'table', x: 10, y: 47, w: 99, cols: [36, 64], rh: 5.6, s: 2.3, head: true, hf: NAVY, fills: ['#f4efe4', '#ebe3d2'], line: 'rgba(31,42,107,.15)',
    rows: [['Move', 'Command'], ['Super Jump', '↓ (hold about half a second), then ↑'], ['Spinning Attack', '↓ ↙ ← + weak'], ['Fire Sword', '↓ ↘ → + weak (or strong)'], ['Lightning Sword', '↓ ↙ ← + strong'], ['Rising Slash', '→ ↓ ↘ + weak (or strong)']] },
  N(64, 81.5, 'Fire Sword. best move.\ndon’t argue.', { rot: -4, s: 3.5, arrow: [[63, 84], [40, 66.5]] }),
  T(10, 95, 99, 'Clear the game and versus mode opens up for two players, as Ralph or the bosses.', { s: 2.1, c: SOFT }),
]);

// 14 ------------------------------------------------------------------------------------------------ items
const item = (x, y, n, view, name, text, w = 15) => [pic(n, view, x, y, w, w * .85, { r: .4 }), sub(x + w + 2.5, y, name, { s: 2.5, w: 49 - w - 2.5 }), T(x + w + 2.5, y + 4, 49 - w - 2.5, text, { s: 1.95, lh: 1.32 })];
add('items', 'Items', [
  head('Items'),
  ...item(10, 22, 15, [58, 194, 190, 306], 'Blue Sword', 'A blue shock wave from your sword: Ralph reaches a little further.'),
  ...item(60, 22, 15, [383, 194, 515, 306], 'Shield', 'Saves you from one mistake – but not from holes or water.'),
  ...item(10, 42, 15, [58, 460, 190, 572], 'Red Sword', 'Fireballs that hit enemies from afar, until they meet a wall.'),
  ...item(60, 42, 15, [383, 460, 515, 572], 'Feirio', 'Follows close behind and gives covering fire.'),
  rule(10, 61, 99),
  ...item(10, 64, 16, [784, 98, 862, 182], 'Boots · 200', 'EASY only. No more slipping on the ice castle floors.', 12),
  ...item(60, 64, 16, [1054, 98, 1132, 182], 'Hourglass · 200', '30 more seconds. When time runs out, stars fall.', 12),
  ...item(10, 81, 16, [784, 228, 862, 306], '1UP · 0', 'One more life for Ralph.', 12),
  ...item(60, 81, 16, [1054, 228, 1132, 306], 'Lamp · 2001', 'A bigger time bonus when you clear the stage.', 12),
  ...item(10, 98, 16, [778, 394, 862, 466], 'Heart', 'Collect enough and Ralph gets an extra life (page 15).', 12),
  N(72, 101, 'shield: useless in water.\nask me how I know.', { rot: -3, s: 3.3 }),
]);

// 15 ------------------------------------------------------------------------------------------------ points
add('points', 'Points and the fruit chain', [
  head('Points and the fruit chain', { w: 99 }),
  pic(16, [752, 540, 1378, 612], 10, 22, 99, 11.4, { r: .5 }),
  T(10, 34.5, 99, 'Fruit 100–6,400 · Gold coin 500 · Gold ring 1,000 · Gold jug 5,000 · Gold crown 10,000', { s: 2.05, wt: 700, a: 'center' }),
  sub(10, 42, 'The fruit chain'),
  pic(20, [733, 414, 1392, 526], 10, 48, 99, 16.6, { r: .5 }),
  T(10, 66.5, 99, 'Pass certain spots and fruit appears, several at a time. Keep it coming and each one is worth double the last: **100, 200, 400, 800, 1,600, 3,200, 6,400.** The eighth becomes a heart – but only one heart can be on the screen at a time.', { s: 2.25 }),
  sub(10, 85, 'Swing for points'),
  T(10, 90.5, 99, 'Anything a Swing knocks flying beats every enemy in its path, and each scores its own points plus a bonus of 100 to 6,400.', { s: 2.25 }),
  N(70, 103.5, '8 fruit = 1 heart.\ndo the maths.', { rot: -4, s: 3.5 }),
]);

// 16–17 ------------------------------------------------------------------------------------------------ stages
const stage = (y, n, view, title, text, h = 19) => [pic(n, view, 10, y, 29, 20, { r: .5 }), sub(42, y, title, { s: 2.6, w: 67 }), T(42, y + 4.4, 67, text, { s: 1.95, lh: 1.33, h })];
add('stages-1', 'The eight stages', [
  head('The eight stages'),
  ...stage(22, 17, [28, 163, 240, 263], '1  The town of Casua', 'Clear the town of monsters and head for Obarle’s room. Ordinary attacks won’t beat the hermit crabs. Boss: break Obarle’s gate first, and the enemies stop dropping.'),
  ...stage(44, 17, [464, 397, 676, 493], '2  The Casua aqueduct', 'A short cut to the desert, long out of use. It crumbles behind you, so don’t stop. Boss: Wiki attacks in three stages – find the way to beat each.'),
  ...stage(66, 18, [1164, 24, 1388, 124], '3  The Verde Desert', 'Antlion pits, sandworms, then a pyramid whose ancient traps still work. Boss: Sufio’s lasers and fireballs can be knocked back with a Swing.'),
  ...stage(88, 18, [738, 278, 948, 378], '4  The Donan Highlands', 'A lost continent of jungle and caves. Boss: Travant, a fast, fire-breathing lizard, fought in a duel. Dodge, then hit back with special moves.'),
  N(80, 108, 'Wiki: still a brat.', { rot: -3, s: 3.3 }),
]);
add('stages-2', 'The eight stages', [
  ...stage(14, 18, [1168, 468, 1392, 572], '5  Mount Etna', 'Night has fallen. Up the world’s highest mountain to the ice castle on the summit, and Valgo – the last boss on EASY. His attacks go beyond the limits of the body. If you got this far, you can beat him.', 24),
  rule(10, 41, 99),
  sub(10, 44, '6  The airship Queen Desta II', { s: 2.6 }),
  T(10, 48.6, 99, 'NORMAL only from here: the chase takes to the air.', { s: 2.05 }),
  sub(10, 56, '7  The floating continent', { s: 2.6 }),
  T(10, 60.6, 99, 'Land that hangs in the sky, held up by who knows what.', { s: 2.05 }),
  sub(10, 68, '8  Broaver Castle', { s: 2.6 }),
  T(10, 72.6, 99, 'The last stronghold, and its final trap, the Corridor of Thirteen Deaths.', { s: 2.05 }),
  N(40, 82, 'Corridor of Thirteen Deaths.\nI counted. it’s thirteen.', { rot: -3, s: 3.6 }),
  T(10, 99, 99, 'Time runs out and you lose a life. Continues are unlimited, but a Game Over takes your score back to zero.', { s: 2.05, c: SOFT }),
], { sky: false });

// 18 ------------------------------------------------------------------------------------------------ techniques
const tech = (y, n, view, title, text) => [sub(10, y, title, { s: 2.7 }), pic(n, view, 10, y + 5, 99, 16.3, { r: .5 }), T(10, y + 22.5, 99, text, { s: 2.05, lh: 1.34 })];
add('techniques', 'Techniques', [
  head('Techniques'),
  ...tech(20, 19, [20, 182, 670, 292], 'The Swing', 'Twice the power and a longer reach. It knocks enemies and their shots flying, and anything flying beats everything in its path.'),
  ...tech(51, 19, [20, 453, 670, 563], 'The turnaround Swing', 'Too close to Swing? Turn round for a moment and Swing, face front again and Swing: even an enemy right beside you goes flying.'),
  ...tech(82, 20, [733, 144, 1392, 252], 'The mid-air charge', 'Attack in mid-air and keep holding attack as you land: Ralph lands wound up, ready to Swing.'),
  N(78, 17, 'Swing on everything.', { rot: -4, s: 3.4 }),
]);

// 19 ------------------------------------------------------------------------------------------------ staff
add('staff', 'Staff', [
  head('Staff'),
  T(10, 22, 52, '**Producer** Yasuyuki Narushima\n**Game design** Ryūta Aoyagi\n**Programming** Hiroyuki Murata, Katsuyoshi Yamaki, Kazuya Furukawa\n**Art** Aki Wataya, Hiromi Ōi, Kenichi Orito\n**Scenario** Kōji Maekawa\n**Music** Hideki Satō, Hiroshi Kuronuma, Naoki Tsuchiya\n**Cover illustration** Shūichirō Ōtomo\n**English translation of the game** zander3312 and TABA, 2025', { s: 2.15, lh: 1.42, pg: .2 }),
  sub(66, 22, 'Behind the scenes', { s: 2.7, w: 43 }),
  T(66, 27.5, 43, 'Little Ralph began in 1991 on the Sharp X68000 computer. New Corporation, an arcade operator from Kashiwazaki, Niigata, brought it to PlayStation on 3 June 1999 with a high-score contest – first prize, an iMac. It never left Japan, and returned in 2007 as a download for PS3 and PSP.', { s: 2, lh: 1.38 }),
  N(18, 72, 'they made me short.\nstill angry.', { rot: -4, s: 3.8 }),
  T(10, 104, 99, 'This manual is a fan-made reproduction, 2026: not an official release and not for sale. The Adventure of Little Ralph © 1999 New Corporation.', { s: 1.85, c: SOFT }),
]);

// 20 ------------------------------------------------------------------------------------------------ back cover
pages.push({ id: 'back', type: 'back', title: 'The Adventure of Little Ralph', sky: false, town: false, blocks: [
  { t: 'box', x: -3, y: -3, w: 125, h: 125, fill: NAVY },
  { t: 'img', src: 'back:art', x: -3, y: -3, w: 125, h: 125, fit: 'cover', alpha: .5 },
  { t: 'img', src: 'back:title', x: 14, y: 22, w: 91, h: 34 },
  { t: 'text', x: 14, y: 57, w: 91, text: '“Meet strong magic, and he’s himself again – for one fight.”', s: 2.8, c: '#ffffff', wt: 700, a: 'center' },
  { t: 'text', x: 8, y: 104, w: 70, text: 'SLPS 01853\nThe Adventure of Little Ralph © 1999 New Corporation. Fan-made reproduction manual for personal display. Not an official release and not for resale.', s: 1.8, c: '#ffffff', wt: 500, lh: 1.35 },
  { t: 'img', src: 'logo', x: 94, y: 94, w: 17, h: 12 }, { t: 'img', src: 'mark', x: 94, y: 107, w: 17, h: 4 },
] });

const doc = JSON.parse(fs.readFileSync(OUT, 'utf8'));
// Keep the earlier quest-theme manual as an edition (DECISIONS.md: keep what he has as a variant).
if (doc.manual?.theme === 'quest' && !fs.existsSync('games/little-ralph-quest-manual/settings.json')) {
  const fix = v => (typeof v === 'string' && !v.startsWith('../') ? `../little-ralph/${v}` : v);
  const im = Object.fromEntries(Object.entries(doc.images.manual || {}).map(([k, v]) => [k, k === 'pages' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, fix(b)])) : fix(v)]));
  fs.mkdirSync('games/little-ralph-quest-manual', { recursive: true });
  fs.writeFileSync('games/little-ralph-quest-manual/settings.json', JSON.stringify({ schema: 3, platform: 'ps1-pal', game: { ...doc.game, edition: 'Quest manual (first draft)', parent: 'little-ralph' }, manual: doc.manual, images: { manual: im } }, null, 2) + '\n');
  console.log('kept the quest manual as games/little-ralph-quest-manual');
}
doc.manual = { title: 'The Adventure of Little Ralph', serial: 'SLPS 01853', theme: 'tworalphs', pw: '119', ph: '119', trim: true, accent: ORANGE, accent2: NAVY, notes: '', pages };
const keep = doc.images.manual || {};
doc.images.manual = {
  cover: keep.cover || 'art/front.png', logo: keep.logo, mark: keep.mark,
  pages: {
    'cover:fpub': keep.pages?.['cover:fpub'], 'cover:pub': keep.pages?.['cover:pub'], 'back:title': 'art/title-logo.png', 'back:art': keep.pages?.['back:art'] || 'art/manual-back-art.png',
    'two:town': 'art/manual-1999/town.png',
    ...Object.fromEntries([0, 4, 5, 6, 7, 8, 12, 14, 15, 16, 17, 18, 19, 20].map(n => [`m${String(n).padStart(2, '0')}`, `art/manual-1999/page-${String(n).padStart(2, '0')}.png`])),
  },
};
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
console.log(`${OUT}: ${pages.length} pages`);
