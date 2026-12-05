// Pencil marks: a door-frame height chart (a ruled line with ticks and hand-written marks) and the same chart bent
// into a ring for a disc. Drawn from lines and the Caveat hand (fonts/themes.css); used by The Adventure of Little
// Ralph (cover.heightChart), where Ralph is really 18 but looks 8. Opt-in: nothing draws unless the setting is there.
//
//   cover.heightChart: "7.8:RALPH – 18|40:RALPH – NOW:l:28"   the front's marks (see marks() for the format)
//   cover.hcX: 24, cover.hcTop, cover.hcBottom                   the upright's x and its ends (mm), front
//   cover.hcBack: "18|8"                                   the faint chart behind the back's feature lines
//   cover.discTicks: "8|18", cover.discTicksR: 54.4        the ring of ticks round the disc's rim (values on 0–20)
import { S, num } from './state.js';

export const HAND = "'Caveat', 'Comic Sans MS', cursive";
const rng = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

/** Parse "7.8:RALPH – 18|40:RALPH – NOW:l:28" into [{ y, t, side, reach }]: the mark's height (mm), its words, the
 *  side of the line they sit on (r, the default, or l) and how far (mm) the ruled line reaches right of the upright. */
export function marks(str) {
  return String(str || '').split('|').map(s => { const m = s.match(/^\s*([\d.]+)\s*:\s*([^:]*)(?::\s*([lr]))?(?::\s*([\d.]+))?\s*$/);
    return m && { y: +m[1], t: m[2].trim(), side: m[3] || 'r', reach: m[4] ? +m[4] : 0 }; }).filter(Boolean);
}

/** A hand-drawn stroke: two slightly different passes, the way a soft pencil lays down a line. */
export function stroke(c, pts, w, rnd) {
  for (let pass = 0; pass < 2; pass++) {
    c.lineWidth = w * (pass ? .55 : 1); c.globalAlpha *= pass ? .8 : 1; c.beginPath();
    pts.forEach(([x, y], i) => { const j = pass ? (rnd() - .5) * w * .5 : 0; i ? c.lineTo(x + j, y + j) : c.moveTo(x + j, y + j); });
    c.stroke(); if (pass) c.globalAlpha /= .8;
  }
}

/** Vertical chart at x from y0 to y1, ticks every 2 mm (longer every 10), the marks as ruled lines with words. */
export function heightChart(c, k, x, y0, y1, ms, { ink = 'rgba(247,241,228,.9)', halo = 'rgba(0,0,0,.6)', fs = 3.6, seed = 18, lines = true, words = true } = {}) {
  const rnd = rng(seed); c.save(); c.strokeStyle = ink; c.fillStyle = ink; c.lineCap = 'round'; c.lineJoin = 'round';
  if (halo) { c.shadowColor = halo; c.shadowBlur = .9 * k; }
  // lines and words can be drawn in two passes (lines behind a figure, words over it); the random draws stay in step
  const st = (p, w) => { if (lines) stroke(c, p, w, rnd); else { rnd(); p.forEach(() => rnd()); } };
  const line = []; for (let y = y0; y <= y1 + .01; y += 2.5) line.push([x + (rnd() - .5) * .12, Math.min(y, y1)]); st(line, .2);
  for (let y = y1, i = 0; y >= y0 - .01; y -= 2, i++) { const L = i % 5 ? .9 : 1.8; st([[x, y], [x + L, y + (rnd() - .5) * .08]], .16); }
  for (const m of ms) {
    c.font = `500 ${fs}px ${HAND}`; const tw = c.measureText(m.t).width, tilt = -.012 - rnd() * .01, L = m.side === 'l';
    const xa = L ? x - tw - 2.6 : x - 1.2, xb = Math.max(L ? x + 1.2 : x + tw + 3.2, x + m.reach), yat = xx => m.y + tilt * (xx - x);
    st([[xa, yat(xa)], [(xa + xb) / 2, yat((xa + xb) / 2) + (rnd() - .5) * .1], [xb, yat(xb)]], .26);
    if (!words) continue;
    const tx = L ? x - 1.4 : x + 1.4; c.save(); c.translate(tx, yat(tx) - .7); c.rotate(tilt); c.textAlign = L ? 'right' : 'left'; c.textBaseline = 'alphabetic'; c.fillText(m.t, 0, 0); c.restore();
  }
  c.restore();
}

/** The chart bent round a circle: a scale from 0 to max along the arc from `from` to `to` (radians), ticks every half
 *  unit pointing in from radius r (longer every 5), and long labelled ticks at the values in labels ([{ v, t }]);
 *  out puts the labels outside the ring, towards the rim. */
export function tickRing(c, cx, cy, r, labels, { ink = 'rgba(247,241,228,.92)', halo = 'rgba(0,0,0,.7)', fs = 5.4, out = false, max = 20, from = -Math.PI * .94, to = -Math.PI * .06, seed = 8 } = {}) {
  const rnd = rng(seed), A = v => from + (to - from) * v / max; c.save(); c.strokeStyle = ink; c.fillStyle = ink; c.lineCap = 'round';
  if (halo) { c.shadowColor = halo; c.shadowBlur = .8; }
  const arc = []; for (let i = 0; i <= 80; i++) { const a = from + (to - from) * i / 80; arc.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } stroke(c, arc, .24, rnd);
  for (let v = 0; v <= max + 1e-6; v += .5) {
    const a = A(v), lab = labels.find(l => Math.abs(l.v - v) < .01), L = lab ? (out ? 3.2 : 4.4) : v % 5 === 0 ? 1.9 : v % 1 === 0 ? 1.2 : .7, ca = Math.cos(a), sa = Math.sin(a);
    stroke(c, [[cx + ca * r, cy + sa * r], [cx + ca * (r - L), cy + sa * (r - L) + (rnd() - .5) * .08]], lab ? .34 : .18, rnd);
    if (lab) { const rr = out ? r + fs * .45 + .5 : r - L - 2.9; c.save(); c.translate(cx + ca * rr, cy + sa * rr); c.rotate(a + Math.PI / 2 - .04); c.font = `500 ${fs}px ${HAND}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab.t, 0, 0); c.restore(); }
  }
  c.restore();
}

/** The disc's ring, from cover.discTicks ("8|18": values on a 0–20 scale, each labelled with itself). */
export function discRing(c, cx, cy, r) {
  const labels = String(S.discTicks || '').split('|').map(s => s.trim()).filter(Boolean).map(t => ({ v: +t, t })); if (!labels.length) return;
  tickRing(c, cx, cy, num(S.discTicksR, r), labels, { max: num(S.discTicksMax, 20), out: true, fs: 3.4, from: -Math.PI * .82, to: -Math.PI * .3 });
}

/** The front's chart, from cover.heightChart; the art window's height is passed in so the foot stays above the band. */
export function frontChart(c, k, band) {
  const ms = marks(S.heightChart); if (!ms.length) return;
  const ys = ms.map(m => m.y); heightChart(c, k, num(S.hcX, 4.6), num(S.hcTop, Math.min(...ys) - 2), Math.min(band - 2, num(S.hcBottom, Math.max(...ys) + 4)), ms);
}
