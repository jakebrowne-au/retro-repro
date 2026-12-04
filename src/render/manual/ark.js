// Ark theme for manuals (booklet setting theme: "ark"), drawn from the look of Linda Cube Again: the game speaks in
// speckled grey granite windows with a light bevelled frame and white text, its menu headings sit on green bevelled
// buttons, and its packaging is a flat red ground. Pages are pale granite paper under a granite title bar with the page
// title on a green button, pictures sit in granite frames, and the foot is a granite strip with the folio on a small
// button. Opt-in: books without a theme draw exactly as the prototype did, so the visual tests are untouched.
// Everything is drawn from generic shapes (stone texture, bevels, seasons, ♂ and ♀, paw prints, tents): no logos and
// no game characters; pictures come from the game's own art files through manual.pages.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   scene: "seasons" | "quota" | "battle"            an illustrated strip at the foot, left out if the copy needs the room
//   years: "1991|1999", seasons: "Spring|Summer|Autumn|Winter", yearsNote   the seasons timeline
//   quota: "Merry Xmas:30|Happy Child:50|Astro Ark:100", quotaNote          the scenarios' animal quotas
//   blocks: "Front|Right|Back|Left", party: "Ken|Linda|Dog|Dog", blocksNote  the four-block battle field
//   icons: one kind per entry, split by |: paw, tent, meat, coin, plane, crate, mars, venus, ark, season, or img:<key>
//   screen: "label@x,y;…" with manual.pages["<id>:screen"], screenTitle      a screenshot with callouts
//   p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps            granite-framed prints under the copy
import { B, PIMG, BL, SF, SMF, INK, P, ACC, ACC2, MG, LS, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC, rr, dot } from '../images.js';
import { RENDER, flow } from './pages.js';

export const PAPER = '#ecebe6';
const NAVY = '#26244e', BTN = ['#3f8f3a', '#1d5b1f', '#0e3a12'], TOP = 19.5, FOOT = 5.4, BASE = H => H - FOOT - 2.4;

// ---------- granite ----------
const TILES = {};
/** A 256 px speckled stone tile, built once per tone with a fixed seed so every render matches. */
function tile(tone) {
  if (TILES[tone]) return TILES[tone];
  const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d');
  const T = tone === 'paper' ? { base: [236, 235, 230], lo: [214, 212, 205], hi: [248, 247, 243], k: .55 }
    : tone === 'dark' ? { base: [92, 92, 90], lo: [62, 62, 61], hi: [128, 128, 124], k: 1 }
      : { base: [128, 128, 125], lo: [88, 88, 86], hi: [170, 170, 165], k: 1 };
  const id = x.createImageData(n, n), d = id.data; let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // soft value noise (two octaves, wrapping) under the speckle
  const grid = g => { const v = []; for (let i = 0; i < g * g; i++) v.push(rnd()); return (X, Y) => { const gx = X / n * g, gy = Y / n * g, x0 = Math.floor(gx), y0 = Math.floor(gy), tx = gx - x0, ty = gy - y0,
    a = v[(y0 % g) * g + x0 % g], b = v[(y0 % g) * g + (x0 + 1) % g], c2 = v[((y0 + 1) % g) * g + x0 % g], e = v[((y0 + 1) % g) * g + (x0 + 1) % g], sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    return (a * (1 - sx) + b * sx) * (1 - sy) + (c2 * (1 - sx) + e * sx) * sy; }; };
  const n1 = grid(8), n2 = grid(32);
  for (let y = 0; y < n; y++) for (let X = 0; X < n; X++) { const v = (n1(X, y) - .5) * .7 + (n2(X, y) - .5) * .5, i = (y * n + X) * 4;
    for (let k = 0; k < 3; k++) d[i + k] = T.base[k] + v * 34 * T.k; d[i + 3] = 255; }
  // speckle: small dark and light grains, a few two-pixel flecks
  for (let j = 0; j < n * n * .22; j++) { const X = (rnd() * n) | 0, y = (rnd() * n) | 0, c2 = rnd() < .5 ? T.lo : T.hi, a = .35 + rnd() * .5, sz = rnd() < .15 ? 2 : 1;
    for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) { const i = (((y + dy) % n) * n + (X + dx) % n) * 4; for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * (1 - a) + c2[k] * a; } }
  x.putImageData(id, 0, 0); return (TILES[tone] = cv);
}
/** Fills the current path (or the rect) with granite. scale: millimetres per tile. */
export function granite(c, x, y, w, h, tone = 'window', scale = 16) {
  const pat = c.createPattern(tile(tone), 'repeat'); if (pat.setTransform) pat.setTransform(new DOMMatrix([scale / 256, 0, 0, scale / 256, 0, 0]));
  c.save(); c.fillStyle = pat; c.fillRect(x, y, w, h); c.restore();
}
/** The game's window: granite with a light double frame and a dark inner shadow. Returns the inner box. */
export function stone(c, x, y, w, h, { tone = 'window', edge = .55, shadow = true } = {}) {
  c.save();
  if (shadow) { c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = .9; c.shadowOffsetY = .35; c.fillStyle = '#777'; c.fillRect(x, y, w, h); }
  c.restore();
  granite(c, x, y, w, h, tone);
  c.save(); const e = edge;
  c.strokeStyle = '#d9d8d2'; c.lineWidth = e; c.strokeRect(x + e / 2, y + e / 2, w - e, h - e);
  c.strokeStyle = '#8d8c87'; c.lineWidth = e * .35; c.strokeRect(x + e * 1.05, y + e * 1.05, w - e * 2.1, h - e * 2.1);
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = e * .45; c.beginPath(); c.moveTo(x + e * 1.4, y + h - e * 1.4); c.lineTo(x + e * 1.4, y + e * 1.4); c.lineTo(x + w - e * 1.4, y + e * 1.4); c.stroke();
  c.strokeStyle = '#4b4a47'; c.lineWidth = .12; c.strokeRect(x, y, w, h); c.restore();
  return { x: x + e * 2, y: y + e * 2, w: w - e * 4, h: h - e * 4 };
}
/** The menu heading button: green, light bevel, white lettering. */
export function button(c, x, y, w, h, t, size) {
  c.save(); c.fillStyle = '#d6d5cf'; c.fillRect(x, y, w, h); c.fillStyle = '#6f6e6a'; c.fillRect(x + .35, y + .35, w - .35, h - .35);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, BTN[0]); g.addColorStop(.55, BTN[1]); g.addColorStop(1, BTN[2]);
  c.fillStyle = g; c.fillRect(x + .5, y + .5, w - 1, h - 1);
  // the game's buttons carry faint vertical streaks
  c.globalAlpha = .12; c.fillStyle = '#fff'; for (let i = 0, s = 5; i < (w - 1) / .7; i++) { s = (s * 9301 + 49297) % 233280; if (s % 3) continue; c.fillRect(x + .6 + i * .7, y + .6, .25, h - 1.2); } c.globalAlpha = 1;
  if (t) { c.font = `700 ${size}px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillText(t, x + w / 2 + .18, y + h / 2 + .38); c.fillStyle = '#fff'; c.fillText(t, x + w / 2, y + h / 2 + .2); }
  c.restore();
}
/** White text with the game's dark drop shadow. */
export function sayText(c, t, x, y, maxW) { c.save(); c.fillStyle = 'rgba(0,0,0,.7)'; c.fillText(t, x + .2, y + .22, maxW); c.fillStyle = '#fff'; c.fillText(t, x, y, maxW); c.restore(); }

// ---------- page furniture ----------
function paper(c, W, H) { granite(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, 'paper', 22); }
function topBar(c, W) {
  const h = 9.6; granite(c, -BL.l, -BL.t, W + BL.l + BL.r, h + BL.t, 'window');
  c.fillStyle = '#d9d8d2'; c.fillRect(-BL.l, h - .9, W + BL.l + BL.r, .5); c.fillStyle = '#4b4a47'; c.fillRect(-BL.l, h - .4, W + BL.l + BL.r, .4);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-BL.l, h, W + BL.l + BL.r, .8);
}
function header(c, pg, W, M) {
  const t = String(pg.title || ''); if (!t) return; let sz = 4; c.font = `700 ${sz}px ${SMF}`;
  while (c.measureText(t).width > M.w * .8 - 7 && sz > 2.6) c.font = `700 ${sz -= .1}px ${SMF}`;
  const w = c.measureText(t).width + 8, h = 7.4, x = M.right ? M.x1 - w : M.x; button(c, x, 5.6, w, h, t, sz);
}
function foot(c, W, H) {
  const y = H - FOOT; granite(c, -BL.l, y, W + BL.l + BL.r, FOOT + BL.b, 'window');
  c.fillStyle = '#4b4a47'; c.fillRect(-BL.l, y, W + BL.l + BL.r, .3); c.fillStyle = '#d9d8d2'; c.fillRect(-BL.l, y + .3, W + BL.l + BL.r, .4);
}
export function arkFolio(c, idx, W, H) {
  const right = idx % 2 === 0, s = String(idx + 1), w = 8.4, h = 4.2, x = right ? W - 7 - w : 7, y = H - 2.6 - h;
  button(c, x, y, w, h, s, 2.5);
}
const furnish = (c, pg, W, H, M) => { topBar(c, W); header(c, pg, W, M); foot(c, W, H); };

// ---------- doodles ----------
function sym(c, kind, cx, cy, s, col) {
  const r = s * .28; c.save(); c.strokeStyle = col; c.lineWidth = s * .1; c.lineCap = 'round'; c.beginPath();
  if (kind === 'mars') { const ox = cx - s * .08, oy = cy + s * .08; c.arc(ox, oy, r, 0, P * 2); c.moveTo(ox + r * .7, oy - r * .7); c.lineTo(cx + s * .34, cy - s * .34); c.moveTo(cx + s * .12, cy - s * .36); c.lineTo(cx + s * .36, cy - s * .36); c.lineTo(cx + s * .36, cy - s * .12); }
  else { const oy = cy - s * .1; c.arc(cx, oy, r, 0, P * 2); c.moveTo(cx, oy + r); c.lineTo(cx, cy + s * .42); c.moveTo(cx - s * .15, cy + s * .28); c.lineTo(cx + s * .15, cy + s * .28); }
  c.stroke(); c.restore();
}
function paw(c, cx, cy, s, col) { c.save(); c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy + s * .14, s * .24, s * .2, 0, 0, P * 2); c.fill();
  for (const [dx, dy, a] of [[-.27, -.12, -.3], [-.1, -.28, -.1], [.1, -.28, .1], [.27, -.12, .3]]) { c.beginPath(); c.ellipse(cx + dx * s, cy + dy * s, s * .085, s * .11, a, 0, P * 2); c.fill(); } c.restore(); }
function tent(c, cx, cy, s, col) { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(cx, cy - s * .36); c.lineTo(cx + s * .42, cy + s * .3); c.lineTo(cx - s * .42, cy + s * .3); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(cx, cy - s * .1); c.lineTo(cx + s * .12, cy + s * .3); c.lineTo(cx - s * .12, cy + s * .3); c.closePath(); c.fill();
  c.strokeStyle = col; c.lineWidth = s * .05; c.beginPath(); c.moveTo(cx - s * .5, cy + s * .3); c.lineTo(cx + s * .5, cy + s * .3); c.stroke(); c.restore(); }
function meat(c, cx, cy, s, col) { c.save(); c.translate(cx, cy); c.rotate(-.6); c.fillStyle = '#f2ece0'; c.fillRect(s * .12, -s * .045, s * .3, s * .09); dot(c, s * .44, -s * .06, s * .06); dot(c, s * .44, s * .06, s * .06);
  c.fillStyle = col; c.beginPath(); c.ellipse(-s * .08, 0, s * .26, s * .2, 0, 0, P * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-s * .14, -s * .05, s * .1, s * .06, 0, 0, P * 2); c.fill(); c.restore(); }
function coin(c, cx, cy, s, col) { c.save(); c.fillStyle = col; dot(c, cx, cy, s * .34); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = s * .04; c.beginPath(); c.arc(cx, cy, s * .26, 0, P * 2); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.55)'; c.font = `800 ${s * .36}px ${SF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('G', cx, cy + s * .02); c.restore(); }
function plane(c, cx, cy, s, col) { c.save(); c.translate(cx, cy); c.rotate(-.5); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, s * .42, s * .07, 0, 0, P * 2); c.fill();
  c.beginPath(); c.moveTo(-s * .05, 0); c.lineTo(-s * .2, -s * .38); c.lineTo(-s * .08, -s * .38); c.lineTo(s * .16, 0); c.lineTo(-s * .08, s * .38); c.lineTo(-s * .2, s * .38); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-s * .32, 0); c.lineTo(-s * .42, -s * .16); c.lineTo(-s * .36, -s * .16); c.lineTo(-s * .26, 0); c.lineTo(-s * .36, s * .16); c.lineTo(-s * .42, s * .16); c.closePath(); c.fill(); c.restore(); }
function crate(c, cx, cy, s, col) { c.save(); const w = s * .7; c.fillStyle = col; c.fillRect(cx - w / 2, cy - w / 2, w, w); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = s * .05;
  c.strokeRect(cx - w / 2, cy - w / 2, w, w); c.beginPath(); c.moveTo(cx - w / 2, cy - w / 2); c.lineTo(cx + w / 2, cy + w / 2); c.moveTo(cx + w / 2, cy - w / 2); c.lineTo(cx - w / 2, cy + w / 2); c.stroke(); c.restore(); }
function boat(c, cx, cy, s, col) { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(cx - s * .45, cy); c.lineTo(cx + s * .45, cy); c.lineTo(cx + s * .32, cy + s * .26); c.lineTo(cx - s * .32, cy + s * .26); c.closePath(); c.fill();
  c.fillRect(cx - s * .26, cy - s * .2, s * .52, s * .18); c.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 3; i++) dot(c, cx - s * .16 + i * s * .16, cy - s * .11, s * .04); c.restore(); }
function season(c, cx, cy, s) { const cols = ['#9bd06a', '#f2c641', '#d9783a', '#cfe3f0']; c.save(); for (let i = 0; i < 4; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, s * .36, -P / 2 + i * P / 2, i * P / 2); c.closePath(); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = s * .04; c.beginPath(); c.arc(cx, cy, s * .36, 0, P * 2); c.stroke(); c.restore(); }
/** Doodle by kind, centred, s mm across. */
export function doodle(c, kind, cx, cy, s, col = '#f4f2ec') {
  if (kind === 'mars') sym(c, 'mars', cx, cy, s, '#7fb7ff'); else if (kind === 'venus') sym(c, 'venus', cx, cy, s, '#ff8fa8');
  else if (kind === 'paw') paw(c, cx, cy, s, col); else if (kind === 'tent') tent(c, cx, cy, s, col); else if (kind === 'meat') meat(c, cx, cy, s, '#c4473a');
  else if (kind === 'coin') coin(c, cx, cy, s, '#e9c04a'); else if (kind === 'plane') plane(c, cx, cy, s, col); else if (kind === 'crate') crate(c, cx, cy, s, '#b98a52');
  else if (kind === 'ark') boat(c, cx, cy, s, col); else if (kind === 'season') season(c, cx, cy, s);
}

// ---------- scenes ----------
const lines = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
function label(c, t, x, y, size = 2, col = ACC2(), align = 'center', w = 700) { c.fillStyle = col; c.font = `${w} ${size}px ${SMF}`; LS(c, '.1px'); c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); LS(c, '0px'); }
/** The eight-year clock: a granite bar of years, four season cells to a year, ending at the meteor. */
function seasonsScene(c, pg, x0, x1, base) {
  const [ya, yb] = lines(pg.years || '1991|1999').map(Number), n = Math.max(1, yb - ya), sn = lines(pg.seasons || 'Spring|Summer|Autumn|Winter'), cols = ['#9bd06a', '#f2c641', '#d9783a', '#cfe3f0'];
  const mx = 9, w = x1 - x0 - mx, cw = w / n, h = 5.6, y = base - h - 6.6;
  if (pg.yearsNote) label(c, String(pg.yearsNote).toUpperCase(), x0, y - 2.2, 1.9, ACC2(), 'left');
  const box = stone(c, x0, y, w, h, { edge: .4 });
  for (let i = 0; i < n; i++) { for (let q = 0; q < 4; q++) { c.fillStyle = cols[q]; c.globalAlpha = .9; c.fillRect(box.x + i * box.w / n + q * box.w / n / 4 + .15, box.y + .3, box.w / n / 4 - .3, box.h - .6); c.globalAlpha = 1; }
    c.fillStyle = '#26244e'; c.font = `700 1.8px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(String(ya + i), x0 + (i + .5) * cw, base - 3.6); }
  // the meteor at the end of the bar
  const mcx = x1 - 3.6, mcy = y + h / 2; c.save(); const g = c.createLinearGradient(mcx - 7, mcy - 3, mcx, mcy); g.addColorStop(0, 'rgba(232,90,40,0)'); g.addColorStop(1, 'rgba(232,90,40,.9)');
  c.fillStyle = g; c.beginPath(); c.moveTo(mcx - 8, mcy - 3.4); c.lineTo(mcx, mcy - 2); c.lineTo(mcx, mcy + 2); c.closePath(); c.fill();
  c.fillStyle = '#5a4b43'; dot(c, mcx, mcy, 2.3); c.fillStyle = '#3b302b'; dot(c, mcx - .7, mcy - .5, .5); dot(c, mcx + .6, mcy + .6, .4); c.restore();
  c.fillStyle = ACC(); c.font = `800 1.8px ${SMF}`; c.textAlign = 'center'; c.fillText(String(yb), mcx, base - 3.6);
  // season key
  let kx = x0; c.font = `600 1.75px ${SMF}`; c.textAlign = 'left';
  sn.forEach((t, q) => { c.fillStyle = cols[q]; c.fillRect(kx, base - 1.3, 1.6, 1.6); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .1; c.strokeRect(kx, base - 1.3, 1.6, 1.6); c.fillStyle = INK; c.fillText(t, kx + 2.2, base + .1); kx += c.measureText(t).width + 5.5; });
}
/** The ark's quotas: a granite panel per scenario with ♂ ♀ and the number of species to register. */
function quotaScene(c, pg, x0, x1, base) {
  const q = lines(pg.quota || '').map(t => { const [a, b] = t.split(':'); return { name: (a || '').trim(), n: (b || '').trim() }; }); if (!q.length) return;
  const g = 3, w = (x1 - x0 - g * (q.length - 1)) / q.length, h = 15, y = base - h;
  if (pg.quotaNote) label(c, String(pg.quotaNote).toUpperCase(), x0, y - 2, 1.9, ACC2(), 'left');
  q.forEach((e, i) => { const x = x0 + i * (w + g), b = stone(c, x, y, w, h, { edge: .45 }); c.font = `700 2.1px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    sayText(c, e.name.toUpperCase(), x + w / 2, b.y + 3.2, b.w - 1); doodle(c, 'mars', x + w / 2 - 6.4, b.y + 7.8, 5); doodle(c, 'venus', x + w / 2 - 1.6, b.y + 7.8, 5);
    c.font = `800 5.6px ${SF}`; c.textAlign = 'left'; sayText(c, e.n, x + w / 2 + 2, b.y + 10.2); });
}
/** The battle field: the party in the middle, the four blocks around it where beasts can stand. */
function battleScene(c, pg, x0, x1, base) {
  const bl = lines(pg.blocks || 'Front|Right|Back|Left'), pt = lines(pg.party || ''), s = 9, cx = (x0 + x1) / 2, cy = base - s * 1.5 - 1.2;
  const at = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  at.forEach(([dx, dy], i) => { const x = cx + dx * (s + .8) - s / 2, y = cy + dy * (s + .8) - s / 2, b = stone(c, x, y, s, s, { edge: .4, tone: 'dark' }); c.font = `700 2px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; sayText(c, (bl[i] || '').toUpperCase(), x + s / 2, y + s / 2 + .2, s - 1); });
  c.save(); c.fillStyle = '#f4f2ec'; c.strokeStyle = ACC(); c.lineWidth = .3; rr(c, cx - s / 2, cy - s / 2, s, s, .8); c.fill(); c.stroke();
  pt.slice(0, 4).forEach((t, i) => { const px = cx - s / 4 + (i % 2) * s / 2, py = cy - s / 4 + Math.floor(i / 2) * s / 2; c.fillStyle = i < 2 ? ACC() : ACC2(); dot(c, px, py, 1.6);
    c.fillStyle = '#fff'; c.font = `800 1.6px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((t[0] || '').toUpperCase(), px, py + .1); }); c.restore();
  const nx = cx + s * 1.5 + 4; if (pg.blocksNote) { c.font = `italic 500 2.1px ${SMF}`; c.fillStyle = INK; c.textAlign = 'left'; wrap(c, pg.blocksNote, x1 - nx).slice(0, 6).forEach((l, i) => c.fillText(l, nx, cy - 3 + i * 2.7)); }
  if (pt.length) { c.font = `600 2.1px ${SMF}`; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; const lx = cx - s * 1.5 - 4; pt.slice(0, 4).forEach((t, i) => { c.fillStyle = i < 2 ? ACC() : ACC2(); dot(c, lx - c.measureText(t).width - 1.8, cy - 4 + i * 2.9 - .65, .8); c.fillStyle = INK; c.fillText(t, lx, cy - 3.4 + i * 2.9); }); }
}
const SCENES = { seasons: seasonsScene, quota: quotaScene, battle: battleScene }, SCENE_H = { seasons: 18, quota: 19, battle: 30 };
function scene(c, pg, M, H, y) { const name = pg.scene, h = SCENE_H[name]; if (!h) return; if (BASE(H) - y - 1.5 < h * .95) return; SCENES[name](c, pg, M.x, M.x1, BASE(H)); }

// ---------- pictures ----------
/** A picture in a granite frame, as the game frames its windows. */
export function framed(c, im, x, y, w, h) { const e = 1.1; stone(c, x - e, y - e, w + 2 * e, h + 2 * e, { edge: .4 }); cover(c, im, x, y, w, h); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .15; c.strokeRect(x, y, w, h); }
function prints(c, pg, M, y, maxY) {
  const ims = ['p1', 'p2', 'p3'].map(q => PIMG[pg.id + ':' + q]).filter(Boolean); if (!ims.length) return y;
  const caps = String(pg.printCaps || '').split('|').map(t => t.trim()), n = ims.length, gap = 5, cs = 2, capH = caps.some(Boolean) ? 4.4 : 0;
  const room = maxY - y - 2, asp = +pg.printAspect || .75; let fw = Math.min((M.w - gap * (n - 1) - 3) / n, n === 1 ? M.w * .62 : 99), fh = fw * asp;
  if (fh + capH + 4 > room) { fh = room - capH - 4; fw = fh / asp; } if (fh < 14) return y;
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2.5 + (room - fh - capH - 4) * .3;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap); framed(c, im, x, top, fw, fh);
    if (caps[i]) { c.fillStyle = ACC2(); c.font = `italic 500 ${cs}px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i], fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 3.8 + j * 2.4)); } });
  return top + fh + capH + 3;
}
function screenDiagram(c, pg, M, y, maxY) {
  const im = PIMG[pg.id + ':screen']; if (!im || !pg.screen) return y;
  const marks = String(pg.screen).split(';').map(e => { const [t, p] = e.split('@'); const [fx, fy] = String(p || '').split(',').map(Number); return { t: (t || '').trim(), fx, fy }; }).filter(m => m.t && isFinite(m.fx));
  const room = maxY - y - 4, lab = 8.4; let fh = Math.min(room - lab, 48), fw = fh * 4 / 3; if (fw > M.w * .74) { fw = M.w * .74; fh = fw * .75; } if (fh < 20) return y;
  const x = M.x + (M.w - fw) / 2, top = y + 2 + lab + Math.max(0, (room - lab - fh) * .3);
  framed(c, im, x, top, fw, fh);
  if (pg.screenTitle) label(c, String(pg.screenTitle).toUpperCase(), M.x, top - lab + 1.2, 2, ACC2(), 'left');
  marks.forEach((m, i) => { const px = x + m.fx * fw, py = top + m.fy * fh, lx = Math.max(M.x + 6, Math.min(M.x1 - 6, px)), ly = top - 2.6 - (i % 2) * 2.7;
    c.strokeStyle = ACC(); c.lineWidth = .25; c.beginPath(); c.moveTo(px, py); c.lineTo(px, ly + .6); c.stroke(); c.fillStyle = ACC(); dot(c, px, py, .65);
    c.fillStyle = INK; c.font = `600 2px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(m.t, lx, ly); });
  return top + fh + 2;
}

// ---------- entry icons ----------
function iconTile(kind, T, im) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  if (im) { c.fillStyle = '#7d7d7a'; c.fillRect(0, 0, T, T); containC(c, im, 0, 0, T, T); c.strokeStyle = '#d9d8d2'; c.lineWidth = .5; c.strokeRect(.25, .25, T - .5, T - .5); c.strokeStyle = '#4b4a47'; c.lineWidth = .15; c.strokeRect(0, 0, T, T); return cv; }
  stone(c, 0, 0, T, T, { edge: .5, shadow: false }); doodle(c, kind, T / 2, T / 2, T * .72); return cv;
}
function withIcons(pg, T, fn) {
  const kinds = String(pg.icons || '').split('|').map(t => t.trim()), saved = {};
  kinds.forEach((k2, i) => { if (!k2) return; const key = pg.id + ':' + i; saved[key] = PIMG[key];
    if (k2.startsWith('img:')) { const im = PIMG[k2.slice(4)]; if (im) PIMG[key] = iconTile('', T, im); } else PIMG[key] = iconTile(k2, T); });
  try { return fn(); } finally { for (const [key, v] of Object.entries(saved)) { if (v === undefined) delete PIMG[key]; else PIMG[key] = v; } }
}

// ---------- pages ----------
const over = key => (c, pg, W, H, k, prev, idx) => {
  const M = MG(idx, W); paper(c, W, H);
  // entries pages can carry prints at the foot (pg.footPrints: their height in mm); the entries get the room above them
  const fp = key === 'entries' && +pg.footPrints ? +pg.footPrints : 0;
  if (fp) { const top = BASE(H) - fp - 5; c.save(); prints(c, pg, M, top, BASE(H)); c.restore(); }
  const r = key === 'entries' ? withIcons(pg, 11, () => RENDER[key](c, pg, W, H - fp - 1, k, prev, idx)) : key === 'credits' ? pCredits(c, pg, W, H, M) : RENDER[key](c, pg, W, H, k, prev, idx);
  c.save(); c.beginPath(); c.rect(-BL.l, -BL.t, W + BL.l + BL.r, 13.8 + BL.t); c.clip(); paper(c, W, H); c.restore();
  furnish(c, pg, W, H, M); return r;
};
function pText(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); const sc = SCENE_H[pg.scene] || 0, maxY = H - FOOT - 3;
  const r = flow(c, pg.body, M.x, TOP, M.w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') });
  let y = r.y; const lim = BASE(H) - (sc ? sc + 1 : 0);
  if (!r.over) { y = screenDiagram(c, pg, M, y, lim); y = prints(c, pg, M, y, lim); }
  if (sc) scene(c, pg, M, H, y);
  furnish(c, pg, W, H, M); return r.over;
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
    if (e.role) { c.fillStyle = ACC(); c.font = `700 ${f * .6}px ${SMF}`; LS(c, '.18px'); c.fillText(e.role, x, y + f * .6); LS(c, '0px'); y += f * .7 + 1; }
    c.fillStyle = INK; c.font = `600 ${f}px ${SMF}`; for (const l of e.lines) { c.fillText(l, x, y + f * .85); y += f * 1.22; } });
  return colH > bot - top + 1;
}
function pBack(c, pg, W, H, k, prev) {
  const art = PIMG['back:art'], ttl = PIMG['back:title'];
  c.fillStyle = NAVY; c.fillRect(-BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
  if (art) cover(c, art, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
  const g = c.createLinearGradient(0, H * .55, 0, H); g.addColorStop(0, 'rgba(20,18,40,0)'); g.addColorStop(1, 'rgba(20,18,40,.85)'); c.fillStyle = g; c.fillRect(-BL.l, H * .55, W + BL.l + BL.r, H * .45 + BL.b);
  if (ttl) containC(c, ttl, W * .52, 6, W * .44, 18);
  const lb = 15, lx = W - 8 - lb, ly = H - 8 - lb; c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.3, ly + 1.3, lb - 2.6, lb - 2.6);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `600 2.2px ${SMF}`; c.fillText(B.serial || '', 8, H - 8);
  c.font = `400 1.9px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.5; ls.forEach((l, i) => c.fillText(l, 8, H - 8 - 3.8 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); c.strokeStyle = 'rgba(38,36,78,.22)'; c.lineWidth = .2;
  for (let y = 26; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M);
}
export const ARK = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
