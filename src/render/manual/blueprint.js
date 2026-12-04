// Blueprint theme for manuals (booklet setting theme: "blueprint"), drawn from the look of Gradius Gaiden's inlay: the
// four fighters as neon line drawings on a black ground ruled with a green grid, each fighter in its own colour (Vic
// Viper cyan, Lord British pink, Jade Knight green, Falchion β lavender), lettered in a square technical face. Pages
// are pale drafting paper ruled in blue under a black grid band with the page title in neon, pictures sit in black
// frames with a neon edge, and the folio is a cell of the game's power meter. Opt-in: books without a theme draw
// exactly as the prototype did, so the visual tests are untouched.
// Everything is drawn from generic shapes (grids, meter cells, capsules, shield glyphs): no logos and no game
// characters. The fighters' drawings come from the game's own inlay through manual.pages.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   tone: "cyan" | "pink" | "green" | "lavender"       the page's neon colour (otherwise the four take turns)
//   ship: true with manual.pages["<id>:wire"], shipName, gauge ("S|M|D|L|O|?"), gaugeNames, role
//                                                     a fighter's data panel above its entries
//   scene: "meter" with meter ("SPEED UP|MISSILE|…"), gauge (the cells' letters), meterEdit ("O|S|M|D|L|?"), meterNote, editNote
//                                                     the power meter and Gauge Edit, drawn at the foot
//   icons: one kind per entry, split by |: cell:<letter>, num:<n>, shield, force, guard, limit, capsule, blue, or img:<key>
//   footPrints (mm) on entries pages, p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps
import { B, PIMG, BL, SMF, INK, P, ACC, ACC2, MG, LS, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC, rr, dot } from '../images.js';
import { RENDER, flow } from './pages.js';

export const MONO = '"Share Tech Mono","Roboto Condensed",monospace', TECH = '"Share Tech",Archivo,sans-serif';
export const NEON = { cyan: '#3fc8f2', pink: '#f26bbb', green: '#79e08b', lavender: '#c8a8f2' };
const TONES = ['cyan', 'pink', 'green', 'lavender'], BLACK = '#05070b', GRID = 'rgba(80,190,100,.32)', ORANGE = '#f39a2b';
const BAND = 11.2, TOP = 19.5, FOOT = 7.4, BASE = H => H - FOOT - 2.2;
/** Upper case that keeps β as it is (its capital looks like a B). */
export const up = t => String(t).toUpperCase().replace(/Β/g, 'β');
const tone = (pg, idx) => NEON[pg && pg.tone] || NEON[TONES[(idx || 0) % 4]];

// ---------- grounds ----------
/** Black ground ruled with the inlay's green grid (step in mm), clipped to the rect. */
export function blackGrid(c, x, y, w, h, step = 4, col = GRID) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = BLACK; c.fillRect(x, y, w, h);
  c.strokeStyle = col; c.lineWidth = .12; c.beginPath();
  for (let X = Math.ceil(x / step) * step; X <= x + w; X += step) { c.moveTo(X, y); c.lineTo(X, y + h); }
  for (let Y = Math.ceil(y / step) * step; Y <= y + h; Y += step) { c.moveTo(x, Y); c.lineTo(x + w, Y); }
  c.stroke(); c.restore();
}
function paper(c, W, H) {
  const x = -BL.l, y = -BL.t, w = W + BL.l + BL.r, h = H + BL.t + BL.b; c.save(); c.fillStyle = '#f3f6f8'; c.fillRect(x, y, w, h);
  c.lineWidth = .06; c.strokeStyle = 'rgba(40,120,170,.13)'; c.beginPath();
  for (let X = 0; X <= W + BL.r; X += 2.5) { c.moveTo(X, y); c.lineTo(X, y + h); } for (let Y = 0; Y <= H + BL.b; Y += 2.5) { c.moveTo(x, Y); c.lineTo(x + w, Y); } c.stroke();
  c.lineWidth = .1; c.strokeStyle = 'rgba(40,120,170,.22)'; c.beginPath();
  for (let X = 0; X <= W + BL.r; X += 10) { c.moveTo(X, y); c.lineTo(X, y + h); } for (let Y = 0; Y <= H + BL.b; Y += 10) { c.moveTo(x, Y); c.lineTo(x + w, Y); } c.stroke();
  c.restore();
}
/** Neon text: a soft glow in the colour under a lighter core. */
export function neonText(c, t, x, y, col, size, { font = MONO, align = 'left', glow = .8, maxW } = {}) {
  c.save(); c.font = `400 ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.shadowColor = col; c.shadowBlur = glow; c.fillStyle = col; c.fillText(t, x, y, maxW); c.shadowBlur = 0; c.globalAlpha = .55; c.fillStyle = '#fff'; c.fillText(t, x, y, maxW); c.restore();
}
/** A power-meter cell: navy box with a light edge, its letter in white; lit cells turn orange. */
export function meterCell(c, x, y, w, h, t, lit, size) {
  c.save(); c.fillStyle = lit ? ORANGE : '#16245c'; c.fillRect(x, y, w, h); c.strokeStyle = lit ? '#ffe2a8' : '#7d8fd6'; c.lineWidth = .22; c.strokeRect(x + .11, y + .11, w - .22, h - .22);
  if (t) { c.font = `400 ${size || h * .62}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = lit ? '#2a1600' : '#fff'; c.fillText(t, x + w / 2, y + h / 2 + h * .04, w - .6); }
  c.restore();
}

// ---------- page furniture ----------
function band(c, pg, W, M, idx) {
  blackGrid(c, -BL.l, -BL.t, W + BL.l + BL.r, BAND + BL.t);
  const col = tone(pg, idx); c.fillStyle = col; c.fillRect(-BL.l, BAND, W + BL.l + BL.r, .35);
  const t = up(pg.title || ''); if (!t) return; let sz = 5; c.font = `400 ${sz}px ${MONO}`; LS(c, '.12px');
  while (c.measureText(t).width > M.w - 14 && sz > 3) c.font = `400 ${sz -= .1}px ${MONO}`;
  neonText(c, t, M.right ? M.x1 : M.x, BAND - 3.1, col, sz, { align: M.right ? 'right' : 'left' }); LS(c, '0px');
  // six meter cells on the far side of the band, the last one lit
  const cw = 1.9, g = .5, n = 6, tot = n * cw + (n - 1) * g, x0 = M.right ? M.x : M.x1 - tot;
  for (let i = 0; i < n; i++) meterCell(c, x0 + i * (cw + g), BAND - 5.2, cw, 2.2, '', i === (M.right ? 0 : n - 1));
}
function foot(c, W, H, pg, idx) {
  const y = H - FOOT; blackGrid(c, -BL.l, y, W + BL.l + BL.r, FOOT + BL.b); c.fillStyle = tone(pg, idx); c.fillRect(-BL.l, y - .3, W + BL.l + BL.r, .3);
}
export function blueprintFolio(c, idx, W, H) {
  const right = idx % 2 === 0, s = String(idx + 1).padStart(2, '0'), w = 7.6, h = 3.4, x = right ? W - 7 - w : 7, y = H - 3.7 - h;
  meterCell(c, x, y, w, h, s, true, 2.6);
}
const furnish = (c, pg, W, H, M, idx) => { band(c, pg, W, M, idx); foot(c, W, H, pg, idx); };

// ---------- glyphs ----------
function fighter(c, cx, cy, s, col) { // a plain arrowhead ship, pointing right
  c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(cx + s * .5, cy); c.lineTo(cx - s * .32, cy - s * .3); c.lineTo(cx - s * .16, cy); c.lineTo(cx - s * .32, cy + s * .3); c.closePath(); c.fill(); c.restore();
}
/** A power capsule: a rounded pill with a glint. */
export function capsule(c, cx, cy, s, col = '#e8402e') {
  c.save(); c.fillStyle = col; rr(c, cx - s * .42, cy - s * .27, s * .84, s * .54, s * .27); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = s * .06; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; rr(c, cx - s * .28, cy - s * .17, s * .3, s * .1, s * .05); c.fill(); c.restore();
}
function glyph(c, kind, cx, cy, s, col) {
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = s * .07; c.lineCap = 'round';
  if (kind === 'shield') { fighter(c, cx - s * .14, cy, s * .62, '#dfe7ff'); for (const dy of [-.15, .15]) { c.beginPath(); c.arc(cx + s * .3, cy + dy * s, s * .12, 0, P * 2); c.fill(); } }
  else if (kind === 'force') { fighter(c, cx, cy, s * .62, '#dfe7ff'); c.globalAlpha = .9; c.beginPath(); c.ellipse(cx, cy, s * .44, s * .3, 0, 0, P * 2); c.stroke(); }
  else if (kind === 'guard') { fighter(c, cx, cy, s * .62, '#dfe7ff'); for (const dy of [-1, 1]) { c.beginPath(); c.moveTo(cx - s * .34, cy + dy * s * .3); c.lineTo(cx + s * .34, cy + dy * s * .3); c.stroke(); c.fillRect(cx - s * .38, cy + dy * s * .3 - s * .05, s * .76, s * .1); } }
  else if (kind === 'limit') { c.beginPath(); c.arc(cx, cy + s * .04, s * .34, 0, P * 2); c.stroke(); c.fillRect(cx - s * .06, cy - s * .42, s * .12, s * .08);
    c.font = `400 ${s * .38}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('3', cx, cy + s * .06); }
  else if (kind === 'capsule') capsule(c, cx, cy, s * .9);
  else if (kind === 'blue') capsule(c, cx, cy, s * .9, '#3b6fe0');
  c.restore();
}
function iconTile(kind, T, im, col) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  blackGrid(c, 0, 0, T, T, T / 4); c.strokeStyle = col; c.lineWidth = .3; c.strokeRect(.15, .15, T - .3, T - .3);
  if (im) containC(c, im, .6, .6, T - 1.2, T - 1.2);
  else if (kind.startsWith('cell:')) meterCell(c, T * .2, T * .3, T * .6, T * .4, kind.slice(5), false, T * .26);
  else if (kind.startsWith('num:')) neonText(c, kind.slice(4).padStart(2, '0'), T / 2, T * .66, col, T * .46, { align: 'center' });
  else glyph(c, kind, T / 2, T / 2, T * .82, col);
  return cv;
}
function withIcons(pg, T, col, fn) {
  const kinds = String(pg.icons || '').split('|').map(t => t.trim()), saved = {};
  kinds.forEach((k2, i) => { if (!k2) return; const key = pg.id + ':' + i; saved[key] = PIMG[key];
    if (k2.startsWith('img:')) { const im = PIMG[k2.slice(4)]; if (im) PIMG[key] = iconTile('', T, im, col); } else PIMG[key] = iconTile(k2, T, null, col); });
  try { return fn(); } finally { for (const [key, v] of Object.entries(saved)) { if (v === undefined) delete PIMG[key]; else PIMG[key] = v; } }
}

// ---------- pictures ----------
/** A picture in a black frame with a neon edge. */
export function framed(c, im, x, y, w, h, col = NEON.cyan) { const e = .9; c.fillStyle = BLACK; c.fillRect(x - e, y - e, w + 2 * e, h + 2 * e); cover(c, im, x, y, w, h); c.strokeStyle = col; c.lineWidth = .3; c.strokeRect(x - e + .15, y - e + .15, w + 2 * e - .3, h + 2 * e - .3); }
function prints(c, pg, M, y, maxY, col) {
  const ims = ['p1', 'p2', 'p3'].map(q => PIMG[pg.id + ':' + q]).filter(Boolean); if (!ims.length) return y;
  const caps = String(pg.printCaps || '').split('|').map(t => t.trim()), n = ims.length, gap = 4.5, cs = 2, capH = caps.some(Boolean) ? 4.2 : 0;
  const room = maxY - y - 2, asp = +pg.printAspect || .75; let fw = Math.min((M.w - gap * (n - 1) - 2) / n, n === 1 ? M.w * .62 : 99), fh = fw * asp;
  if (fh + capH + 3 > room) { fh = room - capH - 3; fw = fh / asp; } if (fh < 13) return y;
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2 + (room - fh - capH - 3) * .3;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap); framed(c, im, x, top, fw, fh, col);
    if (caps[i]) { c.fillStyle = ACC2(); c.font = `400 ${cs}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i].toUpperCase(), fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 3.6 + j * 2.3)); } });
  return top + fh + capH + 2;
}

// ---------- scenes ----------
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
/** The power meter: six cells, a capsule lighting the next, and Gauge Edit moving a cell to the front. */
function meterScene(c, pg, M, base, col) {
  const names = list(pg.meter || 'SPEED UP|MISSILE|DOUBLE|LASER|OPTION|?'), g0 = list(pg.gauge), letters = names.map((n, i) => g0[i] || (n === '?' ? '?' : n[0])), edit = list(pg.meterEdit || ''), h = edit.length ? 27 : 15, y = base - h;
  blackGrid(c, M.x, y, M.w, h, 3); c.strokeStyle = col; c.lineWidth = .3; c.strokeRect(M.x + .15, y + .15, M.w - .3, h - .3);
  const n = names.length, cw = Math.min(11, (M.w - 22) / n), ch = 4.4, gx = M.x + 4, rowY = y + 3.6;
  if (pg.meterNote) neonText(c, String(pg.meterNote).toUpperCase(), gx, y + 2.9, col, 1.9);
  capsule(c, gx + 2, rowY + 4.4 + ch / 2, 3.4); c.strokeStyle = '#fff'; c.lineWidth = .2; c.beginPath(); c.moveTo(gx + 4.1, rowY + 4.4 + ch / 2); c.lineTo(gx + 6, rowY + 4.4 + ch / 2); c.stroke();
  const x0 = gx + 7.5; names.forEach((nm, i) => { const x = x0 + i * (cw + .7); meterCell(c, x, rowY + 4.4, cw, ch, letters[i], i === 1, 2.6);
    c.fillStyle = '#cfe0ff'; c.font = `400 1.45px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(nm, x + cw / 2, rowY + 4.4 + ch + 2, cw + .6); });
  if (!edit.length) return;
  const ey = rowY + 14.4; if (pg.editNote) neonText(c, String(pg.editNote).toUpperCase(), gx, ey + .4, col, 1.9);
  edit.forEach((t, i) => { const x = x0 + i * (cw + .7); meterCell(c, x, ey + 2, cw, ch, t, false, 2.6); });
  // the arrow from the option cell's old place to its new one
  const from = letters.indexOf(edit[0]), to = 0; if (from > 0) { const fx = x0 + from * (cw + .7) + cw / 2, tx = x0 + to * (cw + .7) + cw / 2, ay = ey + 2 + ch + 1.3;
    c.strokeStyle = ORANGE; c.lineWidth = .3; c.beginPath(); c.moveTo(fx, ay - 1); c.lineTo(fx, ay); c.lineTo(tx, ay); c.lineTo(tx, ay - 1); c.stroke();
    c.fillStyle = ORANGE; c.beginPath(); c.moveTo(tx - .7, ay - .9); c.lineTo(tx + .7, ay - .9); c.lineTo(tx, ay - 1.9); c.closePath(); c.fill(); }
}
const SCENES = { meter: meterScene }, SCENE_H = { meter: 15 };
const sceneH = pg => pg.scene === 'meter' ? (list(pg.meterEdit).length ? 27 : 15) : SCENE_H[pg.scene] || 0;

// ---------- the fighter panel ----------
function shipPanel(c, pg, M, y, h, col) {
  blackGrid(c, M.x, y, M.w, h, 3.2); c.strokeStyle = col; c.lineWidth = .3; c.strokeRect(M.x + .15, y + .15, M.w - .3, h - .3);
  const im = PIMG[pg.id + ':wire'], fw = M.w * .44; if (im) containC(c, im, M.x + 1.5, y + 1.5, fw - 3, h - 3);
  const tx = M.x + fw + 1.5, tw = M.x1 - tx - 2.5; let ty = y + 7.2;
  const nm = up(pg.shipName || pg.title || ''); let sz = 5.6; c.font = `400 ${sz}px ${MONO}`; while (c.measureText(nm).width > tw && sz > 3) c.font = `400 ${sz -= .1}px ${MONO}`;
  neonText(c, nm, tx, ty, col, sz, { glow: 1.1 }); ty += 2.8;
  if (pg.role) { c.font = `400 2.05px ${TECH}`; c.fillStyle = '#dfe9ff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; wrap(c, pg.role, tw).slice(0, 3).forEach(l => { ty += 2.6; c.fillText(l, tx, ty); }); }
  const g = list(pg.gauge || 'S|M|D|L|O|?'), gn = list(pg.gaugeNames || ''), n = g.length, cw = Math.min(5.2, (tw - (n - 1) * .5) / n), chh = 3.6, gy = y + h - 8.6;
  neonText(c, 'POWER METER', tx, gy - 1.2, col, 1.6, { glow: .4 });
  g.forEach((t, i) => { const x = tx + i * (cw + .5); meterCell(c, x, gy, cw, chh, t, false, 2.2); if (gn[i]) { c.save(); c.fillStyle = col; c.font = `400 1.2px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const w2 = gn[i].split(' '); w2.slice(0, 2).forEach((wd, j) => c.fillText(wd, x + cw / 2, gy + chh + 1.6 + j * 1.35, cw + .4)); c.restore(); } });
}

// ---------- pages ----------
const over = key => (c, pg, W, H, k, prev, idx) => {
  const M = MG(idx, W), col = tone(pg, idx); paper(c, W, H);
  const fp = key === 'entries' && +pg.footPrints ? +pg.footPrints : 0;
  if (fp) prints(c, pg, M, BASE(H) - fp - 4, BASE(H), col);
  let r;
  if (key === 'entries' && pg.ship) {
    // the fighter's panel on top; the entries start under it (the house layout is shifted down and its own header clipped off)
    const py = BAND + 3, ph = +pg.panelH || 40, y0 = py + ph + 3.5, d = y0 - 20; shipPanel(c, pg, M, py, ph, col);
    c.save(); c.beginPath(); c.rect(-BL.l, y0 - 1.2, W + BL.l + BL.r, H); c.clip(); c.translate(0, d);
    r = withIcons(pg, 11, col, () => RENDER.entries(c, pg, W, H - FOOT + 10 - d - fp, k, prev, idx)); c.restore();
  } else if (key === 'entries') r = withIcons(pg, 11, col, () => RENDER.entries(c, pg, W, H - FOOT + 9 - fp, k, prev, idx));
  else if (key === 'credits') r = pCredits(c, pg, W, H, M);
  else r = RENDER[key](c, pg, W, H - FOOT + 9.5, k, prev, idx);
  // cover the house header, then draw ours
  if (!(key === 'entries' && pg.ship)) { c.save(); c.beginPath(); c.rect(-BL.l, -BL.t, W + BL.l + BL.r, 14 + BL.t); c.clip(); paper(c, W, H); c.restore(); }
  furnish(c, pg, W, H, M, idx); return r;
};
function pText(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W), col = tone(pg, idx); paper(c, W, H); const sc = sceneH(pg), maxY = H - FOOT - 3;
  const r = flow(c, pg.body, M.x, TOP, M.w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') });
  const lim = BASE(H) - (sc ? sc + 1.5 : 0);
  if (!r.over) prints(c, pg, M, r.y, lim, col);
  if (sc && BASE(H) - r.y - 1.5 >= sc * .95) SCENES[pg.scene](c, pg, M, BASE(H), col);
  furnish(c, pg, W, H, M, idx); return r.over;
}
function pCredits(c, pg, W, H, M) {
  const rows = String(pg.body || '').split('\n').map(t => t.trim()).filter(Boolean).map(l => { const m = l.match(/^([^:]{1,60}):\s*(.+)$/); return m ? { role: m[1].toUpperCase(), name: m[2] } : { role: '', name: l }; });
  const top = TOP + 1, bot = H - FOOT - 4, gap = 5, cols = rows.length > 9 ? 2 : 1, cw = (M.w - gap * (cols - 1)) / cols;
  let f = 3, L = [], hs = [];
  const lay = f2 => { c.font = `600 ${f2}px ${SMF}`; const out = rows.map(e => ({ ...e, lines: wrap(c, e.name, cw) })), hh = out.map(e => (e.role ? f2 * .7 + 1 : 0) + e.lines.length * f2 * 1.22 + f2 * .7); return [out, hh]; };
  const split = hh => { const tot = hh.reduce((a, b) => a + b, 0); if (cols === 1) return [hh.length, tot]; let acc = 0, i = 0; while (i < hh.length && acc + hh[i] <= tot / 2 + .01) acc += hh[i++]; return [i, Math.max(acc, tot - acc)]; };
  let cut = rows.length, colH = 0; for (; f > 1.9; f -= .1) { [L, hs] = lay(f); [cut, colH] = split(hs); if (colH <= bot - top) break; }
  const y0 = top + Math.max(0, (bot - top - colH) / 2);
  L.forEach((e, i) => { const col = i < cut ? 0 : 1, x = M.x + col * (cw + gap) + cw / 2; let y = y0 + hs.slice(col ? cut : 0, i).reduce((a, b) => a + b, 0);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if (e.role) { c.fillStyle = ACC(); c.font = `400 ${f * .66}px ${MONO}`; LS(c, '.15px'); c.fillText(e.role, x, y + f * .6); LS(c, '0px'); y += f * .7 + 1; }
    c.fillStyle = INK; c.font = `600 ${f}px ${SMF}`; for (const l of e.lines) { c.fillText(l, x, y + f * .85); y += f * 1.22; } });
  return colH > bot - top + 1;
}
/** Back page: the inlay's fighters on their black grid (manual.pages["back:art"]), the small print under it. */
function pBack(c, pg, W, H) {
  blackGrid(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, 4);
  const art = PIMG['back:art'], ah = H * .74; if (art) { const s = Math.min((W + BL.l + BL.r) / art.width, (ah + BL.t) / art.height), dw = art.width * s, dh = art.height * s; c.drawImage(art, (W - dw) / 2, -BL.t, dw, dh); }
  c.fillStyle = NEON.cyan; c.fillRect(-BL.l, ah + .8, W + BL.l + BL.r, .3);
  const lb = 13, lx = W - 8 - lb, ly = H - 7 - lb; c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `400 2.2px ${MONO}`; c.fillText(B.serial || '', 8, H - 7);
  c.font = `400 1.85px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.4; ls.forEach((l, i) => c.fillText(l, 8, H - 7 - 3.6 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); c.strokeStyle = 'rgba(27,36,64,.35)'; c.lineWidth = .18;
  for (let y = 26; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M, idx);
}
export const BLUEPRINT = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
