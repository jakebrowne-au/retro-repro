// Pokémon Green, “Western layout” (games/pokemon-green-western/STATUS.md): the front arranged as the PAL Red and Blue
// boxes are (the English logo across the top, the version’s Pokémon large below it and running off the bottom edge,
// the version set in rounded type at the foot by the renderer).
// Writes games/pokemon-green/art/original/front-western.png (1172 × 1500, the same art area as front.png):
// - Venusaur cut out of the Japanese front painting (art/launchbox/front-japan-vc.jpg, Ken Sugimori’s 1996 box art),
//   with the green halo it is painted with: the dark disc and the POCKET MONSTER TRAINER lettering round it are keyed
//   out by a flood from the roundel’s band, and the katakana logo that hides its feet is cut away at y 0.57.
// - A painted-looking green ground (dark at the edges, a pale haze behind the logo) standing in for the Western boxes’
//   airbrushed grounds. Nothing in it is a character or a logo.
// - The English logo (original/logo.png, written by front.mjs, so run that first) across the top.
// Scan coordinates are pixels of the 1172 × 1500 front.
import fs from 'fs';
import { runIn } from '../lib/run.mjs';

export const FILES = { F: 'launchbox/front-japan-vc.jpg', L: 'original/logo.png' };

export async function build() {
  const A = 'games/pokemon-green/art/';
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f} (see art/README.md; original/logo.png comes from front.mjs).`);
  return runIn(A, FILES, async (I) => {
    const R = {}, ctx = c => c.getContext('2d', { willReadFrequently: true });
    const F = I.F, W = F.width, HH = F.height;
    // ---- Venusaur ----
    const CX = 582, CY = 661, BAND = 470, YC = Math.round(.566 * HH), TOP = Math.round(.12 * HH);
    const sc = H.canvas(W, HH), sx = ctx(sc); sx.drawImage(F, 0, 0);
    const id = sx.getImageData(0, 0, W, HH), d = id.data, N = W * HH;
    // background: outside the dark disc, below the cut, or the disc’s near-black and the lettering’s pale green
    const forced = i => { const X = i % W, y = (i / W) | 0; return y >= YC || y < TOP || Math.hypot(X - CX, y - CY) >= BAND; };
    const bg = i => { if (forced(i)) return true; const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      const lum = .3 * r + .59 * g + .11 * b; if (lum < 62 && g < 100) return true;
      return Math.hypot(r - 0x63, g - 0xb2, b - 0x79) < 46; };
    const seen = new Uint8Array(N), st = [];
    for (let i = 0; i < N; i++) if (forced(i)) { seen[i] = 1; st.push(i); }
    while (st.length) { const i = st.pop(), X = i % W;
      for (const j of [X > 0 ? i - 1 : -1, X < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !seen[j] && bg(j)) { seen[j] = 1; st.push(j); } }
    // keep the largest unreached component (the figure), dropping specks of noise in the disc
    const lab = new Int32Array(N).fill(-1); let best = -1, bestN = 0;
    for (let s0 = 0; s0 < N; s0++) { if (seen[s0] || lab[s0] >= 0) continue; const q = [s0]; lab[s0] = s0; let n = 0;
      while (q.length) { const i = q.pop(), X = i % W; n++;
        for (const j of [X > 0 ? i - 1 : -1, X < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !seen[j] && lab[j] < 0) { lab[j] = s0; q.push(j); } }
      if (n > bestN) { bestN = n; best = s0; } }
    const mc = H.canvas(W, HH), mx = ctx(mc), mi = mx.createImageData(W, HH);
    for (let i = 0; i < N; i++) mi.data[i * 4 + 3] = lab[i] === best ? 255 : 0;
    mx.putImageData(mi, 0, 0);
    const bc = H.canvas(W, HH), bx = ctx(bc); bx.filter = 'blur(1.2px)'; bx.drawImage(mc, 0, 0);
    const ma = bx.getImageData(0, 0, W, HH).data;
    for (let i = 0; i < N; i++) { let a = ma[i * 4 + 3]; if ((i / W | 0) >= YC - 1) a = lab[i] === best ? 255 : 0; d[i * 4 + 3] = a; }
    sx.putImageData(id, 0, 0);

    // ---- ground ----
    const c = H.canvas(W, HH), x = ctx(c);
    const lg = x.createLinearGradient(0, 0, 0, HH); lg.addColorStop(0, '#1f6a37'); lg.addColorStop(.45, '#17562c'); lg.addColorStop(1, '#0a2f17');
    x.fillStyle = lg; x.fillRect(0, 0, W, HH);
    let s = 23; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    // airbrushed clouds: soft light and dark patches
    x.filter = 'blur(38px)';
    for (let k = 0; k < 70; k++) { const px = rnd() * W, py = rnd() * HH, rr = 60 + rnd() * 180, lt = rnd() < .55;
      x.fillStyle = lt ? `rgba(120,200,130,${.10 + rnd() * .12})` : `rgba(4,30,14,${.15 + rnd() * .2})`;
      x.beginPath(); x.ellipse(px, py, rr, rr * (.5 + rnd() * .6), rnd() * Math.PI, 0, 7); x.fill(); }
    x.filter = 'none';
    // the pale haze behind the logo and the figure’s head, as on the Red and Blue boxes
    const rg = x.createRadialGradient(W * .52, HH * .3, 0, W * .52, HH * .3, W * .62);
    rg.addColorStop(0, 'rgba(225,245,215,.9)'); rg.addColorStop(.45, 'rgba(160,215,150,.45)'); rg.addColorStop(1, 'rgba(160,215,150,0)');
    x.fillStyle = rg; x.fillRect(0, 0, W, HH);
    // darker edges
    const vg = x.createRadialGradient(W * .5, HH * .45, W * .45, W * .5, HH * .45, W * 1.05);
    vg.addColorStop(0, 'rgba(0,20,8,0)'); vg.addColorStop(1, 'rgba(0,20,8,.55)'); x.fillStyle = vg; x.fillRect(0, 0, W, HH);
    { const g = x.getImageData(0, 0, W, HH), gd = g.data; for (let i = 0; i < N; i++) { const n = (rnd() - .5) * 10; gd[i * 4] += n; gd[i * 4 + 1] += n; gd[i * 4 + 2] += n; } x.putImageData(g, 0, 0); }

    // ---- figure: scaled so the cut at y 0.57 lands on the bottom edge, centred, a soft shadow behind ----
    const k = 1.62, fw = W * k, fh = (YC - TOP) * k, fx = (W - fw) / 2 + W * .02, fy = HH - fh;
    x.save(); x.shadowColor = 'rgba(0,25,10,.55)'; x.shadowBlur = 40; x.shadowOffsetY = 10;
    x.drawImage(sc, 0, TOP, W, YC - TOP, fx, fy, fw, fh); x.restore();
    x.drawImage(sc, 0, TOP, W, YC - TOP, fx, fy, fw, fh);

    // ---- logo across the top ----
    const L = I.L, lw = W * .9, lh = lw * L.height / L.width;
    x.save(); x.shadowColor = 'rgba(0,30,10,.35)'; x.shadowBlur = 18; x.drawImage(L, (W - lw) / 2, HH * .025, lw, lh); x.restore();
    R['original/front-western.png'] = c.toDataURL('image/png');
    return R;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) build().then(f => console.log('pokemon-green western:', f.join(', ')));
