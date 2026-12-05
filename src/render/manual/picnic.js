// Picnic theme for manuals (booklet setting theme: "picnic"). Opt-in: books without a theme draw exactly as the
// prototype did, so the visual tests are untouched. Everything here is original artwork built from generic shapes
// (awnings, gingham, tickets, plates, balloons, food doodles): no logos, no game characters.
//
// Page extras read by this theme (all optional, all copy stays in settings.json so it can be sourced):
//   tickets: "Easy|Normal|Hard|Very Hard"   a row of admission tickets under the text, ticketsTitle heads it
//   sticker: "×16"                           a die-cut burst sticker beside the text, stickerNote under its figure
//   scene: "skyline" | "balloons"            an illustrated strip along the foot of the page
import { B, PIMG, BL, SF, SMF, CF, INK, CREAM, P, dims, ACC, ACC2, items, MG, LS, flag, coverPage } from './state.js';
import { wrap, wrapW } from '../text.js';
import { tint } from '../colour.js';
import { ginghamCells } from '../patterns.js';
import { cover, containC, rr, dot } from '../images.js';
import { iconKind } from './icons.js';
import { pad, keyOf, labelCol } from './controls.js';
import { descRuns, richLines, pFont, pBack } from './pages.js';

// Fun-fair palette around the booklet's two colours.
const MUSTARD = '#f2b23a', MINT = '#6fbf9b', SKY = '#86c8e4', PINK = '#f29db1', WHITE = '#ffffff';
const pal = () => [ACC(), MUSTARD, MINT, SKY, PINK];
const TOP = 21.5, FOOT = 5.6, BASE = H => H - 12; // scenes stand on BASE, clear of the folio plates // body starts under the ticket; gingham blanket band height at the foot

const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
const ghost = (c, fn) => { c.save(); c.globalAlpha = 0; try { return fn(); } finally { c.restore(); } };
const paras = t => String(t || '').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);

// ---------- page furniture ----------
/** Cream paper, a striped scalloped awning across the top and a pinked gingham picnic blanket along the foot. */
function paper(c, W, H) {
  c.fillStyle = CREAM; c.fillRect(-BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
  awning(c, W, 8.2);
  blanket(c, W, H);
}
function awning(c, W, y1) {
  const a = ACC(), sw = 5.6, x0 = -BL.l, x1 = W + BL.r, i0 = Math.floor(x0 / sw), i1 = Math.ceil(x1 / sw), r = sw / 2;
  c.save();
  // soft shadow under the scallops
  c.fillStyle = 'rgba(74,44,32,.16)';
  for (let i = i0; i < i1; i++) { c.beginPath(); c.arc(i * sw + r, y1 + .55, r, 0, P); c.fill(); }
  c.fillRect(x0, -BL.t, x1 - x0, y1 + .55 + BL.t);
  for (let i = i0; i < i1; i++) {
    c.fillStyle = i & 1 ? WHITE : a;
    c.beginPath(); c.moveTo(i * sw, -BL.t); c.lineTo(i * sw + sw + .02, -BL.t); c.lineTo(i * sw + sw + .02, y1); c.arc(i * sw + r, y1, r, 0, P); c.closePath(); c.fill();
  }
  // valance edge line
  c.strokeStyle = 'rgba(74,44,32,.7)'; c.lineWidth = .2;
  for (let i = i0; i < i1; i++) { c.beginPath(); c.arc(i * sw + r, y1, r, 0, P); c.stroke(); }
  c.restore();
}
function blanket(c, W, H) {
  const y = H - FOOT, a = ACC(), t = 1.1;
  c.save(); c.beginPath(); c.moveTo(-BL.l, H + BL.b); c.lineTo(-BL.l, y + t / 2);
  // pinking-shear zigzag along the top edge
  for (let x = -BL.l, n = 0; x <= W + BL.r + t; x += t, n++) c.lineTo(x, n & 1 ? y : y + t);
  c.lineTo(W + BL.r, H + BL.b); c.closePath(); c.clip();
  ginghamCells(c, a, -BL.l, y - 1, W + BL.r, H + BL.b, 1.8);
  c.restore();
}
/** A white admission ticket with a stub, perforation and star, holding the page title in Lilita One. */
function ticket(c, text, x, maxW, opts = {}) {
  const T = String(text || ''), a = ACC(), a2 = ACC2(); if (!T) return;
  let sz = opts.size || 5.4; c.font = `400 ${sz}px ${CF}`; const stub = 6.2;
  while (c.measureText(T).width + stub + 6 > maxW && sz > 3) { sz -= .1; c.font = `400 ${sz}px ${CF}`; }
  const w = c.measureText(T).width + stub + 6, h = 10, y = opts.y ?? 7.4, n = 1.15;
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate((opts.tilt ?? -1.6) * P / 180); c.translate(-w / 2, -h / 2);
  const shape = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h / 2 - n); c.arc(w, h / 2, n, -P / 2, P / 2, true); c.lineTo(w, h); c.lineTo(0, h); c.lineTo(0, h / 2 + n); c.arc(0, h / 2, n, P / 2, -P / 2, true); c.closePath(); };
  c.save(); c.shadowColor = 'rgba(74,44,32,.35)'; c.shadowBlur = .9; c.shadowOffsetY = .35; shape(); c.fillStyle = WHITE; c.fill(); c.restore();
  shape(); c.lineWidth = .3; c.strokeStyle = a2; c.stroke();
  c.fillStyle = a; c.fillRect(.01, 0, stub, h); shape(); c.stroke();
  c.setLineDash([.55, .5]); c.lineWidth = .22; c.beginPath(); c.moveTo(stub, .8); c.lineTo(stub, h - .8); c.stroke(); c.setLineDash([]);
  c.fillStyle = WHITE; star(c, stub / 2, h / 2, 2.1, .9);
  c.fillStyle = a2; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `400 ${sz}px ${CF}`; c.fillText(T, stub + 3, h / 2 + sz * .36);
  c.restore();
}
function header(c, pg, W, M) { ticket(c, pg.title, M.x, M.w * .82); }
/** Page number on a white picnic plate sitting on the blanket. */
function folio(c, idx, W, H) {
  const x = idx % 2 === 0 ? W - 9.2 : 9.2, y = H - 7.4;
  c.save(); c.shadowColor = 'rgba(74,44,32,.35)'; c.shadowBlur = .7; c.shadowOffsetY = .3; c.fillStyle = WHITE; dot(c, x, y, 3.0); c.restore();
  c.strokeStyle = tint(ACC(), .35); c.lineWidth = .3; c.beginPath(); c.arc(x, y, 2.25, 0, 7); c.stroke();
  c.fillStyle = ACC2(); c.font = `400 2.9px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(idx + 1), x, y + .2);
}

// ---------- doodles (original, generic) ----------
export function star(c, x, y, r, ri = r * .45, pts = 5) { c.beginPath(); for (let i = 0; i < pts * 2; i++) { const rr2 = i % 2 ? ri : r, t = -P / 2 + i * P / pts; c.lineTo(x + rr2 * Math.cos(t), y + rr2 * Math.sin(t)); } c.closePath(); c.fill(); }
function sparkle(c, x, y, r, col) { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); c.restore(); }
function balloon(c, x, y, r, col, sx = 0, len = 9) {
  const a2 = ACC2(); c.save();
  c.strokeStyle = a2; c.lineWidth = .18; c.beginPath(); c.moveTo(x, y + r * 1.2 + .5); c.bezierCurveTo(x + 1.4, y + r * 1.2 + len * .35, x - 1.4 + sx * .5, y + r * 1.2 + len * .65, x + sx, y + r * 1.2 + len); c.stroke();
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * 1.2, 0, 0, 7); c.fill();
  poly(c, [[x, y + r * 1.15], [x - .55, y + r * 1.2 + .6], [x + .55, y + r * 1.2 + .6]]); c.fill();
  c.lineWidth = .22; c.beginPath(); c.ellipse(x, y, r, r * 1.2, 0, 0, 7); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(x - r * .38, y - r * .45, r * .2, r * .34, -.5, 0, 7); c.fill();
  c.restore();
}
function tree(c, x, base, h, col) { const a2 = ACC2(); c.save(); c.fillStyle = a2; c.fillRect(x - .35, base - h * .5, .7, h * .5); c.fillStyle = col; dot(c, x, base - h * .62, h * .32); c.strokeStyle = a2; c.lineWidth = .2; c.beginPath(); c.arc(x, base - h * .62, h * .32, 0, 7); c.stroke(); c.restore(); }
function ferris(c, cx, cy, r, base) {
  const a2 = ACC2(), cols = pal(); c.save(); c.strokeStyle = a2; c.lineCap = 'round';
  c.lineWidth = .45; c.beginPath(); c.moveTo(cx - r * .55, base); c.lineTo(cx, cy); c.lineTo(cx + r * .55, base); c.stroke();
  c.lineWidth = .3; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); c.lineWidth = .18; c.beginPath(); c.arc(cx, cy, r * .82, 0, 7); c.stroke();
  for (let i = 0; i < 8; i++) { const t = i * P / 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + r * Math.cos(t), cy + r * Math.sin(t)); c.stroke(); }
  for (let i = 0; i < 8; i++) { const t = i * P / 4 + P / 8, gx = cx + r * Math.cos(t), gy = cy + r * Math.sin(t); c.fillStyle = cols[i % cols.length]; rr(c, gx - .9, gy, 1.8, 1.5, .5); c.fill(); c.lineWidth = .15; c.stroke(); }
  c.fillStyle = a2; dot(c, cx, cy, .6); c.restore();
}
function bigTop(c, cx, base, w, h) {
  const a = ACC(), a2 = ACC2(), bodyH = h * .45, roofH = h - bodyH, by = base - bodyH; c.save();
  c.fillStyle = WHITE; c.fillRect(cx - w / 2, by, w, bodyH); c.fillStyle = a;
  for (let i = 0; i < 6; i++) if (i % 2 === 0) c.fillRect(cx - w / 2 + i * w / 6, by, w / 6, bodyH);
  c.fillStyle = a2; c.beginPath(); c.moveTo(cx - w * .1, base); c.lineTo(cx, by + bodyH * .25); c.lineTo(cx + w * .1, base); c.closePath(); c.fill();
  c.strokeStyle = a2; c.lineWidth = .25; c.strokeRect(cx - w / 2, by, w, bodyH);
  // striped roof
  const peak = [cx, by - roofH]; for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? WHITE : a; poly(c, [peak, [cx - w / 2 - 1 + i * (w + 2) / 6, by], [cx - w / 2 - 1 + (i + 1) * (w + 2) / 6, by]]); c.fill(); }
  poly(c, [peak, [cx - w / 2 - 1, by], [cx + w / 2 + 1, by]]); c.stroke();
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? a : WHITE; c.beginPath(); c.arc(cx - w / 2 - 1 + (i + .5) * (w + 2) / 6, by, (w + 2) / 12, 0, P); c.fill(); c.stroke(); }
  c.beginPath(); c.moveTo(peak[0], peak[1]); c.lineTo(peak[0], peak[1] - 2.6); c.stroke(); c.fillStyle = MUSTARD; poly(c, [[peak[0], peak[1] - 2.6], [peak[0] + 2.2, peak[1] - 2.05], [peak[0], peak[1] - 1.5]]); c.fill();
  c.restore();
}
function coaster(c, x0, x1, base, h) {
  const a2 = ACC2(), f = x => base - h * (.35 + .65 * Math.abs(Math.sin((x - x0) / (x1 - x0) * P * 1.5))); c.save();
  c.strokeStyle = tint(a2, .55); c.lineWidth = .2; for (let x = x0 + 1; x < x1; x += 2.2) { c.beginPath(); c.moveTo(x, base); c.lineTo(x, f(x)); c.stroke(); }
  c.strokeStyle = a2; c.lineWidth = .45; c.beginPath(); for (let x = x0; x <= x1; x += .4) x === x0 ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); c.stroke();
  c.lineWidth = .18; c.beginPath(); for (let x = x0; x <= x1; x += .4) x === x0 ? c.moveTo(x, f(x) + .8) : c.lineTo(x, f(x) + .8); c.stroke();
  c.restore();
}
function bunting(c, x0, x1, y, sag) {
  const a2 = ACC2(), cols = pal(), n = Math.max(3, Math.round((x1 - x0) / 4.2)), Y = t => y + sag * 4 * t * (1 - t); c.save();
  c.strokeStyle = a2; c.lineWidth = .18; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; i ? c.lineTo(x0 + t * (x1 - x0), Y(t)) : c.moveTo(x0, Y(0)); } c.stroke();
  for (let i = 0; i < n; i++) { const t0 = (i + .1) / n, t1 = (i + .9) / n, tm = (t0 + t1) / 2; c.fillStyle = cols[i % cols.length];
    poly(c, [[x0 + t0 * (x1 - x0), Y(t0)], [x0 + t1 * (x1 - x0), Y(t1)], [x0 + tm * (x1 - x0), Y(tm) + 2.6]]); c.fill(); }
  c.restore();
}
/** Original food doodles in a 24-unit box, cartoon style: flat colour with a chocolate outline. */
export function food(c, kind, x, y, s, col = {}) {
  const a = col.a || ACC(), a2 = col.a2 || ACC2(), u = s / 24; c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = a2; c.lineWidth = 1.1;
  const fs = (f) => { c.fillStyle = f; c.fill(); c.stroke(); };
  if (kind === 'potato') { c.translate(12, 12.5); c.rotate(-.5); c.beginPath(); c.moveTo(-10, 0); c.bezierCurveTo(-8, -6, 7, -6.5, 10, -1); c.bezierCurveTo(11, 3, 6, 6, 0, 5.5); c.bezierCurveTo(-6, 5, -10.5, 3, -10, 0); fs('#a9466b');
    c.beginPath(); c.moveTo(4, -4.8); c.bezierCurveTo(7.5, -4.4, 9.6, -2.4, 9.8, -.6); c.bezierCurveTo(7, -1.2, 5, -2.4, 4, -4.8); fs('#f6c445'); c.fillStyle = '#7a2d4b'; dot(c, -4, -1, .6); dot(c, -1, 1.8, .5); dot(c, 1.5, -2.2, .5); }
  else if (kind === 'cone') { poly(c, [[6.5, 11], [17.5, 11], [12, 23]]); fs('#e7a54a'); c.save(); poly(c, [[6.5, 11], [17.5, 11], [12, 23]]); c.clip(); c.lineWidth = .5; c.beginPath(); for (let i = -10; i < 26; i += 3) { c.moveTo(i, 11); c.lineTo(i + 12, 23); c.moveTo(i + 12, 11); c.lineTo(i, 23); } c.stroke(); c.restore();
    c.beginPath(); c.arc(12, 9, 5.6, P * .95, P * 2.05); c.quadraticCurveTo(17, 13, 14, 11.5); c.quadraticCurveTo(12, 13.5, 10, 11.5); c.quadraticCurveTo(7, 13, 6.4, 10); fs(PINK); c.fillStyle = a; dot(c, 12, 2.6, 1.7); c.stroke();
    c.strokeStyle = a2; c.lineWidth = .7; c.beginPath(); c.moveTo(12, 1); c.quadraticCurveTo(13, -.6, 14.5, -.5); c.stroke(); }
  else if (kind === 'pie') { c.beginPath(); c.moveTo(3, 18); c.lineTo(21, 18); c.lineTo(21, 13); c.lineTo(5, 8); c.closePath(); fs('#f0c27b'); c.beginPath(); c.moveTo(4.4, 13.6); c.lineTo(21, 15.2); c.lineTo(21, 13); c.lineTo(5, 8); c.closePath(); fs(a);
    c.beginPath(); c.moveTo(5, 8); c.bezierCurveTo(9, 6, 15, 8, 21, 13); c.lineWidth = 2.2; c.strokeStyle = '#e09b4b'; c.stroke(); c.lineWidth = 1.1; c.strokeStyle = a2; c.stroke(); c.fillStyle = WHITE; c.beginPath(); c.ellipse(14, 7.5, 3.3, 2.2, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = a; dot(c, 14, 4.8, 1.3); }
  else if (kind === 'jelly') { c.beginPath(); c.ellipse(12, 20.5, 10.5, 2.2, 0, 0, 7); fs(WHITE); c.beginPath(); c.moveTo(5, 19.5); c.bezierCurveTo(4.5, 10, 7, 5, 12, 5); c.bezierCurveTo(17, 5, 19.5, 10, 19, 19.5); c.quadraticCurveTo(12, 21.5, 5, 19.5); fs(MINT);
    c.strokeStyle = WHITE; c.lineWidth = 1.3; c.beginPath(); c.moveTo(8, 15.5); c.quadraticCurveTo(7.6, 10, 10, 7.8); c.stroke(); c.strokeStyle = a2; c.lineWidth = 1.1; c.fillStyle = a; dot(c, 12, 3.6, 1.8); c.beginPath(); c.arc(12, 3.6, 1.8, 0, 7); c.stroke(); }
  else if (kind === 'gem') { poly(c, [[3.5, 10], [7.5, 5], [16.5, 5], [20.5, 10], [12, 21]]); fs(SKY); c.lineWidth = .7; c.beginPath(); c.moveTo(3.5, 10); c.lineTo(20.5, 10); c.moveTo(9.5, 10); c.lineTo(12, 21); c.lineTo(14.5, 10); c.moveTo(7.5, 5); c.lineTo(9.5, 10); c.lineTo(12, 5); c.lineTo(14.5, 10); c.lineTo(16.5, 5); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; poly(c, [[5.6, 9.4], [7.9, 6.3], [8.8, 9.4]]); c.fill(); }
  else if (kind === 'snowman') { c.beginPath(); c.arc(12, 16, 6.2, 0, 7); fs(WHITE); c.beginPath(); c.arc(12, 7.6, 4.3, 0, 7); fs(WHITE); c.beginPath(); c.moveTo(7.8, 10.6); c.quadraticCurveTo(12, 12.6, 16.2, 10.6); c.lineTo(16.4, 12.2); c.quadraticCurveTo(12, 14, 7.6, 12.2); c.closePath(); fs(a);
    c.fillStyle = a2; dot(c, 10.5, 6.9, .65); dot(c, 13.5, 6.9, .65); dot(c, 12, 15, .6); dot(c, 12, 17.8, .6); c.fillStyle = '#e8892f'; poly(c, [[12, 8], [15, 8.7], [12, 9.3]]); c.fill(); }
  else if (kind === 'star') { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.4 : 10, t = -P / 2 + i * P / 5; c.lineTo(12 + r * Math.cos(t), 13 + r * Math.sin(t)); } c.closePath(); fs(MUSTARD); c.fillStyle = WHITE; dot(c, 9.6, 10.6, 1.1); }
  else if (kind === 'up') { poly(c, [[12, 2.5], [21, 12], [15.5, 12], [15.5, 21.5], [8.5, 21.5], [8.5, 12], [3, 12]]); fs(MINT); c.strokeStyle = WHITE; c.lineWidth = 1.1; c.beginPath(); c.moveTo(10.6, 19.5); c.lineTo(10.6, 13); c.stroke(); }
  else if (kind === 'cherry') { c.beginPath(); c.moveTo(8, 15); c.quadraticCurveTo(9, 7, 14, 3); c.moveTo(16, 15); c.quadraticCurveTo(15, 8, 14, 3); c.stroke(); c.beginPath(); c.moveTo(14, 3); c.quadraticCurveTo(18, 1, 20, 4); c.quadraticCurveTo(17, 5.5, 14, 3); fs(MINT);
    c.beginPath(); c.arc(8, 17, 4.6, 0, 7); fs(a); c.beginPath(); c.arc(16, 17.5, 4.6, 0, 7); fs(a); c.fillStyle = WHITE; dot(c, 6.5, 15.6, .9); dot(c, 14.5, 16.1, .9); }
  else if (kind === 'donut') { c.beginPath(); c.arc(12, 12, 9.5, 0, 7); c.arc(12, 12, 3.2, 0, 7, true); fs('#e3a35b'); c.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * 2 * P, r = 7.6 + (i % 2 ? .9 : 0); c.lineTo(12 + r * Math.cos(t), 12 + r * Math.sin(t)); } c.arc(12, 12, 3.6, 0, 7, true); fs(PINK);
    const sp = [[MUSTARD, 6, 9, .6], [SKY, 15, 6.5, -.4], [WHITE, 17.5, 13, 1.2], [MINT, 9, 16.5, .2], [MUSTARD, 14.5, 17.5, -1], [SKY, 6.5, 13.5, 1.4]]; c.lineWidth = .9; for (const [col, sx, sy, r] of sp) { c.strokeStyle = col; c.beginPath(); c.moveTo(sx - Math.cos(r), sy - Math.sin(r)); c.lineTo(sx + Math.cos(r), sy + Math.sin(r)); c.stroke(); } }
  else if (kind === 'balloon') { c.restore(); c.save(); balloon(c, x + s * .5, y + s * .38, s * .28, SKY, 0, s * .32); }
  c.restore();
}
const foodOf = name => iconKind(name);
const TIP_ICONS = ['cherry', 'star', 'donut', 'cone', 'gem', 'pie', 'jelly', 'potato'];

/** Die-cut sticker: white outline, soft shadow, a coloured burst or disc, optional text. */
function sticker(c, x, y, r, { fill = ACC(), text = '', note = '', tilt = 8, burst = true, ink = WHITE } = {}) {
  c.save(); c.translate(x, y); c.rotate(tilt * P / 180);
  const shape = (rr2) => { c.beginPath(); if (burst) { const n = 14; for (let i = 0; i < n * 2; i++) { const t = i * P / n, q = i % 2 ? rr2 * .86 : rr2; c.lineTo(q * Math.cos(t), q * Math.sin(t)); } c.closePath(); } else c.arc(0, 0, rr2, 0, 7); };
  c.save(); c.shadowColor = 'rgba(74,44,32,.4)'; c.shadowBlur = 1.1; c.shadowOffsetY = .45; shape(r + .9); c.fillStyle = WHITE; c.fill(); c.restore();
  shape(r); c.fillStyle = fill; c.fill();
  if (text) { let f = r * .95; c.font = `400 ${f}px ${CF}`; while (c.measureText(text).width > r * 1.55 && f > 1) c.font = `400 ${f -= .1}px ${CF}`;
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(text, 0, note ? f * .2 : f * .36);
    if (note) { let g = r * .24; c.font = `600 ${g}px ${SMF}`; LS(c, (g * .06) + 'px'); while (c.measureText(note.toUpperCase()).width > r * 1.12 && g > .9) c.font = `600 ${g -= .05}px ${SMF}`; c.fillText(note.toUpperCase(), 0, f * .2 + g * 1.5); LS(c, '0px'); } }
  c.restore();
}

// ---------- text ----------
/** flow() with the picnic drop cap, sticker bullets and a per-line width function (for wrapping round a sticker). */
function tflow(c, text, x, y, w, maxY, o = {}) {
  const size = o.size || 2.75, lh = size * 1.32, ps = paras(text), cut = o.cut || (() => [0, 0]); let over = false;
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  ps.forEach((para, pi) => { if (over) return; let t = para, ind = o.bullets ? 6.4 : 0, dw = 0, dl = 0; const top = y;
    if (o.drop && pi === 0 && t.length > 1) { if (y + lh * 2 > maxY) { over = true; return; } const ch = t[0]; t = t.slice(1).trimStart(); const fs = lh * 2 * 1.08;
      c.font = `400 ${fs}px ${CF}`; const gw = c.measureText(ch).width, rD = Math.max(gw, fs * .72) * .62; dw = rD * 2 + 1.2; dl = 2; const bl = y + size * .8 + lh, ccx = x + rD, ccy = bl - fs * .34;
      c.fillStyle = ACC(); dot(c, ccx, ccy, rD); c.strokeStyle = MUSTARD; c.lineWidth = .35; c.setLineDash([.6, .5]); c.beginPath(); c.arc(ccx, ccy, rD - .7, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = WHITE; c.textAlign = 'center'; c.fillText(ch, ccx, bl); c.textAlign = 'left'; }
    c.font = `400 ${size}px ${SMF}`;
    const lines = wrapW(c, t, i => { const [, cw] = cut(y + i * lh); return w - ind - cw - (i < dl ? dw : 0); });
    lines.forEach((l, i) => { if (over) return; if (y + lh > maxY) { over = true; return; }
      if (o.bullets && i === 0) food(c, TIP_ICONS[pi % TIP_ICONS.length], x - .3, y - .9, 5.2);
      const [cx] = cut(y); c.fillStyle = INK; c.font = `400 ${size}px ${SMF}`; c.fillText(l, x + ind + cx + (i < dl ? dw : 0), y + size * .8); y += lh; });
    if (dl) y = Math.max(y, top + dl * lh); if (o.bullets) y = Math.max(y, top + 5); y += lh * (o.bullets ? .55 : .45); });
  return { y, over };
}

// ---------- illustrated strips ----------
function skyline(c, x0, x1, base) {
  const w = x1 - x0, a2 = ACC2(); c.save();
  c.beginPath(); c.rect(x0 - 2, base - 26, w + 4, 26.2); c.clip();
  coaster(c, x0 + w * .42, x1, base, 9);
  ferris(c, x0 + w * .17, base - 11.2, 8.4, base);
  bigTop(c, x0 + w * .63, base, 15, 15);
  bunting(c, x0 + w * .3, x0 + w * .53, base - 15, 3);
  tree(c, x0 + w * .36, base, 7, MINT); tree(c, x0 + w * .44, base, 5.4, tint(MINT, .7)); tree(c, x0 + w * .86, base, 6.4, MINT); tree(c, x0 + w * .93, base, 4.6, tint(MINT, .7));
  balloon(c, x0 + w * .02, base - 17, 1.7, PINK, 1, 7); balloon(c, x0 + w * .06, base - 19, 1.7, MUSTARD, -1, 9);
  sparkle(c, x0 + w * .78, base - 19, 1.3, MUSTARD); sparkle(c, x0 + w * .52, base - 21, 1, ACC());
  c.restore();
  c.strokeStyle = a2; c.lineWidth = .3; c.beginPath(); c.moveTo(x0, base); c.lineTo(x1, base); c.stroke();
}
function balloonsScene(c, x0, x1, base) {
  const cols = pal(), w = x1 - x0;
  [[.08, 14, 0], [.16, 18, 1], [.24, 13.5, 2]].forEach(([fx, h, i]) => balloon(c, x0 + w * fx, base - h, 2.3, cols[(i + 1) % cols.length], (.16 - fx) * w, h - 3));
  [[.76, 15, 3], [.84, 19, 4], [.92, 14, 0]].forEach(([fx, h, i]) => balloon(c, x0 + w * fx, base - h, 2.3, cols[(i + 1) % cols.length], (.84 - fx) * w, h - 3));
  sparkle(c, x0 + w * .34, base - 18, 1.2, MUSTARD); sparkle(c, x0 + w * .66, base - 12, 1, ACC());
}

function picnicScene(c, x0, x1, base) {
  const w = x1 - x0, cx = x0 + w / 2, a = ACC(), a2 = ACC2(); c.save();
  // blanket in perspective
  const bw0 = w * .78, bw1 = w * .5, by0 = base, by1 = base - 11;
  c.save(); poly(c, [[cx - bw0 / 2, by0], [cx + bw0 / 2, by0], [cx + bw1 / 2, by1], [cx - bw1 / 2, by1]]); c.clip();
  const N = 12, M2 = 6; for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) { const oi = i & 1, oj = j & 1; c.fillStyle = oi && oj ? a : oi ^ oj ? tint(a, .45) : WHITE;
    const L = (t, v) => { const yy = by0 + (by1 - by0) * v, half = bw0 / 2 + (bw1 / 2 - bw0 / 2) * v; return [cx - half + 2 * half * t, yy]; };
    poly(c, [L(i / N, j / M2), L((i + 1) / N, j / M2), L((i + 1) / N, (j + 1) / M2), L(i / N, (j + 1) / M2)]); c.fill(); }
  c.restore();
  poly(c, [[cx - bw0 / 2, by0], [cx + bw0 / 2, by0], [cx + bw1 / 2, by1], [cx - bw1 / 2, by1]]); c.strokeStyle = a2; c.lineWidth = .25; c.stroke();
  // basket
  const bx = cx - 8, bY = base - 6.5; c.fillStyle = '#d9a35f'; rr(c, bx - 7, bY - 7, 14, 8.5, 1.2); c.fill(); c.stroke();
  c.strokeStyle = '#b07a3c'; c.lineWidth = .3; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(bx - 7 + i * 14 / 6, bY - 6.6); c.lineTo(bx - 7 + i * 14 / 6, bY + 1.1); c.stroke(); }
  c.beginPath(); c.moveTo(bx - 6.6, bY - 3.3); c.lineTo(bx + 6.6, bY - 3.3); c.stroke();
  c.strokeStyle = a2; c.lineWidth = .5; c.beginPath(); c.arc(bx, bY - 7, 5, P, 0); c.stroke(); c.lineWidth = .25; rr(c, bx - 7, bY - 7, 14, 8.5, 1.2); c.stroke();
  c.fillStyle = a; c.save(); c.translate(bx - 7.4, bY - 7.4); c.rotate(.12); ginghamCells(c, a, 0, 0, 7, 2.2, .9); c.restore();
  // plates and treats
  const plate = (px, py, r) => { c.fillStyle = WHITE; c.beginPath(); c.ellipse(px, py, r, r * .45, 0, 0, 7); c.fill(); c.strokeStyle = a2; c.lineWidth = .2; c.stroke(); c.strokeStyle = tint(a, .4); c.beginPath(); c.ellipse(px, py, r * .72, r * .32, 0, 0, 7); c.stroke(); };
  plate(cx + 6, base - 4, 4.4); food(c, 'pie', cx + 2.6, base - 9.2, 6.8);
  plate(cx + 16, base - 7.5, 3.6); food(c, 'donut', cx + 13.4, base - 11.6, 5.2);
  food(c, 'cherry', cx - 22, base - 7.5, 5.6); food(c, 'cone', cx + 23.5, base - 9.5, 6.2);
  // a jug of lemonade
  const jx = cx - 15, jy = base - 3; c.fillStyle = 'rgba(255,255,255,.9)'; rr(c, jx - 2.2, jy - 7, 4.4, 7, .8); c.fill(); c.strokeStyle = a2; c.lineWidth = .25; c.stroke(); c.fillStyle = '#f7d44c'; rr(c, jx - 1.8, jy - 4.6, 3.6, 4.2, .5); c.fill();
  c.beginPath(); c.arc(jx + 2.6, jy - 4, 1.3, -P / 2, P / 2); c.stroke();
  balloon(c, x0 + w * .06, base - 18, 1.9, SKY, 1.5, 12); balloon(c, x0 + w * .94, base - 17, 1.9, PINK, -1.5, 11);
  sparkle(c, cx - 2, base - 21, 1.2, MUSTARD); sparkle(c, cx + 20, base - 18, .9, a);
  c.restore();
}
function treatsScene(c, x0, x1, base) {
  const w = x1 - x0, a = ACC(), a2 = ACC2(), kinds = ['cone', 'donut', 'cherry', 'pie', 'jelly', 'potato'], n = kinds.length, sh = base - 2.4; c.save();
  // a striped market stall counter
  bunting(c, x0 + 2, x1 - 2, base - 21, 3.5);
  c.fillStyle = WHITE; c.fillRect(x0 + 2, sh, w - 4, 2.4); for (let i = 0; i < 16; i++) if (i % 2 === 0) { c.fillStyle = a; c.fillRect(x0 + 2 + i * (w - 4) / 16, sh, (w - 4) / 16, 2.4); }
  c.strokeStyle = a2; c.lineWidth = .25; c.strokeRect(x0 + 2, sh, w - 4, 2.4);
  const s = Math.min(11, (w - 10) / n - 2);
  kinds.forEach((k, i) => { const fx = x0 + 5 + i * (w - 10) / n + ((w - 10) / n - s) / 2, bob = i % 2 ? -1.6 : 0; food(c, k, fx, sh - s - .4 + bob, s); });
  sparkle(c, x0 + w * .3, base - 15, 1, MUSTARD); sparkle(c, x0 + w * .72, base - 14, 1.1, a);
  c.restore();
}
function teacupsScene(c, x0, x1, base) {
  const w = x1 - x0, cx = x0 + w / 2, a = ACC(), a2 = ACC2(), cols = pal(); c.save();
  // a teacup ride: a turntable with spinning cups under a scalloped canopy
  c.fillStyle = tint(a2, .25); c.beginPath(); c.ellipse(cx, base - 1.5, w * .4, 2.6, 0, 0, 7); c.fill(); c.strokeStyle = a2; c.lineWidth = .25; c.stroke();
  c.fillStyle = MUSTARD; c.fillRect(cx - .5, base - 21, 1, 19.5); c.strokeRect(cx - .5, base - 21, 1, 19.5);
  const cw = w * .5, ty = base - 23; for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? WHITE : a; poly(c, [[cx, ty - 5], [cx - cw / 2 + i * cw / 8, ty], [cx - cw / 2 + (i + 1) * cw / 8, ty]]); c.fill(); }
  poly(c, [[cx, ty - 5], [cx - cw / 2, ty], [cx + cw / 2, ty]]); c.stroke();
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : WHITE; c.beginPath(); c.arc(cx - cw / 2 + (i + .5) * cw / 8, ty, cw / 16, 0, P); c.fill(); c.stroke(); }
  c.fillStyle = MUSTARD; star(c, cx, ty - 6.2, 1.6, .7);
  const cup = (px, base2, r, col, tilt) => { c.save(); c.translate(px, base2); c.rotate(tilt);
    c.fillStyle = col; c.beginPath(); c.moveTo(-r, -r * 1.1); c.lineTo(r, -r * 1.1); c.quadraticCurveTo(r, r * .2, 0, r * .2); c.quadraticCurveTo(-r, r * .2, -r, -r * 1.1); c.fill(); c.strokeStyle = a2; c.lineWidth = .25; c.stroke();
    c.beginPath(); c.arc(r + .3, -r * .55, r * .38, -P / 2, P / 2); c.stroke(); c.fillStyle = WHITE; c.beginPath(); c.ellipse(0, -r * 1.1, r, r * .28, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = WHITE; for (let k = 0; k < 3; k++) dot(c, -r * .5 + k * r * .5, -r * .45, r * .12); c.restore(); };
  cup(cx - w * .28, base - 2.4, 3.6, cols[1], -.12); cup(cx - w * .1, base - 1.2, 4, cols[3], .08); cup(cx + w * .12, base - 1.4, 3.8, cols[4], -.06); cup(cx + w * .3, base - 2.6, 3.4, cols[2], .14);
  balloon(c, x0 + w * .05, base - 16, 1.8, MUSTARD, 1, 10); balloon(c, x0 + w * .95, base - 18, 1.8, SKY, -1, 12);
  c.restore();
}
function fireworks(c, x0, x1, base) {
  const w = x1 - x0, cols = pal(), a2 = ACC2(); c.save(); c.lineCap = 'round';
  const burst = (cx, cy, r, col, n) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = .35; for (let i = 0; i < n; i++) { const t = i * 2 * P / n; c.beginPath(); c.moveTo(cx + r * .3 * Math.cos(t), cy + r * .3 * Math.sin(t)); c.lineTo(cx + r * .82 * Math.cos(t), cy + r * .82 * Math.sin(t)); c.stroke(); dot(c, cx + r * Math.cos(t), cy + r * Math.sin(t), .38); } dot(c, cx, cy, .6); };
  const trail = (x, yTop, col) => { c.strokeStyle = tint(col, .6); c.lineWidth = .3; c.setLineDash([.5, .6]); c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + 1.5, (base + yTop) / 2, x, yTop); c.stroke(); c.setLineDash([]); };
  [[.12, 15, 5.5, 0, 12], [.33, 19, 4.2, 1, 10], [.55, 13, 6.5, 2, 14], [.78, 18, 4.8, 3, 11], [.92, 11, 3.6, 4, 9]].forEach(([fx, h, r, ci, n]) => { trail(x0 + w * fx, base - h + r, cols[ci]); burst(x0 + w * fx, base - h, r, cols[ci], n); });
  sparkle(c, x0 + w * .22, base - 8, 1.1, MUSTARD); sparkle(c, x0 + w * .45, base - 22, .9, cols[0]); sparkle(c, x0 + w * .67, base - 6, 1, cols[3]); sparkle(c, x0 + w * .86, base - 25, .9, MUSTARD);
  c.strokeStyle = a2; c.lineWidth = .3; c.beginPath(); c.moveTo(x0, base); c.lineTo(x1, base); c.stroke();
  for (let i = 0; i < 14; i++) { const hx = x0 + (i + .5) * w / 14; c.fillStyle = i % 2 ? MINT : tint(MINT, .7); c.beginPath(); c.arc(hx, base, w / 28, P, 0); c.fill(); }
  c.restore();
}
/** Draws a scene in the room left between y and the foot, shrunk (never enlarged) to fit; skipped below 55% size. */
function fitScene(c, name, M, H, y, pg) { const S = SCENES[name], h = SCENE_H[name]; if (!S) return; const room = BASE(H) - y - 1, f = Math.min(1, room / h); if (f < .55) return;
  if (pg && room >= 18 && capture(c, pg, M, H, Math.min(room, 40))) return;
  const cx = (M.x + M.x1) / 2, b = BASE(H); c.save(); c.translate(cx, b); c.scale(f, f); c.translate(-cx, -b); S(c, cx - (M.w / 2 + 1) / f, cx + (M.w / 2 + 1) / f, b); c.restore(); }
let BOARD = [];
function scoreboard(c, x0, x1, base) { const w = x1 - x0, cols = [ACC(), MUSTARD, MINT, SKY, PINK], a2 = ACC2(), n = BOARD.length; if (!n) return fireworks(c, x0, x1, base);
  c.save(); bunting(c, x0 + 2, x1 - 2, base - 22.5, 2.5);
  BOARD.forEach(([fig, note], i) => { const cx = x0 + w * (i + .5) / n, cy = base - 9.5, r = Math.min(8, w / n / 2 - 2);
    sticker(c, cx, cy, r, { text: fig, fill: cols[i % 5], ink: i % 5 === 0 ? WHITE : a2, tilt: [-7, 5, -4, 6][i % 4], burst: i % 2 === 0 });
    c.fillStyle = a2; c.font = `600 2.2px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(note, cx, base + 1.8, w / n - 2); });
  c.restore(); }
// Scenes drawn only from the game itself: its four weapons, their Specials and the gem chain.
const WEAPONS = [['potato', 'Potato'], ['cone', 'Ice'], ['pie', 'Pie'], ['jelly', 'Jelly']];
function plateDoodle(c, kind, cx, cy, s, ring) { c.save(); c.shadowColor = 'rgba(74,44,32,.3)'; c.shadowBlur = .8; c.shadowOffsetY = .3; c.fillStyle = WHITE; dot(c, cx, cy, s / 2); c.restore();
  c.strokeStyle = tint(ring, .8); c.lineWidth = .55; c.beginPath(); c.arc(cx, cy, s / 2 - 1, 0, 7); c.stroke(); food(c, kind, cx - s / 2 + 2, cy - s / 2 + 2, s - 4); }
function arsenal(c, x0, x1, base) { const w = x1 - x0, cols = pal(), a2 = ACC2(), n = WEAPONS.length, s = Math.min(14, w / n - 4); c.save();
  c.strokeStyle = tint(a2, .35); c.lineWidth = .3; c.setLineDash([.8, .7]); c.beginPath(); c.moveTo(x0 + w / n / 2, base - 5 - s / 2); c.lineTo(x1 - w / n / 2, base - 5 - s / 2); c.stroke(); c.setLineDash([]);
  WEAPONS.forEach(([k, name], i) => { const cx = x0 + w * (i + .5) / n, cy = base - 5 - s / 2; plateDoodle(c, k, cx, cy, s, cols[i % 5]);
    c.fillStyle = a2; c.font = `400 2.9px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(name, cx, base - .6); });
  c.restore(); }
function specials(c, x0, x1, base) { const w = x1 - x0, cols = pal(), a2 = ACC2(), sp = [['potato', 'Sweet potato'], ['cone', 'Sundae laser'], ['pie', 'Cake ring'], ['jelly', 'Jelly shield']], n = sp.length, r = Math.min(7.6, w / n / 2 - 2); c.save();
  c.fillStyle = a2; c.font = `600 2.1px ${SMF}`; LS(c, '.25px'); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('SPECIAL ATTACKS', (x0 + x1) / 2, base - 2 * r - 6.2); LS(c, '0px');
  sp.forEach(([k, name], i) => { const cx = x0 + w * (i + .5) / n, cy = base - r - 3.4; sticker(c, cx, cy, r, { fill: cols[i % 5], tilt: [-6, 5, -4, 7][i], burst: true });
    food(c, k, cx - r * .62, cy - r * .62, r * 1.24); c.fillStyle = a2; c.font = `400 2.5px ${CF}`; c.textAlign = 'center'; c.fillText(name, cx, base, w / n - 1); });
  c.restore(); }
function chain(c, x0, x1, base) { const w = x1 - x0, a = ACC(), a2 = ACC2(), vals = ['500', '1,000', '1,500', '2,000'], n = vals.length; c.save();
  const gx = i => x0 + 4 + i * (w * .62) / (n - 1), gy = i => base - 6 - i * 2.6, s = i => 5.2 + i * 1.1;
  c.strokeStyle = tint(a2, .4); c.lineWidth = .3; c.setLineDash([.6, .6]); c.beginPath(); vals.forEach((v, i) => i ? c.lineTo(gx(i), gy(i) - s(i) / 2) : c.moveTo(gx(i), gy(i) - s(i) / 2)); c.stroke(); c.setLineDash([]);
  vals.forEach((v, i) => { food(c, 'gem', gx(i) - s(i) / 2, gy(i) - s(i), s(i)); c.fillStyle = a2; c.font = `400 2.5px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(v, gx(i), gy(i) + 2.6); });
  const sx = x1 - w * .14, ss = 13; food(c, 'snowman', sx - ss / 2, base - ss - 1, ss); sticker(c, sx + ss * .55, base - ss - 1.5, 4.6, { text: '50,000', fill: a, tilt: 9, burst: true });
  c.fillStyle = a2; c.font = `600 2px ${SMF}`; LS(c, '.2px'); c.textAlign = 'left'; c.fillText('GEMS: +500 EACH IN A RUN', x0 + 2, base + 1.4); LS(c, '0px');
  c.restore(); }
/** A real capture (bonus illustration, screenshot) as a taped print in the scene's place; a labelled gap in preview when it is missing. */
let PV = false;
function capture(c, pg, M, H, h) { const im = PIMG[pg.id + ':art']; if (!im && !(PV && pg.capture)) return false;
  const fh = h - 4, fw = Math.min(M.w * .8, fh * 4 / 3), cx = (M.x + M.x1) / 2, cy = BASE(H) - h / 2 + .5; c.save(); c.translate(cx, cy); c.rotate(-1.4 * P / 180);
  c.save(); c.shadowColor = 'rgba(74,44,32,.4)'; c.shadowBlur = 1; c.shadowOffsetY = .4; c.fillStyle = WHITE; c.fillRect(-fw / 2 - 1.2, -fh / 2 - 1.2, fw + 2.4, fh + 2.4); c.restore();
  if (im) cover(c, im, -fw / 2, -fh / 2, fw, fh); else { c.strokeStyle = tint(ACC2(), .5); c.lineWidth = .3; c.setLineDash([1.2, 1]); c.strokeRect(-fw / 2, -fh / 2, fw, fh); c.setLineDash([]);
    c.fillStyle = ACC2(); c.font = `600 2.4px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; wrap(c, 'Capture: ' + pg.capture, fw - 4).slice(0, 3).forEach((l, i, a) => c.fillText(l, 0, (i - (a.length - 1) / 2) * 3)); }
  c.fillStyle = 'rgba(242,178,58,.7)'; c.save(); c.rotate(-.06); c.fillRect(-5, -fh / 2 - 2.6, 10, 2.8); c.restore(); c.restore(); return true; }
const SCENES = { arsenal, attacks: specials, chain, scoreboard, fireworks, skyline, balloons: balloonsScene, picnic: picnicScene, treats: treatsScene, teacups: teacupsScene };

const SCENE_H = { arsenal: 22, attacks: 25, chain: 24, scoreboard: 26, fireworks: 26, skyline: 24, balloons: 22, picnic: 25, treats: 22, teacups: 25 };

/** A row of admission tickets, one per label, gently tilted. */
function ticketRow(c, labels, title, x, w, y) {
  const a2 = ACC2(), cols = pal(); c.save();
  if (title) { c.fillStyle = a2; c.font = `600 2.1px ${SMF}`; LS(c, '.25px'); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(title.toUpperCase(), x, y + 1.6); LS(c, '0px'); y += 3.6; }
  const n = labels.length, g = 2.2, tw = (w - g * (n - 1)) / n, th = 9, tilts = [-3, 2, -1.5, 2.5, -2];
  labels.forEach((t, i) => { const cx = x + i * (tw + g) + tw / 2, cy = y + th / 2 + 1; c.save(); c.translate(cx, cy); c.rotate(tilts[i % 5] * P / 180);
    const n2 = 1, shape = () => { c.beginPath(); c.moveTo(-tw / 2, -th / 2); c.lineTo(tw / 2, -th / 2); c.lineTo(tw / 2, -n2); c.arc(tw / 2, 0, n2, -P / 2, P / 2, true); c.lineTo(tw / 2, th / 2); c.lineTo(-tw / 2, th / 2); c.lineTo(-tw / 2, n2); c.arc(-tw / 2, 0, n2, P / 2, -P / 2, true); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(74,44,32,.3)'; c.shadowBlur = .7; c.shadowOffsetY = .3; shape(); c.fillStyle = cols[i % cols.length]; c.fill(); c.restore();
    c.strokeStyle = WHITE; c.lineWidth = .25; c.setLineDash([.5, .45]); rr(c, -tw / 2 + 1.1, -th / 2 + 1.1, tw - 2.2, th - 2.2, .4); c.stroke(); c.setLineDash([]);
    let f = 3.2; c.font = `400 ${f}px ${CF}`; while (c.measureText(t).width > tw - 4 && f > 1.6) c.font = `400 ${f -= .1}px ${CF}`;
    c.fillStyle = i % cols.length === 0 ? WHITE : a2; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, 0, f * .36);
    c.restore(); });
  c.restore(); return y + th + 2;
}

/** Screenshots as tilted snapshot prints with a strip of tape. */
function snapshots(c, pg, ims, x, y0, y1) {
  const fw = 33, fh = 24.75, cs = 2.1, clh = 2.6, gap = 4.5, caps = String(pg.caption || '').split('|').map(s => s.trim()); c.font = `400 ${cs}px ${SMF}`;
  const bl = ims.map((im, i) => ({ im, cap: caps[i] ? wrap(c, caps[i], fw).slice(0, 3) : [] }));
  const tot = () => bl.reduce((s, b) => s + fh + 2.4 + (b.cap.length ? 1.3 + b.cap.length * clh : 0), 0) + gap * (bl.length - 1);
  while (tot() > y1 - y0 && bl.some(b => b.cap.length)) bl.forEach(b => { if (b.cap.length) b.cap.pop(); }); while (tot() > y1 - y0 && bl.length > 1) bl.pop();
  let y = pg.imgPos === 'top' ? y0 : y1 - tot();
  bl.forEach((b, i) => { const tilt = (i % 2 ? 1.8 : -1.6) * P / 180, cx = x + fw / 2, cy = y + (fh + 2.4) / 2; c.save(); c.translate(cx, cy); c.rotate(tilt);
    c.save(); c.shadowColor = 'rgba(74,44,32,.4)'; c.shadowBlur = 1; c.shadowOffsetY = .4; c.fillStyle = WHITE; c.fillRect(-fw / 2 - 1.2, -(fh + 2.4) / 2, fw + 2.4, fh + 2.4); c.restore();
    cover(c, b.im, -fw / 2, -(fh + 2.4) / 2 + 1.2, fw, fh); c.fillStyle = 'rgba(242,178,58,.7)'; c.save(); c.rotate(-.06); c.fillRect(-5, -(fh + 2.4) / 2 - 1.4, 10, 2.8); c.restore(); c.restore();
    y += fh + 2.4; if (b.cap.length) { y += 1.6; c.fillStyle = ACC2(); c.font = `600 ${cs}px ${SMF}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (const l of b.cap) { c.fillText(l, x, y + cs * .8); y += clh; } } y += gap; });
}

// ---------- pages ----------
function bodyBox(pg, W, H, idx, bare) {
  const M = MG(idx, W), sc = bare ? 0 : SCENE_H[pg.scene] || 0, tk = bare ? [] : String(pg.tickets || '').split('|').map(s => s.trim()).filter(Boolean);
  return { M, sc, tk, maxY: H - 12.5 - (sc ? sc + 1 : 0) - (tk.length ? 15 : 0) };
}
function feet(c, pg, W, H, M, sc, tk, y) {
  let ty = y;
  if (tk.length) { const lim = H - 12.5 - (sc ? sc + 1 : 0) - 14; ticketRow(c, tk, pg.ticketsTitle || '', M.x, M.w, Math.min(lim, ty + 2 + Math.max(0, (lim - ty - 2) * .5))); }
  BOARD = String(pg.board || '').split(';').map(e => e.split('|').map(t => t.trim())).filter(e => e[0]);
  const S = SCENES[pg.scene]; if (S && !capture(c, pg, M, H, sc)) S(c, M.x - 1, M.x1 + 1, BASE(H) - (pg.scene === 'scoreboard' ? 2.5 : 0));
}
function pText(c, pg, W, H, k, prev, idx, bare) {
  // Decoration never pushes copy off the page: if the text would not fit with the scene and tickets, they are left out.
  if (!bare && (pg.scene || pg.tickets) && pTextFits(c, pg, W, H, idx)) return pText(c, pg, W, H, k, prev, idx, true);
  PV = prev; const { M, sc, tk, maxY } = bodyBox(pg, W, H, idx, bare); paper(c, W, H); header(c, pg, W, M);
  const ims = Object.keys(PIMG).length ? [pg.id, pg.id + ':s1', pg.id + ':s2'].map(q => PIMG[q]).filter(Boolean) : []; let x = M.x, w = M.w;
  if (ims.length) { w = 63; x = M.right ? M.x : M.x1 - 63; snapshots(c, pg, ims, M.right ? M.x1 - 33 : M.x, TOP + 1, maxY); }
  let cut;
  if (pg.sticker) { const r = 9.2, sx = M.right || ims.length ? x + w - r - .5 : x + w - r - .5, sy = TOP + r + 1.2; sticker(c, sx, sy, r, { text: pg.sticker, note: pg.stickerNote || '', tilt: 10, fill: ACC() });
    cut = yy => yy < sy + r + 2.5 ? [0, 2 * r + 3.5] : [0, 0]; }
  const r = tflow(c, pg.body, x, TOP + 1, w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets'), cut });
  feet(c, pg, W, H, M, sc, tk, r.y); return r.over;
}
function pTextFits(c, pg, W, H, idx) { return ghost(c, () => { const { M, maxY } = bodyBox(pg, W, H, idx); const ims = [pg.id, pg.id + ':s1', pg.id + ':s2'].map(q => PIMG[q]).filter(Boolean);
  const w = ims.length ? 63 : M.w, cut = pg.sticker ? (yy => yy < TOP + 2 * 9.2 + 3.7 ? [0, 2 * 9.2 + 3.5] : [0, 0]) : undefined; return tflow(c, pg.body, M.x, TOP + 1, w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets'), cut }).over; }); }
function pWarning(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); header(c, pg, W, M);
  const bx = M.x, by = TOP, bw = M.w, bb = H - 12, ix = bx + 4, iw = bw - 8, size = 2.3, lh = size * 1.32, subs = { 2: 'Precautions', 3: 'Handling your disc' };
  const draw = () => { let y = by + 10.4, over = false; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = ACC(); c.font = `400 3.8px ${CF}`; c.fillText('Epilepsy warning', ix, by + 6.4);
    paras(pg.body).forEach((p, i) => { if (over) return;
      if (subs[i]) { y += lh * .25; if (y + 3.4 > bb - 3) { over = true; return; } c.fillStyle = ACC(); c.font = `400 2.9px ${CF}`; c.fillText(subs[i], ix, y + 2.2); y += 3.6; }
      c.font = `400 ${size}px ${SMF}`; c.fillStyle = INK; for (const l of wrap(c, p, iw)) { if (y + lh > bb - 2.5) { over = true; break; } c.fillText(l, ix, y + size * .8); y += lh; } y += lh * .45; });
    return { y, over }; };
  const m = ghost(c, draw), bh = (m.over ? bb : Math.min(bb, m.y + 3)) - by;
  c.save(); c.shadowColor = 'rgba(74,44,32,.25)'; c.shadowBlur = .9; c.shadowOffsetY = .3; c.fillStyle = WHITE; rr(c, bx, by, bw, bh, 2); c.fill(); c.restore();
  c.strokeStyle = ACC(); c.lineWidth = .3; c.setLineDash([.9, .6]); rr(c, bx + 1.1, by + 1.1, bw - 2.2, bh - 2.2, 1.3); c.stroke(); c.setLineDash([]);
  c.fillStyle = MUSTARD; c.save(); c.translate(bx + bw - 6, by + 5.6); c.rotate(.2); poly(c, [[0, -3], [3.2, 2.4], [-3.2, 2.4]]); c.fill(); c.strokeStyle = ACC2(); c.lineWidth = .3; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = ACC2(); c.fillRect(-.3, -1.2, .6, 2); dot(c, 0, 1.6, .35); c.restore();
  const wr = draw(); PV = prev; if (!wr.over) fitScene(c, pg.scene, M, H, by + bh + 2, pg); return wr.over;
}
function pContents(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); header(c, pg, W, M); const a2 = ACC2(), cols = pal();
  const rows = B.pages.map((p, i) => [p, i]).filter(([p, i]) => i !== idx && !['cover', 'back', 'notes', 'contents'].includes(p.type) && (p.title || '').trim());
  if (!rows.length) return false;
  const nc = 3, nr = Math.ceil(rows.length / nc), top = TOP + 9, bot = H - 37, pitch = Math.min(21, (bot - top) / Math.max(1, nr - 1 || 1)), cw = M.w / nc, rad = pitch / 2, sr = 4.4;
  const X = j => M.x + cw * (j + .5), Y = r => top + r * pitch, pos = n => { const r = Math.floor(n / nc), j = n % nc; return [X(r % 2 ? nc - 1 - j : j), Y(r)]; };
  // the footpath: a wide sandy band with a dashed centre line, snaking between the stops
  const path = () => { c.beginPath(); c.moveTo(X(0) - 11, Y(0)); for (let r = 0; r < nr; r++) { const last = r === nr - 1, ltr = r % 2 === 0, cnt = last ? rows.length - r * nc : nc, endX = ltr ? X(cnt - 1) : X(nc - cnt);
      c.lineTo(last ? endX + (ltr ? 7 : -7) : ltr ? X(nc - 1) : X(0), Y(r)); if (!last) { if (ltr) c.arc(X(nc - 1), Y(r) + rad, rad, -P / 2, P / 2); else c.arc(X(0), Y(r) + rad, rad, -P / 2, P / 2, true); } } };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; path(); c.strokeStyle = tint(MUSTARD, .45); c.lineWidth = 3.6; c.stroke(); path(); c.strokeStyle = a2; c.lineWidth = .28; c.setLineDash([.8, .8]); c.stroke(); c.restore();
  // start flag and finish
  const [fx, fy] = [X(0) - 11, Y(0)]; c.strokeStyle = a2; c.lineWidth = .3; c.beginPath(); c.moveTo(fx, fy + 1.5); c.lineTo(fx, fy - 5); c.stroke(); c.fillStyle = ACC(); poly(c, [[fx, fy - 5], [fx + 3.6, fy - 4], [fx, fy - 3]]); c.fill();
  rows.forEach(([p, i], n) => { const [x, y] = pos(n), col = cols[n % cols.length];
    c.save(); c.shadowColor = 'rgba(74,44,32,.35)'; c.shadowBlur = .8; c.shadowOffsetY = .3; c.fillStyle = WHITE; dot(c, x, y, sr + .7); c.restore();
    c.fillStyle = col; dot(c, x, y, sr); c.strokeStyle = WHITE; c.lineWidth = .25; c.setLineDash([.5, .45]); c.beginPath(); c.arc(x, y, sr - .85, 0, 7); c.stroke(); c.setLineDash([]);
    c.fillStyle = n % cols.length === 0 ? WHITE : a2; c.font = `400 4.4px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(String(i + 1), x, y + 1.55);
    c.font = `600 2.55px ${SMF}`; c.fillStyle = INK; const ls = wrap(c, p.title.trim(), cw - 3).slice(0, 2); ls.forEach((l, j) => c.fillText(l, x, y + sr + 3.6 + j * 2.9)); });
  { const n = rows.length - 1, r = Math.floor(n / nc), j = n % nc, ex = X(r % 2 ? nc - 1 - j : j) + (r % 2 ? -8.5 : 8.5); c.fillStyle = MUSTARD; star(c, ex, Y(r), 2.4, 1.1); c.strokeStyle = a2; c.lineWidth = .25; c.stroke(); }
  specials(c, M.x - 1, M.x1 + 1, BASE(H));
  return false;
}
/** Bestiary cards (an entries page with cards: true): each entry a taped snapshot from the game (manual.pages
 *  "<id>:<n>") with its name and a line or two, two to a row, tilted a little like photos pinned up at the park.
 *  The page's body follows under the cards. */
function pCards(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); header(c, pg, W, M); const its = items(pg), a = ACC(), a2 = ACC2(), gap = 5, cw = (M.w - gap) / 2, ih = cw * (its.length > 2 ? .5 : .62);
  let y = TOP + 3;
  for (let r = 0; r * 2 < its.length; r++) {
    let rowH = 0; const row = its.slice(r * 2, r * 2 + 2);
    row.forEach(([name, desc], j) => {
      const i = r * 2 + j, x = M.x + j * (cw + gap), im = PIMG[pg.id + ':' + i], tilt = ((i % 3) - 1) * .9 * P / 180;
      c.font = `400 2.3px ${SMF}`; const ls = wrap(c, desc || '', cw - 1).slice(0, 3), h = ih + 2.4 + 4.6 + ls.length * 2.9;
      c.save(); c.translate(x + cw / 2, y + ih / 2 + 1.2); c.rotate(tilt);
      c.save(); c.shadowColor = 'rgba(74,44,32,.4)'; c.shadowBlur = 1; c.shadowOffsetY = .4; c.fillStyle = WHITE; c.fillRect(-cw / 2, -ih / 2 - 1.2, cw, ih + 2.4); c.restore();
      if (im) cover(c, im, -cw / 2 + 1.2, -ih / 2, cw - 2.4, ih); else if (prev) { c.strokeStyle = tint(a2, .5); c.lineWidth = .3; c.setLineDash([1.2, 1]); c.strokeRect(-cw / 2 + 1.2, -ih / 2, cw - 2.4, ih); c.setLineDash([]); }
      c.fillStyle = 'rgba(242,178,58,.7)'; c.save(); c.rotate(-.08 + j * .14); c.fillRect(-4.5, -ih / 2 - 2.6, 9, 2.6); c.restore(); c.restore();
      const ty = y + ih + 2.4 + 4; c.fillStyle = a; c.font = `400 3.6px ${CF}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(name, x, ty);
      c.fillStyle = INK; c.font = `400 2.3px ${SMF}`; ls.forEach((l, q) => c.fillText(l, x, ty + 3.3 + q * 2.9)); rowH = Math.max(rowH, h);
    });
    y += rowH + 4;
  }
  if (pg.body) { c.font = `400 2.45px ${SMF}`; c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    for (const para of String(pg.body).split(/\n\s*\n/)) { for (const l of wrap(c, para.replace(/\n/g, ' '), M.w)) { if (y > BASE(H) - 2) return true; c.fillText(l, M.x, y + 2); y += 3.2; } y += 1.6; } }
  return y - 4 > H - 12;
}
function pEntries(c, pg, W, H, k, prev, idx) {
  if (pg.cards) return pCards(c, pg, W, H, k, prev, idx);
  const M = MG(idx, W); paper(c, W, H); header(c, pg, W, M); const its = items(pg), a = ACC(), a2 = ACC2(), weap = /weapon/i.test(pg.title || ''), T = its.length > 5 ? 9.6 : 13, tx = M.x + T + 3.5, tw = M.x1 - tx, top = TOP + 1.5, maxY = H - 12, gap = 3.2, d0 = weap ? 7.4 : 5.4;
  let size = 2.6, L = [], hs = []; for (size of [2.6, 2.45, 2.3, 2.15]) { L = its.map(([, d]) => richLines(c, descRuns(d), tw, size)); hs = L.map(ls => Math.max(T, d0 + ls.length * size * 1.32)); if (top + hs.reduce((s, h) => s + h, 0) + gap * (its.length - 1) <= maxY) break; }
  const lh = size * 1.32; let y = top, over = false;
  its.forEach(([name], i) => { if (over) return; if (y + hs[i] > maxY) { over = true; return; } const im = PIMG[pg.id + ':' + i], kind = foodOf(name), cx = M.x + T / 2, cy = y + T / 2;
    // a picnic plate with the food doodle on it
    c.save(); c.shadowColor = 'rgba(74,44,32,.3)'; c.shadowBlur = .8; c.shadowOffsetY = .3; c.fillStyle = WHITE; dot(c, cx, cy, T / 2); c.restore();
    c.strokeStyle = tint(pal()[i % 5], .8); c.lineWidth = .6; c.beginPath(); c.arc(cx, cy, T / 2 - 1.1, 0, 7); c.stroke();
    if (im) { c.save(); c.beginPath(); c.arc(cx, cy, T / 2 - 1.5, 0, 7); c.clip(); containC(c, im, M.x + 1.5, y + 1.5, T - 3, T - 3); c.restore(); }
    else if (kind) food(c, kind, M.x + 2.2, y + 2.2, T - 4.4);
    else { c.fillStyle = a2; c.font = `400 6px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((name[0] || '?').toUpperCase(), cx, cy + .3); }
    c.fillStyle = a; c.font = `400 4.2px ${CF}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(name, tx, y + 3.4);
    if (weap) { for (let p = 0; p < 4; p++) { c.fillStyle = MUSTARD; star(c, tx + 1 + p * 2.5, y + 5.5, 1.05, .48); c.strokeStyle = a2; c.lineWidth = .18; c.stroke(); } c.fillStyle = a2; c.font = `600 1.75px ${SMF}`; LS(c, '.12px'); c.fillText('POWER 1–4', tx + 10.6, y + 6.15); LS(c, '0px'); }
    let dy = y + d0; for (const ln of L[i]) { drawRich(c, ln, tx, dy + size * .8, size); dy += lh; }
    y += hs[i] + gap; if (i < its.length - 1) { c.fillStyle = tint(a2, .4); for (let x = M.x; x < M.x1; x += 1.3) dot(c, x, y - gap / 2, .16); } });
  PV = prev; if (!over) fitScene(c, pg.scene, M, H, y, pg);
  return over;
}
function drawRich(c, line, x, y, size) { c.font = `400 ${size}px ${SMF}`; const sp = c.measureText(' ').width, a = ACC(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  for (const wd of line) { for (const p of wd) { c.font = pFont(p, size); c.fillStyle = p.a ? a : INK; c.fillText(p.t, x, y); x += c.measureText(p.t).width; } x += sp; } }
function pControls(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); header(c, pg, W, M);
  // the controller sits on a round picnic plate
  const cx = M.x + M.w / 2, cy = 52;
  c.save(); c.shadowColor = 'rgba(74,44,32,.22)'; c.shadowBlur = 1; c.shadowOffsetY = .4; c.fillStyle = WHITE; c.beginPath(); c.ellipse(cx, cy - .5, 29, 15.5, 0, 0, 7); c.fill(); c.restore();
  c.strokeStyle = tint(ACC(), .3); c.lineWidth = .5; c.setLineDash([.9, .7]); c.beginPath(); c.ellipse(cx, cy + 1.5, 26.5, 15, 0, 0, 7); c.stroke(); c.setLineDash([]);
  return pControlsBody(c, pg, W, H, M);
}
// The prototype's controller layout (src/render/manual/controls.js) with the picnic text styling.
function pControlsBody(c, pg, W, H, M) {
  const pw = 50, cx = M.x + M.w / 2, cy = 52, A = pad(c, cx, cy, pw), box = A._box, a = ACC();
  const L = [], R = [], S = [], other = []; for (const it of items(pg)) { const kk = keyOf(it[0]); if (!Object.prototype.hasOwnProperty.call(A, kk) || kk[0] === '_') other.push(it); else { const e = { k: kk, name: it[0], desc: it[1] || '' }; if (kk === 'start' || kk === 'select') S.push(e); else (['l1', 'l2', 'dpad'].includes(kk) ? L : R).push(e); } }
  const byY = s => (p, q) => A[p.k][1] - A[q.k][1] || s * (A[q.k][0] - A[p.k][0]); L.sort(byY(-1)); R.sort(byY(1));
  const colR = box.r + 2.5, colLE = box.l - 2.5, lr = labelCol(c, R, 1, A, colR, M.x1 - colR, TOP), ll = labelCol(c, L, -1, A, M.x, colLE - M.x, TOP);
  const lead = pts => { c.strokeStyle = a; c.lineWidth = .25; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.fillStyle = a; dot(c, ...pts[pts.length - 1], .55); };
  for (const [res, side, tx] of [[lr, 1, colR], [ll, -1, colLE]]) for (const { e, y, pts } of res.rows) { lead(pts); c.textAlign = side > 0 ? 'left' : 'right'; c.textBaseline = 'alphabetic'; c.fillStyle = ACC2(); c.font = `400 2.9px ${CF}`; c.fillText(e.name, tx, y + 2.2); c.fillStyle = INK; c.font = `400 2.3px ${SMF}`; e.lines.forEach((l, j) => c.fillText(l, tx, y + 2.2 + 2.9 + j * 2.75)); }
  const sb = box.b + 4.6; if (S.length) { S.sort((p, q) => A[p.k][0] - A[q.k][0]); const two = S.length === 2;
    S.forEach((e, i) => { const [sx, sy] = A[e.k]; c.font = `400 2.9px ${CF}`; const nw = c.measureText(e.name + ' ').width; c.font = `400 2.3px ${SMF}`; const tw = nw + c.measureText(e.desc).width;
      let x0 = two ? (i === 0 ? sx + 1.2 - tw : sx - 1.2) : sx - tw / 2; x0 = Math.max(M.x, Math.min(M.x1 - tw, x0)); lead([[sx, sb - 2.7], [sx, sy]]);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = ACC2(); c.font = `400 2.9px ${CF}`; c.fillText(e.name, x0, sb); c.fillStyle = INK; c.font = `400 2.3px ${SMF}`; c.fillText(e.desc, x0 + nw, sb); }); }
  let y = Math.max(S.length ? sb + 1 : box.b, lr.bottom, ll.bottom) + 4; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  for (const [name, desc] of other) { c.font = `600 2.6px ${SMF}`; c.fillStyle = INK; c.fillText(name + ':', M.x, y + 2.1); const nw = c.measureText(name + ': ').width; c.font = `400 2.6px ${SMF}`; c.fillText(desc || '', M.x + nw, y + 2.1); y += 3.8; }
  // the closing note on a cream card
  const m = ghost(c, () => tflow(c, pg.body, M.x + 3, y + 3, M.w - 6, H - 13));
  if (String(pg.body || '').trim()) { c.fillStyle = WHITE; rr(c, M.x, y, M.w, m.y - y + 1, 1.6); c.fill(); c.strokeStyle = tint(ACC(), .5); c.lineWidth = .25; c.setLineDash([.7, .5]); rr(c, M.x + .8, y + .8, M.w - 1.6, m.y - y - .6, 1); c.stroke(); c.setLineDash([]); }
  const r = tflow(c, pg.body, M.x + 3, y + 3, M.w - 6, H - 13);
  const cyc = String(pg.cycle || '').split('|').map(t => t.trim()).filter(Boolean);
  if (!r.over && cyc.length > 1 && BASE(H) - r.y > 15) cycleStrip(c, cyc, M, r.y + Math.max(3, (BASE(H) - r.y - 13) / 2));
  return r.over;
}
/** The weapon cycle as plates joined by arrows, looping back to the start. */
function cycleStrip(c, names, M, y) { const n = names.length, s = 9, gap = (M.w - n * s) / n, a2 = ACC2(), cols = pal();
  names.forEach((t, i) => { const x = M.x + gap / 2 + i * (s + gap), cx = x + s / 2, cy = y + s / 2;
    c.save(); c.shadowColor = 'rgba(74,44,32,.3)'; c.shadowBlur = .7; c.shadowOffsetY = .3; c.fillStyle = WHITE; dot(c, cx, cy, s / 2); c.restore();
    c.strokeStyle = tint(cols[i % 5], .8); c.lineWidth = .45; c.beginPath(); c.arc(cx, cy, s / 2 - .8, 0, 7); c.stroke();
    const k = iconKind(t); if (k) food(c, k, x + 1.5, y + 1.5, s - 3);
    c.fillStyle = a2; c.font = `400 2.6px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, cx, y + s + 3);
    if (i < n - 1) { const ax0 = x + s + 1.2, ax1 = x + s + gap - 1.2; c.strokeStyle = ACC(); c.lineWidth = .35; c.setLineDash([.7, .5]); c.beginPath(); c.moveTo(ax0, cy); c.lineTo(ax1 - .6, cy); c.stroke(); c.setLineDash([]);
      c.fillStyle = ACC(); poly(c, [[ax1, cy], [ax1 - 1.4, cy - .9], [ax1 - 1.4, cy + .9]]); c.fill(); } });
  // the loop back from last to first
  const xa = M.x + gap / 2 + s / 2, xb = M.x + gap / 2 + (n - 1) * (s + gap) + s / 2, yl = y - 1.8; c.strokeStyle = tint(ACC(), .6); c.lineWidth = .3; c.setLineDash([.7, .5]);
  c.beginPath(); c.moveTo(xb, y - .3); c.quadraticCurveTo(xb, yl - 1.2, (xa + xb) / 2, yl - 1.2); c.quadraticCurveTo(xa, yl - 1.2, xa, y - .3); c.stroke(); c.setLineDash([]);
  c.fillStyle = tint(ACC(), .6); poly(c, [[xa, y - .2], [xa - .9, y - 1.6], [xa + .9, y - 1.6]]); c.fill(); }
function pCredits(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); header(c, pg, W, M); const cols = pal(), a2 = ACC2();
  const lines = String(pg.body || '').split('\n').map(s => s.trim()).filter(Boolean);
  // One column of name cards, or two when a long staff list would not fit above the scene (the scene is then left out).
  const lay = n => { const cw = n === 1 ? M.w * .74 : (M.w - 4) / 2; c.font = `600 3.1px ${SMF}`;
    const L = lines.map(l => { const m = l.match(/^([^:]{1,60}):\s*(.+)$/); return m ? { role: m[1], name: wrap(c, m[2], cw - 4) } : { role: '', name: wrap(c, l, cw - 4) }; });
    const hOf = e => (e.role ? 4.6 : 1.6) + e.name.length * 3.9 + 2.2, per = Math.ceil(L.length / n), colH = q => L.slice(q * per, q * per + per).reduce((s, e) => s + hOf(e) + 3.2, 0) - 3.2;
    return { cw, L, hOf, per, total: Math.max(...Array.from({ length: n }, (_, q) => colH(q))) }; };
  let n = 1, Lo = lay(1); const scene = H - FOOT - 24;
  if (TOP + 2 + Lo.total > (pg.scene ? scene : H - 13)) { n = 2; Lo = lay(2); }
  const { cw, L, hOf, per, total } = Lo, gap = 3.2, room = (n === 1 && pg.scene ? scene : H - 13) - TOP - 2;
  const y0 = TOP + 2 + Math.max(0, (room - total) * .5); let over = false;
  L.forEach((e, i) => { const q = Math.floor(i / per), cx = n === 1 ? M.x + M.w / 2 : M.x + cw / 2 + q * (cw + 4);
    let y = y0; for (let j = q * per; j < i; j++) y += hOf(L[j]) + gap;
    const h = hOf(e); if (y + h > H - 13) { over = true; return; } const x = cx - cw / 2, tilt = (i % 2 ? 2.2 : -2) * P / 180 / n;
    c.save(); c.translate(cx, y + h / 2); c.rotate(tilt); c.translate(-cx, -(y + h / 2));
    c.save(); c.shadowColor = 'rgba(74,44,32,.3)'; c.shadowBlur = .8; c.shadowOffsetY = .3; c.fillStyle = WHITE; rr(c, x, y, cw, h, 1.6); c.fill(); c.restore();
    if (e.role) { c.save(); rr(c, x, y, cw, h, 1.6); c.clip(); c.fillStyle = cols[i % cols.length]; c.fillRect(x, y, cw, 3.6); c.restore();
      c.fillStyle = i % cols.length === 0 ? WHITE : a2; c.font = `400 2.5px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(e.role, cx, y + 2.65); }
    c.fillStyle = INK; c.font = `600 3.1px ${SMF}`; c.textAlign = 'center'; let ny = y + (e.role ? 4.6 : 1.6) + 3; for (const nm of e.name) { c.fillText(nm, cx, ny); ny += 3.9; }
    c.fillStyle = 'rgba(242,178,58,.75)'; c.save(); c.translate(i % 2 ? x + cw - 3 : x + 3, y - .2); c.rotate(i % 2 ? .6 : -.6); c.fillRect(-3, -1, 6, 2); c.restore();
    c.restore(); });
  PV = prev; if (pg.scene && n === 1) fitScene(c, pg.scene, M, H, scene, pg);
  return over;
}
function pNotes(c, pg, W, H, k, prev, idx) { const M = MG(idx, W); paper(c, W, H); header(c, pg, W, M); c.strokeStyle = tint(ACC(), .3); c.lineWidth = .2; for (let y = 29; y < H - 13; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); } }
/** Back page: the prototype's back (logo box, serial and small print stay put) with a scalloped awning and a picnic spread. */
function pBackPicnic(c, pg, W, H, k, prev) {
  pBack(c, pg, W, H, k, prev);
  const art = PIMG['back:art'], shots = ['back:s1', 'back:s2', 'back:s3'].map(q => PIMG[q]).filter(Boolean);
  if (art) { // real key art across the top, then the game's own screenshots as taped prints
    const ay = 9.5, ah = H * .42; c.save(); c.beginPath(); c.rect(-BL.l, ay, W + BL.l + BL.r, ah); c.clip(); cover(c, art, -BL.l, ay, W + BL.l + BL.r, ah); c.restore();
    c.fillStyle = ACC(); c.fillRect(-BL.l, ay + ah, W + BL.l + BL.r, .8);
    awning(c, W, 8.2);
    if (shots.length) { const n = shots.length, g = 4, fw = Math.min(31, (W - 16 - g * (n - 1)) / n), fh = fw * .75, tot = n * fw + (n - 1) * g, x0 = (W - tot) / 2, y0 = ay + ah + 5.5, tilts = [-3, 2, -2.4];
      shots.forEach((im, i) => { const cx = x0 + i * (fw + g) + fw / 2, cy = y0 + fh / 2 + (i === 1 ? .8 : 0); c.save(); c.translate(cx, cy); c.rotate(tilts[i % 3] * P / 180);
        c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.1; c.shadowOffsetY = .4; c.fillStyle = WHITE; c.fillRect(-fw / 2 - 1.1, -fh / 2 - 1.1, fw + 2.2, fh + 2.2); c.restore();
        cover(c, im, -fw / 2, -fh / 2, fw, fh); c.fillStyle = 'rgba(242,178,58,.75)'; c.save(); c.rotate(-.08); c.fillRect(-4.5, -fh / 2 - 2.4, 9, 2.6); c.restore(); c.restore(); }); }
    return;
  }
  awning(c, W, 8.2);
  const kinds = ['potato', 'cone', 'pie', 'jelly'], s = 13, g = 4.5, tot = kinds.length * s + (kinds.length - 1) * g, x0 = (W - tot) / 2, y = H * .42 + 8;
  kinds.forEach((kd, i) => { const cx = x0 + i * (s + g) + s / 2, cy = y + s / 2; c.fillStyle = WHITE; dot(c, cx, cy, s / 2); c.strokeStyle = tint(ACC(), .5); c.lineWidth = .5; c.beginPath(); c.arc(cx, cy, s / 2 - 1.1, 0, 7); c.stroke(); food(c, kd, cx - s / 2 + 2.2, cy - s / 2 + 2.2, s - 4.4); });
  { const gy = H * .42 + 26; c.save(); ginghamCells(c, ACC(), -BL.l, gy, W + BL.r, gy + 3.6, 1.2); c.restore(); c.fillStyle = MUSTARD; for (let x = 4; x < W; x += 6) star(c, x + 1, gy + 7, .7, .32); }
  sparkle(c, W * .2, H * .3, 1.6, MUSTARD); sparkle(c, W * .82, H * .27, 1.2, WHITE); sparkle(c, W * .74, H * .36, .9, MUSTARD);
}

export const PICNIC = { cover: (...a) => coverPage(...a), warning: pWarning, contents: pContents, text: pText, controls: pControls, entries: pEntries, credits: pCredits, notes: pNotes, back: pBackPicnic };
export { folio as picnicFolio };
