// Bandit theme for manuals (booklet setting theme: "bandit"), drawn from Panzer Bandit's own look: the Japanese front's
// red frame and the back's parchment with its riveted steel porthole, the logo's red-orange lettering edged in yellow
// and navy, the in-game portraits set in brass cog rings, and the yellow HIT counter.
// Pages are parchment under a red band riveted to a steel strip, the page title in the logo's colours, a line of rivets
// down the outer edge, and a steel strip at the foot. The folio is a riveted porthole with the page number. Opt-in:
// books without a theme draw exactly as the prototype did, so the visual tests are untouched.
// Everything is drawn from generic shapes and type: no logos and no game characters.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   sub: "…"                                          the line under the page title
//   scene: "crew" with crewNote, crewSteps ("Kou: fireballs and a robot partner|…"), crewCols ("#2a50c8|…"), crewH
//                                                     the playable characters as porthole medallions with initials
//   scene: "planes" with planesNote, planesSteps ("Front: …|Back: …|L1 or R1: …"), planesH
//                                                     the two planes of the stage, and the jump between them
//   scene: "combo" with comboNote, comboSteps ("2 HIT: …|5 HIT: …|12 HIT: …"), comboH
//                                                     the HIT counter climbing
//   icons: one kind per entry, split by |: rivet, cog, porthole, hit, num:<n>, or img:<key>
//   footPrints (mm) on entries pages, p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps
import { B, PIMG, BL, SMF, CF, P, MG, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC } from '../images.js';
import { RENDER, flow } from './pages.js';

export const BAN = { red: '#d9261c', redDeep: '#9e1610', yellow: '#ffd52a', orange: '#ff7a1a', navy: '#14215c', sky: '#3f8fe0', parch: '#f1e5c8', parchDeep: '#dcc79c', steel: '#b9bec6', steelDark: '#5f6670', brass: '#d9a63a', ink: '#2a1d14' };
const BAND = 13, TOP = 20.5, FOOT = 7.4, BASE = H => H - FOOT - 2.4;
const isRight = idx => idx % 2 === 0;
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- grounds ----------
/** Parchment: warm cream with soft blotches and fibres. */
export function parchment(c, x, y, w, h, seed = 5) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, BAN.parch); g.addColorStop(1, '#e8d8b2'); c.fillStyle = g; c.fillRect(x, y, w, h);
  const R = rnd(seed); for (let i = 0; i < w * h / 60; i++) { const bx = x + R() * w, by = y + R() * h, r = 2 + R() * 9, rg = c.createRadialGradient(bx, by, 0, bx, by, r); rg.addColorStop(0, `rgba(170,130,70,${.04 + R() * .05})`); rg.addColorStop(1, 'rgba(170,130,70,0)'); c.fillStyle = rg; c.fillRect(bx - r, by - r, 2 * r, 2 * r); }
  c.strokeStyle = 'rgba(120,90,50,.08)'; c.lineWidth = .1; c.beginPath(); for (let i = 0; i < w * h / 40; i++) { const fx = x + R() * w, fy = y + R() * h, a = R() * P, l = .6 + R() * 1.6; c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a) * l, fy + Math.sin(a) * l); } c.stroke(); c.restore();
}
function paper(c, W, H) { parchment(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, 5); }
/** A steel rivet. */
export function rivet(c, cx, cy, r) {
  c.save(); const g = c.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, BAN.steel); g.addColorStop(1, BAN.steelDark);
  c.fillStyle = 'rgba(40,25,10,.35)'; c.beginPath(); c.arc(cx + r * .18, cy + r * .22, r, 0, P * 2); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, P * 2); c.fill(); c.strokeStyle = 'rgba(30,30,40,.6)'; c.lineWidth = r * .12; c.stroke(); c.restore();
}
/** A steel strip with rivets along it. */
export function strip(c, x, y, w, h, gap = 6) {
  c.save(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#e6e9ee'); g.addColorStop(.45, BAN.steel); g.addColorStop(1, BAN.steelDark); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(20,20,30,.5)'; c.fillRect(x, y + h - .2, w, .2); for (let rx = x + gap / 2; rx < x + w; rx += gap) rivet(c, rx, y + h / 2, h * .26); c.restore();
}
/** A porthole: a steel ring with rivets round a round window. `inner` draws inside the window. */
export function porthole(c, cx, cy, r, inner) {
  c.save(); const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#f2f4f7'); g.addColorStop(.5, BAN.steel); g.addColorStop(1, BAN.steelDark);
  c.fillStyle = 'rgba(40,25,10,.3)'; c.beginPath(); c.arc(cx + r * .06, cy + r * .08, r, 0, P * 2); c.fill();
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, P * 2); c.fill(); c.strokeStyle = BAN.ink; c.lineWidth = r * .05; c.stroke();
  const ri = r * .7; c.save(); c.beginPath(); c.arc(cx, cy, ri, 0, P * 2); c.clip();
  if (inner) inner(ri); else { const s = c.createLinearGradient(0, cy - ri, 0, cy + ri); s.addColorStop(0, '#9fd2ff'); s.addColorStop(1, BAN.sky); c.fillStyle = s; c.fillRect(cx - ri, cy - ri, 2 * ri, 2 * ri); }
  c.restore(); c.beginPath(); c.arc(cx, cy, ri, 0, P * 2); c.strokeStyle = BAN.ink; c.lineWidth = r * .05; c.stroke();
  const n = r > 4 ? 10 : 8; for (let i = 0; i < n; i++) { const a = -P / 2 + i * P * 2 / n; rivet(c, cx + Math.cos(a) * r * .85, cy + Math.sin(a) * r * .85, r * .075); }
  c.restore();
}
/** Title lettering in the logo's colours: red to orange, edged in yellow and then navy. */
export function titleText(c, t, x, y, size, { align = 'left', maxW } = {}) {
  c.save(); c.font = `400 ${size}px ${CF}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  let sx = 1; if (maxW) { const w = c.measureText(t).width; if (w > maxW) sx = maxW / w; } c.translate(x, y); c.scale(sx, 1);
  c.strokeStyle = BAN.navy; c.lineWidth = size * .34; c.strokeText(t, 0, 0); c.strokeStyle = BAN.yellow; c.lineWidth = size * .16; c.strokeText(t, 0, 0);
  const g = c.createLinearGradient(0, -size * .75, 0, 0); g.addColorStop(0, BAN.orange); g.addColorStop(1, BAN.red); c.fillStyle = g; c.fillText(t, 0, 0); c.restore();
}
/** The yellow HIT counter: a number and HIT, edged in red. */
export function hitText(c, n, x, y, size, align = 'left') {
  c.save(); c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.font = `400 ${size}px ${CF}`; const t = String(n), tw = c.measureText(t).width; c.font = `400 ${size * .45}px ${CF}`; const hw = c.measureText('HIT').width;
  const tot = tw + hw + size * .08, x0 = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x; c.textAlign = 'left';
  const draw = (s, f, px, py) => { c.font = `400 ${f}px ${CF}`; c.strokeStyle = BAN.redDeep; c.lineWidth = f * .26; c.strokeText(s, px, py); const g = c.createLinearGradient(0, py - f * .75, 0, py); g.addColorStop(0, '#fff6b0'); g.addColorStop(1, BAN.yellow); c.fillStyle = g; c.fillText(s, px, py); };
  draw(t, size, x0, y); draw('HIT', size * .45, x0 + tw + size * .08, y - size * .42); c.restore();
}
/** A picture in a riveted steel frame. */
export function framed(c, im, x, y, w, h) {
  c.save(); const b = 1.3, g = c.createLinearGradient(x - b, y - b, x + w + b, y + h + b); g.addColorStop(0, '#eef0f3'); g.addColorStop(.5, BAN.steel); g.addColorStop(1, BAN.steelDark);
  c.fillStyle = 'rgba(40,25,10,.3)'; c.fillRect(x - b + .4, y - b + .5, w + 2 * b, h + 2 * b); c.fillStyle = g; c.fillRect(x - b, y - b, w + 2 * b, h + 2 * b); c.fillStyle = BAN.ink; c.fillRect(x - .25, y - .25, w + .5, h + .5);
  if (im) cover(c, im, x, y, w, h); [[x - b / 2, y - b / 2], [x + w + b / 2, y - b / 2], [x - b / 2, y + h + b / 2], [x + w + b / 2, y + h + b / 2]].forEach(([rx, ry]) => rivet(c, rx, ry, .42)); c.restore();
}

// ---------- page furniture ----------
function band(c, pg, W, M) {
  const x = -BL.l, w = W + BL.l + BL.r; c.fillStyle = BAN.red; c.fillRect(x, -BL.t, w, BAND + BL.t);
  c.fillStyle = 'rgba(0,0,0,.08)'; for (let yy = -BL.t; yy < BAND; yy += 1.1) c.fillRect(x, yy, w, .35);
  strip(c, x, BAND - 2.2, w, 2.2, 5.5);
  const t = pg.title || ''; if (!t) return; const al = M.right ? 'right' : 'left', tx = M.right ? M.x1 : M.x;
  titleText(c, t, tx, pg.sub ? BAND - 5.4 : BAND - 3.6, 5.6, { align: al, maxW: M.w - 2 });
  if (pg.sub) { c.save(); c.font = `700 1.9px ${SMF}`; c.fillStyle = '#fff3d0'; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(String(pg.sub).toUpperCase(), tx, BAND - 2.9, M.w - 4); c.restore(); }
}
function edge(c, W, H, idx) {
  const right = isRight(idx), x = right ? W - 4.1 : 4.1, y0 = BAND + 5, y1 = H - FOOT - 4;
  c.save(); c.strokeStyle = 'rgba(95,102,112,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y0 - 2); c.lineTo(x, y1 + 1); c.stroke(); c.restore();
  for (let y = y0; y < y1; y += 4.5) rivet(c, x, y, .55);
}
function foot(c, W, H) { const x = -BL.l, w = W + BL.l + BL.r, y = H - FOOT; c.fillStyle = BAN.redDeep; c.fillRect(x, y + 1.6, w, FOOT + BL.b); strip(c, x, y, w, 1.8, 5.5); }
/** The folio: a riveted porthole with the page number on blue sky. */
export function banditFolio(c, idx, W, H) {
  const right = isRight(idx), cy = H - 4.6, r = 3.6, cx = right ? W - 11 : 11;
  porthole(c, cx, cy, r); c.save(); c.font = `400 ${r * .9}px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = BAN.navy; c.lineWidth = .5; c.strokeText(String(idx + 1), cx, cy + .2); c.fillStyle = '#fff'; c.fillText(String(idx + 1), cx, cy + .2); c.restore();
}
const furnish = (c, pg, W, H, M, idx) => { band(c, pg, W, M); foot(c, W, H); edge(c, W, H, idx); };

// ---------- glyphs ----------
function cog(c, cx, cy, r, col = BAN.brass) {
  c.save(); c.beginPath(); const n = 10; for (let i = 0; i < n * 2; i++) { const a = i * P / n, rr = i % 2 ? r * .82 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath();
  const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#ffe6a0'); g.addColorStop(.5, col); g.addColorStop(1, '#7a5214'); c.fillStyle = g; c.fill(); c.strokeStyle = BAN.ink; c.lineWidth = r * .07; c.stroke();
  c.beginPath(); c.arc(cx, cy, r * .55, 0, P * 2); c.fillStyle = BAN.parch; c.fill(); c.stroke(); c.restore();
}
function iconTile(kind, T, im) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  if (im) { framed(c, im, 1.3, 1.3, T - 2.6, T - 2.6); return cv; }
  const [k, v] = kind.split(':');
  if (k === 'cog') cog(c, T / 2, T / 2, T * .44);
  else if (k === 'porthole') porthole(c, T / 2, T / 2, T * .46);
  else if (k === 'hit') { c.fillStyle = BAN.navy; c.fillRect(0, 0, T, T); hitText(c, v || 2, T / 2, T * .7, T * .58, 'center'); }
  else if (k === 'num') { porthole(c, T / 2, T / 2, T * .46); c.font = `400 ${T * .4}px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = BAN.navy; c.lineWidth = T * .07; c.lineJoin = 'round'; c.strokeText(v, T / 2, T / 2 + T * .03); c.fillStyle = '#fff'; c.fillText(v, T / 2, T / 2 + T * .03); }
  else { strip(c, 0, T * .3, T, T * .4, T / 2); }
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
  if (fh + capH + 3 > room) { fh = room - capH - 3; fw = fh / asp; } if (fh < 13) return y;
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2.6 + (room - fh - capH - 3) * .3;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap); framed(c, im, x, top, fw, fh);
    if (caps[i]) { c.fillStyle = BAN.ink; c.font = `600 1.95px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i], fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 4.3 + j * 2.3)); } });
  return top + fh + capH + 2;
}

// ---------- scenes ----------
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
const split = s => { const p = String(s || '').split(':'); return [p[0].trim(), p.slice(1).join(':').trim()]; };
function panel(c, x, y, w, h) {
  c.save(); c.fillStyle = 'rgba(40,25,10,.25)'; c.fillRect(x + .5, y + .6, w, h); c.fillStyle = BAN.navy; c.fillRect(x, y, w, h);
  const g = c.createRadialGradient(x + w / 2, y + h * .4, 0, x + w / 2, y + h * .4, w * .6); g.addColorStop(0, 'rgba(63,143,224,.45)'); g.addColorStop(1, 'rgba(63,143,224,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  strip(c, x, y, w, 1.6, 5); c.restore();
}
function heading(c, t, x, y) { titleText(c, t, x, y, 3, { align: 'center' }); }
function note(c, t, x, y, w, lines = 3) { c.save(); c.font = `600 1.8px ${SMF}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, t, w).slice(0, lines).forEach((l, j) => c.fillText(l, x, y + j * 2.1)); c.restore(); }
const CREWCOL = ['#2a50c8', '#e0702a', '#d23a6a', '#5b6578'];
/** The playable characters as porthole medallions with their initials (no character art). */
export function crewScene(c, pg, M, base) {
  const h = +pg.crewH || 32, y = base - h, steps = list(pg.crewSteps).slice(0, 4), cols = list(pg.crewCols); panel(c, M.x, y, M.w, h); if (pg.crewNote) heading(c, pg.crewNote, M.x + M.w / 2, y + 6);
  const n = steps.length || 4, q = (M.w - 4) / n;
  for (let i = 0; i < n; i++) { const cx = M.x + 2 + q * (i + .5), [a, b] = split(steps[i]), col = cols[i] || CREWCOL[i % 4], cy = y + 12.6;
    porthole(c, cx, cy, 4.6, ri => { const g = c.createLinearGradient(0, cy - ri, 0, cy + ri); g.addColorStop(0, '#fff'); g.addColorStop(.5, col); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(cx - ri, cy - ri, 2 * ri, 2 * ri);
      c.font = `400 ${ri * 1.25}px ${CF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = BAN.navy; c.lineWidth = ri * .2; c.strokeText(a.slice(0, 1), cx, cy + ri * .08); c.fillStyle = '#fff'; c.fillText(a.slice(0, 1), cx, cy + ri * .08); });
    titleText(c, a, cx, cy + 8.2, 2.6, { align: 'center', maxW: q - 1 }); if (b) note(c, b, cx, cy + 11, q - 1.4, 3); }
}
/** The two planes of the stage, front and back, with the jump between them. */
export function planesScene(c, pg, M, base) {
  const h = +pg.planesH || 26, y = base - h, steps = list(pg.planesSteps).slice(0, 3); panel(c, M.x, y, M.w, h); if (pg.planesNote) heading(c, pg.planesNote, M.x + M.w / 2, y + 6);
  const [f, fb] = split(steps[0]), [bk, bb] = split(steps[1]), [j, jb] = split(steps[2]), lx = M.x + 6, lw = M.w * .52, y1 = y + 11, y2 = y + 18.5;
  c.save(); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(lx + 3, y1 - 1.6); c.lineTo(lx + lw + 3, y1 - 1.6); c.lineTo(lx + lw, y1 + 1.6); c.lineTo(lx, y1 + 1.6); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,213,42,.35)'; c.beginPath(); c.moveTo(lx + 3, y2 - 2); c.lineTo(lx + lw + 3, y2 - 2); c.lineTo(lx + lw, y2 + 2); c.lineTo(lx, y2 + 2); c.closePath(); c.fill();
  c.strokeStyle = BAN.yellow; c.lineWidth = .45; c.beginPath(); const ax = lx + lw * .55; c.moveTo(ax, y2 - 2.4); c.lineTo(ax + 1, y1 + 2); c.moveTo(ax + .1, y1 + 3.6); c.lineTo(ax + 1, y1 + 2); c.lineTo(ax + 2, y1 + 3.4); c.stroke(); c.restore();
  c.save(); c.font = `400 2.2px ${CF}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(bk.toUpperCase(), lx + 1.5, y1); c.fillStyle = BAN.yellow; c.fillText(f.toUpperCase(), lx + 1.5, y2); c.fillStyle = '#fff'; c.fillText(j.toUpperCase(), ax + 2.6, (y1 + y2) / 2); c.restore();
  const tx = lx + lw + 6, tw = M.x + M.w - 3 - tx; c.save(); c.font = `600 1.8px ${SMF}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; let ty = y + 9.6;
  [bb, fb, jb].forEach(t => { if (!t) return; wrap(c, t, tw).slice(0, 2).forEach(l => { c.fillText(l, tx, ty); ty += 2.1; }); ty += 1; }); c.restore();
}
/** The HIT counter climbing. */
export function comboScene(c, pg, M, base) {
  const h = +pg.comboH || 24, y = base - h, steps = list(pg.comboSteps).slice(0, 3); panel(c, M.x, y, M.w, h); if (pg.comboNote) heading(c, pg.comboNote, M.x + M.w / 2, y + 6);
  const n = steps.length || 3, q = (M.w - 6) / n;
  for (let i = 0; i < n; i++) { const cx = M.x + 3 + q * (i + .5), [a, b] = split(steps[i]), num = parseInt(a, 10) || (i + 1) * 3; hitText(c, num, cx, y + 13.4, 4 + i * .9, 'center'); if (b) note(c, b, cx, y + 17, q - 1.4, 2); }
}
const SCENES = { crew: crewScene, planes: planesScene, combo: comboScene }, SCENE_H = { crew: 32, planes: 26, combo: 24 };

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
  const M = MG(idx, W); paper(c, W, H); const sc = SCENE_H[pg.scene] ? (+pg[pg.scene + 'H'] || SCENE_H[pg.scene]) : 0, maxY = H - FOOT - 3;
  const r = flow(c, pg.body, M.x, TOP, M.w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') });
  const lim = BASE(H) - (sc ? sc + 1.5 : 0);
  if (!r.over) prints(c, pg, M, r.y, lim);
  if (sc && BASE(H) - r.y - 1.5 >= sc * .95) SCENES[pg.scene](c, pg, M, BASE(H));
  furnish(c, pg, W, H, M, idx); return r.over;
}
/** Back page: parchment and a great porthole holding the title logo, the slogan beneath, the small print in a red foot. */
function pBack(c, pg, W, H) {
  const x = -BL.l, w = W + BL.l + BL.r; parchment(c, x, -BL.t, w, H + BL.t + BL.b, 9);
  const art = PIMG['back:art'], R = W * .36, cy = H * .38; porthole(c, W / 2, cy, R, ri => { const g = c.createLinearGradient(0, cy - ri, 0, cy + ri); g.addColorStop(0, '#bfe3ff'); g.addColorStop(1, BAN.sky); c.fillStyle = g; c.fillRect(W / 2 - ri, cy - ri, 2 * ri, 2 * ri); });
  if (art) { const aw = W * .8, ah = Math.min(aw * art.height / art.width, H * .3), aw2 = ah * art.width / art.height; c.drawImage(art, (W - aw2) / 2, cy - ah / 2, aw2, ah); }
  let ay = cy + R + 8; if (pg.line) { c.save(); c.font = `400 4px ${CF}`; const ls = wrap(c, String(pg.line), W - 24); c.restore(); ls.forEach((l, i) => titleText(c, l, W / 2, ay + i * 5.4, 4, { align: 'center', maxW: W - 18 })); }
  const lb = 13, lx = W - 8 - lb, ly = H - 7 - lb, py = ly - 2.5;
  c.fillStyle = BAN.redDeep; c.fillRect(x, py, w, H - py + BL.b); strip(c, x, py - 1.8, w, 1.8, 5.5);
  c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `600 2.2px ${SMF}`; c.fillText(B.serial || '', 8, H - 7);
  c.font = `400 1.85px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.4; ls.forEach((l, i) => c.fillText(l, 8, H - 7 - 3.6 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); c.strokeStyle = 'rgba(120,80,40,.3)'; c.lineWidth = .18;
  for (let y = 27; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M, idx);
}
export const BANDITTHEME = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
