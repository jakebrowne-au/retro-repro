// The pipeline board: every catalogued release in its stage, with search across every name the sources give it.
// Data from /api/catalogue (src/server/catalogue.js); choices are saved to catalogue/<system>.json through
// /api/catalogue/set. The URL hash keeps the search, filters and open game.
const PID = 'ps1';
const BLURB = {
  backlog: 'Eligible, nothing fetched yet. Flag it, then npm run fetch.',
  verifying: 'Catalogue games the PAL check is unsure about. Your own games skip this column.',
  collecting: 'Art fetched, not print-ready yet (readiness under 70).',
  ready: 'Enough art to start: npm run start-game.',
  queued: 'Waiting for a brief. Open a new Claude session and say “do the queue”.',
  concept: 'Started: research, concepts or a picked direction.',
  building: 'The picked concept is being built.',
  review: 'Waiting on your review in the viewer.',
  done: 'Approved or printed.',
  parked: 'Set aside for now.',
  reference: 'A design reference only, not a candidate.',
  excluded: 'Ruled out.',
  ineligible: 'Catalogue games with a PAL PS1 release (your own games stay in the pipeline).',
};
const PALWORD = { eligible: 'eligible', verify: 'verify', ineligible: 'not eligible' };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’`.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

let data = null, games = [], limit = {};
const st = { q: '', scope: 'wanted', region: '', tag: '', hidden: false, sel: null };

// ---- state in the URL ----
function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  Object.assign(st, { q: p.get('q') || '', scope: p.get('scope') || 'wanted', region: p.get('region') || '', tag: p.get('tag') || '', hidden: p.get('hidden') === '1', sel: p.get('game') || null });
}
function writeHash() {
  const p = new URLSearchParams();
  if (st.q) p.set('q', st.q); if (st.scope !== 'wanted') p.set('scope', st.scope); if (st.region) p.set('region', st.region);
  if (st.tag) p.set('tag', st.tag); if (st.hidden) p.set('hidden', '1'); if (st.sel) p.set('game', st.sel);
  history.replaceState(null, '', '#' + p);
}

// ---- search ----
// Every word must start a word somewhere in the game's names, serials, genre, tags, people or stage, so "tiny" finds
// Tiny Bullets but not Destiny. A serial matches with or without its dash.
function haystack(g) {
  return ' ' + norm([g.title, g.official, ...g.names, g.listTitle, ...g.serials, ...g.serials.map(s => s.replace('-', '')), g.genre, ...g.tags,
    g.developer, g.publisher, g.state, g.column, PALWORD[g.pal.verdict], g.region === 'jp' ? 'japan' : 'america usa', g.year, ...(g.contains || [])].filter(Boolean).join(' | '));
}
function matcher(q) {
  const words = norm(q).split(' ').filter(Boolean);
  if (!words.length) return null;
  return g => words.every(w => g._h.includes(' ' + w));
}
const wanted = g => g.tags.length || g.flagged || g.slug || ['reference', 'excluded', 'parked'].includes(g.state) || g.pal.ruled;

function visible() {
  const m = matcher(st.q);
  return games.filter(g => {
    if (m) { if (!m(g)) return false; }
    else { if (st.scope === 'wanted' && !wanted(g)) return false; if (g.edition) return false; }
    if (st.region && g.region !== st.region) return false;
    if (st.tag && !g.tags.includes(st.tag)) return false;
    if (g.column === 'ineligible' && !st.hidden && !m) return false;
    return true;
  });
}
const order = (a, b) => (a.priority || 9) - (b.priority || 9) || (b.flagged - a.flagged) || ((b.readiness?.score ?? -1) - (a.readiness?.score ?? -1)) || a.title.localeCompare(b.title);

// ---- board ----
function hl(text) {
  const words = norm(st.q).split(' ').filter(w => w.length > 1);
  if (!words.length) return esc(text);
  return esc(text).replace(new RegExp(`\\b(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'), '<mark>$1</mark>');
}
function card(g) {
  const tag = g.tags.find(t => !['Reference only', 'Excluded'].includes(t));
  return `<button class="card${st.sel === g.serial ? ' on' : ''}" data-serial="${g.serial}">
    <span class="th">${g.thumb ? `<img loading="lazy" decoding="async" src="${esc(g.thumb)}" alt="">` : 'no art'}</span>
    <span><span class="t">${g.flagged ? '★ ' : ''}${hl(g.title)}</span>
    <span class="s">${g.serial} · ${g.region.toUpperCase()}${g.year ? ` · ${g.year}` : ''}
      ${g.pal.verdict !== 'eligible' ? `<span class="pill ${g.pal.verdict}" title="PAL check${g.pal.ruled ? ' (your ruling)' : ''}: a hint, see the details">PAL: ${PALWORD[g.pal.verdict]}</span>` : ''}
      ${g.readiness ? `<span class="pill" title="Readiness">${g.readiness.score}</span>` : ''}
      ${g.status ? `<span class="pill ${g.status}">${g.status}</span>` : ''}
      ${tag ? `<span class="pill" title="${esc(tag)}">${esc(tag.split(/[ ,]/)[0])}</span>` : ''}</span></span>
  </button>`;
}
function render() {
  const list = visible().sort(order);
  const by = Object.fromEntries(data.columns.map(c => [c, []]));
  for (const g of list) by[g.column]?.push(g);
  const cols = data.columns.filter(c => c !== 'ineligible' || st.hidden || st.q);
  $('#board').innerHTML = cols.map(c => {
    const n = limit[c] || 120, items = by[c];
    return `<section class="col${items.length ? '' : ' empty'}" data-col="${c}"><header><b>${c === 'ineligible' ? 'not eligible' : c}</b><span class="n">${items.length}</span><p>${BLURB[c]}</p></header>
      <div class="cards">${items.slice(0, n).map(card).join('')}${items.length > n ? `<button class="more" data-more="${c}">Show ${Math.min(items.length - n, 240)} more of ${items.length - n}</button>` : ''}</div></section>`;
  }).join('');
  $('#count').textContent = `${list.length.toLocaleString()} of ${games.length.toLocaleString()}${st.q ? ' · searching everything' : ''}`;
  for (const b of document.querySelectorAll('[data-scope]')) b.setAttribute('aria-selected', b.dataset.scope === st.scope);
  writeHash();
}

// ---- details ----
async function open(serial) {
  st.sel = serial; writeHash();
  document.querySelectorAll('.card.on').forEach(c => c.classList.remove('on'));
  document.querySelector(`.card[data-serial="${serial}"]`)?.classList.add('on');
  const d = $('#drawer'); d.hidden = false; d.innerHTML = '<p class="muted">Loading…</p>';
  const r = await fetch(`/api/catalogue/game?pid=${PID}&serial=${serial}`);
  if (!r.ok) { d.innerHTML = `<p class="err">Couldn't load ${esc(serial)}.</p>`; return; }
  drawer(await r.json());
}
function close() { st.sel = null; $('#drawer').hidden = true; document.querySelectorAll('.card.on').forEach(c => c.classList.remove('on')); writeHash(); }

// ---- sourcing: the edition's checklist, Jake's own scans and the brief queue ----
const PIECE = { front: 'Front', back: 'Back', disc: 'Disc', logo: 'Clear logo' };
const STATUSWORD = { great: '600 dpi ✓', ok: '300 dpi', low: 'too small', missing: 'needed' };
function sourcing(g) {
  if (g.state === 'started') return '';
  const ck = g.checklist, mine = g.files.filter(f => f.source === 'owner');
  const rows = Object.entries(ck).map(([k, v]) => `
    <div class="src-row" data-drop="${k}">
      <b>${PIECE[k]}</b>
      <span class="pill ${v.status}">${v.optional ? (v.status === 'missing' ? 'optional' : 'have it') : STATUSWORD[v.status]}</span>
      <span class="muted">${v.px ? `${v.px} px${v.need && v.px < v.great ? ` · ${v.need} for print, ${v.great} best` : ''} · ${v.source === 'owner' ? 'yours' : 'online'}` : v.need ? `${v.need} px for print, ${v.great} best` : ''}</span>
      <label class="add">Add<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-role="${k}" multiple hidden></label>
    </div>`).join('');
  const ready = ['front', 'back', 'disc'].every(k => ['ok', 'great'].includes(ck[k].status));
  return `
    <h3>Source for the edition</h3>
    <p class="muted">Front, back and disc for an official English edition (no manual). Drop a scan on a row or use Add; yours beat anything online.</p>
    <div class="src">${rows}</div>
    <p class="muted" id="upmsg"></p>
    ${mine.length ? `<div class="shots mine">${mine.map(f => `<figure><a href="${esc(f.src)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(f.src)}" alt=""></a><figcaption>${PIECE[f.role] || f.role} · ${f.size.join('×')}${f.name ? `<br>${esc(f.name)}` : ''} <button class="ghost" data-unup="${esc(f.path)}" title="Take this scan out">✕</button></figcaption></figure>`).join('')}</div>` : ''}
    <div class="acts queue">${g.queued
      ? `<span class="pill queued">Queued ${esc(g.queued)}</span><button data-act="unqueue" class="ghost">Take off the queue</button><span class="muted">Open a new Claude session and say “do the queue”.</span>`
      : `<button data-act="queue" class="primary">Queue for brief</button><span class="muted">${ready ? 'Everything prints at 300 dpi or better.' : 'Fine to queue now: Claude uses what is online for anything missing.'}</span>`}</div>`;
}

async function upload(role, list) {
  const serial = $('#drawer').dataset.serial; let out = null;
  for (const [i, f] of [...list].entries()) {
    $('#upmsg').textContent = `Adding ${f.name}${list.length > 1 ? ` (${i + 1} of ${list.length})` : ''}…`;
    const r = await fetch(`/api/catalogue/upload?pid=${PID}&serial=${serial}&role=${role}&name=${encodeURIComponent(f.name)}`, { method: 'POST', body: f });
    out = await r.json();
    if (!r.ok) { $('#upmsg').innerHTML = `<span class="err">${esc(f.name)}: ${esc(out.error)}</span>`; return; }
  }
  if (out) { update(serial, out); $('#upmsg').textContent = `Added to the library (~/Documents/retro-library/${PID}/${serial}/own/).`; }
}
async function unupload(path) {
  const serial = $('#drawer').dataset.serial;
  const r = await fetch('/api/catalogue/unupload', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pid: PID, serial, path }) });
  const out = await r.json();
  if (!r.ok) { $('#upmsg').innerHTML = `<span class="err">${esc(out.error)}</span>`; return; }
  update(serial, out); $('#upmsg').textContent = 'Taken out (kept in the library’s _bin folder).';
}
function update(serial, out) {
  const i = games.findIndex(g => g.serial === serial);
  const { launchbox, info, infoPage, files, fetched, checklist, ...compact } = out;
  games[i] = { ...compact, _h: haystack(compact) };
  render(); drawer(out);
}

function drawer(g) {
  const lb = g.launchbox, r = g.readiness, p = g.pal;
  const own = g.files.filter(f => f.size).sort((a, b) => ['front', 'back', 'disc', 'logo', 'screenshot', 'other'].indexOf(a.role) - ['front', 'back', 'disc', 'logo', 'screenshot', 'other'].indexOf(b.role));
  const remote = (lb?.images || []).filter(i => /^Box - (Front|Back)$|^Disc$|^Clear Logo$|^Screenshot - Gameplay/.test(i.type)).slice(0, 12);
  const img = (src, cap, href = src) => `<figure><a href="${esc(href)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(src)}" alt=""></a><figcaption>${esc(cap)}</figcaption></figure>`;
  const names = [...new Set([g.official, ...g.names])].filter(n => n && n !== g.title);
  $('#drawer').innerHTML = `
    <button class="x ghost" data-act="close" title="Close (Esc)">✕</button>
    <h2>${g.flagged ? '★ ' : ''}${esc(g.title)}</h2>
    <p class="muted">${g.serials.join(', ')} · ${g.region === 'jp' ? 'Japan' : 'North America'}${g.edition ? ` · ${esc(g.edition)}` : ''} · <b>${g.column === 'ineligible' ? 'not eligible' : g.column}</b>${g.status ? ` (status card: ${esc(g.status)})` : ''}</p>
    ${g.listTitle ? `<p>On your list as “${esc(g.listTitle)}”${g.tags.length ? ` · ${g.tags.map(esc).join(', ')}` : ''}</p>` : g.tags.length ? `<p>${g.tags.map(esc).join(', ')}</p>` : ''}
    ${g.contains ? `<p>Contains: ${g.contains.map(esc).join(', ')}</p>` : ''}
    ${g.intakeNote ? `<p class="muted">${esc(g.intakeNote)}</p>` : ''}
    ${sourcing(g)}

    <h3>PAL check</h3>
    <p><span class="pill ${p.verdict}">${PALWORD[p.verdict]}</span> ${p.ruled ? `your ruling (computed: ${PALWORD[p.computed.verdict]})` : 'computed'}, checked ${esc(p.checked || '–')}</p>
    <ul class="ev">${p.evidence.length ? p.evidence.map(e => `<li>${esc(e)}</li>`).join('') : '<li>No PAL release in Redump, psxdatacenter’s PAL list or LaunchBox.</li>'}${(p.hints || []).map(e => `<li class="muted">${esc(e)}</li>`).join('')}</ul>
    <div class="acts">Rule: <button data-pal="eligible">Eligible</button><button data-pal="verify">Verify</button><button data-pal="ineligible">Not eligible</button>${p.ruled ? '<button data-pal="" class="ghost">Clear ruling</button>' : ''}</div>
    <input type="text" id="palnote" placeholder="Why (saved with the ruling)" value="${esc(p.ruled ? (g.palNote || '') : '')}">

    <h3>Your choices</h3>
    <div class="acts">
      <button data-act="flag" class="${g.flagged ? 'on' : ''}">${g.flagged ? '★ Flagged' : '☆ Flag to collect'}</button>
      <label>Priority <select id="prio">${['', 1, 2, 3, 4, 5].map(v => `<option${(g.priority || '') === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      ${g.state === 'started' ? `<a href="../gallery/index.html#mode=game&game=${esc(g.slug)}">Open games/${esc(g.slug)} in the viewer</a>` : `<label>State <select id="state">${['', 'parked', 'reference', 'excluded'].map(v => `<option value="${v}"${(['parked', 'reference', 'excluded'].includes(g.state) ? g.state : '') === v ? ' selected' : ''}>${v || 'automatic (' + (g.readiness ? g.state : 'backlog') + ')'}</option>`).join('')}</select></label>`}
    </div>
    <input type="text" id="note" placeholder="Note" value="${esc(g.note || '')}">
    <p class="muted" id="saved"></p>

    <h3>Readiness</h3>
    ${r ? `<div class="bar"><i style="width:${r.score}%"></i></div><p>${r.score}/100 · front ${r.have.front || 0} px, back ${r.have.back || 0} px, disc ${r.have.disc || 0} px, ${r.have.shots} screenshots${r.have.logo ? ', clear logo' : ''}</p>${r.missing.length ? `<ul>${r.missing.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : '<p>Nothing missing.</p>'}`
    : `<p class="muted">Not fetched yet. ${lb ? `LaunchBox knows ${lb.images.length} images.` : ''}</p><pre>npm run fetch -- ${PID} ${g.serial}</pre>`}
    ${g.column === 'ready' || g.column === 'collecting' ? `<pre>npm run start-game -- ${PID} ${g.serial}</pre>` : ''}

    <h3>Art</h3>
    <div class="shots">${own.length ? own.slice(0, 16).map(f => img(f.src, `${f.role} · ${f.size.join('×')} · ${f.source}${f.region ? ' ' + f.region : ''}`)).join('')
      : remote.map(i => img(`https://images.launchbox-app.com/${encodeURIComponent(i.file)}`, `${i.type}${i.region ? ' · ' + i.region : ''} (LaunchBox)`)).join('') || '<p class="muted">No images known.</p>'}</div>

    <h3>About</h3>
    <dl>
      ${names.length ? `<dt>Also known as</dt><dd>${names.map(esc).join('<br>')}</dd>` : ''}
      ${lb ? `<dt>Made by</dt><dd>${esc(lb.developer || '?')} / ${esc(lb.publisher || '?')}</dd><dt>Released</dt><dd>${esc(lb.released || '?')}</dd><dt>Genre</dt><dd>${esc(lb.genres || '?')}${lb.players ? ` · ${lb.players} players` : ''}${lb.rating ? ` · rated ${lb.rating}` : ''}</dd>` : ''}
      <dt>Translation</dt><dd>${g.translation ? (/^https?:/.test(g.translation) ? `<a href="${esc(g.translation)}" target="_blank" rel="noopener">${esc(g.translation)}</a>` : esc(g.translation)) : 'not recorded'}</dd>
      <dt>Links</dt><dd>${lb ? `<a href="https://gamesdb.launchbox-app.com/games/details/${lb.id}" target="_blank" rel="noopener">LaunchBox</a>` : 'no LaunchBox match'}${g.info ? ` · <a href="${esc(g.info)}" target="_blank" rel="noopener">psxdatacenter</a>` : ''}${lb?.wikipedia ? ` · <a href="${esc(lb.wikipedia)}" target="_blank" rel="noopener">Wikipedia</a>` : ''}</dd>
    </dl>
    ${lb?.overview ? `<p class="muted">${esc(lb.overview)}${lb.overview.length >= 600 ? '…' : ''}</p>` : ''}`;
  $('#drawer').dataset.serial = g.serial;
}

async function save(set) {
  const serial = $('#drawer').dataset.serial;
  const r = await fetch('/api/catalogue/set', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pid: PID, serial, set }) });
  const out = await r.json();
  if (!r.ok) { $('#saved').innerHTML = `<span class="err">${esc(out.error)}</span>`; return; }
  update(serial, out);
  $('#saved').textContent = 'Saved to catalogue/ps1.json.';
}

// ---- wiring ----
$('#board').addEventListener('click', e => {
  const more = e.target.closest('[data-more]');
  if (more) { limit[more.dataset.more] = (limit[more.dataset.more] || 120) + 240; render(); return; }
  const c = e.target.closest('.card'); if (c) open(c.dataset.serial);
});
$('#drawer').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act === 'close') return close();
  if (b.dataset.act === 'flag') return save({ flag: !b.classList.contains('on') });
  if (b.dataset.act === 'queue') return save({ queued: true });
  if (b.dataset.act === 'unqueue') return save({ queued: false });
  if (b.dataset.unup) return unupload(b.dataset.unup);
  if ('pal' in b.dataset) return save({ pal: b.dataset.pal, palNote: b.dataset.pal ? $('#palnote').value : '' });
});
$('#drawer').addEventListener('change', e => {
  if (e.target.dataset.role) { upload(e.target.dataset.role, e.target.files); e.target.value = ''; return; }
  if (e.target.id === 'prio') save({ priority: e.target.value });
  if (e.target.id === 'state') save({ state: e.target.value });
  if (e.target.id === 'note') save({ note: e.target.value });
});
// drag a scan onto a checklist row
for (const ev of ['dragenter', 'dragover']) $('#drawer').addEventListener(ev, e => { const r = e.target.closest('[data-drop]'); if (!r || !e.dataTransfer.types.includes('Files')) return; e.preventDefault(); r.classList.add('over'); });
// a scan dropped anywhere else must not open in the tab and lose the page
for (const ev of ['dragover', 'drop']) window.addEventListener(ev, e => { if (e.dataTransfer?.types.includes('Files') && !e.defaultPrevented) e.preventDefault(); });
$('#drawer').addEventListener('dragleave', e => e.target.closest('[data-drop]')?.classList.remove('over'));
$('#drawer').addEventListener('drop', e => { const r = e.target.closest('[data-drop]'); if (!r) return; e.preventDefault(); r.classList.remove('over'); upload(r.dataset.drop, e.dataTransfer.files); });
let t;
$('#q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value; limit = {}; render(); }, 120); });
for (const b of document.querySelectorAll('[data-scope]')) b.addEventListener('click', () => { st.scope = b.dataset.scope; limit = {}; render(); });
$('#region').addEventListener('change', e => { st.region = e.target.value; render(); });
$('#tag').addEventListener('change', e => { st.tag = e.target.value; render(); });
$('#showhidden').addEventListener('change', e => { st.hidden = e.target.checked; render(); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== $('#q') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); $('#q').select(); }
  else if (e.key === 'Escape') { if (document.activeElement === $('#q') && st.q) { $('#q').value = st.q = ''; render(); } else close(); }
});

readHash();
const r = await fetch(`/api/catalogue?pid=${PID}`);
data = await r.json();
if (!r.ok || data.missing) { $('#board').innerHTML = `<p class="pad">No catalogue yet. Run <code>npm run catalogue -- import ${PID}</code>.${data.error ? ` (${esc(data.error)})` : ''}</p>`; }
else {
  games = data.games.map(g => ({ ...g, _h: haystack(g) }));
  const tags = [...new Set(games.flatMap(g => g.tags))].filter(t => !['Reference only', 'Excluded'].includes(t));
  $('#tag').innerHTML += tags.map(t => `<option>${esc(t)}</option>`).join('');
  $('#q').value = st.q; $('#region').value = st.region; $('#tag').value = st.tag; $('#showhidden').checked = st.hidden;
  render();
  if (st.sel) open(st.sel);
}
