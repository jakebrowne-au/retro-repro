// Shadow theme for manuals (booklet setting theme: "shadow"), drawn from Genei Tougi's own look: the deep blue mottled
// sky of the Japanese inlay, the title lettering (white, outlined in blue over a purple shadow, with SHADOW STRUGGLE in
// green under it), the game's blue menu windows with their white borders, and its fight screen: yellow life bars
// either side of the round timer, and the Shadow Skill gauge that fills as blows are traded and flashes when full.
// Pages are pale and cool under a sky title band; the Shadow Skill gauge runs down the outer edge and fills as the book
// goes on, flashing on the last page, and the folio is the round timer with a life bar that runs down. Opt-in: books
// without a theme draw exactly as the prototype did, so the visual tests are untouched.
// Everything is drawn from generic shapes: no logos and no game characters. The sky comes from the game's own inlay
// (manual.pages["theme:sky"], prepared by npm run prep:genei-tougi); without it the band is plain deep blue.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   sub: "…"                                          the green line under the page title
//   scene: "gauge" with gaugeNote, gaugeSteps ("Trade blows|It flashes|Shadow Skill")
//                                                     the Shadow Skill gauge filling, flashing and set off, at the foot
//   scene: "hud" with hudNames ("Chiaki|Bobby"), hudNotes ("Life|Time|Shadow Skill gauge")
//                                                     the fight screen's furniture, labelled
//   icons: one kind per entry, split by |: punch, kick, skill, shadow, guard, gauge, cr, num:<n>, or img:<key>
//   footPrints (mm) on entries pages, p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps
import { B, PIMG, BL, SMF, P, MG, LS, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC } from '../images.js';
import { RENDER, flow, paged } from './pages.js';

export const FIGHT = '"Racing Sans One","Libre Franklin",sans-serif';
export const SHADOW = { sky: '#1b2a7a', deep: '#0b1240', blue: '#2c3fd0', win: '#2a3c9e', purple: '#5a1c8c', green: '#7fd04a', yellow: '#ffe23a', red: '#e0302a', cyan: '#8fdcff', paper: '#eef0f6', ink: '#16194a' };
const BAND = 13, TOP = 20.5, FOOT = 7.4, BASE = H => H - FOOT - 2.4;

// ---------- grounds ----------
/** The inlay's sky over a rect (a different part of it per seed), darkened by shade. */
export function sky(c, x, y, w, h, seed = 0, shade = .15, key = 'theme:sky') {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = SHADOW.sky; c.fillRect(x, y, w, h);
  const im = PIMG && PIMG[key];
  if (im) { const s = Math.max(w / im.width, h / im.height) * (key === 'theme:sky' ? 1.5 : 1), dw = im.width * s, dh = im.height * s, f = ((seed * .37) % 1 + 1) % 1, g = ((seed * .61) % 1 + 1) % 1;
    c.drawImage(im, x - (dw - w) * f, y - (dh - h) * g, dw, dh); }
  if (shade) { c.fillStyle = `rgba(6,10,40,${shade})`; c.fillRect(x, y, w, h); }
  c.restore();
}
/** The disc's flecks: a scatter of tiny pale dots, seeded so every render matches. */
function flecks(c, x, y, w, h, seed, col, alpha, n) {
  let s = 1 + seed * 977; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  c.save(); c.fillStyle = col; for (let i = 0; i < n; i++) { c.globalAlpha = alpha * (.3 + r() * .7); c.beginPath(); c.arc(x + r() * w, y + r() * h, .08 + r() * .22, 0, P * 2); c.fill(); } c.restore();
}
function paper(c, W, H, idx) {
  const x = -BL.l, y = -BL.t, w = W + BL.l + BL.r, h = H + BL.t + BL.b; c.save(); c.fillStyle = SHADOW.paper; c.fillRect(x, y, w, h);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(60,80,170,.08)'); g.addColorStop(.6, 'rgba(60,80,170,0)'); g.addColorStop(1, 'rgba(60,80,170,.10)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  flecks(c, x, y, w, h, idx + 3, '#3a56d8', .22, 70); c.restore();
}
/** Title lettering as the front sets it: a white face outlined in blue, a dark rim and a purple shadow down and right. */
export function fightText(c, t, x, y, size, { align = 'left', maxW, face = '#fff', line = SHADOW.blue, shadow = SHADOW.purple, font = FIGHT } = {}) {
  c.save(); c.font = `400 ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  let sx = 1; if (maxW) { const w = c.measureText(t).width; if (w > maxW) sx = maxW / w; }
  c.translate(x, y); c.scale(sx, 1); const o = size * .07;
  c.strokeStyle = shadow; c.lineWidth = size * .26; c.strokeText(t, o, o); c.fillStyle = shadow; c.fillText(t, o, o);
  c.strokeStyle = SHADOW.deep; c.lineWidth = size * .24; c.strokeText(t, 0, 0);
  c.strokeStyle = line; c.lineWidth = size * .15; c.strokeText(t, 0, 0); c.fillStyle = face; c.fillText(t, 0, 0); c.restore();
}
/** The green subtitle, as SHADOW STRUGGLE sits under the title: green capitals with a dark rim. */
export function greenText(c, t, x, y, size, { align = 'left', maxW } = {}) {
  c.save(); c.font = `400 ${size}px ${FIGHT}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; LS(c, `${size * .06}px`);
  c.strokeStyle = SHADOW.deep; c.lineWidth = size * .22; c.strokeText(String(t).toUpperCase(), x, y, maxW); c.fillStyle = SHADOW.green; c.fillText(String(t).toUpperCase(), x, y, maxW); LS(c, '0px'); c.restore();
}

// ---------- the game's furniture ----------
/** A menu window: a blue ground with a white border inside a dark rim, as the game draws its shop and menus. */
export function menuWindow(c, x, y, w, h, alpha = 1) {
  c.save(); c.globalAlpha = alpha; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3348b8'); g.addColorStop(1, '#16216a'); c.fillStyle = g; c.fillRect(x, y, w, h); c.globalAlpha = 1;
  c.strokeStyle = SHADOW.deep; c.lineWidth = .5; c.strokeRect(x, y, w, h); c.strokeStyle = '#fff'; c.lineWidth = .3; c.strokeRect(x + .55, y + .55, w - 1.1, h - 1.1); c.restore();
}
/** A picture in a menu window's frame. */
export function winFrame(c, im, x, y, w, h) {
  menuWindow(c, x - 1.3, y - 1.3, w + 2.6, h + 2.6); c.fillStyle = SHADOW.deep; c.fillRect(x, y, w, h); if (im) cover(c, im, x, y, w, h);
  c.strokeStyle = SHADOW.deep; c.lineWidth = .2; c.strokeRect(x, y, w, h);
}
/** A life bar: yellow over red, framed in white and blue; f is how much is left, emptying towards `from`. */
export function lifeBar(c, x, y, w, h, f, from = 'left') {
  c.save(); c.fillStyle = SHADOW.deep; c.fillRect(x - .35, y - .35, w + .7, h + .7); c.fillStyle = '#7a1218'; c.fillRect(x, y, w, h);
  const fw = w * Math.max(0, Math.min(1, f)), fx = from === 'left' ? x + w - fw : x; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff7a0'); g.addColorStop(.45, SHADOW.yellow); g.addColorStop(1, '#e0a400');
  c.fillStyle = g; c.fillRect(fx, y, fw, h); c.strokeStyle = '#fff'; c.lineWidth = .15; c.strokeRect(x, y, w, h); c.restore();
}
/** The round timer: two digits in blue with a white rim on a dark box. */
export function timer(c, t, cx, cy, s) {
  c.save(); c.fillStyle = 'rgba(11,18,64,.85)'; c.fillRect(cx - s * .8, cy - s * .55, s * 1.6, s * 1.1); c.strokeStyle = SHADOW.cyan; c.lineWidth = .15; c.strokeRect(cx - s * .8, cy - s * .55, s * 1.6, s * 1.1);
  c.font = `400 ${s}px ${FIGHT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = s * .16; c.strokeText(t, cx, cy + s * .05); c.fillStyle = '#4a6cff'; c.fillText(t, cx, cy + s * .05); c.restore();
}
/** The Shadow Skill gauge as cells, filled to f; full, it flashes white with a halo. Horizontal unless vertical. */
export function gauge(c, x, y, w, h, f, { cells = 10, vertical = false } = {}) {
  const full = f >= .999, n = Math.round(cells * Math.max(0, Math.min(1, f))), gap = .35; c.save();
  c.fillStyle = SHADOW.deep; c.fillRect(x - .4, y - .4, w + .8, h + .8);
  for (let i = 0; i < cells; i++) { const L = vertical ? (h - gap * (cells - 1)) / cells : (w - gap * (cells - 1)) / cells;
    const cx = vertical ? x : x + i * (L + gap), cy = vertical ? y + h - (i + 1) * L - i * gap : y, cw = vertical ? w : L, ch = vertical ? L : h;
    if (i < n) { c.fillStyle = full ? '#fff' : i / cells < .5 ? '#3a8cff' : SHADOW.cyan; if (full) { c.shadowColor = SHADOW.cyan; c.shadowBlur = 1.2; } c.fillRect(cx, cy, cw, ch); c.shadowBlur = 0; }
    else { c.fillStyle = '#1e2a6e'; c.fillRect(cx, cy, cw, ch); } }
  c.strokeStyle = full ? '#fff' : SHADOW.cyan; c.lineWidth = .15; c.strokeRect(x - .4, y - .4, w + .8, h + .8); c.restore();
}

// ---------- page furniture ----------
function band(c, pg, W, M, idx) {
  const x = -BL.l, w = W + BL.l + BL.r; sky(c, x, -BL.t, w, BAND + BL.t, idx, .1);
  c.fillStyle = '#fff'; c.fillRect(x, BAND, w, .3); c.fillStyle = SHADOW.blue; c.fillRect(x, BAND + .3, w, .45);
  const t = pg.title || ''; if (!t) return; const al = M.right ? 'right' : 'left', tx = M.right ? M.x1 : M.x;
  fightText(c, t, tx, pg.sub ? BAND - 4.4 : BAND - 3.4, 5.6, { align: al, maxW: M.w - 2 });
  if (pg.sub) greenText(c, pg.sub, tx + (M.right ? -.4 : .4), BAND - 1.2, 2.3, { align: al, maxW: M.w - 4 });
}
/** The Shadow Skill gauge down the outer edge, filled to this page's place in the book. */
function edgeGauge(c, W, H, idx) {
  const right = idx % 2 === 0, gw = 1.5, x = right ? W - 3.4 - gw : 3.4, y0 = BAND + 5, y1 = H - FOOT - 5, N = paged().length, f = N > 1 ? idx / (N - 1) : 0;
  gauge(c, x, y0, gw, y1 - y0, Math.max(.1, f), { cells: 12, vertical: true });
}
function foot(c, W, H, idx) {
  const x = -BL.l, w = W + BL.l + BL.r, y = H - FOOT; sky(c, x, y, w, FOOT + BL.b, idx + 5, .35);
  c.fillStyle = SHADOW.blue; c.fillRect(x, y - .75, w, .45); c.fillStyle = '#fff'; c.fillRect(x, y - .3, w, .3);
}
/** The folio as the fight screen's top line: the round timer showing the page number, a life bar that runs down. */
export function shadowFolio(c, idx, W, H) {
  const right = idx % 2 === 0, N = paged().length, f = N > 1 ? idx / (N - 1) : 0, s = 3, cy = H - 4.9, bw = 18, bh = 1.5;
  const tx = right ? W - 9 - s * .8 : 9 + s * .8; timer(c, String(idx + 1).padStart(2, '0'), tx, cy, s);
  const bx = right ? tx - s * .8 - 1.6 - bw : tx + s * .8 + 1.6; lifeBar(c, bx, cy - bh / 2, bw, bh, 1 - f * .85, right ? 'left' : 'right');
}
const furnish = (c, pg, W, H, M, idx) => { band(c, pg, W, M, idx); foot(c, W, H, idx); edgeGauge(c, W, H, idx); };

// ---------- glyphs ----------
function fist(c, cx, cy, s, col) { c.save(); c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(cx - s * .3, cy - s * .26, s * .6, s * .5, s * .12) : c.rect(cx - s * .3, cy - s * .26, s * .6, s * .5); c.fill();
  c.strokeStyle = SHADOW.deep; c.lineWidth = s * .04; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(cx - s * .3 + i * s * .15, cy - s * .26); c.lineTo(cx - s * .3 + i * s * .15, cy - s * .08); c.stroke(); } c.restore(); }
function star(c, cx, cy, s, col, n = 8, r0 = .22) { c.save(); c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = P / n * i - P / 2, r = i % 2 ? s * r0 : s * .5; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); }
function word(c, t, cx, cy, s, col) { c.save(); c.font = `400 ${s}px ${FIGHT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = SHADOW.deep; c.lineWidth = s * .18; c.strokeText(t, cx, cy + s * .04); c.fillStyle = col; c.fillText(t, cx, cy + s * .04); c.restore(); }
function glyph(c, kind, cx, cy, s) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (kind === 'punch') { star(c, cx + s * .18, cy - s * .04, s * .5, SHADOW.yellow, 7, .25); fist(c, cx - s * .08, cy, s * .62, '#fff'); }
  else if (kind === 'kick') { c.strokeStyle = '#fff'; c.lineWidth = s * .12; c.beginPath(); c.moveTo(cx - s * .32, cy + s * .3); c.lineTo(cx - s * .05, cy); c.lineTo(cx + s * .3, cy - s * .2); c.stroke(); star(c, cx + s * .3, cy - s * .2, s * .38, SHADOW.yellow, 7, .25); }
  else if (kind === 'skill') { star(c, cx, cy, s * .78, SHADOW.cyan, 4, .2); star(c, cx, cy, s * .4, '#fff', 4, .25); }
  else if (kind === 'shadow') { c.globalAlpha = .55; star(c, cx - s * .1, cy + s * .06, s * .8, SHADOW.purple, 10, .3); c.globalAlpha = 1; star(c, cx + s * .06, cy - s * .04, s * .74, '#fff', 10, .32); }
  else if (kind === 'guard') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx, cy - s * .34); c.lineTo(cx + s * .28, cy - s * .2); c.lineTo(cx + s * .24, cy + s * .12); c.lineTo(cx, cy + s * .34); c.lineTo(cx - s * .24, cy + s * .12); c.lineTo(cx - s * .28, cy - s * .2); c.closePath(); c.fill(); c.fillStyle = SHADOW.blue; c.beginPath(); c.moveTo(cx, cy - s * .2); c.lineTo(cx + s * .15, cy - s * .12); c.lineTo(cx + s * .12, cy + s * .06); c.lineTo(cx, cy + s * .18); c.closePath(); c.fill(); }
  else if (kind === 'gauge') gauge(c, cx - s * .36, cy - s * .08, s * .72, s * .16, .7, { cells: 5 });
  else if (kind === 'cr') word(c, 'CR', cx, cy, s * .46, SHADOW.yellow);
  c.restore();
}
function iconTile(kind, T, im) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  if (im) { c.fillStyle = SHADOW.deep; c.fillRect(0, 0, T, T); cover(c, im, .5, .5, T - 1, T - 1); c.strokeStyle = '#fff'; c.lineWidth = .3; c.strokeRect(.35, .35, T - .7, T - .7); return cv; }
  menuWindow(c, 0, 0, T, T);
  if (kind.startsWith('num:')) word(c, kind.slice(4), T / 2, T / 2, T * .5, '#fff'); else glyph(c, kind, T / 2, T / 2, T * .82);
  return cv;
}
function withIcons(pg, T, fn) {
  const kinds = String(pg.icons || '').split('|').map(t => t.trim()), saved = {};
  kinds.forEach((k2, i) => { if (!k2) return; const key = pg.id + ':' + i; saved[key] = PIMG[key];
    if (k2.startsWith('img:')) { const im = PIMG[k2.slice(4)]; if (im) PIMG[key] = iconTile('', T, im); } else PIMG[key] = iconTile(k2, T, null); });
  try { return fn(); } finally { for (const [key, v] of Object.entries(saved)) { if (v === undefined) delete PIMG[key]; else PIMG[key] = v; } }
}

// ---------- pictures ----------
function prints(c, pg, M, y, maxY) {
  const ims = ['p1', 'p2', 'p3'].map(q => PIMG[pg.id + ':' + q]).filter(Boolean); if (!ims.length) return y;
  const caps = String(pg.printCaps || '').split('|').map(t => t.trim()), n = ims.length, gap = 5, capH = caps.some(Boolean) ? 4.4 : 0;
  const room = maxY - y - 2, asp = +pg.printAspect || .75; let fw = Math.min((M.w - gap * (n - 1) - 3) / n, n === 1 ? M.w * .62 : 99), fh = fw * asp;
  if (fh + capH + 3 > room) { fh = room - capH - 3; fw = fh / asp; } if (fh < 13) return y;
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2.6 + (room - fh - capH - 3) * .3;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap); winFrame(c, im, x, top, fw, fh);
    if (caps[i]) { c.fillStyle = SHADOW.ink; c.font = `600 1.95px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i], fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 4.2 + j * 2.3)); } });
  return top + fh + capH + 2;
}

// ---------- scenes ----------
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
function label(c, t, x, y, al = 'left', col = '#fff') { c.save(); c.font = `600 1.9px ${SMF}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); c.restore(); }
/** The Shadow Skill gauge: filling as blows are traded, flashing when full, then set off. */
export function gaugeScene(c, pg, M, base) {
  const h = +pg.gaugeH || 26, y = base - h, steps = list(pg.gaugeSteps || 'Trade blows|It flashes|Shadow Skill'); menuWindow(c, M.x, y, M.w, h, .96);
  if (pg.gaugeNote) greenText(c, pg.gaugeNote, M.x + 3, y + 4.2, 2.2);
  const cw = (M.w - 6) / 3, cy = y + h * .5, gw = Math.min(cw - 6, 18);
  [[.45, false], [1, false], [1, true]].forEach(([f, burst], i) => { const cx = M.x + 3 + cw * (i + .5);
    if (burst) { star(c, cx, cy, 13, 'rgba(143,220,255,.35)', 12, .45); star(c, cx, cy, 8.5, '#fff', 12, .4); word(c, 'SHADOW', cx, cy - .4, 2.2, SHADOW.purple); word(c, 'SKILL', cx, cy + 2, 2.2, SHADOW.purple); }
    else { gauge(c, cx - gw / 2, cy - 1, gw, 2, f, { cells: 8 }); if (i === 0) { star(c, cx - gw / 2 + 2, cy - 4.6, 3.4, SHADOW.yellow, 7, .25); star(c, cx + gw / 2 - 3, cy + 4.6, 2.6, SHADOW.yellow, 7, .25); } else { c.save(); c.strokeStyle = '#fff'; c.lineWidth = .2; for (let a = 0; a < 8; a++) { const t = P / 4 * a; c.beginPath(); c.moveTo(cx + Math.cos(t) * (gw / 2 + 1), cy + Math.sin(t) * 2.4); c.lineTo(cx + Math.cos(t) * (gw / 2 + 2.6), cy + Math.sin(t) * 4); c.stroke(); } c.restore(); } }
    if (steps[i]) label(c, `${i + 1}  ${steps[i]}`, cx, y + h - 2.8, 'center');
    if (i < 2) { const ax = M.x + 3 + cw * (i + 1); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(ax - .8, cy - 1.2); c.lineTo(ax + .8, cy); c.lineTo(ax - .8, cy + 1.2); c.closePath(); c.fill(); } });
}
/** The fight screen's furniture, labelled: two life bars and names either side of the timer, the gauges below. */
function hudScene(c, pg, M, base) {
  const h = 28, y = base - h, names = list(pg.hudNames || 'Player 1|Player 2'), notes = list(pg.hudNotes || 'Life|Time|Shadow Skill gauge');
  sky(c, M.x, y, M.w, h, 4, .2); c.strokeStyle = '#fff'; c.lineWidth = .3; c.strokeRect(M.x + .15, y + .15, M.w - .3, h - .3);
  const cx = M.x + M.w / 2, by = y + 6, bw = (M.w - 20) / 2;
  lifeBar(c, M.x + 4, by, bw, 2, .8, 'left'); lifeBar(c, cx + 6, by, bw, 2, .55, 'right'); timer(c, '99', cx, by + 1, 3.6);
  [[names[0], M.x + 4, 'left'], [names[1], M.x1 - 4, 'right']].forEach(([t, x, al]) => { if (t) { c.save(); c.font = `400 2.4px ${FIGHT}`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = SHADOW.deep; c.lineWidth = .5; c.strokeText(t.toUpperCase(), x, by + 5); const g = c.createLinearGradient(0, by + 3, 0, by + 5); g.addColorStop(0, SHADOW.yellow); g.addColorStop(1, SHADOW.red); c.fillStyle = g; c.fillText(t.toUpperCase(), x, by + 5); c.restore(); } });
  const gy = y + h - 9; gauge(c, M.x + 4, gy, 22, 1.8, .5, { cells: 8 }); gauge(c, M.x1 - 26, gy, 22, 1.8, 1, { cells: 8 });
  // callouts: life (over the left bar), time (under the timer), the gauge (beside the gauges)
  if (notes[0]) label(c, notes[0], M.x + 4, by - 1.2, 'left', SHADOW.yellow);
  if (notes[1]) label(c, notes[1], cx, by + 5.6, 'center', SHADOW.cyan);
  if (notes[2]) label(c, notes[2], cx, gy + 1.6, 'center', SHADOW.cyan);
}
const SCENES = { gauge: gaugeScene, hud: hudScene }, SCENE_H = { gauge: 26, hud: 28 };

// ---------- pages ----------
const coverHead = (c, W) => { c.save(); c.beginPath(); c.rect(-BL.l, -BL.t, W + BL.l + BL.r, 14 + BL.t); c.clip(); };
const over = key => (c, pg, W, H, k, prev, idx) => {
  const M = MG(idx, W); paper(c, W, H, idx);
  const fp = key === 'entries' && +pg.footPrints ? +pg.footPrints : 0;
  if (fp) prints(c, pg, M, BASE(H) - fp - 4, BASE(H));
  let r;
  if (key === 'entries') r = withIcons(pg, 11, () => RENDER.entries(c, pg, W, H - FOOT + 9 - fp, k, prev, idx));
  else r = RENDER[key](c, pg, W, H - FOOT + 9.5, k, prev, idx);
  // cover the house header, then draw ours
  coverHead(c, W); paper(c, W, H, idx); c.restore();
  furnish(c, pg, W, H, M, idx); return r;
};
function pText(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H, idx); const sc = SCENE_H[pg.scene] || 0, maxY = H - FOOT - 3;
  const r = flow(c, pg.body, M.x, TOP, M.w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') });
  const lim = BASE(H) - (sc ? sc + 1.5 : 0);
  if (!r.over) prints(c, pg, M, r.y, lim);
  if (sc && BASE(H) - r.y - 1.5 >= sc * .95) SCENES[pg.scene](c, pg, M, BASE(H));
  furnish(c, pg, W, H, M, idx); return r.over;
}
/** Back page: the inlay's sky with the fighters' silhouettes full bleed, the title, a closing line, the small print. */
function pBack(c, pg, W, H) {
  sky(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, 0, .05, PIMG['theme:lineup'] ? 'theme:lineup' : 'theme:sky');
  const art = PIMG['back:art']; if (art) { const w = W * .66, h = w * art.height / art.width; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 2; c.drawImage(art, (W - w) / 2, H * .45 - h / 2, w, h); c.restore(); }
  if (pg.line) { c.save(); c.font = `400 2.6px ${FIGHT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.shadowColor = SHADOW.deep; c.shadowBlur = .8; wrap(c, String(pg.line), W - 30).forEach((l, i) => c.fillText(l, W / 2, H * .45 + (art ? W * .66 * art.height / art.width / 2 + 5 : 0) + i * 3.8)); c.restore(); }
  const lb = 13, lx = W - 8 - lb, ly = H - 7 - lb; c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `600 2.2px ${SMF}`; c.fillText(B.serial || '', 8, H - 7);
  c.font = `400 1.85px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.4; ls.forEach((l, i) => c.fillText(l, 8, H - 7 - 3.6 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H, idx); c.strokeStyle = 'rgba(44,63,208,.25)'; c.lineWidth = .18;
  for (let y = 27; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M, idx);
}
export const SHADOWTHEME = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
