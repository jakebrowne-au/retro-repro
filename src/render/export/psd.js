// Layered PSD of the back inlay or front booklet, at 300 dpi, for finishing in Photoshop.
// The renderers draw everything in one pass, so each layer is the same render with a clip region
// and, for art and text layers, a canvas context that skips either the text or everything else.
// No renderer code changes; the layers stack back to exactly the PNG export.
import { writePsd } from 'ag-psd';
import { K } from './sheet.js';

const ART_OPS = new Set(['fillRect', 'strokeRect', 'drawImage', 'fill', 'stroke', 'putImageData']);
const TEXT_OPS = new Set(['fillText', 'strokeText']);

function filtered(ctx, mode) {
  if (mode === 'all') return ctx;
  return new Proxy(ctx, {
    get(t, p) {
      const v = t[p];
      if (typeof v !== 'function') return v;
      if (mode === 'text' && ART_OPS.has(p)) return () => {};
      if (mode === 'art' && TEXT_OPS.has(p)) return () => {};
      return v.bind(t);
    },
    set(t, p, v) { t[p] = v; return true; },
  });
}

function layerCanvas({ draw, w, h, b, mode, clip }) {
  const cv = document.createElement('canvas');
  cv.width = Math.round((w + 2 * b) * K); cv.height = Math.round((h + 2 * b) * K);
  const c = cv.getContext('2d');
  const sx = cv.width / ((w + 2 * b) * K), sy = cv.height / ((h + 2 * b) * K);
  c.scale(sx, sy);
  if (clip) {
    c.beginPath();
    for (const [x0, x1] of clip) c.rect((x0 + b) * K, 0, (x1 - x0) * K, (h + 2 * b) * K);
    c.clip();
  }
  draw(filtered(c, mode), K, b, false);
  return cv;
}

/**
 * @param {'back'|'front'} id
 * @param {{draw:Function, dim:Function, bleed:number, spec:object, S:object}} o
 * @returns {ArrayBuffer}
 */
export function coverPsd(id, { draw, dim, bleed: b, spec, S }) {
  const [w, h] = dim(id);
  const L = (name, mode, clip) => ({ name, canvas: layerCanvas({ draw, w, h, b, mode, clip }) });
  let layers;
  if (id === 'back') {
    const sp = parseFloat(S.sp) > 0 ? parseFloat(S.sp) : (S.layout === 'simple' ? 6.5 : 13), P0 = sp, P1 = w - sp;
    const RC = Math.min(spec.back.rightColumn.max, (P1 - P0) * spec.back.rightColumn.maxShare), MX = S.layout === 'simple' ? P1 : P1 - RC;
    layers = [
      L('Panel art', 'art', [[P0, MX]]),
      L('Panel text', 'text', [[P0, MX]]),
      ...(MX < P1 ? [L('Right column', 'all', [[MX, P1]])] : []),
      L('Spines', 'all', [[-b, P0], [P1, w + b]]),
    ];
  } else {
    layers = [L('Art and frame', 'art'), L('Text', 'text')];
  }
  const composite = layerCanvas({ draw, w, h, b, mode: 'all' });
  const psd = {
    width: composite.width, height: composite.height, canvas: composite,
    imageResources: { resolutionInfo: { horizontalResolution: 300, horizontalResolutionUnit: 'PPI', widthUnit: 'Inches', verticalResolution: 300, verticalResolutionUnit: 'PPI', heightUnit: 'Inches' } },
    children: layers,
  };
  return writePsd(psd);
}
