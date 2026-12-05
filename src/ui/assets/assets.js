// The asset viewer: every image a game uses and how sharply it prints in each slot, every file in its art folder with
// its source, and the shared logos and marks across all games. Data from /api/assets (src/server/assets.js) and
// measure.js. The URL hash keeps the tab and game.
import { measure } from './measure.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kb = n => n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`;
const isVec = p => /\.svg$/i.test(p || '');
const dpiPill = (dpi, path) => isVec(path) ? '<span class="dpi vec">vector</span>' : `<span class="dpi ${dpi >= 300 ? 'ok' : dpi >= 200 ? 'soft' : 'low'}">${dpi} dpi</span>`;
// Where a path is served: game files under /games/<slug>/, shared ones from the project root.
const src = (p, slug) => /^(assets|games)\//.test(p) ? `/${p}` : `/games/${slug}/${p}`;
const thumb = url => `<span class="th"><img loading="lazy" src="${esc(url)}" alt=""></span>`;
const sharpTo = px => Math.round(px / 300 * 25.4); // mm wide it can print at 300 dpi

let studio = [], st = { tab: 'game', game: null };
const measured = new Map(); // slug -> rows

function readHash() { const p = new URLSearchParams(location.hash.slice(1)); st.tab = p.get('tab') || 'game'; st.game = p.get('game') || st.game; }
function writeHash() { history.replaceState(null, '', '#' + new URLSearchParams({ tab: st.tab, ...(st.game ? { game: st.game } : {}) })); }

async function getRows(slug) {
  if (!measured.has(slug)) measured.set(slug, measure(slug).catch(e => [{ piece: 'all', error: e.message }]));
  return measured.get(slug);
}

// ---- one game ----
async function showGame(slug) {
  const g = studio.find(x => x.slug === slug);
  $('#main').innerHTML = `<div class="gamehead"><h2>${esc(g?.title || slug)}</h2><p class="muted">games/${esc(slug)} · measuring every piece at print size…</p></div>`;
  const [files, rows] = await Promise.all([fetch(`/api/assets/game/${slug}`).then(r => r.json()), getRows(slug)]);
  if (st.game !== slug) return;
  const ok = rows.filter(r => !r.error), errors = rows.filter(r => r.error);
  // Worst use of each file: one file can be small in one slot and big in another.
  const worst = new Map();
  for (const r of ok) if (!isVec(r.path) && (!worst.has(r.path) || r.dpi < worst.get(r.path).dpi)) worst.set(r.path, r);
  const bitmaps = [...worst.values()], low = bitmaps.filter(r => r.dpi < 300).sort((a, b) => a.dpi - b.dpi);
  const used = new Set(ok.map(r => r.path));
  const byFolder = {};
  for (const f of files.files) { const d = f.path.split('/').length > 2 ? f.path.split('/')[1] : 'art'; (byFolder[d] ||= []).push(f); }
  const order = (a, b) => (a.piece.startsWith('Manual') - b.piece.startsWith('Manual')) || a.piece.localeCompare(b.piece, undefined, { numeric: true }) || a.dpi - b.dpi;
  $('#main').innerHTML = `
    <div class="gamehead"><h2>${esc(g?.title || slug)}</h2><p class="muted">games/${esc(slug)} · ${g?.status ? esc(g.status) : ''}</p></div>
    <div class="summary">
      <div><b>${used.size}</b>files in print</div>
      <div><b>${low.length ? low[0].dpi : '300+'}</b>lowest dpi${low.length ? ` (${esc(low[0].slot)}, ${esc(low[0].piece)})` : ''}</div>
      <div><b>${low.length}</b>files under 300 dpi somewhere</div>
      <div><b>${files.files.length - [...used].filter(p => files.files.some(f => f.path === p)).length}</b>files in art/ not used</div>
    </div>
    <p class="note">Print dpi is the image's pixels against the size it is drawn at, measured by drawing each piece at 1 mm a unit with the
      build's own code, so it counts any crop or zoom. 300 dpi is sharp; under 200 shows. Vector files print sharp at any size.</p>
    ${errors.length ? `<p class="err">${errors.map(e => `${esc(e.piece)}: ${esc(e.error)}`).join('<br>')}</p>` : ''}
    ${low.length ? `<h3>Under 300 dpi</h3><table><tr><th></th><th>File</th><th>Worst use</th><th>Pixels drawn</th><th>Printed</th><th>Print dpi</th><th>Needs</th></tr>
      ${low.map(r => `<tr><td>${thumb(src(r.path, slug))}</td><td>${esc(r.path)}<br><span class="muted">${r.natural.join(' × ')} px</span></td><td>${esc(r.slot)} · ${esc(r.piece)}</td>
        <td>${r.used.join(' × ')}</td><td>${r.mm.join(' × ')} mm</td><td>${dpiPill(r.dpi, r.path)}</td>
        <td class="muted">${Math.ceil(r.mm[0] / 25.4 * 300)} px across the drawn part</td></tr>`).join('')}</table>` : ''}
    <h3>Every image in print</h3>
    <table><tr><th></th><th>Piece</th><th>Slot</th><th>File</th><th>Pixels drawn</th><th>Printed</th><th>Print dpi</th></tr>
      ${ok.sort(order).map(r => `<tr><td>${thumb(src(r.path, slug))}</td><td>${esc(r.piece)}</td><td>${esc(r.slot)}</td><td>${esc(r.path)}</td>
        <td>${isVec(r.path) ? '–' : r.used.join(' × ')}</td><td>${r.mm.join(' × ')} mm</td><td>${dpiPill(r.dpi, r.path)}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">No images drawn.</td></tr>'}
    </table>
    <h3>Files in art/</h3>
    ${Object.entries(byFolder).map(([d, list]) => `<details${d === 'art' ? ' open' : ''}><summary>${d === 'art' ? 'art/' : `art/${esc(d)}/`} · ${list.length} files</summary>
      <div class="files">${list.map(f => `<div class="file${used.has(f.path) ? '' : ' unused'}">${thumb(src(f.path, slug))}<b>${esc(f.path.replace(/^art\//, ''))}</b>
        <span class="m">${f.vector ? 'vector SVG' : f.format === 'svg' ? 'SVG with a bitmap inside' : f.size ? `${f.size.join(' × ')} px · sharp to ${sharpTo(f.size[0])} mm wide` : f.format} · ${kb(f.bytes)}</span>
        <span class="m">${used.has(f.path) ? `in print: ${[...new Set(ok.filter(r => r.path === f.path).map(r => r.slot))].map(esc).join(', ')}` : 'not used'}</span>
        ${f.source ? `<span class="m">${esc(f.source)}</span>` : ''}</div>`).join('')}</div></details>`).join('') || '<p class="muted">No art/ folder files.</p>'}`;
}

// ---- shared logos and marks ----
async function showShared() {
  $('#main').innerHTML = '<p class="muted">Loading…</p>';
  const { files } = await (await fetch('/api/assets/shared')).json();
  const dpis = new Map(); // path -> worst measured dpi, filled by "Measure every game"
  const draw = () => {
    const missing = files.filter(f => f.missing), problems = [];
    for (const f of files.filter(f => !f.missing)) {
      const d = dpis.get(f.path);
      if (f.format === 'svg' && !f.vector) problems.push([f, 'SVG with a bitmap inside: not really vector']);
      else if (!f.vector && d && d.dpi < 300) problems.push([f, `prints at ${d.dpi} dpi in ${d.game} (${d.slot})`]);
      else if (!f.vector && !d && f.games.length && f.size && f.size[0] < 1000) problems.push([f, `bitmap, ${f.size[0]} px wide: sharp only to ${sharpTo(f.size[0])} mm`]);
    }
    $('#main').innerHTML = `
      <div class="gamehead"><h2>Shared logos and marks</h2><p class="muted">assets/logos/ (yours, untracked) and the logo slots of every game: console marks, publishers, developers, badges</p>
        <div class="actions"><button id="measure-all">Measure print dpi in every game</button> <span id="progress" class="muted"></span></div></div>
      <div class="summary"><div><b>${files.length}</b>files</div><div><b>${files.filter(f => f.vector).length}</b>vector</div>
        <div><b>${files.filter(f => !f.vector && !f.missing).length}</b>bitmap</div><div><b>${missing.length + problems.length}</b>missing or worth replacing</div></div>
      ${missing.length || problems.length ? `<h3>Missing or worth replacing</h3><table><tr><th></th><th>File</th><th>Why</th><th>Used by</th></tr>
        ${missing.map(f => `<tr><td></td><td>${esc(f.path)}</td><td class="err">missing: settings point at a file that isn't there</td><td>${f.uses.map(u => `${esc(u.game)} (${esc(u.slot)})`).join(', ')}</td></tr>`).join('')}
        ${problems.map(([f, why]) => `<tr><td>${thumb(src(f.path))}</td><td>${esc(f.path)}</td><td class="warn">${esc(why)}</td><td>${f.games.map(esc).join(', ') || '<span class="muted">no game</span>'}</td></tr>`).join('')}</table>` : ''}
      <h3>Every shared file</h3>
      <table><tr><th></th><th>File</th><th>Format</th><th>Size</th><th>Print</th><th>Used by</th></tr>
        ${files.filter(f => !f.missing).map(f => { const d = dpis.get(f.path); return `<tr><td>${thumb(src(f.path))}</td><td>${esc(f.path)}</td>
          <td>${f.vector ? `<span class="dpi vec">vector</span> ${f.paths} shapes` : f.format === 'svg' ? '<span class="warn">SVG with a bitmap inside</span>' : esc(f.format.toUpperCase())}</td>
          <td>${f.vector ? (f.size ? `viewBox ${f.size.join(' × ')}` : '') : f.size ? `${f.size.join(' × ')} px` : '?'} · ${kb(f.bytes)}</td>
          <td>${f.vector ? 'any size' : d ? `${dpiPill(d.dpi, f.path)} <span class="muted">worst, ${esc(d.game)}</span>` : f.size ? `sharp to ${sharpTo(f.size[0])} mm wide` : ''}</td>
          <td>${f.uses.length ? f.uses.map(u => `${esc(u.game)} <span class="muted">${esc(u.slot)}</span>`).join('<br>') : '<span class="muted">not used</span>'}</td></tr>`; }).join('')}
      </table>`;
    $('#measure-all').onclick = async () => {
      for (const [i, g] of studio.entries()) {
        $('#progress').textContent = `${i + 1} of ${studio.length}: ${g.title}`;
        for (const r of (await getRows(g.slug)).filter(r => !r.error && !isVec(r.path))) {
          const p = /^(assets|games)\//.test(r.path) ? r.path : `games/${g.slug}/${r.path}`;
          if (!dpis.has(p) || r.dpi < dpis.get(p).dpi) dpis.set(p, { dpi: r.dpi, game: g.slug, slot: r.slot });
        }
      }
      draw();
    };
  };
  draw();
}

function render() {
  for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-selected', b.dataset.tab === st.tab);
  $('#gamepick').hidden = st.tab !== 'game';
  writeHash();
  if (st.tab === 'game') showGame(st.game); else showShared();
}

for (const b of document.querySelectorAll('[data-tab]')) b.addEventListener('click', () => { st.tab = b.dataset.tab; render(); });
$('#game').addEventListener('change', e => { st.game = e.target.value; render(); });

readHash();
studio = (await (await fetch('/api/studio')).json()).filter(g => g.slug);
if (!st.game || !studio.some(g => g.slug === st.game)) st.game = studio[0]?.slug;
$('#game').innerHTML = studio.map(g => `<option value="${esc(g.slug)}">${esc(g.title)}${g.parent ? ' (edition)' : ''}</option>`).join('');
$('#game').value = st.game;
render();
