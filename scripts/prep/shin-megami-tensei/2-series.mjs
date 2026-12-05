// The “Original, in English” editions of Shin Megami Tensei II and if…, as a set with games/shin-megami-tensei (Jake,
// 6 December 2026: “proceed with II and then if”). Same treatment as 1-original.mjs: the Japanese front with its red kanji
// lifted and the English title set in its place (Shippori Mincho B1 ExtraBold, leaning like the brush), the kanji cut from
// the front itself and kept small beneath; ATLUS keyed off the front and moved into the window; the Japanese back between
// its spines, without its legal column, with every block of Japanese lettering lifted and set in English where it stood;
// the disc with its lettering lifted and the title set again. Per-game numbers are in GAMES below (scan pixels).
// Writes games/shin-megami-tensei-<ii|if>/art/original/{front,back-panel,disc-art,atlus}.png.
// Translations: Claude, 6 December 2026, from the scans (ASSUMED until checked; see each game's sources.md).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const FONT = 'data:font/woff2;base64,' + fs.readFileSync('fonts/open/shippori-mincho-b1-latin-800-normal.woff2').toString('base64');

const GAMES = {
  ii: {
    title: 'SHIN MEGAMI TENSEI II', light: true,
    front: { y0: 130, ps: [960, 0, 1200, 200], atlus: [925, 1078, 1198, 1182], scanRed: [300, 600, 1190, 860] },
    back: { x0: 100, x1: 870, ink: 'dark', col: '#17170f', glow: 'rgba(255,255,240,.85)',
      lifts: [['all', 110, 25, 250, 160], ['ink', 245, 25, 845, 84], ['all', 245, 84, 850, 134], ['ink', 135, 160, 862, 335], ['red', 135, 335, 862, 415], ['ink', 135, 408, 785, 510], ['all', 478, 640, 870, 834], ['all', 110, 666, 480, 824], ['all', 105, 822, 470, 880]],
      copy: [
        { t: 'Hawk, a boy who has lost his memory. Wielding the Demon Summoning Program, he wanders TOKYO Millennium, the city the Messians rule.', x: 20.5, y: 6.4, w: 78, s: 3.05, lh: 3.95 },
        { t: 'TOKYO Millennium: the great city once called Tokyo, a city of the Messian faith, which gathers believers by proclaiming that the Saviour will soon come. Yet neither saviour nor god has appeared. The Center, the body that rules the Millennium. The Temple Knights, the Center’s own elite, with the powers of police. The ordinary citizens allowed to live within the Millennium. And Valhalla, the most prosperous quarter of TOKYO Millennium.', x: 5.4, y: 24.4, w: 94, s: 2.55, lh: 3.3 },
        { t: 'Today, as every day, men fight to the death and the crowds roar. Lately a warrior called Hawk has appeared like a comet, and the crowd marvels at his strength. He wins fight after fight and drives them wilder still. But no one knows who he is or where he came from. Not even Hawk himself…', x: 5.4, y: 58.4, w: 90, s: 2.55, lh: 3.3 },
      ],
      head: { t: 'At twilight, God falls.', x: 5, y: 53.4, s: 8.4 }, atlus: [76, 97.6, 23], caution: [2.6, 89.2], footY: 108 },
    disc: { lifts: [['all', 54, 273, 139, 355], ['all', 140, 268, 230, 358], ['all', 54, 367, 128, 387], ['all', 140, 358, 222, 432], ['dark', 415, 285, 545, 332], ['dark', 104, 428, 556, 515]], dark: 120, ink: '#121212', glow: 'rgba(250,215,150,.9)' },
  },
  if: {
    title: 'SHIN MEGAMI TENSEI if…', light: false,
    front: { y0: 105, ps: [830, 8, 985, 155], atlus: [770, 925, 975, 1005], scanRed: [150, 600, 960, 800] },
    back: { x0: 95, x1: 854, ink: 'white', col: '#ffffff', glow: 'rgba(0,0,10,.9)',
      lifts: [['all', 95, 15, 238, 145], ['ink', 232, 15, 875, 122], ['ink', 115, 150, 865, 322], ['red', 120, 322, 885, 395], ['ink', 120, 415, 705, 480], ['all', 486, 636, 895, 834], ['all', 105, 666, 488, 828], ['all', 100, 826, 455, 880]],
      copy: [
        { t: 'An afternoon after school like any other, until Ideo Hazama turns it into the demon world. As panic sweeps the school, one student stands up to find the way out.', x: 19.2, y: 6, w: 81, s: 3.05, lh: 3.95 },
        { t: 'One day, the school was swallowed by the demon world. It was the work of a single student: a genius who came upon the Demon Summoning Program by chance, began calling up demons, and learnt that the demon world was real. Then he realised he could bend it to his will. And once he could rule the demon world…', x: 3.6, y: 25.4, w: 96, s: 2.6, lh: 3.4 },
        { t: '…he dragged the school down into it. Determined to escape, our hero stands up to fight, but…', x: 3.6, y: 58.6, w: 92, s: 2.6, lh: 3.4 },
      ],
      head: { t: 'The peace of school, shattered.', x: 3.4, y: 52.2, s: 7.6 }, atlus: [77, 98.6, 23], caution: [2.6, 90.6], footY: 109 },
    disc: { lifts: [['all', 108, 468, 260, 620], ['all', 268, 476, 470, 650], ['all', 104, 636, 248, 676], ['all', 268, 648, 420, 770], ['dark', 776, 553, 1016, 630], ['all', 930, 630, 1008, 708], ['dark', 190, 790, 1010, 945]], dark: 150, ink: '#0c0c1a', glow: 'rgba(200,210,255,.9)' },
  },
};

for (const [id, G] of Object.entries(GAMES)) {
  const A = `games/shin-megami-tensei-${id}/art/`;
  await runIn(A, { F: 'psxdc/hires-F-ALL.jpg', B: 'psxdc/hires-B-ALL.jpg', D: 'psxdc/hires-D-ALL.jpg' }, async ({ F, B, D }, H) => {
    const R = {}, SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif', SERIF = 'SMT', LEAN = -.17;
    { const ff = new FontFace(SERIF, `url(${FONT})`, { weight: '800' }); await ff.load(); document.fonts.add(ff); }
    const lift = (x, W, Ht, rects, test, { grow = 2, grain = 6, soft = 2 } = {}) => {
      const id_ = x.getImageData(0, 0, W, Ht), d = id_.data; let m = new Uint8Array(W * Ht);
      for (const [x0, y0, x1, y1] of rects) for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) { const i = y * W + X; if (test(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1; }
      if (grow) m = H.dil(m, W, Ht, grow);
      H.fill(d, W, Ht, m, { grain, soft }); x.putImageData(id_, 0, 0);
    };
    const red = (r, g, b) => r > 110 && r > g * 1.7 && r > b * 1.7, redSoft = (r, g, b) => r > 70 && r > g * 1.3 && r > b * 1.3;
    const all = () => true, white = (r, g, b) => Math.min(r, g, b) > 140, darkInk = (r, g, b) => Math.max(r, g, b) < 145;
    const wrap = (x, t, w) => { const out = []; let ln = ''; for (const wd of t.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); return out; };
    const title = (x, rx, by, w, fill, glow) => { x.save(); x.font = `800 100px ${SERIF}`; const k = w / x.measureText(G.title).width, fs = 100 * k;
      x.translate(rx - w, by); x.transform(1, 0, LEAN, 1, 0, 0); x.font = `800 ${fs}px ${SERIF}`; x.textBaseline = 'alphabetic';
      if (glow) { x.shadowColor = glow; x.shadowBlur = fs * .28; } x.fillStyle = fill; x.fillText(G.title, fs * .1, 0); x.restore(); return fs; };
    const tint = (c, col) => { const o = H.canvas(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); return o; };

    // ATLUS keyed off the front: blue letters with their white edge
    let AT; { const [x0, y0, x1, y1] = G.front.atlus, w = x1 - x0, h = y1 - y0, c = H.canvas(w, h), x = c.getContext('2d'); x.drawImage(F, -x0, -y0);
      const id_ = x.getImageData(0, 0, w, h), d = id_.data;
      for (let i = 0; i < w * h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], blue = (b - (r + g) / 2 - 22) / 40, wh = G.light ? (Math.max(r, g, b) - Math.min(r, g, b) - 28) / 36 : (Math.min(r, g, b) - 110) / 60;
        d[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, Math.max(blue, wh)))); }
      x.putImageData(id_, 0, 0); AT = H.outline(H.trim(c), 4, '#fff'); R['original/atlus.png'] = AT.toDataURL('image/png'); }

    { // front
      const SW = F.width, SH = F.height, s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(F, 0, 0);
      // the scan's white margins: first and last rows and columns that are not near-white
      let CX0 = 0, CX1 = SW, CY0 = 0, CY1 = SH; { const d = sx.getImageData(0, 0, SW, SH).data, m = (x0, y0, dx, dy, n) => { let t = 0; for (let i = 0; i < n; i++) { const j = ((y0 + dy * i) * SW + x0 + dx * i) * 4; t += Math.min(d[j], d[j + 1], d[j + 2]); } return t / n; };
        while (m(CX0, 0, 0, 1, SH) > 225) CX0++; while (m(CX1 - 1, 0, 0, 1, SH) > 225) CX1--; while (m(0, CY0, 1, 0, SW) > 225) CY0++; while (m(0, CY1 - 1, 1, 0, SW) > 225) CY1--; CX0 += 3; CX1 -= 3; CY0 += 3; CY1 -= 3; }
      const [p0, p1, p2, p3] = G.front.ps; lift(sx, SW, SH, [[p0, p1, p2, p3]], all, { grow: 0, grain: 5, soft: 4 });
      // the red title, found by its colour; cut out as the small kanji logo before it is lifted
      const sr = G.front.scanRed; let kb; { const d = sx.getImageData(0, 0, SW, SH).data; let a = SW, b = SH, c = 0, e = 0;
        for (let y = sr[1]; y < sr[3]; y++) for (let X = sr[0]; X < sr[2]; X++) { const i = (y * SW + X) * 4; if (red(d[i], d[i + 1], d[i + 2])) { a = Math.min(a, X); b = Math.min(b, y); c = Math.max(c, X); e = Math.max(e, y); } } kb = [a, b, c, e]; }
      const KW = kb[2] - kb[0] + 8, KH = kb[3] - kb[1] + 8, kc = H.canvas(KW, KH), kx = kc.getContext('2d'); kx.drawImage(s, -kb[0] + 4, -kb[1] + 4);
      { const id_ = kx.getImageData(0, 0, KW, KH), d = id_.data; for (let i = 0; i < KW * KH; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], v = (r - Math.max(g, b)) / Math.max(1, r);
        d[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (v - .35) / .3)) * (r > 90 ? 1 : 0)); } kx.putImageData(id_, 0, 0); }
      lift(sx, SW, SH, [[kb[0] - 14, kb[1] - 14, kb[2] + 14, kb[3] + 14]], redSoft, { grow: 4, soft: 3 });
      const [a0, a1, a2, a3] = G.front.atlus; lift(sx, SW, SH, [[a0 - 6, a1 - 6, a2 + 6, a3 + 6]], all, { grow: 0, grain: 5, soft: 4 });
      const CW = CX1 - CX0, Y0 = CY0 + G.front.y0, OW = 2000, k = OW / CW, OH = Math.round(OW * 103.5 / 123), o = H.canvas(OW, OH), x = o.getContext('2d');
      x.drawImage(s, CX0, Y0, CW, OH / k, 0, 0, OW, OH);
      const rx = Math.min(OW - 40, (kb[2] + 8 - CX0) * k), by = (kb[3] - .3 * (kb[3] - kb[1]) - Y0) * k, tw = (kb[2] - kb[0] + 40) * k;
      const fs = title(x, rx, by, tw, '#e3161d', G.light ? 'rgba(255,255,255,.9)' : 'rgba(0,0,0,.85)');
      { const g = x.createLinearGradient(0, by - fs * .75, 0, by); g.addColorStop(0, '#ff4a3c'); g.addColorStop(1, '#c20c12'); title(x, rx, by, tw, g, null); }
      { const w = tw * .38, h = w * KH / KW; x.save(); x.shadowColor = G.light ? 'rgba(255,255,255,.9)' : 'rgba(0,0,0,.8)'; x.shadowBlur = 10; x.drawImage(tint(kc, '#e3161d'), rx - w - fs * .05, by + fs * .3, w, h); x.restore(); }
      { const mm = OW / 123, w = AT.width * k * .95, h = AT.height * k * .95; x.drawImage(AT, OW - 3 * mm - w, OH - 3 * mm - h, w, h); }
      R['original/front.png'] = o.toDataURL('image/png');
      R['original/kanji.png'] = kc.toDataURL('image/png');
      window.KANJI = kc;
    }

    { // back: x0-x1 of the scan is the 103 mm panel; the scan's height is the 122 mm trim
      const Bk = G.back, K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = c.getContext('2d');
      const X0 = Bk.x0, SH = B.height, SPMM = SH / 122, sc = K6 / SPMM, Y0 = 3 * K6, M = v => v * K6, TY = v => Y0 + v * K6;
      const SW = Bk.x1 - X0, s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(B, -X0, 0);
      const ink = Bk.ink === 'dark' ? darkInk : white;
      for (const [t, a, b, c2, d2] of Bk.lifts) lift(sx, SW, SH, [[a - X0, b, c2 - X0, d2]], t === 'all' ? all : t === 'red' ? redSoft : ink, t === 'all' ? { grow: 0, grain: 5, soft: 4 } : { grow: 3, soft: 3 });
      x.drawImage(s, 0, 22, SW, 1, 0, 0, SW * sc, Y0 + 22 * sc + 1);
      x.drawImage(s, 0, SH - 10, SW, 1, 0, Y0 + (SH - 10) * sc - 1, SW * sc, Ht);
      x.drawImage(s, SW - 1, 0, 1, SH, SW * sc - 1, Y0, W, SH * sc);
      x.drawImage(s, 0, 22, SW, SH - 32, 0, Y0 + 22 * sc, SW * sc, (SH - 32) * sc);
      { const g = x.createLinearGradient(0, TY(Bk.footY), 0, Ht); g.addColorStop(0, 'rgba(6,8,8,0)'); g.addColorStop(.45, 'rgba(6,8,8,.8)'); g.addColorStop(1, 'rgba(6,8,8,.96)'); x.fillStyle = g; x.fillRect(0, TY(Bk.footY), W, Ht); }
      x.textBaseline = 'alphabetic'; x.textAlign = 'left';
      for (const p of Bk.copy) { x.font = `700 ${M(p.s)}px ${SANS}`; x.fillStyle = Bk.col; x.shadowColor = Bk.glow; x.shadowBlur = M(.5);
        wrap(x, p.t, M(p.w)).forEach((l, i) => x.fillText(l, M(p.x), TY(p.y) + i * M(p.lh))); x.shadowBlur = 0; }
      { const h = Bk.head; x.save(); x.font = `800 ${M(h.s)}px ${SERIF}`; const f = Math.min(1, M(103 - 2 * h.x) / x.measureText(h.t).width); x.font = `800 ${M(h.s) * f}px ${SERIF}`;
        x.lineJoin = 'round'; x.strokeStyle = G.light ? '#fffbe8' : '#120404'; x.lineWidth = M(.8); x.strokeText(h.t, M(h.x), TY(h.y)); x.fillStyle = '#e8161c'; x.fillText(h.t, M(h.x), TY(h.y)); x.restore(); }
      { const [ax, ay, aw] = Bk.atlus, w = M(aw), h = w * AT.height / AT.width; x.drawImage(AT, M(ax), TY(ay), w, h); }
      { const [cx, cy] = Bk.caution, bx = M(cx), by = TY(cy), bw = M(47.6), bh = M(19.6), rad = M(1.6); const rr = (X1, Y1, w, h, q) => { x.beginPath(); x.moveTo(X1 + q, Y1); x.arcTo(X1 + w, Y1, X1 + w, Y1 + h, q); x.arcTo(X1 + w, Y1 + h, X1, Y1 + h, q); x.arcTo(X1, Y1 + h, X1, Y1, q); x.arcTo(X1, Y1, X1 + w, Y1, q); x.closePath(); };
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

    { // disc
      const Dk = G.disc, W = D.width, Ht = D.height, s = H.canvas(W, Ht), sx = s.getContext('2d'); sx.drawImage(D, 0, 0); const d = sx.getImageData(0, 0, W, Ht).data;
      const isW = i => d[i * 4] > 230 && d[i * 4 + 1] > 230 && d[i * 4 + 2] > 230;
      let l = 0, r2 = W - 1, t = 0, b = Ht - 1; const my = Ht >> 1, mx = W >> 1;
      while (l < W && isW(my * W + l)) l++; while (r2 > 0 && isW(my * W + r2)) r2--; while (t < Ht && isW(t * W + mx)) t++; while (b > 0 && isW(b * W + mx)) b--;
      const cx = (l + r2) / 2, cy = (t + b) / 2, R0 = (r2 - l + b - t) / 4, dk = (r, g, bb) => Math.max(r, g, bb) < Dk.dark;
      for (const [tt, a, bb, c2, d2] of Dk.lifts) lift(sx, W, Ht, [[a, bb, c2, d2]], tt === 'all' ? all : dk, tt === 'all' ? { grow: 0, grain: 4, soft: 3 } : { grow: 2, grain: 4, soft: 2 });
      const N = 1400, o = H.canvas(N, N), x = o.getContext('2d'), k = N / 120; x.imageSmoothingQuality = 'high';
      x.drawImage(s, cx - R0, cy - R0, 2 * R0, 2 * R0, 0, 0, N, N);
      const tcx = 61, tw = 80, rx = (tcx + tw / 2) * k, by = 95 * k, fs = title(x, rx, by, tw * k, Dk.ink, Dk.glow);
      { const kc = window.KANJI, w = 34 * k, h = w * kc.height / kc.width; x.drawImage(tint(kc, Dk.ink), tcx * k - w / 2, by + fs * .32, w, h); }
      R['original/disc-art.png'] = o.toDataURL('image/png');
    }
    return R;
  }, { FONT, G });
  console.log('·', id);
}
