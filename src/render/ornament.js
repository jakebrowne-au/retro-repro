// Storybook ornaments shared by the cover's parchment back and the manual's storybook theme. All original artwork
// from generic shapes (rules, diamonds, ribbons, stars, simple fantasy props): no logos, no game characters.
export const PARCH = '#f2e4c4', PARCH_D = '#e2cc9c', GOLD = '#b8892e', GOLD_L = '#e0be6a', INKB = '#2a1d14', CRIMSON = '#9b2c2c', FOREST = '#3d6b45', ROYAL = '#1f3c88';
const P = Math.PI;
export const roman = n => { if (!(n > 0 && n < 40)) return String(n); let o = 'X'.repeat(Math.floor(n / 10)); return o + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n % 10]; };

/** Aged paper: a flat parchment with a soft darker rim and a few faint blotches (seeded, so renders repeat). */
export function parchment(c, x, y, w, h, seed = 7) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = PARCH; c.fillRect(x, y, w, h);
  const g = c.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * .3, x + w / 2, y + h / 2, Math.hypot(w, h) * .62);
  g.addColorStop(0, 'rgba(226,204,156,0)'); g.addColorStop(1, 'rgba(176,138,74,.42)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  let s = seed; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 7; i++) { const bx = x + rnd() * w, by = y + rnd() * h, r = 4 + rnd() * 14, gg = c.createRadialGradient(bx, by, 0, bx, by, r);
    gg.addColorStop(0, 'rgba(190,150,90,.10)'); gg.addColorStop(1, 'rgba(190,150,90,0)'); c.fillStyle = gg; c.fillRect(bx - r, by - r, 2 * r, 2 * r); }
  c.restore();
}
export function diamond(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fill(); }
export function star(c, x, y, r, ri = r * .45, n = 5, rot = -P / 2) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? ri : r, t = rot + i * P / n; c.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)); } c.closePath(); c.fill(); }
export function sparkle(c, x, y, r, col) { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); c.restore(); }

/** Double-rule frame (gold over a hairline of ink) with a flourish in each corner. */
export function frame(c, x, y, w, h, { gold = GOLD, ink = INKB, corner = 3.4 } = {}) {
  c.save(); c.lineJoin = 'miter';
  c.strokeStyle = gold; c.lineWidth = .55; c.strokeRect(x, y, w, h);
  c.strokeStyle = ink; c.lineWidth = .18; c.strokeRect(x + .9, y + .9, w - 1.8, h - 1.8);
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    c.fillStyle = PARCH; c.fillRect(cx + sx * -.6 - (sx < 0 ? corner + .6 : 0) + (sx > 0 ? 0 : 0), cy + sy * -.6 - (sy < 0 ? corner + .6 : 0), corner + 1.2, corner + 1.2);
    c.strokeStyle = gold; c.lineWidth = .4; c.beginPath(); c.arc(cx, cy, corner, sx > 0 ? (sy > 0 ? 0 : -P / 2) : (sy > 0 ? P / 2 : P), sx > 0 ? (sy > 0 ? P / 2 : 0) : (sy > 0 ? P : P * 1.5)); c.stroke();
    c.fillStyle = gold; diamond(c, cx + sx * corner * .42, cy + sy * corner * .42, 1.05);
    c.fillStyle = ink; diamond(c, cx + sx * corner * .42, cy + sy * corner * .42, .38);
  }
  c.restore();
}
/** A horizontal rule with a centred diamond and fading ends. */
export function rule(c, x0, x1, y, col = GOLD) { const m = (x0 + x1) / 2; c.save(); c.strokeStyle = col; c.lineWidth = .3;
  c.beginPath(); c.moveTo(x0, y); c.lineTo(m - 2.4, y); c.moveTo(m + 2.4, y); c.lineTo(x1, y); c.stroke(); c.fillStyle = col; diamond(c, m, y, 1.2); dotC(c, m - 3.6, y, .35); dotC(c, m + 3.6, y, .35); c.restore(); }
function dotC(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
/** A ribbon banner with forked tails, holding text. Returns its height. */
export function ribbon(c, cx, y, text, { font, size = 4, col = ROYAL, ink = PARCH, maxW = 90, pad = 4 } = {}) {
  let f = size; c.font = `${font(f)}`; while (c.measureText(text).width + pad * 2 > maxW && f > 2) { f -= .1; c.font = font(f); }
  const tw = c.measureText(text).width + pad * 2, h = f * 1.75, x = cx - tw / 2, tail = h * .9, dark = shade(col, .65);
  c.save();
  for (const s of [-1, 1]) { const ex = s < 0 ? x : x + tw; c.fillStyle = dark; c.beginPath(); c.moveTo(ex, y + h * .25); c.lineTo(ex + s * tail, y + h * .25); c.lineTo(ex + s * tail * .65, y + h * .75); c.lineTo(ex + s * tail, y + h * 1.25); c.lineTo(ex, y + h * 1.25); c.closePath(); c.fill();
    c.fillStyle = shade(col, .45); c.beginPath(); c.moveTo(ex, y + h); c.lineTo(ex, y + h * 1.25); c.lineTo(ex - s * h * .25, y + h); c.closePath(); c.fill(); }
  c.fillStyle = col; c.fillRect(x, y, tw, h); c.strokeStyle = GOLD_L; c.lineWidth = .25; c.beginPath(); c.moveTo(x, y + .6); c.lineTo(x + tw, y + .6); c.moveTo(x, y + h - .6); c.lineTo(x + tw, y + h - .6); c.stroke();
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(f); c.fillText(text, cx, y + h / 2 + f * .06);
  c.restore(); return h * 1.25;
}
export function shade(hex, k) { const n = parseInt(hex.slice(1), 16), m = v => Math.round(v * k).toString(16).padStart(2, '0'); return '#' + m(n >> 16) + m(n >> 8 & 255) + m(n & 255); }

/** Round gilt medallion with a roman numeral (chapters). */
export function medallion(c, x, y, r, n, { col = ROYAL, font }) {
  c.save(); c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = GOLD_L; for (let i = 0; i < 16; i++) { const t = i * P / 8; dotC(c, x + (r - .55) * Math.cos(t), y + (r - .55) * Math.sin(t), .22); }
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r - 1.15, 0, 7); c.fill(); c.strokeStyle = GOLD_L; c.lineWidth = .2; c.beginPath(); c.arc(x, y, r - 1.5, 0, 7); c.stroke();
  const t = roman(n); let f = r * .95; c.font = font(f); while (c.measureText(t).width > r * 1.3 && f > 1) { f -= .1; c.font = font(f); }
  c.fillStyle = PARCH; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + f * .06); c.restore();
}

// ---------- props in a 24-unit box: flat colour with an ink outline ----------
export function prop(c, kind, x, y, s, ink = INKB) {
  const u = s / 24; c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = 1;
  const fs = f => { c.fillStyle = f; c.fill(); c.stroke(); }, poly = pts => { c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); };
  if (kind === 'sword') { c.rotate(P / 4); c.translate(5, -12); poly([[6, 1], [8, 3.5], [8, 19], [6, 21], [4, 19], [4, 3.5]]); fs('#d9dde2'); c.beginPath(); c.moveTo(6, 4); c.lineTo(6, 18); c.lineWidth = .5; c.stroke(); c.lineWidth = 1;
    c.beginPath(); c.rect(0, 20.5, 12, 2.2); fs(GOLD); c.beginPath(); c.rect(4.9, 22.7, 2.2, 5); fs('#6b3f22'); c.beginPath(); c.arc(6, 28.6, 1.5, 0, 7); fs(GOLD); }
  else if (kind === 'shield') { c.beginPath(); c.moveTo(12, 2); c.lineTo(21, 5); c.quadraticCurveTo(21, 16, 12, 22.5); c.quadraticCurveTo(3, 16, 3, 5); c.closePath(); fs(ROYAL); c.beginPath(); c.moveTo(12, 4.5); c.lineTo(18.6, 6.7); c.quadraticCurveTo(18.6, 15, 12, 20); c.quadraticCurveTo(5.4, 15, 5.4, 6.7); c.closePath(); c.strokeStyle = GOLD_L; c.lineWidth = .8; c.stroke(); c.strokeStyle = ink; c.lineWidth = 1; c.fillStyle = GOLD_L; star(c, 12, 11.5, 3.6, 1.6); }
  else if (kind === 'crown') { poly([[3, 18], [3, 8], [7.5, 12.5], [12, 5], [16.5, 12.5], [21, 8], [21, 18]]); fs(GOLD_L); c.beginPath(); c.rect(3, 18, 18, 3); fs(GOLD); c.fillStyle = CRIMSON; dotC(c, 12, 14.5, 1.5); c.fillStyle = ROYAL; dotC(c, 7, 19.5, .9); dotC(c, 17, 19.5, .9); c.fillStyle = ink; dotC(c, 12, 5, .9); dotC(c, 3, 8, .8); dotC(c, 21, 8, .8); }
  else if (kind === 'potion') { c.beginPath(); c.moveTo(10, 3); c.lineTo(14, 3); c.lineTo(14, 8.5); c.quadraticCurveTo(20, 11, 20, 16); c.quadraticCurveTo(20, 22, 12, 22); c.quadraticCurveTo(4, 22, 4, 16); c.quadraticCurveTo(4, 11, 10, 8.5); c.closePath(); fs('#eef3f5');
    c.save(); c.clip(); c.fillStyle = FOREST; c.fillRect(0, 13.5, 24, 10); c.restore(); c.stroke(); c.beginPath(); c.rect(9.3, 1, 5.4, 2.6); fs('#8a5a32'); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(8.2, 15.5, .9, 2.4, .3, 0, 7); c.fill(); }
  else if (kind === 'chest') { c.beginPath(); c.moveTo(3, 11); c.quadraticCurveTo(3, 5, 12, 5); c.quadraticCurveTo(21, 5, 21, 11); c.closePath(); fs('#9a5b2c'); c.beginPath(); c.rect(3, 11, 18, 9.5); fs('#b06a33'); c.fillStyle = GOLD; c.fillRect(3, 10.4, 18, 1.4); c.strokeRect(3, 10.4, 18, 1.4); c.beginPath(); c.rect(10.3, 10, 3.4, 4.6); fs(GOLD_L); c.fillStyle = ink; dotC(c, 12, 12.6, .6);
    c.fillStyle = GOLD; c.fillRect(6.2, 5.6, 1.2, 14.9); c.fillRect(16.6, 5.6, 1.2, 14.9); }
  else if (kind === 'castle') { c.beginPath(); c.rect(4, 10, 16, 12); fs('#c9c0b0'); for (const [tx, tw2] of [[2, 5], [17, 5]]) { c.beginPath(); c.rect(tx, 6, tw2, 16); fs('#bdb3a2'); poly([[tx - .6, 6], [tx + tw2 / 2, 1.5], [tx + tw2 + .6, 6]]); fs(ROYAL); }
    c.beginPath(); c.moveTo(9.5, 22); c.lineTo(9.5, 17); c.arc(12, 17, 2.5, P, 0); c.lineTo(14.5, 22); fs(INKB); for (let i = 0; i < 4; i++) { c.beginPath(); c.rect(7 + i * 2.6, 8.4, 1.4, 1.6); fs('#bdb3a2'); } c.strokeStyle = ink; c.beginPath(); c.moveTo(12, 10); c.lineTo(12, 4); c.stroke(); c.fillStyle = CRIMSON; poly([[12, 4], [16, 5], [12, 6.2]]); c.fill(); }
  else if (kind === 'wagon') { c.beginPath(); c.moveTo(4, 15); c.lineTo(4, 9); c.quadraticCurveTo(4, 3.5, 12, 3.5); c.quadraticCurveTo(20, 3.5, 20, 9); c.lineTo(20, 15); c.closePath(); fs('#efe3c6'); c.lineWidth = .6; for (const ax of [8.7, 15.3]) { c.beginPath(); c.moveTo(ax, 3.8); c.lineTo(ax, 15); c.stroke(); } c.lineWidth = 1;
    c.beginPath(); c.rect(2.5, 15, 19, 3); fs('#9a5b2c'); for (const wx of [6.5, 17.5]) { c.beginPath(); c.arc(wx, 19.5, 3.2, 0, 7); fs('#6b3f22'); c.fillStyle = GOLD; dotC(c, wx, 19.5, .9); } }
  else if (kind === 'scroll') { c.beginPath(); c.rect(5, 5, 14, 14); fs(PARCH); c.beginPath(); c.ellipse(5, 12, 2, 7.5, 0, 0, 7); fs(PARCH_D); c.beginPath(); c.ellipse(19, 12, 2, 7.5, 0, 0, 7); fs(PARCH_D); c.lineWidth = .6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(8, 8.5 + i * 2.4); c.lineTo(16 - (i % 2) * 2, 8.5 + i * 2.4); c.stroke(); } }
  else if (kind === 'medal') { c.fillStyle = CRIMSON; poly([[8, 1], [12, 9], [16, 1]]); c.fill(); c.stroke(); c.beginPath(); c.arc(12, 15, 7, 0, 7); fs(GOLD_L); c.fillStyle = GOLD; star(c, 12, 15.2, 4.4, 2); c.beginPath(); c.arc(12, 15, 5.6, 0, 7); c.lineWidth = .5; c.stroke(); }
  else if (kind === 'cards') { c.save(); c.translate(12, 13); c.rotate(-.25); c.beginPath(); c.rect(-8, -8, 10, 14); fs('#fff'); c.fillStyle = CRIMSON; diamond(c, -3, -1, 2.4); c.restore(); c.save(); c.translate(12, 13); c.rotate(.2); c.beginPath(); c.rect(-1, -9, 10, 14); fs('#fff'); c.fillStyle = INKB; star(c, 4, -2, 3, 1.3); c.restore(); }
  else if (kind === 'quill') { c.beginPath(); c.moveTo(19.5, 2.5); c.quadraticCurveTo(21, 12, 7, 18); c.quadraticCurveTo(10, 8, 19.5, 2.5); fs('#fbf7ee'); c.lineWidth = .6; c.beginPath(); c.moveTo(19, 3.5); c.lineTo(5, 21); c.stroke(); c.lineWidth = 1; c.beginPath(); c.ellipse(5, 22, 4, 1.2, 0, 0, 7); fs(INKB); }
  else if (kind === 'map') { poly([[2, 5], [8, 3], [16, 5], [22, 3], [22, 19], [16, 21], [8, 19], [2, 21]]); fs(PARCH); c.lineWidth = .5; c.beginPath(); c.moveTo(8, 3); c.lineTo(8, 19); c.moveTo(16, 5); c.lineTo(16, 21); c.stroke(); c.setLineDash([1, 1]); c.strokeStyle = CRIMSON; c.beginPath(); c.moveTo(4.5, 17); c.quadraticCurveTo(10, 8, 18, 9); c.stroke(); c.setLineDash([]); c.fillStyle = CRIMSON; c.font = '6px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×', 18.5, 9); }
  else if (kind === 'moon') { c.beginPath(); c.arc(12, 12, 9, 0, 7); c.arc(15.5, 9.5, 7.6, 0, 7, true); fs(GOLD_L); }
  c.restore();
}
