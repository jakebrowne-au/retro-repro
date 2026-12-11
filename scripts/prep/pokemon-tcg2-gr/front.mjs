// Pokémon Trading Card Game 2 (Great Rocket-dan Sanjō!), “Original, in English” (games/pokemon-tcg2-gr/STATUS.md).
// Japanese Game Boy Color box (2001) as if Nintendo had put it out in PAL, only the words changed. Writes
// games/pokemon-tcg2-gr/art/original/:
// logo.png     the English title lockup (Jake's clear logo, scans/logo-invasion-clear-1280.png), trimmed
// front.png    the Japanese front painting without the GBC band and the corner mark: cropped to the art area's
//              proportions (103.8 × 129 mm), a dark scrim at the foot, the English logo where the katakana stood
// shot-1.png   the GR Island map cropped from the Japanese back's own screenshot (stand-in until real captures)
// mark.png, mint.png   the two heroes cut off the cream ground of the Japanese back (flood fill from the border)
// back-bg.png  the back's ground: cream with a faint Poké Ball ring watermark (generic circles)
// Coordinates are pixels of scans/front-japan.png (1280 × 1626) and scans/back-japan.png (1280 × 1612).
import fs from 'fs';
import { runIn } from '../lib/run.mjs';

export const FILES = { F: 'scans/front-japan.png', B: 'scans/back-japan.png', L: 'scans/logo-invasion-clear-1280.png' };

export async function build() {
  const A = 'games/pokemon-tcg2-gr/art/';
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f}`);
  return runIn(A, FILES, async (I, H) => {
    const R = {}, ctx = c => c.getContext('2d', { willReadFrequently: true });
    // ---- logo ----
    const L = I.L, lc = H.canvas(L.width, L.height); ctx(lc).drawImage(L, 0, 0);
    const LOGO = H.trim(lc); R['original/logo.png'] = LOGO.toDataURL('image/png');

    // ---- front: crop x 190–1280, y 100–1454 (the art area's shape; drops the band, the © mark and the katakana foot)
    const CX0 = 190, CY0 = 100, CW = 1090, CH = 1354;
    const c = H.canvas(CW, CH), x = ctx(c); x.imageSmoothingQuality = 'high'; x.drawImage(I.F, CX0, CY0, CW, CH, 0, 0, CW, CH);
    // scrim: soft black ellipse behind the logo, a foot gradient and a patch over the COLOR burst's edge on the left
    const FL = H.canvas(LOGO.width, 484); ctx(FL).drawImage(LOGO, 0, 0); // the title lockup without its red GAME BOY COLOR EXCLUSIVE line (the band says it)
    const lw = CW * .9, lh = lw * FL.height / FL.width, lx = (CW - lw) / 2, ly = CH - lh - 175;
    // scrim: a near-black ellipse behind the logo (hides the katakana logo under it), a gradient at the foot
    const R0 = lw * .66; x.save(); x.translate(CW / 2, ly + lh / 2 + 6); x.scale(1, .56);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, R0); g.addColorStop(0, 'rgba(0,0,0,.96)'); g.addColorStop(.62, 'rgba(0,0,0,.94)'); g.addColorStop(.85, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(-CW, -CH * 2, CW * 2, CH * 4); x.restore();
    const g2 = x.createLinearGradient(0, CH - 420, 0, CH); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(.22, 'rgba(0,0,0,.97)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g2; x.fillRect(0, CH - 420, CW, 420);
    x.drawImage(FL, lx, ly, lw, lh);
    // card-edge keyline, as on a trading card
    x.save(); x.lineJoin = 'round'; const kp = 24, kr = 38;
    const rrp = (cx, X0, Y0, X1, Y1, r) => { cx.beginPath(); cx.moveTo(X0 + r, Y0); cx.arcTo(X1, Y0, X1, Y1, r); cx.arcTo(X1, Y1, X0, Y1, r); cx.arcTo(X0, Y1, X0, Y0, r); cx.arcTo(X0, Y0, X1, Y0, r); cx.closePath(); };
    rrp(x, kp, kp, CW - kp, CH - kp, kr); x.strokeStyle = 'rgba(0,0,0,.8)'; x.lineWidth = 11; x.stroke(); x.strokeStyle = 'rgba(255,214,70,.95)'; x.lineWidth = 5; x.stroke(); x.restore();
    // ribbon in the foot between the publisher slot and the seal slot: a real claim from the Japanese back
    { const rx0 = 270, rx1 = 850, ry = CH - 128, rh = 70, nt = 22; x.save(); x.beginPath(); x.moveTo(rx0, ry); x.lineTo(rx1, ry); x.lineTo(rx1 - nt, ry + rh / 2); x.lineTo(rx1, ry + rh); x.lineTo(rx0, ry + rh); x.lineTo(rx0 + nt, ry + rh / 2); x.closePath();
      const rg = x.createLinearGradient(0, ry, 0, ry + rh); rg.addColorStop(0, '#f0393c'); rg.addColorStop(1, '#b3151b'); x.fillStyle = rg; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineJoin = 'round'; x.stroke();
      const t = 'ABOUT 2× THE CARDS OF THE FIRST GAME!'; let fs = 40; x.font = `${fs}px Impact, "Arial Black", sans-serif`; while (x.measureText(t).width > rx1 - rx0 - 70) x.font = `${--fs}px Impact, "Arial Black", sans-serif`;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 7; x.strokeStyle = '#4a0709'; x.strokeText(t, (rx0 + rx1) / 2, ry + rh / 2 + 2); x.fillStyle = '#fff'; x.fillText(t, (rx0 + rx1) / 2, ry + rh / 2 + 2); x.restore(); }
    R['original/front.png'] = c.toDataURL('image/png');

    // ---- orbs cut from the Japanese front (circles, soft edge): bullets for the back and decoration for the sides
    const orb = (cx0, cy0, r, out) => { const o = H.canvas(2 * r, 2 * r), ox = ctx(o); ox.drawImage(I.F, cx0 - r, cy0 - r, 2 * r, 2 * r, 0, 0, 2 * r, 2 * r);
      ox.globalCompositeOperation = 'destination-in'; const gr = ox.createRadialGradient(r, r, r * .9, r, r, r); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ox.fillStyle = gr; ox.fillRect(0, 0, 2 * r, 2 * r); return o; };
    const ORBS = [orb(400, 232, 205), orb(1030, 330, 158), orb(728, 788, 138), orb(338, 592, 70)]; // leaf, fire, GR ball, fist
    ['leaf', 'fire', 'gr', 'fist'].forEach((n, i) => { R[`original/orb-${n}.png`] = ORBS[i].toDataURL('image/png'); });

    // ---- back pieces ----
    const B = I.B, bc = H.canvas(B.width, B.height), bx = ctx(bc); bx.drawImage(B, 0, 0);
    // shot: the GR Island map screenshot, 160:144, above its caption strip
    { const sx = 848, sy = 447, sh = 306, sw = Math.round(sh * 160 / 144), o = H.canvas(sw, sh); ctx(o).drawImage(B, sx + 4, sy, sw, sh, 0, 0, sw, sh); R['original/shot-1.png'] = o.toDataURL('image/png'); }
    // heroes: flood the cream ground from the box border, dark outlines stop it
    const cut = (x0, y0, x1, y1) => { const W = x1 - x0, Hh = y1 - y0, o = H.canvas(W, Hh), ox = ctx(o); ox.drawImage(B, x0, y0, W, Hh, 0, 0, W, Hh);
      const id = ox.getImageData(0, 0, W, Hh), d = id.data, seen = new Uint8Array(W * Hh), st = [];
      const cream = i => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return r > 185 && g > 165 && b > 120 && r - b > 4 && r - b < 80 && Math.min(r, g, b) > 120; };
      for (let X = 0; X < W; X++) st.push(X, (Hh - 1) * W + X); for (let y = 0; y < Hh; y++) st.push(y * W, y * W + W - 1);
      while (st.length) { const i = st.pop(); if (seen[i] || !cream(i)) continue; seen[i] = 1; const X = i % W, y = (i / W) | 0; if (X > 0) st.push(i - 1); if (X < W - 1) st.push(i + 1); if (y > 0) st.push(i - W); if (y < Hh - 1) st.push(i + W); }
      for (let i = 0; i < W * Hh; i++) if (seen[i]) d[i * 4 + 3] = 0;
      // keep only the biggest connected piece (drops stray glyph bits of the headline and the rule under it)
      const lab = new Int32Array(W * Hh), sizes = [0]; let n = 0;
      for (let s0 = 0; s0 < W * Hh; s0++) { if (lab[s0] || d[s0 * 4 + 3] === 0) continue; n++; let cnt = 0; const stk = [s0]; lab[s0] = n;
        while (stk.length) { const i = stk.pop(); cnt++; const X = i % W, y = (i / W) | 0;
          for (const j of [X > 0 ? i - 1 : -1, X < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < Hh - 1 ? i + W : -1]) if (j >= 0 && !lab[j] && d[j * 4 + 3] !== 0) { lab[j] = n; stk.push(j); } }
        sizes.push(cnt); }
      let best = 1; for (let k = 1; k <= n; k++) if (sizes[k] > sizes[best]) best = k;
      for (let i = 0; i < W * Hh; i++) if (lab[i] !== best) d[i * 4 + 3] = 0;
      ox.putImageData(id, 0, 0); return H.trim(o); };
    const MARK = cut(925, 50, 1280, 438), MINT = cut(8, 420, 322, 880);
    R['original/mark.png'] = MARK.toDataURL('image/png'); R['original/mint.png'] = MINT.toDataURL('image/png');

    // ---- back ground: a binder page (cream paper, punched strip with three holes, margin rule, faint ring watermark)
    const S = 1600, bg = H.canvas(S, S), gx = ctx(bg); gx.fillStyle = '#f3e8cf'; gx.fillRect(0, 0, S, S);
    gx.strokeStyle = 'rgba(190,160,100,.2)'; gx.lineWidth = 46; gx.beginPath(); gx.arc(S * .56, S * .52, S * .33, 0, 7); gx.stroke();
    gx.lineWidth = 30; gx.beginPath(); gx.moveTo(S * .23, S * .52); gx.lineTo(S * .89, S * .52); gx.stroke();
    gx.fillStyle = 'rgba(190,160,100,.18)'; gx.beginPath(); gx.arc(S * .56, S * .52, S * .07, 0, 7); gx.fill();
    // punched strip down the left with its shadow, three holes with reinforcement rings
    const sg = gx.createLinearGradient(0, 0, S * .075, 0); sg.addColorStop(0, '#e6d6b0'); sg.addColorStop(.86, '#efe1c0'); sg.addColorStop(1, 'rgba(120,95,50,.28)'); gx.fillStyle = sg; gx.fillRect(0, 0, S * .075, S);
    for (const hy of [.2, .5, .74]) { const hx = S * .037, hr = S * .0145;
      gx.beginPath(); gx.arc(hx, S * hy, hr * 1.9, 0, 7); gx.fillStyle = 'rgba(255,255,255,.55)'; gx.fill(); gx.strokeStyle = 'rgba(120,95,50,.35)'; gx.lineWidth = 2; gx.stroke();
      const hg = gx.createRadialGradient(hx, S * hy - hr * .3, hr * .2, hx, S * hy, hr); hg.addColorStop(0, '#4a3f2a'); hg.addColorStop(1, '#85775a'); gx.beginPath(); gx.arc(hx, S * hy, hr, 0, 7); gx.fillStyle = hg; gx.fill(); }
    gx.strokeStyle = 'rgba(205,70,70,.38)'; gx.lineWidth = 3; for (const mx of [.088, .0925]) { gx.beginPath(); gx.moveTo(S * mx, 0); gx.lineTo(S * mx, S); gx.stroke(); }
    // the heroes stand in the right column under the shot, with a soft shadow
    const put = (im, fx, fy, fw) => { const w = S * fw, h = w * im.height / im.width; gx.save(); gx.shadowColor = 'rgba(80,55,20,.35)'; gx.shadowBlur = 14; gx.shadowOffsetY = 6; gx.drawImage(im, S * fx, S * fy, w, h); gx.restore(); };
    put(MARK, .765, .355, .235); put(MINT, .79, .585, .13);
    R['original/back-bg.png'] = bg.toDataURL('image/png');

    // ---- sides (24 × 129 mm): night navy, three orbs between the title and the Nintendo oval
    { const W = 283, Hh = 1524, o = H.canvas(W, Hh), ox = ctx(o), g = ox.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0b1538'); g.addColorStop(1, '#1d3a8a'); ox.fillStyle = g; ox.fillRect(0, 0, W, Hh);
      ox.strokeStyle = 'rgba(160,200,255,.35)'; ox.lineWidth = 3; for (let k = 0; k < 7; k++) { ox.beginPath(); let px = 30 + k * 36, py = 0; ox.moveTo(px, py); while (py < Hh) { py += 40 + (k * 17) % 30; px += ((py * 7 + k * 13) % 41) - 20; ox.lineTo(px, py); } ox.stroke(); }
      const od = 196; [[2, .43], [0, .54], [1, .65]].forEach(([i, fy]) => ox.drawImage(ORBS[i], (W - od) / 2, Hh * fy - od / 2, od, od));
      R['original/side.png'] = o.toDataURL('image/png'); }
    // ---- ends (129 × 24 mm): a strip of the painting's lightning and cards, darkened so lettering reads
    { const W = 1524, Hh = 283, o = H.canvas(W, Hh), ox = ctx(o), sw = 1090, sh = Math.round(sw * Hh / W); ox.drawImage(I.F, 190, 330, sw, sh, 0, 0, W, Hh); ox.fillStyle = 'rgba(0,0,0,.42)'; ox.fillRect(0, 0, W, Hh); R['original/end.png'] = o.toDataURL('image/png'); }
    return R;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) build().then(f => console.log('pokemon-tcg2-gr:', f.join(', ')));
