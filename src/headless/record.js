// A canvas context wrapper that records every text, filled rectangle and image a renderer draws, in
// millimetres (renderers are run at k = 1, so one canvas unit is one millimetre). Used by the audit and the asset
// viewer (each image's source pixels against its printed size gives its print resolution).
const lum = c => {
  let r, g, b;
  const m = String(c).match(/^#([0-9a-f]{6})$/i), n = String(c).match(/rgba?\(([^)]+)\)/i);
  if (m) [r, g, b] = [1, 3, 5].map(i => parseInt(m[1].slice(i - 1, i + 1), 16));
  else if (n) [r, g, b] = n[1].split(',').map(parseFloat);
  else return null;
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

export function recorder(ctx) {
  const texts = [], rects = [], images = [];
  const corners = (x0, y0, x1, y1) => { const t = ctx.getTransform(); return [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f]); };
  const box = pts => ({ x0: Math.min(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), x1: Math.max(...pts.map(p => p[0])), y1: Math.max(...pts.map(p => p[1])), pts });
  const proxy = new Proxy(ctx, {
    get(t, p) {
      const v = t[p];
      if (p === 'fillText') return (text, x, y, ...rest) => {
        const s = String(text);
        if (s.trim()) {
          const m = t.measureText(s), size = parseFloat((t.font.match(/([\d.]+)px/) || [])[1]);
          const sc = Math.hypot(t.getTransform().a, t.getTransform().b);
          texts.push({ text: s, size: size * sc, font: t.font, fill: String(t.fillStyle), light: (lum(t.fillStyle) ?? 0) > 0.5,
            ...box(corners(x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent, x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent)) });
        }
        return v.call(t, text, x, y, ...rest);
      };
      if (p === 'drawImage') return (img, ...a) => {
        const nw = img.naturalWidth || img.videoWidth || img.width, nh = img.naturalHeight || img.videoHeight || img.height;
        const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length >= 8 ? a : a.length >= 4 ? [0, 0, nw, nh, ...a] : [0, 0, nw, nh, a[0], a[1], nw, nh];
        const t2 = t.getTransform(), sc = Math.hypot(t2.a, t2.b), mmW = Math.abs(dw) * sc, mmH = Math.abs(dh) * Math.hypot(t2.c, t2.d);
        if (mmW > 0.5 && mmH > 0.5) images.push({ img, sw: Math.abs(sw), sh: Math.abs(sh), mmW, mmH,
          dpi: Math.round(Math.min(Math.abs(sw) / (mmW / 25.4), Math.abs(sh) / (mmH / 25.4))), ...box(corners(dx, dy, dx + dw, dy + dh)) });
        return v.call(t, img, ...a);
      };
      if (p === 'fillRect') return (x, y, w, h) => { rects.push({ fill: String(t.fillStyle), ...box(corners(x, y, x + w, y + h)) }); return v.call(t, x, y, w, h); };
      return typeof v === 'function' ? v.bind(t) : v;
    },
    set(t, p, val) { t[p] = val; return true; },
  });
  return { ctx: proxy, texts, rects, images };
}
