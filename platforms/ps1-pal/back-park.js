// Harmful Park concept backs (research/harmful-park.md, second pass), and the small extras they share with the Picnic
// back.
//
// "valentine" (Be My Valentine): the key card from inside a Valentine's chocolate box. The game came out on Valentine's
// Day 1997 and its weapons are desserts, so the stages become a tray of chocolates in gold cups, each named like a
// flavour with a one-line gag, the Starlight Dome as the foil-wrapped one in the middle, the weapons as "fillings",
// three heart-shaped screenshots, and a gingham tissue edge along the foot.
// "park" (Admit One): the park map handed out at the gate on the day Dr. Tequila took over: photo-spot prints, the six
// attractions as numbered stops on a path, the Starlight Dome closed for maintenance, a welcome sign with the blurb and
// a ride-rules board with the score rules.
//
// Settings read (words are copy: source them in sources.md):
//   backFill: "#2a140b", backTexture: "cocoa" | "grass"     the panel's ground (back.js calls backGround)
//   chocs: one line per chocolate, "No|Stage|Flavour|icon|shape|tone|gag"; the line with icon "dome" goes in the middle
//          of the bottom row and is wrapped in foil (icons and shapes: src/render/cover/sweets.js)
//   keyTitle, fillTitle, extra                                headings, and a line under the fillings
//   stops: one line per stop, "No|Stage|icon|gag"; closed: "Starlight Dome|Closed for maintenance|Open for Score Attack"
//   mapTitle, mapSub, rules ("line|line|…"), rulesTitle, welcomeTitle, spots ("caption|caption|caption")
//   badge: "Heading|line"                                      a badge in the feature row's gap, left of the publisher
import { S, IMG, SMF, SF, num } from '../../src/render/cover/state.js';
import { dashed } from '../../src/render/cover/common.js';
import { cover } from '../../src/render/images.js';
import { wrap } from '../../src/render/text.js';
import { gingham } from '../../src/render/patterns.js';
import { food } from '../../src/render/manual/picnic.js';
import { iconKind } from '../../src/render/manual/icons.js';
import { SERIF, rng, heartPath, gold, foil, goldCup, chocolate, parkIcon } from '../../src/render/cover/sweets.js';

const lines = s => String(s || '').split('\n').map(t => t.trim()).filter(Boolean);
const bars = s => String(s || '').split('|').map(t => t.trim());

/** The panel's ground when cover.backFill is set: a flat colour with a cocoa sheen or mown-grass stripes. */
export function backGround(c, x, y, w, h) {
  c.fillStyle = S.backFill; c.fillRect(x, y, w, h);
  if (S.backTexture === 'cocoa') {
    const g = c.createRadialGradient(x + w * .45, y + h * .35, 4, x + w * .45, y + h * .35, w * .9); g.addColorStop(0, 'rgba(120,64,34,.45)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
    c.fillStyle = g; c.fillRect(x, y, w, h);
  } else if (S.backTexture === 'grass') {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = 'rgba(255,255,255,.07)';
    for (let i = -h; i < w; i += 9) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + 4.5, y + h); c.lineTo(x + i + 4.5 + h * .5, y); c.lineTo(x + i + h * .5, y); c.closePath(); c.fill(); }
    const r = rng(7); c.strokeStyle = 'rgba(20,60,10,.25)'; c.lineWidth = .12; for (let i = 0; i < w * h / 6; i++) { const px = x + r() * w, py = y + r() * h; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (r() - .5) * .5, py - .6); c.stroke(); }
    c.restore();
  }
}

/** A sourced extra in the feature row's gap, left of the publisher logo (cover.badge "Heading|line"). */
export function featBadge(c, lx, lw, bottom, { bg = '#fbf3e4', ink = '#4a2c20', head = '#c8202e', edge = '#4a2c20' } = {}) {
  const [h1, h2] = bars(S.badge); if (!h1) return;
  const fh = 4.9, by = bottom + 1.2; c.font = `800 1.95px ${SMF()}`; const w1 = c.measureText(h1).width; c.font = `600 1.8px ${SMF()}`; const w2 = h2 ? c.measureText(h2).width : 0;
  const bw = Math.max(w1, w2) + 3, bx = lx + lw - 18 - 1.8 - bw;
  c.save(); c.fillStyle = bg; c.fillRect(bx, by, bw, fh); c.strokeStyle = edge; c.lineWidth = .2; c.strokeRect(bx, by, bw, fh); c.lineWidth = .1; c.strokeRect(bx + .5, by + .5, bw - 1, fh - 1);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = head; c.font = `800 1.95px ${SMF()}`; c.fillText(h1, bx + bw / 2, by + (h2 ? 1.7 : fh / 2));
  if (h2) { c.fillStyle = ink; c.font = `600 1.8px ${SMF()}`; c.fillText(h2, bx + bw / 2, by + 3.55); }
  c.restore();
}

/** Centred heading with a rule either side. */
function heading(c, t, cx, y, w, font, col) {
  c.save(); c.font = font; c.fillStyle = col; c.strokeStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, cx, y);
  const tw = c.measureText(t).width / 2 + 1.6; c.lineWidth = .18; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * tw, y); c.lineTo(cx + s * w / 2, y); c.stroke(); } c.restore();
}

/** The footer's cream label, for backs whose foot sits on a pattern (the footer text is drawn dark over it). */
function footLabel(c, lx, H) {
  c.save(); c.font = `500 2.5px ${SMF()}`; const ftw = c.measureText(S.foot).width; c.fillStyle = '#fbf3e4'; c.fillRect(lx - 1, H - 6.2, ftw + 14.8, 3.4); c.strokeStyle = '#4a2c20'; c.lineWidth = .2; c.strokeRect(lx - 1, H - 6.2, ftw + 14.8, 3.4); c.restore();
}

export function valentineBack(c, k, lx, lw, y, bottom, drawCh, prev) {
  const H = bottom + 13, GT = '#ecc66e', CR = '#f6ead2', cx0 = lx + lw / 2;
  // gingham tissue along the foot, its top edge scalloped
  c.save(); const tx = lx - 2.6, tw = lw + 5.2, ty = bottom - .4, sr = 1.3; c.beginPath(); c.moveTo(tx, H + 3); c.lineTo(tx, ty);
  for (let x = tx; x < tx + tw; x += sr * 2) c.arc(x + sr, ty, sr, Math.PI, 0); c.lineTo(tx + tw, H + 3); c.closePath();
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 1.4; c.fillStyle = '#fff'; c.fill(); c.restore(); c.clip(); gingham(c, tx, ty - sr, tw, H - ty + 4, '#c8202e'); c.restore();
  footLabel(c, lx, H);
  // tagline
  if (S.tag) { heading(c, S.tag, cx0, y + 1.2, lw - 4, `italic 500 3.3px ${SERIF}`, GT); y += 4.4; }
  // three screenshots in gold-edged hearts
  const hw = num(S.heartW, 21), hh = hw * .9, gap = (lw - 3 * hw) / 4;
  for (let i = 0; i < 3; i++) {
    const cx = lx + gap + hw / 2 + i * (hw + gap), cy = y + hh / 2 + (i === 1 ? .4 : 0);
    c.save(); heartPath(c, cx, cy, hw + 1.6); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 1.4; c.shadowOffsetY = .4; c.fillStyle = gold(c, cx - hw / 2, cy - hh / 2, cx + hw / 2, cy + hh / 2); c.fill(); c.restore();
    c.save(); heartPath(c, cx, cy, hw - .4); c.clip(); if (IMG.shots[i]) cover(c, IMG.shots[i], cx - hw / 2, cy - hh / 2, hw, hh, 1, 0, 0); else if (prev) dashed(c, cx - hw / 2, cy - hh / 2, hw, hh, 'shot'); c.restore();
  }
  y += hh + 2.2;
  // blurb, centred
  const paras = String(S.blurb).split(/\n\s*\n/).map(s => s.replace(/\n/g, ' ').trim()).filter(Boolean); c.font = `500 2.05px ${SMF()}`; c.fillStyle = CR; c.textAlign = 'center'; c.textBaseline = 'top';
  for (const p of paras) { for (const l of wrap(c, p, lw - 4)) { c.fillText(l, cx0, y); y += 2.55; } y += .8; }
  y += .6;
  // the key card: four chocolates over three, the foil one in the middle of the bottom row
  heading(c, String(S.keyTitle || 'The key to your selection').toUpperCase(), cx0, y + 1, lw - 10, `700 1.9px ${SMF()}`, GT); y += 3.2;
  const all = lines(S.chocs).map(bars), mid = all.find(r => r[3] === 'dome'), rest = all.filter(r => r !== mid);
  const rows = [rest.slice(0, 4), mid ? [rest[4], mid, rest[5]].filter(Boolean) : rest.slice(4)];
  const cw = lw / 4, cr = num(S.cupR, 6.6);
  for (const row of rows) {
    let rh = 0;
    row.forEach((r, i) => {
      const [no, stage, flav, icon, shape, tone, gag] = r, cx = lx + cw * (i + .5 + (4 - row.length) / 2), cy = y + cr;
      goldCup(c, cx, cy, cr);
      if (icon === 'dome') { c.save(); c.beginPath(); c.arc(cx, cy, cr * .7, 0, 7); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 1; c.fillStyle = '#8a5d12'; c.fill(); c.clip(); foil(c, cx - cr, cy - cr, cr * 2, cr * 2, 41); c.restore(); parkIcon(c, 'dome', cx, cy + .3, cr * .95, '#5a3410', .32); }
      else { chocolate(c, cx, cy, cr * .7, shape || 'round', tone || 'dark'); parkIcon(c, icon, cx, cy + (shape === 'heart' ? -.2 : 0), cr * .82, tone === 'white' ? '#6b3a1c' : '#f3e2c0', .3); }
      if (no) { const nx = cx + cr * .78, ny = cy - cr * .78; c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = .6; c.fillStyle = gold(c, nx - 1.6, ny - 1.6, nx + 1.6, ny + 1.6); c.beginPath(); c.arc(nx, ny, 1.55, 0, 7); c.fill(); c.restore();
        c.fillStyle = '#3a1e0c'; c.font = `800 1.9px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(no, nx, ny + .1); }
      let ty2 = y + cr * 2 + 1.5; c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillStyle = GT; c.font = `700 1.8px ${SMF()}`; c.fillText(String(stage).toUpperCase(), cx, ty2, cw - .6); ty2 += 2.2;
      c.fillStyle = CR; c.font = `italic 600 2.45px ${SERIF}`; c.fillText(flav, cx, ty2, cw - .4); ty2 += 2.75;
      c.fillStyle = 'rgba(246,234,210,.86)'; c.font = `500 1.8px ${SMF()}`; for (const l of wrap(c, gag || '', cw - 1.2).slice(0, 2)) { c.fillText(l, cx, ty2); ty2 += 2.05; }
      rh = Math.max(rh, ty2 - y);
    });
    y += rh + 1.4;
  }
  // fillings: the four weapons on gold coins
  const items = lines(String(S.menu || '')).filter(t => iconKind(t));
  if (items.length && y < bottom - 5) {
    const ft = String(S.fillTitle || 'Fillings').toUpperCase(); c.font = `700 1.9px ${SMF()}`; const lw0 = c.measureText(ft).width + 2.4, iw = 5.2, cell = Math.min(15, (lw - lw0) / items.length);
    const x0 = cx0 - (lw0 + cell * items.length) / 2, yy = y + 2.6; c.fillStyle = GT; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(ft, x0, yy);
    items.forEach((t, i) => { const ix = x0 + lw0 + i * cell; c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = .6; c.fillStyle = gold(c, ix, yy - iw / 2, ix + iw, yy + iw / 2); c.beginPath(); c.arc(ix + iw / 2, yy, iw / 2, 0, 7); c.fill(); c.restore();
      food(c, iconKind(t), ix + .7, yy - iw / 2 + .7, iw - 1.4, { a: '#c8202e', a2: '#4a2c20' }); c.fillStyle = CR; c.font = `600 2px ${SMF()}`; c.textAlign = 'left'; c.fillText(t, ix + iw + .8, yy + .1); });
    y += 5.4;
  }
  if (S.extra && y < bottom - 2) { c.fillStyle = 'rgba(246,234,210,.86)'; c.font = `italic 500 2.3px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(S.extra, cx0, y, lw - 2); }
  featBadge(c, lx, lw, bottom, { bg: '#2a140b', ink: CR, head: GT, edge: GT });
  drawCh();
}

/** A rounded rectangle path. */
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/** A board on two posts: wood or painted, a heading strip and lines of text; returns nothing, draws in (x, y, w, h). */
function board(c, x, y, w, h, title, body, { wood = true, fs = 1.9 } = {}) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.2; c.shadowOffsetY = .4;
  if (wood) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9c6a3a'); g.addColorStop(1, '#7a4c26'); c.fillStyle = g; } else c.fillStyle = '#1f5d3a';
  rr(c, x, y, w, h, 1); c.fill(); c.restore();
  if (wood) { c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = .12; for (let yy = y + 2.2; yy < y + h; yy += 2.6) { c.beginPath(); c.moveTo(x + .6, yy); c.lineTo(x + w - .6, yy); c.stroke(); } }
  c.strokeStyle = wood ? '#f1d9a8' : '#f6ead2'; c.lineWidth = .2; rr(c, x + .7, y + .7, w - 1.4, h - 1.4, .6); c.stroke();
  c.fillStyle = '#fff6df'; c.font = `800 2.1px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(title.toUpperCase(), x + w / 2, y + 1.4, w - 3);
  let yy = y + 4.3; c.font = `500 ${fs}px ${SMF()}`; c.textAlign = 'left';
  for (const l of body) { c.fillText(l, x + 1.8, yy); yy += fs * 1.24; }
}

export function parkBack(c, k, lx, lw, y, bottom, drawCh, prev) {
  const INK = '#3a2416', RED = '#c8202e', PAPER = '#f7efd9', cx0 = lx + lw / 2;
  // photo-spot prints along the top
  const caps = bars(S.spots), n = 3, g = 2.6, fw = (lw - 2 * g - 1) / n, pad = 1, iw = fw - 2 * pad, ih = iw * num(S.spotRatio, .72), fh = ih + pad + 3, tilt = [-2.6, 1.6, -1.4];
  for (let i = 0; i < n; i++) {
    const cx = lx + .5 + i * (fw + g) + fw / 2, cy = y + fh / 2 + (i === 1 ? .6 : 0); c.save(); c.translate(cx, cy); c.rotate(tilt[i] * Math.PI / 180);
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.3; c.shadowOffsetY = .4; c.fillStyle = '#fff'; c.fillRect(-fw / 2, -fh / 2, fw, fh); c.restore();
    if (IMG.shots[i]) cover(c, IMG.shots[i], -fw / 2 + pad, -fh / 2 + pad, iw, ih, 1, 0, 0); else if (prev) dashed(c, -fw / 2 + pad, -fh / 2 + pad, iw, ih, 'shot', true);
    c.fillStyle = INK; c.font = `700 1.8px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(caps[i] || 'Photo spot', 0, fh / 2 - 1.45, fw - 1);
    c.fillStyle = 'rgba(242,178,58,.85)'; c.save(); c.rotate(.06 * (i % 2 ? 1 : -1)); c.fillRect(-4, -fh / 2 - 1.2, 8, 2.4); c.restore(); c.restore();
  }
  y += fh + 2.6;
  // the map card
  const rules = bars(S.rules).filter(Boolean), sh = Math.max(12.2, rules.length * 2.3 + 5.2), mh = bottom - y - sh - 2.2, mx = lx, mw = lw;
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.4; c.shadowOffsetY = .4; c.fillStyle = PAPER; c.fillRect(mx, y, mw, mh); c.restore();
  c.save(); c.beginPath(); c.rect(mx, y, mw, mh); c.clip();
  for (const f of [1 / 3, 2 / 3]) { const fx = mx + mw * f, gr = c.createLinearGradient(fx - 2, 0, fx + 2, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(90,60,20,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(fx - 2, y, 4, mh); }
  // header strip
  const hh2 = 4.4; c.fillStyle = RED; c.fillRect(mx, y, mw, hh2); c.fillStyle = '#fff6df'; c.font = `800 2.5px ${SF()}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(String(S.mapTitle || 'Park map').toUpperCase(), mx + 1.8, y + hh2 / 2 + .1);
  c.font = `500 1.8px ${SMF()}`; c.textAlign = 'right'; c.fillText(S.mapSub || '', mx + mw - 1.8, y + hh2 / 2 + .1, mw * .62);
  // lawns and the lake
  const top = y + hh2, ah = mh - hh2, r = rng(23);
  c.save(); c.beginPath(); c.rect(mx, top, mw, ah); c.clip();
  c.fillStyle = '#cfe3a6'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(mx + r() * mw, top + r() * ah, 6 + r() * 7, 3 + r() * 4, r() * 3, 0, 7); c.fill(); }
  if (!S.arcade) { c.fillStyle = '#a9d3e6'; c.beginPath(); c.ellipse(cx0 - mw * .16, top + ah * .5, 9, 3.2, -.08, 0, 7); c.fill(); c.strokeStyle = '#7fb3cc'; c.lineWidth = .15; c.stroke(); } c.restore();
  // stops: 1-3 left to right along the top, 4-6 right to left along the bottom, joined by a dashed path
  const stops = lines(S.stops).map(bars), colW = mw / 3, rowY = [top + 5.2, top + ah - 12.4], pos = stops.map((s, i) => [mx + colW * ((i < 3 ? i : 5 - i) + .5), rowY[i < 3 ? 0 : 1]]);
  if (pos.length) {
    c.strokeStyle = '#b88a52'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx - 1, pos[0][1]);
    pos.forEach(([px, py], i) => { if (i === 3) { const ex = mx + mw - 2.2; c.lineTo(ex, pos[2][1]); c.bezierCurveTo(ex + 2, pos[2][1], ex + 2, py, ex, py); } c.lineTo(px, py); });
    c.lineTo(mx - 1, pos[pos.length - 1][1]); c.stroke(); c.strokeStyle = PAPER; c.lineWidth = .3; c.setLineDash([.9, .9]); c.stroke(); c.setLineDash([]);
  }
  stops.forEach(([no, stage, icon, gag], i) => {
    const [px, py] = pos[i], ir = 3.6; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = .8; c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, ir, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = .25; c.beginPath(); c.arc(px, py, ir, 0, 7); c.stroke(); parkIcon(c, icon, px, py + .1, ir * 1.45, INK, .26);
    const nx = px - ir * .85, ny = py - ir * .8; c.fillStyle = RED; c.beginPath(); c.arc(nx, ny, 1.4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `800 1.9px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(no, nx, ny + .1);
    let ty = py + ir + .9; c.fillStyle = INK; c.font = `800 2px ${SF()}`; c.textBaseline = 'top'; c.fillText(String(stage).toUpperCase(), px, ty, colW - 1); ty += 2.3;
    c.font = `500 1.8px ${SMF()}`; c.fillStyle = '#5a3d28'; for (const l of wrap(c, gag || '', colW - 2).slice(0, 2)) { c.fillText(l, px, ty); ty += 2.05; }
  });
  // the band between the two rows of stops
  c.font = `500 1.8px ${SMF()}`; const g1 = Math.max(1, ...stops.slice(0, 3).map(s => Math.min(2, wrap(c, s[3] || '', colW - 2).length)));
  const midT = rowY[0] + 3.6 + 3.2 + g1 * 2.05 + .5, midB = rowY[1] - 3.6 - 1.5, midC = (midT + midB) / 2;
  // stickers: real close-ups of what waits at a stop (cover.watch "stop:shot|…", the shot an index into images.shots)
  for (const w of String(S.watch || '').split('|').filter(Boolean)) {
    const [si, ii] = w.split(':').map(Number), p = pos[si - 1], im = IMG.shots[ii]; if (!p || !im) continue;
    const sr = 3.3, sx0 = p[0] + 3.6 + sr + .6, sy0 = p[1] - 1; c.save(); c.translate(sx0, sy0); c.rotate(.12);
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = .9; c.shadowOffsetY = .3; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, sr + .55, 0, 7); c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(0, 0, sr, 0, 7); c.clip(); cover(c, im, -sr, -sr, sr * 2, sr * 2, 1, 0, 0); c.restore();
    const t = String(S.watchLabel || 'Look out!').toUpperCase(); c.font = `800 1.8px ${SMF()}`; const tw = c.measureText(t).width + 1.6;
    c.fillStyle = RED; c.fillRect(-tw / 2, sr - 1.9, tw, 2.3); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, sr - .72); c.restore();
  }
  // the arcade kiosk: the two-player mini-games, with their own screens (cover.arcade "Title|line|Game:shot|Game:shot|Game")
  const ar = bars(S.arcade);
  if (ar[0]) {
    const games = ar.slice(2).map(t => t.split(':')), kx = mx + 4.2, kh = midB - midT, aw = 1.9, sw0 = Math.min(9.4, (kh - aw - 3.1) / .75), kw = games.length * (sw0 + 1.2) + 1.2, sh0 = sw0 * .75, ky = midT;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = .8; c.fillStyle = '#fff6df'; c.fillRect(kx, ky, kw, kh); c.restore(); c.strokeStyle = INK; c.lineWidth = .2; c.strokeRect(kx, ky, kw, kh);
    for (let i = 0, x = kx; x < kx + kw; x += 1.6, i++) { c.fillStyle = i % 2 ? '#fff' : RED; c.beginPath(); c.moveTo(x, ky); c.lineTo(Math.min(x + 1.6, kx + kw), ky); c.lineTo(Math.min(x + 1.6, kx + kw), ky + aw - .4); c.arc(Math.min(x + .8, kx + kw - .8), ky + aw - .4, .8, 0, Math.PI); c.closePath(); c.fill(); }
    c.fillStyle = INK; c.font = `800 1.95px ${SF()}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(ar[0].toUpperCase(), kx + kw + 1.2, ky + 1.4);
    c.font = `500 1.8px ${SMF()}`; c.fillStyle = '#5a3d28'; wrap(c, ar[1] || '', 16).forEach((l, j) => c.fillText(l, kx + kw + 1.2, ky + 3.6 + j * 2.05));
    games.forEach(([nm, si], i) => { const sx1 = kx + 1.2 + i * (sw0 + 1.2), sy1 = ky + aw + .5; c.fillStyle = '#1a1a1a'; c.fillRect(sx1 - .3, sy1 - .3, sw0 + .6, sh0 + .6);
      const im = si !== undefined ? IMG.shots[+si] : null; if (im) cover(c, im, sx1, sy1, sw0, sh0, 1, 0, 0); else { c.fillStyle = '#2a4a2a'; c.fillRect(sx1, sy1, sw0, sh0); parkIcon(c, 'tank', sx1 + sw0 / 2, sy1 + sh0 / 2, sh0 * .9, '#bfe6a0', .22); }
      c.fillStyle = INK; c.font = `700 1.8px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(nm, sx1 + sw0 / 2, sy1 + sh0 + .45, sw0 + 1.1); });
  }
  // the Starlight Dome, closed: a hazard-taped sign in the middle
  const [dn, d1, d2] = bars(S.closed);
  if (dn) {
    const sw = 25, sh2 = 8.6, sx = mx + mw - sw - 3.4, sy = midC - sh2 / 2; parkIcon(c, 'dome', sx - 4.2, sy + sh2 / 2, 7, '#6a6a7a', .3);
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = .8; c.fillStyle = '#fff'; c.fillRect(sx, sy, sw, sh2); c.restore();
    c.save(); c.beginPath(); c.rect(sx, sy, sw, 1.4); c.rect(sx, sy + sh2 - 1.4, sw, 1.4); c.clip(); c.fillStyle = '#f5c518'; c.fillRect(sx, sy, sw, sh2); c.fillStyle = '#1a1a1a';
    for (let x = sx - 3; x < sx + sw + 3; x += 2) { c.beginPath(); c.moveTo(x, sy + sh2); c.lineTo(x + 1, sy + sh2); c.lineTo(x + 1 + sh2, sy); c.lineTo(x + sh2, sy); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 1.9px ${SF()}`; c.fillText(dn.toUpperCase(), sx + sw / 2, sy + 2.7, sw - 1);
    c.fillStyle = RED; c.font = `800 1.85px ${SMF()}`; c.fillText((d1 || '').toUpperCase(), sx + sw / 2, sy + 4.6, sw - 1); c.fillStyle = INK; c.font = `italic 500 1.8px ${SMF()}`; c.fillText(d2 || '', sx + sw / 2, sy + 6.5, sw - 1);
  }
  // you-are-here pin at the gate
  if (pos.length) { const [gx, gy] = [mx + 2.6, pos[0][1]]; c.fillStyle = RED; c.beginPath(); c.arc(gx, gy - 2.2, 1.3, Math.PI * .85, Math.PI * 2.15); c.lineTo(gx, gy); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(gx, gy - 2.2, .5, 0, 7); c.fill(); }
  c.restore(); c.strokeStyle = 'rgba(58,36,22,.5)'; c.lineWidth = .2; c.strokeRect(mx, y, mw, mh);
  y += mh + 2.2;
  // welcome sign (the blurb) and the ride-rules board
  const half = (lw - 2.2) / 2; c.font = `500 1.85px ${SMF()}`; const paras = String(S.blurb).split(/\n\s*\n/).map(s => s.replace(/\n/g, ' ').trim()).filter(Boolean);
  board(c, lx, y, half, sh, S.welcomeTitle || 'Welcome', paras.flatMap(p => wrap(c, p, half - 3.6)).slice(0, Math.floor((sh - 4.6) / 2.3)), { wood: false, fs: num(S.boardFs, 1.85) });
  c.font = `500 1.85px ${SMF()}`; board(c, lx + half + 2.2, y, half, sh, S.rulesTitle || 'Ride rules', rules.flatMap(l => wrap(c, '• ' + l, half - 3.6)), { fs: num(S.boardFs, 1.85) });
  featBadge(c, lx, lw, bottom, {});
  drawCh();
}
