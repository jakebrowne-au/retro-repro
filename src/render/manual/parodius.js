// Parodius theme for manuals (booklet setting theme: "parodius"), drawn from Sexy Parodius's own look: the blue Art
// Nouveau scrollwork framing the top of the Japanese cover, the peach clouds and stars of the box back, the round red
// title lettering with its white outline and dark red shadow, the pink band at the foot of the PlayStation cover, the
// tilted green-edged screenshots of the box back, and the game's furniture: the power-up meter along the foot of the
// screen and the bells that change colour when shot.
// Pages are pale peach over the clouds, under a band of the blue scrollwork, with a column of little hearts down the
// outer edge and the pink band at the foot. The folio is the power-up meter, its lit cell moving along page by page,
// and a bell with the page number in it. Opt-in: books without a theme draw exactly as the prototype did, so the
// visual tests are untouched.
// Everything is drawn from generic shapes: no logos and no game characters. The grounds come from the game's own box
// (manual.pages["theme:clouds"], ["theme:nouveau"], prepared by npm run prep:sexy-parodius); without them the
// grounds are plain peach and blue.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   sub: "…"                                          the line under the page title
//   scene: "meter" with meterNote, meterSteps ("Speed up|Missile|Double|Laser|Option|?"), meterLit (1-based)
//                                                     the power-up meter, a capsule lighting its cells, at the foot
//   scene: "bells" with bellNote, bellSteps ("Yellow: points|Blue: bomb|…", up to six, in the bells' order)
//                                                     the bells in the order they change colour, labelled
//   icons: one kind per entry, split by |: bell-yellow, bell-blue, bell-green, bell-white, bell-red, bell-purple,
//          capsule, coin, heart, star, mission, num:<n>, or img:<key>
//   footPrints (mm) on entries pages, p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps
import { B, PIMG, BL, SMF, P, MG, LS, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC } from '../images.js';
import { RENDER, flow, paged } from './pages.js';

export const ROUND = 'Fredoka,"Libre Franklin",sans-serif';
export const PAR = { red: '#e8303a', maroon: '#7a1622', pink: '#ee3f8a', pinkDeep: '#a8195a', blue: '#3a62c4', blueDeep: '#1d2f74', peach: '#fbe3cf', paper: '#fff4ea', gold: '#ffd23a', green: '#8cc63f', greenDeep: '#3f7a1c', ink: '#3a1a22', cream: '#fffaf0' };
export const BELLS = { yellow: '#ffd23a', blue: '#3f7cf0', green: '#45c24a', white: '#f4f4f4', red: '#ef3434', purple: '#a05ae0' };
const BELL_ORDER = ['yellow', 'blue', 'green', 'white', 'red', 'purple'];
const BAND = 13, TOP = 20.5, FOOT = 7.4, BASE = H => H - FOOT - 2.4;
const isRight = idx => idx % 2 === 0;

// ---------- grounds ----------
/** The box back's peach clouds over a rect, tiled at `scale` mm per tile width, washed toward white by `wash`. */
export function clouds(c, x, y, w, h, wash = .55, scale = 34) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = PAR.peach; c.fillRect(x, y, w, h);
  const im = PIMG && PIMG['theme:clouds'];
  if (im) { const s = scale / im.width; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = c.createPattern(im, 'repeat'); c.fillRect(0, 0, w / s, h / s); c.restore(); }
  if (wash) { c.fillStyle = `rgba(255,248,240,${wash})`; c.fillRect(x, y, w, h); } c.restore();
}
/** The cover's blue Art Nouveau scrollwork over a rect, darkened by shade. */
export function nouveau(c, x, y, w, h, shade = .12, scale = 30) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = PAR.blue; c.fillRect(x, y, w, h);
  const im = PIMG && PIMG['theme:nouveau'];
  if (im) { const s = scale / im.width; c.save(); c.translate(x, y + h / 2 - im.height * s / 2); c.scale(s, s); c.fillStyle = c.createPattern(im, 'repeat'); c.fillRect(0, -h / s, w / s, h * 3 / s); c.restore(); }
  if (shade) { c.fillStyle = `rgba(16,24,70,${shade})`; c.fillRect(x, y, w, h); } c.restore();
}
function paper(c, W, H) { clouds(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, .68); }

/** Title lettering as the cover sets it: round red letters, a thick white outline and a dark red shadow. */
export function titleText(c, t, x, y, size, { align = 'left', maxW, weight = 700, fill = PAR.red } = {}) {
  c.save(); c.font = `${weight} ${size}px ${ROUND}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  let sx = 1; if (maxW) { const w = c.measureText(t).width + size * .3; if (w > maxW) sx = maxW / w; } c.translate(x, y); c.scale(sx, 1);
  c.strokeStyle = PAR.maroon; c.lineWidth = size * .42; c.strokeText(t, size * .07, size * .09);
  c.strokeStyle = '#fff'; c.lineWidth = size * .3; c.strokeText(t, 0, 0);
  const g = c.createLinearGradient(0, -size * .72, 0, 0); g.addColorStop(0, '#ff7a6a'); g.addColorStop(.45, fill); g.addColorStop(1, '#c41d2a');
  c.fillStyle = g; c.fillText(t, 0, 0); c.restore();
}

// ---------- the game's furniture ----------
/** A bell, as the game's power-up bells: a dome, a rim and a clapper, in one of the six colours. */
export function bell(c, cx, cy, s, col = BELLS.yellow, t = '') {
  c.save(); c.lineJoin = 'round'; const w = s * .5, h = s * .52, top = cy - h * .62, rim = cy + h * .42;
  const path = () => { c.beginPath(); c.moveTo(cx - w * .32, top + h * .18); c.bezierCurveTo(cx - w * .34, top - h * .06, cx + w * .34, top - h * .06, cx + w * .32, top + h * .18);
    c.bezierCurveTo(cx + w * .42, top + h * .55, cx + w * .5, rim - h * .12, cx + w * .62, rim); c.lineTo(cx - w * .62, rim); c.bezierCurveTo(cx - w * .5, rim - h * .12, cx - w * .42, top + h * .55, cx - w * .32, top + h * .18); c.closePath(); };
  c.fillStyle = PAR.ink; c.beginPath(); c.arc(cx, rim + s * .05, s * .085, 0, P * 2); c.fill();
  path(); const g = c.createLinearGradient(cx - w * .6, 0, cx + w * .6, 0); g.addColorStop(0, col); g.addColorStop(.32, '#fff'); g.addColorStop(.55, col); g.addColorStop(1, col);
  c.fillStyle = g; c.fill(); c.strokeStyle = PAR.ink; c.lineWidth = s * .045; c.stroke();
  c.beginPath(); c.ellipse(cx, rim, w * .66, s * .06, 0, 0, P * 2); c.fillStyle = col; c.fill(); c.stroke();
  c.beginPath(); c.arc(cx, top - s * .02, s * .06, 0, P * 2); c.fill(); c.stroke();
  if (t) { c.font = `700 ${s * .3}px ${ROUND}`; c.fillStyle = col === BELLS.blue || col === BELLS.purple || col === BELLS.red ? '#fff' : PAR.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, cx, cy + s * .02); }
  c.restore();
}
/** The power-up capsule: a red pill with a white shine. */
export function capsule(c, cx, cy, s) {
  c.save(); const w = s * .62, h = s * .36, r = h / 2; c.beginPath(); c.moveTo(cx - w / 2 + r, cy - r); c.lineTo(cx + w / 2 - r, cy - r); c.arc(cx + w / 2 - r, cy, r, -P / 2, P / 2); c.lineTo(cx - w / 2 + r, cy + r); c.arc(cx - w / 2 + r, cy, r, P / 2, P * 1.5); c.closePath();
  const g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, '#ff9a8a'); g.addColorStop(.4, '#e8303a'); g.addColorStop(1, '#8e1420'); c.fillStyle = g; c.fill(); c.strokeStyle = PAR.ink; c.lineWidth = s * .04; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(cx - w * .12, cy - r * .45, w * .26, r * .2, 0, 0, P * 2); c.fill(); c.restore();
}
/** One cell of the power-up meter, lit or not, with its word. */
function meterCell(c, x, y, w, h, t, lit, size) {
  c.save(); c.fillStyle = lit ? PAR.gold : PAR.blueDeep; c.strokeStyle = lit ? PAR.red : '#9fb4ff'; c.lineWidth = .25;
  const r = Math.min(.7, h / 3); c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke();
  if (t) { c.font = `700 ${size}px ${ROUND}`; c.fillStyle = lit ? PAR.red : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = size; while (c.measureText(t).width > w - .6 && f > 1.2) c.font = `700 ${f -= .05}px ${ROUND}`; c.fillText(t, x + w / 2, y + h / 2 + .1); }
  c.restore();
}
/** A heart, as scattered over the PlayStation disc. */
function heart(c, cx, cy, s, col = PAR.red) { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(cx, cy + s * .35); c.bezierCurveTo(cx - s * .55, cy - s * .05, cx - s * .3, cy - s * .5, cx, cy - s * .2); c.bezierCurveTo(cx + s * .3, cy - s * .5, cx + s * .55, cy - s * .05, cx, cy + s * .35); c.fill(); c.restore(); }
function star(c, cx, cy, s, col = PAR.gold) { c.save(); c.fillStyle = col; c.strokeStyle = PAR.ink; c.lineWidth = s * .05; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -P / 2 + i * P / 5, r = i % 2 ? s * .2 : s * .46; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
/** A picture as the box back sets its screenshots: a green edge, a white line inside, tipped a little. */
export function tilted(c, im, x, y, w, h, tilt = 0) {
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(tilt * P / 180); c.shadowColor = 'rgba(60,20,20,.35)'; c.shadowBlur = 1; c.shadowOffsetY = .4;
  const e = 1.1; c.fillStyle = PAR.green; c.fillRect(-w / 2 - e, -h / 2 - e, w + 2 * e, h + 2 * e); c.shadowColor = 'transparent';
  c.strokeStyle = PAR.greenDeep; c.lineWidth = .2; c.strokeRect(-w / 2 - e, -h / 2 - e, w + 2 * e, h + 2 * e); c.fillStyle = '#fff'; c.fillRect(-w / 2 - .3, -h / 2 - .3, w + .6, h + .6);
  if (im) cover(c, im, -w / 2, -h / 2, w, h); c.restore();
}

// ---------- page furniture ----------
function band(c, pg, W, M) {
  const x = -BL.l, w = W + BL.l + BL.r; nouveau(c, x, -BL.t, w, BAND + BL.t, .1);
  c.fillStyle = PAR.gold; c.fillRect(x, BAND, w, .55); c.fillStyle = PAR.pink; c.fillRect(x, BAND + .55, w, .45);
  const t = pg.title || ''; if (!t) return; const al = M.right ? 'right' : 'left', tx = M.right ? M.x1 - 1 : M.x + 1;
  titleText(c, t, tx, pg.sub ? BAND - 4.6 : BAND - 3.6, 5.4, { align: al, maxW: M.w - 3 });
  if (pg.sub) { c.save(); c.font = `700 2px ${ROUND}`; const s = String(pg.sub), tw = c.measureText(s).width + 3, px = M.right ? tx - tw + .8 : tx - .8;
    c.fillStyle = PAR.pink; c.beginPath(); c.roundRect(px, BAND - 3.55, tw, 2.75, 1.375); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = .25; c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, px + tw / 2, BAND - 2.12); c.restore(); }
}
function edge(c, W, H, idx) {
  const right = isRight(idx), x = right ? W - 3.6 : 3.6, y0 = BAND + 6, y1 = H - FOOT - 5;
  for (let y = y0, i = 0; y < y1; y += 5.5, i++) heart(c, x, y, 1.9, i % 3 === 1 ? PAR.pink : PAR.red);
}
function foot(c, W, H) {
  const x = -BL.l, w = W + BL.l + BL.r, y = H - FOOT; c.fillStyle = PAR.pink; c.fillRect(x, y, w, FOOT + BL.b);
  c.fillStyle = PAR.gold; c.fillRect(x, y - .5, w, .5); c.fillStyle = PAR.pinkDeep; c.fillRect(x, y, w, .25);
}
const METER = ['S', 'M', 'D', 'L', 'O', '?'];
/** The folio as the power-up meter: six cells, the lit one moving along page by page, and the number in a bell. */
export function parodiusFolio(c, idx, W, H) {
  const right = isRight(idx), cy = H - 5.3, bs = 5.6, cw = 3.3, ch = 2.7, g = .5, n = METER.length, mw = n * cw + (n - 1) * g;
  const bx = right ? W - 8.4 : 8.4, mx = right ? bx - bs * .45 - 1.2 - mw : bx + bs * .45 + 1.2;
  for (let i = 0; i < n; i++) meterCell(c, mx + i * (cw + g), cy - ch / 2, cw, ch, METER[i], i === idx % n, 1.85);
  bell(c, bx, cy + .2, bs, BELLS.yellow, String(idx + 1));
}
const furnish = (c, pg, W, H, M, idx) => { band(c, pg, W, M); foot(c, W, H); edge(c, W, H, idx); };

// ---------- glyphs ----------
function glyph(c, kind, cx, cy, s) {
  if (kind.startsWith('bell-')) return bell(c, cx, cy, s * .95, BELLS[kind.slice(5)] || BELLS.yellow);
  if (kind === 'capsule') return capsule(c, cx, cy, s);
  if (kind === 'heart') return heart(c, cx, cy + s * .04, s * .8);
  if (kind === 'star') return star(c, cx, cy, s * .9);
  if (kind === 'coin') { c.save(); c.fillStyle = PAR.gold; c.strokeStyle = PAR.ink; c.lineWidth = s * .04; c.beginPath(); c.arc(cx, cy, s * .28, 0, P * 2); c.fill(); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .19, 0, P * 2); c.stroke(); c.restore(); return; }
  if (kind === 'mission') { c.save(); c.fillStyle = PAR.cream; c.strokeStyle = PAR.ink; c.lineWidth = s * .04; c.beginPath(); c.roundRect(cx - s * .3, cy - s * .34, s * .6, s * .68, s * .06); c.fill(); c.stroke();
    c.strokeStyle = PAR.red; c.lineWidth = s * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - s * .15, cy - s * .02); c.lineTo(cx - s * .03, cy + s * .12); c.lineTo(cx + s * .18, cy - s * .16); c.stroke(); c.restore(); return; }
}
function iconTile(kind, T, im) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  c.fillStyle = PAR.green; c.beginPath(); c.roundRect(0, 0, T, T, 1.6); c.fill(); c.strokeStyle = PAR.greenDeep; c.lineWidth = .2; c.stroke();
  c.save(); c.beginPath(); c.roundRect(.8, .8, T - 1.6, T - 1.6, 1.1); c.clip();
  if (im) { c.fillStyle = '#fff'; c.fillRect(.8, .8, T - 1.6, T - 1.6); containC(c, im, .9, .9, T - 1.8, T - 1.8); c.restore(); return cv; }
  clouds(c, .8, .8, T - 1.6, T - 1.6, .25, 14); c.restore();
  if (kind.startsWith('num:')) { c.save(); c.font = `700 ${T * .5}px ${ROUND}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = T * .1; c.strokeText(kind.slice(4), T / 2, T / 2 + T * .03); c.fillStyle = PAR.red; c.fillText(kind.slice(4), T / 2, T / 2 + T * .03); c.restore(); }
  else glyph(c, kind, T / 2, T / 2, T * .82);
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
  const caps = String(pg.printCaps || '').split('|').map(t => t.trim()), n = ims.length, gap = 5, capH = caps.some(Boolean) ? 4.6 : 0;
  const room = maxY - y - 2, asp = +pg.printAspect || .75; let fw = Math.min((M.w - gap * (n - 1) - 4) / n, n === 1 ? M.w * .62 : 99), fh = fw * asp;
  if (fh + capH + 3.5 > room) { fh = room - capH - 3.5; fw = fh / asp; } if (fh < 13) return y;
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2.6 + (room - fh - capH - 3.5) * .3;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap); tilted(c, im, x, top, fw, fh, n === 1 ? -1.2 : (i % 2 ? 1.6 : -1.6));
    if (caps[i]) { c.fillStyle = PAR.ink; c.font = `600 1.95px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i], fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 4.3 + j * 2.3)); } });
  return top + fh + capH + 2;
}

// ---------- scenes ----------
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
function panel(c, x, y, w, h) { c.save(); c.fillStyle = 'rgba(255,250,240,.92)'; c.strokeStyle = PAR.pink; c.lineWidth = .6; c.beginPath(); c.roundRect(x + .3, y + .3, w - .6, h - .6, 2.4); c.fill(); c.stroke(); c.restore(); }
function heading(c, t, x, y) { c.save(); c.font = `700 2.3px ${ROUND}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = .7; c.strokeText(t, x, y); c.fillStyle = PAR.red; c.fillText(t, x, y); c.restore(); }
function small(c, t, x, y, al = 'center', size = 1.9, col = PAR.ink) { c.save(); c.font = `600 ${size}px ${SMF}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); c.restore(); }
/** The power-up meter: a capsule moves the light along; take what is lit. */
export function meterScene(c, pg, M, base) {
  const h = +pg.meterH || 24, y = base - h, steps = list(pg.meterSteps || 'Speed up|Missile|Double|Laser|Option|?'), lit = Math.max(1, Math.min(steps.length, +pg.meterLit || 3)) - 1;
  panel(c, M.x, y, M.w, h); if (pg.meterNote) heading(c, pg.meterNote, M.x + M.w / 2, y + 4.4);
  const n = steps.length, g = 1, cw = Math.min(14, (M.w - 16 - g * (n - 1)) / n), mw = n * cw + (n - 1) * g, mx = M.x + 12 + (M.w - 14 - mw) / 2, my = y + h * .45, ch = 4;
  for (let i = 0; i < n; i++) meterCell(c, mx + i * (cw + g), my, cw, ch, steps[i], i === lit, 1.9);
  capsule(c, M.x + 7, my + ch / 2, 6.4);
  c.save(); c.strokeStyle = PAR.red; c.lineWidth = .35; c.setLineDash([.7, .5]); c.beginPath(); c.moveTo(M.x + 9.4, my + ch / 2); c.lineTo(mx - 1, my + ch / 2); c.stroke(); c.restore();
  const lx = mx + lit * (cw + g) + cw / 2; c.save(); c.fillStyle = PAR.red; c.beginPath(); c.moveTo(lx, my + ch + .5); c.lineTo(lx - 1, my + ch + 2); c.lineTo(lx + 1, my + ch + 2); c.closePath(); c.fill(); c.restore();
  if (pg.meterCap) small(c, pg.meterCap, M.x + M.w / 2, y + h - 3, 'center', 1.9);
}
/** The bells, in the order a shot bell changes colour, each labelled. */
export function bellsScene(c, pg, M, base) {
  const h = +pg.bellH || 27, y = base - h, steps = list(pg.bellSteps).slice(0, 6); panel(c, M.x, y, M.w, h); if (pg.bellNote) heading(c, pg.bellNote, M.x + M.w / 2, y + 4.4);
  const n = steps.length || 6, q = (M.w - 6) / n, cy = y + h * .47;
  for (let i = 0; i < n; i++) { const cx = M.x + 3 + q * (i + .5); bell(c, cx, cy, Math.min(8.2, q * .8), BELLS[BELL_ORDER[i]]);
    if (i < n - 1) { c.save(); c.fillStyle = PAR.pink; c.beginPath(); c.moveTo(cx + q / 2 + .5, cy - .9); c.lineTo(cx + q / 2 + 1.6, cy); c.lineTo(cx + q / 2 + .5, cy + .9); c.closePath(); c.fill(); c.restore(); }
    const parts = String(steps[i] || '').split(':'), a = parts[0].trim(), b = parts.slice(1).join(':').trim();
    c.save(); c.font = `700 1.95px ${ROUND}`; c.fillStyle = PAR.red; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(a, cx, y + h - 6.3, q - .4); c.restore();
    if (b) { c.save(); c.font = `600 1.85px ${SMF}`; c.fillStyle = PAR.ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, b, q - .4).slice(0, 2).forEach((l, j) => c.fillText(l, cx, y + h - 3.9 + j * 2.1)); c.restore(); } }
}
const SCENES = { meter: meterScene, bells: bellsScene }, SCENE_H = { meter: 24, bells: 27 };

// ---------- pages ----------
const coverHead = (c, W) => { c.save(); c.beginPath(); c.rect(-BL.l, -BL.t, W + BL.l + BL.r, 14 + BL.t); c.clip(); };
const over = key => (c, pg, W, H, k, prev, idx) => {
  const M = MG(idx, W); paper(c, W, H);
  const fp = key === 'entries' && +pg.footPrints ? +pg.footPrints : 0;
  if (fp) prints(c, pg, M, BASE(H) - fp - 4, BASE(H));
  let r;
  if (key === 'entries') r = withIcons(pg, 11, () => RENDER.entries(c, pg, W, H - FOOT + 9 - fp, k, prev, idx));
  else r = RENDER[key](c, pg, W, H - FOOT + 9.5, k, prev, idx);
  coverHead(c, W); paper(c, W, H); c.restore();
  furnish(c, pg, W, H, M, idx); return r;
};
function pText(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); const sc = SCENE_H[pg.scene] || 0, maxY = H - FOOT - 3;
  const r = flow(c, pg.body, M.x, TOP, M.w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') });
  const lim = BASE(H) - (sc ? sc + 1.5 : 0);
  if (!r.over) prints(c, pg, M, r.y, lim);
  if (sc && BASE(H) - r.y - 1.5 >= sc * .95) SCENES[pg.scene](c, pg, M, BASE(H));
  furnish(c, pg, W, H, M, idx); return r.over;
}
/** Back page: the clouds full bleed, the title logo, a closing line, the small print on the pink band. */
function pBack(c, pg, W, H) {
  clouds(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, .15, 40);
  nouveau(c, -BL.l, -BL.t, W + BL.l + BL.r, 9 + BL.t, .1); c.fillStyle = PAR.gold; c.fillRect(-BL.l, 9, W + BL.l + BL.r, .55);
  const art = PIMG['back:art']; let ay = H * .38;
  if (art) { const w = W * .7, h = Math.min(w * art.height / art.width, H * .4), w2 = h * art.width / art.height; c.save(); c.shadowColor = 'rgba(80,20,20,.4)'; c.shadowBlur = 1.5; c.drawImage(art, (W - w2) / 2, ay - h / 2, w2, h); c.restore(); ay += h / 2 + 6; }
  if (pg.line) { const ls = (() => { c.font = `700 3.4px ${ROUND}`; return wrap(c, String(pg.line), W - 26); })(); ls.forEach((l, i) => titleText(c, l, W / 2, ay + i * 5, 3.4, { align: 'center', maxW: W - 20 })); }
  const lb = 13, lx = W - 8 - lb, ly = H - 7 - lb, py = ly - 2.5;
  c.fillStyle = PAR.pink; c.fillRect(-BL.l, py, W + BL.l + BL.r, H - py + BL.b); c.fillStyle = PAR.gold; c.fillRect(-BL.l, py - .5, W + BL.l + BL.r, .5);
  c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `600 2.2px ${SMF}`; c.fillText(B.serial || '', 8, H - 7);
  c.font = `400 1.85px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.4; ls.forEach((l, i) => c.fillText(l, 8, H - 7 - 3.6 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); c.strokeStyle = 'rgba(238,63,138,.3)'; c.lineWidth = .18;
  for (let y = 27; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M, idx);
}
export const PARODIUSTHEME = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
