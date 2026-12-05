// The "Original, in English" edition (games/shin-megami-tensei): Atlus's 2001 Japanese box as if Atlus had released it
// in PAL with only the words changed (research/shin-megami-tensei.md, Edition 1; Jake's pick, 6 December 2026).
// Everything goes to art/original/.
// front.png      the LaunchBox front (1,280 px) in the 123 x 103.5 mm window above the PAL band: the corner PlayStation
//                logo and the red 真・女神転生 lifted; SHIN MEGAMI TENSEI set in their place in red (Shippori Mincho B1
//                ExtraBold, leaning like the brush kanji), the kanji kept small beneath it, and ATLUS moved up into the
//                window's bottom right corner (it sat below the window's foot).
// atlus.png      the ATLUS logo keyed off the front, for the front, back and disc.
// back-panel.png the Japanese back (psxdc/hires-B-ALL.jpg) between its spines, without its legal column (the PAL right
//                column replaces it): 103 x 128 mm at 600 dpi, 3 mm bleed top and bottom. Every block of Japanese lettering
//                is lifted and set in English where it stood; the caution box re-set in English in its yellow frame; the
//                icons, address and memory-card notes lifted, and the foot darkened for the PAL feature row.
// disc-art.png   the Japanese disc (psxdc/hires-D-ALL.jpg, 640 px) at 1,400 px with its printed lettering lifted and the
//                title re-set as on the front: SHIN MEGAMI TENSEI large in black, the kanji small beneath.
// Translations: Claude, 6 December 2026, from the scans (ASSUMED until checked; see sources.md).
import { run } from './run.mjs';
await run({ F: 'launchbox/box-front-japan.jpg', L: 'launchbox/clear-logo-japan.png', B: 'psxdc/hires-B-ALL.jpg', D: 'psxdc/hires-D-ALL.jpg' }, async ({ F, L, B, D }, H) => {
  const R = {}, SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif', SERIF = 'SMT';
  { const ff = new FontFace(SERIF, `url(${FONT})`, { weight: '800' }); await ff.load(); document.fonts.add(ff); }
  const TITLE = 'SHIN MEGAMI TENSEI', LEAN = -.17;
  const lift = (x, W, Ht, rects, test, { grow = 2, grain = 6, soft = 2 } = {}) => {
    const id = x.getImageData(0, 0, W, Ht), d = id.data; let m = new Uint8Array(W * Ht);
    for (const [x0, y0, x1, y1] of rects) for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) { const i = y * W + X; if (test(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1; }
    if (grow) m = H.dil(m, W, Ht, grow);
    H.fill(d, W, Ht, m, { grain, soft }); x.putImageData(id, 0, 0);
  };
  const red = (r, g, b) => r > 110 && r > g * 1.7 && r > b * 1.7;
  const white = (r, g, b) => Math.min(r, g, b) > 140;
  const dark = (r, g, b) => Math.max(r, g, b) < 195 && b - r < 90;
  const all = () => true;
  // the English title, leaning like the brush kanji: right edge at rx, baseline at by, width w
  const title = (x, rx, by, w, fill, glow) => {
    x.save(); x.font = `800 100px ${SERIF}`; const k = w / x.measureText(TITLE).width, fs = 100 * k;
    x.translate(rx - w, by); x.transform(1, 0, LEAN, 1, 0, 0); x.font = `800 ${fs}px ${SERIF}`; x.textBaseline = 'alphabetic';
    if (glow) { x.shadowColor = glow; x.shadowBlur = fs * .28; }
    x.fillStyle = fill; x.fillText(TITLE, fs * .1, 0); x.restore(); return fs;
  };
  // the kanji logo recoloured to one ink, keeping its alpha
  const kanji = col => { const c = H.canvas(L.width, L.height), x = c.getContext('2d'); x.drawImage(L, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; };
  const wrap = (x, t, w) => { const out = []; let ln = ''; for (const wd of t.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); return out; };

  // ATLUS keyed off the front: blue letters with their white edge, on the dark green ground
  let AT; { const x0 = 935, y0 = 1180, w = 300, h = 110, c = H.canvas(w, h), x = c.getContext('2d'); x.drawImage(F, -x0, -y0);
    const id = x.getImageData(0, 0, w, h), d = id.data;
    for (let i = 0; i < w * h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], blue = (b - Math.max(r, g) - 25) / 45, wh = (Math.min(r, g, b) - 110) / 60;
      d[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, Math.max(blue, wh)))); }
    x.putImageData(id, 0, 0); AT = H.trim(c); R['original/atlus.png'] = AT.toDataURL('image/png'); }

  { // front: source 1280 x 1305; the window is source y 130 to 1207 (123 x 103.5 mm), out at 2000 px across
    const SW = F.width, SH = F.height, s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(F, 0, 0);
    lift(sx, SW, SH, [[1072, 18, 1268, 212]], all, { grow: 0, grain: 5, soft: 4 });          // PlayStation logo, top right
    lift(sx, SW, SH, [[1225, 0, SW, 330]], (r, g, b) => Math.min(r, g, b) > 120, { grow: 3, soft: 3 }); // white specks on the scan's right edge
    // 真・女神転生: found by its red, then lifted with a looser test so its soft edge goes too
    let kb; { const id = sx.getImageData(0, 0, SW, SH).data; let a = SW, b2 = SH, c2 = 0, d2 = 0;
      for (let y = 600; y < 1050; y++) for (let X = 250; X < SW; X++) { const i = (y * SW + X) * 4; if (red(id[i], id[i + 1], id[i + 2])) { a = Math.min(a, X); b2 = Math.min(b2, y); c2 = Math.max(c2, X); d2 = Math.max(d2, y); } }
      kb = [a, b2, c2, d2]; }
    lift(sx, SW, SH, [[kb[0] - 14, kb[1] - 14, kb[2] + 14, kb[3] + 14]], (r, g, b) => r > 70 && r > g * 1.3 && r > b * 1.3, { grow: 4, soft: 3 });
    lift(sx, SW, SH, [[925, 1172, 1245, 1300]], all, { grow: 0, grain: 5, soft: 4 });        // ATLUS (set again higher)
    const Y0 = 130, OW = 2000, k = OW / SW, OH = Math.round(OW * 103.5 / 123), o = H.canvas(OW, OH), x = o.getContext('2d');
    x.drawImage(s, 0, Y0, SW, OH / k, 0, 0, OW, OH);
    // title: across the kanji's place, right edge where the kanji ended, a little wider than it was
    const rx = (kb[2] + 8) * k, by = (kb[3] - .3 * (kb[3] - kb[1]) - Y0) * k, tw = (kb[2] - kb[0] + 40) * k;
    const fs = title(x, rx, by, tw, '#e3161d', 'rgba(0,0,0,.85)');
    { const g = x.createLinearGradient(0, by - fs * .75, 0, by); g.addColorStop(0, '#ff4a3c'); g.addColorStop(1, '#c20c12'); title(x, rx, by, tw, g, null); }
    // the kanji, small, right-aligned under the English
    { const kj = kanji('#e3161d'), w = tw * .36, h = w * L.height / L.width; x.save(); x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 10; x.drawImage(kj, rx - w - fs * .05, by + fs * .3, w, h); x.restore(); }
    // ATLUS in the bottom right corner, 3 mm in, at its printed size
    { const mm = OW / 123, w = AT.width * k * .95, h = AT.height * k * .95; x.drawImage(AT, OW - 3 * mm - w, OH - 3 * mm - h, w, h); }
    R['original/front.png'] = o.toDataURL('image/png');
  }

  { // back. Scan 1200 x 922: the back runs x 92-1090 between the spines; the lettering column we keep is x 92-870.
    // 922 px = the 122 mm trim height. Out: 600 dpi, 103 x 128 mm, trim from y 3 mm.
    const K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = c.getContext('2d');
    const X0 = 100, SPMM = 922 / 122, sc = K6 / SPMM, Y0 = 3 * K6, M = v => v * K6, TY = v => Y0 + v * K6;
    const SW = 870 - X0, SH = 922, s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(B, -X0, 0);
    const r = ([a, b, c2, d2]) => [a - X0, b, c2 - X0, d2];
    lift(sx, SW, SH, [r([100, 0, 113, SH])], white, { grow: 2, soft: 2 });                           // spine edge
    lift(sx, SW, SH, [r([100, 24, 262, 166])], all, { grow: 0, grain: 5, soft: 4 });                 // PlayStation box
    lift(sx, SW, SH, [r([255, 30, 652, 182])], white, { grow: 3, soft: 3 });                         // opening copy
    lift(sx, SW, SH, [r([470, 182, 778, 374])], white, { grow: 3, soft: 3 });                        // dream copy
    lift(sx, SW, SH, [r([150, 388, 852, 442])], red, { grow: 3, soft: 3 });                          // red headline
    lift(sx, SW, SH, [r([492, 444, 802, 642])], white, { grow: 3, soft: 3 });                        // download copy
    lift(sx, SW, SH, [r([318, 596, 486, 668])], white, { grow: 3, soft: 3 });                        // fiction note
    lift(sx, SW, SH, [r([484, 648, 870, 836])], all, { grow: 0, grain: 5, soft: 4 });                // URL, Atlus, address, notes
    lift(sx, SW, SH, [r([122, 672, 488, 832])], all, { grow: 0, grain: 5, soft: 4 });                // caution box
    lift(sx, SW, SH, [r([122, 830, 462, 884])], all, { grow: 0, grain: 5, soft: 4 });                // icons
    x.drawImage(s, 0, 22, SW, 1, 0, 0, SW * sc, Y0 + 22 * sc + 1);
    x.drawImage(s, 0, SH - 10, SW, 1, 0, Y0 + (SH - 10) * sc - 1, SW * sc, Ht);
    x.drawImage(s, SW - 1, 0, 1, SH, SW * sc - 1, Y0, W, SH * sc);
    x.drawImage(s, 0, 22, SW, SH - 32, 0, Y0 + 22 * sc, SW * sc, (SH - 32) * sc);
    { const g = x.createLinearGradient(0, TY(104), 0, Ht); g.addColorStop(0, 'rgba(6,8,8,0)'); g.addColorStop(.4, 'rgba(6,8,8,.8)'); g.addColorStop(1, 'rgba(6,8,8,.96)'); x.fillStyle = g; x.fillRect(0, TY(104), W, Ht); }
    const para = (t, X, Yb, w, fs, lh, { wt = 700, col = '#fff' } = {}) => { x.font = `${wt} ${M(fs)}px ${SANS}`; x.fillStyle = col; x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = M(.45);
      const ls = wrap(x, t, M(w)); ls.forEach((l, i) => x.fillText(l, M(X), TY(Yb) + i * M(lh))); x.shadowBlur = 0; return Yb + ls.length * lh; };
    x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    para('The Demon Summoning Program: call up demons and command them at will. Tokyo has become a world of demons, and a boy’s strange journey begins.', 21.5, 8.4, 50, 2.9, 3.8);
    para('The end of the century. Tokyo, capital of Japan. A boy who lives alone with his mother has a strange dream: a labyrinth in another dimension, a door that whispers, a young man nailed to a cross, a young man tormented by demons, a mysterious woman, and a strange, gentle rite…', 45, 30.4, 54, 2.55, 3.35);
    { // the headline, red, in the title face
      x.save(); x.font = `800 ${M(5.6)}px ${SERIF}`; { const f = Math.min(1, M(94) / x.measureText('Upon one boy, the demons descended.').width); x.font = `800 ${M(5.6) * f}px ${SERIF}`; } x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = '#120404'; x.lineWidth = M(.8);
      x.strokeText('Upon one boy, the demons descended.', M(51.5), TY(57.2)); x.fillStyle = '#e8161c'; x.fillText('Upon one boy, the demons descended.', M(51.5), TY(57.2)); x.restore(); }
    const yEnd = para('Waking from the strange dream, he hears of a murder in the park, and the city is in uproar. Then a message reaches him over his computer network. He downloads the program it carries, and it is the Demon Summoning Program, which lets him call demons to his side as allies, whenever he likes…', 45, 64.4, 54, 2.55, 3.35);
    para('All persons, places and organisations in this game are fictitious.', 55, yEnd + 1.8, 44, 1.85, 2.5, { wt: 500, col: '#d8dcd8' });
    { const w = M(26), h = w * AT.height / AT.width; x.drawImage(AT, M(72), TY(96.5), w, h); }
    // the caution box, in English, in the original's yellow-headed frame
    { const bx = M(4.4), by = TY(89.6), bw = M(47.6), bh = M(19.6), rad = M(1.6); const rr = (X0_, Y1, w, h, q) => { x.beginPath(); x.moveTo(X0_ + q, Y1); x.arcTo(X0_ + w, Y1, X0_ + w, Y1 + h, q); x.arcTo(X0_ + w, Y1 + h, X0_, Y1 + h, q); x.arcTo(X0_, Y1 + h, X0_, Y1, q); x.arcTo(X0_, Y1, X0_ + w, Y1, q); x.closePath(); };
      rr(bx, by, bw, bh, rad); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = M(.5); x.strokeStyle = '#14110c'; x.stroke();
      rr(bx + M(.9), by + M(.9), bw - M(1.8), M(4.6), M(.9)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = M(.25); x.stroke();
      const tx = bx + M(13.5), ty = by + M(1.6); x.beginPath(); x.moveTo(tx, ty + M(3.4)); x.lineTo(tx + M(1.95), ty); x.lineTo(tx + M(3.9), ty + M(3.4)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = M(.32); x.stroke();
      x.fillStyle = '#14110c'; x.font = `800 ${M(2.4)}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + M(1.95), ty + M(2.15));
      x.textAlign = 'left'; x.font = `800 ${M(3.1)}px ${SANS}`; x.fillText('CAUTION', tx + M(5.4), by + M(3.25));
      x.font = `600 ${M(2.25)}px ${SANS}`; x.textBaseline = 'top';
      wrap(x, 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.', bw - M(4)).forEach((l, i) => x.fillText(l, bx + M(2), by + M(6.9) + i * M(3.05)));
      x.textBaseline = 'alphabetic'; }
    R['original/back-panel.png'] = c.toDataURL('image/png');
  }

  { // disc: 640 px scan, lettering lifted at scan size, then up to 1400 px with the title set again
    const W = D.width, Ht = D.height, s = H.canvas(W, Ht), sx = s.getContext('2d'); sx.drawImage(D, 0, 0); const d = sx.getImageData(0, 0, W, Ht).data;
    const isW = i => d[i * 4] > 235 && d[i * 4 + 1] > 235 && d[i * 4 + 2] > 235;
    let l = 0, r2 = W - 1, t = 0, b = Ht - 1; const my = Ht >> 1, mx = W >> 1;
    while (l < W && isW(my * W + l)) l++; while (r2 > 0 && isW(my * W + r2)) r2--; while (t < Ht && isW(t * W + mx)) t++; while (b > 0 && isW(b * W + mx)) b--;
    const cx = (l + r2) / 2, cy = (t + b) / 2, R0 = (r2 - l + b - t) / 4, mmD = R0 / 60;                 // scan px per disc mm
    lift(sx, W, Ht, [[55, 277, 141, 360]], all, { grow: 0, grain: 4, soft: 3 });                          // PlayStation plate
    lift(sx, W, Ht, [[142, 272, 240, 366], [142, 364, 240, 440]], dark, { grow: 2, grain: 4, soft: 2 }); // legal, NTSC J, CD
    lift(sx, W, Ht, [[436, 294, 556, 332]], dark, { grow: 2, grain: 4, soft: 2 });                        // ATLUS (the PAL layout sets it)
    lift(sx, W, Ht, [[52, 366, 134, 394]], all, { grow: 0, grain: 4, soft: 3 });                          // NTSC J box
    lift(sx, W, Ht, [[110, 436, 572, 548]], dark, { grow: 2, grain: 4, soft: 2 });                        // 真・女神転生
    const N = 1400, o = H.canvas(N, N), x = o.getContext('2d'), k = N / 120; x.imageSmoothingQuality = 'high';
    x.drawImage(s, cx - R0, cy - R0, 2 * R0, 2 * R0, 0, 0, N, N);
    // title as on the front: English large where the kanji stood, kanji small beneath
    const tcx = 61, tw = 80, rx = (tcx + tw / 2) * k, by = 95 * k;
    const fs = title(x, rx, by, tw * k, '#101414', 'rgba(150,235,245,.9)');
    { const kj = kanji('#101414'), w = 34 * k, h = w * L.height / L.width; x.drawImage(kj, tcx * k - w / 2, by + fs * .32, w, h); }
    R['original/disc-art.png'] = o.toDataURL('image/png');
  }
  return R;
});
