// The "Original, in English" edition (games/gradius-gaiden-original): Konami's 1997 Japanese box as if Konami's European
// office had released it in PAL with only the words changed (research/gradius-gaiden.md, Second pass, Edition 1; Jake's
// pick, 6 December 2026). Everything goes to art/original/.
// front.png      Hashizume's key art (keyart/key-art.jpg) in the 123 x 103.5 mm window above the PAL band, framed as on
//                the Japanese front (psxdc/F-ALL.jpg): the clear logo (launchbox/03-clear-logo-japan.png) low and a
//                little right of centre at the Japanese size (89 mm), the Konami logo top right without its white plate
//                (konami.png, outlined), and the © line bottom left as printed. The SHOOTING GAME band gives way to the
//                PAL band; the corner PlayStation logo goes (the PAL logo box takes the top left).
// back-panel.png the Japanese back (psxdc/B-ALL.jpg) left of its legal column, 103 x 128 mm at 600 dpi (the PAL panel
//                left of the black right column, 3 mm bleed top and bottom): the scan at 0.93 of its size so all three
//                printed screenshots stay where they were; the Japanese lettering lifted and set in English where it
//                stood; the PlayStation box and the Japanese icon and address strip lifted; the caution box re-set in
//                English in its yellow frame, a little lower; the foot darkened for the PAL feature row and footer.
// disc-art.png   the Japanese disc's two-colour print rebuilt from the restored key art as in step 1, with the title logo
//                at the Japanese disc's size and place (84 mm wide, low on the disc, clear of the rim lettering).
// Translations: Claude, 6 December 2026, from the scans (ASSUMED until checked; see the edition's sources.md).
import { run } from './run.mjs';
await run({ K: 'keyart/key-art.jpg', KR: 'keyart/restored-soares.jpg', L: 'launchbox/03-clear-logo-japan.png', KO: 'konami.png', B: 'psxdc/B-ALL.jpg', D: 'psxdc/D-ALL.jpg' }, async ({ K, KR, L, KO, B, D }, H) => {
  const R = {}, SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif';
  const lift = (x, W, Ht, rects, test, { grow = 2, grain = 6, soft = 2 } = {}) => {
    const id = x.getImageData(0, 0, W, Ht), d = id.data; let m = new Uint8Array(W * Ht);
    for (const [x0, y0, x1, y1] of rects) for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) { const i = y * W + X; if (test(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1; }
    if (grow) m = H.dil(m, W, Ht, grow);
    H.fill(d, W, Ht, m, { grain, soft }); x.putImageData(id, 0, 0);
  };

  { // front, 2000 px across the 123 mm window (16.26 px/mm)
    const OW = 2000, OH = Math.round(OW * 103.5 / 123), mm = OW / 123, sh = K.width * 103.5 / 123, o = H.canvas(OW, OH), x = o.getContext('2d');
    x.drawImage(K, 0, 470, K.width, sh, 0, 0, OW, OH);
    // logo: 89 mm across (72%), centred 62.5 mm from the left, its foot 5 mm above the band, as on the Japanese front
    const lw = OW * .72, lh = lw * L.height / L.width, lx = OW * .508 - lw / 2, ly = OH - 5 * mm - lh;
    x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 18; x.drawImage(L, lx, ly, lw, lh); x.restore();
    // Konami top right, 16 mm across, 3 mm in from the top and right edges, no plate (DECISIONS.md)
    const kw = 16 * mm, kh = kw * KO.height / KO.width; x.drawImage(KO, OW - 3 * mm - kw, 3 * mm, kw, kh);
    // the © line as printed: two lines of white bold capitals, bottom left
    x.fillStyle = '#fff'; x.font = `700 ${1.85 * mm}px ${SANS}`; x.textBaseline = 'alphabetic'; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 4;
    x.fillText('©1997 KONAMI', 4 * mm, OH - 4.9 * mm); x.fillText('ALL RIGHTS RESERVED.', 4 * mm, OH - 2.6 * mm);
    R['original/front.png'] = o.toDataURL('image/png');
  }

  { // back. Scan: 11.73 px/mm (1384 px = 118 mm). Out: 600 dpi, 103 x 128 mm, trim from y 3 mm.
    const SP = 1384 / 118, S = .93, K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = c.getContext('2d');
    const sc = S * K6 / SP, Y0 = 3 * K6, M = v => v * K6, TY = v => Y0 + v * K6; // scan px -> out px; trim mm -> out px
    // 1. the scan's left part (x 0-1302) with its lettering lifted, at scan resolution
    const LW = 1302, LH = 1384, s = H.canvas(LW, LH), sx = s.getContext('2d'); sx.drawImage(B, 0, 0);
    const yellow = (r, g, b) => r > 170 && g > 140 && b < 130 && r - b > 70, white = (r, g, b) => Math.min(r, g, b) > 150;
    const ink = (r, g, b) => yellow(r, g, b) || white(r, g, b);
    lift(sx, LW, LH, [[20, 28, 420, 112]], white, { grow: 3 });                            // KONAMI wordmark (set again below)
    lift(sx, LW, LH, [[1072, 28, 1290, 226]], () => true, { grow: 0, grain: 5, soft: 4 });  // PlayStation box
    lift(sx, LW, LH, [[18, 126, 945, 372]], ink, { grow: 4, soft: 3 });                     // headline, furigana and copy
    lift(sx, LW, LH, [[640, 826, 1290, 1212]], ink, { grow: 4, soft: 3 });                  // bullets and developer line
    lift(sx, LW, LH, [[12, 940, 632, 1208]], () => true, { grow: 0, grain: 5, soft: 4 });   // caution box
    lift(sx, LW, LH, [[0, 1206, LW, LH]], () => true, { grow: 0, grain: 4, soft: 4 });      // icons, company and address
    // the wordmark keyed by brightness for setting again 3 mm further in (the scan's own sits on the fold)
    const kc = H.canvas(400, 84), kx = kc.getContext('2d'); kx.drawImage(B, -20, -28); { const id = kx.getImageData(0, 0, 400, 84), d = id.data;
      for (let i = 0; i < 400 * 84; i++) { const v = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); d[i * 4 + 3] = Math.max(0, Math.min(255, (v - 120) * 2.6)); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; } kx.putImageData(id, 0, 0); }
    // 2. onto the panel: the scan from trim y 0, edges stretched into the bleed and below its foot
    x.drawImage(s, 0, 0, LW, 1, 0, 0, LW * sc, Y0 + 1);
    x.drawImage(s, 0, LH - 1, LW, 1, 0, Y0 + LH * sc - 1, LW * sc, Ht);
    x.drawImage(s, 0, 0, LW, LH, 0, Y0, LW * sc, LH * sc);
    { const g = x.createLinearGradient(0, TY(94), 0, Ht); g.addColorStop(0, 'rgba(4,6,18,0)'); g.addColorStop(.35, 'rgba(4,6,18,.75)'); g.addColorStop(1, 'rgba(4,6,18,.95)'); x.fillStyle = g; x.fillRect(0, TY(94), W, Ht); }
    x.drawImage(kc, M(3), TY(2.6), 400 * sc, 84 * sc);
    // 3. English, set where the Japanese stood
    const outlined = (t, X, Yb, font, fill, edge, lw) => { x.font = font; x.lineJoin = 'round'; x.strokeStyle = edge; x.lineWidth = lw; x.strokeText(t, X, Yb); x.fillStyle = fill; x.fillText(t, X, Yb); };
    x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    outlined('Gradius is back.', M(2.6), TY(20.6), `900 ${M(10.4)}px ${SANS}`, '#ffe61e', '#14110c', M(1.1));
    x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = M(.5); x.fillStyle = '#fff'; x.font = `700 ${M(3.05)}px ${SANS}`;
    x.fillText('A treat for shooting fans, a thrill for first-timers.', M(2.6), TY(25.3));
    x.fillText('This is Gradius Gaiden on PlayStation!', M(2.6), TY(29.3)); x.shadowBlur = 0;
    // bullets, yellow with a dark edge as printed
    const BUL = ['Crystals that bend your laser, a black hole that swallows everything, an original boss rush: stages like nothing before.',
      'Now four barriers to choose from.', 'Gauge Edit: change the order of your power-ups however you like.', 'Choose from four fighters, each with its own weapons.'];
    { const bx = M(52), bw = M(48.5), fs = M(2.55), lh = M(3.35); let y = TY(70.2); x.font = `800 ${fs}px ${SANS}`;
      for (const t of BUL) { const words = t.split(' '), lines = []; let ln = ''; for (const w of words) { const tt = ln ? ln + ' ' + w : w; if (x.measureText(tt).width > bw - M(3.4)) { lines.push(ln); ln = w; } else ln = tt; } lines.push(ln);
        x.beginPath(); x.arc(bx + M(1.2), y - fs * .36, M(1.05), 0, 7); x.fillStyle = '#ffe61e'; x.strokeStyle = '#14110c'; x.lineWidth = M(.45); x.stroke(); x.fill();
        lines.forEach((l, i) => outlined(l, bx + M(3.4), y + i * lh, `800 ${fs}px ${SANS}`, '#ffe61e', '#14110c', M(.55))); y += lines.length * lh + M(1.3); }
      x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = M(.4); x.fillStyle = '#fff'; x.font = `700 ${M(1.95)}px ${SANS}`; x.textAlign = 'right'; x.fillText('Developed by Konami Computer Entertainment Tokyo', M(100.6), y + M(.6)); x.textAlign = 'left'; x.shadowBlur = 0; }
    // the caution box, in English, in the original's yellow frame
    { const bx = M(2.4), by = TY(82.5), bw = M(45), bh = M(20), r = M(1.6); const rr = (X0, Y1, w, h, rad) => { x.beginPath(); x.moveTo(X0 + rad, Y1); x.arcTo(X0 + w, Y1, X0 + w, Y1 + h, rad); x.arcTo(X0 + w, Y1 + h, X0, Y1 + h, rad); x.arcTo(X0, Y1 + h, X0, Y1, rad); x.arcTo(X0, Y1, X0 + w, Y1, rad); x.closePath(); };
      rr(bx, by, bw, bh, r); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = M(.5); x.strokeStyle = '#14110c'; x.stroke();
      rr(bx + M(.9), by + M(.9), bw - M(1.8), M(4.6), M(.9)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = M(.25); x.stroke();
      const tx = bx + M(13), ty = by + M(1.6); x.beginPath(); x.moveTo(tx, ty + M(3.4)); x.lineTo(tx + M(1.95), ty); x.lineTo(tx + M(3.9), ty + M(3.4)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = M(.32); x.stroke();
      x.fillStyle = '#14110c'; x.font = `800 ${M(2.4)}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + M(1.95), ty + M(2.15));
      x.textAlign = 'left'; x.font = `800 ${M(3.1)}px ${SANS}`; x.fillText('CAUTION', tx + M(5.4), by + M(3.25));
      const body = 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.';
      x.font = `600 ${M(2.25)}px ${SANS}`; x.textBaseline = 'top'; const words = body.split(' '), lines = []; let ln = '';
      for (const w of words) { const t = ln ? ln + ' ' + w : w; if (x.measureText(t).width > bw - M(4)) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln);
      lines.forEach((l, i) => x.fillText(l, bx + M(2), by + M(6.9) + i * M(3.05))); }
    R['original/back-panel.png'] = c.toDataURL('image/png');
  }

  { // disc: step 1's two-colour rebuild, with the logo as large and as low as the Japanese disc prints it
    const W = D.width, Ht = D.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(D, 0, 0); const d = x.getImageData(0, 0, W, Ht).data;
    const white = i => d[i * 4] > 235 && d[i * 4 + 1] > 235 && d[i * 4 + 2] > 235;
    let l = 0, r = W - 1, t = 0, b = Ht - 1; const my = Ht >> 1, mx = W >> 1;
    while (l < W && white(my * W + l)) l++; while (r > 0 && white(my * W + r)) r--; while (t < Ht && white(t * W + mx)) t++; while (b > 0 && white(b * W + mx)) b--;
    const cx = (l + r) / 2, cy = (t + b) / 2, R0 = (r - l + b - t) / 4, Y = (p, i) => .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2];
    const sY = [], sum = Array.from({ length: 256 }, () => [0, 0, 0, 0]);
    for (let y = Math.round(cy - R0 * .9); y < cy - R0 * .25; y++) for (let X = Math.round(cx - R0 * .9); X < cx + R0 * .9; X++) { if (Math.hypot(X - cx, y - cy) > R0 * .93) continue;
      const i = (y * W + X) * 4, v = Math.round(Y(d, i)); sY.push(v); const s2 = sum[v]; s2[0] += d[i]; s2[1] += d[i + 1]; s2[2] += d[i + 2]; s2[3]++; }
    sY.sort((p, q) => p - q);
    const lut = sum.map(s2 => s2[3] ? [s2[0] / s2[3], s2[1] / s2[3], s2[2] / s2[3]] : null);
    for (let v = 0; v < 256; v++) if (!lut[v]) { let a2 = v, b2 = v; while (a2 > 0 && !lut[a2]) a2--; while (b2 < 255 && !lut[b2]) b2++; lut[v] = lut[a2] && lut[b2] ? lut[a2].map((q, k) => (q + lut[b2][k]) / 2) : (lut[a2] || lut[b2]); }
    const N = 1400, o = H.canvas(N, N), ox = o.getContext('2d'), kw = KR.width, top = 936 - 8 * kw / 120;
    ox.drawImage(KR, 0, top, kw, kw, 0, 0, N, N); const od = ox.getImageData(0, 0, N, N), q = od.data;
    const kY = new Uint32Array(256); for (let i = 0; i < N * N; i++) kY[Math.round(Y(q, i * 4))]++;
    const map = new Uint8Array(256); let acc = 0; for (let v = 0; v < 256; v++) { acc += kY[v]; const qn = (acc - kY[v] / 2) / (N * N); map[v] = sY[Math.min(sY.length - 1, Math.floor(qn * sY.length))]; }
    for (let i = 0; i < N * N; i++) { const c2 = lut[map[Math.round(Y(q, i * 4))]]; q[i * 4] = c2[0]; q[i * 4 + 1] = c2[1]; q[i * 4 + 2] = c2[2]; }
    ox.putImageData(od, 0, 0);
    const lg = H.canvas(L.width, L.height), lx = lg.getContext('2d'); lx.drawImage(L, 0, 0); const li = lx.getImageData(0, 0, L.width, L.height), ld = li.data;
    const st = [[0, [38, 47, 120]], [.55, [88, 104, 204]], [1, [232, 232, 251]]];
    for (let i = 0; i < ld.length; i += 4) { const v = Math.max(ld[i], ld[i + 1], ld[i + 2]) / 255, j = v < st[1][0] ? 0 : 1, f = (v - st[j][0]) / (st[j + 1][0] - st[j][0]); for (let k = 0; k < 3; k++) ld[i + k] = st[j][1][k] + (st[j + 1][1][k] - st[j][1][k]) * f; }
    lx.putImageData(li, 0, 0); const k = N / 120, lw = 84 * k, lh = lw * L.height / L.width;
    ox.save(); ox.shadowColor = 'rgba(10,14,50,.6)'; ox.shadowBlur = 10; ox.drawImage(lg, 60.5 * k - lw / 2, 81.5 * k, lw, lh); ox.restore();
    R['original/disc-art.png'] = o.toDataURL('image/png');
  }
  return R;
});
