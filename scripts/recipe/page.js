// The edit recipe's operations, run in a headless page by scripts/recipe/run.mjs (window.H, the prep helpers from
// scripts/prep/lib/run.mjs, is there too). Format: docs/recipe.md.
//
// One output is built in two passes:
//   1. Source pass: the source image at its own size. `lift` takes printed matter off it (rebuilt from the print
//      around it by H.fill), `key` turns it into a cut-out (alpha from ink).
//   2. Draw pass: the cleaned source scaled onto the output canvas. `text`, `image`, `rect`, `gradient` and `caution`
//      draw on top in source pixels too (the canvas is transformed), so every box in a recipe is read off the scan.
window.RECIPE = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const bright = (r, g, b) => Math.min(r, g, b), chroma = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b);

  // ---------- ink tests: which pixels of a lift box are printed matter ----------
  // light / dark / red / green / yellow / blue are plain colour tests; brighter / darker compare each pixel with a blurred copy
  // of the source, so strokes come off a busy picture while the picture's own lights and shadows stay.
  const inks = {
    all: () => true,
    inked: (r, g, b, o) => bright(r, g, b) < (o.max ?? 200), // anything that is not paper-white
    light: (r, g, b, o) => bright(r, g, b) > (o.min ?? 150),
    dark: (r, g, b, o) => Math.max(r, g, b) < (o.max ?? 120),
    red: (r, g, b, o) => r > (o.min ?? 110) && r > g * 1.6 && r > b * 1.6,
    green: (r, g, b, o) => g > (o.min ?? 150) && g > r * 1.25 && g > b * 1.2,
    yellow: (r, g, b, o) => r > 150 && g > 130 && b < Math.min(r, g) * .6,
    blue: (r, g, b, o) => b > (o.min ?? 90) && b > r * 1.25 && b > g * 1.1,
    brighter: (r, g, b, o, br, bg, bb) => bright(r, g, b) - bright(br, bg, bb) > (o.by ?? 30) && bright(r, g, b) > (o.min ?? 140),
    darker: (r, g, b, o, br, bg, bb) => bright(br, bg, bb) - Math.max(r, g, b) > (o.by ?? 30),
  };

  // A printed logo found on the source by its own shape (a clean cut-out of the same logo, e.g. lifted off the disc):
  // searched over position and scale near `box`, scoring how much brighter the source is under the shape's light core
  // than under its dark edge. Returns the placed shape as a mask, so the lift takes exactly the logo and nothing else.
  function shapeMask(c, op, imgs) {
    const sh = imgs[op.shape.src]; if (!sh) throw new Error(`lift ${op.id}: shape ${op.shape.src} not loaded`);
    const W = c.width, Ht = c.height, d = c.getContext('2d').getImageData(0, 0, W, Ht).data;
    const sc0 = H.canvas(sh.width, sh.height), sx = sc0.getContext('2d'); sx.drawImage(sh, 0, 0); const sd = sx.getImageData(0, 0, sh.width, sh.height).data;
    const core = [], edge = []; for (let y = 0; y < sh.height; y += 2) for (let X = 0; X < sh.width; X += 2) { const i = (y * sh.width + X) * 4; if (sd[i + 3] < 200) continue; (bright(sd[i], sd[i + 1], sd[i + 2]) > 200 ? core : edge).push(X, y); }
    const lum = (X, y) => { X = X | 0; y = y | 0; if (X < 0 || y < 0 || X >= W || y >= Ht) return 0; const i = (y * W + X) * 4; return d[i] + d[i + 1] + d[i + 2]; };
    const score = (a, ox, oy) => { let s1 = 0, s2 = 0; for (let j = 0; j < core.length; j += 8) s1 += lum(ox + core[j] * a, oy + core[j + 1] * a); for (let j = 0; j < edge.length; j += 8) s2 += lum(ox + edge[j] * a, oy + edge[j + 1] * a); return s1 / (core.length / 8) - s2 / (edge.length / 8); };
    const [bx0, by0, bx1, by1] = op.shape.box, a0 = (bx1 - bx0) / sh.width, R = op.shape.search ?? 40;
    let best = [-1e9, a0, bx0, by0];
    for (let a = a0 * .9; a <= a0 * 1.1; a += a0 * .01) for (let dx = -R; dx <= R; dx += 4) for (let dy = -R; dy <= R; dy += 4) { const v = score(a, bx0 + dx, by0 + dy); if (v > best[0]) best = [v, a, bx0 + dx, by0 + dy]; }
    for (const st of [2, 1, .5]) { const [, a1, x1, y1] = best; for (let da = -2; da <= 2; da++) for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) { const a = a1 * (1 + da * .002 * st), v = score(a, x1 + dx * st, y1 + dy * st); if (v > best[0]) best = [v, a, x1 + dx * st, y1 + dy * st]; } }
    const [, a, ox, oy] = best, m = H.canvas(W, Ht), mx = m.getContext('2d'); mx.drawImage(sh, ox, oy, sh.width * a, sh.height * a);
    const md = mx.getImageData(0, 0, W, Ht).data, mask = new Uint8Array(W * Ht); for (let i = 0; i < W * Ht; i++) if (md[i * 4 + 3] > (op.shape.alpha ?? 30)) mask[i] = 1;
    console.log(`shape ${op.id}: ${op.shape.src} at ${[ox, oy, ox + sh.width * a, oy + sh.height * a].map(Math.round).join(',')}`);
    return mask;
  }

  function lift(c, op, imgs) {
    const W = c.width, Ht = c.height, x = c.getContext('2d'), id = x.getImageData(0, 0, W, Ht), d = id.data;
    let m;
    if (op.shape) m = shapeMask(c, op, imgs);
    else {
      const test = inks[op.ink || 'all']; if (!test) throw new Error(`lift ${op.id}: unknown ink ${op.ink}`);
      let bd = null;
      if (op.ink === 'brighter' || op.ink === 'darker') { const b = H.canvas(W, Ht), bx = b.getContext('2d'); bx.filter = `blur(${op.blur ?? 9}px)`; bx.drawImage(c, 0, 0); bd = bx.getImageData(0, 0, W, Ht).data; }
      m = new Uint8Array(W * Ht);
      for (const [x0, y0, x1, y1] of op.rects) for (let y = clamp(Math.round(y0), 0, Ht); y < clamp(Math.round(y1), 0, Ht); y++) for (let X = clamp(Math.round(x0), 0, W); X < clamp(Math.round(x1), 0, W); X++) {
        const i = y * W + X, j = i * 4; if (test(d[j], d[j + 1], d[j + 2], op, bd && bd[j], bd && bd[j + 1], bd && bd[j + 2])) m[i] = 1; }
    }
    const grow = op.grow ?? (op.ink === 'all' ? 0 : 2); if (grow) m = H.dil(m, W, Ht, grow);
    // `keep` rects are never lifted (a face or a logo that sits inside a box of lettering)
    for (const [x0, y0, x1, y1] of op.keep || []) for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) m[y * W + X] = 0;
    H.fill(d, W, Ht, m, { grain: op.texture ? 0 : op.grain ?? 5, soft: op.soft ?? 3 });
    // texture: the fill is smooth, so put back the print's own grain (wood, halftone, streaks) from a clean donor patch,
    // tiled with mirroring: the donor's detail over its own blur, added to the fill
    if (op.texture) {
      const [tx0, ty0, tx1, ty1] = op.texture.map(Math.round), tw = tx1 - tx0, th = ty1 - ty0, src = x.getImageData(tx0, ty0, tw, th).data;
      const bl = H.canvas(tw, th), bx = bl.getContext('2d'); bx.putImageData(new ImageData(new Uint8ClampedArray(src), tw, th), 0, 0);
      const b2 = H.canvas(tw, th), b2x = b2.getContext('2d'); b2x.filter = `blur(${op.textureBlur ?? 6}px)`; b2x.drawImage(bl, 0, 0); const sb = b2x.getImageData(0, 0, tw, th).data;
      const mir = (v, n) => { const p = Math.floor(v / n), r = v - p * n; return p % 2 ? n - 1 - r : r; };
      const soft = H.dil(m, W, Ht, 2), k = op.textureStrength ?? 1;
      for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { const i = y * W + X; if (!soft[i]) continue; const u = mir(X - tx0, tw), v = mir(y - ty0, th), j = (v * tw + u) * 4, t = m[i] ? 1 : .5;
        for (let q = 0; q < 3; q++) d[i * 4 + q] = clamp(d[i * 4 + q] + (src[j + q] - sb[j + q]) * k * t, 0, 255); }
    }
    x.putImageData(id, 0, 0);
    return m;
  }

  // ---------- recolour: change the colour of printed matter in place (a white subtitle to the box's red) ----------
  // The same rects and ink tests as lift; matched pixels take `colour` (alpha kept). `edge: { px, colour }` paints a
  // solid ring that wide round them, over anything (transparent ground included), like a printed keyline.
  function recolour(c, op) {
    const W = c.width, Ht = c.height, x = c.getContext('2d'), id = x.getImageData(0, 0, W, Ht), d = id.data;
    const test = inks[op.ink || 'all']; if (!test) throw new Error(`recolour ${op.id}: unknown ink ${op.ink}`);
    let m = new Uint8Array(W * Ht);
    for (const [x0, y0, x1, y1] of op.rects) for (let y = clamp(Math.round(y0), 0, Ht); y < clamp(Math.round(y1), 0, Ht); y++) for (let X = clamp(Math.round(x0), 0, W); X < clamp(Math.round(x1), 0, W); X++) {
      const i = y * W + X, j = i * 4; if (d[j + 3] > (op.alpha ?? 8) && test(d[j], d[j + 1], d[j + 2], op)) m[i] = 1; }
    if (op.grow) m = H.dil(m, W, Ht, op.grow);
    const [r, g, b] = hex(op.colour || '#fff');
    if (op.edge) { const [er, eg, eb] = hex(op.edge.colour || '#fff'), ring = H.dil(m, W, Ht, op.edge.px ?? 3);
      for (let i = 0; i < W * Ht; i++) if (ring[i] && !m[i]) { d[i * 4] = er; d[i * 4 + 1] = eg; d[i * 4 + 2] = eb; d[i * 4 + 3] = 255; } }
    for (let i = 0; i < W * Ht; i++) if (m[i]) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; if (op.edge) d[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0);
  }

  // ---------- patch: clone real print over a hole, as a retoucher would, instead of a smooth fill ----------
  // `from: [x0, y0, x1, y1]` (in `src`'s px, default this source) is drawn at `to: [x, y]` (or into `to: [x0, y0, x1, y1]`,
  // scaled), `flip: "x" | "y" | "xy"`, with its edge feathered over `feather` px so the seam disappears.
  function patch(c, op, imgs) {
    const src = op.src ? imgs[op.src] : c; if (!src) throw new Error(`patch ${op.id}: ${op.src} not loaded`);
    const [fx0, fy0, fx1, fy1] = op.from, fw = fx1 - fx0, fh = fy1 - fy0;
    const [tx, ty, tx1, ty1] = op.to, tw = tx1 != null ? tx1 - tx : fw, th = ty1 != null ? ty1 - ty : fh;
    const t = H.canvas(Math.round(tw), Math.round(th)), x = t.getContext('2d'); x.imageSmoothingQuality = 'high';
    const fl = op.flip || ''; x.save(); x.translate(fl.includes('x') ? t.width : 0, fl.includes('y') ? t.height : 0); x.scale(fl.includes('x') ? -1 : 1, fl.includes('y') ? -1 : 1);
    x.drawImage(src, fx0, fy0, fw, fh, 0, 0, t.width, t.height); x.restore();
    const f = op.feather ?? 12; if (f > 0) { // alpha ramp from each edge
      const id = x.getImageData(0, 0, t.width, t.height), d = id.data;
      for (let y = 0; y < t.height; y++) for (let X = 0; X < t.width; X++) { const e = Math.min(X, y, t.width - 1 - X, t.height - 1 - y); if (e < f) { const a = (e + .5) / f; d[(y * t.width + X) * 4 + 3] *= a * a * (3 - 2 * a); } }
      x.putImageData(id, 0, 0); }
    c.getContext('2d').drawImage(t, tx, ty);
  }

  // ---------- key: a cut-out logo from the source (alpha from ink), trimmed, scaled, optionally outlined ----------
  function key(c, spec) {
    const k = spec.key, W = c.width, Ht = c.height, x = c.getContext('2d'), id = x.getImageData(0, 0, W, Ht), d = id.data;
    if (k.flood === 'dark') { const mx = k.max ?? 70, isG = i => Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < mx, seen = new Uint8Array(W * Ht), st = [];
      for (let X = 0; X < W; X++) st.push(X, (Ht - 1) * W + X); for (let y = 0; y < Ht; y++) st.push(y * W, y * W + W - 1);
      while (st.length) { const i = st.pop(); if (seen[i] || !isG(i)) continue; seen[i] = 1; const X = i % W, y = (i / W) | 0; if (X > 0) st.push(i - 1); if (X < W - 1) st.push(i + 1); if (y > 0) st.push(i - W); if (y < Ht - 1) st.push(i + W); }
      const sm = H.dil(seen, W, Ht, 1); for (let i = 0; i < W * Ht; i++) d[i * 4 + 3] = seen[i] ? 0 : sm[i] ? 150 : 255;
      x.putImageData(id, 0, 0); return finishKey(c, k); }
    const [lo, hi] = k.range || (k.ink === 'light' ? [120, 200] : [70, 150]);
    for (let i = 0; i < W * Ht; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      let a; if (k.ink === 'light') a = (bright(r, g, b) - lo) / (hi - lo); else a = (hi - Math.max(r, g, b)) / (hi - lo);
      d[i * 4 + 3] = Math.round(255 * clamp(a, 0, 1));
      if (k.colour) { const [cr, cg, cb] = hex(k.colour); d[i * 4] = cr; d[i * 4 + 1] = cg; d[i * 4 + 2] = cb; } }
    x.putImageData(id, 0, 0);
    return finishKey(c, k);
  }
  function finishKey(c, k) {
    let out = H.trim(c);
    if (k.scale && k.scale !== 1) { // up with smoothing, then a hard alpha edge so it prints sharp
      const s = H.canvas(Math.round(out.width * k.scale), Math.round(out.height * k.scale)), sx = s.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(out, 0, 0, s.width, s.height);
      const q = sx.getImageData(0, 0, s.width, s.height); for (let i = 3; i < q.data.length; i += 4) q.data[i] = Math.round(255 * clamp((q.data[i] - 70) / 115, 0, 1)); sx.putImageData(q, 0, 0); out = s; }
    if (k.outline) out = H.outline(out, k.outline.px ?? 6, k.outline.colour ?? '#fff');
    return out;
  }
  const hex = h => { const v = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16)); };

  // ---------- draw ops ----------
  const paint = (x, spec, box) => { // a colour, or { stops: [[0,'#fff'],[1,'#000']], dir: 'down'|'right' } across box
    if (!spec || typeof spec === 'string') return spec;
    const [x0, y0, x1, y1] = box, g = spec.dir === 'right' ? x.createLinearGradient(x0, 0, x1, 0) : x.createLinearGradient(0, y0, 0, y1);
    for (const [t, col] of spec.stops) g.addColorStop(t, col); return g; };
  const font = (op, size) => `${op.italic ? 'italic ' : ''}${op.weight ?? 700} ${size}px ${op.font ? `"${op.font}",` : ''}"Helvetica Neue",Helvetica,Arial,sans-serif`;
  const wrap = (x, t, w) => { const out = []; for (const para of t.split('\n')) { let ln = ''; for (const wd of para.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (w && x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); } return out; };

  function text(x, op) {
    const [x0, y0, x1, y1] = op.box, bw = x1 - x0, bh = y1 - y0;
    let size = op.size ?? bh, t = op.case === 'upper' ? op.text.toUpperCase() : op.text;
    x.save(); x.font = font(op, size); if (op.tracking) x.letterSpacing = `${op.tracking * size}px`;
    let lines = op.wrap ? wrap(x, t, bw) : t.split('\n');
    const lh = () => size * (op.lineHeight ?? 1.18);
    if (op.fit !== false) { // shrink (or with fit: 'grow', also grow) until the block of lines fits the box
      const lhF = op.lineHeight ?? 1.18;
      for (let n = 0; n < 60; n++) { x.font = font(op, size); if (op.tracking) x.letterSpacing = `${op.tracking * size}px`; if (op.wrap) lines = wrap(x, t, bw);
        const widest = Math.max(...lines.map(l => x.measureText(l).width)), tall = size * (1 + (lines.length - 1) * lhF);
        const over = Math.max(widest / bw, tall / bh);
        if (over <= 1.001 && !(op.fit === 'grow' && over < .985)) break;
        size /= over > 1 ? Math.max(1.004, Math.sqrt(over)) : Math.sqrt(over); } }
    const total = size + (lines.length - 1) * lh(), align = op.align || 'center';
    let by = op.valign === 'top' ? y0 + size * .8 : op.valign === 'bottom' ? y1 - (lines.length - 1) * lh() - size * .02 : y0 + (bh - total) / 2 + size * .8;
    const ax = align === 'left' ? x0 : align === 'right' ? x1 : (x0 + x1) / 2;
    x.textAlign = align; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    const fill = paint(x, op.fill ?? '#fff', [x0, by - size * .8, x1, by - size * .8 + total]);
    lines.forEach((l, i) => { const y = by + i * lh();
      x.save(); x.translate(ax, y); if (op.rotate) x.rotate(op.rotate * Math.PI / 180); if (op.lean) x.transform(1, 0, op.lean, 1, 0, 0);
      for (const s of [].concat(op.shadow || [])) { x.save(); x.shadowColor = s.colour; x.shadowBlur = (s.blur ?? .1) * size; x.shadowOffsetX = (s.x ?? 0) * size; x.shadowOffsetY = (s.y ?? 0) * size; x.fillStyle = s.colour; if (s.width) { x.strokeStyle = s.colour; x.lineWidth = s.width * size; x.strokeText(l, 0, 0); } x.fillText(l, 0, 0); x.restore(); }
      for (const s of [].concat(op.stroke || []).reverse()) { x.strokeStyle = s.colour; x.lineWidth = (s.width ?? .08) * size; x.strokeText(l, 0, 0); }
      x.fillStyle = fill; if (op.lean || op.rotate) { x.fillStyle = paint(x, op.fill ?? '#fff', [0, -size * .8, 0, total - size * .8 - i * lh()]); } x.fillText(l, 0, 0); x.restore(); });
    x.restore();
    return { size, lines: lines.length };
  }

  function image(x, op, img) {
    const [x0, y0, x1, y1] = op.box, bw = x1 - x0, bh = y1 - y0, r = img.width / img.height;
    let w = bw, h = bw / r; if (op.fit !== 'width' && h > bh) { h = bh; w = bh * r; }
    const al = op.align || 'center', X = al.includes('left') ? x0 : al.includes('right') ? x1 - w : x0 + (bw - w) / 2, Y = al.includes('top') ? y0 : al.includes('bottom') ? y1 - h : y0 + (bh - h) / 2;
    x.save(); if (op.opacity != null) x.globalAlpha = op.opacity; if (op.blend) x.globalCompositeOperation = op.blend;
    if (op.shadow) { x.shadowColor = op.shadow.colour; x.shadowBlur = (op.shadow.blur ?? .05) * h; }
    if (op.tint) { const t = H.canvas(img.width, img.height), tx = t.getContext('2d'); tx.drawImage(img, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = op.tint; tx.fillRect(0, 0, t.width, t.height); img = t; }
    x.drawImage(img, X, Y, w, h); x.restore();
  }

  const rrect = (x, x0, y0, w, h, q) => { x.beginPath(); x.moveTo(x0 + q, y0); x.arcTo(x0 + w, y0, x0 + w, y0 + h, q); x.arcTo(x0 + w, y0 + h, x0, y0 + h, q); x.arcTo(x0, y0 + h, x0, y0, q); x.arcTo(x0, y0, x0 + w, y0, q); x.closePath(); };
  function rect(x, op) {
    const [x0, y0, x1, y1] = op.box; rrect(x, x0, y0, x1 - x0, y1 - y0, op.radius ?? 0);
    if (op.fill) { x.fillStyle = paint(x, op.fill, op.box); x.fill(); }
    if (op.stroke) { x.strokeStyle = op.stroke.colour; x.lineWidth = op.stroke.width ?? 2; x.stroke(); }
  }

  // The standard English caution box in the Japanese yellow-headed frame (as on the SMT and Gradius Original backs).
  const CAUTION = 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.';
  function caution(x, op) {
    const [bx, by, x1, y1] = op.box, bw = x1 - bx, bh = y1 - by, u = bh / 19.6; // the frame is drawn in its own units
    rrect(x, bx, by, bw, bh, 1.6 * u); x.fillStyle = '#fff'; x.fill(); x.lineWidth = .5 * u; x.strokeStyle = '#14110c'; x.stroke();
    rrect(x, bx + .9 * u, by + .9 * u, bw - 1.8 * u, 4.6 * u, .9 * u); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = .25 * u; x.stroke();
    const tx = bx + bw / 2 - 8.5 * u, ty = by + 1.6 * u; x.beginPath(); x.moveTo(tx, ty + 3.4 * u); x.lineTo(tx + 1.95 * u, ty); x.lineTo(tx + 3.9 * u, ty + 3.4 * u); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = .32 * u; x.stroke();
    x.fillStyle = '#14110c'; x.font = `800 ${2.4 * u}px "Helvetica Neue",Helvetica,Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + 1.95 * u, ty + 2.15 * u);
    x.textAlign = 'left'; x.font = `800 ${3.1 * u}px "Helvetica Neue",Helvetica,Arial,sans-serif`; x.fillText('CAUTION', tx + 5.4 * u, by + 3.25 * u);
    x.font = `600 ${2.25 * u}px "Helvetica Neue",Helvetica,Arial,sans-serif`; x.textBaseline = 'top';
    wrap(x, op.text || CAUTION, bw - 4 * u).forEach((l, i) => x.fillText(l, bx + 2 * u, by + 6.9 * u + i * 3.05 * u));
  }

  // ---------- the disc: find the disc's edge on a white scan, crop it square ----------
  function findDisc(c) {
    const W = c.width, Ht = c.height, d = c.getContext('2d').getImageData(0, 0, W, Ht).data, isW = i => d[i * 4] > 225 && d[i * 4 + 1] > 225 && d[i * 4 + 2] > 225;
    let l = 0, r = W - 1, t = 0, b = Ht - 1; const my = Ht >> 1, mx = W >> 1;
    while (l < W && isW(my * W + l)) l++; while (r > 0 && isW(my * W + r)) r--; while (t < Ht && isW(t * W + mx)) t++; while (b > 0 && isW(b * W + mx)) b--;
    const cx = (l + r) / 2, cy = (t + b) / 2, R = (r - l + b - t) / 4; return [cx - R, cy - R, cx + R, cy + R];
  }

  // ---------- one output ----------
  async function build(spec, imgs, fontsReady) {
    await fontsReady;
    const src = imgs[spec.source], s = H.canvas(src.width, src.height), sx = s.getContext('2d'); sx.drawImage(src, 0, 0);
    const ops = (spec.ops || []).filter(o => !o.skip);
    for (const op of ops) if (op.op === 'lift') lift(s, op, imgs); else if (op.op === 'recolour') recolour(s, op); else if (op.op === 'patch') patch(s, op, imgs);
    if (spec.key) return { canvas: key(cropTo(s, spec.crop || [0, 0, s.width, s.height]), spec), boxes: [] };
    const crop = spec.crop === 'disc' ? findDisc(s) : spec.crop || [0, 0, s.width, s.height];
    const [cx0, cy0, cx1, cy1] = crop, cw = cx1 - cx0, ch = cy1 - cy0;
    // output size: [w] keeps the crop's shape; [w, h] in px; { mm: [w, h], dpi } for print panels
    let OW, OH; if (spec.size?.mm) { const k = (spec.size.dpi || 600) / 25.4; OW = Math.round(spec.size.mm[0] * k); OH = Math.round(spec.size.mm[1] * k); }
    else { OW = spec.size?.[0] || cw; OH = spec.size?.[1] || Math.round(ch * OW / cw); }
    const o = H.canvas(OW, OH), x = o.getContext('2d'); x.imageSmoothingQuality = 'high';
    // placement: the crop scaled to the output's width (or to `place.scale` of it), at `place.y` (fraction of the spare
    // height, default centred); any spare edge is filled by stretching the crop's outermost row or column
    const sc = (OW / cw) * (spec.place?.scale ?? 1), dw = cw * sc, dh = ch * sc, dx = (OW - dw) * (spec.place?.x ?? .5), dy = (OH - dh) * (spec.place?.y ?? .5);
    const e = H.canvas(s.width, s.height), ex = e.getContext('2d'); ex.filter = 'blur(6px)'; ex.drawImage(s, 0, 0);
    if (dy > 0) { x.drawImage(e, cx0, cy0 + 8, cw, 1, dx, 0, dw, dy + 1); x.drawImage(e, cx0, cy1 - 8, cw, 1, dx, dy + dh - 1, dw, OH - dy - dh + 1); }
    if (dx > 0) { x.drawImage(e, cx0 + 8, cy0, 1, ch, 0, Math.max(0, dy), dx + 1, Math.min(OH, dh)); x.drawImage(e, cx1 - 8, cy0, 1, ch, dx + dw - 1, Math.max(0, dy), OW - dx - dw + 1, Math.min(OH, dh)); }
    x.drawImage(s, cx0, cy0, cw, ch, dx, dy, dw, dh);
    // draw pass, in source pixels
    x.setTransform(sc, 0, 0, sc, dx - cx0 * sc, dy - cy0 * sc);
    for (const op of ops) {
      if (op.op === 'text') text(x, op);
      else if (op.op === 'image') { const im = imgs[op.src]; if (!im) throw new Error(`image ${op.id}: ${op.src} not loaded`); image(x, op, im); }
      else if (op.op === 'rect') rect(x, op);
      else if (op.op === 'gradient') rect(x, { box: op.box, fill: { stops: op.stops, dir: op.dir } });
      else if (op.op === 'caution') caution(x, op);
      else if (op.op === 'glow') glow(x, op);
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    return { canvas: o, crop, sc, dx, dy };
  }
  // glow: a soft airbrushed ellipse (the halo printed behind a title), `box`, `colour`, `alpha` (centre), `core` (0–1:
  // how far out the centre's strength holds before it fades to nothing at the box's edge)
  function glow(x, op) {
    const [x0, y0, x1, y1] = op.box, [r, g, b] = hex(op.colour || '#ffffff'), a = op.alpha ?? .8, k = op.core ?? .35;
    x.save(); x.translate((x0 + x1) / 2, (y0 + y1) / 2); x.scale((x1 - x0) / 2, (y1 - y0) / 2);
    const gr = x.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(${r},${g},${b},${a})`); gr.addColorStop(k, `rgba(${r},${g},${b},${a})`);
    gr.addColorStop(k + (1 - k) * .5, `rgba(${r},${g},${b},${a * .35})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 1, 0, Math.PI * 2); x.fill(); x.restore();
  }
  const cropTo = (c, [x0, y0, x1, y1]) => { const o = H.canvas(x1 - x0, y1 - y0); o.getContext('2d').drawImage(c, -x0, -y0); return o; };

  // ---------- the proof: the untouched source with every op's box drawn and labelled with its change id ----------
  // The PAL frame (scripts/recipe/frame.mjs) mapped from the piece's millimetres onto the source: what the trim cuts off
  // is darkened, and what the frame prints over the art (logo box, PAL bar, feature row, disc furniture) is a white
  // tint with its name, so a clash shows on the proof before anything is rendered.
  function drawFrame(x, fr, crop, k) {
    const { place: pl, r } = fr, iw = r.canvas.width, ih = r.canvas.height, s = Math.max(pl.w / iw, pl.h / ih) * pl.z;
    const ix0 = pl.x + (pl.w - iw * s) / 2 + pl.ox * (iw * s - pl.w) / 2, iy0 = pl.y + (pl.h - ih * s) / 2 + pl.oy * (ih * s - pl.h) / 2;
    const X = v => (crop[0] + ((v - ix0) / s - r.dx) / r.sc) * k, Y = v => (crop[1] + ((v - iy0) / s - r.dy) / r.sc) * k, L = v => v / s / r.sc * k;
    const shape = (o, rect) => { x.beginPath(); if (rect) x.rect(X(rect[0]), Y(rect[1]), L(rect[2]), L(rect[3])); else x.arc(X(o[0]), Y(o[1]), L(o[2]), 0, Math.PI * 2); };
    x.save(); x.beginPath(); x.rect(0, 0, x.canvas.width, x.canvas.height);
    if (fr.visible.rect) { const [a, b2, w, h] = fr.visible.rect; x.rect(X(a), Y(b2), L(w), L(h)); } else { const [cx, cy, rr] = fr.visible.circle; x.moveTo(X(cx) + L(rr), Y(cy)); x.arc(X(cx), Y(cy), L(rr), 0, Math.PI * 2); }
    x.fillStyle = 'rgba(0,0,0,.6)'; x.fill('evenodd');
    x.font = '700 15px Helvetica'; x.textBaseline = 'top';
    for (const sh of fr.shapes) {
      if (sh.line) { x.setLineDash([4, 4]); x.lineWidth = 1.5; x.strokeStyle = 'rgba(120,230,255,.9)'; shape(null, sh.line); x.stroke(); x.setLineDash([]); continue; }
      if (sh.ring) { x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.8)'; x.setLineDash([3, 3]); for (const rr of [sh.ring[2], sh.ring[3]]) { shape([sh.ring[0], sh.ring[1], rr]); x.stroke(); } x.setLineDash([]); continue; }
      shape(sh.circle, sh.rect); x.fillStyle = 'rgba(255,255,255,.3)'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke();
      const lx = sh.rect ? X(sh.rect[0]) + 3 : X(sh.circle[0]) - 30, ly = sh.rect ? Y(sh.rect[1]) + 3 : Y(sh.circle[1]) - 8;
      x.fillStyle = 'rgba(0,0,0,.7)'; x.fillRect(lx - 2, ly - 1, x.measureText(sh.label).width + 4, 17); x.fillStyle = '#fff'; x.fillText(sh.label, lx, ly);
    }
    x.restore();
  }

  function proof(spec, imgs, crop, frame) {
    const src = imgs[spec.source], k = src.width < 1200 ? 1200 / src.width : Math.min(1, 1600 / src.width), c = H.canvas(Math.round(src.width * k), Math.round(src.height * k)), x = c.getContext('2d');
    x.drawImage(src, 0, 0, c.width, c.height); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, ...crop.flatMap((v, i) => i < 2 ? [v] : []), crop[2] - crop[0], crop[3] - crop[1], crop[0] * k, crop[1] * k, (crop[2] - crop[0]) * k, (crop[3] - crop[1]) * k);
    if (frame) drawFrame(x, frame, crop, k); // under the op boxes, so their labels stay readable
    x.setLineDash([8, 6]); x.lineWidth = 2; x.strokeStyle = '#fff'; x.strokeRect(crop[0] * k, crop[1] * k, (crop[2] - crop[0]) * k, (crop[3] - crop[1]) * k); x.setLineDash([]);
    const col = { lift: '#ff3b6b', recolour: '#ff8a3b', text: '#3bd1ff', image: '#7dff5a', rect: '#ffd23b', gradient: '#ffd23b', caution: '#ffd23b' };
    for (const op of spec.ops || []) for (const [x0, y0, x1, y1] of op.rects || (op.box ? [op.box] : op.shape ? [op.shape.box] : [])) {
      x.strokeStyle = col[op.op] || '#fff'; x.lineWidth = 3; x.strokeRect(x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k);
      x.font = '700 18px Helvetica'; const t = `${op.id || ''} ${op.op}`; x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(x0 * k, y0 * k - 22, x.measureText(t).width + 8, 22); x.fillStyle = col[op.op] || '#fff'; x.fillText(t, x0 * k + 4, y0 * k - 5); }
    return c;
  }

  return { build, proof, inks };
})();
