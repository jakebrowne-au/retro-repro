// The “Original, in English” edition of Devil Summoner: Soul Hackers (research/devil-summoner-soul-hackers.md; Jake's
// pick, 6 December 2026): Atlus's 1999 three-disc Japanese box as if Atlus had released it in PAL, with only the words
// changed. Everything goes to games/soul-hackers/art/original/:
// front.png       the Japanese front (psxdc/hires-F-ALL.jpg, between its spines) in the 123 × 103.5 mm window above the
//                 PAL band: the corner PlayStation logo and the serial lifted; the red brush デビルサマナー lifted and DEVIL
//                 SUMMONER brushed in its place (Permanent Marker, Apache 2.0, in the katakana's red, dry-brush streaks).
//                 SOUL HACKERS is already the English logo; ソウルハッカーズ and ATLUS are kept as printed.
// back-panel.png  the Japanese back without its legal column (the PAL right column replaces it): 103 × 128 mm at 600 dpi,
//                 3 mm bleed top and bottom. Every block of Japanese lettering lifted and set in English where it stood;
//                 the caution box re-set in English; the icons, address and rating marks lifted. Nemissa, the screens,
//                 the PocketStation and ATLUS kept.
// disc-art.png    disc 1 (Hitomi) and disc2-art.png disc 2 (Nemissa), from the psxdatacenter scans at 1,400 px: the
//                 silver katakana lifted off the logo and DEVIL SUMMONER brushed over it; serial, legal lines, Japanese
//                 marks lifted; DISC 1 / DISC 2 re-set higher, clear of the PAL logo. ATLUS kept as printed.
// disc3-art.png   disc 3, the Persona 2: Innocent Sin preview disc. No scan exists, so it is the Persona set's Innocent Sin
//                 disc (games/persona-2-innocent-sin, built by npm run prep:persona) marked PREVIEW DISC · DISC 3.
// Scan coordinates are pixels of the files named in FILES; copy positions are millimetres on the back panel.
// Translations: Claude, 6 December 2026, from the scans (ASSUMED until checked; see sources.md).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { BRUSH: font('permanent-marker-latin-400-normal'), SERIF: font('shippori-mincho-b1-latin-800-normal') };
export const A = 'games/soul-hackers/art/';
export const FILES = { F: 'psxdc/hires-F-ALL.jpg', B: 'psxdc/hires-B-ALL.jpg', D: 'psxdc/D-ALL.jpg', D2: 'psxdc/D2-ALL.jpg' };
const GUMP = '#8ff25e';   // the manual's GUMP green (manual-gump.mjs C.accent)
const IS_DISC = process.env.HOME + '/Documents/claude/retro-repro/games/persona-2-innocent-sin/art/original/disc-art.png';

const CAUTION = 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.';
// the back's copy, where the Japanese stood (mm from the panel's left and the trim top)
const BACK = [
  { t: 'Demon allies, talk and fusion:\nthe series as you know it!', x: 19.6, y: 14.2, w: 52, h: 10.2, s: 4.1, lh: 4.9, wt: 900, col: '#111', stroke: '#fff' },
  { t: 'Live another person’s life:\n**the Vision Quest**\nAt times you take the part of someone other than the hero, and go deeper into the story and its world!', x: 22.4, y: 26.4, w: 43, h: 15.4, s: 2.45, lh: 3.15 },
  { t: 'Any event scene, back whenever you like:\na **digest** feature!', x: 3.6, y: 47.2, w: 45, h: 6.4, s: 2.45, lh: 3.15, a: 'right' },
  { t: 'Play the **phantom dungeon** that only a lucky few ever got their hands on!', x: 25.6, y: 64.4, w: 40, h: 9.4, s: 2.45, lh: 3.15 },
  { t: 'The Devil Summoner’s **GUMP**: save mid-game, map as you go, fuse two demons! New events and messages not in the earlier version!', x: 4.6, y: 76.4, w: 56, h: 9.6, s: 2.45, lh: 3.15 },
  { t: 'Raise a demon, a **P-Metchie**, on PocketStation! The demons you raise can join your party too!', x: 69.2, y: 76.6, w: 30.4, h: 14, s: 2.45, lh: 3.2, a: 'center' },
];

export async function build() {
  fs.mkdirSync(A + 'original', { recursive: true });
  fs.copyFileSync(IS_DISC, A + 'original/is-disc.png');
  await runIn(A, { ...FILES, IS: 'original/is-disc.png' }, async (I, H) => {
    const R = {}, SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif';
    for (const [k, w] of [['BRUSH', '400'], ['SERIF', '800']]) { const ff = new FontFace('S_' + k, `url(${FONTS[k]})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const lum = (r, g, b) => .3 * r + .59 * g + .11 * b;
    const TESTS = {
      all: () => true, white: (r, g, b) => Math.min(r, g, b) > 130, bright: (r, g, b) => lum(r, g, b) > 120,
      red: (r, g, b) => r > 60 && r > g * 1.3 && r > b * 1.15,
      reddish: (r, g, b) => r > 40 && r > g * 1.15 && r > b * .8,
      kana: (r, g, b) => g > r + 22 && g > 95,
      silver: (r, g, b) => Math.min(r, g, b) > 120 && Math.max(r, g, b) - Math.min(r, g, b) < 60,
    };
    const lift = (x, W, Ht, rects, { grow = 2, grain = 5, soft = 3, vert = false, flat = false } = {}) => { const id = x.getImageData(0, 0, W, Ht), d = id.data; let m = new Uint8Array(W * Ht);
      for (const [tn, x0, y0, x1, y1] of rects) { if (tn === 'all') continue; const t = TESTS[tn];
        for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) { const i = y * W + X; if (t(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1; } }
      if (grow) m = H.dil(m, W, Ht, grow);
      for (const [tn, x0, y0, x1, y1] of rects) if (tn === 'all') for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) m[y * W + X] = 1;
      if (vert) vfill(d, W, Ht, m, grain); else if (flat) ffill(d, W, Ht, m, grain); else H.fill(d, W, Ht, m, { grain, soft });
      x.putImageData(id, 0, 0); };
    // round 2 (7 December 2026): lettering over the logos is rebuilt column by column from the pixels just above and
    // below it, so the logos' upright strokes stay sharp instead of blurring; lettering on the plain black of a disc is
    // refilled with that black (the median of the unmasked dark pixels round it) and its own grain, not pulled from the
    // coloured print nearby.
    let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - .5; };
    const vfill = (d, W, Ht, m, grain) => { for (let X = 0; X < W; X++) for (let y = 0; y < Ht; y++) { if (!m[y * W + X]) continue;
      let y1 = y; while (y1 < Ht && m[y1 * W + X]) y1++; const a = Math.max(0, y - 1), b = Math.min(Ht - 1, y1);
      for (let yy = y; yy < y1; yy++) { const t = (yy - a) / Math.max(1, b - a), g = rnd() * grain * 2;
        for (let ch = 0; ch < 3; ch++) d[(yy * W + X) * 4 + ch] = d[(a * W + X) * 4 + ch] * (1 - t) + d[(b * W + X) * 4 + ch] * t + g; }
      y = y1; } };
    const ffill = (d, W, Ht, m, grain) => { const ring = H.dil(m, W, Ht, 4), vals = [[], [], []];
      for (let i = 0; i < W * Ht; i++) if (ring[i] && !m[i] && lum(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < 70) for (let ch = 0; ch < 3; ch++) vals[ch].push(d[i * 4 + ch]);
      const med = vals.map(v => { v.sort((p, q) => p - q); return v.length ? v[v.length >> 1] : 12; });
      for (let i = 0; i < W * Ht; i++) if (m[i]) { const g = rnd() * grain * 2; for (let ch = 0; ch < 3; ch++) d[i * 4 + ch] = med[ch] + g; }
      const out = new Uint8Array(W * Ht); for (let i = 0; i < W * Ht; i++) out[i] = m[i] ? 0 : 1;            // feather the edge into the photo's own black
      const near = H.dil(out, W, Ht, 6), band = new Uint8Array(W * Ht); for (let i = 0; i < W * Ht; i++) band[i] = m[i] && near[i] ? 1 : 0;
      H.fill(d, W, Ht, band, { grain, soft: 4 }); };
    // DEVIL SUMMONER in the brush face: centred on cx, baseline by, width w; dry-brush streaks knocked out of the ink
    const brush = (x, cx, by, w, col, { glow, tilt = -.025, seed = 3, bold = 0 } = {}) => {
      const T = 'DEVIL SUMMONER'; x.save(); x.font = '400 100px S_BRUSH'; const fs = 100 * w / x.measureText(T).width;
      const c = H.canvas(Math.ceil(w * 1.2), Math.ceil(fs * 1.6)), cx2 = c.getContext('2d'); cx2.font = `400 ${fs}px S_BRUSH`; cx2.textBaseline = 'alphabetic';
      cx2.fillStyle = col; cx2.fillText(T, w * .1, fs * 1.15); if (bold) { cx2.strokeStyle = col; cx2.lineJoin = 'round'; cx2.lineWidth = fs * bold; cx2.strokeText(T, w * .1, fs * 1.15); }
      let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      cx2.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 260; i++) { const y = rnd() * c.height, x0 = rnd() * c.width, len = fs * (.3 + rnd() * 1.6), h = Math.max(.6, fs * (.006 + rnd() * .018));
        cx2.globalAlpha = .35 + rnd() * .65; cx2.fillRect(x0, y, len, h); }
      x.translate(cx, by); x.rotate(tilt);
      if (glow) { x.shadowColor = glow; x.shadowBlur = fs * .16; }
      x.drawImage(c, -w * .6, -fs * 1.15); x.restore(); return fs; };
    const wrap = (x, t, w) => { const out = []; for (const para of t.split('\n')) { let ln = ''; for (const wd of para.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt.replace(/\*\*/g, '')).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); } return out; };

    { // front: the front panel runs x 49–1278 between the spines; cut at x 52–1276 (inside the scan's light edge), so the
      // window is 1,224 px across and 1,030 deep from y 13
      const F = I.F, X0 = 52, FW = 1224, SH = F.height, s = H.canvas(FW, SH), sx = s.getContext('2d'); sx.drawImage(F, -X0, 0);
      const f = ([t, a, b, c2, d2]) => [t, a - X0, b, c2 - X0, d2];
      lift(sx, FW, SH, [['all', 1082, 32, 1244, 198]].map(f), { grow: 0, soft: 4 });              // PlayStation logo
      lift(sx, FW, SH, [['all', 58, 1008, 262, 1052]].map(f), { grow: 0, soft: 4 });              // serial
      lift(sx, FW, SH, [['red', 105, 380, 850, 528], ['reddish', 105, 380, 850, 528]].map(f), { grow: 6, grain: 3, vert: true }); // デビルサマナー and its dim dakuten
      const Y0 = 13, OW = 2000, k = OW / FW, OH = Math.round(OW * 103.5 / 123), o = H.canvas(OW, OH), x = o.getContext('2d'); x.imageSmoothingQuality = 'high';
      x.drawImage(s, 0, Y0, FW, OH / k, 0, 0, OW, OH);
      // round 2: DEVIL SUMMONER stacked above the logo (as the English 3DS logo stacks it), right-aligned over HACKERS, clear of the PAL logo in the top-left corner
      brush(x, (845 - X0) * k, (262 - Y0) * k, 620 * k, '#e2522a', { glow: 'rgba(0,0,0,.9)', bold: .035 });
      R['original/front.png'] = o.toDataURL('image/png');
    }

    { // back: kept x 56–1010 (the legal column from x 1,030 goes), 954 px = 103 mm; the scan's 1,045 px is short of the
      // 122 mm trim, so its top and bottom rows stretch to fill. Out: 600 dpi, 103 × 128 mm, trim from y 3 mm.
      const B = I.B, X0 = 56, SW = 1010 - X0, SP = SW / 103, K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), c = H.canvas(W, Ht), x = c.getContext('2d');
      const SH = B.height, s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(B, -X0, 0);
      const r = ([t, a, b, c2, d2]) => [t, a - X0, b, c2 - X0, d2];
      lift(sx, SW, SH, [['all', 76, 26, 226, 180]].map(r), { grow: 0, soft: 5 });                             // PlayStation box
      lift(sx, SW, SH, [['all', 240, 92, 645, 190]].map(r), { grow: 0, grain: 4, soft: 6 });                  // headline (black on the beam)
      lift(sx, SW, SH, [['bright', 262, 202, 660, 350], ['bright', 92, 392, 505, 455], ['bright', 292, 552, 660, 640], ['bright', 96, 662, 615, 755]].map(r), { grow: 3, soft: 3 }); // feature copy
      lift(sx, SW, SH, [['all', 694, 666, 982, 796]].map(r), { grow: 0, grain: 3, soft: 3 });                  // PocketStation panel copy
      lift(sx, SW, SH, [['all', 676, 808, 1000, 905], ['all', 620, 910, 802, 990], ['all', 524, 806, 682, 970], ['all', 524, 772, 676, 806], ['all', 66, 772, 522, 970], ['all', 66, 976, 1010, SH]].map(r), { grow: 0, soft: 4 }); // URL, address, marks, caution, icons
      const sc = K6 / SP, Y0 = (3 + Math.max(0, (122 - SH / SP) / 2)) * K6, M = v => v * K6, Y = v => 3 * K6 + v * K6;
      // the scan's top 6 rows are its white edge; the bands above and below the scan are its own edge rows mirrored
      const top = Y0 + 8 * sc, bot = Y0 + (SH - 3) * sc;
      const row = y => { const c1 = H.canvas(48, 1); c1.getContext('2d').drawImage(s, 0, y, SW, 1, 0, 0, 48, 1); return c1; };  // a row, smoothed across
      x.imageSmoothingQuality = 'high'; x.drawImage(row(8), 0, 0, 48, 1, 0, 0, SW * sc, top + 2);
      x.drawImage(row(SH - 4), 0, 0, 48, 1, 0, bot - 2, SW * sc, Ht - bot + 2);
      x.drawImage(s, 0, 8, SW, SH - 11, 0, top, SW * sc, (SH - 11) * sc);
      { // round 2: the beam the headline sat on, lit again: a soft white glow from the top over the healed headline, and
        // the corner where the PlayStation box stood taken down into the dark it sits in
        const bx0 = (420 - X0) * sc, by0 = Y0 + 70 * sc;
        x.save(); x.globalCompositeOperation = 'screen'; x.translate(bx0, by0); x.scale(1.5, 1);
        const g = x.createRadialGradient(0, 0, 0, 0, 0, 560); g.addColorStop(0, 'rgba(255,250,236,.62)'); g.addColorStop(.45, 'rgba(255,246,226,.3)'); g.addColorStop(1, 'rgba(255,246,226,0)');
        x.fillStyle = g; x.fillRect(-700, -700, 1400, 1400); x.restore();
        const cx0 = (150 - X0) * sc, cy0 = Y0 + 100 * sc, v = x.createRadialGradient(cx0, cy0, 0, cx0, cy0, 330);
        v.addColorStop(0, 'rgba(6,5,8,.9)'); v.addColorStop(.6, 'rgba(6,5,8,.6)'); v.addColorStop(1, 'rgba(6,5,8,0)'); x.fillStyle = v; x.fillRect(0, 0, cx0 + 400, cy0 + 400); }
      { const g = x.createLinearGradient(0, Y(104), 0, Ht); g.addColorStop(0, 'rgba(6,5,8,0)'); g.addColorStop(.4, 'rgba(6,5,8,.8)'); g.addColorStop(1, 'rgba(6,5,8,.96)'); x.fillStyle = g; x.fillRect(0, Y(104), W, Ht); }
      for (const b of BACK) { let s2 = b.s, lh = b.lh, ls; const wt = b.wt || 800;
        for (;;) { x.font = `${wt} ${M(s2)}px ${SANS}`; ls = wrap(x, b.t, M(b.w)); if (ls.length * lh <= b.h + .01 || s2 < b.s * .7) break; s2 *= .97; lh *= .97; }
        x.save(); x.translate(M(b.x), Y(b.y)); x.textBaseline = 'top'; x.font = `${wt} ${M(s2)}px ${SANS}`; x.lineJoin = 'round';
        let hl = false;
        ls.forEach((l, i) => { const parts = l.split('**'), lw = x.measureText(l.replace(/\*\*/g, '')).width; let cx = b.a === 'right' ? M(b.w) - lw : b.a === 'center' ? (M(b.w) - lw) / 2 : 0;
          parts.forEach((p, j) => { if (j) hl = !hl;
            if (b.stroke) { x.strokeStyle = b.stroke; x.lineWidth = M(.9); x.strokeText(p, cx, M(i * lh)); } else { x.strokeStyle = 'rgba(0,0,0,.92)'; x.lineWidth = M(.55); x.strokeText(p, cx, M(i * lh)); }
            x.fillStyle = hl ? GUMP : (b.col || '#fff'); x.fillText(p, cx, M(i * lh)); cx += x.measureText(p).width; }); });
        x.restore(); }
      { // the caution box, in English, in the original's yellow-headed frame
        const bx = M(1.6), by = Y(88.6), bw = M(47.6), bh = M(19.6), rad = M(1.6), z = M;
        const rr = (X1, Y1, w, h, q) => { x.beginPath(); x.moveTo(X1 + q, Y1); x.arcTo(X1 + w, Y1, X1 + w, Y1 + h, q); x.arcTo(X1 + w, Y1 + h, X1, Y1 + h, q); x.arcTo(X1, Y1 + h, X1, Y1, q); x.arcTo(X1, Y1, X1 + w, Y1, q); x.closePath(); };
        rr(bx, by, bw, bh, rad); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = z(.5); x.strokeStyle = '#14110c'; x.stroke();
        rr(bx + z(.9), by + z(.9), bw - z(1.8), z(4.6), z(.9)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = z(.25); x.stroke();
        const tx = bx + z(13.5), ty = by + z(1.6); x.beginPath(); x.moveTo(tx, ty + z(3.4)); x.lineTo(tx + z(1.95), ty); x.lineTo(tx + z(3.9), ty + z(3.4)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.32); x.stroke();
        x.fillStyle = '#14110c'; x.font = `800 ${z(2.4)}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + z(1.95), ty + z(2.15));
        x.textAlign = 'left'; x.font = `800 ${z(3.1)}px ${SANS}`; x.fillText('CAUTION', tx + z(5.4), by + z(3.25));
        x.font = `600 ${z(2.25)}px ${SANS}`; x.textBaseline = 'top'; wrap(x, CAUTION, bw - z(4)).forEach((l, i) => x.fillText(l, bx + z(2), by + z(6.9) + i * z(3.05))); x.textBaseline = 'alphabetic'; }
      R['original/back-panel.png'] = c.toDataURL('image/png');
    }

    // discs 1 and 2: the same print, so the same lifts; lettering lifted at scan size, then to 1,400 px and re-titled
    const disc = (D, out, no) => { const W = D.width, Ht = D.height, s = H.canvas(W, Ht), sx = s.getContext('2d'); sx.drawImage(D, 0, 0); const d = sx.getImageData(0, 0, W, Ht).data;
      const bg = i => Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 232;
      let l = 0, r2 = W - 1, t = 0, b = Ht - 1; const my = Ht >> 1, mx = W >> 1;
      while (l < W && bg(my * W + l)) l++; while (r2 > 0 && bg(my * W + r2)) r2--; while (t < Ht && bg(t * W + mx)) t++; while (b > 0 && bg(b * W + mx)) b--;
      const cx = (l + r2) / 2, cy = (t + b) / 2, R0 = (r2 - l + b - t) / 4;
      lift(sx, W, Ht, [['silver', 132, 150, 372, 238], ['kana', 132, 150, 372, 238]], { grow: 2, grain: 3, vert: true }); // デビルサマナー, ソウルハッカーズ
      // the brush crossed the logo's first S through its middle, so rebuilding it by column loses the S's curve; the last S
      // is the same letter, clear of the brush, so its middle band is copied in (both discs print the logo in one place)
      { const S = H.canvas(33, 47), q = S.getContext('2d'); q.drawImage(s, 439, 153, 33, 47, 0, 0, 33, 47);
        q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, 0, 0, 47);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.14, '#000'); g.addColorStop(.86, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 33, 47);
        sx.drawImage(S, 144, 165); }
      lift(sx, W, Ht, [['all', 38, 286, 154, 400], ['all', 42, 398, 154, 430], ['all', 138, 244, 262, 452], ['all', 250, 512, 306, 590]], { grow: 0, grain: 3, flat: true }); // PlayStation plate, NTSC J, serial and legal, CD, rating
      const N = 1400, o = H.canvas(N, N), x = o.getContext('2d'), k = N / (2 * R0); x.imageSmoothingQuality = 'high';
      x.drawImage(s, cx - R0, cy - R0, 2 * R0, 2 * R0, 0, 0, N, N);
      // round 2: DEVIL SUMMONER above the logo, as on the front
      brush(x, (305 - cx) * k + N / 2, (112 - cy) * k + N / 2, 240 * k, '#eef2ee', { glow: 'rgba(0,0,0,.95)', seed: 11, bold: .03 });
      // DISC 1 / DISC 2 in the print's cream serif, moved up out of the PAL PlayStation logo's corner
      { const mm = N / 120; x.fillStyle = '#ebe4c4'; x.font = `800 ${3.4 * mm}px S_SERIF`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(no, 35.5 * mm, 43 * mm); }
      R[out] = o.toDataURL('image/png'); };
    disc(I.D, 'original/disc-art.png', 'DISC 1');
    disc(I.D2, 'original/disc2-art.png', 'DISC 2');

    { // disc 3: the Innocent Sin disc, marked as the preview packed with Soul Hackers
      const N = 1400, o = H.canvas(N, N), x = o.getContext('2d'); x.drawImage(I.IS, 0, 0, N, N);
      x.save(); x.fillStyle = 'rgba(24,22,64,.92)'; x.fillRect(985, 470, 300, 92); x.restore();
      x.fillStyle = '#eceaf6'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      x.font = '800 40px S_SERIF'; x.fillText('PREVIEW DISC', 1135, 512);
      x.font = `700 30px ${SANS}`; x.fillText('DISC 3', 1135, 548);
      R['original/disc3-art.png'] = o.toDataURL('image/png');
    }
    return R;
  }, { FONTS, CAUTION, BACK, GUMP });
  fs.rmSync(A + 'original/is-disc.png');
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { await build(); console.log('done'); }
