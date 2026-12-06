// Writes the manuals of games/donpachi and games/dodonpachi: “TATE” (Jake's pick, 6 December 2026; research/donpachi.md,
// Manual concepts 1). 20 pages each at 119 × 119 mm.
// Shooter fans turn their monitors on their side to play these games as Cave drew them: tate. So the manual is turned
// too. Every inside page is set a quarter turn round: hold the booklet with the staples at the top and it flips upward
// like a calendar, each open spread one tall screen. Pages are written in the reader's frame (u across, v down, as held
// TATE) and turned onto the page by tate() below; the cover stays the platform's standard PAL cover (palCover: true).
// Folio: a stage bar up the reader's right-hand edge of every page, stage 1 at the foot and the second loop at the head,
// with a small fighter carrying the page number that climbs it page by page, the way a vertical shooter scrolls.
// Volume 1 (DonPachi) black and amber, volume 2 (DoDonPachi) white and fire.
// Copy: every claim is sourced in games/<slug>/sources.md or marked ASSUMED there.
// Run: node scripts/prep/donpachi/manual-tate.mjs [slug…]
import fs from 'fs';

const W = 119, N = 20;
const COND = '"Barlow Condensed","Roboto Condensed",sans-serif', BODY = 'Barlow,"Libre Franklin",sans-serif', ANTON = 'Anton,"Barlow Condensed",sans-serif';
const HEALTH = '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop playing at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.';

export const VOLS = {
  donpachi: {
    name: 'DonPachi', serial: 'SLPS 00548', vol: 1, stages: 5,
    pal: { ground: '#08070b', panel: '#15121c', ink: '#efe9dc', soft: '#a39c90', acc: '#f0a020', acc2: '#9a6cff', hot: '#ff3a1f', rule: '#3a3344', bar: '#1d1925' },
    imgs: { title: 'launchbox/screenshot-game-title.png', select: 'launchbox/screenshot-game-select.png', jpfront: 'launchbox/box-front-japan-2.jpg', jpdisc: 'launchbox/disc-japan.png', cyclone: 'cyclone/front.jpg', sps: 'original/sps.png',
      ...Object.fromEntries([1, 2, 4, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16].map(i => [`ss${i}`, `psxdc/ss${i}.jpg`])) },
    shot: { ar: 4 / 3, crop: null }, // DonPachi's captures are full-screen YOKO
    text: {
      story: 'The DonPachi Squadron is the most feared unit in the sky, and nobody joins it by asking. Recruits are sent up in one of three fighters against wave after wave of tanks, gunships and battleships, and only those who come back are let in.\n\nYou are one of them. Climb into the cockpit, fly through five stages of fire, and earn your place.\n\n**What the squadron asks of you is more than you know.** The truth waits at the end of the game, on the upside-down page near the back of this book.',
      storyKick: 'The training war',
      start: 'Insert the disc, close the disc cover and switch the console on. At the title screen press START.\n\n**ARCADE** is the arcade game, for one or two players. A second player can join at any time by pressing START on controller 2.\n\n**OPTION** sets the game up before you play: the screen, the difficulty and the controls.',
      screens: [['YOKO 320 × 240', 'A normal screen. The picture is squeezed to fit, with the whole width of the arcade field.'], ['YOKO 240 × 240', 'A normal screen, the field at its true shape with borders at the sides.'], ['TATE', 'For a monitor turned on its side. The field fills the screen as Cave drew it.'], ['TATE (YOKO MODE)', 'The TATE picture on a normal screen: tilt your head, or your television.']],
      difficulty: 'Four levels of difficulty, from easy to very hard. The Japanese back cover calls the options “very handy”, and they are.',
      controls: [['Button', 'In flight'], ['D-pad', 'Move your fighter'], ['Cross (tap)', 'Shot'], ['Cross (hold)', 'Laser'], ['Circle', 'Bomb'], ['START', 'Start / pause']],
      controlsNote: 'Buttons can be changed in OPTION. The layout shown here is the one this manual assumes; check it against your game.',
      types: [['TYPE A', '#e8261c', 'Fast', 'A narrow, forward shot. For players who like to weave through gaps and get close.'], ['TYPE B', '#2ea84a', 'Medium', 'Two gun pods that turn as you move, so the shot fans out to the side you steer away from.'], ['TYPE C', '#2f6bff', 'Slow', 'A wide spread that covers the whole screen. Slow to move, so plan your path through the bullets.']],
      typesNote: 'Player 1 flies the first colour of each type; player 2 flies yellow (A), purple (B) or black (C).',
      shotLaser: '**Tap** the shot button for your spread **shot**: wide, quick, good against swarms of small enemies.\n\n**Hold** it and the shot narrows into a **laser**: a beam straight ahead that hits far harder, for tanks, battleships and bosses. Let go to return to the shot.\n\nPower-up items (**P**) make both stronger.',
      bombs: '**Spread bomb.** Press the bomb button: a blast across the screen that wipes out enemy bullets and hurts everything in range.\n\n**Laser bomb.** Press the bomb button while you fire the laser: a focused blast straight ahead, stronger at close range.\n\nYou start with three bomb slots; the stock can grow to seven. Clearing a stage gives you more.',
      chain: 'Destroy an enemy, then another within **half a second** (0.5 s), and another, and the kills link into a chain. The longer the chain, the more each kill is worth: this is the **Get Point** system.\n\nOnly destroying enemies keeps a chain alive. Let half a second pass with no kill and it ends, and its bonus is paid.',
      chainHits: 'From 10 hits the screen shows your count. Its colour and size change with the size of the chain.',
      bees: 'Thirteen golden **bees** are hidden in every stage. Sweep the laser over the right spot and a bee appears; fly into it to collect it.\n\nEach bee is worth more than the one before. Collect all thirteen in a stage and they are worth **266,500 points** together. Lose a life and the next bee starts again from the bottom.',
      items: [['P', 'Power-up', 'Raises your shot and laser one level.'], ['B', 'Bomb', 'One more bomb in stock.'], ['★', 'Bee', 'Hidden: reveal it with the laser (see Bees).'], ['1UP', 'Extra life', 'One hidden in the central building of stage 4, for those who destroy it without a bomb. It is not there on the second loop.']],
      extend: 'A further extra life is awarded at 2,000,000 points. You can hold four lives at most.',
      stagesText: 'Five stages: forests and airfields, a river, a fortress city, a fleet at sea and the last line of defence, each with a guardian at its end.\n\nClear the fifth stage and the game starts again from stage 1, harder: **the second loop**, with a final guardian of its own at the end.',
      stagesShots: ['ss1', 'ss6', 'ss10', 'ss13'],
      hints: '• Keep the laser for the big targets. The shot clears small fry faster.\n\n• A spread bomb wipes out bullets: use it before you are cornered, not after.\n\n• Long chains need a steady supply of enemies. Hold back a little and let them come to you.\n\n• Look for bees where the scenery looks too tidy: under buildings, in fields, on the edge of the water.\n\n• The second loop is real. Save your bombs for its guardian.',
      history: 'DonPachi was the first game by Cave, a studio founded in Tokyo in 1994 by staff from Toaplan, makers of Batsugun and Truxton. Atlus published it in the arcades in 1995.\n\nSPS brought it to PlayStation in Japan on 18 October 1996, with TATE and YOKO screens and four difficulty levels, and again in 2001 as a budget Cyclone Best release with new cover art: the line-art mech on the back of this box. It never left Japan; this edition imagines the PAL release it never had.',
      notes: '**DonPachi.** 首領蜂, “leader bee”. Read aloud it is also *donpachi*, Japanese slang for a gunfight. The squadron is named after the bee, and so is everything else.\n\n**TATE and YOKO.** 縦 and 横, “vertical” and “horizontal”: the two ways a screen can stand.\n\n**Get Point.** The name printed on the Japanese box for the chain system, kept here in its own English.\n\n**STG.** Short for “shooting game” on the obi: 伝説のSTGここに復活。, “the legendary shooter is back”.',
      truth: 'The enemies you shot down were your own squadron’s pilots, sent up to die so that you would become good enough to join it. That is the price of a place in the DonPachi Squadron.',
      back: 'Five stages. Three fighters. Half a second.',
    },
  },
  dodonpachi: {
    name: 'DoDonPachi', serial: 'SLPS 01364', vol: 2, stages: 6,
    pal: { ground: '#fbfaf6', panel: '#ffffff', ink: '#16120f', soft: '#6f665c', acc: '#ef5a14', acc2: '#1948c8', hot: '#d81c1c', rule: '#e4ddd2', bar: '#f1ebe1' },
    imgs: { title: 'launchbox/screenshot-game-title-japan.png', jpfront: 'launchbox/box-front-japan.jpg', jpback: 'launchbox/box-back-japan.jpg', demo: 'launchbox/disc-japan.png', sps: 'original/sps.png',
      ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(i => [`ss${i}`, `psxdc/ss${i}.jpg`])) },
    shot: { ar: 181 / 240, crop: [70, 0, 181, 240] }, // TATE playfield inside the YOKO captures
    text: {
      story: 'Years after the training war, the DonPachi Squadron is called up again. Colonel Schwarlitz Longhena sends his pilots against a mechanised army that has risen out of nowhere, and once more you climb into one of three fighters.\n\nThe Colonel has his reasons. Fly through six stages of bullets and you may learn them.\n\n**Only the best pilots see the end.** The truth, for those who want it now, is on the upside-down page near the back of this book.',
      storyKick: 'The machine war',
      start: 'Insert the disc, close the disc cover and switch the console on. At the title screen press START.\n\n**ARCADE** is the arcade game in full, for one or two players.\n\n**OPTION** sets up the screen, the difficulty, your lives, slow motion and the controls.',
      screens: [['STANDARD', 'A normal screen, the tall field in the middle.'], ['TATE', 'For a monitor turned on its side: the field fills the screen.'], ['TATE YOKO', 'The TATE picture on a normal screen, turned.'], ['WAIT', 'Smooths out the slowdown when the screen is full. Leave it off to play as the arcade did.']],
      difficulty: '**Kids Mode** makes the game easy enough for anyone to see more of it, and EASY, HARD and VERY HARD set the rest. You can start with one, two or five lives.',
      controls: [['Button', 'In flight'], ['D-pad', 'Move your fighter'], ['Cross (tap)', 'Shot'], ['Cross (hold)', 'Laser'], ['Circle', 'Bomb'], ['L1', 'Slow motion'], ['START', 'Start / pause']],
      controlsNote: 'Hold **L1** for slow motion, new to the PlayStation: the whole game slows down while you thread a gap. Buttons can be changed in OPTION; the rest of this layout is assumed, so check it against your game.',
      types: [['TYPE A', '#e8261c', 'Fastest', 'A narrow shot and a fast ship. Choose its shot or its laser style.'], ['TYPE B', '#2ea84a', 'Medium', 'Gun pods that turn with your movement. Choose its shot or its laser style.'], ['TYPE C', '#2f6bff', 'Slowest', 'A wide spread that fills the screen. Choose its shot or its laser style.']],
      typesNote: 'Each type comes in a **Shot** style (stronger shot) and a **Laser** style (stronger laser): six fighters in all.',
      shotLaser: '**Tap** the shot button for your spread **shot**.\n\n**Hold** it for the **laser**, a beam straight ahead with a damaging aura round your fighter. The laser hits much harder but slows your movement, so you trade speed for power.\n\nPower-up items (**P**) make both stronger.',
      bombs: '**Spread bomb.** Press the bomb button: the screen’s bullets turn into small stars, and everything in range is hit.\n\n**Laser bomb.** Press the bomb button while you fire the laser: a great beam, strongest at close range.\n\nYou start with three bombs, and each life lost gives one more, up to six. Pick up a bomb with your stock full and you go into **MAXIMUM** mode, where your score climbs while you keep fighting.',
      chain: 'Destroy enemies one after another and they link into a chain, counted on screen as **HITS**. The longer the chain, the more each kill is worth: the **Get Point** system, back from DonPachi and easier to keep going.\n\nA chain lives on while you destroy enemies or objects, laser a large enemy, or reveal a bee. Stop for too long and it ends, and its bonus is paid.',
      chainHits: 'The HIT count shows on screen as you go. Players chase a single chain through a whole stage.',
      bees: 'Thirteen golden **bees** are hidden in every stage. Sweep the laser over the right spot and a bee appears; fly into it to collect it.\n\nEach bee is worth more than the last, and they are worth more from stage to stage. Lose a life and the next bee starts again from the bottom. A chain stays alive while you reveal them.',
      items: [['P', 'Power-up', 'Raises your shot and laser one level.'], ['B', 'Bomb', 'One more bomb; with a full stock, MAXIMUM mode.'], ['★', 'Stars', 'Small star 100, ground star 300, large star 10,000 points.'], ['1UP', 'Extra life', 'In the airship section at the end of stage 3, on both loops: destroy the six orange objects, then the structure before the boss, without a bomb.']],
      extend: 'Further extra lives are awarded at 6,000,000 and 20,000,000 points.',
      stagesText: 'Six stages of fortress, canyon, city and space, each with a guardian at the end.\n\nClear them all on one credit, playing alone, and meet one of four marks (lose two lives or fewer; a long chain of 270 hits with Type A, 300 with B or 330 with C; 50,000,000 points; or every bee in four stages) and **the second loop** begins.',
      stagesShots: ['ss2', 'ss7', 'ss9', 'ss11'],
      hints: '• Hold L1 to slow the game while you learn a pattern. Let go once you know the way.\n\n• The laser slows you down. Let go of it to dodge, and hold it again to hit hard.\n\n• A spread bomb turns bullets into stars: bomb into a dense wall rather than waiting.\n\n• Keep a chain alive by lasering a big enemy between waves.\n\n• Kids Mode is a good way to see the later stages before you take them on for real.',
      history: 'DoDonPachi reached arcades in 1997, Cave’s sequel to DonPachi, again published by Atlus. Its dense, beautiful patterns of bullets set the style that shooters have followed since.\n\nSPS released it on PlayStation in Japan on 10 September 1998, with super slow motion, an easy Kids Mode and every explosion pattern reproduced. A demo disc went out before it. It returned on the Japanese PlayStation Store in 2010. It never left Japan; this edition imagines the PAL release it never had.',
      notes: '**DoDonPachi.** 怒首領蜂, “angry leader bee”. The extra 怒 (*do*, anger) doubles the gunfire: *do-don-pachi*.\n\n**Get Point.** Kept in its own English from the Japanese box.\n\n**Kids Mode.** 簡単キッズモード, “easy kids mode”, printed on the Japanese back.\n\n**Arcade-perfect conversion.** アーケード完全移植, literally “complete arcade port”, down the edge of the Japanese front and of this one.',
      truth: 'The mechanised army was built by Colonel Longhena himself. He made a machine war to forge the perfect pilot, and at the very end of the second loop his last creation waits: Hibachi, the leader bee.',
      back: 'Six stages. Three fighters. One chain.',
    },
  },
};

export function build(slug) {
  const V = VOLS[slug], P = V.pal, T = V.text, OUT = `games/${slug}/settings.json`;
  // reader frame → page: the booklet held TATE (turned a quarter clockwise) has the staples at the top
  const tate = b => b.pts ? { ...b, pts: b.pts.map(([u, v]) => [v, W - u]) } : { ...b, x: b.y, y: W - b.x, rot: -90 };
  const Tx = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.45, f: BODY, c: P.ink, lh: 1.42, wt: 400, bc: P.acc, ...o });
  const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
  const line = (x0, y0, x1, y1, c, lw = .3, o = {}) => ({ t: 'line', pts: [[x0, y0], [x1, y1]], c, lw, ...o });
  const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
  const shot = (src, x, y, w, cap) => { const h = w / V.shot.ar; return [img(src, x, y, w, h, { frame: [P.acc, .45], ...(V.shot.crop ? { crop: V.shot.crop } : {}) }),
    ...(cap ? [Tx(x, y + h + 1.2, w, cap.toUpperCase(), { f: COND, wt: 600, s: 1.8, c: P.soft, ls: .25 })] : [])]; };
  const L = 8, CW = 92; // reader-frame text column; the stage bar runs at u 103–114

  // the folio: the stage bar and the fighter carrying the page number
  const bar = n => { const x = 107.5, top = 14, bot = 104, ns = V.stages, out = [box(x, top, 2.4, bot - top, { r: 1.2, fill: P.bar, stroke: P.rule, lw: .25 })];
    for (let s = 1; s <= ns; s++) { const v = bot - (s - 1) * (bot - top) / ns; out.push(line(x - 1.2, v, x + 3.6, v, P.soft, .2), Tx(x + 4, v - 1.1, 6, String(s), { f: COND, wt: 700, s: 1.9, c: P.soft, lh: 1 })); }
    out.push(Tx(x - 3.2, top - 5, 9, 'LOOP 2', { f: COND, wt: 800, s: 1.7, c: P.hot, a: 'center', lh: 1 }), line(x - 1.2, top, x + 3.6, top, P.hot, .35));
    if (n) { const p = (n - 1) / (N - 3), vm = bot - p * (bot - top), uc = x + 1.2;
      out.push(box(x + .5, vm, 1.4, bot - vm, { r: .7, fill: P.acc }));
      out.push({ t: 'poly', pts: [[uc, vm - 3], [uc + .7, vm - 1.4], [uc + 2.4, vm + .6], [uc + 2.4, vm + 1.6], [uc + .8, vm + 1.2], [uc + .7, vm + 2.3], [uc - .7, vm + 2.3], [uc - .8, vm + 1.2], [uc - 2.4, vm + 1.6], [uc - 2.4, vm + .6], [uc - .7, vm - 1.4]], fill: P.hot, stroke: P.ink, lw: .15 });
      out.push(Tx(x - 12.4, vm - 1.6, 9, String(n).padStart(2, '0'), { f: COND, wt: 800, s: 3, c: P.ink, a: 'right', lh: 1 })); }
    return out; };
  const ground = () => [box(-4, -4, W + 8, W + 8, { fill: P.ground })];
  const head = (title, kick) => [Tx(L, 5.2, 70, `${V.name.toUpperCase()} · INSTRUCTION MANUAL · VOL. ${V.vol}`, { f: COND, wt: 600, s: 1.85, c: P.soft, ls: .35 }),
    Tx(L + CW - 22, 5.2, 22, 'TATE ↻', { f: COND, wt: 800, s: 1.85, c: P.acc, a: 'right', ls: .4 }),
    Tx(L, 10, CW, title.toUpperCase(), { f: ANTON, wt: 400, s: 7.4, c: P.ink, lh: 1, ls: .15 }),
    ...(kick ? [Tx(L, 19.2, CW, kick, { f: COND, wt: 600, s: 2.5, c: P.acc, ls: .2 })] : []), line(L, 23.4, L + CW, 23.4, P.acc, .45)];
  const page = (n, title, blocks, o = {}) => ({ id: `p${String(n).padStart(2, '0')}`, type: 'layout', title, blocks: [...ground(), ...blocks, ...(o.noBar ? [] : bar(n))].map(tate) });

  const Pg = [{ id: 'p00', type: 'cover', title: 'Cover', palCover: true, blocks: [] }];
  // 1 before you play, and how to hold the book
  Pg.push(page(1, 'Before you play', [...head('Turn me TATE', 'How to read this book'),
    box(L, 27, CW, 17, { r: 1.2, fill: P.panel, stroke: P.acc, lw: .4 }),
    Tx(L + 3, 29.4, CW - 6, 'Arcade players turn their monitors on their side to play Cave’s games as they were drawn: **TATE**. This manual is turned too. Hold it with the staples at the top and flip each page upward. Every spread is one tall screen.', { s: 2.4 }),
    Tx(L, 48, CW, HEALTH, { s: 2.3, h: 56, c: P.ink })]));
  // 2 contents, as stages on the climb
  const CONTENTS = [['Story', 3], ['Getting started', 4], ['Controls', 5], ['The fighters', 6], ['Shot and laser', 7], ['Bombs', 8], ['Get Point', 9], ['Bees', 11], ['Items', 12], ['The stages', 13], ['The other side', 14], ['Hints', 15], ['Behind the scenes', 16], ['Translator’s notes', 17], ['Your scores', 18]];
  Pg.push(page(2, 'Contents', [...head('Contents', 'Read from the top; the fighter climbs as you go'),
    ...CONTENTS.flatMap(([t, n], i) => { const y = 27.5 + i * 5.1; return [Tx(L, y, 70, t, { s: 2.55, wt: 500 }), line(L, y + 4.1, L + 88, y + 4.1, P.rule, .18), Tx(L + 74, y + .2, 14, String(n).padStart(2, '0'), { f: COND, wt: 800, s: 2.5, c: P.acc, a: 'right' })]; })]));
  // 3 story
  Pg.push(page(3, 'Story', [...head('Story', T.storyKick), Tx(L, 27, 52, T.story, { s: 2.42, h: 76 }),
    ...shot('title', 63, 28, 37, 'The title screen'), ...shot('ss4', 63, 28 + 37 / V.shot.ar + 6, 37)]));
  // 4 getting started: modes and screens
  Pg.push(page(4, 'Getting started', [...head('Getting started', 'Modes, screens and difficulty'), Tx(L, 27, CW, T.start, { s: 2.35, h: 26 }),
    ...T.screens.flatMap(([t, d], i) => { const y = 55 + i * 10.4; return [box(L, y, 26, 8.6, { r: 1, fill: i === 2 ? P.acc : P.panel, stroke: P.acc, lw: .3 }), Tx(L, y + 2.6, 26, t, { f: COND, wt: 800, s: 2.5, c: i === 2 ? P.ground : P.acc, a: 'center', lh: 1 }), Tx(L + 29, y + .4, 63, d, { s: 2.2, h: 8.6 })]; }),
    Tx(L, 98, CW, T.difficulty, { s: 2.2, h: 9, c: P.soft })]));
  // 5 controls
  Pg.push(page(5, 'Controls', [...head('Controls', 'Tap, hold, bomb'),
    { t: 'table', x: L, y: 27, w: CW, cols: [.34, .66], rows: T.controls, s: 2.6, rh: 6.6, head: true, hf: P.acc, hc: P.ground, fills: [P.panel, P.bar], c: P.ink, line: P.rule, f: BODY },
    Tx(L, 30 + T.controls.length * 6.6, CW, T.controlsNote, { s: 2.3, h: 22, c: P.soft })]));
  // 6 the fighters, drawn as three tall bays
  Pg.push(page(6, 'The fighters', [...head('The fighters', 'Type A · Type B · Type C'),
    ...T.types.flatMap(([t, col, spd, d], i) => { const x = L + i * 31.4, cx = x + 14.3; return [box(x, 27, 28.6, 66, { r: 1.2, fill: P.panel, stroke: P.rule, lw: .3 }),
      { t: 'poly', pts: [[cx, 31], [cx + 1.8, 36], [cx + 8, 42], [cx + 8, 45], [cx + 2.4, 44], [cx + 2, 48], [cx - 2, 48], [cx - 2.4, 44], [cx - 8, 45], [cx - 8, 42], [cx - 1.8, 36]], fill: col, stroke: P.ink, lw: .2 },
      Tx(x, 51, 28.6, t, { f: ANTON, s: 4.4, c: col, a: 'center', lh: 1 }), Tx(x, 57.2, 28.6, spd.toUpperCase(), { f: COND, wt: 700, s: 2, c: P.soft, a: 'center', ls: .3 }), Tx(x + 2, 62, 24.6, d, { s: 2.15, h: 30 })]; }),
    Tx(L, 96, CW, T.typesNote, { s: 2.25, h: 10, c: P.soft }), Tx(L, 104, CW, 'Fighter drawings are diagrams, not the game’s own art.', { s: 1.7, c: P.soft })]));
  // 7 shot and laser
  Pg.push(page(7, 'Shot and laser', [...head('Shot and laser', 'One button, two weapons'), Tx(L, 27, 50, T.shotLaser, { s: 2.42, h: 76 }),
    ...[0, 1].flatMap(k => { const x = 64 + k * 19, cx = x + 7; return [box(x, 28, 14, 62, { r: 1, fill: P.panel, stroke: P.rule, lw: .3 }),
      ...(k === 0 ? [-.45, -.22, 0, .22, .45].map(a => line(cx, 82, cx + Math.sin(a) * 40, 82 - Math.cos(a) * 50, P.acc, .5, { dash: [1.2, 1.4] })) : [box(cx - 1.4, 31, 2.8, 50, { fill: P.hot, r: 1.4 }), box(cx - .6, 31, 1.2, 50, { fill: '#ffffff', r: .6 })]),
      { t: 'poly', pts: [[cx, 81], [cx + 3, 87], [cx - 3, 87]], fill: P.ink }, Tx(x, 91.4, 14, k ? 'HOLD' : 'TAP', { f: COND, wt: 800, s: 2.6, c: P.acc, a: 'center' })]; })]));
  // 8 bombs
  Pg.push(page(8, 'Bombs', [...head('Bombs', 'Spread or laser'), Tx(L, 27, CW, T.bombs, { s: 2.4, h: 44 }), ...(V.shot.ar < 1 ? [...shot('ss8', L, 72, 22, 'A bomb going off'), ...shot('ss7', L + 26, 72, 22)] : [...shot('ss8', L, 74, 44, 'A bomb going off'), ...shot('ss7', L + 48, 74, 44)])]));
  // 9–10 the centre spread, read TATE as one tall screen: the upper page counts the chain, the lower explains it
  // DonPachi's window is half a second; DoDonPachi's is looser and unpublished, so its upper page counts the chain instead
  const big = slug === 'donpachi' ? ['0.5', 'SECONDS BETWEEN KILLS', 'Each kill inside the window adds to the chain. The chain runs on to the next page.']
    : ['100', 'HITS AND COUNTING', 'Kill, laser a big enemy or reveal a bee to keep the chain alive. The chain runs on to the next page.'];
  Pg.push(page(9, 'Get Point', [Tx(L, 8, CW, 'GET POINT', { f: COND, wt: 800, s: 3.4, c: P.acc, ls: 1.2 }),
    Tx(L - 2, 16, CW + 4, big[0], { f: ANTON, s: 46, c: P.ink, a: 'center', lh: 1 }),
    Tx(L, 68, CW, big[1], { f: COND, wt: 800, s: 4.2, c: P.hot, a: 'center', ls: .8 }),
    ...[1, 2, 3, 4, 5, 6, 7].map(i => box(L + 4 + (i - 1) * 12.6, 80, 9.4, 9.4, { r: 4.7, fill: i < 7 ? P.acc : P.hot, alpha: .35 + i * .09 })),
    Tx(L, 92, CW, big[2], { s: 2.3, c: P.soft, a: 'center' })]));
  Pg.push(page(10, 'Get Point', [...head('Get Point', 'The chain'), Tx(L, 27, CW, T.chain, { s: 2.45, h: 44 }),
    box(L, 74, CW, 22, { r: 1.2, fill: P.panel, stroke: P.hot, lw: .45 }), Tx(L + 3, 76.2, 30, '27 HITS', { f: ANTON, s: 6, c: P.hot, lh: 1 }), Tx(L + 38, 76.6, CW - 41, T.chainHits, { s: 2.2, h: 17 })]));
  // 11 bees
  Pg.push(page(11, 'Bees', [...head('Bees', 'Thirteen in every stage'), Tx(L, 27, 52, T.bees, { s: 2.42, h: 76 }),
    ...Array.from({ length: 13 }, (_, i) => { const c = i % 3, r = Math.floor(i / 3), x = 68 + c * 11 + (r % 2) * 5.5, y = 30 + r * 9.4, k = 4.2;
      return { t: 'poly', pts: [0, 1, 2, 3, 4, 5].map(j => [x + k * Math.cos(Math.PI / 3 * j + Math.PI / 6), y + k * Math.sin(Math.PI / 3 * j + Math.PI / 6)]), fill: i === 12 ? P.hot : P.acc, stroke: P.ink, lw: .2, alpha: .45 + i * .04 }; }),
    Tx(62, 82, 40, '13 BEES · ONE STAGE', { f: COND, wt: 800, s: 2.6, c: P.acc, a: 'center', ls: .4 })]));
  // 12 items
  Pg.push(page(12, 'Items', [...head('Items', 'Pick-ups'),
    ...T.items.flatMap(([k, t, d], i) => { const y = 27 + i * 16.8; return [box(L, y, CW, 14.6, { r: 1.2, fill: P.panel, stroke: P.rule, lw: .3 }), box(L + 2, y + 2.3, 10, 10, { r: 5, fill: i === 3 ? P.hot : P.acc }),
      Tx(L + 2, y + 5.2, 10, k, { f: COND, wt: 800, s: k.length > 2 ? 2.4 : 3.6, c: P.ground, a: 'center', lh: 1 }), Tx(L + 15, y + 1.6, 30, t.toUpperCase(), { f: COND, wt: 800, s: 2.7, c: P.acc, lh: 1, ls: .3 }), Tx(L + 15, y + 5.2, CW - 18, d, { s: 2.15, h: 9 })]; }),
    Tx(L, 96, CW, T.extend, { s: 2.25, c: P.soft })]));
  // 13 the stages
  Pg.push(page(13, 'The stages', [...head('The stages', `${V.stages} stages, then the second loop`), Tx(L, 27, CW, T.stagesText, { s: 2.38, h: 30 }),
    ...T.stagesShots.flatMap((s, i) => shot(s, L + i * 23.4, 62, 21.4))]));
  // 14 the other side: the twist, set upside down so it reads only when you turn the book round
  Pg.push(page(14, 'The other side', [...head('The other side', 'Spoilers: turn the book round to read'),
    box(L, 30, CW, 58, { r: 1.4, fill: P.panel, stroke: P.hot, lw: .5, dash: [1.2, 1] }),
    { ...Tx(L + CW - 4, 30 + 58 - 4, CW - 8, T.truth, { s: 3, lh: 1.45, wt: 600 }), rot: 180, _u: 1 },
    Tx(L, 92, CW, 'Clear the game first. Then turn the book upside down.', { f: COND, wt: 700, s: 2.4, c: P.hot, a: 'center', ls: .3 })]));
  // 15 hints
  Pg.push(page(15, 'Hints', [...head('Hints', 'Survival'), Tx(L, 27, CW, T.hints, { s: 2.42, h: 76 })]));
  // 16 behind the scenes
  const hist = slug === 'donpachi' ? [...[['jpfront', '1996 cover'], ['cyclone', '2001 Cyclone Best']].flatMap(([s, c], i) => [img(s, 63 + i * 0, 28 + i * 40, 37, 37, { frame: [P.acc, .4] }), Tx(63, 66 + i * 40, 37, c.toUpperCase(), { f: COND, wt: 600, s: 1.8, c: P.soft, ls: .25 })])]
    : [img('jpfront', 63, 28, 37, 37, { frame: [P.acc, .4] }), Tx(63, 66, 37, 'THE JAPANESE COVER', { f: COND, wt: 600, s: 1.8, c: P.soft, ls: .25 }), img('demo', 66, 70, 31, 31, { fit: 'contain' }), Tx(63, 102, 37, 'THE 1998 DEMO DISC', { f: COND, wt: 600, s: 1.8, c: P.soft, ls: .25, a: 'center' })];
  Pg.push(page(16, 'Behind the scenes', [...head('Behind the scenes', 'History'), Tx(L, 27, 52, T.history, { s: 2.3, h: 78 }), ...hist]));
  // 17 translator's notes
  Pg.push(page(17, 'Translator’s notes', [...head('Translator’s notes', 'Words'), Tx(L, 27, CW, T.notes, { s: 2.38, h: 78 })]));
  // 18 your scores
  Pg.push(page(18, 'Your scores', [...head('Your scores', 'Name entry: three letters'),
    { t: 'table', x: L, y: 27, w: CW, cols: [.14, .2, .26, .2, .2], rows: [['Rank', 'Name', 'Score', 'Type', 'Stage'], ...['1ST', '2ND', '3RD', '4TH', '5TH', '6TH', '7TH', '8TH', '9TH', '10TH'].map(r => [r, '', '', '', ''])], s: 2.4, rh: 6.3, head: true, hf: P.acc, hc: P.ground, fills: [P.panel, P.bar], c: P.ink, line: P.rule, f: COND },
    Tx(L, 100, CW, 'Fan-made reproduction. Not an official release.', { s: 1.8, c: P.soft })]));
  // 19 back cover: the fighter has reached the top of the bar
  Pg.push(page(19, 'Back cover', [box(-4, -4, W + 8, W + 8, { fill: P.ground }),
    img('sps', L + 30, 12, 32, 16, { fit: 'contain' }),
    Tx(L, 42, CW, V.name.toUpperCase(), { f: ANTON, s: 11, c: P.ink, a: 'center', lh: 1, ls: .3 }),
    Tx(L, 58, CW, T.back, { f: COND, wt: 700, s: 3.8, c: P.acc, a: 'center' }),
    Tx(L, 70, CW, 'Turn me TATE.', { f: COND, wt: 800, s: 2.6, c: P.hot, a: 'center', ls: .5 }),
    Tx(L, 92, CW, V.serial, { f: COND, wt: 700, s: 2.2, c: P.acc, ls: .3 }),
    Tx(L, 96, CW, `${V.name} © Atlus / Cave, © S.P.S. Fan-made reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. ${V.name} was released only in Japan: this is an imagined PAL edition.`, { s: 1.65, c: P.soft, lh: 1.4 })], { noBar: true }));
  Pg[19].blocks.push(...bar(N - 2).map(tate)); // the top of the climb

  // the spoiler block was given rot 180 in the reader frame: compose it with the page turn (tate gives −90)
  for (const p of Pg) for (const b of p.blocks) if (b._u) { b.rot = 90; delete b._u; }
  const A = 'art/';
  const S = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  S.manual = { title: V.name, serial: V.serial, theme: 'localised', pw: '119', ph: '119', trim: true, accent: P.acc, accent2: P.ground, pages: Pg };
  S.images.manual = { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg',
    pages: Object.fromEntries(Object.entries(V.imgs).map(([k, f]) => [k, A + f])) };
  fs.writeFileSync(OUT, JSON.stringify(S, null, 2) + '\n');
  console.log(`${Pg.length} pages → ${OUT}`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) for (const s of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VOLS)) build(s);
