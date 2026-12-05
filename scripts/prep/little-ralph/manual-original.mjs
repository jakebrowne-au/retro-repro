// Writes the manual of games/little-ralph-original: the 1999 Japanese manual as if it had been localised that year.
// Each page is the original scan with its lettering lifted (step 7, art/manual-1999/page-NN.png); the English is set
// over it where the Japanese stood. Positions are taken off the spreads at 1400 px wide (as in manual-1999-masks.json)
// and turned into millimetres here. Translation: Claude, from the scans (5 December 2026); names follow the Two Ralphs
// manual and New Corporation's own site (sources.md). Run: node scripts/prep/little-ralph/manual-original.mjs
import fs from 'fs';

const OUT = 'games/little-ralph-original/settings.json';
const PX = 2843 / 1400 * 25.4 / 300, PY = 1410 / 694 * 25.4 / 300;           // view px → mm
const pageOf = n => ({ off: n % 2 ? 0 : 700.2 });                             // odd pages left, even pages right
let cur = 1;
const X = x => +((x - pageOf(cur).off) * PX - (cur % 2 ? 1.3 : 0)).toFixed(2), Y = y => +(y * PY - 0.19).toFixed(2), D = v => +(v * PX).toFixed(2);
const R = ([x0, y0, x1, y1]) => ({ x: X(x0), y: Y(y0), w: D(x1 - x0), h: D(y1 - y0) });

const INK = '#2b2522', RED = '#d4402a', WHITE = '#ffffff';
const body = (r, text, o = {}) => ({ t: 'text', ...R(r), text, s: 2.45, c: INK, lh: 1.42, wt: 500, bwt: 800, ...o });
const bold = (r, text, o = {}) => body(r, text, { wt: 800, ...o });
const on = (r, text, o = {}) => body(r, text, { c: WHITE, wt: 800, va: 'middle', a: 'center', s: 2.5, lh: 1.2, ...o });   // white on a coloured bar
const pill = (r, text, fill, o = {}) => [{ t: 'box', ...R([r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1]), r: D(r[3] - r[1] - 2) / 2, fill }, on(r, text, o)];
const bar = (r, fill, text, o = {}) => [{ t: 'box', ...R(r), fill }, on(r, text, { a: 'left', pad: 0, ...o })];
const rule = (x0, x1, y, c) => ({ t: 'line', pts: [[X(x0), Y(y)], [X(x1), Y(y)]], c, lw: .55 });
const head = (x, y, text, o = {}) => ({ t: 'head', x: X(x), y: Y(y), text, s: 6.6, ...o });
const dotsRow = (y, label, n, x0 = 990, x1 = 1285) => [
  { t: 'text', x: X(x0), y: Y(y) - 1.6, w: 40, text: label, s: 2.55, c: WHITE, wt: 700 },
  { t: 'text', x: X(x1 - 30), y: Y(y) - 1.6, w: D(30), text: String(n), s: 2.55, c: WHITE, wt: 700, a: 'right' },
];

const P = {};
const page = (n, blocks, extra = {}) => { cur = n; P[n] = { blocks: blocks(), ...extra }; };

// 0  front cover: kept as printed (its English subtitle and logo slot are already there)
P[0] = { blocks: [] };

page(1, () => [
  { t: 'text', ...R([85, 76, 620, 110]), text: 'INTRODUCTION', s: 3.3, c: WHITE, wt: 800, a: 'center', ls: .9 },
  { t: 'line', pts: [[X(115), Y(128)], [X(598), Y(128)]], c: 'rgba(255,255,255,.35)', lw: .2 },
  body([92, 146, 612, 282], 'Thank you for buying **The Adventure of Little Ralph** for the PlayStation.\n\nBefore you play, please read this manual so that you can enjoy the game to the full, and keep it somewhere safe.', { c: WHITE, s: 2.6, lh: 1.6, a: 'center' }),
  { t: 'pill', ...R([32, 638, 120, 664]), r: .8, text: '1 Player', fill: 'rgba(255,255,255,.92)', c: '#3a3f7a', s: 2.1 },
  { t: 'pill', ...R([126, 638, 254, 664]), r: .8, text: 'Memory Card · 1 block', fill: 'rgba(255,255,255,.92)', c: '#3a3f7a', s: 2.1 },
  { t: 'pill', ...R([260, 638, 410, 664]), r: .8, text: 'Analog Controller · vibration', fill: 'rgba(255,255,255,.92)', c: '#3a3f7a', s: 2.1 },
  { t: 'text', x: X(32), y: Y(668), w: 40, text: 'SLPS 01853', s: 1.9, c: WHITE, wt: 700 },
]);

page(2, () => [
  ...[['Introduction', 1], ['The adventure begins', 3], ['The world', 4], ['The characters', 5], ['Starting the game', 7], ['The screen', 8],
    ['The Data Note', 9], ['Options', 10], ['Controls', 11], ['Versus mode', 13], ['Items', 15], ['Hints for each stage', 17],
    ['One-point techniques', 19], ['Customer support', 21]].flatMap(([t, n], i) => dotsRow(165 + i * 30.85, t, n)),
]);

page(3, () => [
  { t: 'box', x: -3, y: -3, w: 125, h: 106, grad: { stops: [[0, 'rgba(232,220,206,.86)'], [.8, 'rgba(232,220,206,.74)'], [1, 'rgba(232,220,206,0)']] } },
  { t: 'text', ...R([20, 26, 300, 62]), text: '● The adventure begins ●', s: 4.3, c: RED, wt: 800, halo: ['#fff', .8] },
  body([40, 72, 680, 600], 'For as long as anyone could remember, the world had known peace. Then, without warning, the demons – the dwellers of the dark – began their invasion. People fought back with all their strength, but little by little they were driven back.\n\nIn time, they began to put their hopes in the legendary holy sword.\n\nThe sword, it was said, had a will of its own, and would appear whenever the world was in danger. And in those days there was one boy who fought the demons.\n\nHis name was Ralph.\n\nOrphaned when he was small, he lived with Leticia, who had lost her parents too, the two of them looking after each other in Casua, a town in the mountains.\n\nAs the demons attacked and the townspeople prayed for the holy sword to appear, he fought on alone to protect the town he grew up in, and Leticia.\n\nThen, one night of rolling thunder, Valgo, a general of the demons, appeared in Casua. He had heard the stories about Ralph, and had come to settle things himself.', { s: 2.75, lh: 1.42, halo: ['rgba(255,255,255,.85)', .55], wt: 700 }),
]);

page(4, () => [
  { t: 'text', ...R([728, 26, 960, 62]), text: '● The world ●', s: 4.3, c: RED, wt: 800 },
  body([728, 68, 1372, 244], 'The world of the adventure is divided into two.\n\nOne is the ordinary world, where Ralph and his friends live, and which the demons are trying to conquer. Here stands Casua, where the adventure begins, with a vast desert beyond it.\n\nThe other is a lost continent. Long ago a civilisation that had mastered magic and science flourished there, but it perished, leaving only a few ruins behind. The barrier raised in those days still stands, and no ordinary person can come or go. The demons have made this land their stronghold.', { s: 2.4, lh: 1.36 }),
]);

page(5, () => [
  head(48, 44, 'The Characters', { s: 7, w: 62 }),
  { t: 'text', ...R([206, 96, 475, 112]), text: 'Ralph', s: 2.7, c: RED, wt: 800 },
  body([206, 114, 452, 284], 'He is really 18, but Valgo’s magic has turned him into a boy of about 8. An orphan, he grew up with Leticia, another orphan. Foul-mouthed and contrary – but maybe kind underneath? In the game he fights as a boy, but meeting an enemy with strong magic returns him to his true form for a while.', { s: 2.05, lh: 1.3 }),
  { t: 'text', ...R([213, 286, 330, 302]), text: 'Leticia', s: 2.7, c: RED, wt: 800 },
  body([213, 304, 330, 530], 'Seventeen. She lost her parents when she was small. She was born able to use magic, though even she does not know why. Some people fear that power, so she keeps it hidden. In the opening, Valgo carries her off.', { s: 2.15, lh: 1.32 }),
  { t: 'text', ...R([352, 598, 450, 614]), text: 'Feirio', s: 2.7, c: RED, wt: 800 },
  body([326, 618, 690, 668], 'A creature of a mysterious kind. It has followed Ralph ever since he found it when he was little, and in the game it backs up his attacks with covering fire.', { s: 2.15, lh: 1.3 }),
]);

page(6, () => [
  { t: 'text', ...R([730, 20, 890, 36]), text: 'Obarle', s: 2.7, c: RED, wt: 800 },
  body([730, 38, 888, 140], 'Keeper of the Casua Waterworks. Knows more than anyone in town, and loves machines. A bit of a meanie, but a little lonely.', { s: 2.1, lh: 1.3 }),
  { t: 'text', ...R([1051, 20, 1160, 36]), text: 'Wiki', s: 2.7, c: RED, wt: 800 },
  body([1051, 38, 1150, 180], 'Thought to be 3,000 years old, and calls himself the prince of the demons. Grown up on the outside, a child inside – he has no idea what the other demons are really up to.', { s: 2.1, lh: 1.3 }),
  { t: 'text', ...R([998, 441, 1100, 457]), text: 'Travant', s: 2.7, c: RED, wt: 800 },
  body([998, 459, 1100, 562], 'Born of a sudden mutation in a reptile. His strength is said to outdo even Valgo’s.', { s: 2.1, lh: 1.3 }),
  { t: 'text', ...R([1265, 431, 1400, 447]), text: 'Valgo', s: 2.7, c: RED, wt: 800 },
  body([1265, 449, 1396, 690], 'Number one in the world of the demons, leading the invasion of the human world. He is also hunting for the Lost Clan, descendants of the ancient civilisation – nobody knows why. His look is the result of pursuing the ultimate art of killing and the perfect body.', { s: 2.1, lh: 1.3 }),
]);

page(7, () => [
  rule(30, 655, 93, '#5bb0e0'),
  head(42, 38, 'Starting the Game', { s: 6.6, w: 52 }),
  body([286, 98, 662, 282], 'Put the **Little Ralph** disc in your PlayStation and switch the power on. After the company logo, the opening demo begins. Press the START button now and the screen on the left appears.\n\nThe menu has three choices at first, but more appear as you get further into the game. The first time you play, choose GAME START to begin.', { s: 2.3, lh: 1.38 }),
  body([35, 333, 217, 360], 'Title menu', { s: 2.9, wt: 800, c: '#e8562e', va: 'middle' }),
  { t: 'text', ...R([30, 382, 200, 400]), text: 'GAME START', s: 2.45, c: RED, wt: 800 },
  body([200, 382, 662, 400], 'Plays the game from the beginning.', { s: 2.4 }),
  { t: 'text', ...R([30, 427, 200, 445]), text: 'DATA NOTE', s: 2.45, c: RED, wt: 800 },
  body([200, 427, 662, 445], 'Looks back over the records of your play so far.', { s: 2.4 }),
  { t: 'text', ...R([30, 470, 200, 488]), text: 'OPTION', s: 2.45, c: RED, wt: 800 },
  body([200, 470, 662, 488], 'Changes the game’s settings.', { s: 2.4 }),
]);

page(8, () => [
  rule(745, 1385, 93, '#5bb0e0'),
  head(756, 40, 'The Screen', { s: 6.6 }),
  ...pill([745, 104, 1121, 128], 'Hearts collected / hearts needed for a 1UP', '#b8401f', { s: 2.2 }),
  ...pill([740, 144, 896, 171], 'Ralph’s lives left', '#b8401f', { s: 2.2 }),
  ...pill([1174, 144, 1366, 171], 'Current score', '#b8401f', { s: 2.2 }),
  ...pill([1079, 197, 1241, 223], 'Stage – area', '#b8401f', { s: 2.2 }),
  ...pill([734, 227, 831, 254], 'High score', '#b8401f', { s: 2.1 }),
  ...pill([1244, 252, 1336, 279], 'Time left', '#b8401f', { s: 2.1 }),
  ...pill([734, 321, 831, 348], 'Player', '#b8401f', { s: 2.2 }),
  body([898, 365, 1090, 399], 'Press SELECT during play to swap the high score for the stage and time.', { s: 1.65, lh: 1.25, wt: 700 }),
  ...pill([744, 413, 1061, 437], 'Some boss battles turn into a one-on-one fight', '#7d72b0', { s: 2 }),
  ...pill([1021, 514, 1146, 539], 'Boss’s name', '#b8401f', { s: 2.1 }),
  ...pill([1104, 568, 1226, 593], 'Boss’s health', '#b8401f', { s: 2.1 }),
  ...pill([859, 597, 1029, 623], 'Player’s health', '#b8401f', { s: 2.2 }),
  ...pill([764, 635, 916, 661], 'Player’s name', '#b8401f', { s: 2.2 }),
  body([1150, 642, 1397, 664], '* The score is the total of the points you have won.', { s: 1.6, wt: 700, a: 'right' }),
]);

page(9, () => [
  rule(55, 665, 95, '#3fae5a'),
  head(55, 44, 'The Data Note', { s: 6.6 }),
  bold([64, 105, 668, 137], 'Choose DATA NOTE on the main menu to use these features.', { s: 2.45, va: 'middle' }),
  ...bar([72, 148, 664, 176], '#7cc083', 'Best 20 ranking (the rankings saved so far)', { s: 2.35, x: X(80) }),
  body([255, 180, 668, 297], 'Two kinds of ranking can be saved on a Memory Card. LOCAL data ranks your own scores only. GLOBAL data can combine rankings, so it holds your friends’ rankings and others alongside your own.', { s: 2.15, lh: 1.36 }),
  ...bar([72, 311, 664, 341], '#7cc083', 'Player data (a detailed record of your play)', { s: 2.35, x: X(80) }),
  body([255, 345, 668, 457], 'Player data lists the results of all your play in an easy-to-read table. Use it to find your weak spots and your strong points. The password for your high score is shown on this screen too.', { s: 2.15, lh: 1.36 }),
  ...bar([72, 469, 664, 499], '#7cc083', 'Combine record (merging ranking data)', { s: 2.35, x: X(80) }),
  body([255, 505, 668, 642], 'You can merge your own ranking with a friend’s, or with a national ranking, into your GLOBAL data. Combine record merges the GLOBAL data on the Memory Cards in slots 1 and 2, and saves the result to either card’s GLOBAL data (you choose which).', { s: 2.15, lh: 1.36 }),
  body([150, 641, 562, 664], '* Rankings are not shown without a Memory Card.', { s: 2.1, c: '#3c9a4a', wt: 800, a: 'center', va: 'middle' }),
]);

page(10, () => {
  const items = [['KEY CONFIG', 'Changes the buttons. Choose a TYPE with left and right on the directional buttons, or move to the individual setting to change each button on its own.'],
    ['SOUND', 'Changes the sound options. Choose with up and down, and change with left and right. PSG mode, one of this game’s special features, is set here too.'],
    ['RANK', 'Sets the difficulty: EASY or NORMAL. On EASY the game ends after stage 5 of the 8, with an ending for EASY only.'],
    ['AUTO SAVE', 'Saves your play to the Memory Card automatically. Set it ON and it saves whenever you return to the title screen.'],
    ['SAVE', 'Saves to the Memory Card.'],
    ['LOAD', 'Loads from the Memory Card.'],
    ['CLEAR LOCAL RANKING', 'Clears your own LOCAL RANKING. * The ranking goes back to its starting scores.'],
    ['CLEAR PLAYER DATA', 'Clears the detailed PLAYER DATA.']];
  const ys = [154, 225, 296, 366, 437, 487, 535, 606], hs = [64, 64, 64, 64, 40, 40, 64, 40], out = [rule(770, 1385, 95, '#3fb4e4'), head(772, 44, 'Options', { s: 6.6 }),
    bold([778, 106, 1375, 140], 'Choose OPTION on the main menu to change these settings.', { s: 2.45, va: 'middle' })];
  items.forEach(([t, d], i) => { out.push({ t: 'text', ...R([778, ys[i], 1385, ys[i] + 18]), text: `● ${t} ●`, s: 2.75, c: '#e5522d', wt: 800 }); out.push(bold([790, ys[i] + 20, 1386, ys[i] + hs[i]], d, { s: 2.05, lh: 1.3 })); });
  return out;
});

const spanning = () => [
  ...pill([620, 110, 778, 140], 'Controller', '#3b753d', { s: 3.2 }),
  ...pill([614, 434, 783, 452], 'Analog Controller', '#317036', { s: 2 }),
  { t: 'box', ...R([538, 624, 862, 658]), fill: '#64123a' },
  on([537, 623, 863, 659], 'The Analog Controller works like the standard controller,\nbut its analog sticks are not used.', { s: 1.85, lh: 1.25 }),
];
page(11, () => [
  ...spanning(),
  rule(30, 470, 93, '#3fae5a'),
  head(45, 44, 'Controls', { s: 6.6 }),
  bold([25, 108, 497, 130], '* Up is not used, except in versus mode, where it jumps.', { s: 2, va: 'middle' }),
  bold([40, 190, 457, 217], 'Steer your landing, even in mid-air', { s: 2.6, a: 'center', va: 'middle', halo: ['#fff', .7] }),
  bold([93, 312, 407, 340], 'Left and right move Ralph', { s: 2.6, a: 'center', va: 'middle', halo: ['#fff', .7] }),
  bold([153, 361, 347, 387], 'Down to crouch', { s: 2.6, a: 'center', va: 'middle', halo: ['#fff', .7] }),
  ...pill([397, 442, 553, 467], 'SELECT button', '#b03a25', { s: 2.4 }),
  bold([25, 470, 517, 492], 'Swaps the high score at the top of the screen for the stage number and time left.', { s: 1.85, va: 'middle' }),
  ...pill([312, 537, 553, 562], 'ANALOG mode switch', '#b03a25', { s: 2.4 }),
  bold([25, 569, 522, 607], 'Turn vibration on or off with the vibration setting on the Options screen. Always play with the LED under the ANALOG mode switch off.', { s: 1.85, lh: 1.3 }),
]);

page(12, () => [
  ...spanning(),
  ...pill([832, 31, 1373, 51], '* These are the default buttons. You can change them on the Options screen.', '#0b4f66', { s: 1.75 }),
  ...pill([927, 87, 1058, 111], 'Attack button', '#aa301d', { s: 2.35 }),
  bold([940, 117, 1302, 140], 'Swing your sword. Add a direction for more attacks.', { s: 2.05, va: 'middle' }),
  { t: 'text', ...R([997, 144, 1337, 160]), text: 'Jump attack', s: 2.5, c: '#3c9a4a', wt: 800 },
  bold([997, 162, 1337, 208], 'Attack while jumping. Press a direction before the attack button to choose which way you strike.', { s: 1.85, lh: 1.28 }),
  { t: 'text', ...R([997, 231, 1342, 247]), text: 'Crouch attack', s: 2.5, c: '#3c9a4a', wt: 800 },
  bold([997, 249, 1342, 312], 'Hold down and press attack. It reaches further than a normal attack, so it is very handy once you have the knack.', { s: 1.85, lh: 1.28 }),
  { t: 'text', ...R([997, 319, 1342, 335]), text: 'Swing attack', s: 2.5, c: '#3c9a4a', wt: 800 },
  { t: 'text', ...R([1220, 321, 1342, 335]), text: '(see page 19)', s: 1.8, c: INK, wt: 700, a: 'right' },
  bold([997, 337, 1342, 397], 'After a normal attack, keep holding attack and Ralph raises his sword. Let go for a Swing attack with twice the power.', { s: 1.85, lh: 1.28 }),
  { t: 'text', ...R([997, 409, 1342, 425]), text: 'Helmet-splitter', s: 2.5, c: '#3c9a4a', wt: 800 },
  bold([997, 427, 1342, 487], 'In mid-air, press down and attack for a helmet-splitter with three times the power – just the thing for enemies below.', { s: 1.85, lh: 1.28 }),
  ...pill([927, 512, 1083, 536], 'Jump button', '#aa301d', { s: 2.35 }),
  bold([940, 538, 1267, 562], 'Jump over enemies and clear big holes.', { s: 2.05, va: 'middle' }),
  ...pill([927, 575, 1093, 599], 'START button', '#aa301d', { s: 2.35 }),
  bold([940, 603, 1262, 627], 'Pauses the game. Take a break whenever you like.', { s: 2.05, va: 'middle' }),
  bold([918, 640, 1332, 664], '* Some attacks also change with the direction you press, area by area.', { s: 1.75, va: 'middle' }),
]);

page(13, () => {
  const lab = (r, t, o = {}) => bold(r, t, { s: 1.75, va: 'middle', a: 'center', lh: 1.1, ...o });
  return [
    rule(30, 470, 95, '#e05a2a'),
    head(40, 48, 'Versus Mode', { s: 6.6 }),
    bold([48, 103, 482, 130], 'Some boss battles become a one-on-one fight.', { s: 2.4, va: 'middle' }),
    lab([160, 189, 260, 208], 'Straight jump'), lab([70, 211, 160, 230], 'Back jump'), lab([252, 211, 345, 230], 'Forward jump'),
    lab([158, 261, 258, 281], 'Jumps', { c: '#3c9a4a' }), lab([52, 292, 128, 331], 'Back off /\nstand guard'), lab([152, 321, 258, 341], 'Crouches', { c: '#3c9a4a' }),
    lab([290, 292, 345, 311], 'Forward'), lab([18, 294, 50, 357], 'Guard', { c: '#3c9a4a', rot: -90, x: X(30), y: Y(357), w: D(63), h: D(20) }),
    lab([60, 364, 160, 404], 'Low guard\n(crouching)'), lab([166, 389, 244, 409], 'Crouch'), lab([250, 369, 318, 389], 'Crouch'),
    ...pill([600, 219, 666, 247], 'Weak', '#e8663e', { s: 2.3 }), ...pill([600, 277, 666, 304], 'Strong', '#e8663e', { s: 2.3 }),
    ...pill([517, 334, 666, 361], 'Square + Cross: Special attack', '#e2603c', { s: 1.9 }), ...pill([420, 381, 533, 407], 'Pause', '#4f7fc0', { s: 2.4 }),
    { t: 'box', ...R([97, 471, 608, 496]), fill: '#5a3d8c' },
    on([97, 471, 608, 496], 'Ralph’s command moves', { s: 2.6 }),
    { t: 'table', ...R([97, 497, 608, 497]), cols: [33, 67], rh: D(19.6), s: 1.9, head: true, hf: '#c8b6dc', hc: '#3a2a5a', fills: ['#f6e7df', '#efd7cb'], line: 'rgba(90,61,140,.25)',
      rows: [['Move', 'How to do it'], ['Super Jump', '↓ (hold about half a second), then ↑'], ['Spinning Attack', '↓ ↙ ← + weak'], ['Fire Sword', '↓ ↘ → + weak (or strong)'], ['Lightning Sword', '↓ ↙ ← + strong'], ['Rising Slash', '→ ↓ ↘ + weak (or strong)']] },
    ...pill([82, 626, 623, 651], '* These are the default buttons. You can change them on the Options screen.', '#1f6b78', { s: 1.85 }),
  ];
});

page(14, () => [
  { t: 'box', ...R([731, 55, 982, 92]), r: 1.2, fill: '#7a4a86' }, on([730, 54, 983, 93], 'The basics of versus mode', { s: 2.7 }),
  ...bar([802, 111, 900, 133], '#ef7f4f', 'Attack', { s: 2.5, x: X(806) }),
  ...bar([802, 246, 900, 268], '#ef7f4f', 'Guard', { s: 2.5, x: X(806) }),
  ...bar([802, 386, 900, 408], '#ef7f4f', 'Throw', { s: 2.5, x: X(806) }),
  ...bar([802, 516, 900, 540], '#ef7f4f', 'Jump', { s: 2.5, x: X(806) }),
  bold([995, 140, 1377, 207], 'As well as weak and strong attacks, press weak and strong together for a special attack. There are also special moves made with command inputs.', { s: 1.95, lh: 1.32 }),
  bold([995, 277, 1377, 362], 'Press away from your opponent to guard against their attacks. There are standing and crouching guards, and you must use the right one. Guarding a special move still costs a little health.', { s: 1.95, lh: 1.32 }),
  bold([995, 415, 1377, 482], 'Up close, press left or right with the strong attack button to grab your opponent and throw them. Some characters can even throw in mid-air.', { s: 1.95, lh: 1.32 }),
  bold([995, 545, 1377, 617], 'Leap over your opponent, or over what they throw. The Super Jump command is a lifesaver when you are cornered.', { s: 1.95, lh: 1.32 }),
]);

page(15, () => [
  rule(30, 345, 93, '#e05a2a'),
  head(40, 46, 'Items', { s: 6.6 }),
  bold([60, 103, 492, 127], 'Here are the main items.', { s: 2.45, va: 'middle' }),
  ...pill([47, 157, 218, 184], 'Blue Sword', '#f58244', { s: 2.8 }), ...pill([372, 157, 503, 184], 'Shield', '#f58244', { s: 2.8 }),
  ...pill([47, 425, 218, 451], 'Red Sword', '#f58244', { s: 2.8 }), ...pill([372, 425, 518, 451], 'Feirio', '#f58244', { s: 2.8 }),
  body([55, 315, 347, 392], 'Your sword sends out a blue shock wave, so Ralph’s attacks reach a little further.', { s: 2.25, lh: 1.38 }),
  body([385, 315, 677, 392], 'Saves you from one mistake. It is no help if you fall down a hole or into water.', { s: 2.25, lh: 1.38 }),
  body([55, 575, 347, 652], 'Your sword throws balls of fire that hit enemies from afar, but they vanish when they hit a wall.', { s: 2.25, lh: 1.38 }),
  body([385, 575, 677, 632], 'Follows close behind Ralph and gives him covering fire.', { s: 2.25, lh: 1.38 }),
]);

page(16, () => [
  ...pill([730, 57, 953, 84], 'Other items', '#f08448', { s: 2.8 }),
  bold([865, 110, 1042, 172], 'Only appear on EASY. The ice castle floors are slippery, but not in these boots.', { s: 1.75, lh: 1.28 }),
  bold([1140, 110, 1312, 192], 'Adds 30 seconds to the time left. When time runs out, stars fall, and if one hits you, you lose a life.', { s: 1.75, lh: 1.28 }),
  bold([865, 235, 1042, 277], 'Gives Ralph one more life.', { s: 1.75, lh: 1.28 }),
  bold([1140, 235, 1312, 322], 'Raises the time bonus multiplier when you clear the stage.', { s: 1.75, lh: 1.28 }),
  { t: 'text', ...R([788, 182, 867, 207]), text: '200 pts', s: 2.6, c: '#e5522d', wt: 800, a: 'center' },
  { t: 'text', ...R([1058, 182, 1137, 207]), text: '200 pts', s: 2.6, c: '#e5522d', wt: 800, a: 'center' },
  { t: 'text', ...R([790, 314, 866, 337]), text: '0 pts', s: 2.6, c: '#e5522d', wt: 800, a: 'center' },
  { t: 'text', ...R([1050, 309, 1145, 335]), text: '2001 pts', s: 2.6, c: '#e5522d', wt: 800, a: 'center' },
  ...pill([730, 360, 928, 387], 'Hearts', '#f08448', { s: 2.8 }),
  bold([868, 402, 1312, 467], 'Collect a set number of these and Ralph gets an extra life. See The screen (page 8) and the fruit bonus in One-point techniques (page 20).', { s: 1.85, lh: 1.3 }),
  ...pill([730, 499, 903, 527], 'Score items', '#f08448', { s: 2.8 }),
  ...[['Fruit', '100–6,400 pts', 755, 970], ['Gold coin', '500 pts', 995, 1085], ['Gold ring', '1,000 pts', 1085, 1180], ['Gold jug', '5,000 pts', 1180, 1275], ['Gold crown', '10,000 pts', 1275, 1377]]
    .map(([n, p, a, b]) => bold([a, 613, b, 652], `${n}\n${p}`, { s: 1.75, a: 'center', lh: 1.25 })),
]);

page(17, () => [
  rule(30, 280, 90, '#c8a020'),
  head(40, 48, 'Hints', { s: 6.6 }),
  bold([55, 112, 622, 142], 'A look at each stage, with a few hints.', { s: 2.5, va: 'middle' }),
  bold([252, 160, 643, 187], 'Stage 1: The town of Casua', { s: 2.75, va: 'middle' }),
  body([245, 191, 672, 267], 'Waved off by the parent and child who helped the shrunken Ralph, he sets out! Clear the town of monsters and head straight for Obarle’s room. Watch out for the security robots, and the hermit crabs that ordinary attacks can’t beat.', { s: 1.9, lh: 1.32, wt: 700 }),
  ...pill([327, 276, 453, 297], 'Boss hint', '#ae4326', { s: 2.2 }),
  body([325, 300, 672, 367], 'Attack Obarle and enemies drop from the gate at the top of the screen! Break the gate first and Obarle will be much easier.', { s: 1.9, lh: 1.32, wt: 700 }),
  bold([22, 399, 453, 425], 'Stage 2: The Casua aqueduct', { s: 2.75, va: 'middle' }),
  body([20, 429, 457, 492], 'Clear stage 1 and you learn of the aqueduct, a short cut to the desert. Long out of use, it is broken in places – take care! Once you are on it, it crumbles away behind you, so don’t stop!', { s: 1.9, lh: 1.32, wt: 700 }),
  ...pill([22, 516, 153, 537], 'Boss hint', '#ae4326', { s: 2.2 }),
  body([20, 540, 387, 602], 'At the far end of the ruined aqueduct lives Wiki, a demon. Wiki attacks in three stages: find the way to beat each one!', { s: 1.9, lh: 1.32, wt: 700 }),
]);

page(18, () => [
  bold([737, 26, 1158, 51], 'Stage 3: The Verde Desert', { s: 2.75, va: 'middle' }),
  body([735, 55, 1162, 122], 'The Verde Desert, from which they say no one returns alive. Past man-eating antlion pits and sandworms, Ralph enters the pyramid and its unsolved mysteries. Inside, traps built in ancient times still seem to work.', { s: 1.9, lh: 1.32, wt: 700 }),
  ...pill([737, 136, 863, 159], 'Boss hint', '#ae4326', { s: 2.2 }),
  body([735, 162, 1092, 227], 'Sufio guards the pyramid, breathing fire, firing lasers from his eyes and fireballs from the cobra on his head. But a Swing attack knocks the lasers and fireballs back!', { s: 1.9, lh: 1.32, wt: 700 }),
  bold([798, 245, 1322, 267], '* The bosses of stages 4 and 5 are fought in versus mode, so there are no hints for them.', { s: 1.85, c: '#e5522d', a: 'center', va: 'middle' }),
  bold([960, 281, 1358, 306], 'Stage 4: The Donan Highlands', { s: 2.75, va: 'middle' }),
  body([958, 308, 1387, 352], 'Sufio sends Ralph to a lost continent full of strange creatures. Through the jungle and the caves beneath it,', { s: 1.9, lh: 1.32, wt: 700 }),
  body([1063, 352, 1387, 441], 'a versus-mode boss awaits. Travant, the lizard monster, is fast and breathes fire too! Dodge his attacks and hit back with special moves!', { s: 1.9, lh: 1.32, wt: 700 }),
  bold([737, 479, 1158, 504], 'Stage 5: Mount Etna', { s: 2.75, va: 'middle' }),
  body([735, 507, 1162, 553], 'Beat Travant and it is night outside. Mount Etna, the world’s highest mountain, was thought to be only a legend.', { s: 1.9, lh: 1.32, wt: 700 }),
  body([735, 553, 1057, 657], 'Strange creatures block Ralph’s way here too. Then on to the ice castle at the summit, and Valgo, the last boss on EASY! His attacks go beyond the limits of the body, but if you have come this far, you can beat him!', { s: 1.9, lh: 1.32, wt: 700 }),
]);

page(19, () => [
  rule(25, 450, 93, '#3a9ad8'),
  head(35, 44, 'One-point Techniques', { s: 6.4, w: 72 }),
  bold([45, 109, 442, 137], 'A few key techniques.', { s: 2.5, va: 'middle' }),
  ...bar([24, 148, 160, 171], '#2f6299', 'Swing attack', { s: 2.4, x: X(30) }),
  body([22, 296, 672, 402], 'The Swing attack reaches further than a normal attack and has twice the power. It also knocks enemies and their shots flying, and anything knocked flying beats every enemy in its path. Each of those scores its own points plus a bonus (100 to 6,400 points).', { s: 2.15, lh: 1.4, wt: 700 }),
  ...bar([24, 419, 234, 444], '#2f6299', 'Turnaround swing', { s: 2.4, x: X(30) }),
  body([22, 571, 672, 647], 'Swing and wind up too close to an enemy and you beat it before you can knock it flying. Then turn round for a moment and swing, face forward again and Swing: even an enemy right beside you goes flying.', { s: 2.15, lh: 1.4, wt: 700 }),
]);

page(20, () => [
  ...bar([740, 106, 894, 129], '#3b69a1', 'Mid-air Swing charge', { s: 2.3, x: X(746) }),
  body([733, 262, 1392, 337], 'Attack in mid-air and keep the attack button held as you land. Ralph lands already wound up, so you can Swing the moment you touch down.', { s: 2.15, lh: 1.4, wt: 700 }),
  ...bar([740, 378, 894, 401], '#3b69a1', 'Fruit bonus', { s: 2.4, x: X(746) }),
  body([733, 535, 1392, 612], 'Fruit are score items that appear when Ralph passes certain spots, several at a time. Keep them coming and the eighth becomes a heart. But only one heart can be on the screen at a time, so take care.', { s: 2.15, lh: 1.4, wt: 700 }),
]);

page(21, () => [
  rule(30, 420, 96, '#e05a2a'),
  head(40, 52, 'Customer Support', { s: 6.4, w: 66 }),
  bold([50, 135, 667, 262], 'We take every care over the making of our products. If you do find a fault, please contact our user support. We are sorry, but we cannot answer questions about how to play or about secrets.', { s: 2.55, lh: 1.55 }),
  { t: 'poly', pts: [[X(340), Y(314)], [X(596), Y(560)], [X(97), Y(641)]], fill: '#f3bb9f' },
  bold([110, 358, 552, 404], 'This English edition is a fan-made translation and reproduction of the 1999 manual. It is not an official release, and it is not for sale.', { s: 1.95, lh: 1.32, a: 'center' }),
  bold([160, 422, 510, 532], 'The Adventure of Little Ralph\n© 1999 New Corporation\n\nTranslated from the Japanese manual, page for page.', { s: 2, lh: 1.35, a: 'center' }),
]);

page(22, () => [
  { t: 'text', x: X(738), y: Y(36), w: 40, text: 'Using your disc', s: 2.7, c: WHITE, wt: 800 },
  { t: 'line', pts: [[X(738), Y(64)], [X(880), Y(64)]], c: WHITE, lw: .3 },
  body([738, 72, 1388, 525], 'This disc is for the PlayStation only. Never use it with any other machine: it could damage the machine, or your ears.\n\nThis disc works only on a PlayStation of the matching region. Read this manual and the PlayStation’s own instruction manual before you play.\n\nPut the disc in label side up, and press the centre gently so that it sits firmly. When you have finished, press the open button and wait for the disc to stop spinning before you take it out. Never touch a spinning disc.\n\nKeep both sides of the disc free of fingerprints, dirt and scratches, and never stick labels on it or write on it. Clean it with a soft cloth, wiping outwards from the centre, never with record cleaners or solvents. Never use a cracked, warped or repaired disc.\n\nKeep the disc out of direct sunlight, away from heaters and damp, and never put heavy things on it. Put it back in its case after play, out of the reach of small children.', { s: 1.72, lh: 1.34, c: '#eeeeee', wt: 500 }),
  { t: 'text', x: X(738), y: Y(530), w: 40, text: 'Your health', s: 2.7, c: WHITE, wt: 800 },
  { t: 'line', pts: [[X(738), Y(556)], [X(860), Y(556)]], c: WHITE, lw: .3 },
  body([738, 562, 1388, 666], 'Take a break of about 15 minutes every hour, and don’t play when you are tired or short of sleep. Play in a well-lit room, as far from the screen as you can. A very small number of people may have seizures or lose consciousness when they see flashing lights or patterns. If this has ever happened to you, see a doctor before you play, and if it happens while you play, stop at once and see a doctor.', { s: 1.72, lh: 1.34, c: '#eeeeee', wt: 500 }),
  { t: 'text', x: X(738), y: Y(672), w: 100, text: 'Do not connect the PlayStation to a projection TV: the picture can burn into the screen.', s: 1.5, c: '#bbbbbb', wt: 500 },
]);

// 23  back cover: as printed (it is in English already), with the fan-made line added
P[23] = { blocks: [{ t: 'text', x: 8, y: 98, w: 60, text: 'Fan-made English reproduction. Not for resale.', s: 1.8, c: '#ffffff', wt: 700 }] };

// Keep type 3.5 mm inside the trim (the safe area), except across the centre spread's fold (pages 11 and 12), which is
// one sheet: English runs longer than the Japanese it replaces, and some boxes sat close to the edge.
for (const [n, pg] of Object.entries(P)) if (n !== '11' && n !== '12' && n !== '0' && n !== '23') for (const b of pg.blocks) {
  if (b.t !== 'text' || b.w == null) continue;
  if (b.x < 3.5) { b.w = +(b.w - (3.5 - b.x)).toFixed(2); b.x = 3.5; }
  if (b.x + b.w > 115.5) b.w = +(115.5 - b.x).toFixed(2);
  if (b.h != null && b.y + b.h > 115.5) b.h = +(115.5 - b.y).toFixed(2);
}
const pages = Object.keys(P).map(Number).sort((a, b) => a - b).map(n => ({
  id: `p${String(n).padStart(2, '0')}`, type: n === 0 ? 'cover' : n === 23 ? 'back' : 'layout',
  title: ['Cover', 'Introduction', 'Contents', 'The adventure begins', 'The world', 'The characters', 'The characters', 'Starting the game', 'The screen', 'The Data Note', 'Options', 'Controls', 'Controls', 'Versus mode', 'Versus mode', 'Items', 'Items', 'Hints', 'Hints', 'One-point techniques', 'One-point techniques', 'Customer support', 'Precautions', 'Back cover'][n],
  ...P[n],
}));
const bg = Object.fromEntries(pages.map((p, n) => [`${p.id}:bg`, `../little-ralph/art/manual-1999/page-${String(n).padStart(2, '0')}.png`]));

const doc = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
Object.assign(doc, {
  schema: 3, platform: 'ps1-pal',
  game: { title: 'The Adventure of Little Ralph', serial: 'SLPS 01853', edition: 'Original manual, in English', parent: 'little-ralph' },
  manual: { title: 'The Adventure of Little Ralph', serial: 'SLPS 01853', theme: 'localised', pw: '119', ph: '119', trim: true, accent: '#d4402a', accent2: '#1f3d78', pages },
  images: { ...(doc.images || {}), manual: { pages: bg } },
});
fs.mkdirSync('games/little-ralph-original', { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
console.log(`${OUT}: ${pages.length} pages`);
