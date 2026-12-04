// Raid theme for manuals (booklet setting theme: "raid"), drawn from Night Raid's own look: the red nebula of the
// Japanese inlay's story page, its widely spaced page title over a bracketed subtitle (【 】), the blue speed streaks
// of the front, the red and cyan glow of the title lettering, and the game's screen furniture: the green score
// thermometer down the side of the screen and the red WAVE gauge at its foot, with the bombs as green dots.
// Pages are pale silver (the disc is a silver print) with faint streaks, under a nebula title band; the thermometer
// runs down the outer edge and the folio is a WAVE gauge that fills as the book goes on. Opt-in: books without a
// theme draw exactly as the prototype did, so the visual tests are untouched.
// Everything is drawn from generic shapes: no logos and no game characters. The nebula comes from the game's own
// inlay (manual.pages["theme:nebula"], prepared by npm run prep:night-raid); without it the band is plain dark red.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   sub: "…"                                          the bracketed line under the page title
//   scene: "wave" with waveNote, waveSteps ("Charge|Launch|Chain")   the WAVE gauge filling, the wing launched and
//                                                     its chain from enemy to enemy, drawn at the foot
//   scene: "thermo" with thermoNote, thermoUp ("+4 each item caught"), thermoDown ("−5 each item missed")
//                                                     the score thermometer from −100 to +100
//   icons: one kind per entry, split by |: wing, chain, guard, gauge, item, power, bomb, plus, minus, zero, num:<n>,
//          or img:<key>
//   footPrints (mm) on entries pages, p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps
import { B, PIMG, BL, SMF, INK, P, ACC, MG, LS, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC } from '../images.js';
import { RENDER, flow, paged } from './pages.js';

export const TECH = '"Share Tech",Archivo,sans-serif', MONO = '"Share Tech Mono","Roboto Condensed",monospace';
export const RAID = { red: '#ff3b55', cyan: '#36d6ff', green: '#46e070', pink: '#ff8fb0', night: '#120712', silver: '#eceef2' };
const BAND = 13, TOP = 20.5, FOOT = 7.4, BASE = H => H - FOOT - 2.4;

// ---------- grounds ----------
/** The inlay's nebula over a rect (a different part of it per seed), darkened by shade. */
export function nebula(c, x, y, w, h, seed = 0, shade = .25) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#3a0d14'; c.fillRect(x, y, w, h);
  const im = PIMG && PIMG['theme:nebula'];
  if (im) { const s = Math.max(w / im.width, h / im.height) * 1.6, dw = im.width * s, dh = im.height * s, f = ((seed * .37) % 1 + 1) % 1, g = ((seed * .61) % 1 + 1) % 1;
    c.drawImage(im, x - (dw - w) * f, y - (dh - h) * g, dw, dh); }
  if (shade) { c.fillStyle = `rgba(14,4,10,${shade})`; c.fillRect(x, y, w, h); }
  c.restore();
}
/** Speed streaks: thin slanting lines, seeded so every render matches. */
function streaks(c, x, y, w, h, seed, cols, alpha = .1, n = 26) {
  let s = 1 + seed * 977; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const yy = y + r() * h, xx = x + r() * w * 1.2 - w * .1, L = 8 + r() * 30, lw = .12 + r() * .5;
    c.strokeStyle = cols[i % cols.length]; c.globalAlpha = alpha * (.4 + r() * .9); c.lineWidth = lw; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + L, yy - L * .12); c.stroke(); }
  c.restore();
}
function paper(c, W, H, idx) {
  const x = -BL.l, y = -BL.t, w = W + BL.l + BL.r, h = H + BL.t + BL.b; c.save(); c.fillStyle = RAID.silver; c.fillRect(x, y, w, h);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(120,130,170,.10)'); g.addColorStop(1, 'rgba(120,130,170,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  streaks(c, x, y, w, h, idx + 3, ['#5b7cff', '#36d6ff', '#a38cff'], .11, 30); c.restore();
}
/** Glowing text: the colour as a soft halo under a white core, like the title lettering. */
export function glowText(c, t, x, y, col, size, { font = TECH, align = 'left', glow = .9, maxW, weight = 400, core = '#fff' } = {}) {
  c.save(); c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.shadowColor = col; c.shadowBlur = glow; c.fillStyle = col; c.fillText(t, x, y, maxW); c.shadowBlur = 0; c.fillStyle = core; c.fillText(t, x, y, maxW); c.restore();
}
/** Spaced capitals, as the inlay sets STORY: the tracking shrinks to fit maxW. */
export function spaced(c, t, x, y, size, maxW, { align = 'left', col = '#fff', glow = RAID.red, track = .9 } = {}) {
  const T = String(t).toUpperCase(); let tr = size * track, sz = size;
  const width = () => { c.font = `400 ${sz}px ${TECH}`; return [...T].reduce((a, ch) => a + c.measureText(ch).width, 0) + tr * (T.length - 1); };
  while (width() > maxW && (tr > sz * .2 || sz > size * .6)) { if (tr > sz * .2) tr *= .9; else sz *= .96; }
  let cx = align === 'right' ? x - width() : align === 'center' ? x - width() / 2 : x;
  for (const ch of T) { glowText(c, ch, cx, y, glow, sz, { core: col, glow: .7 }); cx += c.measureText(ch).width + tr; }
}

// ---------- page furniture ----------
function band(c, pg, W, M, idx) {
  const x = -BL.l, w = W + BL.l + BL.r; nebula(c, x, -BL.t, w, BAND + BL.t, idx, .2);
  streaks(c, x, -BL.t, w, BAND + BL.t, idx + 11, ['#ffd0dc', '#ff7a90'], .22, 14);
  // the title lettering's two glows as a rule under the band
  const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, RAID.cyan); g.addColorStop(.5, '#fff'); g.addColorStop(1, RAID.red);
  c.fillStyle = g; c.fillRect(x, BAND, w, .32);
  const t = pg.title || ''; if (!t) return; const sub = pg.sub ? `【 ${pg.sub} 】` : '';
  const ty = sub ? BAND - 5.2 : BAND - 3.8; spaced(c, t, M.right ? M.x1 : M.x, ty, 4.4, M.w - 2, { align: M.right ? 'right' : 'left' });
  if (sub) { c.save(); c.font = `400 1.9px ${TECH}`; c.fillStyle = '#ffd5dd'; c.textAlign = M.right ? 'right' : 'left'; c.textBaseline = 'alphabetic'; LS(c, '.1px'); c.fillText(sub, M.right ? M.x1 + .6 : M.x - .6, BAND - 1.7); LS(c, '0px'); c.restore(); }
}
/** The score thermometer down the outer edge: a green line with ticks, its marker at this page's place in the book. */
function thermo(c, W, H, idx) {
  const right = idx % 2 === 0, x = right ? W - 3.6 : 3.6, y0 = BAND + 4, y1 = H - FOOT - 4, N = paged().length, f = N > 1 ? idx / (N - 1) : 0;
  c.save(); c.strokeStyle = RAID.green; c.lineWidth = .22; c.globalAlpha = .9; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
  c.lineWidth = .16; for (let i = 0; i <= 20; i++) { const y = y0 + (y1 - y0) * i / 20, l = i % 10 === 0 ? 1.4 : i % 5 === 0 ? 1 : .55; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (right ? -l : l), y); c.stroke(); }
  const my = y1 - (y1 - y0) * f; c.fillStyle = RAID.green; c.beginPath(); const d = right ? -1 : 1; c.moveTo(x, my); c.lineTo(x + d * 1.5, my - .8); c.lineTo(x + d * 1.5, my + .8); c.closePath(); c.fill();
  c.restore();
}
function foot(c, W, H, idx) {
  const x = -BL.l, w = W + BL.l + BL.r, y = H - FOOT; nebula(c, x, y, w, FOOT + BL.b, idx + 5, .45);
  const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, RAID.red); g.addColorStop(.5, '#fff'); g.addColorStop(1, RAID.cyan); c.fillStyle = g; c.fillRect(x, y - .3, w, .3);
}
/** The folio as the game's WAVE gauge: bombs as green dots, the gauge filling as the book goes on, the page number. */
export function raidFolio(c, idx, W, H) {
  const right = idx % 2 === 0, N = paged().length, f = N > 1 ? idx / (N - 1) : 0, gw = 15, gh = 1.5, y = H - 4.7 - gh / 2;
  const num = String(idx + 1).padStart(2, '0'); c.save();
  c.font = `400 2.5px ${MONO}`; const nw = c.measureText(num).width, lab = 'WAVE'; c.font = `400 1.45px ${MONO}`; const lw = c.measureText(lab).width;
  const total = 3 * 1.5 + 1 + lw + .8 + gw + 1.6 + nw, x0 = right ? W - 8 - total : 8; let x = x0;
  c.fillStyle = RAID.green; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + .55 + i * 1.5, y + gh / 2, .5, 0, P * 2); c.fill(); } x += 3 * 1.5 + 1;
  c.fillStyle = RAID.red; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(lab, x, y + gh / 2 + .1); x += lw + .8;
  c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x, y, gw, gh); c.fillStyle = RAID.red; c.fillRect(x, y, gw * Math.max(.06, f), gh);
  c.strokeStyle = '#ffb3c0'; c.lineWidth = .15; c.strokeRect(x, y, gw, gh); x += gw + 1.6;
  glowText(c, num, x, y + gh / 2 + .95, RAID.cyan, 2.5, { font: MONO, glow: .5 }); c.restore();
}
const furnish = (c, pg, W, H, M, idx) => { band(c, pg, W, M, idx); foot(c, W, H, idx); thermo(c, W, H, idx); };

// ---------- glyphs ----------
/** The ship's wing as a plain swept chevron, pointing up. */
function wing(c, cx, cy, s, col) { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(cx, cy - s * .5); c.lineTo(cx + s * .42, cy + s * .38); c.lineTo(cx, cy + s * .14); c.lineTo(cx - s * .42, cy + s * .38); c.closePath(); c.fill(); c.restore(); }
/** A score item: a small spinning diamond. */
export function item(c, cx, cy, s, col = RAID.cyan) { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(cx, cy - s * .5); c.lineTo(cx + s * .32, cy); c.lineTo(cx, cy + s * .5); c.lineTo(cx - s * .32, cy); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(cx, cy - s * .5); c.lineTo(cx + s * .32, cy); c.lineTo(cx, cy); c.closePath(); c.fill(); c.restore(); }
function enemy(c, cx, cy, s, col = '#9aa3c0') { c.save(); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = s * .06; c.beginPath(); for (let i = 0; i < 6; i++) { const a = P / 3 * i + P / 6; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * s * .45, cy + Math.sin(a) * s * .45); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
function burst(c, cx, cy, s, col = RAID.pink) { c.save(); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 16; i++) { const a = P / 8 * i, r = i % 2 ? s * .22 : s * .5; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, s * .14, 0, P * 2); c.fill(); c.restore(); }
function letter(c, t, cx, cy, s, col) { c.save(); c.font = `400 ${s * .6}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, cx, cy + s * .04); c.restore(); }
function glyph(c, kind, cx, cy, s, col) {
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = s * .07; c.lineCap = 'round';
  if (kind === 'wing') { wing(c, cx - s * .16, cy + s * .08, s * .5, '#dfe7ff'); wing(c, cx + s * .2, cy - s * .12, s * .38, col); }
  else if (kind === 'chain') { const pts = [[-.3, .22], [0, -.22], [.3, .16]]; c.setLineDash([s * .06, s * .05]); c.beginPath(); pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](cx + a * s, cy + b * s)); c.stroke(); c.setLineDash([]); pts.forEach(([a, b]) => burst(c, cx + a * s, cy + b * s, s * .3)); }
  else if (kind === 'guard') { wing(c, cx, cy + s * .04, s * .46, '#dfe7ff'); c.beginPath(); c.arc(cx, cy, s * .38, 0, P * 2); c.stroke(); }
  else if (kind === 'gauge') { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(cx - s * .38, cy - s * .08, s * .76, s * .16); c.fillStyle = RAID.red; c.fillRect(cx - s * .38, cy - s * .08, s * .5, s * .16); c.strokeStyle = '#ffb3c0'; c.lineWidth = s * .03; c.strokeRect(cx - s * .38, cy - s * .08, s * .76, s * .16); }
  else if (kind === 'item') { item(c, cx - s * .14, cy + s * .1, s * .34); item(c, cx + s * .16, cy - s * .12, s * .4); }
  else if (kind === 'power') letter(c, 'P', cx, cy, s, col);
  else if (kind === 'bomb') letter(c, 'B', cx, cy, s, RAID.green);
  else if (kind === 'plus') letter(c, '+', cx, cy, s * 1.3, RAID.green);
  else if (kind === 'minus') letter(c, '−', cx, cy, s * 1.3, RAID.red);
  else if (kind === 'zero') letter(c, '±0', cx, cy, s * .9, '#fff');
  else if (kind === 'enemy') enemy(c, cx, cy, s * .7);
  c.restore();
}
function iconTile(kind, T, im) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  nebula(c, 0, 0, T, T, kind.length, .35); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .2; c.strokeRect(.1, .1, T - .2, T - .2);
  if (im) containC(c, im, .6, .6, T - 1.2, T - 1.2);
  else if (kind.startsWith('num:')) glowText(c, kind.slice(4), T / 2, T * .7, RAID.cyan, T * .5, { font: MONO, align: 'center', glow: .6 });
  else glyph(c, kind, T / 2, T / 2, T * .82, RAID.cyan);
  return cv;
}
function withIcons(pg, T, fn) {
  const kinds = String(pg.icons || '').split('|').map(t => t.trim()), saved = {};
  kinds.forEach((k2, i) => { if (!k2) return; const key = pg.id + ':' + i; saved[key] = PIMG[key];
    if (k2.startsWith('img:')) { const im = PIMG[k2.slice(4)]; if (im) PIMG[key] = iconTile('', T, im); } else PIMG[key] = iconTile(k2, T, null); });
  try { return fn(); } finally { for (const [key, v] of Object.entries(saved)) { if (v === undefined) delete PIMG[key]; else PIMG[key] = v; } }
}

// ---------- pictures ----------
/** A picture as the game frames its screen: a thin light edge with cyan corner brackets. */
export function hudFrame(c, im, x, y, w, h, col = RAID.cyan) {
  c.fillStyle = RAID.night; c.fillRect(x - .5, y - .5, w + 1, h + 1); if (im) cover(c, im, x, y, w, h);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .15; c.strokeRect(x - .5, y - .5, w + 1, h + 1);
  const L = Math.min(3, w * .15), e = 1.1; c.strokeStyle = col; c.lineWidth = .35; c.beginPath();
  for (const [px, py, dx, dy] of [[x - e, y - e, 1, 1], [x + w + e, y - e, -1, 1], [x - e, y + h + e, 1, -1], [x + w + e, y + h + e, -1, -1]]) { c.moveTo(px + dx * L, py); c.lineTo(px, py); c.lineTo(px, py + dy * L); }
  c.stroke();
}
function prints(c, pg, M, y, maxY) {
  const ims = ['p1', 'p2', 'p3'].map(q => PIMG[pg.id + ':' + q]).filter(Boolean); if (!ims.length) return y;
  const caps = String(pg.printCaps || '').split('|').map(t => t.trim()), n = ims.length, gap = 5, capH = caps.some(Boolean) ? 4.4 : 0;
  const room = maxY - y - 2, asp = +pg.printAspect || .75; let fw = Math.min((M.w - gap * (n - 1) - 3) / n, n === 1 ? M.w * .62 : 99), fh = fw * asp;
  if (fh + capH + 3 > room) { fh = room - capH - 3; fw = fh / asp; } if (fh < 13) return y;
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2.2 + (room - fh - capH - 3) * .3;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap); hudFrame(c, im, x, top, fw, fh);
    if (caps[i]) { c.fillStyle = '#7a2638'; c.font = `400 1.9px ${TECH}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; LS(c, '.12px'); wrap(c, caps[i].toUpperCase(), fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 3.8 + j * 2.3)); LS(c, '0px'); } });
  return top + fh + capH + 2;
}

// ---------- scenes ----------
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
function panel(c, M, y, h) { if (M.glass) { c.fillStyle = 'rgba(12,4,12,.72)'; c.fillRect(M.x, y, M.w, h); } else nebula(c, M.x, y, M.w, h, 7, .5); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .18; c.strokeRect(M.x + .1, y + .1, M.w - .2, h - .2); }
function note(c, t, x, y) { if (t) glowText(c, String(t).toUpperCase(), x, y, RAID.red, 1.9, { font: MONO, glow: .5 }); }
/** WAVE: the gauge filling, the wing leaving the ship, and its chain from enemy to enemy with the hit count. */
export function waveScene(c, pg, M, base) {
  const h = +pg.waveH || 30, y = base - h, steps = list(pg.waveSteps || 'Charge|Launch|Chain'); panel(c, M, y, h); note(c, pg.waveNote, M.x + 3, y + 3.6);
  const cw = (M.w - 6) / 3, cy = y + h * .52;
  // 1: gauge filling in three stages
  { const x = M.x + 3 + cw / 2; const st = Math.min(3.6, h * .13); for (let i = 0; i < 3; i++) { const gy = cy - st * 1.4 + i * st, f = [.35, .7, 1][i]; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x - 9, gy, 18, 1.6); c.fillStyle = RAID.red; c.fillRect(x - 9, gy, 18 * f, 1.6); c.strokeStyle = '#ffb3c0'; c.lineWidth = .15; c.strokeRect(x - 9, gy, 18, 1.6); }
    glowText(c, 'MAX', M.x + 3 + cw / 2 + 10.4, cy + st * .6 + 1.4, RAID.red, 1.8, { font: MONO, glow: .4 }); }
  // 2: the wing leaving the ship towards an enemy
  { const x = M.x + 3 + cw * 1.5; wing(c, x - 4, cy + 4, 4.2, '#dfe7ff'); c.strokeStyle = RAID.cyan; c.lineWidth = .25; c.setLineDash([.6, .5]); c.beginPath(); c.moveTo(x - 3.2, cy + 1.4); c.quadraticCurveTo(x, cy - 4, x + 4, cy - 4.6); c.stroke(); c.setLineDash([]);
    wing(c, x + .4, cy - 2.6, 2.8, RAID.cyan); enemy(c, x + 5.2, cy - 5.2, 3.2); }
  // 3: the chain, with a hit counter
  { const x = M.x + 3 + cw * 2.5, pts = [[-7, 3], [-2.5, -3.5], [2, 2], [6.5, -4]]; c.strokeStyle = RAID.cyan; c.lineWidth = .25; c.setLineDash([.6, .5]); c.beginPath(); pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a, cy + b)); c.stroke(); c.setLineDash([]);
    pts.forEach(([a, b]) => burst(c, x + a, cy + b, 3.2)); glowText(c, '4 HIT', x + 9.6, cy - 4, RAID.pink, 2, { font: MONO, align: 'left', glow: .5 }); }
  steps.forEach((t, i) => { const x = M.x + 3 + cw * (i + .5); c.fillStyle = '#fff'; c.font = `400 1.9px ${TECH}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; LS(c, '.18px'); c.fillText(`${i + 1}  ${t.toUpperCase()}`, x, y + h - 3); LS(c, '0px');
    if (i < 2) { c.fillStyle = 'rgba(255,255,255,.6)'; const ax = M.x + 3 + cw * (i + 1); c.beginPath(); c.moveTo(ax - .8, cy - 1.2); c.lineTo(ax + .8, cy); c.lineTo(ax - .8, cy + 1.2); c.closePath(); c.fill(); } });
}
/** The score thermometer, laid on its side: −100 to +100, items raising it and missed items lowering it. */
function thermoScene(c, pg, M, base) {
  const h = 24, y = base - h; panel(c, M, y, h); note(c, pg.thermoNote, M.x + 3, y + 3.6);
  const x0 = M.x + 8, x1 = M.x1 - 8, ly = y + 12, X = v => x0 + (x1 - x0) * (v + 100) / 200;
  c.strokeStyle = RAID.green; c.lineWidth = .3; c.beginPath(); c.moveTo(x0, ly); c.lineTo(x1, ly); c.stroke();
  c.font = `400 1.6px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (let v = -100; v <= 100; v += 10) { const l = v % 50 === 0 ? 1.6 : .8; c.lineWidth = .16; c.beginPath(); c.moveTo(X(v), ly - l); c.lineTo(X(v), ly); c.stroke(); if (v % 50 === 0) { c.fillStyle = v ? (v > 0 ? RAID.green : RAID.red) : '#fff'; c.fillText((v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), X(v), ly + 3); } }
  // the fill from zero to a sample reading
  const v0 = 36; c.fillStyle = RAID.green; c.globalAlpha = .8; c.fillRect(X(0), ly - .5, X(v0) - X(0), 1); c.globalAlpha = 1;
  item(c, X(v0), ly - 3, 2.2);
  const up = pg.thermoUp, dn = pg.thermoDown; c.font = `400 1.95px ${TECH}`; c.textBaseline = 'alphabetic';
  if (up) { c.fillStyle = RAID.green; c.textAlign = 'right'; c.fillText(String(up).toUpperCase(), x1, y + h - 3); }
  if (dn) { c.fillStyle = '#ff8b9b'; c.textAlign = 'left'; c.fillText(String(dn).toUpperCase(), x0, y + h - 3); }
}
const SCENES = { wave: waveScene, thermo: thermoScene }, SCENE_H = { wave: 30, thermo: 24 };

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
/** Back page: the nebula full bleed with the story's closing line spaced across it, the small print at the foot. */
function pBack(c, pg, W, H) {
  nebula(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, 2, .12);
  streaks(c, -BL.l, -BL.t, W + BL.l + BL.r, H * .7, 9, ['#ffd0dc', '#ff7a90', '#36d6ff'], .25, 26);
  const art = PIMG['back:art']; if (art) { const w = W * .7, h = w * art.height / art.width; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 2; c.drawImage(art, (W - w) / 2, H * .3 - h / 2, w, h); c.restore(); }
  if (pg.line) { c.save(); c.font = `400 2.4px ${TECH}`; c.fillStyle = '#ffe4ea'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; LS(c, '.5px'); wrap(c, String(pg.line), W - 30).forEach((l, i) => c.fillText(l, W / 2, H * .56 + i * 3.6)); LS(c, '0px'); c.restore(); }
  const lb = 13, lx = W - 8 - lb, ly = H - 7 - lb; c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `400 2.2px ${MONO}`; c.fillText(B.serial || '', 8, H - 7);
  c.font = `400 1.85px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.4; ls.forEach((l, i) => c.fillText(l, 8, H - 7 - 3.6 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H, idx); c.strokeStyle = 'rgba(122,38,56,.3)'; c.lineWidth = .18;
  for (let y = 27; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M, idx);
}
export const RAIDTHEME = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
