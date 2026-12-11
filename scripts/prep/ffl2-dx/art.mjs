// Final Fantasy Legend II DX: three box concepts, built from nothing but original procedural art (no franchise
// artwork, no logos, no characters from the game: the figures are generic silhouettes and the MAGI are generic gems).
//   ffl2-dx-tower  "The Climb": a pixel-art tower whose floors gain colour as it rises, on the original box's blue.
//   ffl2-dx-magi   "The Collection": a jeweller's case of faceted gems; the back is a tray of sockets to fill.
//   ffl2-dx-split  "Grey to Colour": one scene in the four greens of the original screen, with colour sweeping in.
// Each writes games/<slug>/art/original/{front,back-bg,side,end,badge-1..3}.png. Run: node scripts/prep/ffl2-dx/art.mjs [slug…]
// The headless page draws the whole scene at low resolution (index and shade buffers), then maps it through a palette,
// so the same scene can be shown in the monochrome screen palette and in colour.
import fs from 'fs';
import { chromium } from 'playwright';

const FONTS = [['Cinzel', 600, 'cinzel-latin-600-normal'], ['Cinzel', 800, 'cinzel-latin-800-normal'], ['Orbitron', 900, 'orbitron-latin-900-normal'], ['Orbitron', 700, 'orbitron-latin-700-normal'], ['Barlow Condensed', 800, 'barlow-condensed-latin-800-normal'], ['EB Garamond', 400, 'eb-garamond-latin-400-italic']];
const css = FONTS.map(([f, w, file]) => { const p = `fonts/open/${file}.woff2`; return fs.existsSync(p) ? `@font-face{font-family:'${f}';font-weight:${w};${/italic/.test(file) ? 'font-style:italic;' : ''}src:url(data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}) format('woff2')}` : ''; }).join('\n');

const page = () => {
  // ---------- tools ----------
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const noise = (() => { const r = seeded(91), g = Array.from({ length: 4096 }, () => r()); const at = (x, y) => g[((y & 63) << 6) | (x & 63)];
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      return mix(mix(at(xi, yi), at(xi + 1, yi), u), mix(at(xi, yi + 1), at(xi + 1, yi + 1), u), v); }; })();
  const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .3 + noise(x * 4.3, y * 4.3) * .15;

  // Ramps (dark to light), by hue id. Colour ramps for the colourised look; the monochrome look ignores hue.
  const RAMP = {
    sky: ['#0a0c34', '#1a2470', '#2c4fc0', '#58a0ee', '#a6dcf6', '#ffe6a0', '#fff6d4'],
    cloud: ['#1a1450', '#3b2a86', '#7a4aa8', '#d478b0', '#ffb39a', '#ffe9c0'],
    st0: ['#1c2030', '#3a4152', '#646d80', '#98a2b4', '#d2dae6'],
    st1: ['#06281c', '#0e5a3c', '#1c9a5a', '#58d27c', '#b8f4b0'],
    st2: ['#06303a', '#0a6a7c', '#14a8bc', '#5ae0e4', '#c0fbf2'],
    st3: ['#1c0c44', '#40228c', '#7a46d0', '#b88af2', '#e6ceff'],
    st4: ['#400a30', '#8a1c58', '#d03c80', '#f87eae', '#ffd0e0'],
    st5: ['#4a2400', '#9a5a08', '#e0a018', '#ffd23a', '#fff0a0'],
    win: ['#5a2800', '#c86a10', '#ffb02a', '#ffe070', '#fffbd0'],
    dark: ['#03041a', '#080c30', '#101850', '#1c2a78'],
    grass: ['#06281c', '#0e4a2a', '#1c7a3a', '#48b050', '#a0e070'],
    star: ['#7090ff', '#c0d0ff', '#ffffff'],
  };
  const HUES = Object.keys(RAMP), HID = Object.fromEntries(HUES.map((h, i) => [h, i]));
  const DMG = ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'].map(hex);
  const RAMP_RGB = Object.fromEntries(HUES.map(h => [h, RAMP[h].map(hex)]));

  // A scene is a pair of buffers, shade 0–1 and hue id, drawn with set().
  const Scene = (W, H) => { const L = new Float32Array(W * H), U = new Uint8Array(W * H);
    return { W, H, L, U, set(x, y, l, hue) { if (l !== l) throw new Error('NaN shade ' + hue + ' at ' + x + ',' + y); x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; L[y * W + x] = clamp(l); U[y * W + x] = HID[hue]; },
      rect(x, y, w, h, l, hue) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, l, hue); } }; };
  // Colour of one pixel: palette 'colour' (ramp by hue, dithered) or 'mono' (four greens, dithered).
  const paint = (S, x, y, mode) => { const i = y * S.W + x, l = S.L[i], t = BAYER[(y & 3) * 4 + (x & 3)];
    if (mode === 'mono') { const v = l * 3, f = Math.floor(v); return DMG[Math.min(3, f + (v - f > t ? 1 : 0))]; }
    const r = RAMP_RGB[HUES[S.U[i]]], v = l * (r.length - 1), f = Math.floor(v); return r[Math.min(r.length - 1, f + (v - f > t ? 1 : 0))]; };
  // Render a scene to a canvas at scale k, hard pixels. mask(x,y) returns 1 for colour, 0 for monochrome (or a fraction).
  const render = (S, k, mask) => { const lo = mk(S.W, S.H), c = lo.getContext('2d'), im = c.createImageData(S.W, S.H);
    for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) { const m = mask ? mask(x, y) : 1, col = paint(S, x, y, m >= .5 ? 'colour' : 'mono'), o = (y * S.W + x) * 4; im.data.set([col[0], col[1], col[2], 255], o); }
    c.putImageData(im, 0, 0); const big = mk(S.W * k, S.H * k), b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(lo, 0, 0, S.W * k, S.H * k); return big; };

  // ---------- scenes ----------
  const ditherSky = (S, glowX, glowY, glowR, base = .12, span = .5) => { for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) {
    const d = Math.hypot(x - glowX, (y - glowY) * 1.1), g = Math.pow(clamp(1 - d / glowR), 1.5), ang = Math.atan2(y - glowY, x - glowX), ray = Math.sin(ang * 14) > .55 ? .06 : 0;
    S.set(x, y, base + span * (1 - y / S.H) + .62 * g + ray * g * 1.6, 'sky'); } };
  const clouds = (S, y0, layers, tint = 1) => { const r = seeded(5); for (let n = 0; n < layers; n++) { const yy = y0 + n * (S.H - y0) / layers, ph = r() * 40, sc = .045 + n * .01, thick = 12 + n * 7;
    for (let x = 0; x < S.W; x++) { const top = yy + (fbm(x * sc + ph, n * 3.1) - .5) * 26; for (let y = Math.floor(top); y < Math.min(S.H, top + thick + n * 8); y++) {
      const depth = (y - top) / (thick + n * 8), lum = (.78 - depth * .55 - n * .06) * tint; S.set(x, y, lum + (noise(x * .3, y * .5) - .5) * .12, 'cloud'); } } } };
  const stars = (S, region, n, seed = 2) => { const r = seeded(seed); for (let i = 0; i < n; i++) { const x = r() * S.W, y = r() * S.H; if (region(x, y)) { S.set(x, y, .4 + r() * .6, 'star'); if (r() < .12) { S.set(x + 1, y, .5, 'star'); S.set(x - 1, y, .5, 'star'); S.set(x, y + 1, .5, 'star'); S.set(x, y - 1, .5, 'star'); } } } };
  const hero = (S, x, y, kind, K = 2) => { // generic silhouettes, lit on the right edge; K times the base size
    const D = (dx, dy, w, h, l = .18) => S.rect(x + dx * K, y + dy * K, w * K, h * K, l, 'dark'), R = (dx, dy) => S.rect(x + dx * K, y + dy * K, K, K, .95, 'win');
    if (kind === 0) { D(1, 0, 3, 3); D(0, 3, 5, 4); D(0, 7, 2, 3); D(3, 7, 2, 3); D(5, 3, 1, 6); R(5, 3); R(5, 4); } // a person with a blade
    if (kind === 1) { D(1, 0, 3, 3); D(0, 3, 5, 3); D(-1, 6, 7, 4); R(3, 1); D(-2, 4, 1, 5); }                      // a cloaked one
    if (kind === 2) { D(0, 2, 7, 4); D(1, 0, 1, 2); D(5, 0, 1, 2); D(0, 6, 2, 3); D(5, 6, 2, 3); D(7, 3, 2, 1); R(5, 3); } // a horned beast
    if (kind === 3) { D(1, 1, 4, 3); D(2, 0, 1, 1); D(0, 4, 6, 4); D(0, 8, 2, 2); D(4, 8, 2, 2); R(4, 2); R(2, 2); };    // a boxy machine
  };

  // The climb: a tower in a dawn sky, its floors changing hue as it rises.
  const sceneTower = () => { const W = 260, H = 320, S = Scene(W, H), cx = 130, crown = 128;
    ditherSky(S, cx, crown, 190);
    stars(S, (x, y) => y > 120 && Math.abs(x - cx) > 40, 70);
    // two far towers, hazy
    for (const [fx, top, hw] of [[34, 190, 9], [226, 204, 8], [70, 226, 6], [196, 232, 6]]) for (let y = top; y < H; y++) { const w = hw + (y - top) * .07; for (let x = fx - w; x <= fx + w; x++) S.set(x, y, .18 + .1 * (1 - Math.abs(x - fx) / w) + (y % 14 < 1 ? .06 : 0), 'st3'); }
    clouds(S, 214, 4, .95);
    // the tower
    const hwAt = y => mix(11, 56, Math.pow(clamp((y - crown) / (H - crown)), .82)), floors = [0, 1, 2, 3, 4, 5], nF = 6, fh = (H - 30 - crown - 22) / nF;
    for (let y = crown + 22; y < H; y++) { const hw = hwAt(y), f = clamp(Math.floor((H - 30 - y) / fh), 0, nF - 1), hue = ['st0', 'st0', 'st1', 'st2', 'st3', 'st5'][f] || 'st5';
      const hueUp = ['st0', 'st0', 'st1', 'st2', 'st3', 'st4'], hh = hueUp[f] || 'st0';
      for (let x = Math.floor(cx - hw); x <= cx + hw; x++) { const u = (x - cx) / hw, row = Math.floor(y / 5), brick = ((Math.floor((x + (row & 1) * 3) / 6)) + row) & 3;
        let l = .34 + .42 * Math.pow(clamp(1 - Math.abs(u)), .6) + (u > 0 ? -.04 : .03) * 0 + (brick === 0 ? .05 : brick === 1 ? -.04 : 0) + (y % 5 === 0 ? -.07 : 0) + .1 * clamp(1 - (y - crown) / 120);
        if (Math.abs(u) > .93) l -= .22; S.set(x, y, l, hh); } }
    // floor ring trims in gold, with a lit underside
    for (let f = 0; f <= nF; f++) { const y = Math.round(H - 30 - f * fh); for (let k = 0; k < 4; k++) { const yy = y + k, hw = hwAt(yy) + 3 + (k < 2 ? 1 : 0); for (let x = Math.floor(cx - hw); x <= cx + hw; x++) S.set(x, yy, k === 0 ? .85 : k === 3 ? .25 : .62 - Math.abs((x - cx) / hw) * .2, 'st5'); } }
    // windows
    for (let f = 0; f < nF; f++) { const y0 = Math.round(H - 30 - f * fh - fh * .62), hw = hwAt(y0 + 5); for (const u of [-.62, -.31, 0, .31, .62]) { const wx = Math.round(cx + u * hw - 1.5), ww = 3 + (hw > 40 ? 1 : 0), wh = 6 + (hw > 40 ? 2 : 0);
      S.rect(wx, y0, ww, wh, .86, 'win'); S.rect(wx + 1, y0 - 1, ww - 2, 1, .86, 'win'); S.rect(wx, y0, ww, 1, .6, 'win'); } }
    // spire and crown glow
    for (let y = crown - 26; y < crown + 22; y++) { const t = (y - (crown - 26)) / 48, hw = mix(1, 11, t * t) + (y > crown + 14 ? 2 : 0); for (let x = Math.floor(cx - hw); x <= cx + hw; x++) S.set(x, y, .5 + .4 * (1 - Math.abs(x - cx) / (hw + .5)), 'st5'); }
    for (let y = 0; y < crown - 26; y++) S.rect(cx - 1, y, 3, 1, .95 - y * .002, 'win');
    // foreground cliff and the four climbers
    for (let x = 0; x < W; x++) { const top = H - 24 + Math.sin(x * .11) * 3 + (noise(x * .08, 4) - .5) * 14 + Math.max(0, 52 - Math.abs(x - cx)) * -.18 + Math.max(0, Math.abs(x - cx) - 60) * .08;
      for (let y = Math.floor(top); y < H; y++) S.set(x, y, .12 + (y - top) * .012 + (noise(x * .4, y * .4) - .5) * .06, 'dark'); }
    [[70, 0], [96, 1], [122, 2], [152, 3]].forEach(([hx, k], i) => hero(S, hx, H - 44 - (i % 2) * 3, k));
    return S; };

  // The sky world: a big sun ring, floating islands, a far tower, the party on the near island.
  const sceneSky = () => { const W = 260, H = 320, S = Scene(W, H), sx = 178, sy = 78;
    ditherSky(S, sx, sy, 200, .16, .42);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - sx, y - sy); if (d < 46) S.set(x, y, .9 + (46 - d) / 200, 'sky'); if (Math.abs(d - 58) < 1.6) S.set(x, y, .95, 'sky'); if (Math.abs(d - 70) < .8) S.set(x, y, .85, 'sky'); }
    stars(S, (x, y) => y < 120 && Math.hypot(x - sx, y - sy) > 90, 50, 8);
    // far tower rising from the mist at the right
    for (let y = 120; y < 250; y++) { const hw = mix(3, 15, (y - 120) / 130); for (let x = Math.floor(222 - hw); x <= 222 + hw; x++) S.set(x, y, .3 + .25 * (1 - Math.abs(x - 222) / hw) + (y % 9 < 1 ? .1 : 0), 'st3'); }
    for (let y = 100; y < 122; y++) S.rect(221, y, 3, 1, .8, 'win');
    clouds(S, 205, 4, .9);
    // floating islands, with grass tops and rock undersides
    const island = (x0, y0, w, dep, seed) => { const r = seeded(seed); for (let x = 0; x < w; x++) { const u = (x - w / 2) / (w / 2), under = Math.round(dep * Math.pow(clamp(1 - u * u), .7) * (.75 + r() * .25));
      for (let y = 0; y < under; y++) S.set(x0 + x, y0 + 3 + y, .55 - y / dep * .4 + (noise(x * .5, y * .5) - .5) * .12, 'st0');
      for (let y = 0; y < 4; y++) S.set(x0 + x, y0 + y, .78 - y * .1 + (noise(x * .6, 1) - .5) * .1, 'grass'); } };
    island(14, 132, 74, 32, 3); island(112, 186, 50, 22, 4); island(52, 236, 120, 44, 6); island(150, 124, 34, 14, 7); island(8, 200, 36, 16, 9);
    [[58, 0], [80, 1], [102, 2], [126, 3]].forEach(([hx, k], i) => hero(S, hx, 208 - (i % 2), k));
    // a bridge of light between the near island and the far tower
    for (let t = 0; t < 1; t += .004) { const x = mix(172, 214, t), y = mix(232, 160, t) - Math.sin(t * Math.PI) * 18; S.set(x, y, .95, 'win'); S.set(x, y + 1, .6, 'win'); }
    return S; };

  // ---------- type ----------
  const tracked = (c, text, x, y, sp) => { // draw centred text with letter spacing
    const ws = [...text].map(ch => c.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let cx = x - tot / 2; const al = c.textAlign; c.textAlign = 'left';
    [...text].forEach((ch, i) => { c.fillText(ch, cx, y); cx += ws[i] + sp; }); c.textAlign = al; return tot; };
  const trackedStroke = (c, text, x, y, sp) => { const ws = [...text].map(ch => c.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let cx = x - tot / 2; [...text].forEach((ch, i) => { c.strokeText(ch, cx, y); cx += ws[i] + sp; }); };
  const goldFill = (c, y0, y1, cols = ['#fffbd8', '#ffe27a', '#f2a81c', '#a85a06', '#ffd860']) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col)); return g; };
  // The lockup: FINAL FANTASY / LEGEND II / DX, set (never traced) in Cinzel; gold with a deep outline.
  const lockup = (c0, cx, y, W, o = {}) => { const c = mk(c0.canvas.width, c0.canvas.height).getContext('2d'); const { out = '#0a1650', hi = true, dx = true, size = W * .205 } = o;
    c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'center'; c.lineJoin = 'round';
    c.font = `600 ${W * .048}px Cinzel`; const t1 = 'FINAL FANTASY', sp = W * .02; c.lineWidth = W * .014; c.strokeStyle = out; c.fillStyle = o.small || '#fff3c4'; trackedStroke(c, t1, cx, y, sp); tracked(c, t1, cx, y, sp);
    c.font = `800 ${size}px Cinzel`; const y2 = y + size * .95; c.lineWidth = size * .13; c.strokeStyle = out; c.strokeText('LEGEND', cx, y2); c.fillStyle = goldFill(c, y2 - size * .72, y2); c.fillText('LEGEND', cx, y2);
    if (hi) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(cx - W, y2 - size * .72, W * 2, size * .07); c.restore(); }
    c.lineWidth = size * .05; c.strokeStyle = 'rgba(255,248,214,.8)'; c.strokeText('LEGEND', cx, y2 - size * .02);
    c.font = `800 ${size * .62}px Cinzel`; const y3 = y2 + size * .62 + W * .022; c.lineWidth = size * .09; c.strokeStyle = out; c.strokeText('II', cx - (dx ? W * .09 : 0), y3); c.fillStyle = goldFill(c, y3 - size * .46, y3); c.fillText('II', cx - (dx ? W * .09 : 0), y3);
    if (dx) { const bx = cx + W * .105, by = y3 - size * .52, bw = W * .25, bh = size * .58; c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = W * .012; c.shadowOffsetY = W * .006;
      const g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#ff5a64'); g.addColorStop(1, '#a0102c'); c.fillStyle = g; c.beginPath(); c.moveTo(bx + bh * .3, by); c.lineTo(bx + bw, by); c.lineTo(bx + bw - bh * .3, by + bh); c.lineTo(bx, by + bh); c.closePath(); c.fill(); c.restore();
      c.lineWidth = W * .006; c.strokeStyle = '#ffe9a0'; c.beginPath(); c.moveTo(bx + bh * .3, by); c.lineTo(bx + bw, by); c.lineTo(bx + bw - bh * .3, by + bh); c.lineTo(bx, by + bh); c.closePath(); c.stroke();
      c.font = `800 ${bh * .74}px Cinzel`; c.fillStyle = '#fff6d4'; c.textBaseline = 'middle'; c.fillText('DX', bx + bw / 2, by + bh * .56); }
    c.restore(); c0.drawImage(c.canvas, 0, 0); return y3; };
  const ribbon = (c, cx, y, w, h, text, fill = ['#ff5a64', '#a0102c'], ink = '#fff6d4') => { c.save(); const x = cx - w / 2, n = h * .45;
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = h * .25; c.shadowOffsetY = h * .1; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, fill[0]); g.addColorStop(1, fill[1]); c.fillStyle = g;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w - n, y + h / 2); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x + n, y + h / 2); c.closePath(); c.fill(); c.shadowColor = 'transparent';
    c.lineWidth = h * .05; c.strokeStyle = 'rgba(255,233,160,.9)'; c.stroke(); c.fillStyle = ink; c.font = `800 ${h * .46}px Cinzel`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cx, y + h * .53, w - n * 2.4); c.restore(); };
  const glow = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

  // ---------- gems (generic faceted stones; not the game's artwork) ----------
  const gem = (c, cx, cy, r, hue, sat = 80, tilt = 0) => { c.save(); c.translate(cx, cy); c.rotate(tilt); const L = (l, a = 1) => `hsla(${hue} ${sat}% ${l}% / ${a})`;
    glow(c, 0, 0, r * 2.1, `hsla(${hue} 90% 65% / A)`, .55);
    const P = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)); c.closePath(); c.fillStyle = fill; c.fill(); };
    const T = [[-.55, -.62], [.55, -.62], [1, -.12], [0, 1], [-1, -.12]];
    P(T, L(32)); P([[-.55, -.62], [.55, -.62], [.28, -.12], [-.28, -.12]], L(70)); P([[-.55, -.62], [-.28, -.12], [-1, -.12]], L(52)); P([[.55, -.62], [1, -.12], [.28, -.12]], L(40));
    P([[-1, -.12], [-.28, -.12], [0, 1]], L(44)); P([[-.28, -.12], [.28, -.12], [0, 1]], L(60)); P([[.28, -.12], [1, -.12], [0, 1]], L(26));
    c.lineJoin = 'round'; c.lineWidth = r * .045; c.strokeStyle = L(88, .85); c.beginPath(); T.forEach(([x, y], i) => i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)); c.closePath(); c.stroke();
    c.strokeStyle = L(92, .5); c.lineWidth = r * .03; c.beginPath(); c.moveTo(-.28 * r, -.12 * r); c.lineTo(.28 * r, -.12 * r); c.stroke();
    // glint
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); const gx = -.3 * r, gy = -.4 * r, gs = r * .28; c.moveTo(gx, gy - gs); c.quadraticCurveTo(gx, gy, gx + gs, gy); c.quadraticCurveTo(gx, gy, gx, gy + gs); c.quadraticCurveTo(gx, gy, gx - gs, gy); c.quadraticCurveTo(gx, gy, gx, gy - gs); c.fill();
    c.restore(); };
  const frame = (c, x, y, w, h, r, col = '#ffd23a', col2 = '#8a4a06') => { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#fff3a8'); g.addColorStop(.4, col); g.addColorStop(1, col2);
    c.save(); c.lineJoin = 'round'; c.strokeStyle = g; c.lineWidth = Math.min(w, h) * .018; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); c.lineWidth = Math.min(w, h) * .006; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.roundRect(x + 14, y + 14, w - 28, h - 28, Math.max(0, r - 10)); c.stroke(); c.restore(); };
  const filigree = (c, x, y, s, flipX = 1, flipY = 1, col = '#e8b230') => { c.save(); c.translate(x, y); c.scale(flipX * s, flipY * s); c.strokeStyle = col; c.lineWidth = 2.2 / s * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(60, 0, 70, 40, 40, 56); c.bezierCurveTo(14, 70, -4, 46, 18, 36); c.bezierCurveTo(30, 30, 40, 40, 34, 46); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0, 60, 40, 70, 56, 40); c.bezierCurveTo(70, 14, 46, -4, 36, 18); c.bezierCurveTo(30, 30, 40, 40, 46, 34); c.stroke();
    c.beginPath(); c.arc(0, 0, 8, 0, 7); c.stroke(); c.fillStyle = col; for (const [px, py] of [[80, 4], [4, 80], [58, 58]]) { c.beginPath(); c.arc(px, py, 4, 0, 7); c.fill(); } c.restore(); };

  const R = {}, png = (c) => c.toDataURL('image/png');
  const GH = [210, 140, 48, 305, 18, 175, 95, 340]; // gem hues

  // ===================== TOWER =====================
  const tower = () => { const out = {}, S = sceneTower();
    // front 1300 × 1600
    { const c = mk(1300, 1600), x = c.getContext('2d'); x.drawImage(render(S, 5), 0, 0);
      glow(x, 650, 610, 560, 'rgba(255,236,160,A)', .34); glow(x, 650, 500, 130, 'rgba(255,255,255,A)', .7);
      // title block on a soft dark vignette so it reads over the sky
      const v = x.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, 'rgba(4,8,44,.7)'); v.addColorStop(1, 'rgba(4,8,44,0)'); x.fillStyle = v; x.fillRect(0, 0, 1300, 640);
      lockup(x, 650, 150, 1160, { out: '#0a1650' });
      ribbon(x, 650, 1448, 880, 84, 'NOW IN FULL COLOUR');
      // hairline card border
      x.strokeStyle = 'rgba(255,226,122,.85)'; x.lineWidth = 5; x.strokeRect(36, 36, 1228, 1528); x.strokeStyle = 'rgba(10,22,80,.8)'; x.lineWidth = 3; x.strokeRect(46, 46, 1208, 1508);
      out['front.png'] = png(c); }
    // back: night sky, dithered, with a tower elevation in the right column
    { const c = mk(1600, 1600), x = c.getContext('2d'), B = Scene(320, 320); ditherSky(B, 160, 330, 420, .02, .22); stars(B, () => true, 160, 4);
      for (let y = 0; y < 320; y++) for (let X = 0; X < 320; X++) { const i = y * 320 + X; B.L[i] *= .55; B.L[i] += y < 60 ? .0 : 0; }
      x.drawImage(render(B, 5), 0, 0);
      // elevation panel (right column x 0.74–0.97, y 0.12–0.76)
      const px = 1184, py = 192, pw = 368, ph = 1024; x.save(); x.beginPath(); x.roundRect(px, py, pw, ph, 18); x.clip();
      const sc = pw / 120; const t = render(S, 5); x.drawImage(t, 650 - 120 * 5 / 2 - 60, 160, 120 * 5 + 120, 1500 - 160, px - 20, py - 20, pw + 40, ph + 40); x.restore();
      frame(x, px, py, pw, ph, 18); x.fillStyle = '#fff3c4'; x.font = '800 30px Cinzel'; x.textAlign = 'center'; x.fillText('THE CLIMB', px + pw / 2, py + ph + 46);
      out['back-bg.png'] = png(c); }
    // side 300 × 1600: a column of the sky, tower floors at the foot
    { const c = mk(300, 1600), x = c.getContext('2d'), B = Scene(60, 320); ditherSky(B, 30, 330, 300, .02, .2); stars(B, () => true, 60, 12); for (let i = 0; i < B.L.length; i++) B.L[i] *= .5;
      for (let f = 0; f < 6; f++) { const y0 = 150 + f * 26; for (let y = y0; y < y0 + 22; y++) for (let X = 6; X < 54; X++) B.set(X, y, .35 + .35 * (1 - Math.abs(X - 30) / 24) + (y === y0 ? .2 : 0), ['st5', 'st4', 'st3', 'st2', 'st1', 'st0'][f]); for (const wx of [14, 28, 42]) B.rect(wx, y0 + 6, 3, 8, .85, 'win'); }
      x.drawImage(render(B, 5), 0, 0); out['side.png'] = png(c); }
    // end 1600 × 300: a strip of cloud tops under a glow
    { const c = mk(1600, 300), x = c.getContext('2d'), B = Scene(320, 60); ditherSky(B, 160, 70, 220, .1, .3); clouds(B, 22, 2, 1); x.drawImage(render(B, 5), 0, 0); const sg = x.createLinearGradient(380, 0, 700, 0); sg.addColorStop(0, 'rgba(4,10,50,0)'); sg.addColorStop(1, 'rgba(4,10,50,.82)'); x.fillStyle = sg; x.fillRect(380, 0, 1220, 300); out['end.png'] = png(c); }
    // badges: three pixel icons, upscaled
    for (let i = 0; i < 3; i++) { const B = Scene(16, 16), hs = ['st4', 'st5', 'st2'][i];
      for (let y = 0; y < 16; y++) for (let X = 0; X < 16; X++) { const d = Math.hypot(X - 7.5, y - 7.5); if (d < 7) B.set(X, y, .35 + (1 - d / 7) * .5 - (y > 9 ? .1 : 0), hs); if (Math.abs(d - 7.2) < .6) B.set(X, y, .1, 'dark'); }
      const lo = render(B, 1), c = mk(256, 256), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(lo, 0, 0, 256, 256); out[`badge-${i + 1}.png`] = png(c); }
    return out; };

  // ===================== MAGI =====================
  const magi = () => { const out = {};
    { const c = mk(1300, 1600), x = c.getContext('2d'); // deep blue velvet with a gold-edged case
      const g = x.createRadialGradient(650, 720, 80, 650, 800, 1100); g.addColorStop(0, '#2a56c8'); g.addColorStop(.45, '#14307f'); g.addColorStop(1, '#060f3c'); x.fillStyle = g; x.fillRect(0, 0, 1300, 1600);
      const r = seeded(77); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(255,255,255,${r() * .08})`; x.fillRect(r() * 1300, r() * 1600, 2, 2); }
      // radiating light behind the great stone
      x.save(); x.translate(650, 800); for (let i = 0; i < 28; i++) { x.rotate(Math.PI / 14); const rg = x.createLinearGradient(0, 0, 0, -900); rg.addColorStop(0, 'rgba(255,230,140,.22)'); rg.addColorStop(1, 'rgba(255,230,140,0)'); x.fillStyle = rg; x.beginPath(); x.moveTo(0, 0); x.lineTo(-22, -900); x.lineTo(22, -900); x.fill(); } x.restore();
      glow(x, 650, 800, 560, 'rgba(255,214,110,A)', .5);
      // satellite stones on orbit rings
      x.strokeStyle = 'rgba(255,226,140,.35)'; x.lineWidth = 3; for (const [rx, ry] of [[470, 300], [330, 210]]) { x.beginPath(); x.ellipse(650, 800, rx, ry, -.18, 0, 7); x.stroke(); }
      [[210, 690, 62, 0], [1080, 880, 58, 1], [330, 1010, 52, 2], [980, 640, 56, 3], [150, 930, 44, 4], [1130, 740, 44, 5], [420, 440, 46, 6], [800, 1070, 50, 7]].forEach(([gx, gy, gr, h], i) => gem(x, gx, gy, gr, GH[h], 82, (i % 2 ? 1 : -1) * .18));
      gem(x, 650, 800, 215, 205, 85, 0);
      // a heap of small stones at the foot of the case
      for (let i = 0; i < 70; i++) { const t = r(), gx = 90 + t * 1120, gy = 1280 + Math.abs(Math.sin(t * 6)) * 40 + r() * 120 - Math.sin(t * Math.PI) * 150, gr = 26 + r() * 22; gem(x, gx, gy, gr, GH[(r() * 8) | 0], 78, (r() - .5) * .8); }
      // sparkles
      for (let i = 0; i < 26; i++) { const sx = r() * 1200 + 50, sy = 380 + r() * 900, s = 8 + r() * 18; x.fillStyle = 'rgba(255,250,220,.9)'; x.beginPath(); x.moveTo(sx, sy - s); x.quadraticCurveTo(sx, sy, sx + s, sy); x.quadraticCurveTo(sx, sy, sx, sy + s); x.quadraticCurveTo(sx, sy, sx - s, sy); x.quadraticCurveTo(sx, sy, sx, sy - s); x.fill(); }
      // title cartouche
      const v = x.createLinearGradient(0, 0, 0, 600); v.addColorStop(0, 'rgba(3,8,40,.85)'); v.addColorStop(1, 'rgba(3,8,40,0)'); x.fillStyle = v; x.fillRect(0, 0, 1300, 600);
      lockup(x, 650, 150, 1160, { out: '#08124a' });
      frame(x, 40, 40, 1220, 1520, 34); for (const [fx, fy, a, b2] of [[70, 70, 1, 1], [1230, 70, -1, 1], [70, 1530, 1, -1], [1230, 1530, -1, -1]]) filigree(x, fx, fy, 1.0, a, b2);
      ribbon(x, 650, 1428, 880, 84, 'NOW IN FULL COLOUR', ['#ffd23a', '#c07a08'], '#14307f');
      out['front.png'] = png(c); }
    { const c = mk(1600, 1600), x = c.getContext('2d'); // cream parchment, gold corners
      x.fillStyle = '#f3e8cf'; x.fillRect(0, 0, 1600, 1600); const r = seeded(3); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(150,110,40,${r() * .05})`; x.fillRect(r() * 1600, r() * 1600, 3 + r() * 14, 2); }
      const g = x.createRadialGradient(800, 800, 300, 800, 800, 1200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(160,110,40,.2)'); x.fillStyle = g; x.fillRect(0, 0, 1600, 1600);
      x.save(); x.globalAlpha = .035; gem(x, 640, 800, 620, 215, 70); x.restore();
      frame(x, 30, 30, 1540, 1540, 26, '#c8921a', '#6e3e04'); for (const [fx, fy, a, b2] of [[56, 56, 1, 1], [1544, 56, -1, 1], [56, 1544, 1, -1], [1544, 1544, -1, -1]]) filigree(x, fx, fy, 1.1, a, b2, '#b5800f');
      // the tray: sockets to fill (right column x 0.74–0.97, y 0.12–0.76)
      const px = 1184, py = 192, pw = 368, ph = 1024; const tg = x.createLinearGradient(px, py, px, py + ph); tg.addColorStop(0, '#0e2a80'); tg.addColorStop(1, '#061448'); x.fillStyle = tg; x.beginPath(); x.roundRect(px, py, pw, ph, 20); x.fill(); frame(x, px, py, pw, ph, 20);
      x.fillStyle = '#ffe9a0'; x.font = '800 34px Cinzel'; x.textAlign = 'center'; x.fillText('COLLECT THEM ALL', px + pw / 2, py + 62, pw - 40);
      const cols = 3, rows = 6, cw = (pw - 60) / cols, chh = (ph - 130) / rows; let n = 0;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++, n++) { const gx = px + 30 + cw * (i + .5), gy = py + 100 + chh * (j + .5), rr = Math.min(cw, chh) * .36;
        x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.arc(gx, gy, rr * 1.12, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,214,110,.6)'; x.lineWidth = 3; x.stroke();
        if ((n * 7 + 3) % 5 < 3) gem(x, gx, gy, rr * .8, GH[n % 8], 82, 0); else { x.fillStyle = 'rgba(255,233,160,.35)'; x.font = '700 30px Cinzel'; x.fillText(String(n + 1).padStart(2, '0'), gx, gy + 11); } }
      out['back-bg.png'] = png(c); }
    { const c = mk(300, 1600), x = c.getContext('2d'); x.fillStyle = '#f3e8cf'; x.fillRect(0, 0, 300, 1600); const r = seeded(9); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(150,110,40,${r() * .05})`; x.fillRect(r() * 300, r() * 1600, 3 + r() * 10, 2); }
      frame(x, 14, 14, 272, 1572, 16, '#c8921a', '#6e3e04'); filigree(x, 34, 34, .7, 1, 1, '#b5800f'); filigree(x, 266, 1566, .7, -1, -1, '#b5800f');
      [[150, 880, 54, 0], [150, 1020, 46, 2], [150, 1150, 52, 4], [150, 1290, 44, 6], [150, 1430, 50, 1]].forEach(([gx, gy, gr, h]) => gem(x, gx, gy, gr, GH[h], 82)); out['side.png'] = png(c); }
    { const c = mk(1600, 300), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 1600, 0); g.addColorStop(0, '#0e2a80'); g.addColorStop(.5, '#1d46b0'); g.addColorStop(1, '#0e2a80'); x.fillStyle = g; x.fillRect(0, 0, 1600, 300);
      frame(x, 16, 16, 1568, 268, 16); for (let i = 0; i < 6; i++) { const sx = 470 + i * 220, sy = 150; x.fillStyle = 'rgba(255,233,160,.55)'; x.beginPath(); x.moveTo(sx, sy - 14); x.lineTo(sx + 10, sy); x.lineTo(sx, sy + 14); x.lineTo(sx - 10, sy); x.fill(); } out['end.png'] = png(c); }
    for (let i = 0; i < 3; i++) { const c = mk(256, 256), x = c.getContext('2d'); gem(x, 128, 122, 82, [205, 48, 340][i], 85); out[`badge-${i + 1}.png`] = png(c); }
    return out; };

  // ===================== SPLIT =====================
  const split = () => { const out = {}, S = sceneSky(), W = S.W, H = S.H;
    // the seam runs diagonally, up and to the right; colour is lower right. A dissolve of single pixels straddles it.
    const seam = (x, y) => (x / W) * .72 + (y / H) * .58 - .56, r = seeded(31), jit = new Float32Array(W * H).map(() => r());
    const mask = (x, y) => { const d = seam(x, y) + (noise(x * .13, y * .13) - .5) * .06, w = .035; return d > w ? 1 : d < -w ? 0 : (jit[y * W + x] < (d + w) / (2 * w) ? 1 : 0); };
    { const c = mk(1300, 1600), x = c.getContext('2d'); x.drawImage(render(S, 5, mask), 0, 0);
      // seam light: a thin bright line following the diagonal, and glow
      x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,244,190,.55)'; x.lineWidth = 6; x.beginPath(); for (let t = 0; t <= 1.001; t += .02) { const px = t * 1300; const py = ((.56 - (px / 1300) * .72) / .58) * 1600; t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
      x.lineWidth = 36; x.strokeStyle = 'rgba(255,214,120,.1)'; x.stroke(); x.restore();
      // title, set at low resolution so it pixelates, and coloured by the same seam
      const lo = mk(260, 320), lc = lo.getContext('2d'); lc.textAlign = 'center'; lc.textBaseline = 'alphabetic';
      const draw = (col) => { const a = mk(260, 320), ac = a.getContext('2d'); ac.textAlign = 'center'; ac.fillStyle = col.main; ac.font = '900 8px Orbitron'; ac.fillText('F I N A L   F A N T A S Y', 130, 22);
        ac.font = '900 40px Orbitron'; ac.fillText('LEGEND', 130, 62); ac.font = '900 34px Orbitron'; ac.fillText('II', 90, 98); ac.fillStyle = col.dx; ac.fillRect(120, 72, 70, 28); ac.fillStyle = col.dxInk; ac.font = '900 22px Orbitron'; ac.fillText('DX', 155, 96); return a; };
      const mono = draw({ main: '#0f380f', dx: '#0f380f', dxInk: '#9bbc0f' }), colr = draw({ main: '#ffd23a', dx: '#e02848', dxInk: '#fff6d4' });
      const mi = mono.getContext('2d').getImageData(0, 0, 260, 320), ci = colr.getContext('2d').getImageData(0, 0, 260, 320), oi = lc.createImageData(260, 320);
      for (let yy = 0; yy < 320; yy++) for (let xx = 0; xx < 260; xx++) { const i = (yy * 260 + xx) * 4, src = seam(xx, yy) > 0 ? ci : mi, a = src.data[i + 3] > 110 ? 255 : 0; oi.data.set([src.data[i], src.data[i + 1], src.data[i + 2], a], i); }
      // outline in a contrasting dark so it holds over both halves
      lc.putImageData(oi, 0, 0); const tl = mk(262, 322), tc = tl.getContext('2d'); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) { tc.drawImage(lo, dx + 1, dy + 1); } tc.globalCompositeOperation = 'source-in'; tc.fillStyle = '#071a30'; tc.fillRect(0, 0, 262, 322); tc.globalCompositeOperation = 'source-over'; tc.drawImage(lo, 1, 1);
      x.imageSmoothingEnabled = false; x.drawImage(tl, -5, -5, 262 * 5, 322 * 5);
      ribbon(x, 650, 1448, 880, 84, 'GREY TO COLOUR', ['#17a9c8', '#0a5c80'], '#effbff');
      x.strokeStyle = 'rgba(15,56,15,.9)'; x.lineWidth = 8; x.strokeRect(24, 24, 1252, 1552);
      out['front.png'] = png(c); }
    { const c = mk(1600, 1600), x = c.getContext('2d'); // monochrome plate, dither corners, a window onto the colour world
      const B = Scene(320, 320); for (let y = 0; y < 320; y++) for (let X = 0; X < 320; X++) { const edge = Math.min(X, y, 319 - X, 319 - y), cn = Math.hypot(Math.min(X, 319 - X), Math.min(y, 319 - y)); B.set(X, y, .78 + .18 * Math.max(0, 1 - cn / 120) - (edge < 3 ? .5 : 0) + (noise(X * .5, y * .5) - .5) * .04, 'sky'); }
      x.drawImage(render(B, 5, () => 0), 0, 0, 1600, 1600);
      // palette strip along the top-right: the four greens turning to colour
      const px = 1184, py = 192, pw = 368, ph = 1024; x.save(); x.beginPath(); x.roundRect(px, py, pw, ph, 12); x.clip();
      const win = render(S, 5, (X, Y) => seam(X, Y) > 0 ? 1 : 0); x.drawImage(win, 70 * 5, 0, 115 * 5, 1600, px, py, pw, ph); x.restore();
      x.strokeStyle = '#0f380f'; x.lineWidth = 12; x.beginPath(); x.roundRect(px, py, pw, ph, 12); x.stroke();
      const sw = ['#0f380f', '#306230', '#8bac0f', '#9bbc0f']; sw.forEach((s, i) => { x.fillStyle = s; x.fillRect(px + i * (pw / 4), py + ph + 26, pw / 4, 22); }); ['#2c4fc0', '#1c9a5a', '#ffd23a', '#e02848'].forEach((s, i) => { x.fillStyle = s; x.fillRect(px + i * (pw / 4), py + ph + 52, pw / 4, 22); });
      x.strokeStyle = '#0f380f'; x.lineWidth = 4; x.strokeRect(px, py + ph + 26, pw, 22); x.strokeRect(px, py + ph + 52, pw, 22);
      out['back-bg.png'] = png(c); }
    { const c = mk(300, 1600), x = c.getContext('2d'), B = Scene(60, 320); for (let y = 0; y < 320; y++) for (let X = 0; X < 60; X++) { const t = clamp((y - 150) / 170); B.set(X, y, .8 - t * .1, 'sky'); if (y > 150) { const l = .35 + .5 * (1 - Math.abs(X - 30) / 30); if ((X + y * 2) % 11 < 2 + t * 4) B.set(X, y, l * .8, ['st0', 'st1', 'st2', 'st3', 'st4', 'st5'][Math.min(5, Math.floor(t * 6))]); } }
      x.drawImage(render(B, 5, (X, Y) => Y > 150 + (X % 7) ? 1 : 0), 0, 0); out['side.png'] = png(c); }
    { const c = mk(1600, 300), x = c.getContext('2d'), B = Scene(320, 60); for (let y = 0; y < 60; y++) for (let X = 0; X < 320; X++) B.set(X, y, .5 + (noise(X * .1, y * .3) - .5) * .5, X < 110 ? 'st0' : X < 160 ? 'st1' : X < 210 ? 'st2' : X < 260 ? 'st5' : 'st4'); x.drawImage(render(B, 5, X => 0), 0, 0); const cc = render(B, 5, () => 1); x.drawImage(cc, 700, 0, 900, 300, 700, 0, 900, 300); const sg = x.createLinearGradient(380, 0, 700, 0); sg.addColorStop(0, 'rgba(4,20,10,0)'); sg.addColorStop(1, 'rgba(4,20,10,.8)'); x.fillStyle = sg; x.fillRect(380, 0, 1220, 300); out['end.png'] = png(c); }
    for (let i = 0; i < 3; i++) { const B = Scene(16, 16), hs = ['st2', 'st5', 'st4'][i]; for (let y = 0; y < 16; y++) for (let X = 0; X < 16; X++) { if (X > 1 && X < 14 && y > 1 && y < 14) B.set(X, y, .3 + ((X + y) % 2 ? .25 : .1) + (X > 8 ? .2 : 0), hs); if (X === 1 || X === 14 || y === 1 || y === 14) if (X >= 1 && X <= 14 && y >= 1 && y <= 14) B.set(X, y, .05, 'dark'); }
      const c = mk(256, 256), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(render(B, 1), 0, 0, 256, 256); out[`badge-${i + 1}.png`] = png(c); }
    return out; };

  return { tower, magi, split };
};

const wanted = process.argv.slice(2).length ? process.argv.slice(2) : ['tower', 'magi', 'split'];
const b = await chromium.launch(), p = await b.newPage();
await p.setContent(`<style>${css}</style><body>`);
await p.evaluate(() => Promise.all(['600 20px Cinzel', '800 20px Cinzel', '900 20px Orbitron', '700 20px Orbitron'].map(f => document.fonts.load(f))));
const SLUG = { tower: 'ffl2-dx-tower', magi: 'ffl2-dx-magi', split: 'ffl2-dx-split' };
for (const k of wanted) {
  const out = await p.evaluate(`(()=>{try{return (${page.toString()})()['${k}']()}catch(e){throw new Error(e.stack.split('\\n').slice(0,4).join(' | '))}})()`);
  const dir = `/Users/owner/Documents/claude/retro-repro/games/${SLUG[k]}/art/original/`; fs.mkdirSync(dir, { recursive: true });
  for (const [n, d] of Object.entries(out)) fs.writeFileSync(dir + n, Buffer.from(d.split(',')[1], 'base64'));
  console.log(k, Object.keys(out).join(' '));
}
await b.close();
