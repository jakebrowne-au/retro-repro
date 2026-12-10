// Folded-box preview: the flat dieline's panels, cut out of the game's live render and folded into a CSS 3D box.
// Works for the Game Boy family (platforms with a box layout()). Drag to turn, scroll to zoom.
import { renderCover, loadDoc, forget } from '../gallery/render.js';
import { layout } from '../../../platforms/gb-pal/box.js';
import { resolveSpec } from '../../platforms.js';

const $ = id => document.getElementById(id);
const GB = new Set(['gb-pal', 'gbc-pal', 'gba-pal']);
const state = { rx: -14, ry: -28, zoom: 1, spin: false, target: null };
let dims = { w: 129, h: 129, d: 24 }, S = 3.4;

const VIEWS = { front: [0, 0], back: [0, 180], left: [0, 90], right: [0, -90], top: [-90, 0], bottom: [90, 0], three: [-14, -28] };

function apply() {
  const box = $('box'); box.style.transform = `scale(${state.zoom}) rotateX(${state.rx}deg) rotateY(${state.ry}deg)`;
}
function fit() { const st = $('stage'), big = Math.max(dims.w, dims.h) * 1.3; S = Math.max(1.4, Math.min(st.clientWidth, st.clientHeight) / big); }

async function build(slug) {
  $('msg').textContent = 'Rendering…';
  forget(slug);
  const raw = await loadDoc(slug), set = await renderCover(slug), url = set.dieline;
  if (!url) { $('msg').textContent = 'This game has no box dieline.'; return; }
  const spec = resolveSpec(raw.platform, raw.specOverrides), L = layout(spec), { w, h, d } = spec.box; dims = { w, h, d };
  const img = new Image(); img.src = url; await img.decode();
  const b = raw.cover?.bleed === false ? 0 : 3; // the dieline piece's bleed in mm
  const k = img.naturalWidth / (L.W + 2 * b);
  fit();
  const by = id => L.panels.find(p => p.id === id);
  const mk = (p, pw, ph, tf, shade, extra = '') => {
    const f = document.createElement('div'); f.className = 'face';
    f.style.cssText = `width:${pw * S}px;height:${ph * S}px;margin:${-ph * S / 2}px 0 0 ${-pw * S / 2}px;transform:${tf};--shade:${shade};background-image:url(${url});` +
      `background-size:${img.naturalWidth / k * S}px ${img.naturalHeight / k * S}px;background-position:${-(b + p.x) * S}px ${-(b + p.y) * S}px;${extra}`;
    return f;
  };
  const box = $('box'); box.textContent = '';
  const z = d * S / 2, x = w * S / 2, y = h * S / 2;
  box.append(
    mk(by('front'), w, h, `translateZ(${z}px)`, 'transparent'),
    mk(by('back'), w, h, `rotateY(180deg) translateZ(${z}px)`, 'rgba(0,0,0,.10)'),
    mk(by('left'), d, h, `rotateY(-90deg) translateZ(${x}px)`, 'linear-gradient(90deg,rgba(0,0,0,.28),rgba(0,0,0,.12))'),
    mk(by('right'), d, h, `rotateY(90deg) translateZ(${x}px)`, 'linear-gradient(90deg,rgba(0,0,0,.12),rgba(0,0,0,.28))'),
    mk(by('top'), w, d, `rotateX(90deg) rotate(180deg) translateZ(${y}px)`, 'rgba(255,255,255,.07)'),
    mk(by('bottom'), w, d, `rotateX(-90deg) translateZ(${y}px)`, 'rgba(0,0,0,.34)'));
  $('msg').textContent = `${raw.game?.title || slug} · ${w} × ${h} × ${d} mm${spec.status && spec.status !== 'measured' ? ` (${spec.status} size)` : ''}`;
  apply();
}

async function init() {
  const list = await (await fetch('/api/games')).json(), sel = $('game'), want = new URLSearchParams(location.search).get('game');
  const docs = await Promise.all(list.map(async g => [g, await loadDoc(g.slug).catch(() => null)]));
  for (const [g, d] of docs) if (d && GB.has(d.platform)) { const o = document.createElement('option'); o.value = g.slug; o.textContent = g.title ? `${g.title} (${g.slug})` : g.slug; sel.appendChild(o); }
  if (want && [...sel.options].some(o => o.value === want)) sel.value = want;
  sel.onchange = () => { history.replaceState(null, '', `?game=${sel.value}`); build(sel.value); };
  if (sel.value) await build(sel.value); else $('msg').textContent = 'No Game Boy boxes found.';
  addEventListener('resize', () => sel.value && build(sel.value));
}

// turning: drag, wheel, presets, spin
const st = $('stage'); let drag = null;
st.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, state.rx, state.ry]; st.classList.add('drag'); st.setPointerCapture(e.pointerId); state.target = null; });
st.addEventListener('pointermove', e => { if (!drag) return; state.ry = drag[3] + (e.clientX - drag[0]) * .4; state.rx = Math.max(-90, Math.min(90, drag[2] - (e.clientY - drag[1]) * .4)); apply(); });
st.addEventListener('pointerup', () => { drag = null; st.classList.remove('drag'); });
st.addEventListener('wheel', e => { e.preventDefault(); state.zoom = Math.max(.5, Math.min(2.4, state.zoom * (e.deltaY < 0 ? 1.08 : .925))); apply(); }, { passive: false });
$('views').addEventListener('click', e => { const v = VIEWS[e.target.dataset.v]; if (v) { state.target = v; $('spin').checked = false; state.spin = false; } });
$('spin').onchange = e => { state.spin = e.target.checked; state.target = null; };
(function tick() {
  if (state.target) { const [tx, ty] = state.target; let dy = ((ty - state.ry + 540) % 360) - 180; state.rx += (tx - state.rx) * .14; state.ry += dy * .14;
    if (Math.abs(tx - state.rx) < .3 && Math.abs(dy) < .3) { state.rx = tx; state.ry = ty; state.target = null; } apply(); }
  else if (state.spin && !drag) { state.ry += .5; apply(); }
  requestAnimationFrame(tick);
})();
init();
