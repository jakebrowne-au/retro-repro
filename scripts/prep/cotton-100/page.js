const DPI = 600, K = DPI / 25.4, TAU = Math.PI * 2;
const TEAL = '#0b3f40', TEAL2 = '#105052', CREAM = '#fff8e8', PINK = '#f9c6cf', ROSE = '#d93a5e', INK = '#4a1526';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
const load = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s; });
const board = (w, h) => { const c = mk(w * K, h * K), x = c.getContext('2d'); x.scale(K, K); x.imageSmoothingQuality = 'high'; return [c, x]; };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
const gold = (x, x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); [['#fff3b8', 0], ['#e2b03a', .22], ['#8f5d12', .45], ['#f6d877', .6], ['#b9802a', .8], ['#ffeeb0', 1]].forEach(([c, o]) => g.addColorStop(o, c)); return g; };

// Teal diamonds with gold studs, as behind the game's dialogue boxes.
function harlequin(x, a, b, w, h, dw = 7, dh = 9.4) {
  x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.fillStyle = TEAL; x.fillRect(a, b, w, h);
  for (let j = -1; j < h / dh + 1; j++) for (let i = -1; i < w / dw + 1; i++) { const cx = a + i * dw + dw / 2, cy = b + j * dh + dh / 2;
    x.fillStyle = TEAL2; x.beginPath(); x.moveTo(cx, cy - dh / 2); x.lineTo(cx + dw / 2, cy); x.lineTo(cx, cy + dh / 2); x.lineTo(cx - dw / 2, cy); x.fill(); }
  for (let j = -1; j < h / dh + 1; j++) for (let i = -1; i < w / dw + 1; i++) for (const [ox, oy] of [[0, 0], [dw / 2, dh / 2]]) { x.fillStyle = 'rgba(226,176,58,.55)'; x.beginPath(); x.arc(a + i * dw + ox, b + j * dh + oy, .32, 0, TAU); x.fill(); }
  x.restore();
}
// The figures and title cut off their white and pale blue ground.
function cutout(sharp, soft) {
  const W = sharp.width, H = sharp.height, c = mk(W, H), x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high'; x.drawImage(sharp, 0, 0); x.globalAlpha = .3; x.drawImage(soft, 0, 0, W, H); x.globalAlpha = 1;
  const im = x.getImageData(0, 0, W, H), d = im.data, n = W * H, bg = new Uint8Array(n);
  const pale = i => { const r = d[i * 4], g = d[i * 4 + 1], bl = d[i * 4 + 2], mx = Math.max(r, g, bl), mn = Math.min(r, g, bl); return mn > 232 || (mn > 128 && mx > 190 && bl >= r - 4 && bl >= g - 12 && mx - mn < 92); };
  const st = []; const push = i => { if (!bg[i] && pale(i)) { bg[i] = 1; st.push(i); } };
  for (let i = 0; i < W * 30; i++) { if (!bg[i]) { bg[i] = 1; st.push(i); } }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); } for (let q = 0; q < W; q++) push((H - 1) * W + q);
  const flood = () => { while (st.length) { const i = st.pop(), q = i % W; if (q) push(i - 1); if (q < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < n - W) push(i + W); } };
  flood();
  // pale blue islands shut in between the figures
  const seen = new Uint8Array(n);
  for (let s = 600 * W; s < n; s++) { if (bg[s] || seen[s]) continue; const blue = i => { const r = d[i * 4], bl = d[i * 4 + 2], g = d[i * 4 + 1]; return bl > 190 && bl > r + 14 && g > 165 && r > 140; }; if (!blue(s)) continue;
    const q = [s], all = []; seen[s] = 1; while (q.length) { const i = q.pop(); all.push(i); for (const j of [i - 1, i + 1, i - W, i + W]) if (j > 0 && j < n && !bg[j] && !seen[j] && blue(j)) { seen[j] = 1; q.push(j); } }
    if (all.length > 260) for (const i of all) { bg[i] = 1; } }
  // white islands, only where the painting has ground showing through (never eyes or highlights)
  for (const [x0, y0, x1, y1] of [[740, 440, 960, 700], [1000, 1100, 1400, 1420], [560, 400, 640, 480], [240, 300, 480, 700]]) { const sn = new Uint8Array(n);
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) { const s = Y * W + X; if (bg[s] || sn[s] || !pale(s)) continue; const q = [s], all = []; sn[s] = 1; while (q.length) { const i = q.pop(); all.push(i); for (const j of [i - 1, i + 1, i - W, i + W]) if (j > 0 && j < n && !bg[j] && !sn[j] && pale(j)) { sn[j] = 1; q.push(j); } } if (all.length > 700) for (const i of all) bg[i] = 1; } }
  // specks that belong to nothing
  const lab = new Uint8Array(n); for (let s = 0; s < n; s++) { if (bg[s] || lab[s]) continue; const q = [s], all = []; lab[s] = 1; while (q.length) { const i = q.pop(); all.push(i); const X = i % W; for (const j of [X ? i - 1 : -1, X < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < n && !bg[j] && !lab[j]) { lab[j] = 1; q.push(j); } } if (all.length < 420) for (const i of all) bg[i] = 1; }
  const tm = titleMask().getContext('2d').getImageData(0, 0, TB[2], TB[3]).data; // right of the first T only the letters are left
  for (let Y = 2; Y < TB[3]; Y++) for (let X = 344; X < TB[2]; X++) { const j = (Y + TB[1]) * W + X + TB[0]; if (j < n && !tm[(Y * TB[2] + X) * 4 + 3]) bg[j] = 1; }
  for (let i = 0; i < n; i++) if (bg[i]) d[i * 4 + 3] = 0;
  x.putImageData(im, 0, 0);
  return c;
}
// A cut-out with a smooth white die-cut edge, like a printed sticker on the tin.
function sticker(src, px, col = '#fff') {
  const c = mk(src.width + px * 2, src.height + px * 2), x = c.getContext('2d'), m = mk(c.width, c.height), y = m.getContext('2d', { willReadFrequently: true });
  for (let i = 0; i < 48; i++) for (const r of [px * .4, px * .85]) y.drawImage(src, px + Math.cos(i / 48 * TAU) * r, px + Math.sin(i / 48 * TAU) * r);
  y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, m.width, m.height);
  x.filter = 'blur(2.5px)'; x.drawImage(m, 0, 0); x.filter = 'none';
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = Math.max(0, Math.min(255, (d[i] - 96) * 4)); x.putImageData(im, 0, 0);
  // feather the cut itself so no jaggies show
  const f = mk(c.width, c.height), z = f.getContext('2d'); z.drawImage(src, px, px); x.drawImage(f, 0, 0); return c;
}
// The title alone, cut from the painting along its own letters (px of the 748 × 396 title box at (662, 1104)).
const TB = [662, 1104, 748, 396];
function titleMask() {
  const m = mk(TB[2], TB[3]), x = m.getContext('2d'); x.fillStyle = '#000';
  const solid = (a, b, w, h, r) => { rr(x, a, b, w, h, r); x.fill(); }, hole = (a, b, w, h, r) => { x.globalCompositeOperation = 'destination-out'; rr(x, a, b, w, h, r); x.fill(); x.globalCompositeOperation = 'source-over'; };
  solid(10, 11, 123, 297, 61); hole(54, 55, 37, 211, 18.5); hole(90, 115, 50, 91, 0);  // C
  solid(142, 11, 123, 297, 61); hole(188, 57, 32, 212, 16);                            // O
  solid(272, 11, 98, 47, 2); solid(297, 50, 46, 250, 0);                               // T
  solid(375, 11, 98, 47, 2); solid(400, 50, 44, 250, 0);                               // T
  solid(478, 11, 123, 297, 61); hole(523, 57, 34, 211, 17);                            // O
  solid(610, 11, 122, 298, [2, 61, 2, 2]); hole(656, 58, 32, 260, [16, 16, 0, 0]);     // N
  const poly = (...q) => { x.beginPath(); q.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fill(); }, dot = (a, b, w, h) => { x.beginPath(); x.ellipse(a, b, w, h, 0, 0, TAU); x.fill(); };
  x.globalCompositeOperation = 'source-over'; poly([167, 270], [188, 266], [231, 266], [231, 380], [187, 380], [187, 283], [168, 281]); dot(289, 324, 57, 57); dot(404, 324, 58, 57); dot(488, 298, 30, 30); dot(544, 352, 31, 30); poly([560, 271], [577, 276], [576, 286], [472, 380], [456, 372]); // 100%
  return m;
}
function title(sharp, soft) {
  const c = mk(TB[2], TB[3]), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  x.drawImage(sharp, -TB[0], -TB[1]); x.globalAlpha = .25; x.drawImage(soft, -TB[0], -TB[1], sharp.width, sharp.height); x.globalAlpha = 1;
  x.globalCompositeOperation = 'destination-in'; x.drawImage(titleMask(), 0, 0); return c;
}
const shadow = (x, o, b, y) => { x.shadowColor = `rgba(0,0,0,${o})`; x.shadowBlur = b * K; x.shadowOffsetY = y * K; };
const noShadow = x => { x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetY = 0; };
function lid(x, cx, cy, R) { // a scalloped sweet-tin lid with candy-stripe rays
  const n = 40, sc = (r, a) => { x.beginPath(); for (let i = 0; i <= 720; i++) { const t = i / 720 * TAU, q = r + a * Math.abs(Math.sin(t * n / 2)); x[i ? 'lineTo' : 'moveTo'](cx + q * Math.cos(t), cy + q * Math.sin(t)); } x.closePath(); };
  x.save(); shadow(x, .55, 2.4, 1); sc(R, 1.5); x.fillStyle = gold(x, cx - R, cy - R, cx + R, cy + R); x.fill(); noShadow(x);
  sc(R - .7, 1.4); x.fillStyle = '#fff'; x.fill();
  x.beginPath(); x.arc(cx, cy, R - 1.5, 0, TAU); x.fillStyle = gold(x, cx + R, cy - R, cx - R, cy + R); x.fill();
  x.beginPath(); x.arc(cx, cy, R - 2.5, 0, TAU); x.clip(); x.fillStyle = CREAM; x.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const rays = 18; for (let i = 0; i < rays; i++) { x.fillStyle = PINK; x.beginPath(); x.moveTo(cx, cy); for (let s = 0; s <= 20; s++) { const r = R * s / 20, t = (i / rays) * TAU + s / 20 * .5; x.lineTo(cx + r * Math.cos(t), cy + r * Math.sin(t)); } for (let s = 20; s >= 0; s--) { const r = R * s / 20, t = ((i + .5) / rays) * TAU + s / 20 * .5; x.lineTo(cx + r * Math.cos(t), cy + r * Math.sin(t)); } x.fill(); }
  const g = x.createRadialGradient(cx, cy, R * .1, cx, cy, R); g.addColorStop(0, 'rgba(255,250,236,.95)'); g.addColorStop(.6, 'rgba(255,250,236,.25)'); g.addColorStop(1, 'rgba(160,40,80,.22)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  x.restore();
}
function front(A) {
  const [c, x] = board(129, 106.5); harlequin(x, 0, 0, 129, 106.5, 8.06, 10.65);
  const v = x.createRadialGradient(70, 54, 40, 70, 54, 88); v.addColorStop(0, 'rgba(0,20,24,0)'); v.addColorStop(1, 'rgba(0,16,20,.6)'); x.fillStyle = v; x.fillRect(0, 0, 129, 106.5);
  // gold rim of the tin
  x.lineWidth = 1.1; x.strokeStyle = gold(x, 0, 0, 129, 106); rr(x, 4.6, 4.6, 119.8, 98.2, 5); x.stroke(); x.lineWidth = .3; rr(x, 6.1, 6.1, 116.8, 95.2, 3.8); x.stroke();
  lid(x, 67.5, 54, 45);
  const s = sticker(A.cut, 11), h = 99, w = h * s.width / s.height; x.save(); shadow(x, .38, 1.6, .7); x.drawImage(s, 73.2 - w / 2, 4.3, w, h); x.restore();
  return c;
}
function text(x, t, a, b, size, font, col, align = 'left') { x.font = `${size}px ${font}`; x.fillStyle = col; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(t, a, b); }
function para(x, t, a, b, w, size, lh, font, col) { x.font = `${size}px ${font}`; let l = '', y = b; const put = () => { text(x, l, a, y, size, font, col); y += lh; }; for (const q of t.split(' ')) { const m = l ? l + ' ' + q : q; if (x.measureText(m).width > w && l) { put(); l = q; } else l = m; } put(); return y; }
function jar(x, im, a, b, w, h, lidCol) {
  const y0 = b + 4.2, bh = h - 4.2, body = () => rr(x, a, y0, w, bh, [3.4, 3.4, 2.2, 2.2]);
  x.save(); shadow(x, .5, 1.4, .5); body(); x.fillStyle = '#d9f1ee'; x.fill(); x.restore();
  x.save(); rr(x, a + .9, y0 + .9, w - 1.8, bh - 1.8, [2.7, 2.7, 1.6, 1.6]); x.clip();
  const iw = w - 1.8, ih = bh - 1.8, sw = 312, sh = sw * ih / iw; x.imageSmoothingEnabled = false; x.drawImage(im, 4, Math.max(8, (236 - sh)), sw, Math.min(sh, 228), a + .9, y0 + .9, iw, ih); x.imageSmoothingEnabled = true;
  const g = x.createLinearGradient(a, 0, a + w, 0); [[0, .6], [.05, .2], [.1, 0], [.92, 0], [1, .35]].forEach(([o, q]) => g.addColorStop(o, `rgba(255,255,255,${q})`)); x.fillStyle = g; x.fillRect(a, y0, w, bh); x.restore();
  x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = .75; x.beginPath(); x.moveTo(a + 2.1, y0 + 5); x.lineTo(a + 2.1, y0 + bh * .55); x.stroke(); x.beginPath(); x.moveTo(a + 2.1, y0 + bh * .64); x.lineTo(a + 2.1, y0 + bh * .68); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = .35; body(); x.stroke();
  // lid
  const q = x.createLinearGradient(a, 0, a + w, 0); [[0, '#7c1230'], [.2, lidCol], [.35, '#ffd0d8'], [.5, lidCol], [1, '#6d0f2a']].forEach(([o, k]) => q.addColorStop(o, k));
  x.save(); shadow(x, .4, .8, .3); rr(x, a + 2.2, b + 1, w - 4.4, 3.5, .9); x.fillStyle = q; x.fill(); x.restore(); rr(x, a + w / 2 - 2, b - .8, 4, 2.2, 1.1); x.fillStyle = q; x.fill();
  x.strokeStyle = 'rgba(80,0,20,.35)'; x.lineWidth = .16; for (let i = a + 3; i < a + w - 2.6; i += .9) { x.beginPath(); x.moveTo(i, b + 1.6); x.lineTo(i, b + 4.1); x.stroke(); }
}
function shelf(x, y, names, xs, w) {
  x.save(); shadow(x, .6, 1.6, .8); const g = x.createLinearGradient(0, y, 0, y + 4.8); g.addColorStop(0, '#c98a44'); g.addColorStop(.12, '#8a4f1f'); g.addColorStop(1, '#4c260c'); x.fillStyle = g; x.fillRect(0, y, 103, 4.8); x.restore();
  x.fillStyle = gold(x, 0, 0, 103, 0); x.fillRect(0, y, 103, .35);
  names.forEach((t, i) => { const tw = w - 1; rr(x, xs[i] + .5, y + .75, tw, 3.5, .6); x.fillStyle = CREAM; x.fill(); x.strokeStyle = ROSE; x.lineWidth = .2; rr(x, xs[i] + .85, y + 1.1, tw - .7, 2.8, .4); x.stroke(); text(x, t, xs[i] + w / 2, y + 3.3, 2.15, 'Lilita', INK, 'center'); });
}
function back(A) {
  const [c, x] = board(103, 128); x.translate(0, 3); harlequin(x, 0, -3, 103, 128, 7.36, 10);
  const v = x.createLinearGradient(0, 0, 0, 125); v.addColorStop(0, 'rgba(0,16,20,.1)'); v.addColorStop(.85, 'rgba(0,16,20,.25)'); v.addColorStop(1, 'rgba(0,10,14,.85)'); x.fillStyle = v; x.fillRect(0, -3, 103, 128);
  // awning
  const n = 13, sw = 103 / n; x.save(); shadow(x, .5, 1.6, .9); x.beginPath(); x.rect(0, -3, 103, 9.5); for (let i = 0; i < n; i++) { x.moveTo((i + 1) * sw, 6.5); x.arc((i + .5) * sw, 6.4, sw / 2, 0, Math.PI); } x.fillStyle = CREAM; x.fill(); x.restore();
  for (let i = 0; i < n; i += 2) { x.fillStyle = ROSE; x.fillRect(i * sw, -3, sw, 9.5); x.beginPath(); x.arc((i + .5) * sw, 6.4, sw / 2, 0, Math.PI); x.fill(); }
  const ag = x.createLinearGradient(0, -3, 0, 10.5); ag.addColorStop(0, 'rgba(60,0,20,.4)'); ag.addColorStop(.5, 'rgba(60,0,20,0)'); ag.addColorStop(.72, 'rgba(60,0,20,.16)'); ag.addColorStop(.73, 'rgba(255,255,255,.1)'); ag.addColorStop(1, 'rgba(60,0,20,0)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = ag; x.fillRect(0, -3, 103, 9.4); x.globalCompositeOperation = 'source-over';
  // shop sign
  x.save(); shadow(x, .5, 1.6, .7); rr(x, 4.5, 8.6, 45, 28, 3.2); x.fillStyle = gold(x, 4, 8, 49, 36); x.fill(); x.restore(); rr(x, 5.4, 9.5, 43.2, 26.2, 2.5); x.fillStyle = CREAM; x.fill(); rr(x, 6, 10.1, 42, 25, 2.1); x.strokeStyle = PINK; x.lineWidth = .3; x.stroke();
  text(x, 'Märchen Adventure', 27, 14.4, 3.35, 'Lilita', '#1786a8', 'center');
  const tw = 37.5; x.drawImage(A.title, 27 - tw / 2, 15, tw, tw * A.title.height / A.title.width);
  // words
  x.save(); shadow(x, .35, 1.2, .4); rr(x, 51.4, 12.2, 49.2, 27.4, 2); x.fillStyle = 'rgba(6,40,42,.9)'; x.fill(); x.restore(); x.strokeStyle = 'rgba(226,176,58,.6)'; x.lineWidth = .25; rr(x, 52, 12.8, 48, 26.2, 1.6); x.stroke();
  x.save(); text(x, 'One witch. Seven stages.', 54, 17, 3.7, 'Lilita', '#ffd97a'); text(x, 'Zero self-control.', 54, 20.9, 3.7, 'Lilita', '#ffd97a'); x.restore();
  para(x, 'Silk the fairy needs a hero. What she gets is Cotton, a young witch who will fly her broom through anything for a taste of Willow candy. Arm her with one of four sets of magic, free the captured fairies and watch out for the snowman with the bat.', 54, 24.6, 44.6, 2.1, 2.56, 'Round', '#fff');
  const w = 29.4, xs = [4, 36.8, 69.6];
  [[41.5, [['s8', 'Pumpkin Humbugs'], ['s9', 'Afternoon Tea Mix'], ['s16', 'Snowball Mints']]], [75.3, [['s5', 'Garden Fizz'], ['s13', 'Bluebell Drops'], ['s18', 'Dungeon Toffee']]]].forEach(([y, row], r) => { row.forEach(([k], i) => jar(x, A[k], xs[i], y, w, 26.8, ['#d93a5e', '#e08a2a', '#7a56b8'][(i + r) % 3])); shelf(x, y + 26.6, row.map(q => q[1]), xs, w); });
  // packet label
  x.save(); shadow(x, .5, 1, .4); x.translate(76.5, 112.6); x.rotate(-.02); rr(x, -23.5, -4.4, 47, 8.6, .8); x.fillStyle = CREAM; x.fill(); noShadow(x); x.strokeStyle = ROSE; x.lineWidth = .25; rr(x, -22.9, -3.8, 45.8, 7.4, .5); x.stroke();
  text(x, 'Ingredients: greedy witch (100%).', 0, -.5, 2.35, 'Lilita', INK, 'center'); text(x, 'May contain fairies.', 0, 2.4, 2.1, 'RoundB', ROSE, 'center'); x.restore();
  return c;
}
function disc(A) {
  const [c, x] = board(120, 120), o = 60; harlequin(x, 0, 0, 120, 120, 7.5, 10); x.save(); x.beginPath(); x.arc(o, o, 60, 0, TAU); x.arc(o, o, 50, 0, TAU, true); x.fillStyle = 'rgba(0,20,24,.45)'; x.fill('evenodd'); x.restore();
  x.beginPath(); x.arc(o, o, 51.6, 0, TAU); x.fillStyle = gold(x, 10, 10, 110, 110); x.fill(); x.save(); x.beginPath(); x.arc(o, o, 50.6, 0, TAU); x.clip(); x.fillStyle = '#b0123f'; x.fillRect(0, 0, 120, 120);
  const arms = 9; for (let i = 0; i < arms; i++) { const at = (f, s) => { const r = 51 * s / 60, t = ((i + f) / arms) * TAU + Math.pow(s / 60, 1.1) * 2.1; return [o + r * Math.cos(t), o + r * Math.sin(t)]; };
    x.beginPath(); for (let s = 0; s <= 60; s++) x.lineTo(...at(0, s)); for (let s = 60; s >= 0; s--) x.lineTo(...at(.5, s)); x.fillStyle = '#e0456a'; x.fill(); x.strokeStyle = 'rgba(255,220,228,.55)'; x.lineWidth = .5; x.beginPath(); for (let s = 0; s <= 60; s++) x.lineTo(...at(.5, s)); x.stroke(); }
  const g = x.createRadialGradient(44, 38, 4, o, o, 51); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(80,0,30,.1)'); g.addColorStop(1, 'rgba(60,0,24,.62)'); x.fillStyle = g; x.fillRect(0, 0, 120, 120);
  x.filter = `blur(${.5 * K}px)`; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.8; x.beginPath(); x.arc(o, o, 46.4, Math.PI * 1.06, Math.PI * 1.24); x.stroke(); x.beginPath(); x.arc(o, o, 46.4, .12 * Math.PI, .2 * Math.PI); x.stroke(); x.filter = 'none'; x.restore();
  const s = A.titleSticker, w = 46, h = w * s.height / s.width; x.save(); shadow(x, .4, 1, .4); x.drawImage(s, o - w / 2, 15.6, w, h); x.restore();
  return c;
}
window.make = async ({ pics, fonts }) => {
  for (const f of fonts) await document.fonts.load(`20px ${f}`);
  const A = {}; for (const k in pics) A[k] = await load(pics[k]);
  A.cut = cutout(A.paint, A.soft);
  const t = A.title = title(A.paint, A.soft); A.titleSticker = sticker(t, 8);
  return { 'front.png': front(A).toDataURL(), 'back-panel.png': back(A).toDataURL(), 'disc-art.png': disc(A).toDataURL(), 'title.png': t.toDataURL(), 'cutout.png': A.cut.toDataURL() };
};
