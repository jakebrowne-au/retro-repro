// Sexy Parodius, “Original, in English” (research/sexy-parodius.md; Jake's pick, 6 December 2026): Konami's 1996
// Japanese PlayStation release (SLPM 86009) as if it had come out in Europe that year, with only the words changed.
// Writes games/sexy-parodius/art/original/:
// logo-en.png     the English SEXY PARODIUS logo (LaunchBox's clear logo, 512 px, most likely from the Asian arcade
//                 release) re-keyed at four times the size: smoothed up, then every pixel pulled towards the logo's own
//                 nine flat inks so the edges stay sharp. A stand-in until a bigger copy turns up (docs/action-items.md).
// front.png       the first pass's clean front (art/front.png, 1600 × 1347: Konami plate and console logo already
//                 rebuilt) with the katakana title and its white edge lifted off Takosuke's plinth and the English logo
//                 set in its place, sized to cover where the katakana stood. The TM goes with the katakana. Nothing else
//                 is added to the painting (DECISIONS.md, “keep added text off the painting”).
// back-panel.png  the back, 103 × 128 mm at 600 dpi (3 mm bleed top and bottom), from the Saturn back (1,609 px), which
//                 carries the same lines as the PS back (640 px) on a cleaner layout. Its picture (the bunny girls on the
//                 shark missiles, three captures, KONAMI) is kept across the top; the Japanese headline, lines and blurb
//                 are lifted and set again in English in the same places and inks. The JASRAC seal goes. The Saturn back
//                 is landscape and the PAL panel portrait, so the peach clouds carry on below (art/clouds-field.png, the
//                 first pass's tile of the same clouds) and hold the flyer's five feature lines in English.
// disc-art.png    the PS teal disc (640 px) at 1,600 px: the teal ground flattened so it prints clean, the hearts and
//                 sprites carried from the scan, the console logo, small print and Konami plate cleared to teal (the PAL
//                 disc furniture goes on top), and the katakana title replaced by the English logo as on the front.
// Translations: Claude, 6 December 2026, from the scans (ASSUMED; sources.md). Coordinates are pixels of the scans named.
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
import { A } from './run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { FR7: font('fredoka-latin-700-normal'), MR8: font('m-plus-rounded-1c-latin-800-normal'), MR7: font('m-plus-rounded-1c-latin-700-normal'), MR5: font('m-plus-rounded-1c-latin-500-normal') };

export const FILES = { L: 'launchbox/clear-logo-eu.png', F: 'front.png', B: 'launchbox/saturn-back.jpg', C: 'clouds-field.png', D: 'launchbox/ps-disc.png' };
export const BACK = {
  head: ['This time, Parodius gets ', '“sexy”', '!'],
  sub: ['The arcade hit that had everyone laughing and blushing', 'is finally on PlayStation!!'],
  blurb: ['The Parodius gang have opened a detective agency!!', 'Any case solved, so long as you pay up.', 'Rake it in, meet a pretty girl and', '♥… heh heh.', 'No, no – it’s all for peace in the universe, of course.'],
  honest: 'Honest.',
  feats: [
    ['16 player characters (?)', 'Eight agents, and a second player version of each.'],
    ['Two players at once!', 'How well your two characters get on changes your combined attack.'],
    ['GOOD or BAD? Every stage has a quota', 'Meet it or miss it, and the stages ahead change to suit.'],
    ['A stage that cuts in?', 'A parade of bosses can barge in between stages.'],
    ['Something happens after the ending!?', ''],
  ],
};

export async function build() {
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f}: run npm run prep:sexy-parodius first, or see art/README.md.`);
  return runIn(A, FILES, async (I, H) => {
    const R = {};
    for (const [k, w] of [['FR7', '700'], ['MR8', '800'], ['MR7', '700'], ['MR5', '500']]) { const ff = new FontFace('S_' + k, `url(${FONTS[k]})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const ctx = c => c.getContext('2d', { willReadFrequently: true });

    // ---- logo-en.png: re-key the English logo at 4× ----
    let LOGO;
    { const L = I.L, S = 4, w = L.width * S, h = L.height * S;
      const s0 = H.canvas(L.width, L.height), x0 = ctx(s0); x0.drawImage(L, 0, 0); const d0 = x0.getImageData(0, 0, L.width, L.height).data;
      const px = []; for (let i = 0; i < d0.length; i += 4) if (d0[i + 3] > 250) px.push([d0[i], d0[i + 1], d0[i + 2]]);
      let C = []; for (let k = 0; k < 9; k++) C.push(px[Math.floor(k * px.length / 9 + 37) % px.length].slice());
      for (let it = 0; it < 12; it++) { const sum = C.map(() => [0, 0, 0, 0]); for (const p of px) { let b = 0, bd = 1e9; C.forEach((c, j) => { const dd = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (dd < bd) { bd = dd; b = j; } }); const t = sum[b]; t[0] += p[0]; t[1] += p[1]; t[2] += p[2]; t[3]++; } C = sum.map((t, j) => t[3] ? [t[0] / t[3], t[1] / t[3], t[2] / t[3]] : C[j]); }
      const m = H.canvas(L.width * 2, L.height * 2), mx = ctx(m); mx.imageSmoothingQuality = 'high'; mx.drawImage(L, 0, 0, m.width, m.height);
      const c = H.canvas(w, h), x = ctx(c); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, w, h);
      const id = x.getImageData(0, 0, w, h), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255, t = Math.min(1, Math.max(0, (a - .3) / .4)); d[i + 3] = Math.round(t * t * (3 - 2 * t) * 255); if (a < .02) continue;
        const p = [d[i], d[i + 1], d[i + 2]]; let b = 0, bd = 1e9, bd2 = 1e9; C.forEach((cc, j) => { const dd = (cc[0] - p[0]) ** 2 + (cc[1] - p[1]) ** 2 + (cc[2] - p[2]) ** 2; if (dd < bd) { bd2 = bd; bd = dd; b = j; } else if (dd < bd2) bd2 = dd; });
        const r = Math.sqrt(bd) / (Math.sqrt(bd) + Math.sqrt(bd2) + 1e-6), k2 = r < .35 ? 1 : r < .5 ? 1 - (r - .35) / .15 : 0; for (let q = 0; q < 3; q++) d[i + q] = p[q] * (1 - k2 * .9) + C[b][q] * k2 * .9; }
      x.putImageData(id, 0, 0); LOGO = c; R['original/logo-en.png'] = c.toDataURL('image/png'); }

    // lift a printed title: red letters (and their dark red edge), the white edge round them, and, low down, their grey
    // shadow; push-pull fill from round about
    const liftTitle = (x, X0, Y0, X1, Y1, k, shadowY) => { const W2 = X1 - X0, H2 = Y1 - Y0, id = x.getImageData(X0, Y0, W2, H2), q = id.data, red = new Uint8Array(W2 * H2), mk = new Uint8Array(W2 * H2);
      for (let i = 0; i < W2 * H2; i++) { const r = q[i * 4], g = q[i * 4 + 1], b = q[i * 4 + 2]; if ((r > 170 && g < 80 && b < 95) || (r > 90 && r < 175 && g < 45 && b < 60)) red[i] = 1; }
      const near = H.dil(red, W2, H2, Math.round(10 * k)); for (let i = 0; i < W2 * H2; i++) { const r = q[i * 4], g = q[i * 4 + 1], b = q[i * 4 + 2]; if (red[i] || (near[i] && Math.min(r, g, b) > 215)) mk[i] = 1; }
      const far = H.dil(mk, W2, H2, Math.round(14 * k)); for (let i = 0; i < W2 * H2; i++) { const r = q[i * 4], g = q[i * 4 + 1], b = q[i * 4 + 2], yy = (i / W2 | 0) + Y0; if (far[i] && yy > shadowY && Math.max(r, g, b) < 150 && Math.max(r, g, b) - Math.min(r, g, b) < 60) mk[i] = 1; }
      H.fill(q, W2, H2, H.dil(mk, W2, H2, Math.max(1, Math.round(3 * k))), { grain: 6, soft: 3 }); x.putImageData(id, X0, Y0); };

    // ---- front ----
    { const F = I.F, c = H.canvas(F.width, F.height), x = ctx(c); x.drawImage(F, 0, 0);
      liftTitle(x, 250, 960, 1330, 1275, 1, 1190);
      // the TM after the title (x 1250–1320, y 1250–1296): its dark letters only, from the clouds round it
      { const X0 = 1240, Y0 = 1244, W2 = 90, H2 = 58, id = x.getImageData(X0, Y0, W2, H2), q = id.data, mk = new Uint8Array(W2 * H2);
        for (let i = 0; i < W2 * H2; i++) if (Math.max(q[i * 4], q[i * 4 + 1], q[i * 4 + 2]) < 175) mk[i] = 1; H.fill(q, W2, H2, H.dil(mk, W2, H2, 3), { grain: 6, soft: 2 }); x.putImageData(id, X0, Y0); }
      const LW = 1040, LH = LW * LOGO.height / LOGO.width; x.imageSmoothingQuality = 'high'; x.drawImage(LOGO, 790 - LW / 2, 1300 - LH, LW, LH);
      R['original/front.png'] = c.toDataURL('image/png'); }

    // ---- back panel ----
    { const B = I.B, K6 = 600 / 25.4, W = Math.round(103 * K6), Ht = Math.round(128 * K6), s = W / 1609, OFF = Math.round(4.2 * K6), AH = 1046; // Saturn picture rows 0–1046
      // the Saturn picture with its Japanese lines lifted
      const P = H.canvas(1609, AH), px = ctx(P); px.drawImage(B, 0, 0);
      const lift = (X0, Y0, X1, Y1, test, dil = 3) => { const w = X1 - X0, h = Y1 - Y0, id = px.getImageData(X0, Y0, w, h), q = id.data, mk = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) if (test(q[i * 4], q[i * 4 + 1], q[i * 4 + 2])) mk[i] = 1; H.fill(q, w, h, H.dil(mk, w, h, dil), { grain: 6, soft: 3 }); px.putImageData(id, X0, Y0); };
      lift(318, 446, 1302, 628, (r, g, b) => Math.max(r, g, b) < 135 || Math.min(r, g, b) > 214 || (g > 165 && b < 140 && r < 225) || (b > r + 25 && b > g)); // headline
      lift(400, 628, 1205, 714, (r, g, b) => Math.max(r, g, b) < 135 || Math.min(r, g, b) > 214); // the two lines under it
      lift(556, 716, 1080, 1004, (r, g, b) => Math.max(r, g, b) < 140 || Math.min(r, g, b) > 222 || (r > 200 && g < 130 && b > 140)); // the blurb and its heart
      { const X0 = 0, Y0 = 770, w = 360, h = AH - 770, id = px.getImageData(X0, Y0, w, h), mk = new Uint8Array(w * h); for (let y = 808 - Y0; y < h; y++) for (let X = 18; X < 308; X++) mk[y * w + X] = 1; H.fill(id.data, w, h, mk, { grain: 8, soft: 4 }); px.putImageData(id, X0, Y0); } // JASRAC seal (the clouds above and beside it fill it)
      const c = H.canvas(W, Ht), x = ctx(c); x.imageSmoothingQuality = 'high';
      // the clouds behind everything, then the picture, its foot fading into them
      { const CS = W / I.C.width; for (let y = 0; y < Ht; y += I.C.height * CS - 2) x.drawImage(I.C, 0, y, W, I.C.height * CS); }
      { const t = H.canvas(W, Math.round(AH * s)), tx = ctx(t); tx.imageSmoothingQuality = 'high'; tx.drawImage(P, 0, 0, W, t.height);
        tx.globalCompositeOperation = 'destination-in'; const g = tx.createLinearGradient(0, t.height - 150, 0, t.height); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); tx.fillStyle = g; tx.fillRect(0, 0, W, t.height);
        // above the picture: its own top rows stretched into the bleed
        x.drawImage(P, 0, 0, 1609, 3, 0, 0, W, OFF + 2); x.drawImage(t, 0, OFF); }
      const SX = v => v * s, SY = v => v * s + OFF, M = v => v * K6;
      const fitPx = (parts, f, max, w) => { let z = max; for (;;) { x.font = f.replace('Z', z + 'px'); const tw = parts.reduce((a, p) => a + x.measureText(p).width, 0); if (tw <= w || z < 10) return z; z *= .985; } };
      // headline: chunky round letters, navy into lime, a white edge and a navy rim, as on the scan; two lines, filling
      // the band the Japanese line and the missiles behind it took
      { const L1 = [BACK.head[0].replace(' gets ', '')], L2 = ['gets ', BACK.head[1], BACK.head[2]], z = Math.min(fitPx(L1, '700 Z S_FR7', 104 * s, SX(980)), fitPx(L2, '700 Z S_FR7', 104 * s, SX(980)));
        x.lineJoin = 'round'; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
        [[L1, SY(530)], [L2, SY(530) + z * .98]].forEach(([parts, y]) => { x.font = `700 ${z}px S_FR7`; const tw = parts.reduce((a, p) => a + x.measureText(p).width, 0); let xx = SX(810) - tw / 2;
          parts.forEach(p => { x.lineWidth = z * .24; x.strokeStyle = '#1d1c63'; x.strokeText(p, xx, y); x.lineWidth = z * .13; x.strokeStyle = '#fff'; x.strokeText(p, xx, y);
            const g = x.createLinearGradient(0, y - z * .75, 0, y); if (p === BACK.head[1]) { g.addColorStop(0, '#e2287e'); g.addColorStop(1, '#ff8ac0'); } else { g.addColorStop(0, '#24228a'); g.addColorStop(.55, '#3a52b8'); g.addColorStop(1, '#a6dc4a'); }
            x.fillStyle = g; x.fillText(p, xx, y); xx += x.measureText(p).width; }); }); }
      // the two lines: white rounded gothic with a navy edge
      { const z = fitPx([BACK.sub[0]], '800 Z S_MR8', 46 * s, SX(820)); x.font = `800 ${z}px S_MR8`; x.textAlign = 'center'; x.lineJoin = 'round';
        BACK.sub.forEach((l, i) => { const y = SY(688 + i * 40); x.lineWidth = z * .28; x.strokeStyle = '#1d1c63'; x.strokeText(l, SX(808), y); x.fillStyle = '#fff'; x.fillText(l, SX(808), y); }); }
      // the blurb: navy with a white edge, centred where the Japanese stood; the heart in magenta; “Honest.” where ハイ。 was
      { const z = 30 * s; x.font = `700 ${z}px S_MR7`; x.textAlign = 'center'; x.lineJoin = 'round';
        BACK.blurb.forEach((l, i) => { const y = SY(786 + i * 39); x.lineWidth = z * .3; x.strokeStyle = '#fff'; x.strokeText(l, SX(818), y); x.fillStyle = '#1d1c63';
          if (l.startsWith('♥')) { const hw = x.measureText('♥').width, rest = l.slice(1), tw = x.measureText(l).width, x0 = SX(818) - tw / 2; x.textAlign = 'left'; x.strokeText(l, x0, y); x.fillStyle = '#e8318f'; x.fillText('♥', x0, y); x.fillStyle = '#1d1c63'; x.fillText(rest, x0 + hw, y); x.textAlign = 'center'; }
          else x.fillText(l, SX(818), y); });
        x.font = `800 ${z * 1.05}px S_MR8`; x.save(); x.translate(SX(1030), SY(990)); x.rotate(-.12); x.lineWidth = z * .3; x.strokeStyle = '#fff'; x.strokeText(BACK.honest, 0, 0); x.fillStyle = '#1d1c63'; x.fillText(BACK.honest, 0, 0); x.restore(); }
      // the flyer's feature lines on the clouds below: blue squares, navy heads, a soft white halo
      { let y = M(74); const L0 = M(6.5), TW = M(92);
        for (const [hd, tx] of BACK.feats) { x.textAlign = 'left'; x.lineJoin = 'round';
          x.fillStyle = '#2b62c4'; x.strokeStyle = '#fff'; x.lineWidth = M(.5); x.strokeRect(L0, y - M(2.6), M(2.5), M(2.5)); x.fillRect(L0, y - M(2.6), M(2.5), M(2.5));
          x.font = `800 ${M(3.05)}px S_MR8`; x.lineWidth = M(.8); x.strokeStyle = 'rgba(255,255,255,.95)'; x.strokeText(hd, L0 + M(4.4), y); x.fillStyle = '#1d1c63'; x.fillText(hd, L0 + M(4), y); y += M(3.6);
          if (tx) { x.font = `500 ${M(2.45)}px S_MR5`; x.lineWidth = M(.6); x.strokeText(tx, L0 + M(4), y, TW); x.fillStyle = '#26245e'; x.fillText(tx, L0 + M(4), y, TW); y += M(3.0); }
          y += M(1.9); } }
      R['original/back-panel.png'] = c.toDataURL('image/png'); }

    // ---- disc: the PS teal disc at 1,600 px ----
    { const D = I.D, N = 1600, k = N / D.width, c = H.canvas(N, N), x = ctx(c); x.imageSmoothingQuality = 'high';
      const m = H.canvas(D.width * 2, D.height * 2), mx = ctx(m); mx.imageSmoothingQuality = 'high'; mx.drawImage(D, 0, 0, m.width, m.height); x.drawImage(m, 0, 0, N, N);
      const id = x.getImageData(0, 0, N, N), d = id.data; const TEAL = [72, 160, 160];
      // the teal: sample the ground in a clear patch (scan x 560–600, y 180–220)
      { const hist = new Map(); for (let i = 0; i < N * N; i += 7) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (d[i * 4 + 3] > 250 && g > r + 40 && b > r + 30) { const key = (r >> 3) + ',' + (g >> 3) + ',' + (b >> 3); hist.set(key, (hist.get(key) || 0) + 1); } }
        const top = [...hist.entries()].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number); for (let q = 0; q < 3; q++) TEAL[q] = top[q] * 8 + 4; }
      let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      const box = (a, b, cc, e) => { for (let y = Math.round(b * k); y < e * k; y++) for (let X = Math.round(a * k); X < cc * k; X++) { const i = (y * N + X) * 4; d[i] = d[i + 1] = d[i + 2] = -1; } };
      box(34, 260, 150, 402); box(146, 260, 238, 360); box(150, 360, 222, 404); box(472, 262, 590, 386); // console logo and NTSC box; small print; compact disc mark; Konami plate
      for (let i = 0; i < N * N; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], dist = Math.hypot(r - TEAL[0], g - TEAL[1], b - TEAL[2]);
        const t = dist < 42 ? 1 : dist < 70 ? (70 - dist) / 28 : 0; if (t > 0) { const n = (rnd() - .5) * 5; for (let q = 0; q < 3; q++) d[i * 4 + q] = d[i * 4 + q] * (1 - t) + (TEAL[q] + n) * t; } }
      x.putImageData(id, 0, 0);
      // the cleared boxes, flat teal (putImageData clamps the -1 marks to 0, so paint them now)
      x.fillStyle = `rgb(${TEAL})`; for (const [a, b, cc, e] of [[34, 260, 150, 402], [146, 260, 238, 360], [150, 360, 222, 404], [472, 262, 590, 386]]) x.fillRect(a * k, b * k, (cc - a) * k, (e - b) * k);
      liftTitle(x, Math.round(140 * k), Math.round(470 * k), Math.round(505 * k), Math.round(582 * k), k, Math.round(545 * k));
      // the TM after the title, before the logo goes on
      x.fillStyle = `rgb(${TEAL})`; x.fillRect(444 * k, 568 * k, 32 * k, 18 * k);
      // the foot of the plinth under the title, smudged by the lift: cleared to teal, the logo's ribbon sits on it
      x.fillRect(146 * k, 546 * k, 344 * k, 60 * k);
      const LW = 392 * k, LH = LW * LOGO.height / LOGO.width; x.drawImage(LOGO, 322 * k - LW / 2, 574 * k - LH, LW, LH);
      R['original/disc-art.png'] = c.toDataURL('image/png'); }
    return R;
  }, { FONTS, BACK });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) console.log((await build()).join(', '));
