// Storybook theme for manuals (booklet setting theme: "storybook"): aged parchment, a gilt double-rule frame with
// corner flourishes, Cinzel titles over a diamond rule, EB Garamond text, illuminated drop caps, gilt chapter
// medallions, a hand-drawn world-map contents page and small fantasy props (swords, shields, crowns, potions,
// chests, castles, a wagon). Opt-in like the picnic theme; all artwork is original and generic.
//
// Page extras (optional): scene ("castle" | "road" | "treasure" | "casino" | "night"), numerals (entries pages:
// number items as chapters; an item named "Prologue" gets a star), props ("sword|shield" beside the title).
import { B, PIMG, BL, INK, dims, ACC, ACC2, items, MG, flag, coverPage } from './state.js';
import { wrap, wrapW } from '../text.js';
import { cover, containC } from '../images.js';
import { parchment, frame, rule, ribbon, medallion, prop, diamond, star, sparkle, shade, roman, PARCH, PARCH_D, GOLD, GOLD_L, INKB, CRIMSON, FOREST, ROYAL } from '../ornament.js';
import { pBack } from './pages.js';

const P = Math.PI;
const CZ = (w, s) => `${w} ${s}px "Cinzel","Libre Franklin",serif`, GA = (s, it) => `${it ? 'italic ' : ''}400 ${s}px "EB Garamond",Georgia,serif`, GAB = s => `600 ${s}px "EB Garamond",Georgia,serif`;
const TOP = 22.5, IN = 4.6; // body top; frame inset from the trim (well inside the 3.5 mm safe line? no: it is decoration, text keeps to 9 mm)
const BASE = H => H - 12.6;
const ghost = (c, fn) => { c.save(); c.globalAlpha = 0; try { return fn(); } finally { c.restore(); } };
const paras = t => String(t || '').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const blue = () => ACC(); // royal blue by default
const PROPS = ['sword', 'shield', 'crown', 'potion', 'chest', 'scroll', 'castle', 'medal'];

// ---------- furniture ----------
function paper(c, W, H, idx) { parchment(c, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b, 11 + idx * 7); frame(c, IN, IN, W - 2 * IN, H - 2 * IN); }
function header(c, pg, W, idx) {
  const t = String(pg.title || ''); if (!t) return; let f = 5.2; c.font = CZ(800, f); while (c.measureText(t).width > W - 40 && f > 3) { f -= .1; c.font = CZ(800, f); }
  const tw = c.measureText(t).width, y = 14.6; c.fillStyle = INKB; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, W / 2, y);
  rule(c, W / 2 - Math.max(22, tw / 2 + 6), W / 2 + Math.max(22, tw / 2 + 6), y + 3.4);
  const pp = String(pg.props || '').split('|').map(s => s.trim()).filter(Boolean), k = pp.length ? pp : [PROPS[idx % PROPS.length], PROPS[(idx + 3) % PROPS.length]];
  const s = 6.4; prop(c, k[0], W / 2 - tw / 2 - s - 3.2, y - s + .6, s); prop(c, k[1] || k[0], W / 2 + tw / 2 + 3.2, y - s + .6, s);
}
function folio(c, idx, W, H) { const y = H - 8.4, x = W / 2; c.save(); c.strokeStyle = GOLD; c.lineWidth = .3; c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x - 4.2, y); c.moveTo(x + 4.2, y); c.lineTo(x + 12, y); c.stroke();
  c.fillStyle = GOLD; diamond(c, x, y, 3.4); c.fillStyle = PARCH; diamond(c, x, y, 2.75); c.fillStyle = INKB; c.font = CZ(800, 2.4); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(idx + 1), x, y + .15); c.restore(); }

// ---------- text ----------
/** Garamond flow with an illuminated drop cap and diamond bullets. */
function sflow(c, text, x, y, w, maxY, o = {}) {
  const size = o.size || 3.05, lh = size * 1.28, ps = paras(text); let over = false; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  ps.forEach((para, pi) => { if (over) return; let t = para, ind = o.bullets ? 3.6 : 0, dw = 0, dl = 0; const top = y;
    if (o.drop && pi === 0 && t.length > 1) { if (y + lh * 3 > maxY) { over = true; return; } const ch = t[0]; t = t.slice(1).trimStart(); const bs = lh * 3 - .6; dl = 3; dw = bs + 1.4;
      c.fillStyle = blue(); c.fillRect(x, y + .2, bs, bs); c.strokeStyle = GOLD; c.lineWidth = .45; c.strokeRect(x + .55, y + .75, bs - 1.1, bs - 1.1);
      c.fillStyle = GOLD_L; for (const [vx, vy] of [[x + 1.4, y + 1.6], [x + bs - 1.4, y + 1.6], [x + 1.4, y + bs - 1.2], [x + bs - 1.4, y + bs - 1.2]]) diamond(c, vx, vy, .45);
      let f = bs * .74; c.font = CZ(800, f); c.fillStyle = PARCH; c.textAlign = 'center'; c.fillText(ch, x + bs / 2, y + .2 + bs / 2 + f * .36); c.textAlign = 'left'; }
    c.font = GA(size); const lines = wrapW(c, t, i => w - ind - (i < dl ? dw : 0));
    lines.forEach((l, i) => { if (over) return; if (y + lh > maxY) { over = true; return; }
      if (o.bullets && i === 0) { c.fillStyle = GOLD; diamond(c, x + 1.1, y + size * .52, 1.1); c.fillStyle = INKB; diamond(c, x + 1.1, y + size * .52, .4); }
      c.fillStyle = INKB; c.font = GA(size); c.fillText(l, x + ind + (i < dl ? dw : 0), y + size * .8); y += lh; });
    if (dl) y = Math.max(y, top + dl * lh + .4); y += lh * .42; });
  return { y, over };
}

// ---------- scenes ----------
function hills(c, x0, x1, base, col, amp, ph) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, base); for (let x = x0; x <= x1; x += .8) c.lineTo(x, base - amp * (.55 + .45 * Math.sin((x - x0) / (x1 - x0) * P * 2.2 + ph))); c.lineTo(x1, base); c.closePath(); c.fill(); }
function tree(c, x, base, h) { c.fillStyle = '#6b3f22'; c.fillRect(x - .3, base - h * .35, .6, h * .35); c.fillStyle = FOREST; c.beginPath(); c.moveTo(x, base - h); c.lineTo(x + h * .32, base - h * .3); c.lineTo(x - h * .32, base - h * .3); c.closePath(); c.fill(); c.strokeStyle = INKB; c.lineWidth = .15; c.stroke(); }
function mountain(c, x, base, w, h) { c.fillStyle = '#8f8a7e'; c.beginPath(); c.moveTo(x - w / 2, base); c.lineTo(x, base - h); c.lineTo(x + w / 2, base); c.closePath(); c.fill(); c.strokeStyle = INKB; c.lineWidth = .18; c.stroke();
  c.fillStyle = '#f7f3ea'; c.beginPath(); c.moveTo(x, base - h); c.lineTo(x + w * .14, base - h * .72); c.lineTo(x + w * .04, base - h * .78); c.lineTo(x - w * .05, base - h * .7); c.lineTo(x - w * .14, base - h * .72); c.closePath(); c.fill(); }
function castleScene(c, x0, x1, base) { const w = x1 - x0, cx = x0 + w / 2; c.save();
  c.fillStyle = GOLD_L; c.beginPath(); c.arc(x0 + w * .82, base - 18, 4, 0, 7); c.arc(x0 + w * .82 + 1.6, base - 19.2, 3.4, 0, 7, true); c.fill('evenodd');
  for (const [fx, fy, r] of [[.1, 20, 1], [.22, 15, .7], [.36, 21, .9], [.62, 19, .8], [.93, 12, .7], [.7, 23, .6]]) sparkle(c, x0 + w * fx, base - fy, r, GOLD);
  hills(c, x0, x1, base, '#cdbb8c', 7, .4); hills(c, x0, x1, base, '#b9a571', 4, 2.1);
  prop(c, 'castle', cx - 10, base - 23, 20); mountain(c, x0 + w * .14, base - 2, 14, 11); mountain(c, x0 + w * .24, base - 2, 10, 7);
  for (const tx of [.66, .72, .9, .95]) tree(c, x0 + w * tx, base - 1.5, 6.5);
  c.strokeStyle = INKB; c.lineWidth = .3; c.beginPath(); c.moveTo(x0, base); c.lineTo(x1, base); c.stroke(); c.restore(); }
function roadScene(c, x0, x1, base) { const w = x1 - x0; c.save(); hills(c, x0, x1, base, '#cdbb8c', 6, 1.2);
  c.fillStyle = '#d9c597'; c.beginPath(); c.moveTo(x0, base); c.quadraticCurveTo(x0 + w * .5, base - 6, x1, base - 1.5); c.lineTo(x1, base); c.closePath(); c.fill();
  c.strokeStyle = '#a88f5a'; c.setLineDash([1, 1]); c.lineWidth = .3; c.beginPath(); c.moveTo(x0, base - .8); c.quadraticCurveTo(x0 + w * .5, base - 5.6, x1, base - 2.2); c.stroke(); c.setLineDash([]);
  prop(c, 'wagon', x0 + w * .36, base - 17, 15); for (const tx of [.08, .14, .78, .86, .92]) tree(c, x0 + w * tx, base - 1, 7.5); mountain(c, x0 + w * .62, base - 3, 12, 9);
  sparkle(c, x0 + w * .25, base - 18, .9, GOLD); sparkle(c, x0 + w * .7, base - 20, 1, GOLD);
  c.strokeStyle = INKB; c.lineWidth = .3; c.beginPath(); c.moveTo(x0, base); c.lineTo(x1, base); c.stroke(); c.restore(); }
function treasureScene(c, x0, x1, base) { const w = x1 - x0, ks = ['sword', 'shield', 'chest', 'crown', 'potion', 'medal'], s = 11; c.save();
  c.fillStyle = PARCH_D; c.fillRect(x0 + 4, base - 2, w - 8, 2); c.strokeStyle = INKB; c.lineWidth = .25; c.strokeRect(x0 + 4, base - 2, w - 8, 2);
  ks.forEach((k, i) => prop(c, k, x0 + 6 + i * (w - 12) / ks.length + ((w - 12) / ks.length - s) / 2, base - 2 - s - (i % 2 ? 1.6 : .3), s));
  rule(c, x0 + 12, x1 - 12, base - 17.5); c.restore(); }
function casinoScene(c, x0, x1, base) { const w = x1 - x0; c.save();
  for (let i = 0; i < 9; i++) { const cx = x0 + w * (.1 + i * .1), cy = base - 2 - (i % 3) * 1.2; c.fillStyle = GOLD; c.beginPath(); c.ellipse(cx, cy, 2.4, .9, 0, 0, 7); c.fill(); c.strokeStyle = INKB; c.lineWidth = .15; c.stroke(); }
  prop(c, 'cards', x0 + w * .16, base - 16, 13); prop(c, 'medal', x0 + w * .44, base - 17, 12); prop(c, 'chest', x0 + w * .68, base - 15, 12);
  sparkle(c, x0 + w * .38, base - 19, 1, GOLD); sparkle(c, x0 + w * .9, base - 14, .9, CRIMSON); c.restore(); }
function nightScene(c, x0, x1, base) { const w = x1 - x0; c.save(); prop(c, 'moon', x0 + w * .46, base - 20, 9);
  for (let i = 0; i < 14; i++) { const fx = (i * 0.37 + .05) % 1, fy = 6 + (i * 7) % 15; c.fillStyle = i % 3 ? GOLD : GOLD_L; star(c, x0 + w * fx, base - fy, i % 4 ? .7 : 1.1, i % 4 ? .3 : .45); }
  hills(c, x0, x1, base, '#b9a571', 4, 3); c.restore(); }
const SCENES = { castle: castleScene, road: roadScene, treasure: treasureScene, casino: casinoScene, night: nightScene };
const SCENE_H = { castle: 25, road: 21, treasure: 20, casino: 20, night: 22 };
function fitScene(c, name, M, H, y) { const S = SCENES[name], h = SCENE_H[name]; if (!S) return; const room = BASE(H) - y - 1, f = Math.min(1.45, room / h); if (f < .55) return;
  const cx = (M.x + M.x1) / 2, b = BASE(H); c.save(); c.translate(cx, b); c.scale(f, f); c.translate(-cx, -b); S(c, cx - (M.w / 2) / f, cx + (M.w / 2) / f, b); c.restore(); }

// ---------- pages ----------
function framedShots(c, pg, ims, x, y0, y1) { const fw = 33, fh = 24.75; let y = y0; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const caps = String(pg.caption || '').split('|').map(s => s.trim());
  ims.forEach((im, i) => { if (y + fh + 2 > y1) return; c.fillStyle = GOLD; c.fillRect(x - 1, y - 1, fw + 2, fh + 2); cover(c, im, x, y, fw, fh); c.strokeStyle = INKB; c.lineWidth = .2; c.strokeRect(x, y, fw, fh); y += fh + 1.5;
    if (caps[i]) { c.font = GA(2.3, true); c.fillStyle = INKB; for (const l of wrap(c, caps[i], fw).slice(0, 2)) { c.fillText(l, x, y + 2); y += 2.7; } } y += 3; }); }
function pText(c, pg, W, H, k, prev, idx) { const M = MG(idx, W); paper(c, W, H, idx); header(c, pg, W, idx);
  const ims = [pg.id, pg.id + ':s1', pg.id + ':s2'].map(q => PIMG[q]).filter(Boolean); let x = M.x, w = M.w;
  if (ims.length) { w = 63; x = M.right ? M.x : M.x1 - 63; framedShots(c, pg, ims, M.right ? M.x1 - 33 : M.x, TOP + 1, H - 14); }
  const r = sflow(c, pg.body, x, TOP, w, H - 13, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') }); if (!r.over) fitScene(c, pg.scene, M, H, r.y); return r.over; }
function pWarning(c, pg, W, H, k, prev, idx) { const M = MG(idx, W); paper(c, W, H, idx); header(c, pg, W, idx);
  const bx = M.x, by = TOP, bw = M.w, bb = H - 13, ix = bx + 4, iw = bw - 8, size = 2.6, lh = size * 1.26, subs = { 2: 'Precautions', 3: 'Caring for your disc' };
  const draw = () => { let y = by + 9.6, over = false; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = CRIMSON; c.font = CZ(800, 3.3); c.fillText('Epilepsy warning', ix, by + 6.2);
    paras(pg.body).forEach((p, i) => { if (over) return; if (subs[i]) { y += .6; c.fillStyle = CRIMSON; c.font = CZ(800, 2.6); c.fillText(subs[i], ix, y + 2.2); y += 3.6; }
      c.font = GA(size); c.fillStyle = INKB; for (const l of wrap(c, p, iw)) { if (y + lh > bb - 2.5) { over = true; break; } c.fillText(l, ix, y + size * .8); y += lh; } y += lh * .4; }); return { y, over }; };
  const m = ghost(c, draw), bh = (m.over ? bb : Math.min(bb, m.y + 3)) - by;
  c.fillStyle = 'rgba(255,250,236,.55)'; c.fillRect(bx, by, bw, bh); frame(c, bx, by, bw, bh, { corner: 2.4 });
  const r = draw(); if (!r.over) fitScene(c, pg.scene, M, H, by + bh + 2); return r.over; }
/** Contents as a hand-drawn map: a coastline, mountains and forests, a dashed route between numbered waystones. */
function pContents(c, pg, W, H, k, prev, idx) { const M = MG(idx, W); paper(c, W, H, idx); header(c, pg, W, idx);
  const rows = B.pages.map((p, i) => [p, i]).filter(([p, i]) => i !== idx && !['cover', 'back', 'notes', 'contents'].includes(p.type) && (p.title || '').trim()); if (!rows.length) return false;
  const mx = M.x - 1, my = TOP + 1, mw = M.w + 2, mh = H - 13.5 - my;
  // land mass: a seeded wobbly blob
  c.save(); let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, N = 28, pts = [];
  for (let i = 0; i < N; i++) { const t = i / N * 2 * P, rx = mw * .47, ry = mh * .45, j = .86 + rnd() * .16; pts.push([mx + mw / 2 + Math.cos(t) * rx * j, my + mh / 2 + Math.sin(t) * ry * j]); }
  const blob = () => { c.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % N], mxp = (p[0] + q[0]) / 2, myp = (p[1] + q[1]) / 2; i ? c.quadraticCurveTo(p[0], p[1], mxp, myp) : c.moveTo(mxp, myp); }); const p0 = pts[0], p1 = pts[1]; c.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); c.closePath(); };
  c.strokeStyle = 'rgba(31,60,136,.25)'; c.lineWidth = 2.2; blob(); c.stroke(); c.strokeStyle = 'rgba(31,60,136,.18)'; c.lineWidth = 4.4; blob(); c.stroke();
  c.fillStyle = '#ead7a8'; blob(); c.fill(); c.strokeStyle = INKB; c.lineWidth = .3; blob(); c.stroke(); c.restore();
  // waves in the sea
  c.strokeStyle = 'rgba(31,60,136,.45)'; c.lineWidth = .22; for (const [wx, wy] of [[mx + 3, my + 4], [mx + mw - 9, my + 6], [mx + 4, my + mh - 5], [mx + mw - 10, my + mh - 3]]) { c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 1.2, wy - 1, wx + 2.4, wy); c.quadraticCurveTo(wx + 3.6, wy - 1, wx + 4.8, wy); c.stroke(); }
  const nc = 3, nr = Math.ceil(rows.length / nc), cw = (mw - 24) / nc, X = j => mx + 12 + cw * (j + .5), pitch = (mh * .62) / Math.max(1, nr - 1), Y = r => my + mh * .17 + r * pitch,
    pos = n => { const r = Math.floor(n / nc), j = n % nc; return [X(r % 2 ? nc - 1 - j : j), Y(r)]; };
  // scenery between the rows
  for (let r = 0; r < nr - 1; r++) for (let j = 0; j < nc - 1; j++) { const sx = (X(j) + X(j + 1)) / 2, sy = (Y(r) + Y(r + 1)) / 2 + 3; (r + j) % 2 ? (mountain(c, sx - 2.5, sy, 7, 6), mountain(c, sx + 2.5, sy, 5.5, 4.4)) : (tree(c, sx - 2.4, sy, 4.6), tree(c, sx, sy - .8, 5.4), tree(c, sx + 2.4, sy, 4.4)); }
  c.save(); c.strokeStyle = CRIMSON; c.lineWidth = .45; c.setLineDash([1, .8]); c.beginPath(); rows.forEach((_, n) => { const [x, y] = pos(n); if (!n) { c.moveTo(x, y); return; } const [px, py] = pos(n - 1); if (py === y) c.lineTo(x, y); else { const ex = px + (px > mx + mw / 2 ? 7 : -7); c.bezierCurveTo(ex, py, ex, y, x, y); } }); c.stroke(); c.restore();
  rows.forEach(([p, i], n) => { const [x, y] = pos(n); c.fillStyle = INKB; c.beginPath(); c.ellipse(x, y + 2.6, 2.6, .7, 0, 0, 7); c.fill();
    medallion(c, x, y, 3.2, i + 1, { col: n % 2 ? CRIMSON : ROYAL, font: f => CZ(800, f) });
    c.font = CZ(800, 2.2); c.fillStyle = INKB; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, p.title.trim(), cw - 2).slice(0, 2).forEach((l, j) => c.fillText(l, x, y + 6.6 + j * 2.6)); });
  // compass rose
  const rx = mx + mw - 7.5, ry = my + mh - 8; c.fillStyle = GOLD; star(c, rx, ry, 4.4, 1, 4); c.fillStyle = INKB; star(c, rx, ry, 2.6, .6, 4, -P / 4); c.fillStyle = CRIMSON; c.font = CZ(800, 1.9); c.textAlign = 'center'; c.fillText('N', rx, ry - 5.2);
  return false; }
function pEntries(c, pg, W, H, k, prev, idx) { const M = MG(idx, W); paper(c, W, H, idx); header(c, pg, W, idx); const its = items(pg), num = pg.numerals === true || pg.numerals === 'true', T = its.length > 5 ? 9.2 : 11, tx = M.x + T + 3.2, tw = M.x1 - tx, top = TOP + .5, maxY = H - 13, gap = its.length > 5 ? 1.7 : 2.6;
  let size = 2.9, L = [], hs = []; for (size of [2.9, 2.75, 2.6, 2.45, 2.3]) { c.font = GA(size); L = its.map(([, d]) => wrap(c, d || '', tw)); hs = L.map(ls => Math.max(T, 4.2 + ls.length * size * 1.25)); if (top + hs.reduce((s, h) => s + h, 0) + gap * (its.length - 1) <= maxY) break; }
  let y = top, over = false, ch = 0;
  its.forEach(([name], i) => { if (over) return; if (y + hs[i] > maxY) { over = true; return; } const cx = M.x + T / 2, cy = y + T / 2, im = PIMG[pg.id + ':' + i];
    if (im) { c.fillStyle = GOLD; c.beginPath(); c.arc(cx, cy, T / 2, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(cx, cy, T / 2 - .9, 0, 7); c.clip(); cover(c, im, M.x, y, T, T); c.restore(); }
    else if (num) { if (/^prologue/i.test(name)) { medallion(c, cx, cy, T / 2, 0, { col: CRIMSON, font: f => CZ(800, f) }); c.fillStyle = GOLD_L; star(c, cx, cy, 2.6, 1.1); } else medallion(c, cx, cy, T / 2, ++ch, { col: i % 2 ? CRIMSON : ROYAL, font: f => CZ(800, f) }); }
    else { c.fillStyle = 'rgba(255,250,236,.7)'; c.beginPath(); c.arc(cx, cy, T / 2, 0, 7); c.fill(); c.strokeStyle = GOLD; c.lineWidth = .4; c.stroke(); prop(c, PROPS[i % PROPS.length], M.x + 1.8, y + 1.8, T - 3.6); }
    c.fillStyle = blue(); c.font = CZ(800, 3.3); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(name, tx, y + 3.2);
    c.font = GA(size); c.fillStyle = INKB; let dy = y + 4.4; for (const l of L[i]) { c.fillText(l, tx, dy + size * .8); dy += size * 1.25; }
    y += hs[i] + gap; if (i < its.length - 1) { c.fillStyle = GOLD; for (let x = M.x + 14; x < M.x1 - 14; x += 1.6) dot(c, x, y - gap / 2, .14); diamond(c, (M.x + M.x1) / 2, y - gap / 2, .7); } });
  if (!over) fitScene(c, pg.scene, M, H, y); return over; }
function pCredits(c, pg, W, H, k, prev, idx) { const M = MG(idx, W); paper(c, W, H, idx); header(c, pg, W, idx); const cx = M.x + M.w / 2, lines = String(pg.body || '').split('\n').map(s => s.trim()).filter(Boolean);
  c.font = GA(3.2, true); const L = lines.map(l => { const m = l.match(/^([^:]{1,60}):\s*(.+)$/); return m ? { role: m[1], name: wrap(c, m[2], M.w - 10) } : { role: '', name: wrap(c, l, M.w - 10) }; });
  const hOf = e => (e.role ? 3.6 : 0) + e.name.length * 4 + 4.2, total = L.reduce((s, e) => s + hOf(e), 0); let y = TOP + 2, over = false;
  // a long scroll behind the credits
  const sx = M.x + 4, sw = M.w - 8, sh = total + 6; c.fillStyle = 'rgba(255,250,236,.65)'; c.fillRect(sx, y - 1, sw, sh); c.fillStyle = PARCH_D; c.strokeStyle = INKB; c.lineWidth = .25;
  for (const yy of [y - 1, y - 1 + sh]) { c.beginPath(); c.ellipse(cx, yy, sw / 2 + 1.5, 1.4, 0, 0, 7); c.fill(); c.stroke(); }
  y += 3;
  for (const e of L) { if (y + hOf(e) > H - 14) { over = true; break; } if (e.role) { c.fillStyle = CRIMSON; c.font = CZ(800, 2.3); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(e.role.toUpperCase(), cx, y + 1.9); y += 3.6; }
    c.fillStyle = INKB; c.font = GA(3.2, true); for (const n of e.name) { c.fillText(n, cx, y + 2.8); y += 4; } c.fillStyle = GOLD; diamond(c, cx, y + 1.2, .6); y += 4.2; }
  if (!over) fitScene(c, pg.scene, M, H, y + 4); return over; }
function pNotes(c, pg, W, H, k, prev, idx) { const M = MG(idx, W); paper(c, W, H, idx); header(c, { ...pg, title: pg.title === 'Notes' ? 'Adventure log' : pg.title, props: 'quill|map' }, W, idx);
  c.strokeStyle = 'rgba(42,29,20,.28)'; c.lineWidth = .2; for (let y = 30; y < H - 15; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); } }
/** Back page: the prototype's back (logo box, serial and small print stay put) as a starry night with a gilt rule. */
function pBackStory(c, pg, W, H, k, prev) { pBack(c, pg, W, H, k, prev); c.save();
  c.fillStyle = ACC2(); c.fillRect(4, H * .42 - 9, W - 8, 13.5); const t = pg.title || B.title || ''; let f = 6.4; c.font = CZ(800, f); while (c.measureText(t).width > W - 22 && f > 3.5) { f -= .1; c.font = CZ(800, f); }
  c.fillStyle = PARCH; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, W / 2, H * .42);
  for (let i = 0; i < 22; i++) { const fx = (i * .618 + .07) % 1, fy = .16 + ((i * .371) % 1) * .62; if (fy > .36 && fy < .5 && fx > .2 && fx < .8) continue; c.fillStyle = i % 3 ? GOLD : GOLD_L; star(c, W * fx, H * fy, i % 5 ? .6 : 1.1, i % 5 ? .26 : .45); }
  rule(c, 16, W - 16, H * .42 + 7, GOLD); const ks = ['sword', 'shield', 'crown', 'potion'], s = 9, g = 5, tot = ks.length * s + (ks.length - 1) * g; ks.forEach((kd, i) => prop(c, kd, (W - tot) / 2 + i * (s + g), H * .42 + 11, s, '#0d1120'));
  c.restore(); }

export const STORYBOOK = { cover: (...a) => coverPage(...a), warning: pWarning, contents: pContents, text: pText, controls: pText, entries: pEntries, credits: pCredits, notes: pNotes, back: pBackStory };
export { folio as storybookFolio };
