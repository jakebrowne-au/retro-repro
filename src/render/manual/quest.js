// Quest theme for manuals (booklet setting theme: "quest"), drawn from the look of 2D jump-action adventures such as
// The Adventure of Little Ralph: parchment pages under a crenellated castle wall, page titles in the black, white-edged
// dialogue boxes the game speaks in, a row of ground stones at the foot with a score-counter folio, and game-based
// scenes. Opt-in: books without a theme draw exactly as the prototype did, so the visual tests are untouched.
// Everything is drawn from generic shapes (bricks, fruit, swords, flags, health bars): no logos, no game characters.
//
// Page extras read by this theme (all optional; their words are copy, so source them in sources.md):
//   scene: "fruits" | "sword" | "stages" | "versus"   an illustrated strip at the foot, left out if the copy needs the room
//   chain: "100|200|400|800|1,600|3,200|6,400"         fruit values for the fruits scene, chainTitle heads it
//   moves: "Slash|Down thrust|Swing"                   the three sword panels, movesNote under them
//   stages: "8", stagesEasy: "5"                       the stage route, with the point where Easy ends
//   vs: "Ralph|Boss"                                   the two names over the health bars
//   capture: "…"                                       a game capture printed in the scene's place (manual.pages["<id>:art"])
import { B, PIMG, BL, SF, SMF, INK, P, ACC, ACC2, MG, LS, flag } from './state.js';
import { wrap } from '../text.js';
import { cover, containC, rr, dot } from '../images.js';
import { RENDER, flow, sidebar, sideImgs } from './pages.js';

export const PARCH = '#f6eedb';
const STONE = ['#6c7689', '#76819a', '#646e80', '#7d879b'], MORTAR = '#465064', GROUND = ['#8b6a49', '#7d5f41', '#94744f', '#86663f'];
const HUD = '#f7b733', HUD2 = '#e2562b', BOX = '#111118';
const WALL = 9.4, FOOT = 6.6, TOP = 19.5, BASE = H => H - FOOT - 2.2;

// ---------- page furniture ----------
function bricks(c, x0, y0, x1, y1, h, w, cols, mortar, seed = 1) {
  c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
  c.fillStyle = mortar; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let r = 0, y = y0; y < y1; r++, y += h) {
    for (let x = x0 - (r % 2 ? w / 2 : 0) - w; x < x1; x += w) {
      c.fillStyle = cols[Math.floor(rnd() * cols.length)]; rr(c, x + .18, y + .18, w - .36, h - .36, .35); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + .5, y + .3, w - 1, .35);
      c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x + .5, y + h - .7, w - 1, .3);
    }
  }
  c.restore();
}
/** A castle wall along the top: brick courses with a row of merlons hanging below. */
function wall(c, W) {
  const x0 = -BL.l, x1 = W + BL.r, mw = 5.2, mh = 2.2;
  c.save(); c.fillStyle = 'rgba(30,24,40,.18)';
  for (let x = x0; x < x1; x += mw * 2) c.fillRect(x + .5, WALL + mh, mw, .6);
  c.fillRect(x0, WALL + .3, x1 - x0, .6); c.restore();
  bricks(c, x0, -BL.t, x1, WALL, 2.35, 5.2, STONE, MORTAR, 3);
  for (let x = x0; x < x1; x += mw * 2) bricks(c, x, WALL - .2, x + mw, WALL + mh, 2.35, 5.2, STONE, MORTAR, 7 + x);
}
/** Ground stones along the foot, the floor the game's stages are built on. */
function ground(c, W, H) {
  const y = H - FOOT; c.save(); c.fillStyle = '#5e4630'; c.fillRect(-BL.l, y - .5, W + BL.l + BL.r, .5); c.restore();
  bricks(c, -BL.l, y, W + BL.r, H + BL.b, 2.8, 6.4, GROUND, '#5e4630', 11);
  c.fillStyle = '#6d9b3a'; c.fillRect(-BL.l, y - .9, W + BL.l + BL.r, .55);
}
function paper(c, W, H) {
  c.fillStyle = PARCH; c.fillRect(-BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
  // a faint warm vignette, as on old printed paper
  const g = c.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, W * .8); g.addColorStop(0, 'rgba(160,120,60,0)'); g.addColorStop(1, 'rgba(160,120,60,.12)');
  c.fillStyle = g; c.fillRect(-BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
}
/** The game's dialogue box: black, a white edge and a small tail. Returns the box. */
export function dialogue(c, x, y, w, h, { tail = 'left', r = 1.6, edge = .45, alpha = 1 } = {}) {
  c.save(); c.globalAlpha = alpha; c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
  if (tail === 'side') { const ty = y + h * .55; c.lineTo(x + w, ty - 1.6); c.lineTo(x + w + 2.6, ty + .6); c.lineTo(x + w, ty + .4); }
  c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
  if (tail === 'right') { c.lineTo(x + w - 3.8, y + h); c.lineTo(x + w - 4.4, y + h + 2.2); c.lineTo(x + w - 6.2, y + h); }
  if (tail === 'left') { c.lineTo(x + 6.2, y + h); c.lineTo(x + 4.4, y + h + 2.2); c.lineTo(x + 3.8, y + h); }
  c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath();
  c.fillStyle = BOX; c.fill(); c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = edge; c.stroke();
  c.restore();
}
function header(c, pg, W, M) {
  const t = String(pg.title || ''); if (!t) return; let sz = 4.1; c.font = `800 ${sz}px ${SF}`;
  while (c.measureText(t).width > M.w * .82 - 6 && sz > 2.6) c.font = `800 ${sz -= .1}px ${SF}`;
  const w = c.measureText(t).width + 7, h = 7.6, x = M.x, y = 6.6;
  dialogue(c, x, y, w, h);
  c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x + 3.5, y + h / 2 + .2);
}
/** Score-counter folio: the page number in the game's orange HUD digits on the ground stones. */
export function questFolio(c, idx, W, H) {
  const right = idx % 2 === 0, s = String(idx + 1).padStart(2, '0'), y = H - 5.1;
  c.save(); c.font = `800 2.8px ${SF}`; LS(c, '.25px'); c.textBaseline = 'middle'; c.textAlign = right ? 'right' : 'left';
  const x = right ? W - 8 : 8; c.lineJoin = 'round'; c.strokeStyle = '#2a1608'; c.lineWidth = .9; c.strokeText(s, x, y);
  const g = c.createLinearGradient(0, y - 1.7, 0, y + 1.7); g.addColorStop(0, '#fff3a8'); g.addColorStop(.5, HUD); g.addColorStop(1, HUD2);
  c.fillStyle = g; c.fillText(s, x, y); LS(c, '0px'); c.restore();
}

// ---------- doodles ----------
/** Generic fruit doodles for the fruit chain. kind: 0 apple, 1 cherries, 2 orange, 3 grapes, 4 pear, 5 strawberry, 6 melon, 'heart'. */
export function fruit(c, kind, cx, cy, s) {
  const r = s / 2, line = '#3a1d10'; c.save(); c.lineWidth = Math.max(.15, s * .045); c.strokeStyle = line; c.lineJoin = 'round';
  const leaf = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#5aa33a'; c.beginPath(); c.ellipse(r * .22, 0, r * .26, r * .12, 0, 0, P * 2); c.fill(); c.stroke(); c.restore(); };
  const stalk = (x, y, x2, y2) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + r * .1, (y + y2) / 2, x2, y2); c.stroke(); };
  const shine = (x, y, rr2) => { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x, y, rr2, rr2 * .6, -.6, 0, P * 2); c.fill(); };
  if (kind === 'heart') {
    c.fillStyle = '#ef4f7d'; c.beginPath(); c.moveTo(cx, cy + r * .78);
    c.bezierCurveTo(cx - r * 1.15, cy - r * .05, cx - r * .62, cy - r * .95, cx, cy - r * .38);
    c.bezierCurveTo(cx + r * .62, cy - r * .95, cx + r * 1.15, cy - r * .05, cx, cy + r * .78); c.fill(); c.stroke(); shine(cx - r * .38, cy - r * .32, r * .16);
  } else if (kind === 1) {
    stalk(cx - r * .38, cy + r * .2, cx + r * .1, cy - r * .7); stalk(cx + r * .4, cy + r * .3, cx + r * .1, cy - r * .7); leaf(cx + r * .1, cy - r * .7, -.4);
    for (const [x, y] of [[cx - r * .4, cy + r * .38], [cx + r * .4, cy + r * .48]]) { c.fillStyle = '#d42b35'; dot(c, x, y, r * .36); c.beginPath(); c.arc(x, y, r * .36, 0, P * 2); c.stroke(); shine(x - r * .12, y - r * .12, r * .09); }
  } else if (kind === 3) {
    stalk(cx, cy - r * .55, cx + r * .08, cy - r * .85); leaf(cx + r * .08, cy - r * .8, -.3);
    for (const [dx, dy] of [[-.32, -.38], [0, -.4], [.32, -.38], [-.18, -.05], [.16, -.05], [0, .28], [-.33, .24], [.32, .25], [0, .58]]) { const x = cx + dx * r * 1.1, y = cy + dy * r; c.fillStyle = '#7b3fa8'; c.beginPath(); c.arc(x, y, r * .2, 0, P * 2); c.fill(); c.stroke(); }
  } else if (kind === 4) {
    c.fillStyle = '#c9cf3a'; c.beginPath(); c.moveTo(cx, cy - r * .7); c.bezierCurveTo(cx + r * .32, cy - r * .7, cx + r * .2, cy - r * .1, cx + r * .58, cy + r * .3);
    c.bezierCurveTo(cx + r * .8, cy + r * .9, cx - r * .8, cy + r * .9, cx - r * .58, cy + r * .3); c.bezierCurveTo(cx - r * .2, cy - r * .1, cx - r * .32, cy - r * .7, cx, cy - r * .7); c.fill(); c.stroke();
    stalk(cx, cy - r * .7, cx + r * .12, cy - r * .95); shine(cx - r * .3, cy + r * .25, r * .12);
  } else if (kind === 5) {
    c.fillStyle = '#e03a3a'; c.beginPath(); c.moveTo(cx, cy + r * .82); c.bezierCurveTo(cx - r * .95, cy + r * .1, cx - r * .7, cy - r * .55, cx, cy - r * .45);
    c.bezierCurveTo(cx + r * .7, cy - r * .55, cx + r * .95, cy + r * .1, cx, cy + r * .82); c.fill(); c.stroke();
    c.fillStyle = '#ffe6a0'; for (const [dx, dy] of [[-.3, -.15], [.05, -.2], [.32, -.1], [-.15, .2], [.18, .18], [0, .5]]) dot(c, cx + dx * r, cy + dy * r, r * .05);
    c.fillStyle = '#4f9a33'; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -P / 2 + (i - 2) * .45; c.lineTo(cx + Math.cos(a) * r * .42, cy - r * .5 + Math.sin(a) * r * .32); c.lineTo(cx + Math.cos(a + .22) * r * .12, cy - r * .48); } c.closePath(); c.fill(); c.stroke();
  } else if (kind === 6) {
    c.fillStyle = '#7fbf4d'; c.beginPath(); c.arc(cx, cy + r * .08, r * .72, 0, P * 2); c.fill(); c.stroke();
    c.strokeStyle = '#3f7d2a'; c.lineWidth = s * .03; for (const a of [-.55, -.2, .2, .55]) { c.beginPath(); c.ellipse(cx, cy + r * .08, r * .72 * Math.abs(Math.sin(P / 2 - a * 1.6)), r * .72, 0, -P / 2, P / 2, a < 0); c.stroke(); }
    c.strokeStyle = line; c.lineWidth = Math.max(.15, s * .045); stalk(cx, cy - r * .62, cx + r * .15, cy - r * .9); shine(cx - r * .3, cy - r * .2, r * .13);
  } else {
    const col = kind === 2 ? '#f39a1e' : '#d93a2f'; c.fillStyle = col; c.beginPath();
    if (kind === 2) c.arc(cx, cy + r * .08, r * .7, 0, P * 2); else { c.moveTo(cx, cy - r * .45); c.bezierCurveTo(cx + r * .9, cy - r * .85, cx + r * .95, cy + r * .4, cx + r * .2, cy + r * .78); c.quadraticCurveTo(cx, cy + r * .68, cx - r * .2, cy + r * .78); c.bezierCurveTo(cx - r * .95, cy + r * .4, cx - r * .9, cy - r * .85, cx, cy - r * .45); }
    c.fill(); c.stroke(); stalk(cx, cy - r * .5, cx + r * .1, cy - r * .9); leaf(cx + r * .1, cy - r * .82, -.5); shine(cx - r * .3, cy - r * .12, r * .14);
  }
  c.restore();
}
/** A plain medieval sword, point up, centred on (cx, cy). */
function sword(c, cx, cy, len, ang = 0) {
  c.save(); c.translate(cx, cy); c.rotate(ang); const w = len * .085, line = '#2a1a10'; c.lineWidth = .22; c.strokeStyle = line; c.lineJoin = 'round';
  c.fillStyle = '#e9eef3'; c.beginPath(); c.moveTo(0, -len * .5); c.lineTo(w * .6, -len * .38); c.lineTo(w * .55, len * .18); c.lineTo(-w * .55, len * .18); c.lineTo(-w * .6, -len * .38); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#b9c4cf'; c.beginPath(); c.moveTo(0, -len * .42); c.lineTo(0, len * .14); c.stroke(); c.strokeStyle = line;
  c.fillStyle = '#c99a3b'; rr(c, -w * 1.9, len * .18, w * 3.8, len * .05, .3); c.fill(); c.stroke();
  c.fillStyle = '#6b3d22'; c.fillRect(-w * .38, len * .23, w * .76, len * .19); c.strokeRect(-w * .38, len * .23, w * .76, len * .19);
  c.fillStyle = '#c99a3b'; c.beginPath(); c.arc(0, len * .45, w * .55, 0, P * 2); c.fill(); c.stroke();
  c.fillStyle = '#3d6fd1'; dot(c, 0, len * .205, w * .32); c.restore();
}

// ---------- scenes ----------
const lines = s => String(s || '').split('|').map(t => t.trim()).filter(Boolean);
function label(c, t, x, y, size = 2, col = ACC2(), align = 'center') { c.fillStyle = col; c.font = `700 ${size}px ${SMF}`; LS(c, '.12px'); c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); LS(c, '0px'); }
function fruitsScene(c, pg, x0, x1, base) {
  const vals = lines(pg.chain || '100|200|400|800|1,600|3,200|6,400'), n = vals.length + 1, w = x1 - x0, cell = w / n, s = Math.min(10, cell - 2.4);
  label(c, String(pg.chainTitle || 'Fruit chain').toUpperCase(), x0 + 1, base - s - 8.4, 2, ACC2(), 'left');
  c.save(); c.strokeStyle = ACC(); c.lineWidth = .3; c.setLineDash([.4, .7]); c.beginPath(); c.moveTo(x0 + cell / 2, base - s / 2 - 3); c.lineTo(x1 - cell / 2, base - s / 2 - 3); c.stroke(); c.restore();
  for (let i = 0; i < n; i++) {
    const cx = x0 + cell * (i + .5), cy = base - s / 2 - 3.2, heart = i === n - 1; c.fillStyle = PARCH; dot(c, cx, cy, s * .62);
    fruit(c, heart ? 'heart' : i % 7, cx, cy, s);
    c.fillStyle = heart ? '#d63a68' : INK; c.font = `800 ${heart ? 2 : 2.2}px ${SF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText(heart ? (pg.heartNote || 'HEART') : vals[i], cx, base);
  }
}
function swordScene(c, pg, x0, x1, base) {
  const mv = lines(pg.moves || 'Slash|Down thrust|Swing'), n = mv.length, w = x1 - x0, cell = w / n, h = 15, top = base - h - 3.2;
  mv.forEach((t, i) => {
    const cx = x0 + cell * (i + .5), bw = cell - 3; c.save(); c.fillStyle = '#efe3c6'; rr(c, cx - bw / 2, top, bw, h, 1.4); c.fill(); c.strokeStyle = 'rgba(58,40,20,.35)'; c.lineWidth = .2; c.stroke();
    c.strokeStyle = ACC(); c.lineWidth = .55; c.lineCap = 'round'; const my = top + h / 2;
    if (i === 0) { c.beginPath(); c.arc(cx - 1, my + 2, 6.2, -P * .95, -P * .15); c.stroke(); sword(c, cx + 2.4, my - .4, 10, P * .32); }
    else if (i === 1) { for (const dx of [-2.6, 2.6]) { c.beginPath(); c.moveTo(cx + dx, top + 2); c.lineTo(cx + dx, my + 1); c.stroke(); } sword(c, cx, my + .6, 11, P); }
    else { c.setLineDash([.8, .7]); c.beginPath(); c.arc(cx, my + .5, 5.6, 0, P * 2); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(cx, my + .5, 5.6, -P * .5, P * .35); c.stroke(); sword(c, cx, my + .5, 10, P * .6); }
    c.restore(); label(c, t.toUpperCase(), cx, base, 2.1, ACC2());
  });
  if (pg.movesNote) label(c, pg.movesNote, (x0 + x1) / 2, top - 1.4, 1.8, ACC());
}
function stagesScene(c, pg, x0, x1, base) {
  const n = Math.max(2, parseInt(pg.stages, 10) || 8), easy = parseInt(pg.stagesEasy, 10) || 0, w = x1 - x0, step = (w - 8) / (n - 1), y = base - 6.5;
  c.save(); c.strokeStyle = '#a8916b'; c.lineWidth = .7; c.setLineDash([.9, .8]); c.beginPath();
  for (let i = 0; i < n; i++) { const x = x0 + 4 + i * step, yy = y + (i % 2 ? -2.2 : 1.2); i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); c.restore();
  for (let i = 0; i < n; i++) {
    const x = x0 + 4 + i * step, yy = y + (i % 2 ? -2.2 : 1.2), last = i === n - 1, cut = i === easy - 1;
    c.fillStyle = last ? HUD2 : cut ? ACC2() : '#fff'; c.strokeStyle = '#3a2814'; c.lineWidth = .25; c.beginPath(); c.arc(x, yy, 2.3, 0, P * 2); c.fill(); c.stroke();
    c.fillStyle = last || cut ? '#fff' : INK; c.font = `800 2.3px ${SF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), x, yy + .15);
    if (last || cut) { c.strokeStyle = '#3a2814'; c.lineWidth = .25; c.beginPath(); c.moveTo(x, yy - 2.3); c.lineTo(x, yy - 7.5); c.stroke(); c.fillStyle = last ? HUD2 : ACC2(); c.beginPath(); c.moveTo(x, yy - 7.5); c.lineTo(x + 4, yy - 6.5); c.lineTo(x, yy - 5.5); c.closePath(); c.fill(); }
  }
  const lab = lines(pg.stagesNote || '');
  if (easy && lab[0]) label(c, lab[0], x0 + 4 + (easy - 1) * step, base, 1.8, ACC2());
  if (lab[1]) label(c, lab[1], x1 - 4, base, 1.8, HUD2, 'right');
}
function versusScene(c, pg, x0, x1, base) {
  const nm = lines(pg.vs || 'Ralph|Boss'), w = x1 - x0, bw = (w - 14) / 2, bh = 2.8, y = base - 10;
  c.save(); c.fillStyle = BOX; rr(c, x0, y - 4.4, w, 13.4, 1.4); c.fill();
  for (const [i, x] of [[0, x0 + 3], [1, x1 - 3 - bw]]) {
    c.fillStyle = '#3b0d0d'; c.fillRect(x, y, bw, bh); const fill = i ? .62 : .84, fx = i ? x + bw * (1 - fill) : x;
    const g = c.createLinearGradient(0, y, 0, y + bh); g.addColorStop(0, '#fff3a8'); g.addColorStop(.5, HUD); g.addColorStop(1, HUD2); c.fillStyle = g; c.fillRect(fx, y, bw * fill, bh);
    c.strokeStyle = '#fff'; c.lineWidth = .3; c.strokeRect(x, y, bw, bh);
    c.fillStyle = '#fff'; c.font = `800 2.4px ${SF}`; c.textAlign = i ? 'right' : 'left'; c.textBaseline = 'alphabetic'; c.fillText(String(nm[i] || '').toUpperCase(), i ? x + bw : x, y + bh + 3.6);
  }
  c.font = `800 5px ${SF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#2a1608'; c.lineWidth = .8; c.strokeText('VS', (x0 + x1) / 2, y + 1.6);
  c.fillStyle = HUD; c.fillText('VS', (x0 + x1) / 2, y + 1.6); c.restore();
}
const SCENES = { fruits: fruitsScene, sword: swordScene, stages: stagesScene, versus: versusScene };
const SCENE_H = { fruits: 17, sword: 21, stages: 15, versus: 16 };

/** A game capture as an orange-framed print, like the screenshots on the Japanese back cover. Preview shows a labelled gap. */
let PV = false;
function capture(c, pg, M, H, h) {
  const im = PIMG[pg.id + ':art']; if (!im && !(PV && pg.capture)) return false;
  const fh = h - 2.5, fw = Math.min(M.w * .8, fh * 4 / 3), cx = (M.x + M.x1) / 2, cy = BASE(H) - h / 2 + .5;
  c.save(); c.translate(cx, cy); c.rotate(-1.2 * P / 180);
  c.save(); c.shadowColor = 'rgba(40,20,0,.35)'; c.shadowBlur = 1; c.shadowOffsetY = .4; c.fillStyle = '#e8902a'; c.fillRect(-fw / 2 - .9, -fh / 2 - .9, fw + 1.8, fh + 1.8); c.restore();
  if (im) cover(c, im, -fw / 2, -fh / 2, fw, fh);
  else { c.fillStyle = '#fff8ea'; c.fillRect(-fw / 2, -fh / 2, fw, fh); c.strokeStyle = 'rgba(31,42,107,.5)'; c.lineWidth = .3; c.setLineDash([1.2, 1]); c.strokeRect(-fw / 2 + .6, -fh / 2 + .6, fw - 1.2, fh - 1.2); c.setLineDash([]);
    c.fillStyle = ACC2(); c.font = `600 2.3px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; wrap(c, 'Capture: ' + pg.capture, fw - 4).slice(0, 3).forEach((l, i, a) => c.fillText(l, 0, (i - (a.length - 1) / 2) * 2.9)); }
  c.restore(); return true;
}
function foot(c, pg, M, H, y) {
  const name = pg.scene, h = SCENE_H[name]; if (!h) return;
  const room = BASE(H) - y - 1.5; if (room < h * .9) return;
  if (!capture(c, pg, M, H, Math.min(h + 6, room))) SCENES[name](c, pg, M.x, M.x1, BASE(H));
}

// ---------- entry icons ----------
/** Icon tiles for entries pages (pg.icons: one kind per entry, split by |; blank keeps the house tile). Drawn on a
    parchment tile so the house renderer's white square is covered. Kinds: fruit, heart, shield, chest, sword, slash,
    thrust, charge, power, or img:<key> for a picture from manual.pages. */
function shield(c, cx, cy, s) { const r = s / 2; c.save(); c.lineWidth = .25; c.strokeStyle = '#2a1a10'; c.fillStyle = '#3d6fd1'; c.beginPath(); c.moveTo(cx - r * .7, cy - r * .7); c.lineTo(cx + r * .7, cy - r * .7);
  c.quadraticCurveTo(cx + r * .75, cy + r * .3, cx, cy + r * .85); c.quadraticCurveTo(cx - r * .75, cy + r * .3, cx - r * .7, cy - r * .7); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#f7b733'; c.fillRect(cx - r * .1, cy - r * .62, r * .2, r * 1.2); c.fillRect(cx - r * .5, cy - r * .25, r, r * .2); c.restore(); }
function chest(c, cx, cy, s) { const r = s / 2; c.save(); c.lineWidth = .25; c.strokeStyle = '#2a1a10'; c.fillStyle = '#9a5b2a'; rr(c, cx - r * .8, cy - r * .2, r * 1.6, r * .9, .4); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - r * .8, cy - r * .2); c.quadraticCurveTo(cx, cy - r * .95, cx + r * .8, cy - r * .2); c.closePath(); c.fillStyle = '#b06c33'; c.fill(); c.stroke();
  c.fillStyle = '#f7b733'; c.fillRect(cx - r * .8, cy - r * .26, r * 1.6, r * .14); c.fillRect(cx - r * .14, cy - r * .3, r * .28, r * .4); c.restore(); }
function sparkle(c, x, y, r, col = '#f7b733') { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); c.restore(); }
function iconTile(kind, T) {
  const px = 24, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(T * px); const c = cv.getContext('2d'); c.scale(px, px);
  c.fillStyle = '#efe3c6'; c.fillRect(0, 0, T, T); c.strokeStyle = 'rgba(58,40,20,.35)'; c.lineWidth = .2; c.strokeRect(.1, .1, T - .2, T - .2);
  const m = T / 2, s = T * .74; c.lineCap = 'round';
  if (kind === 'fruit') fruit(c, 0, m, m, s); else if (kind === 'heart') fruit(c, 'heart', m, m, s); else if (kind === 'shield') shield(c, m, m, s); else if (kind === 'chest') chest(c, m, m + .4, s);
  else if (kind === 'sword') sword(c, m, m, T * .86, P * .25);
  else if (kind === 'slash') { c.strokeStyle = ACC(); c.lineWidth = .5; c.beginPath(); c.arc(m - .8, m + 1.6, T * .34, -P * .95, -P * .2); c.stroke(); sword(c, m + 1.2, m - .2, T * .7, P * .32); }
  else if (kind === 'thrust') { c.strokeStyle = ACC(); c.lineWidth = .45; for (const dx of [-2, 2]) { c.beginPath(); c.moveTo(m + dx, 1.2); c.lineTo(m + dx, m); c.stroke(); } sword(c, m, m + .6, T * .74, P); }
  else if (kind === 'charge') { c.strokeStyle = ACC(); c.lineWidth = .45; c.beginPath(); c.arc(m, m, T * .36, -P * .5, P * 1.2); c.stroke(); sword(c, m, m, T * .66, P * .6); }
  else if (kind === 'power') { sword(c, m - .6, m + .4, T * .7, P * .25); sparkle(c, m + 2.6, m - 2.4, 1.6); sparkle(c, m + 3.4, m + 1.4, .9); }
  return cv;
}
function withIcons(pg, T, fn) {
  const kinds = String(pg.icons || '').split('|').map(t => t.trim()), saved = {};
  kinds.forEach((k2, i) => { if (!k2) return; const key = pg.id + ':' + i; saved[key] = PIMG[key];
    const im = k2.startsWith('img:') ? PIMG[k2.slice(4)] : null; if (k2.startsWith('img:')) { if (im) { const t = iconTile('', T), c = t.getContext('2d'); containC(c, im, .3, .3, T - .6, T - .6); PIMG[key] = t; } } else PIMG[key] = iconTile(k2, T); });
  try { return fn(); } finally { for (const [key, v] of Object.entries(saved)) { if (v === undefined) delete PIMG[key]; else PIMG[key] = v; } }
}

// ---------- prints under the copy ----------
/** Up to three pictures (manual.pages["<id>:p1"]…) as orange-framed prints in a row, captions from pg.printCaps. Returns the new y. */
function prints(c, pg, M, y, maxY) {
  const ims = ['p1', 'p2', 'p3'].map(q => PIMG[pg.id + ':' + q]).filter(Boolean); if (!ims.length) return y;
  const caps = String(pg.printCaps || '').split('|').map(t => t.trim()), n = ims.length, gap = 4, cs = 2, capH = caps.some(Boolean) ? 4.2 : 0;
  const room = maxY - y - 2, asp = +pg.printAspect || .75; let fw = Math.min((M.w - gap * (n - 1) - 2) / n, n === 1 ? M.w * .6 : 99), fh = fw * asp; if (fh + capH + 3 > room) { fh = room - capH - 3; fw = fh / asp; } if (fh < 14) return y;
  const tot = n * fw + (n - 1) * gap, x0 = M.x + (M.w - tot) / 2, top = y + 2 + (room - fh - capH - 3) * .35;
  ims.forEach((im, i) => { const x = x0 + i * (fw + gap), cx = x + fw / 2, cy = top + fh / 2; c.save(); c.translate(cx, cy); c.rotate((i % 2 ? 1.3 : -1.1) * P / 180);
    c.save(); c.shadowColor = 'rgba(40,20,0,.35)'; c.shadowBlur = 1; c.shadowOffsetY = .4; c.fillStyle = '#e8902a'; c.fillRect(-fw / 2 - .8, -fh / 2 - .8, fw + 1.6, fh + 1.6); c.restore();
    cover(c, im, -fw / 2, -fh / 2, fw, fh); c.restore();
    if (caps[i]) { c.fillStyle = ACC2(); c.font = `italic 500 ${cs}px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wrap(c, caps[i], fw + 2).slice(0, 2).forEach((l, j) => c.fillText(l, cx, top + fh + 3.4 + j * 2.4)); } });
  return top + fh + capH + 3;
}
/** "Reading the screen": a screenshot with labelled callouts to the status line (pg.screen: "label@x,y;…", x and y as
    fractions of the picture, picture from manual.pages["<id>:screen"]). Returns the new y, or y if it did not fit. */
function screenDiagram(c, pg, M, y, maxY) {
  const im = PIMG[pg.id + ':screen']; if (!im || !pg.screen) return y;
  const marks = String(pg.screen).split(';').map(e => { const [t, p] = e.split('@'); const [fx, fy] = String(p || '').split(',').map(Number); return { t: (t || '').trim(), fx, fy }; }).filter(m => m.t && isFinite(m.fx));
  const room = maxY - y - 4, lab = 7; let fh = Math.min(room - lab, 44), fw = fh * 4 / 3; if (fw > M.w * .72) { fw = M.w * .72; fh = fw * .75; } if (fh < 20) return y;
  const x = M.x + (M.w - fw) / 2, top = y + 2 + lab + Math.max(0, (room - lab - fh) * .3);
  c.save(); c.fillStyle = BOX; rr(c, x - 1, top - 1, fw + 2, fh + 2, 1.2); c.fill(); cover(c, im, x, top, fw, fh); c.restore();
  if (pg.screenTitle) label(c, String(pg.screenTitle).toUpperCase(), M.x, top - lab + 1.6, 2, ACC2(), 'left');
  marks.forEach((m, i) => { const px = x + m.fx * fw, py = top + m.fy * fh, lx = Math.max(M.x + 6, Math.min(M.x1 - 6, px)), ly = top - 2.2 - (i % 2) * 2.6;
    c.strokeStyle = ACC(); c.lineWidth = .25; c.beginPath(); c.moveTo(px, py); c.lineTo(px, ly + .6); c.stroke(); c.fillStyle = ACC(); dot(c, px, py, .6);
    c.fillStyle = INK; c.font = `600 2px ${SMF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(m.t, lx, ly); });
  return top + fh + 2;
}

// ---------- pages ----------
// Body copy, warnings, contents, entries, controls and credits reuse the house renderers, laid on the quest paper; the
// house header strip is painted over by the castle wall.
const furnish = (c, pg, W, H, M) => { wall(c, W); header(c, pg, W, M); ground(c, W, H); };
const over = key => (c, pg, W, H, k, prev, idx) => {
  const M = MG(idx, W); paper(c, W, H);
  // a figure standing in the bottom corner (manual.pages["<id>:fig"], pg.figH mm tall), drawn under the copy
  const fig = PIMG[pg.id + ':fig']; if (fig && pg.figH) { const fh = +pg.figH, fw = fh * fig.width / fig.height; c.drawImage(fig, M.right ? M.x1 - fw + 2 : M.x - 2, H - FOOT - fh + .6, fw, fh); }
  const r = key === 'entries' ? withIcons(pg, 11, () => RENDER[key](c, pg, W, H, k, prev, idx)) : key === 'credits' ? pCredits(c, pg, W, H, M) : RENDER[key](c, pg, W, H, k, prev, idx);
  c.save(); c.beginPath(); c.rect(-BL.l, -BL.t, W + BL.l + BL.r, 13.6 + BL.t); c.clip(); paper(c, W, H); c.restore();
  furnish(c, pg, W, H, M); return r;
};
function pText(c, pg, W, H, k, prev, idx) {
  PV = prev; const M = MG(idx, W); paper(c, W, H); const sc = SCENE_H[pg.scene] || 0, maxY = H - FOOT - 3;
  const ims = sideImgs(pg); let x = M.x, w = M.w;
  if (ims.length) { w = 64; x = M.right ? M.x : M.x1 - 64; sidebar(c, pg, ims, M.right ? M.x1 - 33 : M.x, TOP, maxY); }
  // copy first; the scene only takes what room is left
  const r = flow(c, pg.body, x, TOP, w, maxY, { drop: flag(pg, 'dropcap'), bullets: flag(pg, 'bullets') });
  let y = r.y; const lim = BASE(H) - (sc ? sc + 1 : 0);
  if (!ims.length && !r.over) { y = screenDiagram(c, pg, M, y, lim); y = prints(c, pg, M, y, lim); }
  if (sc && !ims.length) foot(c, pg, M, H, y);
  furnish(c, pg, W, H, M); return r.over;
}
/** Staff list: role in the accent colour over names, shrunk until the whole list fits. */
function pCredits(c, pg, W, H, M) {
  const cx = M.x + M.w / 2, rows = String(pg.body || '').split('\n').map(t => t.trim()).filter(Boolean).map(l => { const m = l.match(/^([^:]{1,60}):\s*(.+)$/); return m ? { role: m[1].toUpperCase(), name: m[2] } : { role: '', name: l }; });
  const top = TOP + 1, bot = H - FOOT - 4; let f = 3.2, L, h;
  const lay = f2 => { c.font = `600 ${f2}px ${SMF}`; const out = rows.map(e => ({ ...e, lines: wrap(c, e.name, M.w) })); return [out, out.reduce((s2, e) => s2 + (e.role ? f2 * .7 + 1.2 : 0) + e.lines.length * f2 * 1.25 + f2 * .85, 0)]; };
  for (; f > 2; f -= .1) { [L, h] = lay(f); if (h <= bot - top) break; }
  let y = top + Math.max(0, (bot - top - h) / 2); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (const e of L) { if (e.role) { c.fillStyle = ACC(); c.font = `700 ${f * .62}px ${SMF}`; LS(c, '.18px'); c.fillText(e.role, cx, y + f * .6); LS(c, '0px'); y += f * .7 + 1.2; }
    c.fillStyle = INK; c.font = `600 ${f}px ${SMF}`; for (const l of e.lines) { c.fillText(l, cx, y + f * .85); y += f * 1.25; } y += f * .85; }
  return y > bot + 1;
}
function pBack(c, pg, W, H, k, prev) {
  const art = PIMG['back:art'], ttl = PIMG['back:title'];
  c.fillStyle = ACC2(); c.fillRect(-BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
  if (art) cover(c, art, -BL.l, -BL.t, W + BL.l + BL.r, H + BL.t + BL.b);
  if (ttl) containC(c, ttl, 12, 8, W - 24, 22);
  else { const t = pg.title || B.title || ''; let sz = 6; c.font = `800 ${sz}px ${SF}`; while (c.measureText(t).width > W - 20 && sz > 3.5) c.font = `800 ${sz -= .1}px ${SF}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, W / 2, 22); }
  const lb = 15, lx = W - 8 - lb, ly = H - 8 - lb; c.fillStyle = '#000'; c.fillRect(lx, ly, lb, lb); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .2; c.strokeRect(lx + .1, ly + .1, lb - .2, lb - .2);
  if (PIMG.logo) containC(c, PIMG.logo, lx + 1.3, ly + 1.3, lb - 2.6, lb - 2.6);
  else if (prev) { c.save(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.setLineDash([1, .8]); c.lineWidth = .25; c.strokeRect(lx + 1.2, ly + 1.2, lb - 2.4, lb - 2.4); c.restore(); }
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `600 2.2px ${SMF}`; c.fillText(B.serial || '', 8, H - 8);
  c.font = `400 1.9px ${SMF}`; const ls = wrap(c, pg.body || '', lx - 4 - 8).filter(Boolean), lh = 2.5; ls.forEach((l, i) => c.fillText(l, 8, H - 8 - 3.8 - (ls.length - 1 - i) * lh));
}
function pNotes(c, pg, W, H, k, prev, idx) {
  const M = MG(idx, W); paper(c, W, H); c.strokeStyle = 'rgba(31,42,107,.22)'; c.lineWidth = .2;
  for (let y = 26; y < H - FOOT - 4; y += 7) { c.beginPath(); c.moveTo(M.x, y); c.lineTo(M.x1, y); c.stroke(); }
  furnish(c, pg, W, H, M);
}
export const QUEST = {
  cover: (...a) => RENDER.cover(...a), warning: over('warning'), contents: over('contents'), text: pText,
  controls: over('controls'), entries: over('entries'), credits: over('credits'), notes: pNotes, back: pBack,
};
