// Writes the manual of games/raiden-dx: “One long stage” (Jake's pick, 6 December 2026; research/raiden-dx.md, Manual
// concepts 1). 16 panels of 119 × 119 mm, folded as a concertina.
// Training, the course only Raiden DX has, is one unbroken stage three times the usual length, so the manual is one
// unbroken stage too. One side of the concertina is the cover and then the stage: seven panels that open into a single
// strip of ground seen from above (art/original/strip.png, from strip.mjs), runway to fortress, with the rules riding it
// like the things you fly over. The other side is the briefing, read like a booklet: health, contents, story, getting
// started, controls, courses, history and notes, and the back cover.
// Folio: a mission clock along the foot of every panel. On the stage it runs from 00:00 at the runway to 15:00 at the
// core, one continuous ruler across all seven panels, with a small fighter marking how far you have flown; on the
// briefing it counts down to take-off, T−07:00 to T−01:00. On the last panel the clock stops beside the skill rating.
// Page order in settings.json: cover, the briefing (B1–B7), the stage (S1–S7), the back cover.
// Copy: every claim is sourced in games/raiden-dx/sources.md or marked ASSUMED there. Fighter and item drawings are
// diagrams, not the game's own art.
// Run: node scripts/prep/raiden-dx/manual-long-stage.mjs
import fs from 'fs';
import { STRIP } from './strip.mjs';

const W = 119, OUT = 'games/raiden-dx/settings.json';
const COND = '"Barlow Condensed","Roboto Condensed",sans-serif', BODY = 'Barlow,"Libre Franklin",sans-serif', ANTON = 'Anton,"Barlow Condensed",sans-serif';
const P = { navy: '#121831', panel: 'rgba(12,16,34,.86)', ink: '#f3f1fb', soft: '#b4add0', lav: '#a998d8', red: '#e3241e', yel: '#f4e81c', rule: '#3a3f66', sky: '#2a3260' };
const HEALTH = '**Epilepsy.** A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.\n\n**Stop playing at once** and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.\n\n**Play in comfort.** Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.\n\n**The disc.** Hold it by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.';

const Tx = (x, y, w, text, o = {}) => ({ t: 'text', x, y, w, text, s: 2.35, f: BODY, c: P.ink, lh: 1.42, wt: 400, bc: P.yel, ...o });
const box = (x, y, w, h, o = {}) => ({ t: 'box', x, y, w, h, ...o });
const line = (pts, c, lw = .3, o = {}) => ({ t: 'line', pts, c, lw, ...o });
const img = (src, x, y, w, h, o = {}) => ({ t: 'img', src, x, y, w, h, fit: 'cover', ...o });
const shot = (src, x, y, w, cap) => { const h = w * .75; return [img(src, x, y, w, h, { frame: [P.lav, .4] }), ...(cap ? [Tx(x, y + h + 1, w, cap.toUpperCase(), { f: COND, wt: 600, s: 1.75, c: P.soft, ls: .25 })] : [])]; };

// ---- the clock ----
const MIN = 15, SPAN = STRIP.panels * W, mmPerMin = SPAN / MIN;
const clock = t => { const s = Math.round(t * 60); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const jet = (cx, cy, k, fill, stroke) => ({ t: 'poly', fill, stroke, lw: .15, pts: [[3, 0], [1.2, -.5], [.2, -.5], [-.6, -2.4], [-1.3, -2.4], [-1, -.5], [-2, -.45], [-2.6, -1.2], [-3, -1.2], [-2.8, 0], [-3, 1.2], [-2.6, 1.2], [-2, .45], [-1, .5], [-1.3, 2.4], [-.6, 2.4], [.2, .5], [1.2, .5]].map(([u, v]) => [cx + u * k, cy + v * k]) });
const FY = 112.4; // the ruler's line on the page
// the stage ruler: one line across the whole strip, minute ticks and labels, the fighter at the panel's own time
const stageFolio = i => { const x0 = i * W, out = [box(-4, FY - 4.6, W + 8, 11.2, { fill: 'rgba(8,10,22,.72)' }), line([[-4, FY], [W + 4, FY]], P.yel, .35)];
  for (let q = 0; q <= MIN * 4; q++) { const gx = q * mmPerMin / 4 - x0; if (gx < -4 || gx > W + 4) continue; const big = q % 4 === 0;
    out.push(line([[gx, FY], [gx, FY - (big ? 2.4 : 1.1)]], big ? P.yel : P.soft, big ? .3 : .18));
    if (big && gx >= -.1 && gx < W - 8) out.push(gx < 6 ? Tx(Math.max(gx, 1.2), FY + 1.2, 12, clock(q / 4), { f: COND, wt: 700, s: 1.9, c: P.yel, lh: 1 }) : Tx(gx - 6, FY + 1.2, 12, clock(q / 4), { f: COND, wt: 700, s: 1.9, c: P.soft, a: 'center', lh: 1 })); }
  const t = (i + .5) * MIN / STRIP.panels, fx = W / 2;
  out.push(box(fx - 9, FY - 9.6, 18, 4.4, { r: 2.2, fill: P.yel }), Tx(fx - 9, FY - 8.75, 18, clock(t), { f: COND, wt: 800, s: 2.6, c: P.navy, a: 'center', lh: 1, ls: .2 }),
    jet(fx, FY, 1.05, P.red, '#160c08'));
  out.push(Tx(fx - 15, FY - 12.4, 30, 'MISSION CLOCK', { f: COND, wt: 700, s: 1.7, c: P.yel, a: 'center', ls: .45, lh: 1, halo: ['rgba(8,10,22,.85)', .5] }));
  if (i === STRIP.panels - 1) out.push(box(W - 1.4, FY - 5.2, 1.4, 5.2, { fill: P.red }), Tx(W - 34.5, FY + 1.2, 30, '15:00 · STOP', { f: COND, wt: 800, s: 2.1, c: P.yel, a: 'right', ls: .35, lh: 1 }));
  return out; };
// the briefing ruler: a countdown to take-off
const briefFolio = n => { const out = [line([[8, FY], [W - 8, FY]], P.rule, .3)];
  for (let q = 0; q <= 7; q++) { const gx = 8 + q * (W - 16) / 7; out.push(line([[gx, FY], [gx, FY - (q === 7 ? 2.4 : 1.4)]], q === 7 ? P.yel : P.soft, .25)); }
  const gx = 8 + (7 - n) * (W - 16) / 7;
  out.push(box(gx - 8.5, FY - 8.6, 17, 4.4, { r: 2.2, fill: P.lav }), Tx(gx - 8.5, FY - 7.75, 17, `T−${String(n).padStart(2, '0')}:00`, { f: COND, wt: 800, s: 2.5, c: P.navy, a: 'center', lh: 1, ls: .2 }),
    Tx(8, FY + 1.4, 50, 'BRIEFING · COUNTDOWN TO TAKE-OFF', { f: COND, wt: 700, s: 1.7, c: P.soft, ls: .35, lh: 1 }), Tx(W - 38, FY + 1.4, 30, 'TAKE-OFF 00:00', { f: COND, wt: 700, s: 1.7, c: P.yel, a: 'right', ls: .35, lh: 1 }));
  return out; };

// ---- page frames ----
const L = 8, CW = 103;
const briefHead = (title, kick) => [Tx(L, 6, 80, 'RAIDEN DX · BRIEFING', { f: COND, wt: 600, s: 1.8, c: P.soft, ls: .4 }),
  Tx(L, 10, CW, title.toUpperCase(), { f: ANTON, s: 7.2, c: P.ink, lh: 1, ls: .15 }), ...(kick ? [Tx(L, 19.2, CW, kick, { f: COND, wt: 600, s: 2.5, c: P.lav, ls: .2 })] : []),
  box(L, 23.4, 14, .9, { fill: P.red }), box(L + 14, 23.4, CW - 14, .3, { fill: P.rule })];
const brief = (n, id, title, kick, blocks) => ({ id, type: 'layout', title, blocks: [box(-4, -4, W + 8, W + 8, { fill: P.navy }), box(-4, -4, W + 8, 30, { grad: { to: 'b', stops: [[0, P.sky], [1, P.navy]] } }), ...briefHead(title, kick), ...blocks, ...briefFolio(n)] });
const chip = (x, y, t) => [box(x, y, 34, 5.4, { r: .8, fill: P.red }), Tx(x, y + 1.05, 34, t, { f: COND, wt: 800, s: 2.6, c: '#fff', a: 'center', lh: 1, ls: .35 })];
const card = (x, y, w, h) => box(x, y, w, h, { r: 1.4, fill: P.panel, stroke: 'rgba(169,152,216,.5)', lw: .25 });
const stage = (i, id, title, place, blocks) => ({ id, type: 'layout', title, blocks: [img('strip', -4, -4, W + 8, W + 8, { fit: 'fill', crop: [i * W * STRIP.px, 0, (W + 8) * STRIP.px, STRIP.h * STRIP.px] }),
  ...chip(L - 2, 5, `${clock(i * MIN / STRIP.panels)} · ${place.toUpperCase()}`), Tx(L - 2, 12.2, 70, title.toUpperCase(), { f: ANTON, s: 6.4, c: '#fff', lh: 1, ls: .15, halo: ['rgba(8,10,22,.85)', .9] }), ...blocks, ...stageFolio(i)] });
// item chips, drawn for the manual: a rounded square, a colour and a letter
const item = (x, y, col, ch, o = {}) => [box(x, y, 7, 7, { r: 1.4, fill: col, stroke: '#140c0a', lw: .35 }), box(x + .9, y + .9, 5.2, 2, { r: .8, fill: 'rgba(255,255,255,.35)' }),
  Tx(x, y + 1.55, 7, ch, { f: ANTON, s: 4, c: o.c || '#fff', a: 'center', lh: 1, ...(o.c ? {} : { halo: ['#140c0a', .5] }) })];
const callout = (x0, y0, x1, y1) => line([[x0, y0], [x1, y1]], P.yel, .3, { dash: [.8, .7] });

export function build() {
  const Pg = [{ id: 'cover', type: 'cover', title: 'Cover', palCover: true, blocks: [] }];
  // ---- the briefing ----
  Pg.push(brief(7, 'b1', 'Before you play', 'Health, and how this manual opens', [
    card(L, 27, CW, 18.4), Tx(L + 3, 29.2, CW - 6, '**This manual folds out.** This side is the briefing. Turn it over and open it to its full length: the other side is **one unbroken stage**, from the runway to the fortress, the way the Training course is one long stage. The clock along the foot counts down to take-off here, then runs from 00:00 to 15:00 across the stage.', { s: 2.3, h: 18 }),
    Tx(L, 50, CW, HEALTH, { s: 2.15, h: 50, c: P.ink })]));
  const T = [0, 1, 2, 3, 4, 5, 6].map(i => clock(i * MIN / STRIP.panels));
  const CONT = [['T−07', 'Before you play'], ['T−05', 'Story'], ['T−04', 'Getting started'], ['T−03', 'Controls and two players'], ['T−02', 'Courses'], ['T−01', 'Behind the scenes · Words'],
    [T[0], 'Take-off · The three courses'], [T[1], 'The fields · Shots'], [T[2], 'The coast · Missiles'], [T[3], 'At sea · Bombs and items'], [T[4], 'The far shore · Secrets'], [T[5], 'The city · Hints and tips'], [T[6], 'The fortress · Skill rating and Mission Advanced']];
  Pg.push(brief(6, 'b2', 'Contents', 'Briefing on this side; the stage on the other', CONT.flatMap(([t, n], i) => { const y = 27.4 + i * 5.3 + (i > 5 ? 4.8 : 0); return [
    Tx(L, y, 20, t, { f: COND, wt: 800, s: 2.6, c: i > 5 ? P.yel : P.lav, ls: .2 }), Tx(L + 22, y, 80, n, { s: 2.45, wt: 500 }), line([[L, y + 4.4], [L + CW, y + 4.4]], P.rule, .18)]; }).concat([Tx(L, 59.8, CW, 'THE STAGE · TURN THE MANUAL OVER AND OPEN IT OUT', { f: COND, wt: 700, s: 1.7, c: P.red, ls: .35 })])));
  Pg.push(brief(5, 'b3', 'Story', 'The Crystals return', [
    Tx(L, 27, 56, 'Three years ago the Earth drove back the invasion of the Crystals. Now what is left of the machines they controlled has gathered into a new army, and it means to take the planet once more.\n\nTo meet it, a new fighter has been built from the Crystals’ own technology: the **Raiden Mk-II**, a fighter-bomber made to fly and fight at great height.\n\nRaiden DX is a new version of Raiden II, rebalanced from top to bottom, with three courses to choose from.', { s: 2.4, h: 76 }),
    ...shot('ss1', 68, 28, 43, 'The Raiden Mk-II'), ...shot('ss2', 68, 66, 43, 'Take-off')]));
  Pg.push(brief(4, 'b4', 'Getting started', 'Choose a course', [
    Tx(L, 27, 58, 'Insert the disc, close the disc cover and switch the console on. Press START at the title screen, then choose a course: **Training**, **Novice** or **Expert**.\n\nWatch the **lightning bolt** at the top of the course select screen. It flashes yellow and red, and its colour at the moment you choose decides which kind of bomb you start with.\n\nWhen the game ends, your play is rated for skill. Settings and records can be saved to a memory card.', { s: 2.35, h: 52 }),
    ...shot('ss5', 70, 28, 41, 'Course select'),
    card(L, 84, CW, 16.6), Tx(L + 3, 85.6, 40, 'ON PLAYSTATION', { f: COND, wt: 800, s: 2.4, c: P.yel, ls: .35 }),
    Tx(L + 3, 89.6, CW - 6, 'A newly recorded soundtrack, and **BGM MODE** to choose it; the music of **Viper Phase 1** after one play with NEW RELEASE; harder **ARCADE 2–4** settings as you clear the courses; and **replays** and a **gallery** to unlock.', { s: 2.2, h: 17 })]));
  Pg.push(brief(3, 'b5', 'Controls', 'Shot, bomb, and a second fighter', [
    { t: 'table', x: L, y: 27, w: 60, cols: [.48, .52], rows: [['Button', 'In flight'], ['D-pad', 'Move'], ['Triangle', 'Fire'], ['Square', 'Rapid fire'], ['Cross or Circle', 'Bomb'], ['START', 'Pause']], s: 2.45, rh: 6.4, head: true, hf: P.red, hc: '#fff', fills: ['#1b2244', '#161c3a'], c: P.ink, line: P.rule, f: BODY },
    Tx(L + 64, 27.4, 39, 'Your shot and your missiles fire together. Missiles are only fitted once you pick one up.\n\nBombs are limited: you start with three and can carry up to seven.', { s: 2.3, h: 38 }),
    card(L, 72, CW, 25), jet(L + 12, 79, 1.7, P.red, '#160c08'), jet(L + 12, 90, 1.7, '#3b6fd8', '#0c1430'),
    Tx(L + 22, 74.2, CW - 25, '**Two players at once.** Player 1 flies the red fighter, player 2 the blue one.\n\nIn a one-player game they handle differently: the red fighter moves a little faster up and down, the blue one a little faster from side to side. With two players, both handle like the red one.', { s: 2.25, h: 30 }),
    Tx(L, 98.6, CW, 'Fighter drawings are diagrams, not the game’s own art.', { s: 1.6, c: P.soft })]));
  const courses = [['TRAINING', 'LEVEL 0', 'A single stage about three times the usual length. Reach the end and the game is over: the stage on the other side of this manual.'], ['NOVICE', '5 STAGES', 'Raiden II’s first five stages, made a little easier.'], ['EXPERT', '8 + 1 STAGES', 'Nine stages laid out much as in Raiden II, with very different scenery and enemies. Clear the last and it starts again, harder each time.']];
  Pg.push(brief(2, 'b6', 'Courses', 'Training, Novice, Expert', [...courses.flatMap(([t, k, d], i) => { const x = L + i * 35; return [card(x, 27, 33, 40), box(x, 27, 33, 1.2, { fill: [P.yel, P.lav, P.red][i] }),
      Tx(x + 2.4, 30.4, 29, t, { f: ANTON, s: 4.6, c: '#fff', lh: 1, ls: .2 }), Tx(x + 2.4, 36.8, 29, k, { f: COND, wt: 700, s: 2.2, c: [P.yel, P.lav, P.red][i], ls: .3 }), Tx(x + 2.4, 41.4, 28.2, d, { s: 2.15, h: 34 })]; }),
    Tx(L, 72, CW, '**The ninth stage.** In Expert, reach the end of stage 8 without losing a life or using a bomb and a ninth stage opens. In this PlayStation version, scoring **2,000,000 points on one credit** opens it instead.', { s: 2.3, h: 16 })]));
  Pg.push(brief(1, 'b7', 'Behind the scenes', 'History, and a few words', [
    Tx(L, 27, 52, 'Seibu Kaihatsu made Raiden DX for arcades in 1994 as a new version of Raiden II: the same game, rebalanced throughout, with new graphics in many places, three courses and a skill rating. Game Machine listed it as the fifth most successful table arcade unit in its 15 September 1994 issue.\n\nThe PlayStation version, published in Japan by Nihon System on 11 April 1997, adds the new soundtrack, the extras and harder settings. Hamster reissued it in 2000. It was never released in Europe; this edition imagines the PAL release it never had.', { s: 2.15, h: 78 }),
    card(63, 27, 48, 56), Tx(65.4, 29.2, 43, 'TRANSLATOR’S NOTES', { f: COND, wt: 800, s: 2.3, c: P.yel, ls: .35 }),
    Tx(65.4, 33.6, 43.4, '**雷電.** Raiden: thunder and lightning.\n\n**練習, 初級, 上級.** Training, Novice and Expert.\n\n**腕前判定.** Udemae hantei, the judgment of your skill when the game ends.\n\n**雷電マークII.** The Raiden Mk-II, a super high-altitude fighter-bomber.\n\n**雷電は進化し続ける!** Raiden keeps on evolving!', { s: 2.05, h: 48 })]));

  // ---- the stage ----
  Pg.push(stage(0, 's1', 'Take-off', 'The runway', [
    card(L - 2, 82, 107, 17.4), Tx(L + 1, 83.8, 101, 'This is the **Training** course, opened out: one stage about three times the usual length, from this runway to the fortress at the far end. Fly it in one go, without a continue. The clock along the foot is the mission clock, a guide of about fifteen minutes from take-off to the core. The other two courses, **Novice** and **Expert**, are set out in the briefing.', { s: 2.25, h: 17 }),
    callout(60, 71, 68, 82)]));
  Pg.push(stage(1, 's2', 'Shots', 'The fields', [
    card(L - 2, 22, 64, 31), Tx(L + 1, 24, 58, 'Shot items change colour as they drift. Take one the colour of your shot to power it up, up to **eight levels**; take another colour to switch.\n\n**Vulcan** (red) fans out up to seven ways. **Laser** (blue) hits harder. **Plasma** (purple) bends round to lock on to enemies while you keep firing.', { s: 2.3, h: 28 }),
    ...item(80, 30, '#e3241e', 'V'), Tx(73, 38.6, 21, 'VULCAN', { f: COND, wt: 800, s: 2.1, c: '#fff', a: 'center', halo: ['rgba(8,10,22,.85)', .6] }),
    ...item(92, 52, '#2f6bff', 'L'), Tx(85, 60.6, 21, 'LASER', { f: COND, wt: 800, s: 2.1, c: '#fff', a: 'center', halo: ['rgba(8,10,22,.85)', .6] }),
    ...item(78, 74, '#8c4fd8', 'P'), Tx(71, 82.6, 21, 'PLASMA', { f: COND, wt: 800, s: 2.1, c: '#fff', a: 'center', halo: ['rgba(8,10,22,.85)', .6] }),
    Tx(L - 2, 55.4, 60, 'Item drawings are diagrams, not the game’s own art.', { s: 1.6, c: '#fff', halo: ['rgba(8,10,22,.85)', .5] })]));
  Pg.push(stage(2, 's3', 'Missiles', 'The coast', [
    card(50, 22, 61, 34), Tx(53, 24, 55, 'Missiles power up to four levels in the same way, and fire together with your shot.\n\n**Nuclear** (yellow) is slow off the mark but strong. **Homing** (green) chases enemies down.\n\nA full-power shot or missile that picks up its own colour again scores **5,000**.', { s: 2.3, h: 31 }),
    ...item(18, 40, '#f4c81c', 'M', { c: '#140c0a' }), Tx(11, 48.6, 21, 'NUCLEAR', { f: COND, wt: 800, s: 2.1, c: '#fff', a: 'center', halo: ['rgba(8,10,22,.85)', .6] }),
    ...item(28, 66, '#2ea84a', 'H'), Tx(21, 74.6, 21, 'HOMING', { f: COND, wt: 800, s: 2.1, c: '#fff', a: 'center', halo: ['rgba(8,10,22,.85)', .6] })]));
  Pg.push(stage(3, 's4', 'Bombs and items', 'At sea', [
    card(L - 2, 22, 107, 25), Tx(L + 1, 24, 50, '**Bomb** (red). One big bomb ahead that bursts after a moment, hurting enemies and wiping out their shots. Strong, but too slow for a last-second escape.\n\n**Cluster Bomb** (yellow). Small bombs scattered all round you: a quick escape, but weaker.', { s: 2.15, h: 30 }),
    Tx(L + 55, 24, 49, '**Medal.** 500 points, less as it dulls; take it as it flashes for **3,000**. **Blue Medal:** 3,000, or **10,000** as it flashes.\n\n**Full Power** (P): shot and missiles at full strength. **1UP:** an extra life, in certain stages.', { s: 2.15, h: 30 }),
    ...item(14, 66, '#e3241e', 'B'), ...item(26, 66, '#f4c81c', 'B', { c: '#140c0a' }), ...item(38, 66, '#d9a521', '★', { c: '#140c0a' }), ...item(50, 66, '#3b8fe0', '★'), ...item(62, 66, '#f0f0f0', 'P', { c: '#140c0a' }),
    Tx(L - 2, 75, 80, 'BOMB · CLUSTER · MEDAL · BLUE MEDAL · FULL POWER', { f: COND, wt: 800, s: 2, c: '#fff', ls: .3, halo: ['rgba(8,10,22,.85)', .6] })]));
  Pg.push(stage(4, 's5', 'Secrets', 'The far shore', [
    card(L - 2, 22, 107, 45), Tx(L + 1, 24, 101, '**Sol.** Fly over a small bump in the ground and a tower rises out of it. The name comes from Xevious.\n\n**Radars.** Hover over certain spots for a while and a radar appears: red, silver or gold, each with a bigger blast.\n\n**Miclus.** A bonus worth 10,000 points, or 50,000 if you take it just as it starts to move again.\n\n**The fairy.** Hidden in certain stages. Take her for 10,000 points, and when you next lose a life she flies in and scatters items.\n\n**The results screen.** Line your fighter up with where it will be shown on the results screen for a bonus by distance.\n\n**Seven bombs** of one kind, and one more of the same kind, for 50,000.', { s: 2.15, h: 42 })]));
  Pg.push(stage(5, 's6', 'Hints and tips', 'The city', [
    card(L - 2, 22, 64, 49), Tx(L + 1, 24, 58, '• Choose your course at the right moment: the bolt’s colour sets your first bombs.\n\n• Stick with one shot colour to build it up. Every switch starts the new one again from the bottom.\n\n• Medals pay most when they flash. Let them dull and wait.\n\n• Bombs left over count towards the bonus at the end of each stage.\n\n• Vulcan covers the most of the screen; Plasma follows its target while you keep firing.', { s: 2.2, h: 46 })]));
  Pg.push(stage(6, 's7', 'The skill rating', 'The fortress', [
    card(L - 2, 22, 58, 72), Tx(L + 1, 24, 52, 'Reach the core and the game rates your skill. Clear the Training course meeting **all** of these, and a buzzer sounds during your rating:', { s: 2.2, h: 16 }),
    ...['No lives lost', 'No bombs used', 'At least 99 per cent of enemies destroyed', 'Every radar destroyed'].flatMap((t, k) => [box(L + 1, 38.6 + k * 6.6, 3.6, 3.6, { r: .5, stroke: P.yel, lw: .35 }), Tx(L + 6.8, 38.4 + k * 6.6, 46, t, { s: 2.2, wt: 600 })]),
    Tx(L + 1, 66, 52, 'Then the game does not end. You take off again into a Novice course as hard as Expert’s second round, and if you clear that the same way, on into Expert itself.', { s: 2.15, h: 24 }),
    box(68, 78, 44, 12, { r: 1, fill: 'rgba(227,36,30,.92)', stroke: '#fff', lw: .45, rot: -6 }), Tx(68, 80.4, 44, 'MISSION ADVANCED', { f: ANTON, s: 4.8, c: '#fff', a: 'center', lh: 1, ls: .3, rot: -6 })]));

  // ---- the back cover ----
  Pg.push({ id: 'back', type: 'layout', title: 'Back cover', blocks: [box(-4, -4, W + 8, W + 8, { fill: P.navy }), box(-4, -4, W + 8, 60, { grad: { to: 'b', stops: [[0, P.sky], [1, P.navy]] } }),
    img('seibu', L + 26, 14, 51, 8, { fit: 'contain' }),
    Tx(L, 38, CW, 'RAIDEN DX', { f: ANTON, s: 13, c: '#fff', a: 'center', lh: 1, ls: .4 }), box(L + 20, 55.5, CW - 40, 1.2, { fill: P.red }),
    Tx(L, 60, CW, 'Raiden keeps on evolving!', { f: COND, wt: 700, s: 3.8, c: P.yel, a: 'center' }),
    Tx(L, 68, CW, 'One stage, fifteen minutes. Open it out.', { f: COND, wt: 700, s: 2.5, c: P.lav, a: 'center', ls: .4 }),
    img('strip', L, 74.4, CW, CW * STRIP.h / (STRIP.panels * W + 2 * STRIP.bleed), { fit: 'fill', frame: [P.lav, .3] }), Tx(L, 74.4 + CW * STRIP.h / (STRIP.panels * W + 2 * STRIP.bleed) + 1, CW, '00:00 RUNWAY · FIELDS · COAST · SEA · FAR SHORE · CITY · FORTRESS 15:00', { f: COND, wt: 700, s: 1.6, c: P.soft, a: 'center', ls: .3 }),
    Tx(L, 94, CW, 'SLPS 00728', { f: COND, wt: 700, s: 2.2, c: P.lav, ls: .3 }),
    Tx(L, 98, CW, 'Raiden DX © 1997 Seibu Kaihatsu. Published in Japan by Nihon System. Fan-made reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Raiden DX was released only in Japan: this is an imagined PAL edition.', { s: 1.6, c: P.soft, lh: 1.4 })] });

  const S = JSON.parse(fs.readFileSync(OUT, 'utf8')), A = 'art/';
  S.manual = { title: 'Raiden DX', serial: 'SLPS 00728', theme: 'localised', pw: '119', ph: '119', trim: true, accent: P.red, accent2: P.navy, notes: 'One long stage: a concertina, 16 panels. Cover and the stage (S1–S7) on one side; the briefing (B1–B7) and the back cover on the other.', pages: Pg };
  S.images.manual = { cover: A + 'original/front.png', logo: '../../assets/logos/ps1-pal/console-logo.svg', mark: '../../assets/logos/ps1-pal/console-wordmark-white.svg',
    pages: { strip: A + 'original/strip.png', seibu: A + 'original/seibu.png', ...Object.fromEntries([1, 2, 5].map(i => [`ss${i}`, `${A}psxdc/ss${i}.jpg`])) } };
  fs.writeFileSync(OUT, JSON.stringify(S, null, 2) + '\n');
  console.log(`${Pg.length} pages → ${OUT}`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) build();
