// The "Original, in English" edition (games/night-raid-original): Takumi's 2002 Japanese box as if a European publisher
// had released it in PAL with only the words changed (research/night-raid.md, Second pass, Edition 1; Jake's pick,
// 6 December 2026). Everything goes to art/original/.
// logo.png       the LaunchBox clear logo (launchbox/clear-logo.png, 2400 px) with the katakana line under it taken out
//                (the katakana hidden inside the letters stays: it is part of the mark).
// front.png      step 1's front.png (the Japanese front in the 123 x 103.5 mm window, its console logo gone), 2000 px
//                across, with the katakana line lifted and the clear logo laid exactly over the printed one (registered
//                on the letters' white cores), so the logo prints sharp.
// disc-art.png   step 1's disc-art.png with the katakana line under the title lifted, rebuilt along the print's slant.
// streaks.png    the front with the logo rebuilt away too: the back's ground and the manual's first half.
// nebula-cold.png the inlay's red nebula (step 2's nebula.png) turned cold: the manual's pages below zero.
// back-panel.png a new back in the front's look (the Japanese back's design is its vertical Japanese headline, so it
//                does not survive translation): 103 x 128 mm at 600 dpi (the PAL panel left of the black right column,
//                3 mm bleed top and bottom). The front's blue streaks as the ground, the logo large, then the Japanese
//                back's layout kept in English: two screenshots down each side with their captions as printed, and in
//                the centre, where the Japanese headline stood, the order from the obi's red EMERGENCY ORDER stamp,
//                set big. The tagline and a short blurb at the foot, above the renderer's feature row.
// Translations: Claude, 6 December 2026, from the scans (ASSUMED until checked; see the edition's sources.md).
import { run } from './run.mjs';
await run({ F: 'front.png', D: 'disc-art.png', L: 'launchbox/clear-logo.png', S2: 'psxdc/ss2.jpg', S9: 'psxdc/ss9.jpg', S7: 'psxdc/ss7.jpg', S12: 'psxdc/ss12.jpg', T: 'takumi.png', N: 'nebula.png' }, async ({ F, D, L, S2, S9, S7, S12, T, N }, H) => {
  const R = {}; let NL = null; // NL: the front without its logo, the back's ground
  const bright = (d, i) => Math.min(d[i], d[i + 1], d[i + 2]);
  const chroma = (d, i) => Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);

  // 1. the clear logo without its katakana line (bottom right, under RAID)
  const LW = L.width, LH = L.height, lg = H.canvas(LW, LH), lx = lg.getContext('2d'); lx.drawImage(L, 0, 0);
  { const id = lx.getImageData(0, 0, LW, LH), d = id.data, X0 = Math.round(LW * .555), Y0 = Math.round(LH * .855);
    for (let y = Y0; y < LH; y++) for (let X = X0; X < LW; X++) d[(y * LW + X) * 4 + 3] = 0;
    // feather the cut's top edge so no hard line shows in the glow
    for (let y = Y0 - 24; y < Y0; y++) for (let X = X0; X < LW; X++) { const i = (y * LW + X) * 4 + 3, t = (Y0 - y) / 24; d[i] = Math.round(d[i] * Math.min(1, t + (X < X0 + 24 ? 1 - (X - X0) / 24 : 0))); }
    lx.putImageData(id, 0, 0); }
  R['original/logo.png'] = lg.toDataURL('image/png');

  { // 2. front
    const SW = F.width, SH = F.height, s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(F, 0, 0);
    const id = sx.getImageData(0, 0, SW, SH), d = id.data, k = SW / 1422;
    // registration: the white cores of the printed letters against the clear logo's, matched at quarter size over a
    // range of scales and offsets (score: hits squared over the cells each side covers, so neither side can win by
    // growing over the bright streaks)
    const Q = 4, QW = Math.ceil(SW / Q), QH = Math.ceil(SH / Q), qs = new Uint8Array(QW * QH); let nS = 0;
    for (let y = Math.round(330 * k); y < 880 * k; y++) for (let X = Math.round(180 * k); X < 1290 * k; X++) { const i = (y * SW + X) * 4; if (bright(d, i) > 225 && chroma(d, i) < 45) { const j = ((y / Q) | 0) * QW + ((X / Q) | 0); if (!qs[j]) { qs[j] = 1; nS++; } } }
    const ld = lx.getImageData(0, 0, LW, LH).data, coreL = [];
    for (let y = 0; y < LH; y += 3) for (let X = 0; X < LW; X += 3) { const i = (y * LW + X) * 4; if (ld[i + 3] > 245 && bright(ld, i) > 235 && chroma(ld, i) < 40) coreL.push(X, y); }
    let lx0 = 1e9, lx1 = -1e9, ly0 = 1e9; for (let j = 0; j < coreL.length; j += 2) { lx0 = Math.min(lx0, coreL[j]); lx1 = Math.max(lx1, coreL[j]); ly0 = Math.min(ly0, coreL[j + 1]); }
    const stamp = new Uint32Array(QW * QH); let tick = 0;
    const score = (a, px, py) => { tick++; let hit = 0, cov = 0; for (let j = 0; j < coreL.length; j += 2) { const X = ((coreL[j] * a + px) / Q) | 0, y = ((coreL[j + 1] * a + py) / Q) | 0; if (X < 0 || y < 0 || X >= QW || y >= QH) continue; const q = y * QW + X; if (stamp[q] === tick) continue; stamp[q] = tick; cov++; if (qs[q]) hit++; } return cov ? hit * hit / (cov * nS) : 0; };
    // first guess from the printed logo's measured span (x 237–1232, top 395 on the 1422 px scan)
    let best = [0, 0, 0, 0];
    for (let a = (995 * k / (lx1 - lx0)) * .85; a < (995 * k / (lx1 - lx0)) * 1.15; a += .004 * k) { const gx = 237 * k - lx0 * a, gy = 395 * k - ly0 * a;
      for (let dx = -48; dx <= 48; dx += 8) for (let dy = -48; dy <= 48; dy += 8) { const v = score(a, gx + dx * k, gy + dy * k); if (v > best[0]) best = [v, a, gx + dx * k, gy + dy * k]; } }
    for (const [st, sst] of [[4, .002], [2, .001], [1, .0005], [.5, .00025]]) { const [, a0, x0, y0] = best;
      for (let da = -3; da <= 3; da++) for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) { const a = a0 + da * sst * k, v = score(a, x0 + dx * st, y0 + dy * st); if (v > best[0]) best = [v, a, x0 + dx * st, y0 + dy * st]; } }
    let [, sc, ox, oy] = best;
    // lift the katakana line: its white strokes and their dark edge, found against a blurred copy in its box under RAID,
    // replaced by the print a little way along the streaks' slant (down and to the left), so the texture carries on
    const m = new Uint8Array(SW * SH), kx0 = ox + LW * .555 * sc, ky0 = oy + LH * .855 * sc;
    const bc = H.canvas(SW, SH), bcx = bc.getContext('2d'); bcx.filter = 'blur(9px)'; bcx.drawImage(F, 0, 0); const bd = bcx.getImageData(0, 0, SW, SH).data;
    const x0 = Math.round(kx0 - 8), x1 = Math.min(SW, Math.round(ox + LW * sc + 12)), y0 = Math.max(0, Math.round(ky0 - 8)), y1 = Math.min(SH, Math.round(ky0 + LH * .16 * sc));
    for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) { const i = (y * SW + X) * 4, dv = bright(d, i) - bright(bd, i); if (bright(d, i) > 190 && chroma(d, i) < 70 && dv > 25) m[y * SW + X] = 1; }
    // rebuilt from the print around the strokes (the dilation takes in their dark edge)
    const mm = H.dil(m, SW, SH, 5), src = new Uint8ClampedArray(d); H.fill(d, SW, SH, mm, { grain: 4, soft: 2 });
    // and the halftone and streak grain put back from the print beside it (its detail over its own blur)
    const DX = Math.round(-470 * k), DY = Math.round(150 * k);
    for (let y = y0 - 8; y < y1 + 8; y++) for (let X = x0 - 8; X < x1 + 8; X++) { if (!mm[y * SW + X]) continue; const i = (y * SW + X) * 4, j = ((y + DY) * SW + X + DX) * 4;
      for (let q = 0; q < 3; q++) d[i + q] = Math.max(0, Math.min(255, d[i + q] + (src[j + q] - bd[j + q]) * .9)); }
    sx.putImageData(id, 0, 0);
    // the front with the logo itself rebuilt away too, for the back's ground (soft there, under a dark wash)
    { NL = H.canvas(SW, SH); const nx = NL.getContext('2d'); nx.drawImage(s, 0, 0); const nd = nx.getImageData(0, 0, SW, SH), q = nd.data, lm = new Uint8Array(SW * SH);
      for (let y = 0; y < SH; y++) for (let X = 0; X < SW; X++) { const u = Math.round((X - ox) / sc), v = Math.round((y - oy) / sc); if (u >= 0 && v >= 0 && u < LW && v < LH && ld[(v * LW + u) * 4 + 3] > 24) lm[y * SW + X] = 1; }
      H.fill(q, SW, SH, H.dil(lm, SW, SH, 6), { grain: 10, soft: 6 }); nx.putImageData(nd, 0, 0); }
    const OW = 2000, f = OW / SW, OH = Math.round(SH * f), o = H.canvas(OW, OH), x = o.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, OW, OH);
    x.drawImage(lg, ox * f, oy * f, LW * sc * f, LH * sc * f);
    // Takumi's mark bottom right, as on the Japanese front (whose own sits below the window, under the PAL band)
    { const mm = OW / 123, tw = 13 * mm, th = tw * T.height / T.width; x.save(); x.shadowColor = 'rgba(0,0,20,.55)'; x.shadowBlur = 6; x.drawImage(T, OW - 4 * mm - tw, OH - 3.5 * mm - th, tw, th); x.restore(); }
    R['original/front.png'] = o.toDataURL('image/png');
    R['original/streaks.png'] = NL.toDataURL('image/png');
  }

  { // 3. disc: the katakana line under the title, dark print on the silver, rebuilt along the print's slant
    const W = D.width, Ht = D.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(D, 0, 0);
    const id = x.getImageData(0, 0, W, Ht), d = id.data, k = W / 1462, m = new Uint8Array(W * Ht);
    const box = [565 * k, 1288 * k, 895 * k, 1368 * k];
    const bl = H.canvas(W, Ht), bx = bl.getContext('2d'); bx.filter = 'blur(8px)'; bx.drawImage(D, 0, 0); const bd = bx.getImageData(0, 0, W, Ht).data;
    for (let y = Math.round(box[1]); y < box[3]; y++) for (let X = Math.round(box[0]); X < box[2]; X++) { const i = (y * W + X) * 4; if (bright(bd, i) - bright(d, i) > 22) m[y * W + X] = 1; }
    H.fill(d, W, Ht, H.dil(m, W, Ht, 3), { grain: 10, soft: 2 }); x.putImageData(id, 0, 0);
    R['original/disc-art.png'] = c.toDataURL('image/png');
  }

  { // 4. back panel. Out: 600 dpi, 103 x 128 mm, trim from y 3 mm.
    const K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = c.getContext('2d');
    const M = v => v * K6, TY = v => M(3 + v);
    const COND = '"Avenir Next Condensed","Helvetica Neue",Arial,sans-serif', SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif';
    const LIME = '#efff8a', YEL = '#ffe600', RED = '#d8191f', INKD = '#05081c';
    // ground: the front's streaks without the logo (the right half of the art, where only speed lines run), mirrored so
    // they keep flowing in from the right, deepened towards the foot
    { const g = H.canvas(F.width, F.height), gx = g.getContext('2d'); gx.translate(F.width, 0); gx.scale(-1, 1); gx.drawImage(NL, 0, 0);
      const sx0 = F.width * .52, sw = F.width * .48, sh = sw * Ht / W; x.filter = 'blur(1.2px) saturate(1.1)';
      x.drawImage(g, F.width - sx0 - sw, 0, sw, Math.min(F.height, sh), 0, 0, W, Math.min(F.height, sh) * W / sw);
      x.filter = 'none';
      const v = x.createLinearGradient(0, 0, 0, Ht); v.addColorStop(0, 'rgba(5,8,28,.25)'); v.addColorStop(.3, 'rgba(5,8,28,.42)'); v.addColorStop(.72, 'rgba(5,8,28,.62)'); v.addColorStop(1, 'rgba(5,8,28,.9)');
      x.fillStyle = v; x.fillRect(0, 0, W, Ht); }
    // the logo, large, centred at the top
    { const lw = M(56), lh = lw * LH / LW; x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = M(1.2); x.drawImage(lg, (W - lw) / 2, TY(.8), lw, lh); x.restore(); }
    // screenshots: two down each side, framed as on the Japanese back, captions under them in yellow with a dark edge
    const outlined = (t, X, Yb, font, fill, edge, lw, align = 'left') => { x.font = font; x.textAlign = align; x.lineJoin = 'round'; x.strokeStyle = edge; x.lineWidth = lw; x.strokeText(t, X, Yb); x.fillStyle = fill; x.fillText(t, X, Yb); };
    const SH = [[S2, 'Cross fires the Hug Launcher!'], [S9, 'It attacks the enemy by itself!'], [S7, 'Astonishing chain blasts!'], [S12, 'Invincible once the chain ends!']];
    const sw = M(29.5), sh = sw * .75, colX = [M(3), W - M(3) - sw], rowY = [TY(32.5), TY(32.5 + sh / K6 + 6.2)];
    SH.forEach(([im, cap], i) => { const X = colX[i >> 1], Y = rowY[i & 1];
      x.fillStyle = '#e9ecff'; x.fillRect(X - M(.55), Y - M(.55), sw + M(1.1), sh + M(1.1)); x.drawImage(im, X, Y, sw, sh);
      outlined(cap, X + sw / 2, Y + sh + M(3.6), `800 ${M(2.25)}px ${SANS}`, YEL, INKD, M(.55), 'center'); });
    // the centre column: the red EMERGENCY ORDER stamp and the order, set where the Japanese headline stood
    { const cx = W / 2, cw = colX[1] - colX[0] - sw - M(3.2), top = rowY[0] + M(.5);
      x.save(); x.translate(cx, top + M(5.2)); x.rotate(-.045); const bw = cw, bh = M(10.2);
      x.fillStyle = 'rgba(255,250,240,.96)'; x.fillRect(-bw / 2, -bh / 2, bw, bh); x.strokeStyle = RED; x.lineWidth = M(.7); x.strokeRect(-bw / 2 + M(.8), -bh / 2 + M(.8), bw - M(1.6), bh - M(1.6));
      x.fillStyle = RED; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${M(3.5)}px ${COND}`;
      x.fillText('EMERGENCY', 0, -M(1.85)); x.fillText('ORDER', 0, M(2.05)); x.restore();
      const small = (t, y) => { x.save(); x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = M(.5); x.fillStyle = '#fff'; x.font = `italic 600 ${M(2.2)}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(t, cx, y); x.restore(); };
      const big = (t, y, s) => { x.font = `900 ${s}px ${COND}`; x.textBaseline = 'alphabetic'; x.save(); x.shadowColor = 'rgba(200,255,90,.75)'; x.shadowBlur = M(1.6); outlined(t, cx, y, `900 ${s}px ${COND}`, LIME, INKD, M(.7), 'center'); x.restore(); };
      let y = top + M(16.2);
      small('Board the life program', y); y += M(9.4); big('VECTOR.', y, M(9.6)); y += M(7.2);
      small('Destroy the mother computer', y); y += M(9.4); big('BATINBO.', y, M(9.6));
      y += M(6.6); x.fillStyle = '#fff'; x.font = `700 ${M(2.4)}px ${SANS}`; x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = M(.5);
      x.fillText('Chain-blast thrills!', cx, y); y += M(3.1); x.fillText('A new kind of shooter.', cx, y); x.shadowBlur = 0; }
    // foot: the Japanese back's headline as the tagline, then a short blurb
    { const y0 = rowY[1] + sh + M(7.4); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      outlined('Wings with a will of their own', W / 2, y0, `italic 800 ${M(4.2)}px ${COND}`, '#fff', INKD, M(.6), 'center');
      const body = 'AD 3309. The machines rule the Earth from Batinbo, the mother computer at the South Pole, and mankind is gone. Fire your own wings with the Hug Launcher and they hunt the enemy down, blast after blast. The arcade favourite from the makers of Giga Wing, with a new Score Attack mode.';
      x.font = `500 ${M(2.3)}px ${SANS}`; const words = body.split(' '), lines = []; let ln = ''; const bw = W - M(10);
      for (const w of words) { const t = ln ? ln + ' ' + w : w; if (x.measureText(t).width > bw) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln);
      x.fillStyle = '#e6e9ff'; x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = M(.4); lines.forEach((l, i) => x.fillText(l, W / 2, y0 + M(4.4) + i * M(3.15))); x.shadowBlur = 0; }
    R['original/back-panel.png'] = c.toDataURL('image/png');
  }
  { // 5. the manual's grounds: the inlay's red nebula turned cold for the pages below zero
    const c = H.canvas(N.width, N.height), x = c.getContext('2d'); x.filter = 'hue-rotate(180deg) saturate(.85) brightness(.85)'; x.drawImage(N, 0, 0);
    R['original/nebula-cold.png'] = c.toDataURL('image/png'); }
  return R;
});
