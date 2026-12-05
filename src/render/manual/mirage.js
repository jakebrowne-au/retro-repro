// Mirage theme for manuals (booklet setting theme: "mirage"), drawn from Silhouette Mirage's own look: the Japanese
// cover's ground split down the middle into two repeating patterns of little folk, blue for the Silhouettes and pink for
// the Mirages, the flared serif title in red and gold over a purple rim, the chrome swoosh behind it, and the game's
// screen furniture: the health and spirit gauges at the top left, each ending in a diamond.
// A spread is the cover's split: left pages are pale blue under a band of the blue pattern, right pages pale pink under
// the pink, with a stripe of the page's colour down the outer edge. Pictures sit in chrome frames, and the folio is the
// two gauges with the page number in the diamond. Opt-in: books without a theme draw exactly as the prototype did, so
// the visual tests are untouched.
// Everything is drawn from generic shapes: no logos and no game characters. The patterns come from the game's own
// cover (manual.pages["theme:blue"], ["theme:pink"], prepared by npm run prep:silhouette-mirage); without them the
// bands are plain blue and pink.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   sub: "…"                                          the line under the page title
//   scene: "attribute" with attrNote, attrSteps ("Facing right: Silhouette|Facing left: Mirage|Opposites hurt")
//                                                     the two attributes and which hurts which, drawn at the foot
//   scene: "gauges" with gaugeNotes ("Health|Spirit"), gaugeNote
//                                                     the two gauges, labelled
//   icons: one kind per entry, split by |: silhouette, mirage, half (both), neutral, shot, reflect, grab, coin, jump, num:<n>, or
//          img:<key>
//   footPrints (mm) on entries pages, p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps
import { B, PIMG, BL, SMF, P, MG, LS, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC } from '../images.js';
import { RENDER, flow, paged } from './pages.js';

export const SERIF = 'Cinzel,"Libre Franklin",serif';
export const MIR = { blue: '#3b40a8', blueDeep: '#1b1d63', pink: '#d4579a', pinkDeep: '#6e1a4c', gold: '#ffd23a', red: '#e5301e', purple: '#35155f', green: '#58cf68', ink: '#24163f', paperB: '#edeefb', paperP: '#fbedf4', silh: '#8a5cff', mira: '#ff6fb3' };
const BAND = 13, TOP = 20.5, FOOT = 7.4, BASE = H => H - FOOT - 2.4;
const isRight = idx => idx % 2 === 0;

// ---------- grounds ----------
/** One of the cover's two patterns over a rect, tiled at `scale` mm per tile width, darkened by shade. */
export function pattern(c, x, y, w, h, which = 'blue', shade = .15, scale = 14) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = which === 'blue' ? MIR.blue : MIR.pink; c.fillRect(x, y, w, h);
  const im = PIMG && PIMG['theme:' + which];
  if (im) { const s = scale / im.width; c.translate(x, y); c.scale(s, s); c.fillStyle = c.createPattern(im, 'repeat'); c.fillRect(0, 0, w / s, h / s); }
  c.restore();
  if (shade) { c.save(); c.fillStyle = `rgba(20,8,40,${shade})`; c.fillRect(x, y, w, h); c.restore(); }
}
/** The two patterns split down the middle of a rect, blue on the left. */
export function split(c, x, y, w, h, shade = .15, scale = 14) { pattern(c, x, y, w / 2, h, 'blue', shade, scale); pattern(c, x + w / 2, y, w / 2, h, 'pink', shade, scale); }
function paper(c, W, H, idx) {
  const x = -BL.l, y = -BL.t, w = W + BL.l + BL.r, h = H + BL.t + BL.b, right = isRight(idx); c.save(); c.fillStyle = right ? MIR.paperP : MIR.paperB; c.fillRect(x, y, w, h);
  // a faint swoosh, after the chrome one behind the cover's title
  c.globalAlpha = .07; c.strokeStyle = right ? MIR.pinkDeep : MIR.blueDeep; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.ellipse(right ? W * .78 : W * .22, H * .62, W * .55, H * .2, right ? -.35 : .35, P * 1.05, P * 1.85); c.stroke(); c.restore();
}
/** Chrome: a light-dark-light gradient, as the swoosh and the title's rim are lit. */
export function chrome(c, x0, y0, x1, y1) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#f4f4fa'); g.addColorStop(.35, '#9da0b8'); g.addColorStop(.5, '#4a4c66'); g.addColorStop(.65, '#b9bcd2'); g.addColorStop(1, '#ffffff'); return g; }
/** Title lettering as the cover sets it: gold at the top to red at the foot, a purple rim and a dark shadow. */
export function titleText(c, t, x, y, size, { align = 'left', maxW, weight = 900 } = {}) {
  c.save(); c.font = `${weight} ${size}px ${SERIF}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  let sx = 1; if (maxW) { const w = c.measureText(t).width; if (w > maxW) sx = maxW / w; } c.translate(x, y); c.scale(sx, 1);
  c.fillStyle = 'rgba(20,6,40,.6)'; c.fillText(t, size * .06, size * .08);
  c.strokeStyle = MIR.purple; c.lineWidth = size * .16; c.strokeText(t, 0, 0);
  const g = c.createLinearGradient(0, -size * .72, 0, 0); g.addColorStop(0, '#fff1a0'); g.addColorStop(.3, MIR.gold); g.addColorStop(.7, '#f06a1e'); g.addColorStop(1, MIR.red);
  c.fillStyle = g; c.fillText(t, 0, 0); c.restore();
}

// ---------- the game's furniture ----------
/** A gauge as the game draws it: a slanted bar, filled to f, ending in a diamond. */
export function gaugeBar(c, x, y, w, h, f, col, { flip = false } = {}) {
  c.save(); if (flip) { c.translate(x + w / 2, 0); c.scale(-1, 1); c.translate(-(x + w / 2), 0); }
  const sl = h * .6, path = (ww) => { c.beginPath(); c.moveTo(x + sl, y); c.lineTo(x + ww, y); c.lineTo(x + ww - sl, y + h); c.lineTo(x, y + h); c.closePath(); };
  path(w); c.fillStyle = 'rgba(20,10,40,.75)'; c.fill(); c.save(); path(w); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff'); g.addColorStop(.35, col); g.addColorStop(1, col);
  c.fillStyle = g; c.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h); c.restore(); path(w); c.strokeStyle = '#fff'; c.lineWidth = .15; c.stroke(); c.restore();
}
/** The diamond at the gauges' end, with a number or letter in it. */
export function diamond(c, cx, cy, s, t = '', fill = MIR.gold) {
  c.save(); c.beginPath(); c.moveTo(cx, cy - s / 2); c.lineTo(cx + s / 2, cy); c.lineTo(cx, cy + s / 2); c.lineTo(cx - s / 2, cy); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = MIR.purple; c.lineWidth = .25; c.stroke();
  if (t) { c.font = `700 ${s * .36}px ${SMF}`; c.fillStyle = MIR.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, cx, cy + s * .03); } c.restore();
}
/** A picture in a chrome frame. */
export function chromeFrame(c, im, x, y, w, h) {
  const e = 1; c.fillStyle = chrome(c, x - e, y - e, x + w + e, y + h + e); c.fillRect(x - e, y - e, w + 2 * e, h + 2 * e);
  c.fillStyle = MIR.purple; c.fillRect(x - .2, y - .2, w + .4, h + .4); if (im) cover(c, im, x, y, w, h);
}

// ---------- page furniture ----------
function band(c, pg, W, M, idx) {
  const x = -BL.l, w = W + BL.l + BL.r, right = isRight(idx); pattern(c, x, -BL.t, w, BAND + BL.t, right ? 'pink' : 'blue', .25);
  c.fillStyle = chrome(c, 0, BAND, 0, BAND + .9); c.fillRect(x, BAND, w, .9);
  const t = pg.title || ''; if (!t) return; const al = M.right ? 'right' : 'left', tx = M.right ? M.x1 : M.x;
  titleText(c, t, tx, pg.sub ? BAND - 4.3 : BAND - 3.4, 5.4, { align: al, maxW: M.w - 2 });
  if (pg.sub) { c.save(); c.font = `700 2px ${SERIF}`; c.fillStyle = '#fff'; c.textAlign = al; c.textBaseline = 'alphabetic'; LS(c, '.25px'); c.shadowColor = 'rgba(20,6,40,.8)'; c.shadowBlur = .5; c.fillText(String(pg.sub).toUpperCase(), tx, BAND - 1.3, M.w - 4); LS(c, '0px'); c.restore(); }
}
function edge(c, W, H, idx) {
  const right = isRight(idx), w = 1.2, x = right ? W - 3.2 - w : 3.2, y0 = BAND + 5, y1 = H - FOOT - 5;
  c.save(); c.fillStyle = right ? MIR.pink : MIR.blue; c.globalAlpha = .85; c.fillRect(x, y0, w, y1 - y0); c.globalAlpha = 1;
  c.fillStyle = '#fff'; for (let y = y0 + 3; y < y1 - 2; y += 6) { c.beginPath(); const d = right ? -1 : 1; c.moveTo(x + w / 2 - d * .35, y - .5); c.lineTo(x + w / 2 + d * .35, y); c.lineTo(x + w / 2 - d * .35, y + .5); c.closePath(); c.fill(); } c.restore();
}
function foot(c, W, H, idx) {
  const x = -BL.l, w = W + BL.l + BL.r, y = H - FOOT; pattern(c, x, y, w, FOOT + BL.b, isRight(idx) ? 'pink' : 'blue', .45);
  c.fillStyle = chrome(c, 0, y - .9, 0, y); c.fillRect(x, y - .9, w, .9);
}
/** The folio as the game's gauges: health over spirit, the page number in the diamond at their end. */
export function mirageFolio(c, idx, W, H) {
  const right = isRight(idx), N = paged().length, f = N > 1 ? idx / (N - 1) : 0, ds = 4.2, cy = H - 4.4, bw = 16, bh = 1.1;
  const dx = right ? W - 8.5 - ds / 2 : 8.5 + ds / 2, bx = right ? dx - ds / 2 - bw + .4 : dx + ds / 2 - .4;
  gaugeBar(c, bx, cy - bh - .2, bw, bh, 1 - f * .6, MIR.mira, { flip: !right }); gaugeBar(c, bx, cy + .2, bw, bh, .45 + f * .55, MIR.green, { flip: !right });
  diamond(c, dx, cy, ds, String(idx + 1));
}
const furnish = (c, pg, W, H, M, idx) => { band(c, pg, W, M, idx); foot(c, W, H, idx); edge(c, W, H, idx); };

// ---------- glyphs ----------
function orb(c, cx, cy, r, col) { c.save(); const g = c.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, col); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, P * 2); c.fill(); c.restore(); }
function letter(c, t, cx, cy, s, col = '#fff') { c.save(); c.font = `900 ${s}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = MIR.purple; c.lineWidth = s * .14; c.strokeText(t, cx, cy + s * .05); c.fillStyle = col; c.fillText(t, cx, cy + s * .05); c.restore(); }
/** The player as a plain marker: a rounded body with a point showing which way it faces. */
function marker(c, cx, cy, s, face = 1, col = '#fff') { c.save(); c.fillStyle = col; c.strokeStyle = MIR.purple; c.lineWidth = s * .06; c.beginPath(); c.arc(cx, cy, s * .3, 0, P * 2); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx + face * s * .28, cy - s * .16); c.lineTo(cx + face * s * .52, cy); c.lineTo(cx + face * s * .28, cy + s * .16); c.closePath(); c.fillStyle = MIR.gold; c.fill(); c.stroke(); c.restore(); }
function glyph(c, kind, cx, cy, s) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (kind === 'silhouette') { orb(c, cx, cy, s * .32, MIR.silh); letter(c, 'S', cx, cy, s * .36); }
  else if (kind === 'mirage') { orb(c, cx, cy, s * .32, MIR.mira); letter(c, 'M', cx, cy, s * .34); }
  else if (kind === 'half') { orb(c, cx, cy, s * .32, MIR.silh); c.save(); c.beginPath(); c.rect(cx, cy - s, s, s * 2); c.clip(); orb(c, cx, cy, s * .32, MIR.mira); c.restore(); letter(c, '½', cx, cy, s * .3); }
  else if (kind === 'neutral') { orb(c, cx, cy, s * .32, MIR.green); letter(c, 'N', cx, cy, s * .34); }
  else if (kind === 'shot') { marker(c, cx - s * .2, cy, s * .6, 1); for (let i = 0; i < 3; i++) orb(c, cx + s * .08 + i * s * .12, cy, s * .05, MIR.silh); }
  else if (kind === 'reflect') { c.strokeStyle = '#fff'; c.lineWidth = s * .08; c.beginPath(); c.arc(cx - s * .1, cy, s * .3, -P / 2.6, P / 2.6); c.stroke(); orb(c, cx + s * .26, cy - s * .12, s * .07, MIR.green); c.beginPath(); c.moveTo(cx + s * .2, cy - s * .08); c.lineTo(cx + s * .08, cy); c.stroke(); }
  else if (kind === 'grab') { marker(c, cx - s * .14, cy, s * .52, 1); orb(c, cx + s * .2, cy, s * .14, MIR.mira); c.strokeStyle = '#fff'; c.lineWidth = s * .05; c.beginPath(); c.arc(cx + s * .2, cy, s * .24, P * .6, P * 1.4); c.stroke(); }
  else if (kind === 'coin') { orb(c, cx, cy, s * .28, MIR.gold); letter(c, '¥', cx, cy, s * .3, MIR.ink); }
  else if (kind === 'jump') { marker(c, cx, cy + s * .14, s * .48, 1); c.strokeStyle = '#fff'; c.lineWidth = s * .05; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx, cy - s * .06 - i * s * .1, s * .1, P * 1.15, P * 1.85); c.stroke(); } }
  c.restore();
}
function iconTile(kind, T, im, idx) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  c.fillStyle = chrome(c, 0, 0, T, T); c.fillRect(0, 0, T, T);
  if (im) { c.fillStyle = MIR.purple; c.fillRect(.7, .7, T - 1.4, T - 1.4); containC(c, im, .9, .9, T - 1.8, T - 1.8); return cv; }
  pattern(c, .7, .7, T - 1.4, T - 1.4, kind === 'mirage' || idx % 2 ? 'pink' : 'blue', .35, 8);
  if (kind.startsWith('num:')) letter(c, kind.slice(4), T / 2, T / 2, T * .45); else glyph(c, kind, T / 2, T / 2, T * .82);
  return cv;
}
function withIcons(pg, T, fn) {
  const kinds = String(pg.icons || '').split('|').map(t => t.trim()), saved = {};
  kinds.forEach((k2, i) => { if (!k2) return; const key = pg.id + ':' + i; saved[key] = PIMG[key];
    if (k2.startsWith('img:')) { const im = PIMG[k2.slice(4)]; if (im) PIMG[key] = iconTile('', T, im, i); } else PIMG[key] = iconTile(k2, T, null, i); });
  try { return fn(); } finally { for (const [key, v] of Object.entries(saved)) { if (v === undefined) delete PIMG[key]; else PIMG[key] = v; } }
}

// ---------- pictures ----------
function prints(c, pg, M, y, maxY) {
  const ims = ['p1', 'p2', 'p3'].map(q => PIMG[pg.id + ':' + q]).filter(Boolean); if (!ims.length) return y;
  const caps = String(pg.printCaps || '').split('|').map(t => t.trim()), n = ims.length, gap = 5, capH = caps.some(Boolean) ? 4.4 : 0;
  const room = maxY - y - 2, asp = +pg.printAspect || .75; let fw = Math.min((M.w - gap * (n - 1) - 3) / n, n === 1 ? M.w * .62 : 99), fh = fw * asp;
  if (fh + capH + 3 > room) { fh = room - capH - 3; fw = fh / asp; } if (fh < 13) return y;
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2.4 + (room - fh - capH - 3) * .3;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap); chromeFrame(c, im, x, top, fw, fh);
    if (caps[i]) { c.fillStyle = MIR.ink; c.font = `600 1.95px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i], fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 4 + j * 2.3)); } });
  return top + fh + capH + 2;
}

// ---------- scenes ----------
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
function label(c, t, x, y, al = 'left', col = '#fff', size = 1.9) { c.save(); c.font = `600 ${size}px ${SMF}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(20,6,40,.9)'; c.shadowBlur = .4; c.fillText(t, x, y); c.restore(); }
function panelEdge(c, x, y, w, h) { c.strokeStyle = chrome(c, x, y, x + w, y + h); c.lineWidth = .7; c.strokeRect(x + .35, y + .35, w - .7, h - .7); }
/** The two attributes: the player facing each way, and which shots hurt which folk. */
export function attributeScene(c, pg, M, base) {
  const h = +pg.attrH || 27, y = base - h, steps = list(pg.attrSteps || 'Facing right: Silhouette|Facing left: Mirage|Opposites hurt');
  split(c, M.x, y, M.w, h, .3, 10); panelEdge(c, M.x, y, M.w, h);
  if (pg.attrNote) { c.save(); c.font = `700 2.1px ${SERIF}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(20,6,40,.9)'; c.shadowBlur = .5; c.fillText(String(pg.attrNote).toUpperCase(), M.x + M.w / 2, y + 4.2); c.restore(); }
  const cy = y + h * .5, q = M.w / 4;
  // left half: facing left, Mirage shots at a Silhouette; right half: facing right, Silhouette shots at a Mirage
  marker(c, M.x + q * 1.35, cy, 5, -1); for (let i = 0; i < 3; i++) orb(c, M.x + q * 1.35 - 3.6 - i * 2, cy, .55, MIR.mira); orb(c, M.x + q * .42, cy, 2.4, MIR.silh); letter(c, 'S', M.x + q * .42, cy, 2.4);
  marker(c, M.x + q * 2.65, cy, 5, 1); for (let i = 0; i < 3; i++) orb(c, M.x + q * 2.65 + 3.6 + i * 2, cy, .55, MIR.silh); orb(c, M.x + q * 3.58, cy, 2.4, MIR.mira); letter(c, 'M', M.x + q * 3.58, cy, 2.4);
  if (steps[1]) label(c, steps[1], M.x + q, y + h - 3, 'center'); if (steps[0]) label(c, steps[0], M.x + q * 3, y + h - 3, 'center');
  if (steps[2]) { c.save(); c.font = `600 1.85px ${SMF}`; const tw = c.measureText(steps[2]).width + 3.2; c.fillStyle = 'rgba(20,8,40,.75)'; c.fillRect(M.x + M.w / 2 - tw / 2, y + h * .5 + 4.2, tw, 2.8); c.restore(); label(c, steps[2], M.x + M.w / 2, y + h * .5 + 6.1, 'center', MIR.gold, 1.85); }
}
/** The two gauges, as at the top left of the screen, labelled. */
function gaugesScene(c, pg, M, base) {
  const h = 22, y = base - h, notes = list(pg.gaugeNotes || 'Health|Spirit'); pattern(c, M.x, y, M.w, h, 'blue', .45, 10); panelEdge(c, M.x, y, M.w, h);
  const gx = M.x + 6, gw = M.w * .52, cy = y + h * .48; gaugeBar(c, gx, cy - 2.6, gw, 2, .8, MIR.mira); gaugeBar(c, gx, cy + .6, gw, 2, .55, MIR.green); diamond(c, gx + gw + 2.4, cy, 5.4, '');
  if (notes[0]) label(c, notes[0], gx + gw + 6, cy - 1, 'left', MIR.mira, 2.1); if (notes[1]) label(c, notes[1], gx + gw + 6, cy + 2.4, 'left', MIR.green, 2.1);
  if (pg.gaugeNote) label(c, pg.gaugeNote, M.x + M.w / 2, y + h - 2.8, 'center', '#fff', 1.85);
}
const SCENES = { attribute: attributeScene, gauges: gaugesScene }, SCENE_H = { attribute: 27, gauges: 22 };

// ---------- pages ----------
const coverHead = (c, W) => { c.save(); c.beginPath(); c.rect(-BL.l, -BL.t, W + BL.l + BL.r, 14 + BL.t); c.clip(); };
const over = key => (c, pg, W, H, k, prev, idx) => {
  const M = MG(idx, W); paper(c, W, H, idx);
  const fp = key === 'entries' && +pg.footPrints ? +pg.footPrints : 0;
  if (fp) prints(c, pg, M, BASE(H) - fp - 4, BASE(H));
  let r;
  if (key === 'entries') r = withIcons(pg, 11, () => RENDER.entries(c, pg, W, H - FOOT + 9 - fp, k, prev, idx));
  else r = RENDER[key](c, pg, W, H - FOOT + 9.5, k, prev, idx);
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
/** Back page: the two patterns split full bleed, the title, a closing line, the small print. */
function pBack(c, pg, W, H) {
  split(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, .12, 16);
  const art = PIMG['back:art']; let ay = H * .42;
  if (art) { const w = W * .72, h = w * art.height / art.width; c.save(); c.shadowColor = 'rgba(20,6,40,.6)'; c.shadowBlur = 2; c.drawImage(art, (W - w) / 2, ay - h / 2, w, h); c.restore(); ay += h / 2 + 5; }
  if (pg.line) { c.save(); c.font = `700 2.6px ${SERIF}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(20,6,40,.9)'; c.shadowBlur = .8; wrap(c, String(pg.line), W - 30).forEach((l, i) => c.fillText(l, W / 2, ay + i * 3.8)); c.restore(); }
  const lb = 13, lx = W - 8 - lb, ly = H - 7 - lb; c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4);
  c.save(); c.fillStyle = 'rgba(20,8,40,.55)'; c.fillRect(-BL.l, H - 7 - lb - 2, lx - 2 + BL.l, lb + 2 + 7 + BL.b); c.restore();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `600 2.2px ${SMF}`; c.fillText(B.serial || '', 8, H - 7);
  c.font = `400 1.85px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.4; ls.forEach((l, i) => c.fillText(l, 8, H - 7 - 3.6 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H, idx); c.strokeStyle = isRight(idx) ? 'rgba(212,87,154,.3)' : 'rgba(59,64,168,.3)'; c.lineWidth = .18;
  for (let y = 27; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M, idx);
}
export const MIRAGETHEME = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
