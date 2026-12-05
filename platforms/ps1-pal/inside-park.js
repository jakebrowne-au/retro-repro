// Inside of the front insert (cover.insideMap): the gate map for Harmful Park's "Admit One" box, printed on the back of
// the front insert so it shows when the case is opened. No official map of the park is known, so it is drawn from the
// game: the six attractions in order round a path (cover.stops), the Starlight Dome closed in the middle
// (cover.closed), the arcade (cover.arcade), round photo spots and Look out! stickers cut from the owner's screenshots,
// the park's rules and hidden extras (cover.mapNotes), and the title logo on a banner. Front-sized, no band.
//
//   insideMap: true                    draw the piece (out/<slug>/inside.png)
//   mapPos: "x,y|x,y|…"                each stop's centre (mm), in the order of cover.stops
//   mapPhotos: "0@37,77|…"           shot@x,y: round photo spots (index into images.shots, centre in mm)
//   mapWatch: "3@46,73+8@47,82|…"   Look out! stickers, groups joined by +, the first of each labelled
//   gate: "Entrance|shot index|caption"   the entrance at the foot, with its photo
//   mapNotes: "Title|line|line"        a notice board of rules and hidden extras
import { S, IMG, SMF, SF, num, dim } from '../../src/render/cover/state.js';
import { cover, containC } from '../../src/render/images.js';
import { wrap } from '../../src/render/text.js';
import { rng, parkIcon, gold } from '../../src/render/cover/sweets.js';

const INK = '#3a2416', INK2 = '#5a3d28', RED = '#c8202e', PAPER = '#f7efd9';
const lines = s => String(s || '').split('\n').map(t => t.trim()).filter(Boolean);
const bars = s => String(s || '').split('|').map(t => t.trim());
const pairs = s => bars(s).filter(Boolean).map(p => p.split(':').map(Number));

function roundPhoto(c, im, x, y, r, label, col = RED, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 1; c.shadowOffsetY = .3; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r + .6, 0, 7); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); cover(c, im, -r, -r, 2 * r, 2 * r, 1, 0, 0); c.restore();
  if (label) { c.font = `800 1.8px ${SMF()}`; const tw = c.measureText(label).width + 1.6; c.fillStyle = col; c.fillRect(-tw / 2, r - 1.9, tw, 2.3); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, r - .72); }
  c.restore();
}

/** One line if it fits, else the two-line split with the shorter longest line. */
function balanced(c, t, maxW) {
  if (c.measureText(t).width <= maxW) return [t];
  const ws = t.split(/\s+/); let best = null, bm = 1e9;
  for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(c.measureText(a).width, c.measureText(b).width); if (m < bm) { bm = m; best = [a, b]; } }
  return best || [t];
}

function hazard(c, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#f5c518'; c.fillRect(x, y, w, h); c.fillStyle = '#1a1a1a';
  for (let i = x - h; i < x + w + h; i += 2) { c.beginPath(); c.moveTo(i, y + h); c.lineTo(i + 1, y + h); c.lineTo(i + 1 + h, y); c.lineTo(i + h, y); c.closePath(); c.fill(); } c.restore();
}

export function drawInside(c, k, b, prev) {
  const [W, H] = dim('inside'); c.save(); c.scale(k, k); c.translate(b, b);
  // paper, with the creases of a map folded in four
  c.fillStyle = PAPER; c.fillRect(-b, -b, W + 2 * b, H + 2 * b);
  const r = rng(61); for (let i = 0; i < 4000; i++) { c.fillStyle = r() > .5 ? 'rgba(120,90,40,.06)' : 'rgba(255,255,255,.14)'; c.fillRect(-b + r() * (W + 2 * b), -b + r() * (H + 2 * b), .3, .3); }
  // grass, a lake and flowerbeds
  c.fillStyle = '#cfe3a6'; c.beginPath(); c.ellipse(W / 2, 62, 54, 40, 0, 0, 7); c.fill();
  c.fillStyle = '#bcd98f'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(10 + r() * (W - 20), 26 + r() * 74, 3 + r() * 6, 2 + r() * 3, r() * 3, 0, 7); c.fill(); }
  c.fillStyle = '#a9d3e6'; c.beginPath(); c.ellipse(num(S.lakeX, 41), num(S.lakeY, 66), 8, 3.8, -.2, 0, 7); c.fill(); c.strokeStyle = '#7fb3cc'; c.lineWidth = .2; c.stroke();
  for (let i = 0; i < 26; i++) { const tx = 6 + r() * (W - 12), ty = 24 + r() * 76; if (Math.hypot((tx - W / 2) / 46, (ty - 62) / 32) < 1.05) continue; c.fillStyle = '#7fae5a'; c.beginPath(); c.arc(tx, ty, 1.1 + r() * .6, 0, 7); c.fill(); c.fillStyle = '#6a4a2a'; c.fillRect(tx - .15, ty + .9, .3, .8); }
  // the path: a loop through the stops, from the gate at the foot
  const stops = lines(S.stops).map(bars), pos = bars(S.mapPos).filter(Boolean).map(p => p.split(',').map(Number));
  const [gName, gShot, gCap] = bars(S.gate), gx = W / 2, gy = 101;
  if (pos.length) {
    const pts = [[gx, gy], ...pos, [gx, gy]]; c.save(); c.strokeStyle = '#c9a06a'; c.lineWidth = 3.2; c.lineCap = 'round'; c.lineJoin = 'round';
    const trace = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; c.quadraticCurveTo((x0 + x1) / 2 + (y1 - y0) * .18, (y0 + y1) / 2 - (x1 - x0) * .18, x1, y1); } };
    trace(); c.stroke(); c.strokeStyle = '#e8cf9e'; c.lineWidth = 2.2; trace(); c.stroke(); c.strokeStyle = '#b88a52'; c.lineWidth = .3; c.setLineDash([.8, .8]); trace(); c.stroke(); c.restore();
  }
  // banner with the title logo
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 1.2; c.shadowOffsetY = .4; c.fillStyle = RED;
  c.beginPath(); c.moveTo(10, 4); c.lineTo(W - 10, 4); c.lineTo(W - 14, 11); c.lineTo(W - 10, 18); c.lineTo(10, 18); c.lineTo(14, 11); c.closePath(); c.fill(); c.restore();
  c.strokeStyle = '#ffd98a'; c.lineWidth = .25; c.setLineDash([.6, .5]); c.beginPath(); c.moveTo(14, 5.2); c.lineTo(W - 14, 5.2); c.moveTo(14, 16.8); c.lineTo(W - 14, 16.8); c.stroke(); c.setLineDash([]);
  if (IMG.tlK || IMG.tlogo) { c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = .8; containC(c, IMG.tlK || IMG.tlogo, 22, 5.6, W - 44, 10.8); c.restore(); }
  c.fillStyle = INK; c.font = `800 2.6px ${SF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(S.insideTitle || 'Park guide').toUpperCase(), W / 2, 21);
  c.font = `italic 500 2px ${SMF()}`; c.fillStyle = INK2; c.fillText(S.mapSub || '', W / 2, 24);
  // photo spots and stickers first, so the stop discs sit over their edges
  // each entry "shot@x,y" (mm): a photo spot (mapPhotos) or a Look out! sticker (mapWatch); the first sticker of each
  // group of entries joined by "+" carries the label
  const at = e => { const m = String(e).match(/^(\d+)@([\d.]+),([\d.]+)$/); return m && [IMG.shots[+m[1]], +m[2], +m[3]]; };
  bars(S.mapPhotos).filter(Boolean).forEach((e, i) => { const a = at(e); if (a && a[0]) roundPhoto(c, a[0], a[1], a[2], 5.4, 'PHOTO SPOT', '#2f6b9a', i % 2 ? -.05 : .05); });
  bars(S.mapWatch).filter(Boolean).forEach(g => g.split('+').forEach((e, j) => { const a = at(e); if (a && a[0]) roundPhoto(c, a[0], a[1], a[2], 3.5, j ? '' : 'LOOK OUT!', RED, j ? .12 : -.1); }));
  // the stops
  stops.forEach(([no, stage, icon, gag], i) => {
    const [px, py] = pos[i] || [0, 0], ir = 5.4;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, ir, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = .35; c.beginPath(); c.arc(px, py, ir, 0, 7); c.stroke(); c.lineWidth = .15; c.beginPath(); c.arc(px, py, ir - .7, 0, 7); c.stroke();
    parkIcon(c, icon, px, py + .2, ir * 1.42, INK, .34);
    const nx = px - ir * .8, ny = py - ir * .8; c.fillStyle = RED; c.beginPath(); c.arc(nx, ny, 1.9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `800 2.5px ${SF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(no, nx, ny + .15);
    let ty = py + ir + 1; c.textBaseline = 'top'; c.fillStyle = INK; c.font = `800 2.6px ${SF()}`;
    c.save(); c.font = `800 2.6px ${SF()}`; const nw = c.measureText(String(stage).toUpperCase()).width + 2; c.fillStyle = 'rgba(247,239,217,.85)'; c.fillRect(px - nw / 2, ty - .3, nw, 3); c.restore();
    c.fillText(String(stage).toUpperCase(), px, ty); ty += 2.9;
    c.font = `500 1.9px ${SMF()}`; c.fillStyle = INK2; for (const l of balanced(c, gag || '', 31)) { c.fillText(l, px, ty); ty += 2.15; }
  });
  // the Starlight Dome in the middle, taped off
  const [dn, d1, d2] = bars(S.closed);
  if (dn) {
    const dx = W / 2 + 6, dy = 56; c.save(); c.fillStyle = '#e8e4f4'; c.beginPath(); c.arc(dx, dy + 3, 9.5, Math.PI, 0); c.closePath(); c.fill(); c.restore(); parkIcon(c, 'dome', dx, dy, 18, '#5b5577', .35);
    c.save(); c.translate(dx, dy + 4.6); c.rotate(-.12); hazard(c, -14, -1, 28, 2.2); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = INK; c.font = `800 2.5px ${SF()}`; c.fillText(dn.toUpperCase(), dx, dy + 7.6);
    c.fillStyle = RED; c.font = `800 2px ${SMF()}`; c.fillText((d1 || '').toUpperCase(), dx, dy + 10.4); c.fillStyle = INK2; c.font = `italic 500 1.9px ${SMF()}`; c.fillText(d2 || '', dx, dy + 12.7);
  }
  // the entrance
  if (gName) {
    const im = IMG.shots[+gShot]; c.save(); c.strokeStyle = INK; c.lineWidth = .5; c.beginPath(); c.moveTo(gx - 7, gy + 6); c.lineTo(gx - 7, gy - 3); c.arc(gx, gy - 3, 7, Math.PI, 0); c.lineTo(gx + 7, gy + 6); c.stroke();
    c.fillStyle = RED; c.fillRect(gx - 8.5, gy - 5.2, 17, 3); c.fillStyle = '#fff6df'; c.font = `800 2px ${SF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(gName.toUpperCase(), gx, gy - 3.6, 16); c.restore();
    c.fillStyle = RED; c.beginPath(); c.arc(gx, gy + 1.2, 1.6, Math.PI * .85, Math.PI * 2.15); c.lineTo(gx, gy + 3.6); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(gx, gy + 1.2, .6, 0, 7); c.fill();
    c.fillStyle = INK; c.font = `700 1.8px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText('YOU ARE HERE', gx, gy + 4.2);
    if (im) { const pw = 17, phh = 9.6, px = gx - pw / 2, py = gy - 20.5; c.save(); c.translate(px + pw / 2, py + phh / 2); c.rotate(.05); c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 1; c.fillStyle = '#fff'; c.fillRect(-pw / 2 - .8, -phh / 2 - .8, pw + 1.6, phh + 3.6); c.restore();
      c.save(); c.beginPath(); c.rect(-pw / 2, -phh / 2, pw, phh); c.clip(); cover(c, im, -pw / 2, -phh / 2, pw, phh * 1.25, 1, 0, 0); c.restore();
      c.fillStyle = INK; c.font = `600 1.8px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(gCap || '', 0, phh / 2 + .3, pw + 1); c.restore(); }
  }
  // arcade, bottom left
  const ar = bars(S.arcade);
  if (ar[0]) {
    const games = ar.slice(2).map(t => t.split(':')), kx = 5, ky = 99, sw = 8.8, sh = sw * .75, kw = games.length * (sw + 1.2) + 1.2, kh = sh + 7.2;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = .8; c.fillStyle = '#fff6df'; c.fillRect(kx, ky, kw, kh); c.restore(); c.strokeStyle = INK; c.lineWidth = .2; c.strokeRect(kx, ky, kw, kh);
    for (let i = 0, x = kx; x < kx + kw - .01; x += 1.6, i++) { c.fillStyle = i % 2 ? '#fff' : RED; const x2 = Math.min(x + 1.6, kx + kw); c.fillRect(x, ky, x2 - x, 1.5); c.beginPath(); c.arc((x + x2) / 2, ky + 1.5, (x2 - x) / 2, 0, Math.PI); c.fill(); }
    c.fillStyle = INK; c.font = `800 2.2px ${SF()}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(`${ar[0].toUpperCase()} · ${ar[1] || ''}`, kx, ky - .8);
    games.forEach(([nm, si], i) => { const sx = kx + 1.2 + i * (sw + 1.2), sy = ky + 2.6; c.fillStyle = '#1a1a1a'; c.fillRect(sx - .3, sy - .3, sw + .6, sh + .6);
      const im = si !== undefined ? IMG.shots[+si] : null; if (im) cover(c, im, sx, sy, sw, sh, 1, 0, 0); else { c.fillStyle = '#2a4a2a'; c.fillRect(sx, sy, sw, sh); parkIcon(c, 'tank', sx + sw / 2, sy + sh / 2, sh * .9, '#bfe6a0', .22); }
      c.fillStyle = INK; c.font = `700 1.8px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(nm, sx + sw / 2, sy + sh + .5, sw + 1.1); });
  }
  // notice board, bottom right
  const nb = bars(S.mapNotes).filter(Boolean);
  if (nb.length) {
    const bw = 40, bx = W - 5 - bw; c.font = `500 1.85px ${SMF()}`; const body = nb.slice(1).flatMap(l => wrap(c, '• ' + l, bw - 3.2)), bh = 4.4 + body.length * 2.3 + 1, by = H - 3.4 - bh;
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 1; c.shadowOffsetY = .3; const g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#9c6a3a'); g.addColorStop(1, '#7a4c26'); c.fillStyle = g; c.fillRect(bx, by, bw, bh); c.restore();
    c.strokeStyle = '#f1d9a8'; c.lineWidth = .2; c.strokeRect(bx + .6, by + .6, bw - 1.2, bh - 1.2);
    c.fillStyle = '#fff6df'; c.font = `800 2.1px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(nb[0].toUpperCase(), bx + bw / 2, by + 1.3);
    c.font = `500 1.85px ${SMF()}`; c.textAlign = 'left'; body.forEach((l, j) => c.fillText(l, bx + 1.6, by + 4.3 + j * 2.3));
  }
  // compass and the fan-made line
  c.save(); c.translate(W - 10, 31); c.fillStyle = INK; c.beginPath(); c.moveTo(0, -4); c.lineTo(1.2, 0); c.lineTo(0, -.6); c.lineTo(-1.2, 0); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = .2; c.beginPath(); c.arc(0, 0, 2.6, 0, 7); c.stroke();
  c.font = `800 1.9px ${SF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', 0, -5.4); c.restore();
  c.fillStyle = INK2; c.font = `500 1.8px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(S.repro || 'Fan-made reproduction', W / 2, H - 1.6);
  c.restore();
}
