// System theme for manuals (booklet setting theme: "system"), drawn from Zanac x Zanac's own look: the cover's deep
// space and its chrome-blue lettering crossed by a red X, the player select screen's dark steel plates, and the game's
// furniture: the blue item boxes, the numbered sub-weapon items (orange ones keep their number, green ones count
// through 0 to 7), and the slanted charge gauge in the lower left of the screen.
// Pages are pale steel under a starfield band, the page title in chrome-blue squared capitals over a red slash and a
// charge gauge, a column of numbered sub-weapon items down the outer edge, and a dark steel strip at the foot. The folio
// is an orange item with the page number. Opt-in: books without a theme draw exactly as the prototype did, so the visual
// tests are untouched.
// Everything is drawn from generic shapes and type: no logos and no game characters.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   sub: "…"                                          the line under the page title
//   scene: "chips" with chipNote, chipSteps ("Reverse Cannon: fires behind you|Wind Crusher: …" for 0 to 7), chipKind
//                                                     the eight numbered sub-weapon items, labelled
//   scene: "ships" with shipNote, shipSteps ("Knife-Edge: AFX-68030|Fastest; …|…"), shipCols ("#e22a2a|…")
//                                                     the ships as coloured plates, labelled
//   scene: "gauge" with gaugeNote, gaugeSteps ("One bar: a small blast|Two bars: …|Hold: blast mode")
//                                                     the charge gauge filling, labelled
//   icons: one kind per entry, split by |: num:<n> (blue), orange:<n>, green:<n>, power, box, ship:<colour>, or img:<key>
//   footPrints (mm) on entries pages, p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps
import { B, PIMG, BL, SMF, P, MG, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC } from '../images.js';
import { RENDER, flow } from './pages.js';

export const SQUARE = 'Orbitron,"Share Tech",Archivo,sans-serif';
export const SYS = { night: '#050a1c', navy: '#0e1b44', blue: '#2346b4', sky: '#86adff', chrome: '#dce6fa', red: '#e2262a', orange: '#ff8a1c', green: '#36c85e', teal: '#3cc6c2', steel: '#e9edf3', steelDeep: '#c6cfdc', plate: '#18233e', plateEdge: '#5d7196', ink: '#0f1730' };
const BAND = 13, TOP = 20.5, FOOT = 7.4, BASE = H => H - FOOT - 2.4;
const isRight = idx => idx % 2 === 0;

// ---------- grounds ----------
function paper(c, W, H) {
  const x = -BL.l, y = -BL.t, w = W + BL.l + BL.r, h = H + BL.t + BL.b, g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, SYS.steel); g.addColorStop(1, '#d7dee9'); c.fillStyle = g; c.fillRect(x, y, w, h);
  // the player select screen's fine diagonal mesh, very faint
  c.save(); c.strokeStyle = 'rgba(35,70,180,.05)'; c.lineWidth = .18; c.beginPath();
  for (let d = -h; d < w; d += 3.2) { c.moveTo(x + d, y); c.lineTo(x + d + h, y + h); c.moveTo(x + d + h, y); c.lineTo(x + d, y + h); } c.stroke(); c.restore();
}
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** Deep space: a navy field with a teal haze and stars. */
export function starfield(c, x, y, w, h, { seed = 7, haze = true } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, SYS.night); g.addColorStop(1, SYS.navy); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (haze) { const r = Math.max(w, h) * .5, hg = c.createRadialGradient(x + w * .78, y + h * .3, 0, x + w * .78, y + h * .3, r); hg.addColorStop(0, 'rgba(60,198,194,.22)'); hg.addColorStop(1, 'rgba(60,198,194,0)'); c.fillStyle = hg; c.fillRect(x, y, w, h); }
  const R = rnd(seed), n = Math.round(w * h / 9);
  for (let i = 0; i < n; i++) { const sx = x + R() * w, sy = y + R() * h, b = R(), s = b > .96 ? .5 : b > .8 ? .32 : .2; c.fillStyle = `rgba(${b > .9 ? '255,255,255' : '190,210,255'},${.35 + b * .6})`; c.fillRect(sx, sy, s, s);
    if (b > .985) { c.fillStyle = 'rgba(200,220,255,.5)'; c.fillRect(sx - 1.1, sy + s / 2 - .05, 2.2 + s, .1); c.fillRect(sx + s / 2 - .05, sy - 1.1, .1, 2.2 + s); } }
  c.restore();
}
/** Title lettering: squared capitals in chrome blue with a dark edge, after the logo. */
export function titleText(c, t, x, y, size, { align = 'left', maxW, edge = SYS.ink, flat } = {}) {
  c.save(); c.font = `900 ${size}px ${SQUARE}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  let sx = 1; if (maxW) { const w = c.measureText(t).width; if (w > maxW) sx = maxW / w; } c.translate(x, y); c.scale(sx, 1);
  c.strokeStyle = edge; c.lineWidth = size * .2; c.strokeText(t, 0, 0);
  if (flat) c.fillStyle = flat; else { const g = c.createLinearGradient(0, -size * .78, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, SYS.chrome); g.addColorStop(.52, SYS.sky); g.addColorStop(1, SYS.blue); c.fillStyle = g; }
  c.fillText(t, 0, 0); c.restore();
}
/** The red slash of the logo's X, as an accent stroke. */
export function slash(c, x, y, w, h) { c.save(); c.fillStyle = SYS.red; c.beginPath(); c.moveTo(x + h * .6, y); c.lineTo(x + w, y); c.lineTo(x + w - h * .6, y + h); c.lineTo(x, y + h); c.closePath(); c.fill(); c.restore(); }
/** The slanted charge gauge: a teal frame filled to `fill` (0 to 1), split in two bars. */
export function gauge(c, x, y, w, h, fill = 1, { bars = 2 } = {}) {
  c.save(); const s = h * .9, path = (x0, w0) => { c.beginPath(); c.moveTo(x0 + s, y); c.lineTo(x0 + w0, y); c.lineTo(x0 + w0 - s, y + h); c.lineTo(x0, y + h); c.closePath(); };
  path(x, w); c.fillStyle = 'rgba(8,16,40,.85)'; c.fill();
  if (fill > 0) { c.save(); path(x, w); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#dffffb'); g.addColorStop(.5, SYS.teal); g.addColorStop(1, '#14706e'); c.fillStyle = g; c.fillRect(x, y, w * fill, h); c.restore(); }
  c.strokeStyle = 'rgba(8,16,40,.9)'; c.lineWidth = Math.max(.15, h * .14); for (let i = 1; i < bars; i++) { const bx = x + w * i / bars; c.beginPath(); c.moveTo(bx + s / 2, y); c.lineTo(bx - s / 2, y + h); c.stroke(); }
  path(x, w); c.strokeStyle = SYS.teal; c.lineWidth = Math.max(.12, h * .1); c.stroke(); c.restore();
}

// ---------- the game's furniture ----------
const CHIP = { blue: ['#9fc0ff', '#2f5fd8', '#14307e'], orange: ['#ffd29a', '#ff8a1c', '#a8460a'], green: ['#b6f5c6', '#36c85e', '#146b30'], grey: ['#eef1f6', '#9aa6b8', '#4c566a'] };
/** An item box: a bevelled square in its colour with a number or letter, as the game drops them. */
export function chip(c, cx, cy, s, n, kind = 'blue') {
  const [hi, mid, lo] = CHIP[kind] || CHIP.blue, h = s / 2, b = s * .13; c.save();
  c.fillStyle = SYS.ink; c.fillRect(cx - h, cy - h, s, s);
  c.fillStyle = hi; c.beginPath(); c.moveTo(cx - h + s * .06, cy - h + s * .06); c.lineTo(cx + h - s * .06, cy - h + s * .06); c.lineTo(cx + h - s * .06 - b, cy - h + s * .06 + b); c.lineTo(cx - h + s * .06 + b, cy - h + s * .06 + b); c.lineTo(cx - h + s * .06 + b, cy + h - s * .06 - b); c.lineTo(cx - h + s * .06, cy + h - s * .06); c.closePath(); c.fill();
  c.fillStyle = lo; c.beginPath(); c.moveTo(cx + h - s * .06, cy - h + s * .06); c.lineTo(cx + h - s * .06, cy + h - s * .06); c.lineTo(cx - h + s * .06, cy + h - s * .06); c.lineTo(cx - h + s * .06 + b, cy + h - s * .06 - b); c.lineTo(cx + h - s * .06 - b, cy + h - s * .06 - b); c.lineTo(cx + h - s * .06 - b, cy - h + s * .06 + b); c.closePath(); c.fill();
  const i0 = s * .06 + b, g = c.createLinearGradient(0, cy - h + i0, 0, cy + h - i0); g.addColorStop(0, mid); g.addColorStop(1, lo); c.fillStyle = g; c.fillRect(cx - h + i0, cy - h + i0, s - 2 * i0, s - 2 * i0);
  if (n !== undefined && n !== null && n !== '') { const t = String(n); c.font = `900 ${t.length > 1 ? s * .42 : s * .56}px ${SQUARE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = s * .1; c.strokeStyle = SYS.ink; c.strokeText(t, cx, cy + s * .03); c.fillStyle = '#fff'; c.fillText(t, cx, cy + s * .03); }
  c.restore();
}
/** A generic delta-winged ship mark in a colour (not any ship from the game: a plain chevron). */
export function shipMark(c, cx, cy, s, col = SYS.red) {
  c.save(); c.lineJoin = 'round'; c.beginPath(); c.moveTo(cx, cy - s * .5); c.lineTo(cx + s * .42, cy + s * .42); c.lineTo(cx + s * .12, cy + s * .26); c.lineTo(cx, cy + s * .44); c.lineTo(cx - s * .12, cy + s * .26); c.lineTo(cx - s * .42, cy + s * .42); c.closePath();
  const g = c.createLinearGradient(cx - s * .4, cy - s * .5, cx + s * .4, cy + s * .4); g.addColorStop(0, '#fff'); g.addColorStop(.35, col); g.addColorStop(1, col); c.fillStyle = g; c.fill(); c.strokeStyle = SYS.ink; c.lineWidth = s * .05; c.stroke();
  c.beginPath(); c.moveTo(cx, cy - s * .2); c.lineTo(cx + s * .07, cy + s * .08); c.lineTo(cx - s * .07, cy + s * .08); c.closePath(); c.fillStyle = 'rgba(15,23,48,.75)'; c.fill(); c.restore();
}
/** A dark steel plate, as on the player select screen, with its lettering. */
export function plate(c, x, y, w, h, t, lit = false, size = 2.2) {
  c.save(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, lit ? '#2a3a66' : '#22304f'); g.addColorStop(1, SYS.plate); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.strokeStyle = lit ? SYS.teal : SYS.plateEdge; c.lineWidth = lit ? .35 : .22; c.strokeRect(x + .15, y + .15, w - .3, h - .3);
  if (t) { let f = size; c.font = `700 ${f}px ${SQUARE}`; while (c.measureText(t).width > w - 1.2 && f > 1.3) c.font = `700 ${f -= .05}px ${SQUARE}`; c.fillStyle = lit ? '#fff' : SYS.chrome; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x + w / 2, y + h / 2 + .1); }
  c.restore();
}
/** A picture set as the box back sets its screenshots: a thin steel frame with a teal edge. */
export function framed(c, im, x, y, w, h) {
  c.save(); c.fillStyle = SYS.plateEdge; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = SYS.ink; c.fillRect(x - .45, y - .45, w + .9, h + .9); if (im) cover(c, im, x, y, w, h);
  c.strokeStyle = 'rgba(60,198,194,.7)'; c.lineWidth = .15; c.strokeRect(x - .75, y - .75, w + 1.5, h + 1.5); c.restore();
}

// ---------- page furniture ----------
function band(c, pg, W, M) {
  const x = -BL.l, w = W + BL.l + BL.r; starfield(c, x, -BL.t, w, BAND + BL.t, { seed: 11 + (M.right ? 0 : 5) });
  c.fillStyle = SYS.teal; c.fillRect(x, BAND - .35, w, .35);
  const t = pg.title || ''; if (!t) return; const al = M.right ? 'right' : 'left', tx = M.right ? M.x1 : M.x;
  c.save(); c.font = `900 5px ${SQUARE}`; const tw = Math.min(M.w - 2, c.measureText(t.toUpperCase()).width); c.restore();
  const ty = pg.sub ? BAND - 4.6 : BAND - 3.1; titleText(c, t.toUpperCase(), tx, ty, 5, { align: al, maxW: M.w - 2 });
  const gx = M.right ? tx - tw - 15 : tx + tw + 3; if (tw + 15 < M.w) { slash(c, gx, ty - 3.4, 3, 3.6); gauge(c, gx + 4, ty - 2.6, 8, 1.8, .62); }
  if (pg.sub) { c.save(); c.font = `600 2px ${SMF}`; c.fillStyle = '#d8e4ff'; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(String(pg.sub), tx, BAND - 1.2, M.w - 4); c.restore(); }
}
function edge(c, W, H, idx) {
  const right = isRight(idx), x = right ? W - 4.1 : 4.1, y0 = BAND + 6, y1 = H - FOOT - 5;
  for (let y = y0, i = 0; y < y1; y += 6.4, i++) chip(c, x, y, 2.8, i % 8, 'blue');
}
function foot(c, W, H) {
  const x = -BL.l, w = W + BL.l + BL.r, y = H - FOOT; c.fillStyle = SYS.plate; c.fillRect(x, y, w, FOOT + BL.b);
  c.fillStyle = SYS.teal; c.fillRect(x, y, w, .35); c.fillStyle = 'rgba(134,173,255,.06)'; for (let yy = y + .8; yy < H + BL.b; yy += .9) c.fillRect(x, yy, w, .25);
}
/** The folio as an orange item with the page number, a charge gauge beside it. */
export function systemFolio(c, idx, W, H) {
  const right = isRight(idx), cy = H - 4.9, s = 4.4, cx = right ? W - 11 : 11;
  chip(c, cx, cy, s, idx + 1, 'orange'); gauge(c, right ? cx - s / 2 - 12 : cx + s / 2 + 2, cy - .8, 10, 1.6, ((idx * 37) % 10 + 2) / 12);
}
const furnish = (c, pg, W, H, M, idx) => { band(c, pg, W, M); foot(c, W, H); edge(c, W, H, idx); };

// ---------- glyphs ----------
function iconTile(kind, T, im) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  if (im) { c.fillStyle = SYS.plate; c.fillRect(0, 0, T, T); c.strokeStyle = SYS.plateEdge; c.lineWidth = .25; c.strokeRect(.15, .15, T - .3, T - .3); containC(c, im, .7, .7, T - 1.4, T - 1.4); return cv; }
  const [k, v] = kind.split(':');
  if (k === 'num') chip(c, T / 2, T / 2, T * .86, v, 'blue');
  else if (k === 'orange' || k === 'green' || k === 'grey') chip(c, T / 2, T / 2, T * .86, v, k);
  else if (k === 'power') chip(c, T / 2, T / 2, T * .86, 'P', 'blue');
  else if (k === 'box') chip(c, T / 2, T / 2, T * .86, '', 'blue');
  else if (k === 'ship') { c.fillStyle = SYS.plate; c.fillRect(0, 0, T, T); shipMark(c, T / 2, T / 2, T * .78, { red: SYS.red, blue: '#3a78ff', green: SYS.green, grey: '#a8b2c2' }[v] || v || SYS.red); }
  else chip(c, T / 2, T / 2, T * .86, '', 'grey');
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
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2.4 + (room - fh - capH - 3) * .3;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap); framed(c, im, x, top, fw, fh);
    if (caps[i]) { c.fillStyle = SYS.ink; c.font = `600 1.95px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i], fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 4 + j * 2.3)); } });
  return top + fh + capH + 2;
}

// ---------- scenes ----------
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
const split = s => { const p = String(s || '').split(':'); return [p[0].trim(), p.slice(1).join(':').trim()]; };
function panel(c, x, y, w, h, seed = 3) { starfield(c, x, y, w, h, { seed }); c.strokeStyle = SYS.plateEdge; c.lineWidth = .4; c.strokeRect(x + .2, y + .2, w - .4, h - .4); c.fillStyle = SYS.teal; c.fillRect(x, y, w, .35); }
function heading(c, t, x, y) { titleText(c, t.toUpperCase(), x, y, 2.5, { align: 'center' }); }
function note(c, t, x, y, w, lines = 2, col = '#fff') { c.save(); c.font = `600 1.8px ${SMF}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, t, w).slice(0, lines).forEach((l, j) => c.fillText(l, x, y + j * 2.05)); c.restore(); }
/** The eight numbered sub-weapon items, labelled, in two rows of four. */
export function chipsScene(c, pg, M, base) {
  const h = +pg.chipH || 40, y = base - h, steps = list(pg.chipSteps).slice(0, 8); panel(c, M.x, y, M.w, h, 5); if (pg.chipNote) heading(c, pg.chipNote, M.x + M.w / 2, y + 4.4);
  // two rows of four when there is height for it, otherwise one row of eight
  const cols = h >= 32 ? 4 : 8, q = (M.w - 4) / cols, rh = (h - 7) / 2, kind = pg.chipKind || 'orange';
  for (let i = 0; i < 8; i++) { const r = Math.floor(i / cols), cx = M.x + 2 + q * (i % cols + .5), top = cols === 8 ? y + 6.2 + (h - 23) * .4 : y + 6.4 + r * rh, [a, b] = split(steps[i]);
    chip(c, cx, top + 3.4, 5.6, i, kind);
    if (a) { c.save(); c.font = `700 1.9px ${SQUARE}`; c.fillStyle = SYS.chrome; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(a.toUpperCase().replace(/Α/g, 'α'), cx, top + 8.6, q - .8); c.restore(); }
    if (b) note(c, b, cx, top + 10.9, q - 1.2, cols === 8 ? 3 : 2, '#cfd9ee'); }
}
const SHIPCOL = [SYS.red, '#3a78ff', SYS.green, '#a8b2c2'];
/** The ships as coloured plates with a plain chevron each, labelled. */
export function shipsScene(c, pg, M, base) {
  const h = +pg.shipH || 30, y = base - h, steps = list(pg.shipSteps).slice(0, 4), cols = list(pg.shipCols); panel(c, M.x, y, M.w, h, 9); if (pg.shipNote) heading(c, pg.shipNote, M.x + M.w / 2, y + 4.4);
  const n = steps.length || 4, g = 2.4, pw = (M.w - 5 - g * (n - 1)) / n, py = y + 6.6;
  for (let i = 0; i < n; i++) { const px = M.x + 2.5 + i * (pw + g), [a, b] = split(steps[i]), col = cols[i] || SHIPCOL[i % 4];
    c.fillStyle = 'rgba(14,27,68,.75)'; c.fillRect(px, py, pw, h - 8.6); c.fillStyle = col; c.fillRect(px, py, pw, .5);
    shipMark(c, px + pw / 2, py + 5.2, 6.4, col); plate(c, px + .8, py + 9.2, pw - 1.6, 3.6, a.toUpperCase(), i === 0, 2);
    if (b) note(c, b, px + pw / 2, py + 15.4, pw - 1.4, 3, '#cfd9ee'); }
}
/** The charge gauge, filling in its steps, labelled. */
export function gaugeScene(c, pg, M, base) {
  const h = +pg.gaugeH || 22, y = base - h, steps = list(pg.gaugeSteps).slice(0, 3); panel(c, M.x, y, M.w, h, 13); if (pg.gaugeNote) heading(c, pg.gaugeNote, M.x + M.w / 2, y + 4.4);
  const n = steps.length || 3, q = (M.w - 6) / n, fills = [.5, 1, 1];
  for (let i = 0; i < n; i++) { const cx = M.x + 3 + q * (i + .5), [a, b] = split(steps[i]); gauge(c, cx - q * .32, y + 7.4, q * .64, 2.6, fills[i]);
    if (i === 2) { c.save(); c.globalAlpha = .55; c.fillStyle = '#dffffb'; c.fillRect(cx - q * .36, y + 7, q * .72, .25); c.fillRect(cx - q * .36, y + 10.3, q * .72, .25); c.restore(); }
    if (a) { c.save(); c.font = `700 2px ${SQUARE}`; c.fillStyle = SYS.teal; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(a.toUpperCase(), cx, y + 13.6, q - .6); c.restore(); }
    if (b) note(c, b, cx, y + 16.2, q - 1, 3, '#fff'); }
}
const SCENES = { chips: chipsScene, ships: shipsScene, gauge: gaugeScene }, SCENE_H = { chips: 40, ships: 30, gauge: 22 };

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
  const M = MG(idx, W); paper(c, W, H); const sc = SCENE_H[pg.scene] ? (+pg[pg.scene.replace(/s$/, '') + 'H'] || SCENE_H[pg.scene]) : 0, maxY = H - FOOT - 3;
  const r = flow(c, pg.body, M.x, TOP, M.w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') });
  const lim = BASE(H) - (sc ? sc + 1.5 : 0);
  if (!r.over) prints(c, pg, M, r.y, lim);
  if (sc && BASE(H) - r.y - 1.5 >= sc * .95) SCENES[pg.scene](c, pg, M, BASE(H));
  furnish(c, pg, W, H, M, idx); return r.over;
}
/** Back page: deep space, the title logo, the slogan over a red slash, the small print below. */
function pBack(c, pg, W, H) {
  const x = -BL.l, w = W + BL.l + BL.r; starfield(c, x, -BL.t, w, H + BL.t + BL.b, { seed: 21 });
  const art = PIMG['back:art']; let ay = H * .42;
  if (art) { const aw = W * .78, ah = Math.min(aw * art.height / art.width, H * .36), aw2 = ah * art.width / art.height; c.drawImage(art, (W - aw2) / 2, ay - ah / 2, aw2, ah); ay += ah / 2 + 7; }
  if (pg.line) { c.save(); c.font = `900 3.2px ${SQUARE}`; const ls = wrap(c, String(pg.line).toUpperCase(), W - 26); c.restore(); ls.forEach((l, i) => titleText(c, l, W / 2, ay + i * 4.6, 3.2, { align: 'center', maxW: W - 20 })); slash(c, W / 2 - 14, ay + (ls.length - 1) * 4.6 + 1.8, 28, .9); }
  const lb = 13, lx = W - 8 - lb, ly = H - 7 - lb, py = ly - 2.5;
  c.fillStyle = SYS.plate; c.fillRect(x, py, w, H - py + BL.b); c.fillStyle = SYS.teal; c.fillRect(x, py, w, .35);
  c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `600 2.2px ${SMF}`; c.fillText(B.serial || '', 8, H - 7);
  c.font = `400 1.85px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.4; ls.forEach((l, i) => c.fillText(l, 8, H - 7 - 3.6 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); c.strokeStyle = 'rgba(35,70,180,.28)'; c.lineWidth = .18;
  for (let y = 27; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M, idx);
}
export const SYSTEMTHEME = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
