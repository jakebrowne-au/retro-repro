// Game Boy PAL cardboard box: the panels (front, back, sides, ends) and the flat reverse-tuck dieline they print on.
// Every measurement comes from spec.js (P). Logo, seal and publisher slots only show the owner's own files
// (images.logo, images.mark, images.seal, images.fpub, images.pub); nothing here draws a trademark.
// Frames follow the house signature draw(c, k, b, prev): k = px per mm, b = bleed in mm, prev = editor preview.
import { S, IMG, P, SF, SMF, B } from '../../src/render/cover/state.js';
import { art, dashed, placeholder } from '../../src/render/cover/common.js';
import { cover, containC, rr } from '../../src/render/images.js';
import { wrap, fitFont, vtext } from '../../src/render/text.js';
import { ean13 } from '../../src/render/barcode.js';

const bandCol = () => S.gbBand || P.front.band.col;
const ink = () => S.gbInk || P.front.band.ink || '#fff';
// Dark slot outlines on a light band (Game Boy Color).
const lightBand = () => { const m = /^#?([0-9a-f]{6})$/i.exec(bandCol()); if (!m) return false; const n = parseInt(m[1], 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) > 150; };
const backCol = () => S.gbBack || '#f4f1ea';
const backInk = () => S.gbBackInk || '#161616';
const title = () => S.spine || String(S.title || '').toUpperCase();

// Clip to a panel, widened by e = { t, r, b, l } where the edge is a cut edge, so art runs into the bleed.
function clipTo(c, x, y, w, h, e = {}) {
  c.beginPath(); c.rect(x - (e.l || 0), y - (e.t || 0), w + (e.l || 0) + (e.r || 0), h + (e.t || 0) + (e.b || 0)); c.clip();
}
// cover.showSlots draws the empty slots in exports too (the template demo uses it, so the viewer shows them).
const slot = (c, img, x, y, w, h, label, prev, dk) => { if (img) containC(c, img, x, y, w, h); else if (prev || S.showSlots) dashed(c, x, y, w, h, label, dk); };
// A slot whose image is turned rot degrees inside the upright frame x, y, w, h (a horizontal logo file reading up or
// down a band). The empty slot shows as the upright frame.
function rotSlot(c, img, x, y, w, h, rot, label, prev, dk) {
  if (!img || !rot) return slot(c, img, x, y, w, h, label, prev, dk);
  const q = Math.abs(rot) % 180 === 90, fw = q ? h : w, fh = q ? w : h;
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot * Math.PI / 180); containC(c, img, -fw / 2, -fh / 2, fw, fh); c.restore();
}
// The band's fill: flat colour, or a left-to-right sheen standing in for the silver foil.
function bandFill(c, x, w) {
  const bd = P.front.band; if (S.gbBand || !bd.sheen) return bandCol();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, bd.sheen[0]); g.addColorStop(1, bd.sheen[1]); return g;
}

// ---------- panels (drawn at 1 unit = 1 mm, top-left at x, y) ----------

export function frontPanel(c, x, y, prev, e = {}) {
  const { w, h } = P.box, f = P.front, bw = w * f.band.w;
  c.save(); clipTo(c, x, y, w, h, e);
  // Art fills the panel right of the band (and the bleed above, below and right).
  art(c, x + bw, y - (e.t || 0), w - bw + (e.r || 0), h + (e.t || 0) + (e.b || 0));
  if (prev && !IMG.art) { c.fillStyle = 'rgba(255,255,255,.6)'; c.font = `600 4px ${B}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Drop front art here', x + bw + (w - bw) / 2, y + h / 2); }
  // Band down the left edge: the Nintendo oval at the top (images.mark), the console wordmark turned to read up the
  // band (images.logo), and an optional PAL strip at the foot (spec front.pal; the reference boxes have none).
  c.fillStyle = bandFill(c, x - (e.l || 0), bw + (e.l || 0)); c.fillRect(x - (e.l || 0), y - (e.t || 0), bw + (e.l || 0), h + (e.t || 0) + (e.b || 0));
  const mk = f.mark, lg = f.logo;
  if (mk) slot(c, IMG.mark, x + w * mk.x, y + h * mk.y, w * mk.w, h * mk.h, 'Nintendo', prev, lightBand());
  rotSlot(c, IMG.logo, x + w * lg.x, y + h * lg.y, w * lg.w, h * lg.h, lg.rot, 'console logo', prev, lightBand());
  let py = y + h;
  if (f.pal) {
    const lp = bw * .12, ph = f.pal.h; py = y + h - f.pal.bottom - ph;
    c.fillStyle = '#fff'; c.fillRect(x + lp, py, bw - 2 * lp, ph);
    if (lightBand()) { c.strokeStyle = '#000'; c.lineWidth = .15; c.strokeRect(x + lp, py, bw - 2 * lp, ph); }
    c.fillStyle = '#000'; c.font = `700 ${ph * .7}px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PAL VERSION', x + bw / 2, py + ph / 2 + .1, bw - 2 * lp - .6);
  }
  // The front repro line is optional (cover.frontRepro false: the owner marks pieces with stickers).
  if (S.frontRepro !== false && S.repro) vtext(c, S.repro, x + bw / 2, py - 3, `400 1.8px ${SMF()}`, lightBand() ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.75)', -Math.PI / 2);
  const ax = x + bw, aw = w - bw;
  // Title logo (images.tlogo) or set title across the top of the art.
  const t = f.title, tx = ax + aw * t.x, tw = aw * t.w;
  if (IMG.tlogo) containC(c, IMG.tlogo, tx, y + t.top, tw, h * .26);
  else if (S.showTitle !== false && S.title) {
    const sz = fitFont(c, S.title, 800, SF(), t.max, t.min, tw, 2); c.font = `800 ${sz}px ${SF()}`;
    c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 1.5; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'top';
    wrap(c, S.title, tw).forEach((l, i) => c.fillText(l, tx, y + t.top + i * sz * .95)); c.restore();
  }
  // Publisher slot (bottom left of the art) and the licence seal slot (bottom right).
  const fp = f.fpub; slot(c, IMG.fpub, ax + fp.left, y + h - fp.bottom - fp.h, fp.w, fp.h, 'publisher', prev);
  const sl = f.seal; slot(c, IMG.seal, x + w - sl.right - sl.w, y + h - sl.bottom - sl.h, sl.w, sl.h, 'seal', prev);
  c.restore();
}

export function backPanel(c, x, y, prev, e = {}) {
  const { w, h } = P.box, bk = P.back, sf = P.safe.trim, inner = w - 2 * sf;
  c.save(); clipTo(c, x, y, w, h, e);
  c.fillStyle = backCol(); c.fillRect(x - (e.l || 0), y - (e.t || 0), w + (e.l || 0) + (e.r || 0), h + (e.t || 0) + (e.b || 0));
  if (IMG.bg) { c.save(); c.globalAlpha = S.bgAlpha != null ? +S.bgAlpha : 1; cover(c, IMG.bg, x, y, w, h); c.restore(); }
  // Header strip: title logo or title on the left, console logo slot on the right.
  const hh = bk.head.h; c.fillStyle = bandCol(); c.fillRect(x - (e.l || 0), y - (e.t || 0), w + (e.l || 0) + (e.r || 0), hh + (e.t || 0));
  const lw = bk.head.logoW, tw = inner - lw - 3;
  slot(c, IMG.mark || IMG.logo, x + w - sf - lw, y + 2.5, lw, hh - 5, 'console logo', prev, lightBand());
  if (IMG.tlogo) containC(c, IMG.tlogo, x + sf, y + 2, tw, hh - 4);
  else { const sz = fitFont(c, S.title, 800, SF(), 9, 4, tw, 1); c.font = `800 ${sz}px ${SF()}`; c.fillStyle = ink(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(S.title, x + sf, y + hh / 2, tw); }
  let cy = y + hh + 3;
  // Tagline.
  if (S.tag) { c.fillStyle = backInk(); const sz = fitFont(c, S.tag, 700, SF(), 4.2, 2.6, inner, 2); c.font = `700 ${sz}px ${SF()}`; c.textAlign = 'left'; c.textBaseline = 'top';
    for (const l of wrap(c, S.tag, inner)) { c.fillText(l, x + sf, cy); cy += sz * 1.1; } cy += 1.5; }
  // Screenshots in Game Boy proportions.
  const n = bk.shots.n, g = bk.shots.gap, sw = (inner - g * (n - 1)) / n, sh = sw / bk.shots.aspect;
  for (let i = 0; i < n; i++) { const sx = x + sf + i * (sw + g), im = IMG.shots && IMG.shots[i];
    c.fillStyle = '#000'; c.fillRect(sx - .5, cy - .5, sw + 1, sh + 1);
    if (im) cover(c, im, sx, cy, sw, sh); else { placeholder(c, sx, cy, sw, sh); if (prev) dashed(c, sx, cy, sw, sh, 'screenshot'); } }
  cy += sh + 3;
  // Blurb: fitted to the room above the footer.
  const foot = y + h - sf - bk.legalH - 2, room = foot - cy;
  if (S.blurb && room > 6) { let sz = 2.9; c.textAlign = 'left'; c.textBaseline = 'top';
    for (; sz > 1.9; sz -= .1) { c.font = `400 ${sz}px ${B}`; if (wrap(c, S.blurb, inner).length * sz * 1.28 <= room) break; }
    c.font = `400 ${sz}px ${B}`; c.fillStyle = backInk(); wrap(c, S.blurb, inner).forEach((l, i) => { if (cy + (i + 1) * sz * 1.28 <= foot + .5) c.fillText(l, x + sf, cy + i * sz * 1.28); }); }
  // Footer: features and legal text on the left, publisher slot, barcode panel on the right, repro line at the foot.
  const bc = bk.barcode, bx = x + w - bc.right - bc.w, by = y + h - bc.bottom - bc.h, lx = x + sf, lwid = bx - 3 - lx;
  c.fillStyle = '#fff'; c.fillRect(bx, by, bc.w, bc.h);
  if (S.ean) ean13(c, S.ean, bx + 1.5, by + 1.5, bc.w - 3, bc.h - 5.2, SMF());
  c.fillStyle = '#000'; c.font = `500 1.9px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(S.serial || '', bx + bc.w / 2, by + bc.h - .9, bc.w - 2);
  const fy = y + h - bc.bottom - bc.h;
  if (IMG.pub || prev || S.showSlots) slot(c, IMG.pub, lx, fy, 18, 7, 'publisher', prev, true);
  const feats = String(S.feat || '').split('\n').filter(Boolean);
  c.font = `600 2px ${SMF()}`; c.fillStyle = backInk(); c.textAlign = 'left'; c.textBaseline = 'top';
  let ly = fy + ((IMG.pub || prev || S.showSlots) ? 8.2 : 0); if (feats.length) { c.fillText(feats.join('  ·  '), lx, ly, lwid); ly += 2.8; }
  c.font = `400 1.55px ${SMF()}`; c.fillStyle = backInk();
  for (const l of wrap(c, S.legal || '', lwid)) { if (ly > y + h - sf - 3.2) break; c.fillText(l, lx, ly); ly += 1.9; }
  c.font = `700 1.8px ${SMF()}`; c.textBaseline = 'alphabetic'; c.fillText(S.foot || 'Fan-made reproduction', lx, y + h - sf, lwid);
  c.restore();
}

// A side panel d wide and h tall, as on the reference boxes: the back's colour, the title reading top to bottom from
// the top, and the Nintendo oval (images.mark) turned the same way at the foot. The serial stays on the back.
export function sidePanel(c, x, y, prev, e = {}) {
  const { h, d } = P.box, sd = P.side, t = title();
  c.save(); clipTo(c, x, y, d, h, e);
  c.fillStyle = backCol(); c.fillRect(x - (e.l || 0), y - (e.t || 0), d + (e.l || 0) + (e.r || 0), h + (e.t || 0) + (e.b || 0));
  // Title: the title logo turned 90° into the top of the side, else set type.
  const tt = y + h * sd.title.top, tl = h * sd.title.len, th = d * sd.title.h;
  if (IMG.tlogo) rotSlot(c, IMG.tlogo, x + (d - th) / 2, tt, th, tl, 90, 'title', prev, true);
  else {
    let sz = Math.min(th, 11); c.font = `800 ${sz}px ${SF()}`; while (c.measureText(t).width > tl && sz > 3) c.font = `800 ${sz -= .2}px ${SF()}`;
    c.save(); c.translate(x + d / 2, tt); c.rotate(Math.PI / 2); c.fillStyle = backInk(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, 0, .2); c.restore();
  }
  const m = sd.mark, ml = h * m.len, mh = d * m.h;
  rotSlot(c, IMG.mark, x + d * m.x, y + h - h * m.bottom - ml, mh, ml, 90, 'Nintendo', prev, true);
  c.restore();
}

// An end panel w wide and d tall (top or bottom of the box): the title centred, logo slot on the left.
export function endPanel(c, x, y, prev, e = {}) {
  const { w, d } = P.box, sf = P.safe.trim;
  c.save(); clipTo(c, x, y, w, d, e);
  c.fillStyle = bandCol(); c.fillRect(x - (e.l || 0), y - (e.t || 0), w + (e.l || 0) + (e.r || 0), d + (e.t || 0) + (e.b || 0));
  const lw = d * 1.3; slot(c, IMG.mark || IMG.logo, x + sf, y + d * .2, lw, d * .6, 'logo', prev, lightBand());
  const tw = w - 2 * sf - lw - 3, sz = fitFont(c, title(), 800, SF(), Math.min(d * .42, 10), 3, tw, 1);
  c.font = `800 ${sz}px ${SF()}`; c.fillStyle = ink(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title(), x + sf + lw + 3 + tw / 2, y + d / 2 + .2, tw);
  c.restore();
}

// ---------- dieline ----------

/** Panel and flap rectangles of the flat box, in mm from the dieline's top-left. */
export function layout(spec = P) {
  const { w, h, d } = spec.box, L = spec.dieline, g = L.glue, T = d + L.tongue, dust = d * L.dust;
  const X = { glue: 0, back: g, left: g + w, front: g + w + d, right: g + 2 * w + d, end: g + 2 * w + 2 * d };
  return {
    W: X.end, H: h + 2 * T, T, X, dust,
    panels: [
      { id: 'back', x: X.back, y: T, w, h }, { id: 'left', x: X.left, y: T, w: d, h },
      { id: 'front', x: X.front, y: T, w, h }, { id: 'right', x: X.right, y: T, w: d, h },
      { id: 'top', x: X.back, y: T - d, w, h: d }, { id: 'bottom', x: X.front, y: T + h, w, h: d },
    ],
  };
}

// The cut outline as a path, clockwise from the glue flap's top-left.
function outline(c, Lt) {
  const { w, h, d } = P.box, L = P.dieline, { X, T, dust } = Lt, tg = L.tongue, r = L.tongueR, dt = L.dustTaper, gt = L.glueTaper;
  c.beginPath();
  c.moveTo(X.glue, T + gt); c.lineTo(X.back, T);
  // Top: back end panel and its tongue, then the left dust flap, then along the front's top edge, right dust flap.
  c.lineTo(X.back, T - d); c.lineTo(X.back, T - d - tg + r); c.arcTo(X.back, T - d - tg, X.back + r, T - d - tg, r);
  c.lineTo(X.left - r, T - d - tg); c.arcTo(X.left, T - d - tg, X.left, T - d - tg + r, r); c.lineTo(X.left, T - d);
  c.lineTo(X.left, T - dust + dt); c.lineTo(X.left + dt, T - dust); c.lineTo(X.front - 1, T - dust); c.lineTo(X.front - .5, T);
  c.lineTo(X.right, T);
  c.lineTo(X.right + .5, T - dust); c.lineTo(X.end - dt, T - dust); c.lineTo(X.end, T - dust + dt);
  // Right edge, then the bottom: right dust flap, front end panel and its tongue, left dust flap, back's bottom edge.
  c.lineTo(X.end, T + h + dust - dt); c.lineTo(X.end - dt, T + h + dust); c.lineTo(X.right + .5, T + h + dust); c.lineTo(X.right, T + h);
  c.lineTo(X.right, T + h + d + tg - r); c.arcTo(X.right, T + h + d + tg, X.right - r, T + h + d + tg, r);
  c.lineTo(X.front + r, T + h + d + tg); c.arcTo(X.front, T + h + d + tg, X.front, T + h + d + tg - r, r); c.lineTo(X.front, T + h + d);
  c.lineTo(X.front, T + h + dust - dt); c.lineTo(X.front - dt, T + h + dust); c.lineTo(X.left + 1, T + h + dust); c.lineTo(X.left + .5, T + h);
  c.lineTo(X.back, T + h); c.lineTo(X.glue, T + h - gt); c.closePath();
}

function folds(c, Lt) {
  const { w, h, d } = P.box, { X, T } = Lt;
  const seg = [[X.back, T, X.back, T + h], [X.left, T, X.left, T + h], [X.front, T, X.front, T + h], [X.right, T, X.right, T + h],
    [X.back, T, X.left, T], [X.back, T - d, X.left, T - d], [X.front, T + h, X.right, T + h], [X.front, T + h + d, X.right, T + h + d],
    [X.left, T, X.front, T], [X.right, T, X.end, T], [X.left, T + h, X.front, T + h], [X.right, T + h, X.end, T + h], [X.back, T + h, X.left, T + h]];
  // Only real hinges: drop the back's bottom edge and the front's top edge, which are cut.
  c.beginPath(); for (const [a, b2, e2, f2] of seg) { if ((b2 === T + h && a === X.back && e2 === X.left) || (b2 === T && a === X.front)) continue; c.moveTo(a, b2); c.lineTo(e2, f2); } c.stroke();
}

export function drawDieline(c, k, b, prev) {
  const Lt = layout(), { T } = Lt, { w, h } = P.box;
  c.save(); c.scale(k, k); c.translate(b, b);
  // Base colour over the whole shape plus bleed, so flaps and cut edges are covered.
  outline(c, Lt); c.fillStyle = bandCol(); c.fill(); c.lineJoin = 'round'; c.lineWidth = 2 * b; c.strokeStyle = bandCol(); if (b) c.stroke();
  const X = Lt.X;
  backPanel(c, X.back, T, prev, { b });
  sidePanel(c, X.left, T, prev);
  frontPanel(c, X.front, T, prev, { t: b });
  sidePanel(c, X.right, T, prev, { r: b });
  // Top end hinges on the back: drawn upside down so it reads from the front once folded. Bottom end reads upright.
  c.save(); c.translate(X.back + w, T); c.rotate(Math.PI); endPanel(c, 0, 0, prev); c.restore();
  endPanel(c, X.front, T + h, prev);
  // Cut and fold lines (cover.dieLines false turns them off for a clean art proof).
  if (S.dieLines !== false || prev) {
    c.lineWidth = .12; c.strokeStyle = 'rgba(120,120,120,.9)'; c.setLineDash([]); outline(c, Lt); c.stroke();
    c.setLineDash([1.5, 1]); c.strokeStyle = 'rgba(150,150,150,.8)'; folds(c, Lt); c.setLineDash([]);
  }
  c.restore();
}

// Single-panel previews, with bleed all round so they can also be printed on their own.
export function drawFront(c, k, b, prev) { c.save(); c.scale(k, k); c.translate(b, b); frontPanel(c, 0, 0, prev, { t: b, r: b, b, l: b }); c.restore(); }
export function drawBack(c, k, b, prev) { c.save(); c.scale(k, k); c.translate(b, b); backPanel(c, 0, 0, prev, { t: b, r: b, b, l: b }); c.restore(); }
