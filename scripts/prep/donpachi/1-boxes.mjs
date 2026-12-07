// The “Original, in English” editions of Cave's two PlayStation shooters, built as one set (research/donpachi.md;
// Jake's pick, 6 December 2026: “Agree with your recommendations”): SPS's Japanese boxes as if SPS had released them in
// PAL, with only the words changed.
// Per game this writes games/<slug>/art/original/:
// front.png       the Japanese front in the 123 × 103.5 mm window above the PAL band.
//                 DonPachi: the 1996 first-print front (LaunchBox's 384 px copy, the only one without the obi), the
//                 corner PlayStation logo, SPS and the copyright line lifted, SPS set again in the window's corner.
//                 DoDonPachi: rebuilt on its white ground: the brush logo keyed out and set again, the vertical katakana
//                 アーケード完全移植!! set in English down the left edge, SPS in the corner.
// back-panel.png  103 × 128 mm at 600 dpi (3 mm bleed top and bottom); the PAL right column is the renderer's.
//                 DonPachi: the Japanese back is thin (a pale wash, four screens), so it is redesigned in the front's look
//                 (DECISIONS.md, Back), with the 2001 Cyclone Best line-art mech as its ground, so both covers are in the
//                 box. DoDonPachi: the Japanese back is busy with game content, so it is kept and re-set at PAL
//                 proportions: the vertical slogans, the screen grid, the three feature badges, the caution box.
// disc-art.png    1,400 px. DonPachi: the first-print disc, its printed legal matter lifted. DoDonPachi: the retail disc is
//                 not online (only the demo disc), so it is drawn in the front's style until Jake's scan arrives.
// sps.png         SPS's logo cut from the scan, for the disc and the manual.
// Translations: Claude, 6 December 2026, from the scans (ASSUMED until checked; see each game's sources.md).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { ANTON: font('anton-latin-400-normal'), COND: font('barlow-condensed-latin-600-normal'), COND8: font('barlow-condensed-latin-800-normal'), BODY: font('barlow-latin-500-normal'), BODY6: font('barlow-latin-600-normal') };
const CAUTION = 'Read this manual and your PlayStation instruction manual before use. Young children should have an adult read them first.';

export const GAMES = {
  donpachi: {
    serial: 'SLPS-00548',
    files: { F: 'launchbox/box-front-japan-2.jpg', D: 'launchbox/disc-japan.png', CY: 'cyclone/front.jpg', S1: 'psxdc/ss9.jpg', S2: 'psxdc/ss2.jpg', S3: 'psxdc/ss7.jpg', S4: 'psxdc/ss12.jpg' },
    front: { y0: 16, lifts: [[322, 0, 384, 58], [288, 334, 384, 384], [196, 364, 292, 384]], sps: [289, 336, 381, 381] },
    disc: { lifts: [[64, 214, 146, 292], [64, 296, 150, 318], [140, 212, 222, 309], [140, 308, 192, 336]],
      // the amber band under the legal matter: above L1 is black, below L1 and left of L2 is amber (scan px)
      band: { L1: [[110, 322], [220, 276]], L2: [[240, 290], [170, 365]], black: [205, 330, 230, 352], amber: [108, 334, 130, 346] } },
  },
  dodonpachi: {
    serial: 'SLPS-01364',
    files: { F: 'launchbox/box-front-japan.jpg', B: 'launchbox/box-back-japan.jpg', S1: 'psxdc/ss1.jpg', S2: 'psxdc/ss3.jpg', S3: 'psxdc/ss8.jpg', S4: 'psxdc/ss14.jpg', S5: 'psxdc/ss15.jpg', S6: 'psxdc/ss10.jpg' },
    front: { logo: [190, 30, 487, 625], sps: [488, 548, 632, 604] },
    back: { sps: [262, 391, 372, 429] },
  },
};

export async function build(slug) {
  const G = GAMES[slug], A = `games/${slug}/art/`;
  fs.mkdirSync(A + 'original', { recursive: true });
  return runIn(A, G.files, async (I, H) => {
    const R = {};
    for (const [k, w] of [['ANTON', '400'], ['COND', '600'], ['COND8', '800'], ['BODY', '500'], ['BODY6', '600']]) { const ff = new FontFace('D_' + k, `url(${FONTS[k]})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const fnt = (k, px) => `${({ ANTON: 400, COND: 600, COND8: 800, BODY: 500, BODY6: 600 })[k]} ${px}px D_${k}`;
    const SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif';
    const cut = (im, [x0, y0, x1, y1]) => { const c = H.canvas(x1 - x0, y1 - y0); c.getContext('2d').drawImage(im, -x0, -y0); return c; };
    const liftAll = (x, W, Ht, rects, o = {}) => { const id = x.getImageData(0, 0, W, Ht), m = new Uint8Array(W * Ht);
      for (const [x0, y0, x1, y1] of rects) for (let y = Math.max(0, y0); y < Math.min(Ht, y1); y++) for (let X = Math.max(0, x0); X < Math.min(W, x1); X++) m[y * W + X] = 1;
      H.fill(id.data, W, Ht, m, { grain: 3, soft: 2, ...o }); x.putImageData(id, 0, 0); };
    const wrap = (x, t, w) => { const out = []; for (const para of t.split('\n')) { let ln = ''; for (const wd of para.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; } out.push(ln); } return out; };
    // fit one line of text to a width (px), returning the font size
    const fitW = (x, k, t, w, max) => { x.font = fnt(k, 100); return Math.min(max || 1e9, 100 * w / x.measureText(t).width); };
    // a text block in mm on a 600 dpi panel: wraps and shrinks to fit h
    const K6 = 600 / 25.4, M = v => v * K6, Y = v => (3 + v) * K6;
    const block = (x, b) => { let s = b.s, lh = b.lh || b.s * 1.28, ls;
      for (;;) { x.font = fnt(b.f, M(s)); ls = wrap(x, b.t, M(b.w)); if (!b.h || ls.length * lh <= b.h || s < b.s * .7) break; s *= .97; lh *= .97; }
      x.save(); x.translate(M(b.x), Y(b.y)); if (b.rot) x.rotate(b.rot * Math.PI / 180); x.textBaseline = 'top'; x.font = fnt(b.f, M(s)); x.textAlign = b.a || 'left';
      const ax = b.a === 'center' ? M(b.w) / 2 : b.a === 'right' ? M(b.w) : 0;
      ls.forEach((l, i) => { if (b.ol) { x.lineJoin = 'round'; x.strokeStyle = b.ol[0]; x.lineWidth = M(b.ol[1]); x.strokeText(l, ax, M(i * lh)); }
        if (b.glow) { x.shadowColor = b.glow; x.shadowBlur = M(.6); } x.fillStyle = b.c; x.fillText(l, ax, M(i * lh)); x.shadowBlur = 0; });
      x.restore(); };
    const rr = (x, X1, Y1, w, h, q) => { x.beginPath(); x.moveTo(X1 + q, Y1); x.arcTo(X1 + w, Y1, X1 + w, Y1 + h, q); x.arcTo(X1 + w, Y1 + h, X1, Y1 + h, q); x.arcTo(X1, Y1 + h, X1, Y1, q); x.arcTo(X1, Y1, X1 + w, Y1, q); x.closePath(); };
    // a screenshot in a thin frame; crop in source px
    const shot = (x, im, mx, my, mw, mh, crop, frame = '#111') => { const [sx, sy, sw, sh] = crop || [0, 0, im.width, im.height]; x.save(); x.imageSmoothingQuality = 'high';
      x.drawImage(im, sx, sy, sw, sh, M(mx), Y(my), M(mw), M(mh)); x.lineWidth = M(.35); x.strokeStyle = frame; x.strokeRect(M(mx), Y(my), M(mw), M(mh)); x.restore(); };
    // the caution box, in English, in the original's yellow-headed frame (as the Persona set)
    const caution = (x, cx0, cy0, bw0) => { const f = bw0 / 47.6, bx = M(cx0), by = Y(cy0), bw = M(bw0), bh = M(19.6 * f), z = v => M(v * f);
      rr(x, bx, by, bw, bh, z(1.6)); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = z(.5); x.strokeStyle = '#14110c'; x.stroke();
      rr(x, bx + z(.9), by + z(.9), bw - z(1.8), z(4.6), z(.9)); x.fillStyle = '#ffe61e'; x.fill(); x.lineWidth = z(.25); x.stroke();
      const tx = bx + z(13.5), ty = by + z(1.6); x.beginPath(); x.moveTo(tx, ty + z(3.4)); x.lineTo(tx + z(1.95), ty); x.lineTo(tx + z(3.9), ty + z(3.4)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = z(.32); x.stroke();
      x.fillStyle = '#14110c'; x.font = `800 ${z(2.4)}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', tx + z(1.95), ty + z(2.15));
      x.textAlign = 'left'; x.font = `800 ${z(3.1)}px ${SANS}`; x.fillText('CAUTION', tx + z(5.4), by + z(3.25));
      x.font = `600 ${z(2.25)}px ${SANS}`; x.textBaseline = 'top'; wrap(x, CAUTION, bw - z(4)).forEach((l, i) => x.fillText(l, bx + z(2), by + z(6.9) + i * z(3.05))); x.textBaseline = 'alphabetic'; };
    const panel = () => { const c = H.canvas(Math.round(103 * K6), Math.round(128 * K6)); return [c, c.getContext('2d')]; };
    const OW = 2000, OH = Math.round(OW * 103.5 / 123), FM = OW / 123;

    if (slug === 'donpachi') {
      const F = I.F, SW = F.width, SH = F.height;
      const sps = cut(F, G.front.sps); R['original/sps.png'] = sps.toDataURL('image/png');
      { // front
        const s = H.canvas(SW, SH), sx = s.getContext('2d'); sx.drawImage(F, 0, 0); liftAll(sx, SW, SH, G.front.lifts, { grain: 4, soft: 2 });
        const o = H.canvas(OW, OH), x = o.getContext('2d'), k = OW / SW; x.imageSmoothingQuality = 'high';
        x.drawImage(s, 0, G.front.y0, SW, OH / k, 0, 0, OW, OH);
        // SPS again in the corner, screened onto the black ground (its own black adds nothing)
        const w = 19 * FM, h = w * sps.height / sps.width; x.globalCompositeOperation = 'screen'; x.drawImage(sps, OW - 3.6 * FM - w, 3.4 * FM, w, h); x.globalCompositeOperation = 'source-over';
        R['original/front.png'] = o.toDataURL('image/png');
      }
      { // back, redesigned: black, the Cyclone Best line-art mech as the ground
        const [c, x] = panel(), W = c.width, Ht = c.height; x.fillStyle = '#060509'; x.fillRect(0, 0, W, Ht);
        const CY = I.CY, cw = 505, ch = 390; // stops short of the corner PlayStation logo
        x.save(); x.globalAlpha = .8; x.imageSmoothingQuality = 'high'; x.drawImage(CY, 165, 0, cw, ch, M(-6), Y(-3), M(112), M(112 * ch / cw)); x.restore();
        { const g = x.createLinearGradient(0, Y(30), 0, Y(80)); g.addColorStop(0, 'rgba(6,5,9,0)'); g.addColorStop(1, 'rgba(6,5,9,1)'); x.fillStyle = g; x.fillRect(0, Y(30), W, M(50)); x.fillStyle = '#060509'; x.fillRect(0, Y(80), W, Ht); }
        { const g = x.createLinearGradient(0, 0, 0, Y(18)); g.addColorStop(0, 'rgba(6,5,9,.6)'); g.addColorStop(1, 'rgba(6,5,9,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Y(18)); }
        block(x, { t: 'The vertical shooter that set arcade fans alight –', x: 6, y: 4, w: 91, s: 3.5, f: 'COND8', c: '#ff3a1f', ol: ['#ffffff', .55] });
        block(x, { t: 'DonPachi is back, on PlayStation!!', x: 6, y: 9.4, w: 91, s: 5.6, f: 'COND8', c: '#ff3a1f', ol: ['#ffffff', .7] });
        // the big screen and the OPTION block
        shot(x, I.S1, 6, 18, 46, 34.5, null, '#f0a020');
        rr(x, M(55), Y(18.4), M(42), M(5.4), M(.8)); { const g = x.createLinearGradient(0, Y(18.4), 0, Y(23.8)); g.addColorStop(0, '#6aa8ff'); g.addColorStop(1, '#1438a8'); x.fillStyle = g; x.fill(); }
        block(x, { t: 'OPTION', x: 55, y: 19.3, w: 42, s: 3.4, f: 'COND8', c: '#ffffff', a: 'center' });
        block(x, { t: 'Choose your screen: YOKO (320 × 240) or YOKO (240 × 240), a wide screen with vertical scrolling, or TATE for a monitor turned on its side, with TATE (YOKO mode) to play it sideways. Pick from four levels of difficulty, and set it up just how you like.', x: 55, y: 25.6, w: 42, h: 26, s: 2.4, lh: 3.05, f: 'BODY', c: '#f2efe6' });
        // the Get Point swoosh
        x.save(); x.translate(M(51.5), Y(59)); x.rotate(-.04); x.beginPath(); x.ellipse(0, 0, M(48), M(6), 0, 0, Math.PI * 2);
        { const g = x.createLinearGradient(-M(48), 0, M(48), 0); g.addColorStop(0, 'rgba(160,110,255,.85)'); g.addColorStop(1, 'rgba(255,120,200,.85)'); x.fillStyle = g; x.fill(); } x.restore();
        block(x, { t: 'Score a Get Point (within 0.5 seconds)', x: 6, y: 53.4, w: 91, s: 3.9, f: 'COND8', c: '#ff2a1a', ol: ['#ffffff', .6], a: 'center' });
        block(x, { t: 'and rack up a huge score!!', x: 6, y: 58, w: 91, s: 5.2, f: 'COND8', c: '#ff2a1a', ol: ['#ffffff', .7], a: 'center' });
        // three screens
        [I.S2, I.S3, I.S4].forEach((im, i) => shot(x, im, 6 + i * 31.1, 66.4, 28.6, 21.45, null, '#f0a020'));
        block(x, { t: 'TYPE A · TYPE B · TYPE C – THREE FIGHTERS, EACH WITH A SPREAD SHOT AND A LASER', x: 6, y: 89, w: 91, s: 2.1, f: 'COND', c: '#f0a020', a: 'center' });
        // the renderer's feature strip (players, memory card, PAL) runs along the foot from trim y ≈ 109: keep clear
        caution(x, 6, 92, 38);
        { const w = 24, h = w * sps.height / sps.width; x.globalCompositeOperation = 'screen'; x.drawImage(sps, M(63), Y(92.6), M(w), M(h)); x.globalCompositeOperation = 'source-over'; }
        block(x, { t: '© ATLUS / CAVE 1995 · © 1996 S.P.S', x: 53, y: 105.4, w: 44, s: 1.7, f: 'BODY', c: '#a9a39a', a: 'center' });
        R['original/back-panel.png'] = c.toDataURL('image/png');
      }
      { // disc: the first-print disc with its printed legal matter lifted
        const D = I.D, W = D.width, Ht = D.height, s = H.canvas(W, Ht), sx = s.getContext('2d'); sx.drawImage(D, 0, 0); const d = sx.getImageData(0, 0, W, Ht).data;
        const bg = i => d[i * 4 + 3] < 20 || Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 238;
        let l = 0, r2 = W - 1, t = 0, b = Ht - 1; const my = Ht >> 1, mx = W >> 1;
        while (l < W && bg(my * W + l)) l++; while (r2 > 0 && bg(my * W + r2)) r2--; while (t < Ht && bg(t * W + mx)) t++; while (b > 0 && bg(b * W + mx)) b--;
        const cx = (l + r2) / 2, cy = (t + b) / 2, R0 = (r2 - l + b - t) / 4;
        { const id = sx.getImageData(0, 0, W, Ht), q = id.data; for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) if ((X - cx) ** 2 + (y - cy) ** 2 > (R0 - 3) ** 2) { const i = (y * W + X) * 4; q[i] = q[i + 1] = q[i + 2] = 14; q[i + 3] = 255; } sx.putImageData(id, 0, 0); }
        { // repaint the lifted areas flat, black or amber by side of the band's edges, with a little grain and a soft edge
          const B = G.disc.band, id = sx.getImageData(0, 0, W, Ht), q = id.data, avg = ([x0, y0, x1, y1]) => { const a = [0, 0, 0]; let n = 0; for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) { const i = (y * W + X) * 4; for (let k = 0; k < 3; k++) a[k] += q[i + k]; n++; } return a.map(v => v / n); };
          const amb = avg(B.amber), side = ([[ax, ay], [bx, by]], X, y) => (bx - ax) * (y - ay) - (by - ay) * (X - ax);
          const m = new Uint8Array(W * Ht); for (const [x0, y0, x1, y1] of G.disc.lifts) for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) m[y * W + X] = 1;
          const tgt = new Float32Array(W * Ht * 3); let sd = 9; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
          // the black is the photo's own, shaded: a push-pull fill over the lifts and the whole band, so no amber leaks in
          const isAm = i => { const X = i % W, y = (i / W) | 0; return side(B.L1, X, y) > 0 && side(B.L2, X, y) > 0; };
          const bm = new Uint8Array(W * Ht); for (let i = 0; i < W * Ht; i++) bm[i] = m[i] || (isAm(i) && q[i * 4] > q[i * 4 + 2] + 40) ? 1 : 0;
          const dark = new Uint8ClampedArray(q); H.fill(dark, W, Ht, H.dil(bm, W, Ht, 3), { grain: 0, soft: 1 });
          for (let i = 0; i < W * Ht; i++) { const n = (rnd() - .5) * 5; for (let k = 0; k < 3; k++) tgt[i * 3 + k] = (isAm(i) ? amb[k] : dark[i * 4 + k]) + n; }
          const c1 = H.canvas(W, Ht), x1 = c1.getContext('2d'), im = x1.createImageData(W, Ht); for (let i = 0; i < W * Ht; i++) im.data[i * 4 + 3] = m[i] ? 255 : 0; x1.putImageData(im, 0, 0);
          const c2 = H.canvas(W, Ht), x2 = c2.getContext('2d'); x2.filter = 'blur(1.5px)'; x2.drawImage(c1, 0, 0); const fa = x2.getImageData(0, 0, W, Ht).data;
          for (let i = 0; i < W * Ht; i++) { const t = m[i] ? 1 : Math.min(1, fa[i * 4 + 3] / 255 * 1.6); if (t > 0) for (let k = 0; k < 3; k++) q[i * 4 + k] = q[i * 4 + k] * (1 - t) + tgt[i * 3 + k] * t; }
          sx.putImageData(id, 0, 0); }
        const N = 1400, o = H.canvas(N, N), x = o.getContext('2d'); x.imageSmoothingQuality = 'high';
        x.drawImage(s, cx - R0, cy - R0, 2 * R0, 2 * R0, 0, 0, N, N);
        R['original/disc-art.png'] = o.toDataURL('image/png');
      }
    }

    if (slug === 'dodonpachi') {
      const F = I.F;
      // the brush logo with DODONPACHI across it, keyed off the white ground
      const lg = cut(F, G.front.logo), lx = lg.getContext('2d'); H.keyWhite(lx, lg.width, lg.height, { min: 232, chroma: 30 }); const logo = H.trim(lg);
      const logoK = (() => { const c = H.canvas(logo.width, logo.height), x = c.getContext('2d'); x.drawImage(logo, 0, 0); const W = c.width, Ht = c.height, id = x.getImageData(0, 0, W, Ht), d = id.data, a0 = new Uint8Array(W * Ht);
        for (let i = 0; i < W * Ht; i++) a0[i] = d[i * 4 + 3] < 128 ? 1 : 0;
        for (let y = 0; y < Ht; y++) for (let X = 0; X < W; X++) { const i = y * W + X; if (a0[i]) continue; let edge = false;
          for (let dy = -3; dy <= 3 && !edge; dy++) for (let dx = -3; dx <= 3; dx++) { const yy = y + dy, xx = X + dx; if (yy < 0 || xx < 0 || yy >= Ht || xx >= W || a0[yy * W + xx]) { edge = true; break; } }
          if (!edge) continue; const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], mn = Math.min(r, g, b), mx = Math.max(r, g, b);
          if (mn > 110 && mx - mn < 60) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 8; } }
        x.putImageData(id, 0, 0); return c; })();
      const sps = cut(F, G.front.sps); R['original/sps.png'] = sps.toDataURL('image/png');
      { // front, on DonPachi's black (Jake, 7 December 2026: the white SPS front read bland next to DonPachi): the brush logo
        // large over a dimmed, blurred blow-up of the in-game boss (ss1), an orange flare behind it, the English line in heavy white
        const o = H.canvas(OW, OH), x = o.getContext('2d'); x.fillStyle = '#050304'; x.fillRect(0, 0, OW, OH); x.imageSmoothingQuality = 'high';
        { const B = I.S1, gx = 82, gy = 44, gw = 156, gh = 168; // ss1's play field inside the pillarbox, below the score bar and above the bomb row
          const bh = OH * 1.2, bw = bh * gw / gh, bx = 70 * FM - bw / 2; x.save(); x.filter = `blur(${.6 * FM}px) saturate(1.35) brightness(.55)`;
          x.drawImage(B, gx, gy, gw, gh, bx, -.1 * OH, bw, bh); x.restore();
          for (const [a, b] of [[bx - 1, bx + 22 * FM], [bx + bw + 1, bx + bw - 22 * FM]]) { const g = x.createLinearGradient(a, 0, b, 0); g.addColorStop(0, '#050304'); g.addColorStop(1, 'rgba(5,3,4,0)'); x.fillStyle = g; x.fillRect(Math.min(a, b) - 2 * FM * (a > b ? 0 : 1), 0, Math.abs(b - a) + 2 * FM, OH); }
          x.fillStyle = '#050304'; x.fillRect(0, 0, bx, OH); x.fillRect(bx + bw, 0, OW, OH); }
        { const v = x.createRadialGradient(70 * FM, 42 * FM, 22 * FM, 70 * FM, 50 * FM, 90 * FM); v.addColorStop(0, 'rgba(5,3,4,0)'); v.addColorStop(1, 'rgba(5,3,4,.9)'); x.fillStyle = v; x.fillRect(0, 0, OW, OH); }
        { x.globalCompositeOperation = 'screen'; const f = x.createRadialGradient(70 * FM, 30 * FM, 0, 70 * FM, 30 * FM, 48 * FM);
          f.addColorStop(0, 'rgba(255,170,60,.85)'); f.addColorStop(.35, 'rgba(240,90,20,.4)'); f.addColorStop(1, 'rgba(120,20,0,0)'); x.fillStyle = f; x.fillRect(0, 0, OW, OH); x.globalCompositeOperation = 'source-over'; }
        const lh = 97 * FM, lw = lh * logo.width / logo.height; x.save(); x.shadowColor = 'rgba(255,120,30,.55)'; x.shadowBlur = 4 * FM; x.drawImage(logoK, 70 * FM - lw / 2, 3.4 * FM, lw, lh); x.restore();
        // アーケード完全移植!! in English, down the left edge, reading top to bottom, heavy and white as the katakana was heavy and black
        // it starts below the PAL frame's PlayStation logo box and PAL label (the manual cover's sit lower than the box's)
        const t = 'ARCADE-PERFECT CONVERSION!!', len = 70 * FM, fs = fitW(x, 'ANTON', t, len);
        x.save(); x.translate(4.2 * FM, 30.5 * FM); x.rotate(Math.PI / 2); x.font = fnt('ANTON', fs); x.textBaseline = 'alphabetic';
        x.lineJoin = 'round'; x.strokeStyle = '#000000'; x.lineWidth = fs * .12; x.strokeText(t, 0, 0); x.fillStyle = '#ffffff'; x.fillText(t, 0, 0); x.restore();
        // SPS keyed off its white and set again, outlined white so its blue holds on black (no plate)
        const sk = cut(F, G.front.sps), skx = sk.getContext('2d'); H.keyWhite(skx, sk.width, sk.height, { min: 225, chroma: 40 }); const spk = H.outline(H.trim(sk), 3);
        const w = 21 * FM, h = w * spk.height / spk.width; x.drawImage(spk, OW - 3 * FM - w, OH - 3 * FM - h, w, h);
        R['original/front.png'] = o.toDataURL('image/png');
      }
      { // back, kept and re-set at PAL proportions
        const [c, x] = panel(), W = c.width, Ht = c.height; x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, Ht);
        // the three vertical slogans, top to bottom, as on the Japanese back
        ['Super slow-motion!!', 'Easy Kids Mode!!', 'Every explosion pattern reproduced!!'].forEach((t, i) => {
          const xx = 13.6 - i * 4.7; x.save(); x.translate(M(xx), Y(4 + i * 7)); x.rotate(Math.PI / 2); const fs = Math.min(M(3.9), fitW(x, 'ANTON', t, M(93 - i * 7)));
          x.font = fnt('ANTON', fs); x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.strokeStyle = '#ffffff'; x.lineWidth = fs * .1; x.strokeText(t, 0, 0); x.fillStyle = '#111'; x.fillText(t, 0, 0); x.restore(); });
        // the screen grid: TATE screens, cropped from the psxdatacenter captures (playfield x 70–251)
        const sw = 24.5, sh = sw * 240 / 181, cr = [70, 0, 181, 240], gx = 21;
        [I.S1, I.S2, I.S3].forEach((im, i) => shot(x, im, gx + i * (sw + 1.4), 3, sw, sh, cr));
        [I.S4, I.S5, I.S6].forEach((im, i) => shot(x, im, gx + i * (sw + 1.4), 4.4 + sh, sw, sh, cr));
        block(x, { t: 'All screens are from the PlayStation version in development (TATE screen).', x: gx, y: 5.6 + 2 * sh, w: 78, s: 1.75, f: 'BODY', c: '#333' });
        // the middle copy and the three badges, in a band under the grid
        const by = 9 + 2 * sh;
        block(x, { t: 'More thrills than you could ever count, and the speed to match: the legendary shooter awakens.', x: gx, y: by, w: 36, h: 15, s: 2.6, lh: 3.3, f: 'BODY6', c: '#111' });
        [['Choose from three fighters', '#1948c8'], ['Multi-bomber system', '#167a3a'], ['Get Point system', '#d81c1c']].forEach(([t, col], i) => {
          const yy = by + i * 5.4; rr(x, M(60), Y(yy), M(37), M(4.5), M(2.25)); x.fillStyle = col; x.fill();
          block(x, { t, x: 60, y: yy + .85, w: 37, s: 2.55, f: 'COND8', c: '#ffffff', a: 'center' }); });
        caution(x, gx, 91.4, 38);
        const SB = cut(I.B, G.back.sps), w = 30, h = w * SB.height / SB.width; x.globalCompositeOperation = 'multiply'; x.drawImage(SB, M(64), Y(92.4), M(w), M(h)); x.globalCompositeOperation = 'source-over';
        block(x, { t: '© S.P.S Co., Ltd. 1998\n© ATLUS / CAVE 1995 1996 1997', x: 64, y: 93.6 + h, w: 34, s: 1.75, lh: 2.3, f: 'BODY', c: '#333' });
        R['original/back-panel.png'] = c.toDataURL('image/png');
      }
      { // disc, drawn in the front's style: white, the brush logo to the right of the hole
        const N = 1400, mm = N / 120, o = H.canvas(N, N), x = o.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, N, N); x.imageSmoothingQuality = 'high';
        x.strokeStyle = '#ef6a1a'; x.lineWidth = .9 * mm; x.beginPath(); x.arc(N / 2, N / 2, 57.2 * mm, 0, Math.PI * 2); x.stroke();
        const lh = 66 * mm, lw = lh * logo.width / logo.height; x.drawImage(logo, 89 * mm - lw / 2, 27 * mm, lw, lh);
        R['original/disc-art.png'] = o.toDataURL('image/png');
      }
    }
    return R;
  }, { FONTS, G: GAMES[slug], slug, CAUTION });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) for (const s of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(GAMES)) { console.log('·', s); await build(s); }
