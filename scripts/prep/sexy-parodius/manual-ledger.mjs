// Writes the manual of games/sexy-parodius: “The agency ledger” (Jake's pick, 6 December 2026; research/sexy-parodius.md,
// Manual concepts 1). 20 pages of 119 × 119 mm, saddle-stitched.
// Pentarou keeps the books, so the manual is the Takosuke Agency's account book: cream ledger paper, feint blue rules
// and a red double margin, Pentarou's neat entries in a book face and Takosuke's red scrawl in the margins. Each stage is
// a job on the books with its quota, the characters are the staff on the payroll, the bells are sundry income with their
// real scores, and GOOD or BAD? is a page of profit and loss. The two-player page is a blank staff rota to fill in (the
// Japanese manual's compatibility chart is not online, so nothing is made up for it).
// Folio: a running balance carried forward along the foot of every page, in red brackets while the agency is in debt,
// climbing as the jobs pay. It crosses into black on the page of the last jobs (stage 6), and “Closing the books” has
// two closing balances side by side, GOOD and BAD. The page number sits in the strip as the ledger's folio number.
// The money is the agency's joke, not the game's: the game pays in points (said in the translator's notes).
// Copy: every claim is sourced in games/sexy-parodius/sources.md or marked ASSUMED there.
// Run: node scripts/prep/sexy-parodius/manual-ledger.mjs
import fs from 'fs';

const W = 119, OUT = 'games/sexy-parodius/settings.json';
const BOOK = '"EB Garamond",Georgia,serif', ROUNDT = 'Fredoka,"M PLUS Rounded 1c",sans-serif', HANDF = 'Caveat,"Comic Sans MS",cursive', GOTH = '"M PLUS Rounded 1c",sans-serif';
const P = { paper: '#f7f1de', paper2: '#efe6c8', rule: 'rgba(92,140,190,.32)', red: '#c8202e', ink: '#2a2433', green: '#2d5b45', pink: '#e2287e', soft: '#7a6f62', teal: '#2f9c9a', gold: '#d9a521' };
const HEALTH = '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop playing at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.';

// EB Garamond sets small for its size, so body sizes in the book face are scaled up by 1.14 here
const Tx = (x, y, w, text, o = {}) => { const b = { t: 'text', x, y, w, text, s: 2.7, f: BOOK, c: P.ink, lh: 1.36, wt: 400, bc: P.ink, ...o }; if (b.f === BOOK) b.s = +(b.s * 1.14).toFixed(2); if (b.f === HANDF) b.s = +(b.s * 1.22).toFixed(2); return b; };
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (pts, c, lw = .25, o = {}) => ({ t: 'line', pts, c, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const scrawl = (x, y, w, text, o = {}) => Tx(x, y, w, text, { f: HANDF, wt: 700, s: 3.4, c: P.red, lh: 1.1, ...o });
// a capture pinned in with two strips of tape
const photo = (src, x, y, w, rot, cap) => { const h = w * .75; return [box(x - 1.2, y - 1.2, w + 2.4, h + 2.4 + (cap ? 4 : 0), { fill: '#fff', stroke: 'rgba(0,0,0,.12)', lw: .2, rot }), img(src, x, y, w, h, { rot }),
  ...(cap ? [Tx(x, y + h + .6, w, cap, { f: HANDF, wt: 700, s: 2.9, c: P.ink, a: 'center', lh: 1, rot })] : []),
  box(x + w * .12, y - 2.6, 9, 3.4, { fill: 'rgba(240,226,170,.8)', rot: rot - 8 }), box(x + w * .7, y - 2.4, 9, 3.4, { fill: 'rgba(240,226,170,.8)', rot: rot + 7 })]; };

// ---- the folio: balance carried forward ----
const yen = v => (v < 0 ? '(' : '') + '¥' + Math.abs(v).toLocaleString('en-GB') + (v < 0 ? ')' : '');
const FY = 108.2;
const folio = (n, v, label = 'Balance carried forward') => { const red = v < 0, right = n % 2 === 1; return [
  line([[10, FY - 1.4], [W - 10, FY - 1.4]], P.red, .25), line([[10, FY - .8], [W - 10, FY - .8]], P.red, .25),
  Tx(right ? W - 60 : 10, FY + .4, 50, label.toUpperCase(), { f: GOTH, wt: 700, s: 1.7, c: P.soft, a: right ? 'right' : 'left', ls: .3, lh: 1 }),
  Tx(right ? W - 60 : 10, FY + 3.1, 50, yen(v), { f: BOOK, wt: 600, s: 3.6, c: red ? P.red : P.ink, a: right ? 'right' : 'left', lh: 1 }),
  Tx(right ? 10 : W - 30, FY + 1.2, 20, `Fo. ${n}`, { f: BOOK, s: 2.6, c: P.green, a: right ? 'left' : 'right', lh: 1, wt: 600 })]; };

// ---- the ledger page ----
const L = 12, CW = 95;
const paper = (n, money) => { const out = [box(-4, -4, W + 8, W + 8, { fill: P.paper })];
  for (let y = 24.6; y < 104; y += 4.6) out.push(line([[-4, y], [W + 4, y]], P.rule, .18));
  const mx = n % 2 === 1 ? 8.6 : W - 8.6; out.push(line([[mx, -4], [mx, W + 4]], 'rgba(200,32,46,.55)', .22), line([[mx + (n % 2 === 1 ? .7 : -.7), -4], [mx + (n % 2 === 1 ? .7 : -.7), W + 4]], 'rgba(200,32,46,.55)', .22));
  if (money) for (const x of money) out.push(line([[x, 20], [x, 104]], 'rgba(200,32,46,.4)', .2));
  return out; };
const head = (title, kick) => [Tx(L, 5.4, 70, 'THE TAKOSUKE AGENCY · ACCOUNTS', { f: GOTH, wt: 700, s: 1.7, c: P.green, ls: .45, lh: 1 }),
  Tx(L, 9, CW, title, { f: ROUNDT, wt: 700, s: 6.4, c: P.red, lh: 1 }), ...(kick ? [Tx(L, 16.6, CW, kick, { f: BOOK, s: 2.7, c: P.soft, lh: 1, wt: 400 })] : [])];
const page = (n, id, title, kick, v, blocks, o = {}) => ({ id, type: 'layout', title, blocks: [...paper(n, o.money), ...head(title, kick), ...blocks, ...folio(n, v, o.label)] });
const card = (x, y, w, h, o = {}) => box(x, y, w, h, { r: 1, fill: 'rgba(255,252,240,.92)', stroke: 'rgba(42,36,51,.25)', lw: .25, ...o });
const entry = (x, y, w, label, text, o = {}) => [Tx(x, y, w, label.toUpperCase(), { f: GOTH, wt: 800, s: 1.9, c: o.c || P.green, ls: .35, lh: 1 }), Tx(x, y + 2.9, w, text, { s: o.s || 2.5, h: o.h })];

// the power-up meter, drawn for the manual: six cells, one lit
const meter = (x, y, w, cells, lit) => { const cw = w / cells.length, out = []; cells.forEach((t, i) => { out.push(box(x + i * cw, y, cw - .8, 6, { r: .8, fill: i === lit ? '#ffe14a' : '#2d3f8a', stroke: '#141433', lw: .3 }),
  Tx(x + i * cw, y + 1.7, cw - .8, t, { f: GOTH, wt: 800, s: 1.9, c: i === lit ? '#141433' : '#fff', a: 'center', lh: 1 })); }); return out; };
// a bell, drawn for the manual
const bell = (cx, cy, col) => [{ t: 'poly', fill: col, stroke: '#3a2a12', lw: .3, pts: [[-2.6, 2.2], [-2.2, .6], [-1.9, -1.4], [-1, -2.6], [0, -2.9], [1, -2.6], [1.9, -1.4], [2.2, .6], [2.6, 2.2]].map(([u, v]) => [cx + u, cy + v]) },
  box(cx - .7, cy + 2.2, 1.4, 1, { r: .5, fill: '#3a2a12' }), box(cx - 1.4, cy - 1.9, .8, 2, { r: .4, fill: 'rgba(255,255,255,.55)' })];

export function build() {
  const B = [-4800000, -4650000, -4500000, -4210000, -3980000, -3600000, -3100000, -2400000, -1250000, 350000, 420000, 510000, 600000, 720000, 860000, 990000]; // pages 2–17
  const bal = n => B[n - 2];
  const Pg = [{ id: 'cover', type: 'cover', title: 'Cover', palCover: true, blocks: [] }];

  Pg.push(page(2, 'notice', 'Notice to all staff', 'Health, and the care of agency property', bal(2), [
    Tx(L, 22.4, CW, HEALTH, { s: 2.55, h: 64 }),
    card(L, 88, CW, 14.6), Tx(L + 3, 89.6, CW - 6, '**This manual is the agency’s account book.** Pentarou keeps it. The figure at the foot of each page is the balance carried forward: in red brackets while we are in debt.', { s: 2.4, h: 12 }),
    scrawl(70, 77, 40, 'Not for long! – T.', { rot: -6 })]));

  const IDX = [['3', 'Index of accounts'], ['4', 'Opening the books · Story'], ['5', 'Taking on staff · Getting started'], ['6', 'Office equipment · Controls'], ['7', 'Requisitions · The power-up meter'], ['8', 'Sundry income · Bells'],
    ['9', 'The jobs book · Stages 1 and 2'], ['10', 'Profit and loss · GOOD or BAD?'], ['11', 'The jobs book · Stages 5 and 6'], ['12–13', 'The payroll · Eight agents'], ['14', 'The staff rota · Two players'], ['15', 'Economies · Hints and tips'],
    ['16', 'Company history · Behind the scenes'], ['17', 'Translator’s notes'], ['18', 'Closing the books · The endings'], ['19', 'Your own accounts']];
  Pg.push(page(3, 'index', 'Index of accounts', 'Folio numbers on the left, as in any ledger', bal(3), IDX.flatMap(([f, t], i) => { const y = 23.2 + i * 4.6; return [Tx(L, y, 12, f, { f: BOOK, wt: 600, s: 2.8, c: P.green, lh: 1 }), Tx(L + 13, y, 80, t, { s: 2.8, lh: 1 })]; })));

  Pg.push(page(4, 'story', 'Opening the books', 'How the agency came to be', bal(4), [
    Tx(L, 22.4, 56, 'Two years after the hunt for past glory in Gokujou Parodius, Takosuke is back on Earth with nothing to show for it. He dreams of living like his grandfather, but he has no money and no job.\n\nThen Vic Viper and Pentarou drop by, just as fed up. Word is that TwinBee made a killing in some kingdom and now lives in a fancy villa. Why not strike it rich too?\n\nSo they hire everyone else who is out of work and open a **detective agency**: Takosuke its head, Pentarou its bookkeeper. Clearing out bandits, recovering lost money, rescuing a kidnapped beauty: any job, for a fee.', { s: 2.55, h: 80 }),
    ...photo('ss1', 72, 26, 34, 3, 'Day one'), scrawl(70, 62, 40, 'We’ll be rich by Friday.\n– T.', { rot: -4 }),
    Tx(70, 80, 38, '**Pentarou’s note:** the rent is three months behind.', { s: 2.3, c: P.soft, h: 12 })]));

  Pg.push(page(5, 'staff', 'Taking on staff', 'Getting started', bal(5), [
    Tx(L, 22.4, 54, 'Insert the disc, close the disc cover and switch the console on. Press START at the title screen.\n\nChoose one of **eight agents**. Each has a second player version, so there are sixteen in all, and two players can play at once. The game carries on while a player who has lost a life chooses again.\n\nEvery stage is a job with a **quota**, and whether you meet it decides which stage comes next. Continues are unlimited. Progress can be saved to a memory card (one block).', { s: 2.5, h: 80 }),
    ...photo('ss4', 70, 27, 37, -3, 'Pick your agent')]));

  Pg.push(page(6, 'equipment', 'Office equipment', 'Controls', bal(6), [
    { t: 'table', x: L, y: 23, w: CW, cols: [.34, .66], rows: [['Button', 'Use'], ['D-pad', 'Move'], ['Square', 'Shot (and missile, once you have it)'], ['Cross', 'Power up: take what is lit on the meter'], ['START', 'Pause']], s: 2.6, rh: 6.4, head: true, hf: P.green, hc: '#fff', fills: ['rgba(255,252,240,.95)', 'rgba(239,230,200,.95)'], c: P.ink, line: 'rgba(42,36,51,.3)', f: BOOK },
    Tx(L, 58, CW, 'Hold the shot button for a steady stream of fire. Missiles, lasers and Options fire along with your shot once you have them.', { s: 2.55, h: 12 }),
    card(L, 74, CW, 18), Tx(L + 3, 75.8, CW - 6, '**Note.** Which face button shoots and which powers up is our reading of the game, still to check on the disc: the Japanese listing gives every face button as fire.', { s: 2.35, h: 14 }),
    scrawl(64, 94.4, 44, 'Equipment: one (1) spaceship.', { s: 3, rot: -3 })]));

  Pg.push(page(7, 'meter', 'Requisitions', 'The power-up meter', bal(7), [
    Tx(L, 22.4, CW, 'Enemies carrying a **capsule** drop it when shot down. Each capsule moves the light one cell along the meter at the foot of the screen; power up to take whatever is lit, and the light goes back to the start.', { s: 2.55, h: 16 }),
    ...meter(L, 40, CW, ['SPEED', 'MISSILE', 'DOUBLE', 'LASER', 'OPTION', '?'], 2), Tx(L, 47.6, CW, 'Vic Viper’s meter: DOUBLE is lit. Drawn for this manual.', { f: HANDF, wt: 700, s: 2.9, c: P.soft, lh: 1 }),
    Tx(L, 56, 54, 'Each agent has a meter of their own. The last cell, **?**, is always the barrier, though no barrier forms while a bell’s power is working.\n\nThe **roulette capsule** spins through the meter; it stops as the stage changes.\n\nAvoid **OH!** on the meter: it empties everything you have except the barrier.', { s: 2.5, h: 48 }),
    ...photo('ss7', 71, 58, 35, 2, 'Requisition approved')]));

  const BELLS = [['Yellow', 'Points', '#f2d43a'], ['Blue', 'Super Bomb', '#3d7be0'], ['Green', 'Giant (shown as Big)', '#4bb04a'], ['White', 'Alex, a round friend', '#f4f4f4'], ['Red', 'Kiku Beam', '#e0393a'], ['Purple', 'All Capsule', '#9a54c8']];
  Pg.push(page(8, 'bells', 'Sundry income', 'Bells', bal(8), [
    Tx(L, 22.4, CW, 'Shoot an enemy carrying a capsule and a **bell** may appear. Yellow bells score, and score more each time you take one in a row:', { s: 2.5, h: 9 }),
    ...[500, 1000, 2500, 5000, 10000].flatMap((v, i) => { const y = 33.8 + i * 4.6; return [Tx(L, y, 50, ['First bell', 'Second in a row', 'Third in a row', 'Fourth in a row', 'Fifth and on'][i], { s: 2.6, lh: 1 }), Tx(W - 60, y, 46, v.toLocaleString('en-GB'), { f: BOOK, wt: 600, s: 2.8, a: 'right', lh: 1 })]; }),
    line([[W - 32, 57.6], [W - 14, 57.6]], P.ink, .2), line([[W - 32, 58.2], [W - 14, 58.2]], P.ink, .2), scrawl(L, 57.8, 60, 'Miss one and it’s back to 500!', { s: 3, rot: -2 }),
    Tx(L, 64, CW, 'Every five shots that hit a bell change its colour; shoot it too much and it vanishes. **White** brings Alex, who eats enemies, their shots and coins.', { s: 2.45, h: 10 }),
    ...BELLS.flatMap(([c, t, col], i) => { const x = L + (i % 3) * 32, y = 79 + Math.floor(i / 3) * 11; return [...bell(x + 3, y + 3, col), Tx(x + 7.2, y + .6, 24, c.toUpperCase(), { f: GOTH, wt: 800, s: 1.9, c: P.green, ls: .3, lh: 1 }), Tx(x + 7.2, y + 3.4, 24, t, { s: 2.3, lh: 1.1 })]; }), line([[W - 34, 31], [W - 34, 56]], 'rgba(200,32,46,.4)', .2), line([[W - 13, 31], [W - 13, 56]], 'rgba(200,32,46,.4)', .2)]));

  const job = (no, where, quota, boss) => ({ no, where, quota, boss });
  const jobTable = (y, rows) => ({ t: 'table', x: L, y, w: CW, cols: [.1, .27, .4, .23], rows: [['No.', 'Job', 'Quota', 'Boss'], ...rows.map(r => [r.no, r.where, r.quota, r.boss])], s: 2.35, rh: 7.2, head: true, hf: P.green, hc: '#fff', fills: ['rgba(255,252,240,.95)', 'rgba(239,230,200,.95)'], c: P.ink, line: 'rgba(42,36,51,.3)', f: BOOK });
  Pg.push(page(9, 'jobs-1', 'The jobs book', 'Stages 1 and 2', bal(9), [
    Tx(L, 22.4, CW, 'Each stage opens with its job and quota; the counter at the top of the screen keeps score. A results screen follows every stage, quota met or not.', { s: 2.5, h: 9 }),
    jobTable(33, [job('1', 'Northern ranch', 'Destroy the boss in time', 'Corn Chiwa'), job('2', 'Bathhouse (fast scroll)', 'Collect 300 coins', 'a penguin')]),
    ...photo('ss9', L + 2, 62, 36, -2, 'Job no. 2'), ...photo('ss10', L + 50, 63, 36, 2.5, 'Coins in hand'),
    scrawl(L, 98.6, 70, 'Coins are coins. Pick them ALL up. – T.', { s: 3, rot: -2 })]));

  Pg.push(page(10, 'good-bad', 'Profit and loss', 'GOOD or BAD?', bal(10), [
    Tx(L, 22.4, CW, 'After stages 2 and 3 the road splits. **Meet the quota** and the next job is route A; **miss it** and it is route B. A parade of bosses may cut in between stages: beat every boss and it counts as a quota met.', { s: 2.5, h: 14 }),
    box(L, 39, CW / 2 - 1, 7, { fill: P.green }), Tx(L, 40.6, CW / 2 - 1, 'QUOTA MET · ROUTE A', { f: GOTH, wt: 800, s: 2.2, c: '#fff', a: 'center', ls: .3, lh: 1 }),
    box(L + CW / 2 + 1, 39, CW / 2 - 1, 7, { fill: P.red }), Tx(L + CW / 2 + 1, 40.6, CW / 2 - 1, 'QUOTA MISSED · ROUTE B', { f: GOTH, wt: 800, s: 2.2, c: '#fff', a: 'center', ls: .3, lh: 1 }),
    line([[L + CW / 2, 39], [L + CW / 2, 81]], P.red, .35),
    ...entry(L + 1, 49, CW / 2 - 3, '3A · Dragon Palace', 'Shoot down 200 celestial maidens. Boss: Otohime.', { h: 10 }),
    ...entry(L + 1, 67, CW / 2 - 3, '4A · Warehouse', 'Rescue 50 girls. Boss: to come (name to check in the game).', { h: 10 }),
    ...entry(L + CW / 2 + 3, 49, CW / 2 - 3, '3B · Mansion', 'Shoot 100 rats. Boss: Medusa, whose gaze turns you to stone for a moment (no life lost).', { h: 12, c: P.red }),
    ...entry(L + CW / 2 + 3, 67, CW / 2 - 3, '4B · Coal mine', 'Destroy 10 mining machines. Boss: Tanuko.', { h: 10, c: P.red }),
    card(L, 83, CW, 17.4), Tx(L + 3, 84.6, CW - 6, '**Both roads lead to stage 5.** But only a clean sheet, every quota met including the parade of bosses, and stage 6 cleared, opens the special stage.', { s: 2.4, h: 14 })]));

  Pg.push(page(11, 'jobs-2', 'The jobs book', 'Stages 5 and 6, and two surprises', bal(11), [
    jobTable(22.4, [job('5', 'Sky', 'Collect 300 coins', 'Candy Core'), job('6', 'Bedroom', 'Reach Kaori within 200 seconds', 'Mon, then Kaori')]),
    Tx(L, 51, CW, 'Stage 6 runs against the clock: **200 seconds** to reach the end. Shoot the **flying pigs** for more time. Run out and the stage ends there, with the bad ending.', { s: 2.5, h: 12 }),
    ...entry(L, 67, 45, 'The parade of bosses', 'May cut in between stages: Capuchino, Captain Penguinovski III, Eagle Sabu, Hot Lips and Yuuko, one after another.', { h: 22 }),
    ...entry(L + 50, 67, 45, 'The special stage', 'Very hard. Opens for a player who meets every quota and clears stage 6. Each life left over at a stage’s end scores 1,000,000.', { h: 22 }),
    scrawl(62, 96, 50, 'In the black at last!!', { s: 3.6, rot: -4 })]));

  const AG1 = [['Vic Viper', 'The fighter from Gradius. Speed up, Missile, Double, Laser, Option, Shield.', 'Lord British'], ['Ivan', 'A cyborg rockhopper penguin. Iwatobi Missile, Iwatobi Shot, Bound Shot, penguin Options and the Pentarou X barrier.', 'Toby'],
    ['Hikaru', 'Carrot Shot, a choice of Hawk Wind or Spread Bomb, Formation Option and Star.', 'her sister Akane'], ['Mambo', 'A sunfish: Bubble Missile, then a choice of Control, Screw or Search laser.', 'Samba']];
  const AG2 = [['Michael', 'The pig: Strong Missile, Wave Laser, Round Shot, Grade Up and the Aura barrier.', 'the grey pig Gabriel'], ['Koitsu', 'The little stick figure: Koitsu Shot aimed at enemies, Koitsu Way and a bell-shaped barrier.', 'Aitsu'],
    ['Option', 'Vic Viper’s Option on its own, changing shape into copies of other agents.', 'Multiple'], ['Shooting Star', 'From TwinBee Yahho!, flown by Ace: Auto Option, Wide Blast and Spark Laser.', 'Black Viper']];
  const payroll = (n, id, kick, list, start) => page(n, id, 'The payroll', kick, bal(n), [
    Tx(L, 21.2, 40, 'NO.  AGENT', { f: GOTH, wt: 800, s: 1.8, c: P.green, ls: .35, lh: 1 }), Tx(W - 44, 21.2, 32, 'SECOND PLAYER', { f: GOTH, wt: 800, s: 1.8, c: P.green, ls: .35, a: 'right', lh: 1 }),
    ...list.flatMap(([nm, d, p2], i) => { const y = 25.6 + i * 20; return [Tx(L, y, 8, String(start + i), { f: BOOK, wt: 600, s: 3.4, c: P.green, lh: 1 }), Tx(L + 7, y - .2, 60, nm, { f: ROUNDT, wt: 700, s: 3.9, c: P.red, lh: 1 }),
      Tx(W - 52, y + .3, 40, p2, { f: BOOK, s: 2.6, a: 'right', lh: 1, c: P.ink }), Tx(L + 7, y + 4.6, CW - 9, d, { s: 2.45, h: 11 }), line([[L, y + 17], [L + CW, y + 17]], 'rgba(42,36,51,.25)', .2)]; }),
    ...(start === 1 ? [scrawl(62, 98.2, 50, 'Wages: next week. – T.', { s: 3, rot: -3 })] : [])], { label: 'Balance after wages', money: [W - 13] });
  Pg.push(payroll(12, 'payroll-1', 'Agents 1 to 4', AG1, 1));
  Pg.push(payroll(13, 'payroll-2', 'Agents 5 to 8', AG2, 5));

  const NAMES = ['Vic Viper', 'Ivan', 'Hikaru', 'Mambo', 'Michael', 'Koitsu', 'Option', 'Shooting Star'];
  const g0x = L + 22, g0y = 54, gc = (CW - 22) / 8, gr = 5.4;
  Pg.push(page(14, 'rota', 'The staff rota', 'Two players', bal(14), [
    Tx(L, 22.4, CW, 'Two players play at once. Fly close together and energy builds between your ships, then fires a strong shot of its own: purple shots that swirl round the screen, hearts that home in, or rockets straight ahead. Some agents get on better than others, and some pairs have a combination all their own.', { s: 2.45, h: 22 }),
    Tx(L, 47.2, CW, 'Pentarou’s rota: tick the pairs that work well together.', { f: HANDF, wt: 700, s: 3, c: P.green, lh: 1 }),
    ...NAMES.flatMap((nm, i) => [Tx(L, g0y + 1 + i * gr, 21, nm, { s: 2.2, lh: 1 }), Tx(g0x + i * gc, g0y - 3.4, gc, String(i + 1), { f: BOOK, wt: 600, s: 2.3, c: P.green, a: 'center', lh: 1 })]),
    ...Array.from({ length: 9 }, (_, i) => line([[g0x + i * gc, g0y - .6], [g0x + i * gc, g0y - .6 + 8 * gr]], 'rgba(42,36,51,.35)', .2)),
    ...Array.from({ length: 9 }, (_, i) => line([[g0x, g0y - .6 + i * gr], [g0x + 8 * gc, g0y - .6 + i * gr]], 'rgba(42,36,51,.35)', .2)),
    ...NAMES.map((_, i) => box(g0x + i * gc + .4, g0y - .2 + i * gr, gc - .8, gr - .8, { fill: 'rgba(42,36,51,.12)' }))]));

  Pg.push(page(15, 'economies', 'Economies', 'Hints and tips, from Pentarou', bal(15), [
    Tx(L, 22.4, 56, '• Read the job at the start of each stage. Missing a quota changes your route and keeps you from the special stage.\n\n• Take yellow bells one after another, for up to 10,000 each.\n\n• Count your shots on a bell: every five hits change its colour, and too many lose it.\n\n• Leave OH! alone.\n\n• Stuck? Pause and press Up, Up, Down, Down, L1, R1, L1, R1, Cross, Circle for every power-up.', { s: 2.45, h: 80 }),
    ...photo('ss18', 72, 30, 34, 3, 'Money well spent'), scrawl(70, 66, 40, 'Or just spend it. – T.', { rot: -5 })]));

  Pg.push(page(16, 'history', 'Company history', 'Behind the scenes', bal(16), [
    Tx(L, 22.4, CW, 'Sexy Parodius reached Japanese arcades in March 1996, the fifth game in Konami’s Parodius series, which sends up Gradius and the company’s other games. It was the first in the series to show a boss’s health and to branch on quotas. Game Machine had it as the sixth most popular arcade game in its 15 April 1996 issue.\n\nKonami Computer Entertainment Tokyo brought it to the PlayStation and Sega Saturn, both out in Japan on 1 November 1996, with unlimited continues and the special stage to choose from the title screen once earned. It never left Japan until Parodius Portable for the PSP in 2007. This edition imagines the PAL release it never had.', { s: 2.5, h: 60 }),
    img('jpfront', L + 2, 72, 28, 28, { frame: ['#fff', .8], rot: -3 }), Tx(L + 36, 84, 58, 'The Japanese PlayStation front, 1996, from which this edition’s box is made.', { s: 2.3, c: P.soft, h: 10 })]));

  Pg.push(page(17, 'words', 'Translator’s notes', 'Words, and money', bal(17), [
    Tx(L, 22.4, CW, '**セクシーパロディウス.** Sexy Parodius, shortened by fans to セクパロ, sekuparo.\n\n**タコスケ and ペン太郎.** Takosuke, the octopus who runs the agency, and Pentarou, the penguin who keeps its books. In the Japanese story Takosuke is 所長, the head of the agency, and Pentarou its 会計, the accounts.\n\n**ノルマ.** Noruma, the quota each stage sets.\n\n**こんどのパロディウスは「セクシー」だ!** This time, Parodius gets “sexy”!\n\n**The money in this book** is Pentarou’s, not the game’s. The game pays in points; the balances at the foot of each page are the agency’s joke.', { s: 2.45, h: 80 })]));

  Pg.push({ id: 'closing', type: 'layout', title: 'Closing the books', blocks: [...paper(18), ...head('Closing the books', 'The endings, both of them'),
    Tx(L, 22.4, CW, 'Reach the end of stage 6 in time and the books close one way. Let the clock run out and they close another.', { s: 2.5, h: 9 }),
    card(L, 34, CW / 2 - 2, 58), card(L + CW / 2 + 2, 34, CW / 2 - 2, 58, { fill: 'rgba(250,232,232,.92)' }),
    Tx(L, 37, CW / 2 - 2, 'GOOD', { f: ROUNDT, wt: 700, s: 7, c: P.green, a: 'center', lh: 1 }), Tx(L + CW / 2 + 2, 37, CW / 2 - 2, 'BAD', { f: ROUNDT, wt: 700, s: 7, c: P.red, a: 'center', lh: 1 }),
    Tx(L + 3, 48, CW / 2 - 8, 'Stage 6 cleared before the 200 seconds are up. Every quota met as well? The special stage opens.', { s: 2.4, h: 22 }),
    Tx(L + CW / 2 + 5, 48, CW / 2 - 8, 'Time runs out on stage 6. Takosuke makes off with the money, and the staff are left with nothing.', { s: 2.4, h: 22 }),
    Tx(L, 74, CW / 2 - 2, 'CLOSING BALANCE', { f: GOTH, wt: 800, s: 1.8, c: P.soft, a: 'center', ls: .35, lh: 1 }), Tx(L + CW / 2 + 2, 74, CW / 2 - 2, 'CLOSING BALANCE', { f: GOTH, wt: 800, s: 1.8, c: P.soft, a: 'center', ls: .35, lh: 1 }),
    Tx(L, 78.4, CW / 2 - 2, 'Paid in full', { f: BOOK, wt: 600, s: 4.4, c: P.ink, a: 'center', lh: 1 }), Tx(L + CW / 2 + 2, 78.4, CW / 2 - 2, '¥0', { f: BOOK, wt: 600, s: 4.4, c: P.red, a: 'center', lh: 1 }),
    Tx(L + CW / 2 + 2, 84.6, CW / 2 - 2, 'Takosuke has left with the cash', { f: HANDF, wt: 700, s: 3, c: P.red, a: 'center', lh: 1 }),
    line([[L + 6, 89.4], [L + CW / 2 - 8, 89.4]], P.ink, .2), line([[L + 6, 90], [L + CW / 2 - 8, 90]], P.ink, .2),
    line([[10, FY - 1.4], [W - 10, FY - 1.4]], P.red, .25), line([[10, FY - .8], [W - 10, FY - .8]], P.red, .25),
    Tx(10, FY + .8, 60, 'BOOKS CLOSED · SEE BOTH COLUMNS ABOVE', { f: GOTH, wt: 700, s: 1.7, c: P.soft, ls: .3, lh: 1 }), Tx(W - 30, FY + 1.2, 20, 'Fo. 18', { f: BOOK, s: 2.6, c: P.green, a: 'right', lh: 1, wt: 600 })] });

  Pg.push(page(19, 'own', 'Your own accounts', 'Scores, routes and quotas, in your own hand', 0, [
    ...['Date', 'Agent', 'Route', 'Score'].map((t, i) => Tx(L + [0, 18, 52, 74][i], 21.2, 30, t.toUpperCase(), { f: GOTH, wt: 800, s: 1.8, c: P.green, ls: .35, lh: 1 })),
    ...[L + 17, L + 51, L + 73].map(x => line([[x, 20], [x, 104]], 'rgba(200,32,46,.4)', .2)),
    scrawl(L + 18, 25.8, 40, 'Takosuke', { s: 3 }), scrawl(L + 52, 25.8, 20, 'BAD', { s: 3 }), scrawl(L + 74, 25.8, 22, '0', { s: 3 })], { label: 'Carried forward: over to you' }));

  Pg.push({ id: 'back', type: 'layout', title: 'Back cover', blocks: [box(-4, -4, W + 8, W + 8, { fill: P.paper2 }), ...Array.from({ length: 17 }, (_, i) => line([[-4, 24.6 + i * 4.6], [W + 4, 24.6 + i * 4.6]], P.rule, .18)),
    img('enlogo', 19.5, 16, 80, 36, { fit: 'contain' }),
    Tx(L, 58, CW, 'The Takosuke Agency', { f: ROUNDT, wt: 700, s: 5, c: P.red, a: 'center', lh: 1 }),
    Tx(L, 65, CW, 'Any job! Any fee! All for peace in the universe, of course.', { f: BOOK, s: 3, c: P.ink, a: 'center', lh: 1.2 }),
    Tx(L, 92, CW, 'SLPM 86009', { f: GOTH, wt: 700, s: 2.1, c: P.green, ls: .3, lh: 1 }),
    Tx(L, 96, CW, 'Sexy Parodius © 1996 Konami. Fan-made reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Sexy Parodius was released only in Japan: this is an imagined PAL edition.', { s: 1.9, c: P.soft, lh: 1.35, f: GOTH })] });

  if (Pg.length % 4) throw new Error(`${Pg.length} pages: a booklet needs a multiple of 4`);
  const S = JSON.parse(fs.readFileSync(OUT, 'utf8')), A = 'art/';
  S.manual = { title: 'Sexy Parodius', serial: 'SLPM 86009', theme: 'localised', pw: '119', ph: '119', trim: true, accent: P.red, accent2: P.green, notes: 'The agency ledger: Pentarou’s account book, 20 pages. The folio is the balance carried forward, red until stage 6.', pages: Pg };
  S.images.manual = { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg',
    pages: { enlogo: A + 'original/logo-en.png', jpfront: A + 'launchbox/ps-front.jpg', 'cover:fpub': A + 'konami.png', ...Object.fromEntries([1, 4, 7, 9, 10, 18].map(i => [`ss${i}`, `${A}psxdc/ss${i}.jpg`])) } };
  fs.writeFileSync(OUT, JSON.stringify(S, null, 2) + '\n');
  console.log(`${Pg.length} pages → ${OUT}`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) build();
