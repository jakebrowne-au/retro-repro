// Free-layout manual pages (page type "layout"): a page is a list of blocks placed in millimetres on the trimmed page
// (0,0 is the top left of the trim; bleed runs outside it). Used where a manual should not follow the fixed page types:
// the Little Ralph manuals first (Jake, 5 December 2026: “creative, not formulaic”). Two themes use it:
//   "localised"  a scan of the original manual, with its lettering lifted (scripts/prep/…), as the page; the English is
//                set over it in blocks. Page image: manual.pages["<page id>:bg"].
//   "tworalphs"  The Adventure of Little Ralph's “Two Ralphs” manual: a polite 1999 manual (rounded gothic, sky and
//                townscape from the original) that grown-up Ralph has scribbled in, in pencil.
//
// Blocks (all sizes in mm; colours as CSS; every block may set rot, in degrees, about its x,y):
//   { t:'text', x,y,w, h?, text, s, f:'body'|'head'|'hand'|<css family>, wt, c, a:'left'|'center'|'right', lh, va,
//     halo:[colour, width], bg, pad, r, ls, bc (colour of **bold** runs) }   "**bold**", "\n" line, blank line paragraph.
//     With h, the size shrinks (to 70%) until the text fits; past that the page is reported as overflowing.
//   { t:'head', x,y, text, s, w? }            the theme's page title (localised: white with an outline, first letter in
//                                             colour, as the 1999 manual's hand-lettered titles; set first, c, ol)
//   { t:'img', src, x,y,w,h, fit:'contain'|'cover'|'fill', crop:[sx,sy,sw,sh] (source px), ax, ay, fade, r, frame,
//     shadow, pixel, alpha }                  fade: mm of soft edge (number, or {l,r,t,b}), pixel: hard pixels (sprites)
//   { t:'box', x,y,w,h, fill, stroke, lw, r, alpha, grad:{ to:'b'|'r', stops:[[0,c],[1,c]] }, dash }
//   { t:'line', pts:[[x,y],…], c, lw, dash, arrow, hand }
//   { t:'poly', pts:[[x,y],…], fill, stroke, lw, alpha }
//   { t:'pill', x,y,w,h, text, fill, c, s, wt, a, stroke }
//   { t:'note', x,y,w?, text, s, c, rot, a, under, circle:[x,y,w,h], arrow:[[x,y],…] }   a pencil note
//   { t:'table', x,y,w, cols:[fractions], rows:[[…]], s, rh, head, hf, hc, fills:[c,c], c, line, f }
import { B, PIMG, BL, INK, P, LS, dims, coverPage } from './state.js';
import { rr } from '../images.js';

export const ROUND = '"M PLUS Rounded 1c","Varela Round",Archivo,sans-serif', HAND = 'Caveat,"Comic Sans MS",cursive';
const fam = f => (f === 'hand' ? HAND : !f || f === 'body' || f === 'head' ? (B.layoutFont || ROUND) : f);
const PENCIL = '#4a4a55';

// ---------- rich text ----------
/** Paragraphs → lines → words → runs ({t, b}). "**" toggles bold across words. */
function parse(text) {
  let bold = false;
  return String(text ?? '').split(/\n\s*\n/).map(par => par.split('\n').map(line => line.split(/ +/).filter(w => w !== '').map(w => {
    const runs = []; w.split('**').forEach((piece, i) => { if (i) bold = !bold; if (piece) runs.push({ t: piece, b: bold }); });
    return runs;
  }).filter(r => r.length)));
}
function layoutText(c, b, s) {
  const F = fam(b.f), wt = b.wt || 400, bw = b.bwt || (b.f === 'hand' ? 700 : 700);
  const font = run => `${run.b ? bw : wt} ${s}px ${F}`;
  const width = word => word.reduce((a, r) => { c.font = font(r); return a + c.measureText(r.t).width; }, 0);
  c.font = `${wt} ${s}px ${F}`; LS(c, b.ls ? b.ls + 'px' : '0px');
  const sp = c.measureText(' ').width, maxW = b.w ?? 1e9, out = [];
  parse(b.text).forEach((par, pi) => {
    if (pi) out.push({ gap: true });
    for (const line of par) {
      let cur = [], cw = 0;
      for (const word of line) {
        const ww = width(word);
        if (cur.length && cw + sp + ww > maxW) { out.push({ words: cur, w: cw }); cur = [word]; cw = ww; } else { cw += (cur.length ? sp : 0) + ww; cur.push(word); }
      }
      out.push({ words: cur, w: cw });
    }
  });
  const lh = s * (b.lh || 1.38), gap = lh * (b.pg ?? 0.45);
  const h = out.reduce((a, l) => a + (l.gap ? gap : lh), 0) - (lh - s);
  return { lines: out, lh, gap, h, sp, font };
}
function textBlock(c, b) {
  let s = b.s || 2.6, L = layoutText(c, b, s), over = false;
  if (b.h) { const min = s * (b.min || 0.7); while (L.h > b.h && s > min) { s = +(s - 0.05).toFixed(2); L = layoutText(c, b, s); } if (L.h > b.h + 0.3) over = true; }
  const pad = b.pad ?? (b.bg ? 1.6 : 0), wide = b.w ?? Math.max(...L.lines.map(l => l.w || 0));
  if (b.bg) { c.fillStyle = b.bg; rr(c, b.x - pad, b.y - pad, wide + pad * 2, (b.h || L.h) + pad * 2, b.r ?? 1.2); c.fill(); }
  let y = b.y + (b.h && b.va === 'middle' ? (b.h - L.h) / 2 : b.h && b.va === 'bottom' ? b.h - L.h : 0) + s * 0.8;
  const a = b.a || 'left';
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  for (const l of L.lines) {
    if (l.gap) { y += L.gap; continue; }
    let x = a === 'center' ? b.x + (wide - l.w) / 2 : a === 'right' ? b.x + wide - l.w : b.x;
    for (const word of l.words) {
      for (const r of word) {
        c.font = L.font(r); const w = c.measureText(r.t).width;
        if (b.halo) { c.lineJoin = 'round'; c.strokeStyle = b.halo[0]; c.lineWidth = b.halo[1] || 0.5; c.strokeText(r.t, x, y); }
        c.fillStyle = r.b && b.bc ? b.bc : b.c || INK; c.fillText(r.t, x, y); x += w;
      }
      x += L.sp;
    }
    y += L.lh;
  }
  LS(c, '0px');
  return over;
}

// ---------- pictures ----------
const fadeCache = new WeakMap();
function faded(img, crop, fade, wmm, hmm) {
  const [sx, sy, sw, sh] = crop, key = `${crop}|${JSON.stringify(fade)}|${wmm}|${hmm}`;
  let m = fadeCache.get(img); if (!m) fadeCache.set(img, m = new Map());
  if (m.has(key)) return m.get(key);
  const cv = document.createElement('canvas'); cv.width = Math.round(sw); cv.height = Math.round(sh);
  const x = cv.getContext('2d'); x.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  const f = typeof fade === 'number' ? { l: fade, r: fade, t: fade, b: fade } : fade, pxW = cv.width / wmm, pxH = cv.height / hmm;
  x.globalCompositeOperation = 'destination-in';
  const W = cv.width, H = cv.height;
  for (const [k, x0, y0, x1, y1, d] of [['l', 0, 0, W, 0, f.l * pxW / W], ['r', W, 0, 0, 0, f.r * pxW / W], ['t', 0, 0, 0, H, f.t * pxH / H], ['b', 0, H, 0, 0, f.b * pxH / H]]) {
    if (!f[k]) continue;
    const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(Math.min(1, d), 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  m.set(key, cv); return cv;
}
function imgBlock(c, b) {
  const img = PIMG[b.src]; if (!img) return false;
  const nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
  let [sx, sy, sw, sh] = b.crop || [0, 0, nw, nh];
  let { x, y, w, h } = b, fit = b.fit || 'contain';
  if (fit === 'contain') { const s = Math.min(w / sw, h / sh), dw = sw * s, dh = sh * s; x += (w - dw) * (b.ax ?? 0.5); y += (h - dh) * (b.ay ?? 0.5); w = dw; h = dh; }
  else if (fit === 'cover') { const s = Math.max(w / sw, h / sh), cw = w / s, ch = h / s; sx += (sw - cw) * (b.ax ?? 0.5); sy += (sh - ch) * (b.ay ?? 0.5); sw = cw; sh = ch; }
  c.save();
  if (b.alpha != null) c.globalAlpha = b.alpha;
  if (b.shadow) { c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 1.6; c.shadowOffsetX = .35; c.shadowOffsetY = .5; }
  if (b.frame) { c.fillStyle = b.frame[0]; const fw = b.frame[1] || 1.2; rr(c, x - fw, y - fw, w + fw * 2, h + fw * 2, (b.r || 0) + fw * .6); c.fill(); c.shadowColor = 'transparent'; }
  if (b.r) { rr(c, x, y, w, h, b.r); c.clip(); }
  if (b.pixel) c.imageSmoothingEnabled = false;
  if (b.fade) c.drawImage(faded(img, [sx, sy, sw, sh], b.fade, w, h), x, y, w, h);
  else c.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  c.restore();
  if (b.line) { c.strokeStyle = b.line[0]; c.lineWidth = b.line[1] || .3; if (b.r) { rr(c, x, y, w, h, b.r); c.stroke(); } else c.strokeRect(x, y, w, h); }
  return false;
}

// ---------- shapes ----------
function boxBlock(c, b) {
  c.save(); if (b.alpha != null) c.globalAlpha = b.alpha;
  rr(c, b.x, b.y, b.w, b.h, b.r || 0);
  if (b.grad) { const g = b.grad.to === 'r' ? c.createLinearGradient(b.x, 0, b.x + b.w, 0) : c.createLinearGradient(0, b.y, 0, b.y + b.h); for (const [o, col] of b.grad.stops) g.addColorStop(o, col); c.fillStyle = g; c.fill(); }
  else if (b.fill) { c.fillStyle = b.fill; c.fill(); }
  if (b.stroke) { c.strokeStyle = b.stroke; c.lineWidth = b.lw || .3; if (b.dash) c.setLineDash(b.dash); c.stroke(); }
  c.restore(); return false;
}
/** A slightly wobbly line, as drawn by hand. */
function handPath(c, pts, seed = 3) {
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - .5);
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2 + rnd() * 1.2, my = (y0 + y1) / 2 + rnd() * 1.2;
    c.quadraticCurveTo(mx, my, x1, y1);
  }
}
function arrowHead(c, [x0, y0], [x1, y1], size = 1.6) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  c.beginPath(); c.moveTo(x1 - size * Math.cos(a - .45), y1 - size * Math.sin(a - .45)); c.lineTo(x1, y1); c.lineTo(x1 - size * Math.cos(a + .45), y1 - size * Math.sin(a + .45)); c.stroke();
}
function polyBlock(c, b) {
  c.save(); if (b.alpha != null) c.globalAlpha = b.alpha; c.beginPath(); b.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  if (b.fill) { c.fillStyle = b.fill; c.fill(); } if (b.stroke) { c.strokeStyle = b.stroke; c.lineWidth = b.lw || .3; c.stroke(); }
  c.restore(); return false;
}
function lineBlock(c, b) {
  c.save(); c.strokeStyle = b.c || INK; c.lineWidth = b.lw || .3; c.lineCap = 'round'; c.lineJoin = 'round'; if (b.dash) c.setLineDash(b.dash);
  if (b.hand) handPath(c, b.pts, b.seed); else { c.beginPath(); b.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); }
  c.stroke(); c.setLineDash([]);
  if (b.arrow) { const n = b.pts.length; arrowHead(c, b.pts[n - 2], b.pts[n - 1], b.arrow === true ? 1.6 : b.arrow); }
  c.restore(); return false;
}
function pillBlock(c, b) {
  c.save(); rr(c, b.x, b.y, b.w, b.h, b.r ?? b.h / 2); c.fillStyle = b.fill || '#c8462a'; c.fill();
  if (b.stroke) { c.strokeStyle = b.stroke; c.lineWidth = b.lw || .35; c.stroke(); }
  c.restore();
  const s0 = b.s || b.h * .58; let s = s0; c.font = `${b.wt || 700} ${s}px ${fam(b.f)}`;
  const room = b.w - (b.pad ?? b.h * .5) * 2; while (c.measureText(b.text).width > room && s > s0 * .6) c.font = `${b.wt || 700} ${s -= .05}px ${fam(b.f)}`;
  c.fillStyle = b.c || '#fff'; c.textBaseline = 'middle'; c.textAlign = b.a || 'center';
  const x = b.a === 'left' ? b.x + (b.pad ?? b.h * .5) : b.x + b.w / 2;
  c.fillText(b.text, x, b.y + b.h / 2 + s * .05); c.textBaseline = 'alphabetic';
  return c.measureText(b.text).width > room + .2;
}
function noteBlock(c, b) {
  const col = b.c || PENCIL;
  c.save(); c.globalAlpha = b.alpha ?? .92;
  if (b.arrow) { c.strokeStyle = col; c.lineWidth = b.lw || .32; c.lineCap = 'round'; handPath(c, b.arrow, b.seed || 5); c.stroke(); const n = b.arrow.length; arrowHead(c, b.arrow[n - 2], b.arrow[n - 1], 1.4); }
  if (b.circle) { const [x, y, w, h] = b.circle; c.strokeStyle = col; c.lineWidth = b.lw || .32; c.beginPath();
    for (let i = 0; i <= 40; i++) { const t = -.4 + i / 40 * (P * 2 + .55), wob = 1 + Math.sin(i * 1.7) * .03; const px = x + w / 2 + Math.cos(t) * w / 2 * wob, py = y + h / 2 + Math.sin(t) * h / 2 * wob; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  c.restore();
  if (b.text) {
    c.save(); c.translate(b.x, b.y); c.rotate((b.rot ?? -3) * P / 180); c.globalAlpha = b.alpha ?? .92;
    const blk = { ...b, x: 0, y: 0, f: 'hand', wt: b.wt || 700, s: b.s || 3.8, c: col, lh: b.lh || 1.05, rot: 0 };
    textBlock(c, blk);
    if (b.under) { const L = layoutText(c, blk, blk.s), w = b.w ?? Math.max(...L.lines.map(l => l.w || 0)); c.strokeStyle = col; c.lineWidth = .3; handPath(c, [[0, L.h + .9], [w * .5, L.h + 1.2], [w, L.h + .7]], 9); c.stroke(); }
    c.restore();
  }
  return false;
}
function tableBlock(c, b) {
  const s = b.s || 2.3, rh = b.rh || s * 1.9, tot = b.cols.reduce((a, v) => a + v, 0), xs = [b.x];
  for (const v of b.cols) xs.push(xs.at(-1) + v / tot * b.w);
  b.rows.forEach((row, i) => {
    const y = b.y + i * rh, head = b.head && i === 0;
    c.fillStyle = head ? (b.hf || '#5b3a8a') : (b.fills ? b.fills[i % b.fills.length] : 'transparent'); c.fillRect(b.x, y, b.w, rh);
    row.forEach((cell, j) => {
      c.font = `${head ? 700 : (b.wts?.[j] || 500)} ${s}px ${fam(b.f)}`; c.fillStyle = head ? (b.hc || '#fff') : (b.c || INK);
      const al = b.aligns?.[j] || 'left'; c.textAlign = al; c.textBaseline = 'middle';
      const x = al === 'center' ? (xs[j] + xs[j + 1]) / 2 : al === 'right' ? xs[j + 1] - 1.2 : xs[j] + 1.2;
      c.fillText(String(cell), x, y + rh / 2 + s * .05);
    });
    if (b.line) { c.strokeStyle = b.line; c.lineWidth = .15; c.beginPath(); c.moveTo(b.x, y + rh); c.lineTo(b.x + b.w, y + rh); c.stroke(); }
  });
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; return false;
}

// ---------- titles ----------
/** The localised theme's page titles, after the 1999 manual's: white rounded letters in a dark outline with a soft
 *  shadow, the first letter larger and in colour. */
function headLocalised(c, b) {
  const s = b.s || 6.2, F = fam('head'), ol = b.ol || '#1f3d78', first = b.first || '#2fa84f';
  const t = String(b.text || ''); let x = b.x; const y = b.y + s * .8;
  c.save(); c.lineJoin = 'round'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const parts = [[t[0], s * (b.big || 1.18), first], [t.slice(1), s, b.c || '#fff']];
  let total = 0; for (const [p, ss] of parts) { c.font = `800 ${ss}px ${F}`; total += c.measureText(p).width; }
  if (b.w && total > b.w) { const k = b.w / total; parts.forEach(p => (p[1] *= k)); }
  for (const [p, ss, col] of parts) {
    c.font = `800 ${ss}px ${F}`;
    c.shadowColor = 'rgba(20,30,70,.35)'; c.shadowBlur = .8; c.shadowOffsetY = .5;
    c.strokeStyle = ol; c.lineWidth = ss * .2; c.strokeText(p, x, y);
    c.shadowColor = 'transparent'; c.strokeStyle = '#fff'; c.lineWidth = ss * .07; c.strokeText(p, x, y);
    c.fillStyle = col; c.fillText(p, x, y); x += c.measureText(p).width;
  }
  c.restore(); return false;
}
/** Two Ralphs' page titles: navy rounded bold, the first letter in orange, a short orange rule under them. */
function headTwo(c, b) {
  const s = b.s || 5.6, F = fam('head'); let x = b.x; const y = b.y + s * .8, t = String(b.text || '');
  c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.font = `800 ${s}px ${F}`; let k = 1; if (b.w && c.measureText(t).width > b.w) k = b.w / c.measureText(t).width;
  c.font = `800 ${s * k}px ${F}`; c.fillStyle = B.accent || '#d9661f'; c.fillText(t[0], x, y); x += c.measureText(t[0]).width;
  c.fillStyle = B.accent2 || '#1f2a6b'; c.fillText(t.slice(1), x, y);
  c.fillStyle = B.accent || '#d9661f'; rr(c, b.x, y + 1.6, 14, .8, .4); c.fill();
  c.restore(); return false;
}

const BLOCKS = { poly: polyBlock, text: textBlock, img: imgBlock, box: boxBlock, line: lineBlock, pill: pillBlock, note: noteBlock, table: tableBlock };
export function drawBlocks(c, blocks, head) {
  let over = false;
  for (const b of blocks || []) {
    const fn = b.t === 'head' ? head : BLOCKS[b.t]; if (!fn) continue;
    c.save();
    if (b.rot && b.t !== 'note') { c.translate(b.x, b.y); c.rotate(b.rot * P / 180); c.translate(-b.x, -b.y); }
    try { if (fn(c, b)) over = true; } catch (e) { console.error(e); }
    c.restore();
  }
  return over;
}

// ---------- the "localised" theme: the original manual's pages, set in English ----------
function scanPage(c, pg, W, H, k, prev, idx) {
  // pg.flip: the page is printed upside down, for a tête-bêche (head to tail) booklet read from both covers
  // (Zanac × Zanac, 6 December 2026). The bleed is assumed even on all sides.
  if (pg.flip) { c.save(); c.translate(W, H); c.rotate(P); try { return scanPage(c, { ...pg, flip: false }, W, H, k, prev, idx + 1); } finally { c.restore(); } }
  const im = PIMG[`${pg.id}:bg`];
  if (im) {
    // The scan at its own 300 dpi, held against the spine (so pictures that run across a spread meet at the fold) and
    // centred on the covers; the bleed is the scan's edges stretched outward.
    const mmW = (im.naturalWidth || im.width) * 25.4 / 300, mmH = (im.naturalHeight || im.height) * 25.4 / 300;
    const cover = pg.type === 'cover' || pg.type === 'back';
    const x = (cover ? (W - mmW) / 2 : idx % 2 ? W - mmW : 0) + (pg.bgx || 0), y = (H - mmH) / 2 + (pg.bgy || 0);
    c.drawImage(im, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
    c.drawImage(im, x, y, mmW, mmH);
  }
  return drawBlocks(c, pg.blocks, headLocalised);
}
// pg.palCover: the platform's own cover page (art, PlayStation logo box, PAL bar and black band), as on every PAL manual
// cover, for localised manuals whose cover is new rather than a scan (Gradius Gaiden Original, Jake, 6 December 2026).
// pg.coverArt names a page image to use as the cover art instead of the booklet's, and with pg.flip the cover is drawn
// upside down: the second front cover of a head-to-tail booklet, on its back page (Zanac × Zanac, 6 December 2026).
// Other themes use this cover too when their cover page sets palCover (drawPage in pages.js; Darius Gaiden, 7 December 2026).
function palPage(c, pg, W, H, ...a) {
  const old = PIMG.cover, art = pg.coverArt && PIMG[pg.coverArt]; c.save();
  if (pg.flip) { c.translate(W, H); c.rotate(P); }
  try { if (art) PIMG.cover = art; coverPage(c, pg, W, H, ...a); return drawBlocks(c, pg.blocks, headLocalised); } finally { PIMG.cover = old; c.restore(); }
}
export const LOCALISED = new Proxy({}, { get: (t, type) => (type === 'cover' ? (c, pg, ...a) => (pg.palCover ? (pg.coverArt || pg.flip ? palPage(c, pg, ...a) : coverPage(c, pg, ...a)) : scanPage(c, pg, ...a)) : (c, pg, ...a) => (pg.palCover ? palPage(c, pg, ...a) : scanPage(c, pg, ...a))) });
export function localisedFolio() {}

// ---------- the "tworalphs" theme ----------
const SKY = ['#9fc3e6', '#d7e8f5', '#fbf8f1'], PAPER = '#fbf8f1';
function twoPage(c, pg, W, H) {
  c.fillStyle = PAPER; c.fillRect(-BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
  if (pg.sky !== false) {
    const g = c.createLinearGradient(0, -BL.t, 0, 34); SKY.forEach((col, i) => g.addColorStop(i / (SKY.length - 1), col));
    c.fillStyle = g; c.fillRect(-BL.l, -BL.t, W + BL.l + BL.r, 34 + BL.t);
    const cl = PIMG['two:clouds']; if (cl) { c.save(); c.globalAlpha = .55; c.drawImage(cl, -BL.l, -BL.t, W + BL.l + BL.r, 26 + BL.t); c.restore(); }
  }
  const town = PIMG['two:town'];
  if (town && pg.town !== false) {
    const tw = W + BL.l + BL.r, th = tw * (town.naturalHeight || town.height) / (town.naturalWidth || town.width);
    c.save(); c.globalAlpha = pg.townAlpha ?? .22; c.drawImage(town, -BL.l, H + BL.b - th, tw, th); c.restore();
  }
  return drawBlocks(c, pg.blocks, headTwo);
}
export const TWORALPHS = new Proxy({}, { get: (t, type) => (type === 'cover' ? (...a) => coverPage(...a) : twoPage) });
/** Folio: the page number in a small navy disc at the outer foot, a pencil tick beside it every few pages. */
export function tworalphsFolio(c, idx, W, H) {
  const right = idx % 2 === 0, x = right ? W - 8 : 8, y = H - 6.5;
  c.save(); c.fillStyle = B.accent2 || '#1f2a6b'; c.beginPath(); c.arc(x, y, 2.3, 0, P * 2); c.fill();
  c.fillStyle = '#fff'; c.font = `700 2.3px ${ROUND}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(idx + 1), x, y + .1);
  c.restore();
}
export { dims };
