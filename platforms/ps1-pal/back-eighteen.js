// "Eighteen" back (cover.backStyle "eighteen"): the quest look rebuilt around the premise of The Adventure of Little
// Ralph, who is really 18 but has been turned into a boy of 8 (Option A in research/little-ralph.md). Four screenshots in
// orange frames beside a "Beat the developers" high-score panel, the blurb in the game's dialogue box, a fighting-game VS
// panel for the boss duels (Ralph back at full size), the eight stages as a route along the foot, and a faint pencil
// height chart behind the characters. Everything is drawn from generic shapes and the owner's images: the duel is a
// screenshot slot (images.vs), the characters are the usual character slot.
//
// Settings read (words are copy: source them in sources.md):
//   scores: "NARUSIMA 700,000|FURUKAWA 650,000|…"   the high-score rows, scoresTitle and scoresNote head them
//   vs: "BOSS|RALPH"                                 the names under the two health bars (left, right, as in the shot)
//   vsTitle, vsCaption                               the panel's heading and caption
//   stages: "Casua|Aqueduct|…", stagesEasy: 5        the route, and the stop where Easy ends (easyNote labels it)
//   badge: "Versus mode|Fight as any boss"          a HUD badge in the gap left of the publisher logo, on the
//                                                    feature row (heading|line)
//   hcBack: "16:18:r:34|47:8:r:22", hcBackX          the faint chart (marks as in pencil.js, mm from the top of the
//                                                    back); its upright stands between the column and the characters
//   colShare: 0.72, shotW: 21.5                      the column's share of the panel, the screenshots' width (mm)
import { S, IMG, SMF, num } from '../../src/render/cover/state.js';
import { dashed } from '../../src/render/cover/common.js';
import { cover } from '../../src/render/images.js';
import { wrap } from '../../src/render/text.js';
import { dialogue } from '../../src/render/manual/quest.js';
import { heightChart, marks } from '../../src/render/cover/pencil.js';

const HUD = '#f7b733', HUD2 = '#e2562b', BOX = '#111118', INK = '#3a2818', FRAME = '#e8902a';
const list = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);

/** A health bar: white frame, dark well, orange fill from the side the fighter stands on. */
function bar(c, x, y, w, h, f, fromRight) {
  c.fillStyle = '#2a0d0d'; c.fillRect(x, y, w, h);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe08a'); g.addColorStop(.5, HUD); g.addColorStop(1, HUD2);
  c.fillStyle = g; const fw = w * f; c.fillRect(fromRight ? x + w - fw : x, y, fw, h);
  c.strokeStyle = '#fff'; c.lineWidth = .22; c.strokeRect(x, y, w, h);
}

function scoresPanel(c, x, y, w, h) {
  const rows = list(S.scores).map(r => { const m = r.match(/^(.*?)\s+([\d,]+)$/); return m ? [m[1], m[2]] : [r, '']; });
  dialogue(c, x, y, w, h, { tail: 'none', r: 1.2, edge: .35 });
  const p = 1.6; let yy = y + p + .3;
  c.textBaseline = 'top'; c.fillStyle = HUD; c.font = `800 1.95px ${SMF()}`; c.textAlign = 'left';
  for (const l of wrap(c, String(S.scoresTitle || 'Beat the developers').toUpperCase(), w - 2 * p)) { c.fillText(l, x + p, yy); yy += 2.25; }
  if (S.scoresNote) { c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `500 1.8px ${SMF()}`; for (const l of wrap(c, S.scoresNote, w - 2 * p)) { c.fillText(l, x + p, yy + .15); yy += 2.1; } }
  yy += .8; const rh = Math.min(2.5, (y + h - p - yy) / (rows.length + 1));
  c.font = `700 ${Math.max(1.8, Math.min(1.9, rh * .78))}px ${SMF()}`;
  rows.forEach(([n, s], i) => { c.fillStyle = i ? '#fff' : HUD; c.textAlign = 'left'; c.fillText(n, x + p, yy); c.textAlign = 'right'; c.fillText(s, x + w - p, yy); yy += rh; });
  // a blank line for the player
  c.fillStyle = '#ff8fb0'; c.textAlign = 'left'; c.fillText(S.scoresYou || 'YOU', x + p, yy);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .15; c.setLineDash([.4, .4]); c.beginPath(); c.moveTo(x + w * .45, yy + rh * .7); c.lineTo(x + w - p, yy + rh * .7); c.stroke(); c.setLineDash([]);
}

function vsPanel(c, k, x, y, w, h, prev) {
  dialogue(c, x, y, w, h, { tail: 'none', r: 1.4, edge: .4 });
  const p = 1.1, ih = h - 2 * p, iw = Math.min(w * .6, ih * 2.02), ix = x + p, iy = y + p;
  c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
  if (IMG.vs) cover(c, IMG.vs, ix, iy, iw, ih, 1, 0, 0); else if (prev) dashed(c, ix, iy, iw, ih, 'boss duel screenshot');
  // the fighting-game HUD over the top of the shot
  const g = c.createLinearGradient(0, iy, 0, iy + 5.2); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(ix, iy, iw, 5.2);
  const [n1, n2] = list(S.vs || 'BOSS|RALPH'), bw = (iw - 9) / 2, bh = 1.25, by = iy + 1.1;
  bar(c, ix + 1.2, by, bw, bh, .3, true); bar(c, ix + iw - 1.2 - bw, by, bw, bh, .85, false);
  c.font = `800 1.8px ${SMF()}`; c.fillStyle = '#fff'; c.textBaseline = 'top'; c.shadowColor = '#000'; c.shadowBlur = .4 * k;
  c.textAlign = 'left'; c.fillText(n1 || '', ix + 1.2, by + bh + .45); c.textAlign = 'right'; c.fillText(n2 || '', ix + iw - 1.2, by + bh + .45);
  c.font = `italic 900 2.7px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = HUD; c.fillText('VS', ix + iw / 2, by + bh / 2 + .15);
  c.restore();
  c.strokeStyle = FRAME; c.lineWidth = .35; c.strokeRect(ix, iy, iw, ih);
  // heading and caption beside the shot
  const tx = ix + iw + 2, tw = x + w - p - 1 - tx; let ty = y + p + .6;
  c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = HUD; c.font = `800 1.95px ${SMF()}`;
  for (const l of wrap(c, String(S.vsTitle || 'Boss duels').toUpperCase(), tw)) { c.fillText(l, tx, ty); ty += 2.3; }
  ty += .5; let fs = 2.4; const cap = String(S.vsCaption || '');
  for (; fs > 1.9; fs -= .05) { c.font = `700 ${fs}px ${SMF()}`; if (ty + wrap(c, cap, tw).length * fs * 1.22 <= y + h - p) break; }
  c.fillStyle = '#fff'; c.font = `700 ${fs}px ${SMF()}`; for (const l of wrap(c, cap, tw)) { c.fillText(l, tx, ty); ty += fs * 1.22; }
}

function stageRoute(c, x, y, w, h) {
  const st = list(S.stages); if (!st.length) return; const n = st.length, cell = w / n, cy = y + 1.8, r = 1.5, easy = num(S.stagesEasy, 0);
  c.save(); c.strokeStyle = FRAME; c.lineWidth = .4; c.setLineDash([.7, .6]); c.beginPath(); c.moveTo(x + cell / 2, cy); c.lineTo(x + w - cell / 2, cy); c.stroke(); c.setLineDash([]);
  st.forEach((name, i) => {
    const cx = x + cell * (i + .5);
    c.fillStyle = i === n - 1 ? HUD2 : '#fff'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = .25; c.stroke();
    c.fillStyle = i === n - 1 ? '#fff' : INK; c.font = `800 1.8px ${SMF()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), cx, cy + .08);
    c.fillStyle = INK; c.font = `700 1.5px ${SMF()}`; c.textBaseline = 'top'; wrap(c, name, cell - .8).slice(0, 2).forEach((l, j) => c.fillText(l, cx, cy + r + .6 + j * 1.7));
    if (easy && i === easy - 1) { const fx = cx + cell / 2; c.strokeStyle = INK; c.lineWidth = .2; c.beginPath(); c.moveTo(fx, cy - 1.8); c.lineTo(fx, cy + 1.8); c.stroke();
      c.font = `italic 700 1.3px ${SMF()}`; c.textBaseline = 'bottom'; c.fillText(S.easyNote || 'Easy ends here', fx, cy - 1.9); }
  });
  c.restore();
}

export function eighteenBack(c, k, lx, lw, y, bottom, drawCh, prev) {
  y += num(S.topGap, 0); // cover.topGap (mm): room for a larger title logo (cover.tlS above 1)
  // the faint pencil chart: its lines behind the characters, its numbers over them
  const ms = marks(S.hcBack), ys = ms.map(m => m.y), chart = (opt) => { if (!ms.length) return; c.save(); c.beginPath(); c.rect(lx, 0, lw + 2.6, bottom); c.clip(); c.globalAlpha = opt.alpha || num(S.hcBackAlpha, .55);
    heightChart(c, k, num(S.hcBackX, lx + lw * num(S.colShare, .66) + 2.2), Math.min(...ys) - 3, Math.max(...ys) + 30, ms, { ink: '#5a4a3c', halo: null, fs: 3.2, seed: 8, ...opt }); c.restore(); };
  chart({ words: false });
  drawCh();
  chart({ lines: false, ink: '#4a3a2e', alpha: .85, fs: 3.8 });
  const cw = lw * num(S.colShare, .66), g = 1.8, fr = .7, routeH = 6.8, routeY = bottom - routeH;
  // screenshots, two by two
  const sw = num(S.shotW, 23.5), sh = sw * .75, n = Math.min(4, Math.max(IMG.shots.length, prev ? 4 : 0));
  for (let i = 0; i < n; i++) { const x = lx + fr + (i % 2) * (sw + 2 * fr + g), yy = y + fr + Math.floor(i / 2) * (sh + 2 * fr + g);
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.1 * k; c.shadowOffsetY = .35 * k; c.fillStyle = FRAME; c.fillRect(x - fr, yy - fr, sw + 2 * fr, sh + 2 * fr); c.restore();
    if (IMG.shots[i]) cover(c, IMG.shots[i], x, yy, sw, sh, 1, 0, 0); else if (prev) dashed(c, x, yy, sw, sh, 'screenshot'); }
  const gw = 2 * (sw + 2 * fr) + g, gh = 2 * (sh + 2 * fr) + g;
  if (S.scores) scoresPanel(c, lx + gw + 2, y, cw - gw - 2, gh);
  let yy = y + gh + 2.4;
  // the VS panel sits on the route; the blurb takes what is left between
  const vh = num(S.vsH, 20), vy = routeY - 1.6 - vh;
  const paras = String(S.blurb).split(/\n\s*\n/).map(s => s.replace(/\n/g, ' ').trim()).filter(Boolean), pd = 2, tw = cw - 2 * pd, maxH = vy - 2.6 - yy;
  let fs = 2.2, use = paras, lay; const layout = (f, ps) => { c.font = `500 ${f}px ${SMF()}`; const lh = f * 1.28, ls = ps.map(p => wrap(c, p, tw)); return { lh, ls, h: 2 * pd + ls.reduce((a, l) => a + l.length * lh, 0) + (ls.length - 1) * lh * .4 }; };
  while ((lay = layout(fs, use)).h > maxH) { if (fs > 1.95) fs -= .05; else if (use.length > 1) { use = use.slice(0, -1); fs = 2.2; } else break; }
  dialogue(c, lx, yy, cw, lay.h, { tail: 'side', r: 1.6, edge: .42 });
  let ty = yy + pd; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'top'; c.font = `500 ${fs}px ${SMF()}`;
  lay.ls.forEach(ls => { ls.forEach(l => { c.fillText(l, lx + pd, ty); ty += lay.lh; }); ty += lay.lh * .4; });
  vsPanel(c, k, lx, vy, cw, vh, prev);
  stageRoute(c, lx, routeY, lw, routeH);
  const [bh1, bh2] = list(S.badge);
  if (bh1) { const fh = 4.9, by = bottom + 1.2, bw = num(S.badgeW, 16), bx = lx + lw - 19 - 2 - bw;
    dialogue(c, bx, by, bw, fh, { tail: 'none', r: .9, edge: .3 });
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = HUD; c.font = `italic 900 2.1px ${SMF()}`; c.fillText(bh1.toUpperCase(), bx + bw / 2, by + (bh2 ? 1.55 : fh / 2), bw - 1.6);
    if (bh2) { c.fillStyle = '#fff'; c.font = `600 1.8px ${SMF()}`; c.fillText(bh2, bx + bw / 2, by + 3.55, bw - 1.2); } }
}
