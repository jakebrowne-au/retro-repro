// The front at twice the resolution (front-hires.png, 2770 × 2330), from the owner's 2818 px Japanese front
// (art/launchbox/box-front-japan.jpg), a matching title logo keyed off the 3247 px back (title-logo-jp-hires.png) and
// the back's boss-duel screenshot at that size (vs-duel.png, for the Option A back's VS panel).
// Steps 1 and 2 build the 1385 px front from the smaller scans; this lays the same logo removal over the sharp scan:
//  - the big scan is registered to scans/jp-F.jpg (measured: big = 2 × small − (27, −4), so it sits at (+11, −4) in
//    front-hires space, where the small front's crop starts 8 px in);
//  - front-clean.png (the sky rebuilt where the printed logo was) is scaled up, colour-matched to the big scan and
//    laid over it through front-fillmask.png, with fresh grain;
//  - the clean logo goes back on at 2×, where step 2 put it (x 624, 2120 wide, its foot at y 764).
// Skipped when either big scan is missing.
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const A = 'games/little-ralph/art/';
// scans/jp-B.jpg → scans/jp-B-hires.png: hi = s × lo + (ox, oy), measured by a least-squares search
const REG_B = { s: 1.995, ox: -138, oy: 6 };
if (!fs.existsSync(A + 'launchbox/box-front-japan.jpg') || !fs.existsSync(A + 'scans/jp-B-hires.png')) {
  console.log('  (no 2818 px front or 3247 px back: front-hires.png skipped)');
} else {
  await runIn(A, { big: 'launchbox/box-front-japan.jpg', back: 'scans/jp-B-hires.png', clean: 'front-clean.png', mask: 'front-fillmask.png' }, (async (I, H) => {
    const R = {}, REG = REG_B_PLACEHOLDER;
    // ---- 1. the title logo, keyed off the white back at 2× (as step 1 does at 1×) ----
    const LW = 2000, LH = 600, JH = 512;
    const lc = H.canvas(LW, LH), lx = lc.getContext('2d');
    lx.drawImage(I.back, REG.s * 330 + REG.ox, REG.s * 10 + REG.oy, REG.s * 1000, REG.s * 300, 0, 0, LW, LH);
    const li = lx.getImageData(0, 0, LW, LH), ld = li.data, al = new Float32Array(LW * LH);
    for (let i = 0; i < LW * LH; i++) {
      const mn = Math.min(ld[i * 4], ld[i * 4 + 1], ld[i * 4 + 2]); const a = Math.max(0, Math.min(1, (246 - mn) / 70)); al[i] = a;
      if (a > 0) for (let k = 0; k < 3; k++) ld[i * 4 + k] = Math.max(0, Math.min(255, (ld[i * 4 + k] - (1 - a) * 255) / a));
      ld[i * 4 + 3] = Math.round(a * 255);
    }
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if ((x < 120 && y > 460) || y >= JH) { ld[(y * LW + x) * 4 + 3] = 0; al[y * LW + x] = 0; }
    lx.putImageData(li, 0, 0);
    // light keyline: solid letters grown by 10 px, with the holes inside letters filled
    const solid = new Uint8Array(LW * LH); for (let i = 0; i < LW * LH; i++) solid[i] = al[i] > .55 ? 1 : 0;
    const ring = new Uint8Array(LW * LH); {
      const r = 10, offs = []; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) offs.push([dx, dy]);
      // grow by scanning only the edge pixels of the solid
      for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const i = y * LW + x; if (!solid[i]) continue;
        if (x > 0 && x < LW - 1 && y > 0 && y < LH - 1 && solid[i - 1] && solid[i + 1] && solid[i - LW] && solid[i + LW]) { ring[i] = 1; continue; }
        for (const [dx, dy] of offs) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < LW && yy >= 0 && yy < LH) ring[yy * LW + xx] = 1; } }
      const seen = new Uint8Array(LW * LH), st = []; for (let x = 0; x < LW; x++) st.push(x, (LH - 1) * LW + x); for (let y = 0; y < LH; y++) st.push(y * LW, y * LW + LW - 1);
      while (st.length) { const i = st.pop(); if (seen[i] || ring[i]) continue; seen[i] = 1; const x = i % LW, y = (i / LW) | 0; if (x > 0) st.push(i - 1); if (x < LW - 1) st.push(i + 1); if (y > 0) st.push(i - LW); if (y < LH - 1) st.push(i + LW); }
      for (let i = 0; i < LW * LH; i++) if (!seen[i] && ((i / LW) | 0) < JH - 8) ring[i] = 1;
    }
    const kc = H.canvas(LW, LH), kx = kc.getContext('2d'), ki = kx.createImageData(LW, LH);
    for (let i = 0; i < LW * LH; i++) { ki.data[i * 4] = ki.data[i * 4 + 1] = ki.data[i * 4 + 2] = 244; ki.data[i * 4 + 3] = ring[i] ? 255 : 0; } kx.putImageData(ki, 0, 0);
    const logo = H.canvas(LW, JH + 12), gx = logo.getContext('2d'); gx.filter = 'blur(1.6px)'; gx.drawImage(kc, 0, 0); gx.filter = 'none'; gx.drawImage(lc, 0, 0);
    R['title-logo-jp-hires.png'] = logo.toDataURL('image/png');
    // ---- the boss-duel screenshot from the back (Ralph at full size), for the back's VS panel: the frame the small scan
    // gives as (438, 714, 402 × 202) in scans/jp-B.jpg, mapped onto the big back and pulled in 6 px off its orange edge ----
    { const x0 = REG.s * 438 + REG.ox + 6, y0 = REG.s * 714 + REG.oy + 6, w = REG.s * 402 - 12, h = REG.s * 202 - 12, dc = H.canvas(Math.round(w), Math.round(h));
      dc.getContext('2d').drawImage(I.back, x0, y0, w, h, 0, 0, dc.width, dc.height); R['vs-duel.png'] = dc.toDataURL('image/png'); }
    // ---- 2. the front ----
    const W = 2770, Hh = 2330, fc = H.canvas(W, Hh), fx = fc.getContext('2d');
    // the big scan starts 11 px in: mirror its first columns into the gap
    fx.save(); fx.translate(22, 0); fx.scale(-1, 1); fx.drawImage(I.big, 0, 0, 12, I.big.height, 0, -4, 12, I.big.height); fx.restore();
    fx.drawImage(I.big, 11, -4);
    const up = H.canvas(W, Hh), ux = up.getContext('2d'); ux.imageSmoothingQuality = 'high'; ux.drawImage(I.clean, 0, 0, W, Hh);
    const mu = H.canvas(W, Hh), mx = mu.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.filter = 'blur(9px)'; mx.drawImage(I.mask, 0, 0, W, Hh); mx.filter = 'none';
    const fi = fx.getImageData(0, 0, W, Hh), fd = fi.data, ud = ux.getImageData(0, 0, W, Hh).data, md = mx.getImageData(0, 0, W, Hh).data;
    // the small front's fill fades out over the English line (y 766–880): there the big scan is sharp and needs nothing
    // taken off, so keep the fill above the old logo's foot only (feathered over 10 px), right of the PAL-box corner
    for (let y = 760; y < Hh; y++) { const f = Math.max(0, Math.min(1, (772 - y) / 10)); if (f >= 1) continue;
      for (let x = 540; x < W; x++) { const i = (y * W + x) * 4 + 3; md[i] = Math.round(md[i] * f); } }
    // the big scan runs redder and more saturated than the owner's scan the fill was made from: bring it to the small
    // scan's colour with a least-squares 3 × 4 colour matrix (fitted on a softened copy, where nothing was filled)
    const bl = H.canvas(W, Hh), bx = bl.getContext('2d'); bx.filter = 'blur(2px)'; bx.drawImage(fc, 0, 0); const bd = bx.getImageData(0, 0, W, Hh).data;
    const AtA = Array.from({ length: 4 }, () => new Float64Array(4)), Atb = [0, 1, 2].map(() => new Float64Array(4));
    for (let i = 0; i < W * Hh; i += 29) { if (md[i * 4 + 3] > 0) continue; const v = [bd[i * 4], bd[i * 4 + 1], bd[i * 4 + 2], 255];
      for (let r = 0; r < 4; r++) { for (let q = 0; q < 4; q++) AtA[r][q] += v[r] * v[q]; for (let k = 0; k < 3; k++) Atb[k][r] += v[r] * ud[i * 4 + k]; } }
    const solve = (A, b) => { const M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < 4; i++) { let p = i; for (let r = i + 1; r < 4; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]];
      for (let r = 0; r < 4; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let q = i; q < 5; q++) M[r][q] -= f * M[i][q]; } } return M.map((r, i) => r[4] / r[i]); };
    const mat = Atb.map(b => solve(AtA, b));
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < W * Hh; i++) { const r = fd[i * 4], g = fd[i * 4 + 1], b2 = fd[i * 4 + 2], t = md[i * 4 + 3] / 255, n = t ? (rnd() - .5) * 9 : 0;
      for (let k = 0; k < 3; k++) { const m = mat[k], v = m[0] * r + m[1] * g + m[2] * b2 + m[3] * 255; fd[i * 4 + k] = v * (1 - t) + (ud[i * 4 + k] + n) * t; } }
    // the fill is cut off level with the foot of the old logo (y 764), where the castle's light rays rise: carry the
    // rays up into the fill, fading out, so the cut doesn't show below the PAL bar (only left of the
    // English line, which starts at x 565 and would streak)
    { const ry = 792, ray = new Float32Array(W * 3); for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) { let v = 0, n = 0; for (let dx = -8; dx <= 8; dx++) { const xx = Math.min(W - 1, Math.max(0, x + dx)); for (let dy = 0; dy < 6; dy++) { v += fd[((ry + dy) * W + xx) * 4 + k]; n++; } } ray[x * 3 + k] = v / n; }
      for (let y = 600; y < ry; y++) { const w0 = Math.pow((y - 600) / (ry - 600), 1.6); for (let x = 0; x < W; x++) { const i = y * W + x, t = md[i * 4 + 3] / 255 * Math.max(0, Math.min(1, (560 - x) / 60)); if (!t) continue; const w = w0 * t;
        for (let k = 0; k < 3; k++) fd[i * 4 + k] = fd[i * 4 + k] * (1 - w) + ray[x * 3 + k] * w; } } }
    fx.putImageData(fi, 0, 0);
    const lw = 2120, lh = lw * logo.height / logo.width; fx.drawImage(logo, 624, 764 - lh, lw, lh);
    R['front-hires.png'] = fc.toDataURL('image/png');
    return R;
  }).toString().replace('REG_B_PLACEHOLDER', JSON.stringify(REG_B)));
}
