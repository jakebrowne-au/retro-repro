// Sweets and fairground pieces for the Harmful Park concepts (research/harmful-park.md, second pass): gold foil, fluted
// gold cups, chocolates, a satin ribbon with a bow and gift tag, a marquee of light bulbs, and simple one-colour ride
// icons. All drawn from generic shapes, in millimetres. Nothing here draws unless a setting asks for it.
//
//   cover.frontRibbon: "#b3121f"         a satin ribbon and bow across the front's top-right corner
//   cover.ribbonTag: "14·2·1997"          the gift tag hanging from the bow (empty for none)
//   cover.frontMarquee: true              a red frame of light bulbs round the front art (the art sits inside it)
//   cover.frontSash: "TODAY ONLY"         a sash across the front's top-right corner
//   cover.disc_style "foil" | "ticket"    gold-foil and admission-ticket disc grounds (disc.js)
import { S, SMF } from './state.js';
import { art } from './common.js';

export const SERIF = '"EB Garamond",Georgia,serif';
export const rng = seed => { let s = seed > 0 ? seed : 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

/** A heart w wide, its point at the bottom, roughly centred on (cx, cy). */
export function heartPath(c, cx, cy, w) {
  const h = w * .9, t = cy - h * .5;
  c.beginPath(); c.moveTo(cx, t + h * .24);
  c.bezierCurveTo(cx - w * .08, t - h * .02, cx - w * .5, t - h * .02, cx - w * .5, t + h * .3);
  c.bezierCurveTo(cx - w * .5, t + h * .56, cx - w * .14, t + h * .76, cx, t + h);
  c.bezierCurveTo(cx + w * .14, t + h * .76, cx + w * .5, t + h * .56, cx + w * .5, t + h * .3);
  c.bezierCurveTo(cx + w * .5, t - h * .02, cx + w * .08, t - h * .02, cx, t + h * .24); c.closePath();
}

/** A metallic gold gradient across the box (x0, y0)–(x1, y1). */
export function gold(c, x0, y0, x1, y1) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  [['#8a5d12', 0], ['#d9a93a', .18], ['#fff0b0', .32], ['#c08a22', .5], ['#f3d173', .68], ['#9a6a17', .84], ['#e8c25e', 1]].forEach(([col, s]) => g.addColorStop(s, col));
  return g;
}

/** Crumpled gold foil over a rectangle: the gold gradient, then small light and dark facets and creases. */
export function foil(c, x, y, w, h, seed = 14) {
  const r = rng(seed); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = gold(c, x, y, x + w, y + h); c.fillRect(x, y, w, h);
  const n = Math.round(w * h / 3.5);
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, s = .5 + r() * 1.7, a = r() * 6.3, lit = r() > .5;
    c.fillStyle = lit ? `rgba(255,248,210,${.05 + r() * .16})` : `rgba(70,40,0,${.04 + r() * .14})`;
    c.beginPath(); for (let j = 0; j < 3; j++) { const b = a + j * 2.1 + (r() - .5); c.lineTo(px + Math.cos(b) * s, py + Math.sin(b) * s); } c.fill();
  }
  c.lineWidth = .12; for (let i = 0; i < n / 6; i++) {
    const px = x + r() * w, py = y + r() * h, L = 2 + r() * 6, a = r() * 6.3;
    c.strokeStyle = r() > .5 ? 'rgba(255,250,220,.45)' : 'rgba(80,45,0,.35)';
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * L / 2, py + Math.sin(a) * L / 2 + (r() - .5)); c.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); c.stroke();
  }
  c.restore();
}

/** A fluted gold paper cup of radius r, seen from above. */
export function goldCup(c, cx, cy, r) {
  const n = 26; c.save();
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 1.2; c.shadowOffsetY = .35;
  c.beginPath(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, rr = r * (1 - .045 * (1 + Math.cos(a * n))); c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath();
  c.fillStyle = gold(c, cx - r, cy - r, cx + r, cy + r); c.fill(); c.restore();
  c.save(); c.strokeStyle = 'rgba(90,55,5,.45)'; c.lineWidth = .1;
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .74, cy + Math.sin(a) * r * .74); c.lineTo(cx + Math.cos(a) * r * .93, cy + Math.sin(a) * r * .93); c.stroke(); }
  const g = c.createRadialGradient(cx, cy, r * .2, cx, cy, r * .76); g.addColorStop(0, '#b98a2c'); g.addColorStop(1, '#7c5410');
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * .74, 0, 7); c.fill(); c.restore();
}

const TONES = { dark: ['#4a2616', '#24100a', '#140804'], milk: ['#8a5434', '#5a301a', '#33190c'], white: ['#fbf1dc', '#e6d2ac', '#b89c70'] };
/** A chocolate of radius r: round, square, heart or dome, in dark, milk or white chocolate, lit from the top left. */
export function chocolate(c, cx, cy, r, shape = 'round', tone = 'dark') {
  const [hi, mid, lo] = TONES[tone] || TONES.dark, path = rr => {
    c.beginPath();
    if (shape === 'square') { const s = rr * .9, q = rr * .22; c.moveTo(cx - s + q, cy - s); c.arcTo(cx + s, cy - s, cx + s, cy + s, q); c.arcTo(cx + s, cy + s, cx - s, cy + s, q); c.arcTo(cx - s, cy + s, cx - s, cy - s, q); c.arcTo(cx - s, cy - s, cx + s, cy - s, q); c.closePath(); }
    else if (shape === 'heart') heartPath(c, cx, cy + rr * .06, rr * 2.15);
    else c.arc(cx, cy, rr, 0, 7);
  };
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 1; c.shadowOffsetY = .4; path(r); c.fillStyle = lo; c.fill(); c.restore();
  const g = c.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r * (shape === 'dome' ? 1.05 : 1.3));
  g.addColorStop(0, hi); g.addColorStop(shape === 'dome' ? .55 : .7, mid); g.addColorStop(1, lo);
  c.save(); path(r * .9); c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(255,240,220,.18)'; c.lineWidth = .18; c.stroke();
  if (shape !== 'dome') { path(r * .9); c.clip(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .5; path(r * .9); c.stroke(); }
  c.restore();
}

/** One-colour ride icons, about s wide, centred on (cx, cy): ferris, haunted, whale, coaster, carnival, castle, dome. */
export function parkIcon(c, kind, cx, cy, s, ink, lw = s * .06) {
  const u = s / 20; c.save(); c.translate(cx, cy); c.scale(u, u); c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = lw / u; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const O = (x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); f ? c.fill() : c.stroke(); };
  if (kind === 'ferris') {
    O(0, -2, 7); O(0, -2, 1.2, 1);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * 7, y = -2 + Math.sin(a) * 7; L([0, -2], [x, y]); c.fillRect(x - 1, y, 2, 1.6); }
    L([-5, 9], [0, -2], [5, 9]); L([-7, 9], [7, 9]);
  } else if (kind === 'haunted') {
    L([-7, 9], [-7, -1], [0, -8], [7, -1], [7, 9], [-7, 9]); L([-9, 0.5], [0, -8.5], [9, 0.5]);
    L([4, -4], [4, -8], [6, -8], [6, -2]);
    c.beginPath(); c.arc(0, -1.5, 1.6, Math.PI, 0); c.lineTo(1.6, 1); c.lineTo(-1.6, 1); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-2, 9); c.lineTo(-2, 4.5); c.arc(0, 4.5, 2, Math.PI, 0); c.lineTo(2, 9); c.stroke();
    c.beginPath(); c.arc(-7.5, -8, 2.2, -1.2, 1.9); c.arc(-6.7, -8.7, 1.8, 1.7, -1.1, true); c.fill();
  } else if (kind === 'whale') {
    c.beginPath(); c.moveTo(-8, 2); c.bezierCurveTo(-8, -5, 4, -6, 6, 0); c.bezierCurveTo(7, 3, 9, 1, 9.5, -2); c.lineTo(9.5, 3); c.bezierCurveTo(8, 5, 6, 5, 4, 4.5); c.bezierCurveTo(0, 7, -8, 7, -8, 2); c.closePath(); c.stroke();
    O(-4.5, -.5, .8, 1); L([-7.5, 3], [-2, 3.2]);
    L([-2, -5], [-2, -8]); c.beginPath(); c.arc(-3.5, -8.5, 1.5, -.3, Math.PI * .9, true); c.stroke(); c.beginPath(); c.arc(-.5, -8.5, 1.5, Math.PI + .3, Math.PI * .1); c.stroke();
  } else if (kind === 'coaster') {
    c.beginPath(); c.moveTo(-9, 8); c.bezierCurveTo(-7, -9, -3, -9, -1, 2); c.bezierCurveTo(0, 6, 1, 6, 2, 3); c.arc(5, 1, 3.5, Math.PI * .85, Math.PI * 2.85); c.bezierCurveTo(7, 5, 8, 7, 9.5, 8); c.stroke();
    for (const x of [-7, -5, -3]) L([x, 8], [x, x === -5 ? -4.8 : x === -7 ? 1 : -2.5]); L([-9.5, 8], [9.5, 8]);
    c.save(); c.translate(-4.4, -6.6); c.rotate(-.5); c.fillRect(-1.4, -1.4, 2.8, 1.5); c.restore();
  } else if (kind === 'carnival') {
    L([-8, 8], [-8, -1], [0, -7], [8, -1], [8, 8]); L([-8, -1], [8, -1]); L([0, -7], [0, -10]); c.beginPath(); c.moveTo(0, -10); c.lineTo(3.2, -9); c.lineTo(0, -8); c.closePath(); c.fill();
    for (const x of [-5.3, -2.6, 2.6, 5.3]) L([x * .1, -7 + Math.abs(x) * .1], [x, -1]);
    c.beginPath(); c.moveTo(-2.5, 8); c.lineTo(0, 2); c.lineTo(2.5, 8); c.stroke(); L([-10, 8], [10, 8]);
    for (const [x, y] of [[-10, -6], [10, -8], [7, -11]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? .5 : 1.3; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  } else if (kind === 'castle') {
    const tower = (x, w, top) => { L([x - w, 9], [x - w, top], [x - w, top - 1.5], [x - w / 3, top - 1.5], [x - w / 3, top], [x + w / 3, top], [x + w / 3, top - 1.5], [x + w, top - 1.5], [x + w, top], [x + w, 9]); };
    tower(-6.5, 2.4, -3); tower(6.5, 2.4, -3); tower(0, 3.2, -6.5); L([-4.1, 1], [-3.2, 1]); L([3.2, 1], [4.1, 1]); L([-9.5, 9], [9.5, 9]);
    c.beginPath(); c.moveTo(-1.6, 9); c.lineTo(-1.6, 5.5); c.arc(0, 5.5, 1.6, Math.PI, 0); c.lineTo(1.6, 9); c.stroke();
    L([0, -8], [0, -11.5]); c.beginPath(); c.moveTo(0, -11.5); c.lineTo(3, -10.6); c.lineTo(0, -9.7); c.closePath(); c.fill();
  } else if (kind === 'tank') {
    c.beginPath(); c.moveTo(-8, 3); c.lineTo(8, 3); c.arc(8, 5.5, 2.5, -Math.PI / 2, Math.PI / 2); c.lineTo(-8, 8); c.arc(-8, 5.5, 2.5, Math.PI / 2, Math.PI * 1.5); c.closePath(); c.stroke();
    for (const x of [-7, -3.5, 0, 3.5, 7]) O(x, 5.5, 1.2);
    L([-6, 3], [-5, -1], [5, -1], [6, 3]); c.beginPath(); c.arc(0, -1, 3.5, Math.PI, 0); c.stroke(); L([2.8, -3], [10, -5.5]);
  } else if (kind === 'dome') {
    c.beginPath(); c.arc(0, 6, 8.5, Math.PI, 0); c.closePath(); c.stroke(); L([-10, 6], [10, 6]); L([-1.2, -2.5], [-1.2, 6]); L([1.2, -2.5], [1.2, 6]);
    for (const [x, y, r] of [[-6, -7, 1.6], [6.5, -5, 1.2], [3, -10, 1], [-2, -11, .8]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .4 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  }
  c.restore();
}

/** A band across the top-right corner of a W-wide area: d is where it meets the top and right edges, bw its width.
 *  Calls fn in a frame where the band runs along x from -len/2 to len/2 and across y from -bw/2 to bw/2. */
function cornerBand(c, W, d, fn) {
  c.save(); c.translate(W - d / 2, d / 2); c.rotate(Math.PI / 4); fn(d * Math.SQRT2 + 30); c.restore();
}

/** Satin ribbon and bow across the front's top-right corner, and the gift tag (cover.frontRibbon, cover.ribbonTag). */
export function frontRibbon(c, k, W, band) {
  const col = /^#[0-9a-f]{6}$/i.test(S.frontRibbon) ? S.frontRibbon : '#b3121f', d = 30, bw = 6.4;
  const satin = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, shade(col, -.45)); g.addColorStop(.3, col); g.addColorStop(.5, shade(col, .35)); g.addColorStop(.7, col); g.addColorStop(1, shade(col, -.5)); return g; };
  c.save(); c.beginPath(); c.rect(-5, -5, W + 10, band + 5); c.clip();
  cornerBand(c, W, d, len => {
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.6; c.shadowOffsetY = .5;
    c.fillStyle = satin(0, -bw / 2, 0, bw / 2); c.fillRect(-len / 2, -bw / 2, len, bw); c.restore();
    c.strokeStyle = 'rgba(255,225,140,.85)'; c.lineWidth = .18; c.setLineDash([.6, .45]);
    for (const y of [-bw / 2 + .55, bw / 2 - .55]) { c.beginPath(); c.moveTo(-len / 2, y); c.lineTo(len / 2, y); c.stroke(); } c.setLineDash([]);
    // tails, then the two loops, then the knot
    for (const sgn of [-1, 1]) {
      c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 1.2; c.shadowOffsetY = .4;
      c.beginPath(); c.moveTo(sgn * 1, 1); c.lineTo(sgn * 4.5, 12); c.lineTo(sgn * 3.2, 10.9); c.lineTo(sgn * 2.2, 12.6); c.lineTo(sgn * -1.4, 2); c.closePath();
      c.fillStyle = satin(sgn * -1, 0, sgn * 4, 0); c.fill(); c.restore();
    }
    for (const sgn of [-1, 1]) {
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.3; c.shadowOffsetY = .4;
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(sgn * 4, -7.5, sgn * 10.5, -6.5, sgn * 9.6, -1.2); c.bezierCurveTo(sgn * 9, 2.8, sgn * 4, 2, 0, 0); c.closePath();
      c.fillStyle = satin(0, -6, 0, 2); c.fill(); c.restore();
      c.save(); c.beginPath(); c.moveTo(sgn * 1.2, -.6); c.bezierCurveTo(sgn * 4, -4.6, sgn * 7.6, -4.4, sgn * 7.6, -1.6); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .35; c.stroke();
      c.beginPath(); c.moveTo(sgn * 2, -3); c.bezierCurveTo(sgn * 4, -5.6, sgn * 7.5, -5.8, sgn * 8.8, -3.4); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .3; c.stroke(); c.restore();
    }
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = .8; const kg = satin(-1.7, -2, 1.7, 2); c.fillStyle = kg;
    c.beginPath(); c.ellipse(0, -.3, 1.9, 2.4, 0, 0, 7); c.fill(); c.restore();
    // the gift tag on a gold thread, hanging from the knot towards the art's centre
    const t = String(S.ribbonTag || '').trim(); if (!t) return;
    c.save(); c.rotate(-Math.PI / 4 + .22); const ty = 15, tw = 13.6, th = 6.6;
    c.strokeStyle = '#d9b04a'; c.lineWidth = .22; c.beginPath(); c.moveTo(0, .5); c.quadraticCurveTo(-1.5, ty * .55, -.2, ty - .4); c.stroke();
    c.translate(0, ty); c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.2; c.shadowOffsetY = .4;
    c.beginPath(); c.moveTo(-tw / 2 + 1.8, 0); c.lineTo(tw / 2 - 1.8, 0); c.lineTo(tw / 2, 1.8); c.lineTo(tw / 2, th); c.lineTo(-tw / 2, th); c.lineTo(-tw / 2, 1.8); c.closePath();
    c.fillStyle = '#fbf3e4'; c.fill(); c.restore(); c.strokeStyle = '#c9962b'; c.lineWidth = .25; c.stroke();
    c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.arc(0, 1.25, .5, 0, 7); c.fill();
    c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `italic 600 3.1px ${SERIF}`; c.fillText(t, 0, th - 1.25, tw - 1.2);
    c.restore();
  });
  c.restore();
}

/** Light bulbs every `step` along a rectangle's edge, starting at the corners. */
function bulbs(c, x, y, w, h, step, r) {
  const pts = [], nx = Math.max(1, Math.round(w / step)), ny = Math.max(1, Math.round(h / step));
  for (let i = 0; i < nx; i++) { pts.push([x + w * i / nx, y], [x + w - w * i / nx, y + h]); }
  for (let i = 0; i < ny; i++) { pts.push([x + w, y + h * i / ny], [x, y + h - h * i / ny]); }
  pts.forEach(([px, py], i) => { const on = i % 3 !== 2;
    const g = c.createRadialGradient(px, py, 0, px, py, r * 2.6); g.addColorStop(0, on ? 'rgba(255,244,190,.75)' : 'rgba(255,200,120,.12)'); g.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = g; c.beginPath(); c.arc(px, py, r * 2.6, 0, 7); c.fill();
    c.fillStyle = '#6b4a10'; c.beginPath(); c.arc(px, py, r * 1.12, 0, 7); c.fill();
    const b = c.createRadialGradient(px - r * .3, py - r * .3, 0, px, py, r); b.addColorStop(0, on ? '#fffef4' : '#f3d9a0'); b.addColorStop(.55, on ? '#ffe58a' : '#d39a3c'); b.addColorStop(1, on ? '#f2a51e' : '#8a5416');
    c.fillStyle = b; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill();
  });
}

/** The front's art inside a ticket-booth marquee: a red frame with a gold rim and a ring of bulbs (cover.frontMarquee).
 *  Draws the art itself, in place of the full-bleed art. */
export function frontMarquee(c, k, b, W, band) {
  const m = 6.4, g = c.createLinearGradient(0, 0, W, band); g.addColorStop(0, '#c41a24'); g.addColorStop(.5, '#a3121b'); g.addColorStop(1, '#7d0c14');
  c.fillStyle = g; c.fillRect(-b, -b, W + 2 * b, band + b);
  c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1.6; for (let x = -band; x < W; x += 4.2) { c.beginPath(); c.moveTo(x, band); c.lineTo(x + band, 0); c.stroke(); }
  art(c, m, m, W - 2 * m, band - 2 * m);
  c.save(); c.strokeStyle = gold(c, 0, 0, W, band); c.lineWidth = 1; c.strokeRect(m - .5, m - .5, W - 2 * m + 1, band - 2 * m + 1);
  c.lineWidth = .25; c.strokeRect(.9, .9, W - 1.8, band - 1.8); c.restore();
  bulbs(c, m / 2 + .2, m / 2 + .2, W - m - .4, band - m - .4, 5.4, 1.05);
  for (const [x, y] of [[m / 2 + .2, m / 2 + .2], [W - m / 2 - .2, m / 2 + .2], [m / 2 + .2, band - m / 2 - .2], [W - m / 2 - .2, band - m / 2 - .2]]) {
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = .8; c.fillStyle = gold(c, x - 2.4, y - 2.4, x + 2.4, y + 2.4); c.beginPath();
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? 1.7 : 2.5; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore();
    c.fillStyle = '#a3121b'; c.beginPath(); c.arc(x, y, .9, 0, 7); c.fill(); c.fillStyle = gold(c, x - 1, y - 1, x + 1, y + 1); c.beginPath(); c.arc(x, y, .5, 0, 7); c.fill();
  }
}

/** A sash across the front's top-right corner carrying a few words (cover.frontSash). */
export function frontSash(c, k, W, band) {
  const t = String(S.frontSash || '').trim(); if (!t) return;
  c.save(); c.beginPath(); c.rect(0, 0, W, band); c.clip();
  cornerBand(c, W, 31, len => {
    const bw = 6.2; c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 1.6; c.shadowOffsetY = .5;
    const g = c.createLinearGradient(0, -bw / 2, 0, bw / 2); g.addColorStop(0, '#f7c531'); g.addColorStop(.5, '#ffe27a'); g.addColorStop(1, '#e0a419');
    c.fillStyle = g; c.fillRect(-len / 2, -bw / 2, len, bw); c.restore();
    c.strokeStyle = '#a3121b'; c.lineWidth = .3; for (const y of [-bw / 2 + .6, bw / 2 - .6]) { c.beginPath(); c.moveTo(-len / 2, y); c.lineTo(len / 2, y); c.stroke(); }
    c.fillStyle = '#a3121b'; c.font = `800 3.3px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.toUpperCase(), 0, .2, 30);
  });
  c.restore();
}

/** Lighten (t > 0) or darken (t < 0) a #rrggbb colour. */
export function shade(hex, t) {
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t)));
  return '#' + ch.map(v => v.toString(16).padStart(2, '0')).join('');
}

/** Disc grounds. foil: crumpled gold foil, the chocolate's wrapper. ticket: an admission ticket in cream card with a
 *  red rim, perforations, ADMIT ONE across the top and the serial as the ticket number. */
export function discGround(c, st) {
  if (st === 'foil') { foil(c, -1, -1, 120, 120, 214); const g = c.createRadialGradient(59, 59, 20, 59, 59, 62); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(90,50,0,.35)'); c.fillStyle = g; c.fillRect(-1, -1, 120, 120); return true; }
  if (st !== 'ticket') return false;
  const r = rng(98); c.fillStyle = '#f3e6c6'; c.fillRect(-1, -1, 120, 120);
  for (let i = 0; i < 2600; i++) { c.fillStyle = r() > .5 ? 'rgba(120,90,40,.07)' : 'rgba(255,255,255,.12)'; c.fillRect(-1 + r() * 120, -1 + r() * 120, .3, .3); }
  c.fillStyle = '#b81d25'; c.beginPath(); c.arc(59, 59, 61, 0, Math.PI * 2); c.moveTo(59 + 57.3, 59); c.arc(59, 59, 57.3, Math.PI * 2, 0, true); c.fill('evenodd');
  c.strokeStyle = '#b81d25'; c.lineWidth = .3; c.beginPath(); c.arc(59, 59, 53.9, 0, 7); c.stroke(); c.lineWidth = .15; c.beginPath(); c.arc(59, 59, 49.4, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.fillStyle = '#f3e6c6'; for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2; c.beginPath(); c.arc(59 + Math.cos(a) * 59.2, 59 + Math.sin(a) * 59.2, .4, 0, 7); c.fill(); }
  // ADMIT ONE round the top inside the red rim, letters upright towards the hub
  const say = (txt, a0, rad, f) => { c.save(); c.font = `800 ${f}px ${SMF()}`; c.fillStyle = '#b81d25'; c.textAlign = 'center'; c.textBaseline = 'middle'; let a = a0 - c.measureText(txt).width / rad / 2;
    for (const ch of txt) { const w = c.measureText(ch).width; a += w / 2 / rad; c.save(); c.translate(59 + Math.cos(a) * rad, 59 + Math.sin(a) * rad); c.rotate(a + Math.PI / 2); c.fillText(ch, 0, 0); c.restore(); a += w / 2 / rad; } c.restore(); };
  for (const a of [-Math.PI / 2, -Math.PI / 2 - .95, -Math.PI / 2 + .95]) say(a === -Math.PI / 2 ? 'ADMIT  ONE' : '★', a, 51.8, a === -Math.PI / 2 ? 3.6 : 3);
  const no = 'Nº ' + String(S.serial || '').replace(/\D/g, '').padStart(6, '0');
  c.save(); c.fillStyle = '#b81d25'; c.font = `700 3.2px "Courier New",monospace`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(no, 59, 91.6);
  c.font = `800 1.9px ${SMF()}`; c.fillText(S.ticketLine || 'ONE DAY PASS · ALL SIX ATTRACTIONS', 59, 87.6); c.restore();
  return true;
}
