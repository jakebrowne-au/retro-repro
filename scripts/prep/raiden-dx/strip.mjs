// The ground for the “One long stage” manual (research/raiden-dx.md, Manual concepts 1; Jake's pick, 6 December 2026).
// Writes games/raiden-dx/art/original/strip.png: one unbroken strip of ground seen from above, 7 panels of 119 mm plus
// 4 mm bleed at each end (841 × 127 mm at 10 px/mm), as the concertina's long side unfolds: an airbase, farmland and
// forest, the coast, open sea with a fleet, a harbour and city, and a fortress at the end. Training is one stage three
// times the usual length; this is its map, drawn for the manual in flat painted colours (nothing is taken from the
// game's own graphics). Seeded, so it rebuilds the same every time.
import { runIn } from '../lib/run.mjs';
import { A } from './run.mjs';

export const STRIP = { panels: 7, panel: 119, bleed: 4, h: 127, px: 10 };

export async function build() {
  return runIn(A, {}, async (_, H) => {
    const { panels, panel, bleed, h, px } = STRIP, Wmm = panels * panel + 2 * bleed, W = Wmm * px, Ht = h * px;
    const c = H.canvas(W, Ht), x = c.getContext('2d'), M = v => v * px;
    let seed = 1997; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + rnd() * (b - a);
    const C = { grass: '#5f7a3a', grass2: '#6d8a42', dark: '#3f5528', field1: '#8f8a45', field2: '#a79a52', field3: '#76863e', soil: '#7a5f3c', road: '#b9b2a0', tarmac: '#5d5f60', tarmac2: '#6c6e6e', mark: '#e9e4d6', sand: '#d8c690', sand2: '#cdb879', shallow: '#4fa3a8', sea: '#246a92', deep: '#17496f', foam: '#d7ecef', hull: '#7d8487', hull2: '#5b6266', deck: '#a4a59b', conc: '#9c9a93', conc2: '#86847d', roof: ['#a86a4f', '#8f8b84', '#6f7b84', '#b39a6e', '#7d6f63'], wall: '#6a675f', steel: '#4c5156', glow: '#e9a43a' };
    // the coast, as a wandering line: land to the left of coastA, sea to coastB, land again after
    const wob = (y, base, amp, f, ph) => base + Math.sin(y / f + ph) * amp + Math.sin(y / (f * .37) + ph * 2.1) * amp * .35;
    const coastA = y => wob(y, 352, 9, 11, 1.3), coastB = y => wob(y, 588, 7, 9, 4.1);
    // grain
    const grain = (x0, x1, a = 10) => { const id = x.getImageData(M(x0), 0, M(x1 - x0), Ht), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * a; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(id, M(x0), 0); };

    // ---- land: grass everywhere, then the sea cut through it ----
    x.fillStyle = C.grass; x.fillRect(0, 0, W, Ht);
    for (let i = 0; i < 900; i++) { x.fillStyle = rnd() < .5 ? C.grass2 : C.dark; x.globalAlpha = rr(.08, .22); x.beginPath(); x.ellipse(M(rr(0, Wmm)), M(rr(0, h)), M(rr(2, 9)), M(rr(1.5, 6)), rnd() * 3, 0, 7); x.fill(); } x.globalAlpha = 1;

    // ---- 1. the airbase (x 0–150) ----
    { x.fillStyle = '#6e7f48'; x.fillRect(0, 0, M(150), Ht);
      x.fillStyle = C.tarmac; x.fillRect(M(10), M(62), M(138), M(15)); // the runway, along the strip
      x.fillStyle = C.tarmac2; x.fillRect(M(10), M(62), M(138), M(1)); x.fillRect(M(10), M(76), M(138), M(1));
      x.fillStyle = C.mark; for (let v = 22; v < 140; v += 9) x.fillRect(M(v), M(69.2), M(5), M(.6)); // centre line
      for (let k = 0; k < 6; k++) { x.fillRect(M(13), M(63.8 + k * 2), M(4), M(.9)); x.fillRect(M(137), M(63.8 + k * 2), M(4), M(.9)); } // thresholds
      x.font = `700 ${M(4.4)}px sans-serif`; x.save(); x.translate(M(21), M(69.5)); x.rotate(Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('09', 0, 0); x.restore();
      x.fillStyle = C.tarmac2; x.fillRect(M(30), M(40), M(90), M(9)); for (const v of [40, 75, 110]) x.fillRect(M(v), M(40), M(6), M(22)); // taxiway and links
      x.fillRect(M(20), M(18), M(110), M(22)); // apron
      for (let k = 0; k < 5; k++) { const hx = 26 + k * 21; x.fillStyle = '#8b8e86'; x.fillRect(M(hx), M(8), M(16), M(12)); x.fillStyle = '#a6a89f'; x.fillRect(M(hx), M(8), M(16), M(5.5)); x.strokeStyle = '#4b4d4a'; x.lineWidth = M(.25); x.strokeRect(M(hx), M(8), M(16), M(12)); } // hangars
      x.fillStyle = C.tarmac2; x.fillRect(M(30), M(90), M(100), M(8)); x.fillRect(M(60), M(77), M(6), M(13)); // a second taxiway below
      for (let k = 0; k < 9; k++) { x.strokeStyle = 'rgba(233,228,214,.5)'; x.lineWidth = M(.2); x.strokeRect(M(24 + k * 11.5), M(22), M(9), M(14)); } // stands
      grain(0, 150, 12); }

    // ---- 2. farmland and forest (x 150–340) ----
    { x.save(); x.beginPath(); x.rect(M(150), 0, M(200), Ht); x.clip();
      for (let gx = 150; gx < 350; gx += rr(14, 22)) for (let gy = -4; gy < h; gy += rr(12, 20)) { x.save(); x.translate(M(gx), M(gy)); x.rotate(rr(-.12, .12)); x.fillStyle = [C.field1, C.field2, C.field3, C.soil, C.grass2][Math.floor(rnd() * 5)]; x.fillRect(0, 0, M(rr(12, 20)), M(rr(10, 18)));
        x.strokeStyle = 'rgba(40,36,20,.18)'; x.lineWidth = M(.18); for (let s = 0; s < 8; s++) { x.beginPath(); x.moveTo(0, M(s * 2)); x.lineTo(M(20), M(s * 2)); x.stroke(); } x.restore(); }
      // forest: clusters of tree crowns, darker towards the coast
      for (let i = 0; i < 2600; i++) { const tx = rr(150, 345), ty = rr(-3, h + 3), dense = (tx - 150) / 200 + Math.sin(ty / 14) * .2; if (rnd() > dense) continue;
        x.fillStyle = rnd() < .5 ? '#3b5a2c' : '#2f4a24'; x.beginPath(); x.arc(M(tx), M(ty), M(rr(1.1, 2.4)), 0, 7); x.fill(); x.fillStyle = 'rgba(140,170,90,.35)'; x.beginPath(); x.arc(M(tx - .4), M(ty - .4), M(.7), 0, 7); x.fill(); }
      x.strokeStyle = C.road; x.lineWidth = M(1.6); x.beginPath(); x.moveTo(M(150), M(50)); for (let v = 150; v <= 350; v += 5) x.lineTo(M(v), M(50 + Math.sin(v / 23) * 16)); x.stroke(); // a road
      x.lineWidth = M(.9); x.beginPath(); x.moveTo(M(205), M(-4)); x.bezierCurveTo(M(215), M(40), M(190), M(80), M(230), M(131)); x.stroke();
      x.restore(); grain(150, 350, 10); }

    // ---- 3–4. the sea between the two coasts, with beaches, shallows and the fleet ----
    { const band = (fn, off, col) => { x.beginPath(); x.moveTo(M(fn(-4) + off), M(-4)); for (let y = -4; y <= h + 4; y += 1) x.lineTo(M(fn(y) + off), M(y)); return x; };
      const fillBetween = (f1, o1, f2, o2, col) => { x.beginPath(); for (let y = -4; y <= h + 4; y++) x.lineTo(M(f1(y) + o1), M(y)); for (let y = h + 4; y >= -4; y--) x.lineTo(M(f2(y) + o2), M(y)); x.closePath(); x.fillStyle = col; x.fill(); };
      fillBetween(coastA, -6, coastB, 6, C.sand); fillBetween(coastA, -2, coastB, 2, C.sand2);
      fillBetween(coastA, 0, coastB, 0, C.shallow); fillBetween(coastA, 7, coastB, -7, '#3a8aa0'); fillBetween(coastA, 18, coastB, -16, C.sea); fillBetween(coastA, 40, coastB, -36, C.deep);
      // foam on the beaches, waves out at sea
      x.strokeStyle = C.foam; x.lineWidth = M(.5); for (const [f, o] of [[coastA, .6], [coastA, 2.2], [coastB, -.6], [coastB, -2.2]]) { x.globalAlpha = .75; band(f, o).stroke(); } x.globalAlpha = 1;
      x.strokeStyle = 'rgba(215,236,239,.32)'; x.lineWidth = M(.3); for (let i = 0; i < 700; i++) { const wx = rr(coastA(0) + 10, coastB(0) - 10), wy = rr(0, h); x.beginPath(); x.moveTo(M(wx), M(wy)); x.quadraticCurveTo(M(wx + 1.6), M(wy - .8), M(wx + 3.2), M(wy)); x.stroke(); }
      // the fleet: grey hulls heading the other way, wakes behind them
      const ship = (sx, sy, L, Wd, ang) => { x.save(); x.translate(M(sx), M(sy)); x.rotate(ang);
        x.strokeStyle = 'rgba(215,236,239,.6)'; x.lineCap = 'round'; for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) { x.lineWidth = M(.5 - k * .12); x.beginPath(); x.moveTo(M(L * .45), M(sg * Wd * .3)); x.quadraticCurveTo(M(L * .9 + k * 2), M(sg * Wd * (.5 + k * .25)), M(L * 1.5 + k * 3), M(sg * Wd * (1.1 + k * .35))); x.stroke(); }
        x.fillStyle = 'rgba(215,236,239,.22)'; x.beginPath(); x.moveTo(M(L * .45), 0); x.lineTo(M(L * 1.3), M(-Wd * .45)); x.lineTo(M(L * 1.3), M(Wd * .45)); x.closePath(); x.fill();
        x.fillStyle = C.hull2; x.beginPath(); x.moveTo(M(-L / 2), 0); x.lineTo(M(-L * .3), M(-Wd / 2)); x.lineTo(M(L * .45), M(-Wd / 2)); x.lineTo(M(L / 2), 0); x.lineTo(M(L * .45), M(Wd / 2)); x.lineTo(M(-L * .3), M(Wd / 2)); x.closePath(); x.fill();
        x.fillStyle = C.hull; x.fillRect(M(-L * .3), M(-Wd * .36), M(L * .7), M(Wd * .72)); x.fillStyle = C.deck; x.fillRect(M(-L * .08), M(-Wd * .24), M(L * .22), M(Wd * .48));
        for (const t of [-.36, -.22, .26, .38]) { x.fillStyle = C.steel; x.beginPath(); x.arc(M(L * t), 0, M(Wd * .2), 0, 7); x.fill(); x.fillRect(M(L * t - L * .09), M(-.25), M(L * .09), M(.5)); }
        x.restore(); };
      ship(445, 34, 34, 7, 0); ship(500, 86, 46, 9.5, 0); ship(415, 102, 18, 4, .08); ship(545, 22, 16, 3.6, -.06); ship(470, 64, 14, 3.2, .03); grain(330, 610, 8); }

    // ---- 5. harbour and city (x 588–725) ----
    { x.save(); x.beginPath(); for (let y = -4; y <= h + 4; y++) x.lineTo(M(coastB(y) + 6), M(y)); x.lineTo(M(730), M(h + 4)); x.lineTo(M(730), M(-4)); x.closePath(); x.clip();
      x.fillStyle = C.conc; x.fillRect(M(580), 0, M(150), Ht);
      for (const py of [18, 52, 88]) { x.fillStyle = C.conc2; x.fillRect(M(570), M(py), M(30), M(6)); } // piers
      // blocks on a grid, with roofs and shadows
      for (let bx = 604; bx < 722; bx += 13) for (let by = 2; by < h; by += 13) { if (rnd() < .08) { x.fillStyle = C.grass2; x.fillRect(M(bx), M(by), M(11), M(11)); continue; }
        for (let k = 0; k < 4; k++) { const qx = bx + (k % 2) * 5.6, qy = by + Math.floor(k / 2) * 5.6, qw = rr(3.4, 5.2), qh = rr(3.4, 5.2), sh = rr(.5, 1.6);
          x.fillStyle = 'rgba(30,30,30,.35)'; x.fillRect(M(qx + sh), M(qy + sh), M(qw), M(qh)); x.fillStyle = C.roof[Math.floor(rnd() * C.roof.length)]; x.fillRect(M(qx), M(qy), M(qw), M(qh)); } }
      x.fillStyle = C.road; for (let bx = 602; bx < 724; bx += 13) x.fillRect(M(bx), 0, M(1.6), Ht); for (let by = 0; by < h + 4; by += 13) x.fillRect(M(600), M(by), M(125), M(1.6));
      x.restore(); grain(588, 726, 9); }

    // ---- 6–7. the fortress (x 725–845): concrete apron, walls, turrets, and the core at the end ----
    { x.fillStyle = '#7f7d76'; x.fillRect(M(725), 0, M(Wmm - 725), Ht);
      for (let i = 0; i < 260; i++) { x.fillStyle = 'rgba(60,58,52,.18)'; x.fillRect(M(rr(725, Wmm)), M(rr(0, h)), M(rr(2, 12)), M(rr(.3, 1))); }
      x.strokeStyle = C.wall; x.lineWidth = M(3); x.strokeRect(M(732), M(6), M(70), M(115)); x.lineWidth = M(2); x.strokeRect(M(742), M(18), M(52), M(91));
      x.strokeStyle = '#59564f'; x.lineWidth = M(.4); for (let v = 735; v < 800; v += 4) { x.beginPath(); x.moveTo(M(v), M(6)); x.lineTo(M(v), M(4.5)); x.stroke(); }
      const turret = (tx, ty, r, ang) => { x.fillStyle = 'rgba(20,20,20,.35)'; x.beginPath(); x.arc(M(tx + .8), M(ty + .8), M(r), 0, 7); x.fill(); x.fillStyle = C.steel; x.beginPath(); x.arc(M(tx), M(ty), M(r), 0, 7); x.fill();
        x.fillStyle = '#6b7178'; x.beginPath(); x.arc(M(tx - r * .2), M(ty - r * .2), M(r * .55), 0, 7); x.fill(); x.save(); x.translate(M(tx), M(ty)); x.rotate(ang); x.fillStyle = '#2e3236'; x.fillRect(0, M(-r * .14), M(r * 1.7), M(r * .28)); x.restore(); };
      for (const [tx, ty] of [[732, 6], [802, 6], [732, 121], [802, 121], [767, 6], [767, 121]]) turret(tx, ty, 4, Math.PI);
      for (const [tx, ty] of [[752, 30], [752, 97], [784, 30], [784, 97]]) turret(tx, ty, 3, Math.PI * .9);
      // the core: a great round plate in rings, the last thing on the map
      const cx = 812, cy = 63.5; for (const [r, col] of [[34, '#5d5a54'], [30, '#8a877f'], [24, '#55595e'], [19, '#9a9890'], [13, '#4a4e53'], [8, '#c8572f'], [4.2, C.glow]]) { x.fillStyle = col; x.beginPath(); x.arc(M(cx), M(cy), M(r), 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(30,30,30,.5)'; x.lineWidth = M(.35); for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; x.beginPath(); x.moveTo(M(cx + Math.cos(t) * 19), M(cy + Math.sin(t) * 19)); x.lineTo(M(cx + Math.cos(t) * 24), M(cy + Math.sin(t) * 24)); x.stroke(); }
      for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(30,26,20,.28)'; x.beginPath(); x.arc(M(rr(725, 845)), M(rr(0, h)), M(rr(.8, 2.6)), 0, 7); x.fill(); } // craters
      grain(725, Wmm, 10); }

    // a soft shadow of cloud drifting across the whole stage, so the joins between the scenes read as one map
    for (let i = 0; i < 26; i++) { const cx = rr(0, Wmm), cy = rr(0, h), r = rr(10, 26), g = x.createRadialGradient(M(cx), M(cy), 0, M(cx), M(cy), M(r)); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(M(cx - r), M(cy - r), M(2 * r), M(2 * r)); }
    return { 'original/strip.png': c.toDataURL('image/png') };
  }, { STRIP });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) console.log((await build()).join(', '));
