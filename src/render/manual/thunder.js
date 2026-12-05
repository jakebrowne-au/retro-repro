// Thunder theme for manuals (booklet setting theme: "thunder"), drawn from Raiden DX's own look: the Japanese box
// back's pale lavender sky with RAIDEN DX lettered across it in tall purple capitals, its slogan underlined in black,
// the course select screen's dark plates with their green-yellow lettering and the yellow-to-red bar beneath, and the
// game's furniture: the coloured power-up items (red Vulcan, blue Laser, purple Plasma, yellow Nuclear and green Homing
// missiles), the bombs and the medals.
// Pages are pale lavender under a deep violet band lettered faintly with RAIDEN DX, the page title in white condensed
// capitals over a yellow-to-red bar, a column of bomb marks down the outer edge, and a dark plate at the foot. The folio
// is a course select plate with the page number in green-yellow. Opt-in: books without a theme draw exactly as the
// prototype did, so the visual tests are untouched.
// Everything is drawn from generic shapes and type: no logos and no game characters.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   sub: "…"                                          the line under the page title
//   scene: "weapons" with weaponNote, weaponSteps ("Vulcan: wide|Laser: straight|Plasma: locks on|Nuclear: …|Homing: …")
//                                                     the five power-up items in their colours, labelled
//   scene: "courses" with courseNote, courseSteps ("Training: one long stage|Novice: …|Expert: …"), courseLit (1-based)
//                                                     the course select plates
//   icons: one kind per entry, split by |: vulcan, laser, plasma, nuclear, homing, bomb, cluster, medal, medal-blue,
//          power, oneup, num:<n>, or img:<key>
//   footPrints (mm) on entries pages, p1, p2, p3 pictures (manual.pages["<id>:p1"]…) with printCaps
import { B, PIMG, BL, SMF, P, MG, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC } from '../images.js';
import { RENDER, flow } from './pages.js';

export const TALL = 'Anton,"Barlow Condensed",sans-serif';
export const THU = { violet: '#4b3590', violetDeep: '#241a4e', lav: '#c9c1e6', lavPale: '#eeebf7', purple: '#7a5cc8', red: '#e3262a', yellow: '#ffd21f', lime: '#c9e24a', plate: '#2b2f3c', plateEdge: '#8b93ad', ink: '#1d1830' };
export const ITEMS = { vulcan: '#e8322c', laser: '#2f7cf2', plasma: '#9a4fe0', nuclear: '#f2c21a', homing: '#38b54a', bomb: '#e8322c', cluster: '#f2c21a', medal: '#f0b52a', 'medal-blue': '#4aa8f0', power: '#ff7a1a', oneup: '#38b54a' };
const BAND = 13, TOP = 20.5, FOOT = 7.4, BASE = H => H - FOOT - 2.4;
const isRight = idx => idx % 2 === 0;

// ---------- grounds ----------
function paper(c, W, H) {
  const x = -BL.l, y = -BL.t, w = W + BL.l + BL.r, h = H + BL.t + BL.b, g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, THU.lavPale); g.addColorStop(1, '#dcd6ee'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.save(); c.fillStyle = 'rgba(255,255,255,.22)'; for (let yy = y; yy < y + h; yy += 1.2) c.fillRect(x, yy, w, .4); c.restore();
}
/** The box back's sky and lettering: violet, with RAIDEN DX in tall capitals faintly across it. */
export function sky(c, x, y, w, h, { deep = true, letters = true } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h);
  if (deep) { g.addColorStop(0, '#5d45a8'); g.addColorStop(1, THU.violetDeep); } else { g.addColorStop(0, '#d9d4ea'); g.addColorStop(1, '#a99fd2'); }
  c.fillStyle = g; c.fillRect(x, y, w, h);
  // the lettering is texture, not reading matter: it is drawn on its own canvas and laid in as a picture, so it may run
  // off the trim like the rest of the ground
  if (letters) { const tf = c.getTransform(), s = Math.max(1, Math.hypot(tf.a, tf.b)), o = document.createElement('canvas'); o.width = Math.ceil(w * s); o.height = Math.ceil(h * s);
    const q = o.getContext('2d'); q.scale(s, s); q.font = `400 ${h * 1.25}px ${TALL}`; q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.fillStyle = deep ? 'rgba(255,255,255,.08)' : 'rgba(96,72,170,.4)';
    const t = 'RAIDEN DX  '; let xx = -h * .2; const tw = q.measureText(t).width; while (xx < w) { q.fillText(t, xx, h * 1.02); xx += tw; } c.drawImage(o, x, y, w, h); }
  c.restore();
}
/** The yellow-to-red bar under the course select screen's title. */
export function bar(c, x, y, w, h, flip = false) {
  c.save(); const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(flip ? 1 : 0, THU.yellow); g.addColorStop(flip ? 0 : 1, THU.red); c.fillStyle = g;
  const s = h * 1.4; c.beginPath(); if (flip) { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w - s, y + h); c.lineTo(x, y + h); } else { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x + s, y + h); } c.closePath(); c.fill(); c.restore();
}
/** Title lettering: white condensed capitals with a dark violet edge. */
export function titleText(c, t, x, y, size, { align = 'left', maxW, col = '#fff', edge = THU.violetDeep } = {}) {
  c.save(); c.font = `400 ${size}px ${TALL}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  let sx = 1; if (maxW) { const w = c.measureText(t).width; if (w > maxW) sx = maxW / w; } c.translate(x, y); c.scale(sx, 1);
  c.strokeStyle = edge; c.lineWidth = size * .16; c.strokeText(t, 0, 0); c.fillStyle = col; c.fillText(t, 0, 0); c.restore();
}

// ---------- the game's furniture ----------
/** A power-up item: a faceted gem in its colour with a letter. */
export function item(c, cx, cy, s, kind) {
  const col = ITEMS[kind] || THU.purple; c.save(); c.lineJoin = 'round';
  if (kind === 'medal' || kind === 'medal-blue') {
    c.fillStyle = THU.red; c.beginPath(); c.moveTo(cx - s * .16, cy - s * .44); c.lineTo(cx + s * .16, cy - s * .44); c.lineTo(cx + s * .08, cy - s * .1); c.lineTo(cx - s * .08, cy - s * .1); c.closePath(); c.fill();
    const g = c.createRadialGradient(cx - s * .08, cy + s * .02, s * .02, cx, cy + s * .1, s * .28); g.addColorStop(0, '#fff'); g.addColorStop(.4, col); g.addColorStop(1, col);
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy + s * .1, s * .26, 0, P * 2); c.fill(); c.strokeStyle = THU.ink; c.lineWidth = s * .04; c.stroke();
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -P / 2 + i * P / 5, r = i % 2 ? s * .07 : s * .16; c.lineTo(cx + Math.cos(a) * r, cy + s * .1 + Math.sin(a) * r); } c.closePath(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); c.restore(); return;
  }
  const r = s * .34; c.beginPath(); for (let i = 0; i < 8; i++) { const a = P / 8 + i * P / 4; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath();
  const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#fff'); g.addColorStop(.35, col); g.addColorStop(1, col); c.fillStyle = g; c.fill(); c.strokeStyle = THU.ink; c.lineWidth = s * .045; c.stroke();
  const L = { vulcan: 'V', laser: 'L', plasma: 'P', nuclear: 'M', homing: 'H', bomb: 'B', cluster: 'B', power: 'P', oneup: '1UP' }[kind] || '';
  if (L) { c.font = `400 ${L.length > 1 ? s * .24 : s * .4}px ${TALL}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = s * .07; c.strokeStyle = THU.ink; c.strokeText(L, cx, cy + s * .02); c.fillStyle = '#fff'; c.fillText(L, cx, cy + s * .02); }
  c.restore();
}
/** A dark course select plate, lit or not, with its lettering. */
export function plate(c, x, y, w, h, t, lit = false, size = 2.2) {
  c.save(); c.fillStyle = lit ? '#3c4258' : THU.plate; c.strokeStyle = lit ? THU.lime : THU.plateEdge; c.lineWidth = lit ? .4 : .25; c.fillRect(x, y, w, h); c.strokeRect(x + .15, y + .15, w - .3, h - .3);
  if (t) { c.font = `400 ${size}px ${TALL}`; c.fillStyle = THU.lime; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = size; while (c.measureText(t).width > w - 1 && f > 1.4) c.font = `400 ${f -= .05}px ${TALL}`; c.fillText(t, x + w / 2, y + h / 2 + .1); }
  c.restore();
}
/** A lightning bolt. */
export function bolt(c, cx, cy, s, col = THU.yellow) {
  c.save(); c.fillStyle = col; c.strokeStyle = THU.ink; c.lineWidth = s * .05; c.lineJoin = 'round'; c.beginPath();
  c.moveTo(cx + s * .12, cy - s * .5); c.lineTo(cx - s * .22, cy + s * .06); c.lineTo(cx - s * .02, cy + s * .06); c.lineTo(cx - s * .14, cy + s * .5); c.lineTo(cx + s * .24, cy - s * .1); c.lineTo(cx + s * .03, cy - s * .1); c.closePath(); c.fill(); c.stroke(); c.restore();
}
/** A picture as the box back sets its screenshots: a thin violet frame with a pale edge. */
export function framed(c, im, x, y, w, h) {
  c.save(); c.fillStyle = THU.lav; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = THU.violetDeep; c.fillRect(x - .4, y - .4, w + .8, h + .8); if (im) cover(c, im, x, y, w, h); c.restore();
}

// ---------- page furniture ----------
function band(c, pg, W, M) {
  const x = -BL.l, w = W + BL.l + BL.r; sky(c, x, -BL.t, w, BAND + BL.t);
  const t = pg.title || ''; if (!t) return; const al = M.right ? 'right' : 'left', tx = M.right ? M.x1 : M.x;
  c.save(); c.font = `400 5.8px ${TALL}`; const tw = Math.min(M.w, c.measureText(t).width); c.restore();
  titleText(c, t.toUpperCase(), tx, pg.sub ? BAND - 4.4 : BAND - 2.8, 5.8, { align: al, maxW: M.w - 2 });
  const bw = Math.min(M.w, Math.max(tw * 1.05, 28)); bar(c, M.right ? tx - bw : tx, BAND - 3.6, bw, .9, M.right);
  if (pg.sub) { c.save(); c.font = `600 2px ${SMF}`; c.fillStyle = '#fff'; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(String(pg.sub), tx, BAND - 1, M.w - 4); c.restore(); }
}
function edge(c, W, H, idx) {
  const right = isRight(idx), x = right ? W - 4.1 : 4.1, y0 = BAND + 6, y1 = H - FOOT - 5;
  for (let y = y0, i = 0; y < y1; y += 6, i++) item(c, x, y, 2.6, i % 2 ? 'cluster' : 'bomb');
}
function foot(c, W, H) {
  const x = -BL.l, w = W + BL.l + BL.r, y = H - FOOT; c.fillStyle = THU.plate; c.fillRect(x, y, w, FOOT + BL.b);
  bar(c, x, y - .6, w, .6); c.fillStyle = 'rgba(255,255,255,.05)'; for (let yy = y + .5; yy < H + BL.b; yy += .9) c.fillRect(x, yy, w, .3);
}
/** The folio as a course select plate: the page number in green-yellow, a bolt beside it. */
export function thunderFolio(c, idx, W, H) {
  const right = isRight(idx), cy = H - 4.4, pw = 9, ph = 4, px = right ? W - 9 - pw : 9;
  plate(c, px, cy - ph / 2, pw, ph, String(idx + 1).padStart(2, '0'), true, 2.8);
  bolt(c, right ? px - 2.6 : px + pw + 2.6, cy, 4.4);
}
const furnish = (c, pg, W, H, M, idx) => { band(c, pg, W, M); foot(c, W, H); edge(c, W, H, idx); };

// ---------- glyphs ----------
function iconTile(kind, T, im) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  c.fillStyle = THU.plate; c.fillRect(0, 0, T, T); c.strokeStyle = THU.plateEdge; c.lineWidth = .25; c.strokeRect(.15, .15, T - .3, T - .3);
  if (im) { containC(c, im, .7, .7, T - 1.4, T - 1.4); return cv; }
  if (kind.startsWith('num:')) { c.font = `400 ${T * .55}px ${TALL}`; c.fillStyle = THU.lime; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kind.slice(4), T / 2, T / 2 + T * .03); }
  else item(c, T / 2, T / 2, T * .84, kind);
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
    if (caps[i]) { c.fillStyle = THU.ink; c.font = `600 1.95px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i], fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, x + fw / 2, top + fh + 4 + j * 2.3)); } });
  return top + fh + capH + 2;
}

// ---------- scenes ----------
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
function panel(c, x, y, w, h) { sky(c, x, y, w, h, { letters: false }); c.strokeStyle = THU.lav; c.lineWidth = .5; c.strokeRect(x + .25, y + .25, w - .5, h - .5); }
function heading(c, t, x, y) { titleText(c, t.toUpperCase(), x, y, 2.6, { align: 'center' }); }
const KINDS = ['vulcan', 'laser', 'plasma', 'nuclear', 'homing'];
/** The five power-up items, in their colours, labelled. */
export function weaponsScene(c, pg, M, base) {
  const h = +pg.weaponH || 26, y = base - h, steps = list(pg.weaponSteps).slice(0, 5); panel(c, M.x, y, M.w, h); if (pg.weaponNote) heading(c, pg.weaponNote, M.x + M.w / 2, y + 4.6);
  const n = steps.length || 5, q = (M.w - 6) / n, cy = y + h * .46;
  for (let i = 0; i < n; i++) { const cx = M.x + 3 + q * (i + .5); item(c, cx, cy, Math.min(8, q * .7), KINDS[i]);
    const parts = String(steps[i] || '').split(':'), a = parts[0].trim(), b = parts.slice(1).join(':').trim();
    c.save(); c.font = `400 2.2px ${TALL}`; c.fillStyle = ITEMS[KINDS[i]]; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(a.toUpperCase(), cx, y + h - 6.2, q - .4); c.restore();
    if (b) { c.save(); c.font = `600 1.85px ${SMF}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, b, q - .4).slice(0, 2).forEach((l, j) => c.fillText(l, cx, y + h - 3.8 + j * 2.1)); c.restore(); } }
}
/** The course select plates. */
export function coursesScene(c, pg, M, base) {
  const h = +pg.courseH || 24, y = base - h, steps = list(pg.courseSteps).slice(0, 3), lit = (+pg.courseLit || 1) - 1; panel(c, M.x, y, M.w, h); if (pg.courseNote) heading(c, pg.courseNote, M.x + M.w / 2, y + 4.6);
  const n = steps.length || 3, g = 3, pw = (M.w - 8 - g * (n - 1)) / n, ph = 6, py = y + 7;
  for (let i = 0; i < n; i++) { const px = M.x + 4 + i * (pw + g), parts = String(steps[i]).split(':'), a = parts[0].trim(), b = parts.slice(1).join(':').trim();
    plate(c, px, py, pw, ph, a.toUpperCase(), i === lit, 3);
    if (b) { c.save(); c.font = `600 1.85px ${SMF}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, b, pw).slice(0, 3).forEach((l, j) => c.fillText(l, px + pw / 2, py + ph + 3.2 + j * 2.2)); c.restore(); } }
  bar(c, M.x + 4, py - 1.6, M.w - 8, .7);
}
const SCENES = { weapons: weaponsScene, courses: coursesScene }, SCENE_H = { weapons: 26, courses: 24 };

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
  const M = MG(idx, W); paper(c, W, H); const sc = SCENE_H[pg.scene] || 0, maxY = H - FOOT - 3;
  const r = flow(c, pg.body, M.x, TOP, M.w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') });
  const lim = BASE(H) - (sc ? sc + 1.5 : 0);
  if (!r.over) prints(c, pg, M, r.y, lim);
  if (sc && BASE(H) - r.y - 1.5 >= sc * .95) SCENES[pg.scene](c, pg, M, BASE(H));
  furnish(c, pg, W, H, M, idx); return r.over;
}
/** Back page: the box back's pale sky and lettering, the title logo, the slogan underlined, the small print below. */
function pBack(c, pg, W, H) {
  const x = -BL.l, w = W + BL.l + BL.r; sky(c, x, -BL.t, w, H * .42 + BL.t, { deep: false });
  const g = c.createLinearGradient(0, H * .42, 0, H + BL.b); g.addColorStop(0, '#a99fd2'); g.addColorStop(1, THU.violetDeep); c.fillStyle = g; c.fillRect(x, H * .42, w, H * .58 + BL.b);
  const art = PIMG['back:art']; let ay = H * .5;
  if (art) { const aw = W * .74, ah = Math.min(aw * art.height / art.width, H * .4), aw2 = ah * art.width / art.height; c.save(); c.shadowColor = 'rgba(20,10,50,.5)'; c.shadowBlur = 1.5; c.drawImage(art, (W - aw2) / 2, ay - ah / 2, aw2, ah); c.restore(); ay += ah / 2 + 6; }
  if (pg.line) { c.save(); c.font = `400 3.6px ${TALL}`; const ls = wrap(c, String(pg.line).toUpperCase(), W - 26); c.restore(); ls.forEach((l, i) => titleText(c, l, W / 2, ay + i * 5, 3.6, { align: 'center', maxW: W - 20 })); bar(c, W / 2 - 20, ay + (ls.length - 1) * 5 + 1.6, 40, .8); }
  const lb = 13, lx = W - 8 - lb, ly = H - 7 - lb, py = ly - 2.5;
  c.fillStyle = THU.plate; c.fillRect(x, py, w, H - py + BL.b); bar(c, x, py - .6, w, .6);
  c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `600 2.2px ${SMF}`; c.fillText(B.serial || '', 8, H - 7);
  c.font = `400 1.85px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.4; ls.forEach((l, i) => c.fillText(l, 8, H - 7 - 3.6 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); c.strokeStyle = 'rgba(75,53,144,.3)'; c.lineWidth = .18;
  for (let y = 27; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M, idx);
}
export const THUNDERTHEME = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
