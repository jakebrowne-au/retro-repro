// Design desk: one page per variant (a whole edition: box, disc, manual and extras), with its design brief, a Q&A
// between Jake and Claude, action items with an owner, a mood board of reference scans, and its pieces.
// Everything is saved to games/<slug>/design.json through /api/design (src/server/design.js) as you type.
// Pieces are not rendered until asked: each has its own Render button, so nothing is drawn behind your back.
import { livePiece, forget } from '../gallery/render.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const id = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
const api = (p, o = {}) => fetch(`/api/design${p}`, { headers: { 'content-type': 'application/json' }, ...o }).then(async r => { const b = await r.json(); if (!r.ok) throw new Error(b.error || r.statusText); return b; });

const STATUSES = ['concept', 'picked', 'in progress', 'review', 'approved', 'printed', 'parked'];
const PIECE_STATUS = ['', 'not started', 'draft', 'review', 'approved', 'not needed'];
// change list rows (docs/recipe.md): a rejected row is left out of the next build
const CHANGE_STATUS = ['proposed', 'approved', 'change it', 'rejected'];
const BRIEF = [
  ['idea', 'The idea', 'What this edition is, in a sentence or two, and why it suits the game.'],
  ['palette', 'Palette and texture', 'Colours, paper, finishes.'],
  ['type', 'Type and logo', 'Title treatment, faces for headings and body.'],
  ['front', 'Front cover', ''], ['back', 'Back and spine', ''], ['disc', 'Disc', ''],
  ['manual', 'Manual', 'Format, page count, sections, what makes it special.'],
  ['poster', 'Poster', ''], ['extras', 'Extras', 'Reversible inlay, stickers, registration card…'],
  ['references', 'References and rulings', 'Sources, research notes, decisions already made.'],
];
const PS1_PIECES = [
  ['front', 'Front cover', 'front'], ['back', 'Back and spine', 'back'], ['disc', 'Disc', 'disc'],
  ['manual', 'Manual', 'manual-01'], ['poster', 'Poster', null], ['inlay', 'Inlay', null],
];
// Game Boy and Game Boy Color: a cardboard box printed flat as one dieline (platforms/gb-pal), a cart label later.
const GB_PIECES = [
  ['box', 'Box dieline', 'dieline'], ['front', 'Front of box', 'front'], ['back', 'Back of box', 'back'],
  ['cart', 'Cart label', null], ['manual', 'Manual', 'manual-01'], ['poster', 'Poster', null],
];
let PIECES = PS1_PIECES;

const st = { tree: [], slug: null, tab: 'variant', design: null, game: null, studio: {}, filter: '', mine: false };
const flat = () => st.tree.flatMap(s => s.games);
const gameOf = slug => flat().find(g => g.variants.some(v => v.slug === slug || v.discs.some(d => d.slug === slug)));

// ---------- saving ----------
// Changes are queued per folder and written half a second after the last keystroke, or at once when you move to
// another variant, so nothing typed is lost to a page change.
let timer = null;
const pending = new Map(); // folder slug → design object
function save(which = 'design') {
  if (which === 'game' && st.game) pending.set(st.game.game, st.game);
  else pending.set(st.slug, st.design);
  $('#saved').textContent = 'Saving…';
  clearTimeout(timer);
  timer = setTimeout(flush, 500);
}
async function flush() {
  clearTimeout(timer);
  const jobs = [...pending]; pending.clear();
  if (!jobs.length) return;
  try {
    await Promise.all(jobs.map(([slug, d]) => api(`/${slug}`, { method: 'PUT', body: JSON.stringify(d) })));
    $('#saved').textContent = `Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    st.tree = await api(''); drawSide();
  } catch (e) { $('#saved').textContent = `Not saved: ${e.message}`; }
}
window.addEventListener('beforeunload', e => { if (pending.size) { flush(); e.preventDefault(); } });

// ---------- sidebar ----------
function drawSide() {
  const f = st.filter.toLowerCase();
  const hit = g => !f || (g.title + ' ' + g.variants.map(v => v.variant + ' ' + v.serial).join(' ')).toLowerCase().includes(f);
  const waiting = v => v.jakeTodo + v.openQuestions;
  const row = v => `<a href="#${v.slug}" class="var ${v.slug === st.slug ? 'on' : ''}"><span>${esc(v.variant)}</span><span>${waiting(v) ? `<span class="pill waiting" title="${v.openQuestions} open questions, ${v.jakeTodo} items for Jake">${waiting(v)}</span> ` : ''}${v.status ? `<span class="pill ${esc(v.status.split(' ')[0])}">${esc(v.status)}</span>` : ''}</span></a>`
    + v.discs.map(d => `<a href="#${d.slug}" class="var disc ${d.slug === st.slug ? 'on' : ''}"><span>${esc(d.variant)}</span></a>`).join('');
  const game = g => {
    const vs = g.variants.filter(v => !st.mine || waiting(v) || g.jakeTodo);
    if (!vs.length) return '';
    const open = g.variants.some(v => v.slug === st.slug || v.discs.some(d => d.slug === st.slug));
    return `<details class="game" ${open || f || st.mine ? 'open' : ''}><summary>${esc(g.title)} <span class="muted">${g.variants.length}</span>${g.jakeTodo ? ` <a class="pill waiting" href="#${g.slug}/game" title="${g.jakeTodo} whole-game items for Jake">${g.jakeTodo} for Jake</a>` : ''}</summary>${vs.map(row).join('')}</details>`;
  };
  $('#side').innerHTML = st.tree.map(s => {
    const gs = s.games.filter(hit).map(game).join('');
    if (!gs) return '';
    return s.set ? `<div class="set"><h2>${esc(s.set)}</h2>${gs}</div>` : gs;
  }).join('') || '<p class="muted">Nothing matches.</p>';
}

// ---------- main ----------
async function open(slug) {
  await flush();
  st.slug = slug;
  const r = await api(`/${slug}`);
  st.design = r.design; st.game = r.game || r.design; st.proofs = r.proofs || []; st.recipe = r.recipe;
  const v = flat().flatMap(g => g.variants.flatMap(x => [x, ...x.discs])).find(x => x.slug === slug);
  PIECES = /^gbc?-/.test(v?.platform || '') ? GB_PIECES : PS1_PIECES;
  drawSide(); drawMain();
}

function head() {
  const g = gameOf(st.slug), d = st.design, v = g?.variants.find(x => x.slug === st.slug);
  const tabs = g ? g.variants.map(x => `<a class="tab ${x.slug === st.slug && st.tab === 'variant' ? 'on' : ''}" href="#${x.slug}">${esc(x.variant)}</a>`).join('') : '';
  return `<div class="gamehead">
    <h2>${esc(g?.title || st.slug)}</h2>
    <p class="muted">${esc(v?.serial || '')} · games/${esc(st.slug)}${d.missing ? ' · <strong>no design.json yet</strong> (it is made when you first type)' : ''}</p>
    <nav class="vtabs">${tabs}<a class="tab ${st.tab === 'game' ? 'on' : ''}" href="#${st.slug}/game">Whole game</a></nav>
  </div>`;
}

function drawMain() {
  if (st.tab === 'game') return drawGame();
  const d = st.design;
  $('#main').innerHTML = head() + `
  <section class="vhead">
    <label>Variant <input data-k="variant" value="${esc(d.variant)}" placeholder="Original, in English"></label>
    <label>Status <select data-k="status">${['', ...STATUSES].map(s => `<option ${s === d.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <span class="links"><a href="../gallery/index.html#mode=game&game=${st.slug}&source=live">Viewer</a> · <a href="../book/index.html#${st.slug}">Flip the manual</a> · <a href="../cover/index.html?game=${st.slug}">Cover editor</a> · <a href="../manual/index.html?game=${st.slug}">Manual editor</a></span>
  </section>
  <div class="cols">
    <section class="card brief"><h3>Design brief</h3>${BRIEF.map(([k, label, hint]) => `
      <label class="field"><span>${label}</span><textarea data-brief="${k}" rows="${d.brief[k] ? Math.min(12, d.brief[k].split('\n').length + 1) : 2}" placeholder="${esc(hint)}">${esc(d.brief[k])}</textarea></label>`).join('')}
    </section>
    <div class="stack">
      <section class="card"><h3>Questions and answers</h3><div id="qa"></div>
        <form id="ask" class="add"><textarea name="q" rows="2" placeholder="Ask Claude something about this edition, or note a question to settle"></textarea><button>Add question</button></form></section>
      <section class="card"><h3>Action items</h3><div id="acts"></div>
        <form id="act" class="add row1"><input name="text" placeholder="Add an action item"><select name="owner"><option value="claude">Claude</option><option value="jake">Jake</option></select><select name="piece"><option value="">Any piece</option>${PIECES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select><button>Add</button></form></section>
    </div>
  </div>
  ${d.changes?.length || st.recipe ? `<section class="card"><h3>Change list</h3>
    <p class="muted">Every change from the Japanese original, piece by piece. Each row is one step of the edit recipe (<code>games/${st.slug}/recipe.json</code>): mark a row <em>rejected</em> and the next build leaves it out; <em>change it</em> with a note and Claude adjusts it.</p>
    <div id="changes"></div>
    ${st.proofs.length ? `<p class="muted">Proof sheets: every box the recipe touches, on the scan.</p><div class="proofs">${st.proofs.map(u => `<a href="${u}" target="_blank"><img src="${u}?v=${Date.now()}" alt=""></a>`).join('')}</div>` : ''}</section>` : ''}
  <section class="card"><h3>Mood board <button class="mini" data-add-ref="design">Add references</button></h3><div id="mood" class="mood"></div></section>
  <section class="card"><h3>Pieces</h3><p class="muted">Nothing is drawn until you press Render, one piece at a time. Built images from <code>out/</code> show when there are some.</p>
    <div class="copy">Copy from another variant: <select id="cp-from">${(gameOf(st.slug)?.variants || []).filter(x => x.slug !== st.slug).map(x => `<option value="${x.slug}">${esc(x.variant)}</option>`).join('')}</select>
      <button data-copy="cover">Copy box and disc</button><button data-copy="manual">Copy manual</button></div>
    <div id="pieces" class="pieces"></div></section>`;
  drawQA(); drawActs(); drawMood(st.design, '#mood'); drawPieces(); drawChanges();
}

function drawGame() {
  const g = st.game, w = (g.gameWide ||= { notes: '', actions: [], moodboard: [] });
  $('#main').innerHTML = head() + `
  <div class="cols">
    <section class="card brief"><h3>About the game</h3>
      <label class="field"><span>Notes for every edition</span><textarea data-wide="notes" rows="10" placeholder="Story, art style, artists, what the game meant, rulings that apply to every edition">${esc(w.notes)}</textarea></label>
      <label class="field"><span>Research dossier</span><input data-wide="research" value="${esc(w.research || '')}" placeholder="research/night-raid.md"></label>
      ${w.research ? `<p><a href="/${esc(w.research)}" target="_blank">Open ${esc(w.research)}</a></p>` : ''}
    </section>
    <section class="card"><h3>Whole-game action items</h3><p class="muted">Scans, captures and checks that serve every edition.</p><div id="acts"></div>
      <form id="act" class="add row1"><input name="text" placeholder="Add an action item"><select name="owner"><option value="jake">Jake</option><option value="claude">Claude</option></select><button>Add</button></form></section>
  </div>
  <section class="card"><h3>Reference library <button class="mini" data-add-ref="game">Add references</button></h3><p class="muted">Japanese and NTSC scans, artbook pages, adverts: every variant can pin from here.</p><div id="mood" class="mood"></div></section>`;
  drawActs(w.actions, 'game'); drawMood(w, '#mood', 'game');
}

// ---------- change list ----------
function drawChanges() {
  const el = $('#changes'); if (!el) return;
  const rows = st.design.changes || [];
  el.innerHTML = rows.length ? `<table class="changes"><thead><tr><th></th><th>Japanese original</th><th>Change</th><th>Why</th><th>Status and note</th></tr></thead><tbody>${rows.map(c => `
    <tr class="ch-${(c.status || 'proposed').replace(' ', '-')}"><td><strong>${esc(c.id)}</strong><br><span class="muted">${esc(c.piece)}</span></td><td>${esc(c.original)}</td><td>${esc(c.change)}</td><td class="muted">${esc(c.why)}</td>
      <td><select data-cstatus="${esc(c.id)}">${CHANGE_STATUS.map(v => `<option ${v === (c.status || 'proposed') ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <textarea data-cnote="${esc(c.id)}" rows="2" placeholder="Note">${esc(c.note || '')}</textarea></td></tr>`).join('')}</tbody></table>` : '<p class="muted">No change list yet.</p>';
}

// ---------- Q&A ----------
function drawQA() {
  const qa = st.design.qa;
  $('#qa').innerHTML = qa.length ? qa.map(q => `<div class="q ${q.a ? '' : 'open'}" data-q="${q.id}">
    <p class="ask"><span class="who ${q.from}">${q.from === 'jake' ? 'Jake' : 'Claude'}</span> ${esc(q.q)} <span class="muted">${esc(q.at || '')}</span> <button class="x" data-del-q="${q.id}" title="Remove">✕</button></p>
    <textarea data-ans="${q.id}" rows="${q.a ? Math.min(8, q.a.split('\n').length + 1) : 2}" placeholder="${q.from === 'jake' ? 'Claude answers here' : 'Your answer'}">${esc(q.a || '')}</textarea></div>`).join('')
    : '<p class="muted">No questions yet. Claude adds questions here as the brief takes shape, and answers yours.</p>';
}

// ---------- actions ----------
function drawActs(list = st.design.actions, scope = 'design') {
  const sorted = [...list].sort((a, b) => a.done - b.done);
  $('#acts').innerHTML = sorted.length ? sorted.map(a => `<label class="act ${a.done ? 'done' : ''}" data-scope="${scope}">
    <input type="checkbox" data-done="${a.id}" ${a.done ? 'checked' : ''}>
    <span class="txt">${esc(a.text)}</span>
    <span class="who ${a.owner}">${a.owner === 'jake' ? 'Jake' : 'Claude'}</span>${a.piece ? `<span class="pill">${esc(a.piece)}</span>` : ''}
    <button class="x" data-del-a="${a.id}" title="Remove">✕</button></label>`).join('')
    : '<p class="muted">Nothing to do yet.</p>';
}

// ---------- mood board ----------
function refSrc(r) { return /^(https?:|\/)/.test(r.src) ? r.src : `/games/${st.game?.game || st.design.game}/art/${r.src}`; }
function drawMood(holder, sel, scope = 'design') {
  const list = holder.moodboard ||= [];
  const lib = scope === 'design' ? (st.game?.gameWide?.moodboard || []).filter(r => !list.some(x => x.src === r.src)) : [];
  $(sel).innerHTML = (list.length ? list.map((r, i) => `<figure class="ref"><a href="${esc(refSrc(r))}" target="_blank"><img src="${esc(refSrc(r))}" alt="" loading="lazy"></a>
      <textarea data-ref-note="${i}" data-scope="${scope}" rows="2" placeholder="What to take from it">${esc(r.note || '')}</textarea>
      <button class="x" data-del-ref="${i}" data-scope="${scope}" title="Remove">✕</button></figure>`).join('')
    : '<p class="muted">No references pinned yet.</p>')
    + (lib.length ? `<details class="lib"><summary>Pin from the game's reference library (${lib.length})</summary><div class="mood">${lib.map(r => `<figure class="ref pin" data-pin="${esc(r.src)}"><img src="${esc(refSrc(r))}" alt="" loading="lazy"><figcaption>${esc(r.note || r.src)}</figcaption></figure>`).join('')}</div></details>` : '');
}

// ---------- pieces ----------
function drawPieces() {
  const built = st.studio[st.slug]?.built || {};
  $('#pieces').innerHTML = PIECES.map(([k, label, rid]) => {
    const p = st.design.pieces[k] || {};
    const img = rid && built[rid] ? `<img src="/out/${st.slug}/${rid}.png?v=${built[rid]}" alt="${label}">` : `<div class="ph">${rid ? 'Not rendered' : 'Not in the renderer yet'}</div>`;
    return `<div class="piece" data-piece="${k}"><div class="pimg">${img}</div>
      <div class="pmeta"><strong>${label}</strong>
        <select data-pstatus="${k}">${PIECE_STATUS.map(s => `<option ${s === (p.status || '') ? 'selected' : ''} value="${s}">${s || 'status'}</option>`).join('')}</select>
        ${rid ? `<button class="mini" data-render="${k}">Render</button>` : ''}</div>
      <textarea data-pnote="${k}" rows="2" placeholder="Notes on this piece">${esc(p.note || '')}</textarea></div>`;
  }).join('');
}

// ---------- events ----------
document.addEventListener('input', e => {
  const t = e.target, d = st.design;
  if (t.id === 'filter') { st.filter = t.value; return drawSide(); }
  if (t.dataset.k) { d[t.dataset.k] = t.value; return save(); }
  if (t.dataset.brief) { d.brief[t.dataset.brief] = t.value; return save(); }
  if (t.dataset.cnote) { d.changes.find(c => c.id === t.dataset.cnote).note = t.value; return save(); }
  if (t.dataset.cstatus) { d.changes.find(c => c.id === t.dataset.cstatus).status = t.value; save(); return drawChanges(); }
  if (t.dataset.ans) { const q = d.qa.find(x => x.id === t.dataset.ans); q.a = t.value; q.answeredAt = q.a ? today() : ''; return save(); }
  if (t.dataset.pnote) { (d.pieces[t.dataset.pnote] ||= {}).note = t.value; return save(); }
  if (t.dataset.pstatus) { (d.pieces[t.dataset.pstatus] ||= {}).status = t.value; return save(); }
  if (t.dataset.wide) { st.game.gameWide[t.dataset.wide] = t.value; return save('game'); }
  if (t.dataset.refNote) { const h = t.dataset.scope === 'game' ? st.game.gameWide : d; h.moodboard[+t.dataset.refNote].note = t.value; return save(t.dataset.scope); }
  if (t.dataset.done) {
    const scope = t.closest('[data-scope]').dataset.scope, list = scope === 'game' ? st.game.gameWide.actions : d.actions;
    const a = list.find(x => x.id === t.dataset.done); a.done = t.checked; a.doneAt = t.checked ? today() : '';
    save(scope); return scope === 'game' ? drawActs(list, 'game') : drawActs();
  }
});
$('#mine').addEventListener('change', e => { st.mine = e.target.checked; drawSide(); });

document.addEventListener('submit', e => {
  const f = e.target; if (f.method === 'dialog') return;
  e.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  if (f.id === 'ask' && v.q.trim()) { st.design.qa.push({ id: id(), from: 'jake', q: v.q.trim(), a: '', at: today() }); save(); drawQA(); }
  if (f.id === 'act' && v.text.trim()) {
    const game = st.tab === 'game', list = game ? st.game.gameWide.actions : st.design.actions;
    list.push({ id: id(), text: v.text.trim(), owner: v.owner, piece: v.piece || '', done: false, at: today() });
    save(game ? 'game' : 'design'); game ? drawActs(list, 'game') : drawActs();
  }
  f.reset();
});

document.addEventListener('click', async e => {
  const t = e.target.closest('button, figure.pin'); if (!t) return;
  const d = st.design;
  if (t.dataset.delQ && confirm('Remove this question?')) { d.qa = d.qa.filter(q => q.id !== t.dataset.delQ); save(); drawQA(); }
  if (t.dataset.delA) {
    e.preventDefault();
    const game = st.tab === 'game', h = game ? st.game.gameWide : d;
    h.actions = h.actions.filter(a => a.id !== t.dataset.delA); save(game ? 'game' : 'design'); game ? drawActs(h.actions, 'game') : drawActs();
  }
  if (t.dataset.delRef) { const h = t.dataset.scope === 'game' ? st.game.gameWide : d; h.moodboard.splice(+t.dataset.delRef, 1); save(t.dataset.scope); drawMood(h, '#mood', t.dataset.scope); }
  if (t.dataset.pin) { const r = st.game.gameWide.moodboard.find(x => x.src === t.dataset.pin); d.moodboard.push({ src: r.src, note: r.note || '' }); save(); drawMood(d, '#mood'); }
  if (t.dataset.addRef) openPicker(t.dataset.addRef);
  if (t.dataset.render) {
    const k = t.dataset.render, rid = PIECES.find(p => p[0] === k)[2], box = t.closest('.piece').querySelector('.pimg');
    box.innerHTML = '<div class="ph">Rendering…</div>';
    try { const src = await livePiece(st.slug, rid); box.innerHTML = src ? `<img src="${src}" alt="">` : '<div class="ph">Could not render</div>'; }
    catch (err) { box.innerHTML = `<div class="ph">${esc(err.message)}</div>`; }
  }
  if (t.dataset.copy) {
    const from = $('#cp-from').value, part = t.dataset.copy;
    if (!from || !confirm(`Replace this variant's ${part === 'cover' ? 'box and disc' : 'manual'} settings with a copy from ${from}?`)) return;
    try { await api(`/${st.slug}/copy`, { method: 'POST', body: JSON.stringify({ from, part }) }); forget(st.slug); $('#saved').textContent = `Copied the ${part} from ${from}`; drawPieces(); }
    catch (err) { alert(err.message); }
  }
});

// ---------- reference picker ----------
let pickScope = 'design', artFiles = [], artBase = '';
async function openPicker(scope) {
  pickScope = scope;
  const r = await api(`/${st.slug}/art`); artFiles = r.files; artBase = r.base;
  $('#pk-dir').textContent = `games/${st.game?.game || st.design.game}/art/refs/`;
  drawPicker(); $('#picker').showModal();
}
const holder = () => pickScope === 'game' ? st.game.gameWide : st.design;
function drawPicker() {
  const f = $('#pk-filter').value.toLowerCase(), have = new Set(holder().moodboard.map(r => r.src));
  $('#pk-grid').innerHTML = artFiles.filter(x => !f || x.toLowerCase().includes(f)).slice(0, 300).map(x => `<button class="pk ${have.has(x) ? 'on' : ''}" data-pick="${esc(x)}" title="${esc(x)}"><img src="${artBase}${esc(x)}" loading="lazy" alt=""><span>${esc(x)}</span></button>`).join('') || '<p class="muted">No images in the art folder.</p>';
}
function addRef(src) {
  const h = holder(); if (h.moodboard.some(r => r.src === src)) return;
  h.moodboard.push({ src, note: '' }); save(pickScope); drawMood(h, '#mood', pickScope);
}
$('#pk-filter').addEventListener('input', drawPicker);
$('#pk-grid').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { addRef(b.dataset.pick); b.classList.add('on'); } });
async function upload(files) {
  for (const file of files) {
    const r = await fetch(`/api/design/${st.slug}/ref?name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file }).then(r => r.json());
    if (r.src) { artFiles.push(r.src); addRef(r.src); } else alert(r.error);
  }
  drawPicker();
}
$('#files').addEventListener('change', e => upload([...e.target.files]));
const drop = $('#drop');
drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); upload([...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))); });

// ---------- start ----------
async function route() {
  const [slug, tab] = location.hash.slice(1).split('/');
  const first = flat()[0]?.variants[0]?.slug;
  st.tab = tab === 'game' ? 'game' : 'variant';
  await open(slug && flat().some(g => g.variants.some(v => v.slug === slug || v.discs.some(x => x.slug === slug))) ? slug : first);
}
window.addEventListener('hashchange', route);
const [tree, studio] = await Promise.all([api(''), fetch('/api/studio').then(r => r.json()).catch(() => [])]);
st.tree = tree; st.studio = Object.fromEntries(studio.map(g => [g.slug, g]));
route();
