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
    R['original/front.png'] = c.toDataURL('image/png');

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

    // ---- back ground: cream with a faint ring watermark
    const S = 1600, bg = H.canvas(S, S), gx = ctx(bg); gx.fillStyle = '#f3e8cf'; gx.fillRect(0, 0, S, S);
    gx.strokeStyle = 'rgba(190,160,100,.22)'; gx.lineWidth = 46; gx.beginPath(); gx.arc(S * .52, S * .5, S * .34, 0, 7); gx.stroke();
    gx.lineWidth = 30; gx.beginPath(); gx.moveTo(S * .18, S * .5); gx.lineTo(S * .86, S * .5); gx.stroke();
    gx.fillStyle = 'rgba(190,160,100,.2)'; gx.beginPath(); gx.arc(S * .52, S * .5, S * .075, 0, 7); gx.fill();
    // the heroes sit on the ground in the spare space: Mint under the copy at the left, Mark under the shot at the right
    const put = (im, fx, fy, fw) => { const w = S * fw, h = w * im.height / im.width; gx.drawImage(im, S * fx, S * fy, w, h); };
    put(MINT, .215, .535, .16); put(MARK, .765, .44, .235);
    R['original/back-bg.png'] = bg.toDataURL('image/png');
    return R;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) build().then(f => console.log('pokemon-tcg2-gr:', f.join(', ')));
