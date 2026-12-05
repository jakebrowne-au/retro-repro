// The manual flipper: a game's manual as a book you turn the pages of, or as the printed sheets in folding order, at
// window size or real size. Pages are drawn live with the build's own code (../gallery/render.js), so what you flip is
// what prints. The URL hash keeps the game, view, size and page.
import { loadDoc, renderManual } from '../gallery/render.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const K = 300 / 25.4;
const st = { game: null, view: 'book', size: 'fit', at: 0 };
let pages = [], W = 123, H = 125, busy = false, games = [];

const pxmm = () => +localStorage.getItem('rr-px-per-mm') || 96 / 25.4;

// ---- what is shown at each step ----
/** Book: the cover on its own on the right, then 2–3, 4–5 …, and the back cover on its own on the left. */
function spreads() {
  const N = pages.length, out = [[null, 0]];
  for (let i = 1; i < N - 1; i += 2) out.push([i, i + 1]);
  if (N > 1) out.push([N - 1, null]);
  return out;
}
/** Print: each side of each A4 sheet, as the print PDF imposes them (src/render/export/manual-pdf.js). */
function sheets() {
  const N = pages.length, out = [];
  for (let s = 0; s < N / 2; s++) out.push(s % 2 === 0 ? [N - 1 - s, s] : [s, N - 1 - s]);
  return out;
}
const steps = () => (st.view === 'book' ? spreads() : sheets());

function scale() {
  if (st.size === 'real') return pxmm();
  const box = $('#stage').getBoundingClientRect();
  return Math.min((box.width - 60) / (2 * W), (box.height - 80) / H);
}

// ---- drawing ----
const pg = (i, side, s) => i == null || !pages[i]
  ? `<div class="pg ${side} blank" style="width:${W * s}px;height:${H * s}px"></div>`
  : `<div class="pg ${side}" style="width:${W * s}px;height:${H * s}px"><img src="${pages[i]}" alt="Page ${i + 1}"><span class="num">${i === 0 ? 'Cover' : i === pages.length - 1 ? 'Back cover' : `Page ${i + 1}`}</span></div>`;

function draw(pair = steps()[st.at]) {
  const s = scale(), [l, r] = pair, list = steps();
  const cap = st.view === 'print' ? `<span class="cap">Sheet ${Math.floor(st.at / 2) + 1}, ${st.at % 2 ? 'back' : 'front'}: pages ${l + 1} and ${r + 1} · fold on the dashed line</span>` : '';
  $('#stage').className = `stage-book${st.size === 'real' ? ' real' : ''}`;
  $('#stage').innerHTML = `<div class="spread ${st.view === 'book' ? 'book' : 'sheet'}" id="spread">${cap}${pg(l, 'l', s)}${pg(r, 'r', s)}</div>`;
  $('#scrub').max = list.length - 1; $('#scrub').value = st.at;
  $('#where').textContent = `${st.view === 'book' ? 'Spread' : 'Sheet side'} ${st.at + 1} of ${list.length} · ${W} × ${H} mm a page${st.size === 'real' ? ` · real size at ${pxmm().toFixed(2)} px a mm` : ''}`;
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-selected', b.dataset.view === st.view);
  for (const b of document.querySelectorAll('[data-size]')) b.setAttribute('aria-selected', b.dataset.size === st.size);
  history.replaceState(null, '', '#' + new URLSearchParams({ game: st.game, view: st.view, size: st.size, at: st.at }));
}

/** Turns one leaf with a 3D flip (book view), or just steps (print view). */
function go(d) {
  const list = steps(), to = Math.max(0, Math.min(list.length - 1, st.at + d));
  if (to === st.at || busy) return;
  if (st.view !== 'book' || Math.abs(to - st.at) !== 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) { st.at = to; draw(); return; }
  busy = true;
  const s = scale(), [cl, cr] = list[st.at], [nl, nr] = list[to], fwd = to > st.at;
  // Underneath: the page the leaf uncovers. Forward keeps the left and shows the next right; back the reverse.
  draw(fwd ? [cl, nr] : [nl, cr]);
  const spread = $('#spread'), leaf = document.createElement('div');
  const img = i => (i == null || !pages[i] ? '' : `<img src="${pages[i]}" alt="">`);
  leaf.className = 'leaf';
  Object.assign(leaf.style, { width: `${W * s}px`, height: `${H * s}px`, left: fwd ? `${W * s}px` : '0', transformOrigin: fwd ? 'left center' : 'right center' });
  leaf.innerHTML = `<div class="face front">${img(fwd ? cr : cl)}</div><div class="face back">${img(fwd ? nl : nr)}</div>`;
  if ((fwd ? cr : cl) == null) leaf.querySelector('.front').style.background = 'transparent';
  spread.appendChild(leaf);
  requestAnimationFrame(() => requestAnimationFrame(() => { leaf.style.transform = `rotateY(${fwd ? -180 : 180}deg)`; }));
  const done = () => { busy = false; st.at = to; draw(); };
  leaf.addEventListener('transitionend', done, { once: true });
  setTimeout(() => busy && done(), 900);
}

async function load(slug) {
  st.game = slug;
  $('#stage').innerHTML = '<p class="muted">Drawing the pages…</p>';
  const set = await renderManual(slug);
  if (st.game !== slug) return;
  pages = Object.keys(set).sort().map(k => set[k]);
  if (!pages.length) { $('#stage').innerHTML = '<p class="muted">This game has no manual yet.</p>'; return; }
  const first = new Image(); first.src = pages[0]; await first.decode();
  W = +(first.naturalWidth / K).toFixed(1); H = +(first.naturalHeight / K).toFixed(1);
  st.at = Math.min(st.at, steps().length - 1);
  draw();
}

// ---- calibration ----
function calib(open) {
  $('#calib').hidden = !open;
  const set = v => { $('#calib-bar').style.width = `${85.6 * v}px`; $('#calib-val').textContent = `${v.toFixed(2)} px a mm`; };
  $('#calib-range').value = pxmm(); set(pxmm());
  $('#calib-range').oninput = e => { localStorage.setItem('rr-px-per-mm', e.target.value); set(+e.target.value); };
}
$('#calib-btn').onclick = () => calib(true);
$('#calib-done').onclick = () => { calib(false); st.size = 'real'; draw(); };

// ---- wiring ----
$('#prev').onclick = () => go(-1);
$('#next').onclick = () => go(1);
$('#scrub').oninput = e => { st.at = +e.target.value; draw(); };
$('#game').onchange = e => { st.at = 0; load(e.target.value); };
for (const b of document.querySelectorAll('[data-view]')) b.onclick = () => { if (st.view !== b.dataset.view) { st.view = b.dataset.view; st.at = 0; draw(); } };
for (const b of document.querySelectorAll('[data-size]')) b.onclick = () => { st.size = b.dataset.size; if (st.size === 'real' && !localStorage.getItem('rr-px-per-mm')) calib(true); draw(); };
addEventListener('resize', () => pages.length && draw());
document.addEventListener('keydown', e => {
  if (/INPUT|SELECT/.test(document.activeElement.tagName) && document.activeElement.type !== 'range') return;
  const k = e.key.toLowerCase();
  if (k === 'arrowright' || k === ' ' || k === 'pagedown') { e.preventDefault(); go(1); }
  else if (k === 'arrowleft' || k === 'pageup') { e.preventDefault(); go(-1); }
  else if (k === 'home') { st.at = 0; draw(); } else if (k === 'end') { st.at = steps().length - 1; draw(); }
  else if (k === 'b' || k === 'p') { st.view = k === 'b' ? 'book' : 'print'; st.at = 0; draw(); }
  else if (k === 'r' || k === 'f') { st.size = k === 'r' ? 'real' : 'fit'; draw(); }
  else if (k === 'escape') calib(false);
});

const p = new URLSearchParams(location.hash.slice(1));
Object.assign(st, { game: p.get('game'), view: p.get('view') || 'book', size: p.get('size') || 'fit', at: +p.get('at') || 0 });
const studio = (await (await fetch('/api/studio')).json());
games = (await Promise.all(studio.map(async g => ((await loadDoc(g.slug))?.manual?.pages?.length ? g : null)))).filter(Boolean);
// A game and its editions are listed together, the game first, as variants of one manual.
{
  const has = new Set(games.map(g => g.slug)), kids = s => games.filter(g => g.parent === s);
  const label = g => esc(g.title.replace(/^.*?\s[–:]\s/, '') || g.slug);
  $('#game').innerHTML = games.filter(g => !g.parent || !has.has(g.parent)).map(g => kids(g.slug).length
    ? `<optgroup label="${esc(g.title)}"><option value="${esc(g.slug)}">${esc(g.title)} (main manual)</option>${kids(g.slug).map(k => `<option value="${esc(k.slug)}">${label(k)}</option>`).join('')}</optgroup>`
    : `<option value="${esc(g.slug)}">${esc(g.title)}</option>`).join('');
}
if (!games.some(g => g.slug === st.game)) st.game = games[0]?.slug;
$('#game').value = st.game;
if (st.game) load(st.game); else $('#stage').innerHTML = '<p class="muted">No game has a manual yet.</p>';
