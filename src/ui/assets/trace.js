// Turns one of the owner's own bitmap logos or scans into an SVG, locally in the browser, with a score of how closely
// the result matches the original. Uses imagetracer.js (public domain, src/vendor/). Jake's ruling of 5 December 2026:
// trace only his own scans, on his machine, and never commit the results (they go to assets/logos/, which git ignores).
import '../../vendor/imagetracer_v1.2.6.js';

const IT = globalThis.ImageTracer;

// Detail presets, in imagetracer's terms: ltres/qtres are how far a line or curve may stray (px) before it is split,
// pathomit drops specks smaller than that many px, blurradius smooths scan noise first.
export const PRESETS = {
  bold: { label: 'Bold logo', ltres: 1, qtres: 1, pathomit: 16, blurradius: 0 },
  detailed: { label: 'Fine detail', ltres: 0.5, qtres: 0.5, pathomit: 4, blurradius: 0 },
  scan: { label: 'Noisy scan', ltres: 1.5, qtres: 1.5, pathomit: 24, blurradius: 2, blurdelta: 30 },
};

/** How much to enlarge before tracing: small bitmaps trace smoother when upscaled first. */
export const autoUpscale = w => (w < 400 ? 4 : w < 900 ? 3 : w < 1600 ? 2 : 1);

/** The logo's main colours, from the opaque pixels: a histogram of 4-bit-per-channel colours, merged when close, most
 *  common first. `colours` 0 picks as many as cover 98% of the logo (at most 8). Real ink colours, not k-means
 *  averages, so a red and an orange stay red and orange. */
export function dominant(p, colours = 0) {
  const hist = new Map();
  for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const k = (p[i] >> 4) << 8 | (p[i + 1] >> 4) << 4 | (p[i + 2] >> 4); const h = hist.get(k); if (h) { h.n++; h.r += p[i]; h.g += p[i + 1]; h.b += p[i + 2]; } else hist.set(k, { n: 1, r: p[i], g: p[i + 1], b: p[i + 2] }); }
  const bins = [...hist.values()].map(h => ({ n: h.n, r: h.r / h.n, g: h.g / h.n, b: h.b / h.n })).sort((a, b) => b.n - a.n);
  const out = [], near = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 70;
  for (const c of bins) { const m = out.find(o => near(o, c)); if (m) m.n += c.n; else out.push({ ...c }); }
  out.sort((a, b) => b.n - a.n);
  const total = out.reduce((a, c) => a + c.n, 0);
  let n = colours;
  if (!n) { let acc = 0; n = 0; while (n < Math.min(8, out.length) && acc / total < 0.98) acc += out[n++].n; }
  return out.slice(0, Math.max(1, n)).map(c => ({ r: Math.round(c.r), g: Math.round(c.g), b: Math.round(c.b), a: 255 }));
}

/** { svg, shapes, bytes, colours } for an image element. Transparent pixels stay transparent. */
export function trace(img, { colours = 0, preset = 'bold', upscale = 1 } = {}) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const cv = document.createElement('canvas'); cv.width = Math.round(w * upscale); cv.height = Math.round(h * upscale);
  const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, cv.width, cv.height);
  const data = c.getImageData(0, 0, cv.width, cv.height), p = data.data;
  // Hard alpha: a pixel is either part of the logo or not, so the quantiser gives transparency one colour of its own.
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 128) { p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = 0; } else p[i + 3] = 255;
  const { label, ...opts } = PRESETS[preset] || PRESETS.bold;
  const pal = dominant(p, +colours);
  if (p.some((v, i) => i % 4 === 3 && v === 0)) pal.push({ r: 0, g: 0, b: 0, a: 0 });
  let svg = IT.imagedataToSVG(data, { ...opts, pal, numberofcolors: pal.length, colorquantcycles: 1, mincolorratio: 0,
    roundcoords: 2, viewbox: true, strokewidth: 1, linefilter: false, rightangleenhance: true, desc: false });
  // Drop the transparent layer, then size the SVG to the original's pixels (its viewBox stays at the traced scale).
  svg = svg.replace(/<path[^>]*opacity="0"[^>]*\/>/g, '')
    .replace(/<svg ([^>]*)>/, (m, a) => `<svg ${a.replace(/\s(width|height)="[^"]*"/g, '')} width="${w}" height="${h}">`)
    .replace(/ opacity="1"/g, '');
  return { svg, shapes: (svg.match(/<path/g) || []).length, bytes: new Blob([svg]).size, colours: pal.filter(c => c.a).length };
}

/** Draws something onto a canvas the original's size over mid grey, for comparing. */
function flat(src, w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'); c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); c.drawImage(src, 0, 0, w, h);
  return c.getImageData(0, 0, w, h);
}

/** { match: 0–100, diff: canvas } — the share of pixels within a small tolerance, and a map of the rest in red. */
export async function compare(img, svg) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const s = new Image(); s.src = url; await s.decode();
  const a = flat(img, w, h).data, b = flat(s, w, h).data;
  URL.revokeObjectURL(url);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'), out = c.createImageData(w, h), o = out.data;
  let same = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    const g = (a[i] + a[i + 1] + a[i + 2]) / 3;
    if (d < 60) { same++; o[i] = o[i + 1] = o[i + 2] = g * 0.35 + 30; } else { o[i] = 255; o[i + 1] = 40; o[i + 2] = 60; }
    o[i + 3] = 255;
  }
  c.putImageData(out, 0, 0);
  return { match: +(same / (w * h) * 100).toFixed(1), diff: cv };
}
