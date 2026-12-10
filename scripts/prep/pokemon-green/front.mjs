// Pokémon Green, “Original, in English” (games/pokemon-green/STATUS.md): the Japanese Pocket Monsters Green box
// (1996) as if Nintendo had put it out in PAL beside Red and Blue in 1999, with only the words changed.
// Writes games/pokemon-green/art/original/:
// logo.png   the English Pokémon logo with “Gotta catch ’em all!”, from the LaunchBox clear logo (its US-style
//            GREEN VERSION line dropped: the PAL boxes set the version in rounded type, which the renderer does)
// front.png  the Japanese front art (the 3DS Virtual Console card's scan, the same painting as the 1996 box at
//            1172 px): the corner labels lifted off the grey and green, the 緑 kanji lifted off its leaf, and
//            everything below the katakana logo's top rebuilt (the grey/green ground mirrored down from the top rows,
//            the roundel's white rim, green band and dark disc redrawn as circles), with the English logo where the
//            katakana logo stood.
// shot-1.png, shot-2.png  the 160 × 144 captures enlarged eight times without smoothing, so they print as pixels
// Scan coordinates are pixels of the 1172 × 1500 front (art/launchbox/front-japan-vc.jpg).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';

export const FILES = { F: 'launchbox/front-japan-vc.jpg', L: 'launchbox/clear-logo-english.png', S1: 'screens/title.png', S2: 'screens/trainer-card.png' };

export async function build() {
  const A = 'games/pokemon-green/art/';
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f} (see art/README.md).`);
  return runIn(A, FILES, async (I, H) => {
    const R = {}, ctx = c => c.getContext('2d', { willReadFrequently: true });
    // ---- logo: drop the components that start below the tagline (the GREEN VERSION line) ----
    const L = I.L, LW = L.width, LH = L.height, lc = H.canvas(LW, LH), lx = ctx(lc); lx.drawImage(L, 0, 0);
    // Solid cores (alpha ≥ 200) labelled; the cores that start below 0.82 of the height are the version line. Keep
    // the other cores and their soft edges (within 5 px), drop the rest.
    { const id = lx.getImageData(0, 0, LW, LH), d = id.data, N = LW * LH, lab = new Int32Array(N).fill(-1), drop = new Uint8Array(N), keep = new Uint8Array(N);
      for (let s0 = 0; s0 < N; s0++) { if (lab[s0] >= 0 || d[s0 * 4 + 3] < 200) continue; let y0 = 1e9; const st = [s0], px = []; lab[s0] = 1;
        while (st.length) { const i = st.pop(); px.push(i); y0 = Math.min(y0, (i / LW) | 0); const X = i % LW;
          for (const j of [X > 0 ? i - 1 : -1, X < LW - 1 ? i + 1 : -1, i - LW, i + LW]) if (j >= 0 && j < N && lab[j] < 0 && d[j * 4 + 3] >= 200) { lab[j] = 1; st.push(j); } }
        const tgt = y0 > LH * .82 ? drop : keep; for (const i of px) tgt[i] = 1; }
      const near = H.dil(keep, LW, LH, 5);
      for (let i = 0; i < N; i++) if (drop[i] || !near[i]) d[i * 4 + 3] = 0;
      lx.putImageData(id, 0, 0); }
    const LOGO = H.trim(lc); R['original/logo.png'] = LOGO.toDataURL('image/png');

    // ---- front ----
    const F = I.F, W = F.width, HH = F.height, c = H.canvas(W, HH), x = ctx(c); x.drawImage(F, 0, 0);
    const id = x.getImageData(0, 0, W, HH), d = id.data, N = W * HH, m = new Uint8Array(N);
    const rect = (x0, y0, x1, y1) => { for (let y = Math.round(y0 * HH); y < y1 * HH; y++) for (let X = Math.round(x0 * W); X < x1 * W; X++) m[y * W + X] = 1; };
    rect(.025, .012, .435, .07);   // NINTENDO 3DS (on the grey)
    // The Pokémon Company, Nintendo, ロールプレイング (on the green), kept off the roundel's rim
    for (let y = Math.round(.012 * HH); y < .192 * HH; y++) for (let X = Math.round(.6 * W); X < .99 * W; X++) if (Math.hypot(X - 582, y - 661) > 549) m[y * W + X] = 1;
    // The 緑 leaf badge (the Japanese version mark) goes: outside the roundel it is filled from the green ground,
    // inside it the rim, band and disc are redrawn with the lower half below.
    const LEAF = [.8, .455, .99, .62];
    { const med0 = (x0, y0, x1, y1) => { const ch = [[], [], []]; for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) { const i = (y * W + X) * 4; for (let q = 0; q < 3; q++) ch[q].push(d[i + q]); } return ch.map(v => (v.sort((a, b) => a - b), v[v.length >> 1])); };
      const WH = med0(44, 700, 58, 720), GR = med0(1062, 690, 1088, 720), DK = med0(130, 700, 200, 720), BG = med0(1130, 900, 1165, 1000); let sd = 5; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      // the leaf's shape: a disc round its body and a triangle for its tip
      const inLeaf = (X, y) => Math.hypot(X - 1060, y - 830) < 90 || (y > 690 && y < 800 && Math.abs(X - 1060) < (y - 690) * .8 + 12) || (y > 680 && y < 770 && Math.abs((X - 1075) - (y - 690) * .75) < 14);
      for (let y = Math.round(LEAF[1] * HH); y < LEAF[3] * HH; y++) for (let X = Math.round(LEAF[0] * W); X < LEAF[2] * W; X++) { if (!inLeaf(X, y)) continue; const r = Math.hypot(X - 582, y - 661), i = (y * W + X) * 4;
        const col = r > 543 ? BG : r >= 517 ? WH : r >= 475 ? GR : DK, n = (rn() - .5) * 8; for (let q = 0; q < 3; q++) d[i + q] = col[q] + n; } }
    H.fill(d, W, HH, m, { grain: 8, soft: 3 });
    // Below the katakana logo's top: the ground mirrored down from the clean top rows (keeps the zigzag and the paper
    // texture), then the roundel's lower half as circles. Centre and radii read off the scan.
    const Y0 = Math.round(.569 * HH), T = 112, src = new Uint8ClampedArray(d);
    for (let y = Y0; y < HH; y++) { const k = (y - Y0) % (2 * T), sy = k < T ? T - 1 - k : k - T;
      for (let X = 0; X < W; X++) { const i = (y * W + X) * 4, j = (sy * W + X) * 4; d[i] = src[j]; d[i + 1] = src[j + 1]; d[i + 2] = src[j + 2]; } }
    const med = (x0, y0, x1, y1) => { const ch = [[], [], []]; for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) { const i = (y * W + X) * 4; for (let q = 0; q < 3; q++) ch[q].push(src[i + q]); } return ch.map(v => (v.sort((a, b) => a - b), v[v.length >> 1])); };
    const CX = 582, CY = 661, RIM = [516, 543], BAND = 474, WHITE = med(44, 700, 58, 720), GREEN = med(70, 700, 100, 720), DARK = med(130, 700, 200, 720);
    let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let y = Y0; y < HH; y++) for (let X = 0; X < W; X++) { const r = Math.hypot(X - CX, y - CY); if (r > RIM[1] + 1.5) continue;
      const col = r >= RIM[0] ? WHITE : r >= BAND ? GREEN : DARK, a = Math.min(1, RIM[1] + 1.5 - r), i = (y * W + X) * 4, n = (rnd() - .5) * 8;
      const t = y >= Y0 ? a : 0; if (!t) continue; for (let q = 0; q < 3; q++) d[i + q] = d[i + q] * (1 - t) + (col[q] + n) * t; }
    // The katakana logo's tops that rise above the cut (purple fill, yellow edge): repainted in the disc's dark green.
    for (let y = Math.round(.55 * HH); y < Y0; y++) for (let X = Math.round(.06 * W); X < .95 * W; X++) { const i = (y * W + X) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      if ((r > g + 25 && b > g + 25) || (r > 170 && g > 150 && b < 120 && r - b > 80)) { const n = (rnd() - .5) * 8; d[i] = DARK[0] + n; d[i + 1] = DARK[1] + n; d[i + 2] = DARK[2] + n; } }
    // soft seam into the painting above
    for (let y = Y0; y < Y0 + 8; y++) { const t = (y - Y0) / 8; for (let X = 0; X < W; X++) { const i = (y * W + X) * 4; for (let q = 0; q < 3; q++) d[i + q] = src[i + q] * (1 - t) + d[i + q] * t; } }
    x.putImageData(id, 0, 0);
    // English logo where the katakana logo stood (its tagline under it, as POCKET MONSTERS was)
    const lw = W * .93, lh = lw * LOGO.height / LOGO.width; x.drawImage(LOGO, (W - lw) / 2, HH * .52, lw, lh);
    R['original/front.png'] = c.toDataURL('image/png');
    for (const [k, name] of [['S1', 'shot-1'], ['S2', 'shot-2']]) { const im = I[k], o = H.canvas(im.width * 8, im.height * 8), ox = ctx(o); ox.imageSmoothingEnabled = false; ox.drawImage(im, 0, 0, o.width, o.height); R[`original/${name}.png`] = o.toDataURL('image/png'); }
    return R;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) build().then(f => console.log('pokemon-green:', f.join(', ')));
