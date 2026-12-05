// The "Original, in English" edition (games/linda-cube-again-original): the 1997 Japanese pieces as if SCEE had released
// them in PAL, with only the words changed. Everything goes to art/original/.
// front.png    the front art (front.png from step 1, PlayStation logo already lifted) with the katakana captions
//              リンダキューブ / アゲイン lifted and LINDA CUBE / AGAIN set in their place.
// back-panel.png  the Japanese back (scans/jp-B.jpg) left of its legal strip, 103 x 128 mm (the PAL panel left of the
//              right column, with 3 mm bleed top and bottom): the PlayStation box becomes a black title tile, the vertical
//              tagline and the three scenario captions are set in English where the Japanese stood, the caution box is
//              re-set in English a little higher (the PAL feature row takes the foot), and the foot is darkened for it.
// disc-art.png the Japanese disc with its printed marks lifted, the silver Linda³ logo left where it was printed.
// booklet-cover.png  the whole Japanese front as the booklet's cover page, in English, without its serial.
// i1.png, i2.png  the two front-booklet pages: I-1 without the GARAGE banner (a Japanese web service), I-2 with English
//              captions over the logo, as on the front.
// Translations: Claude, 6 December 2026, from the scans (research/linda-cube-again.md, “Second pass”).
import { run } from './run.mjs';
await run({ JF: 'scans/jp-F.jpg', F: 'front.png', B: 'scans/jp-B.jpg', D: 'scans/jp-D.png', I1: 'psxdc/SCPS-10039-I-1.jpg', I2: 'psxdc/SCPS-10039-I-2.jpg' }, async ({ JF, F, B, D, I1, I2 }, H) => {
  let FE; const R = {}, SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif', SERIF = '"Hiragino Mincho ProN","Times New Roman",Georgia,serif';
  // mask every pixel in the rects that passes test(r,g,b), grown by grow px, then fill from around it
  const lift = (x, W, Ht, rects, test, { grow = 2, grain = 6, soft = 2 } = {}) => {
    const id = x.getImageData(0, 0, W, Ht), d = id.data; let m = new Uint8Array(W * Ht);
    for (const [x0, y0, x1, y1] of rects) for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) { const i = y * W + X; if (test(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1; }
    if (grow) m = H.dil(m, W, Ht, grow);
    H.fill(d, W, Ht, m, { grain, soft }); x.putImageData(id, 0, 0);
  };
  // Jake (6 December 2026): the front's red deepened to the disc's. Red ground (232, 73, 51) moves to (210, 43, 35),
  // in proportion to how red each pixel is, so the white handprints and the black logo stay as they are.
  const deepen = (x, W, Ht) => { const id = x.getImageData(0, 0, W, Ht), d = id.data;
    for (let i = 0; i < W * Ht; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], t = Math.max(0, Math.min(1.15, (r - Math.max(g, b)) / 165));
      d[i * 4] = r - 22 * t; d[i * 4 + 1] = g - 30 * t; d[i * 4 + 2] = b - 16 * t; } x.putImageData(id, 0, 0); };
  const dark = (r, g, b) => (r + g + b) / 3 < 115, white = min => (r, g, b) => Math.min(r, g, b) > min && Math.max(r, g, b) - Math.min(r, g, b) < 48;
  const spaced = (x, t, cx, y, ls) => { const ws = [...t].map(ch => x.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + ls * (t.length - 1); let px = cx - tot / 2; [...t].forEach((ch, i) => { x.fillText(ch, px, y); px += ws[i] + ls; }); };

  { // front: the captions sat at x 532-797 and 920-1100, y 618-672 of front.png (738-792 on the scan)
    const W = F.width, Ht = F.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(F, 0, 0);
    lift(x, W, Ht, [[530, 614, 800, 676], [918, 614, 1104, 676]], dark, { grow: 3 });
    x.fillStyle = '#211d22'; x.font = `500 32px ${SANS}`; x.textBaseline = 'alphabetic';
    spaced(x, 'LINDA CUBE', 676, 662, 8); spaced(x, 'AGAIN', 1012, 662, 8);
    deepen(x, W, Ht); FE = c; R['original/front.png'] = c.toDataURL('image/png');
  }

  { // the booklet's own cover page: the whole Japanese front, captions in English, the serial lifted (the logo stays, as
    // PAL booklet covers carried it)
    const W = JF.width, Ht = JF.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(JF, 0, 0);
    lift(x, W, Ht, [[530, 734, 800, 796], [918, 734, 1104, 796], [14, 1400, 270, 1468]], dark, { grow: 3 });
    x.fillStyle = '#211d22'; x.font = `500 32px ${SANS}`; x.textBaseline = 'alphabetic';
    spaced(x, 'LINDA CUBE', 676, 782, 8); spaced(x, 'AGAIN', 1012, 782, 8);
    deepen(x, W, Ht); R['original/booklet-cover.png'] = c.toDataURL('image/png');
  }

  { // back: 1227 x 1453 of the scan (x 37-1264) is the 103 x 122 mm trim; 36 px of edge are added top and bottom for bleed
    const SX = 37, W = 1227, PAD = 36, Ht = 1453 + PAD * 2, c = H.canvas(W, Ht), x = c.getContext('2d');
    x.drawImage(B, SX, 0, W, 1, 0, 0, W, PAD); x.drawImage(B, SX, 1452, W, 1, 0, Ht - PAD, W, PAD); x.drawImage(B, SX, 0, W, 1453, 0, PAD, W, 1453);
    const Y = v => v + PAD, Xs = v => v - SX;
    // lettering lifted off the art: the tagline, the two captions of Scenario A and the caption of Scenario C, and the
    // bottom row of icons (the PAL feature row replaces it)
    lift(x, W, Ht, [[Xs(648), Y(30), Xs(800), Y(1262)]], white(178), { grow: 4, soft: 3 });
    lift(x, W, Ht, [[Xs(505), Y(300), Xs(642), Y(785)], [0, Y(462), Xs(80), Y(850)]], white(160), { grow: 3 });
    lift(x, W, Ht, [[Xs(1092), Y(858), Xs(1262), Y(1352)]], white(186), { grow: 3 });
    lift(x, W, Ht, [[Xs(1020), Y(1100), Xs(1140), Y(1320)]], white(138), { grow: 5 });
    // the PlayStation box (x 8-213, y 29-223) becomes a red title tile with a white keyline, carrying the front's own
    // logo (already in English): the box's place and size, the game's own mark
    { const bx = 0, by = Y(29), bw = 213 - SX + 8, bh = 194; x.fillStyle = '#d8301f'; x.fillRect(bx, by, bw, bh); x.strokeStyle = '#f2f2f2'; x.lineWidth = 3; x.strokeRect(bx + 7, by + 7, bw - 14, bh - 14);
      // the logo keyed off the front by darkness, so only the black lettering comes across
      const lx0 = 255, ly0 = 612, lsw = 1000, lsh = 320, lc = H.canvas(lsw, lsh), lx = lc.getContext('2d'); lx.drawImage(FE, -lx0, -ly0);
      const li = lx.getImageData(0, 0, lsw, lsh); for (let i = 0; i < lsw * lsh; i++) { const v = (li.data[i * 4] + li.data[i * 4 + 1] + li.data[i * 4 + 2]) / 3; li.data[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (150 - v) / 70))); } lx.putImageData(li, 0, 0);
      const lw = bw - 26, lh = lw * lsh / lsw; x.drawImage(lc, bx + 13, by + (bh - lh) / 2, lw, lh); }
    // vertical lettering, read top to bottom as on PAL spines; lines step leftwards from the column's right edge
    const vert = (lines, xr, y0, font, fill, step, shadow = 0) => { x.save(); x.translate(xr, y0); x.rotate(Math.PI / 2); x.font = font; x.fillStyle = fill; x.textBaseline = 'top';
      if (shadow) { x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = shadow; } lines.forEach((l, i) => x.fillText(l, 0, i * step)); x.restore(); };
    vert(['For those who want', 'an RPG like nothing before.'], Xs(790), Y(70), `700 60px ${SANS}`, '#ffffff', 70, 6);
    vert(['Eight years until the end.', 'A story told in real time: the tension never lets up.'], Xs(618), Y(318), `600 25px ${SERIF}`, '#f4eeee', 34, 4);
    vert(['Experience a story crafted with care', 'and game balance second to none.'], 90, Y(600), `600 19.5px ${SERIF}`, '#f4eeee', 27, 4);
    vert(['Three parallel scenarios,', 'woven through with hidden threads.', 'Madness. Love and hate. The future.'], Xs(1258), Y(872), `600 24px ${SERIF}`, '#f4eeee', 34, 4);
    // the foot: the icon row lifted, then a dark fade so the PAL feature row and PAL box read
    lift(x, W, Ht, [[0, Y(1050), Xs(620), Ht]], () => true, { grow: 0, grain: 4, soft: 4 });
    { const g = x.createLinearGradient(0, Y(1250), 0, Ht); g.addColorStop(0, 'rgba(10,8,10,0)'); g.addColorStop(.45, 'rgba(10,8,10,.72)'); g.addColorStop(1, 'rgba(10,8,10,.94)'); x.fillStyle = g; x.fillRect(0, Y(1250), W, Ht - Y(1250)); }
    // the caution box, in English, in the original's yellow frame, raised clear of the feature row (top at 1,313)
    { const bx = 14, by = Y(1000), bw = 580, bh = 262, r = 16; const rr = (X0, Y0, w, h, rad) => { x.beginPath(); x.moveTo(X0 + rad, Y0); x.arcTo(X0 + w, Y0, X0 + w, Y0 + h, rad); x.arcTo(X0 + w, Y0 + h, X0, Y0 + h, rad); x.arcTo(X0, Y0 + h, X0, Y0, rad); x.arcTo(X0, Y0, X0 + w, Y0, rad); x.closePath(); };
      rr(bx, by, bw, bh, r); x.fillStyle = '#fbf6ea'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#161314'; x.stroke();
      rr(bx + 10, by + 10, bw - 20, 54, 9); x.fillStyle = '#f7d417'; x.fill(); x.lineWidth = 2.5; x.stroke();
      // warning triangle and heading
      const tx = bx + 150, ty = by + 18; x.beginPath(); x.moveTo(tx, ty + 38); x.lineTo(tx + 22, ty); x.lineTo(tx + 44, ty + 38); x.closePath(); x.fillStyle = '#fbf6ea'; x.fill(); x.lineWidth = 3.5; x.stroke();
      x.fillStyle = '#161314'; x.font = `800 27px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + 22, ty + 23);
      x.textAlign = 'left'; x.font = `800 34px ${SANS}`; x.fillText('CAUTION', tx + 64, by + 38);
      const body = 'Before use, please read this manual and the “Precautions” section of the PlayStation instruction manual. Young children should have a parent or guardian read them first. This game contains scenes of violence and grotesque imagery.';
      x.font = `600 21px ${SANS}`; x.textBaseline = 'top'; const words = body.split(' '), lines = []; let ln = '';
      for (const w of words) { const t = ln ? ln + ' ' + w : w; if (x.measureText(t).width > bw - 46) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln);
      lines.forEach((l, i) => x.fillText(l, bx + 23, by + 80 + i * 29)); }
    R['original/back-panel.png'] = c.toDataURL('image/png');
  }

  { // disc: as step 1, but the silver logo stays where it was printed (lower right) and is not masked
    const W = D.width, Ht = D.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.fillStyle = '#d42a22'; x.fillRect(0, 0, W, Ht); x.drawImage(D, 0, 0);
    const id = x.getImageData(0, 0, W, Ht), d = id.data, m = new Uint8Array(W * Ht), cx = W / 2, cy = Ht / 2, R0 = Math.min(W, Ht) / 2;
    for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { const i = y * W + X, r = Math.hypot(X - cx, y - cy);
      if (r > R0 * .975 || r < 248) { m[i] = 1; continue }
      if (X > 85 && X < 560 && y > 585 && y < 1030) m[i] = 1;          // logo box, legal text, NTSC J, compact disc
      if (X > 1030 && X < 1190 && y > 595 && y < 830) m[i] = 1;        // publisher logo
    }
    H.fill(d, W, Ht, m, { grain: 8, soft: 3 }); x.putImageData(id, 0, 0);
    const o = H.canvas(1400, 1400); o.getContext('2d').drawImage(c, 0, 0, W, Ht, 0, 0, 1400, 1400);
    R['original/disc-art.png'] = o.toDataURL('image/png');
  }

  { // I-1: the GARAGE banner and its caption (x 40-475, y 35-130) lifted off the red
    const W = I1.width, Ht = I1.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(I1, 0, 0);
    lift(x, W, Ht, [[34, 30, 482, 136]], () => true, { grow: 0, grain: 9, soft: 3 });
    R['original/i1.png'] = c.toDataURL('image/png');
  }
  { // I-2: the salmon katakana on the black band (x 330-585 and 695-850, y 75-120), set in English
    const W = I2.width, Ht = I2.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(I2, 0, 0);
    lift(x, W, Ht, [[326, 72, 590, 124], [692, 72, 854, 124]], (r, g, b) => r > 110 && r - b > 40, { grow: 3, grain: 4 });
    x.fillStyle = '#e8593f'; x.font = `500 33px ${SANS}`; x.textBaseline = 'alphabetic';
    spaced(x, 'LINDA CUBE', 457, 114, 8); spaced(x, 'AGAIN', 772, 114, 8);
    R['original/i2.png'] = c.toDataURL('image/png');
  }
  return R;
});
