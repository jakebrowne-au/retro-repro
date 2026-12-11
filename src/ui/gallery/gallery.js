// Viewer: browse every game by game or by piece type, flick through with the arrow keys, and check pieces with guides,
// side-by-side compares, diffs against the approved baseline, editions, disc variants and manual spreads.
// Images come from one of three sources: live (rendered here with the build's own code, from the current settings),
// built (out/<slug>/, from npm run build:game) or approved (out/approved/<slug>/, from npm run snap).
// Game facts (status card, check report, baselines, diffs) come from /api/studio (src/server/studio.js).
// The pieces of a game come from its platform (platforms/<id>/index.js, `pieces`), so another console needs no
// changes here.
import { listPieces, livePiece } from './render.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const side = $('#side'), main = $('#main'), flick = $('#flick'), stage = $('#f-stage'), info = $('#f-info');

// Piece types for browsing by piece. `match` picks a game's pieces of that type.
const TYPES = [
  { key: 'dieline', label: 'Box dielines', match: p => p.kind === 'dieline' },
  { key: 'front', label: 'Fronts', match: p => p.id === 'front' },
  { key: 'back', label: 'Backs with spines', match: p => p.id === 'back' },
  { key: 'disc', label: 'Discs', match: p => p.id === 'disc' },
  { key: 'variants', label: 'Disc variations', match: p => /^disc-\d+$/.test(p.id) },
  { key: 'inside', label: 'Inside inserts', match: p => p.id === 'inside' },
  { key: 'manual-cover', label: 'Manual covers', match: p => p.id === 'manual-01' },
  { key: 'manual', label: 'Manual pages', match: p => p.kind === 'page' },
];

const st = {
  mode: 'game', source: 'live', game: null, type: 'front',
  open: false, idx: 0, track: [],
  overlay: false, compare: false, diff: false, spread: false, zoom: 0, info: false,
};
let games = [], bySlug = {};
const pieces = new Map(); // slug → Promise<piece[]>
const piecesOf = slug => { if (!pieces.has(slug)) pieces.set(slug, listPieces(slug)); return pieces.get(slug); };

// ---------- the games and their editions ----------
const family = slug => { const root = bySlug[slug]?.parent || slug; return [root, ...games.filter(g => g.parent === root).map(g => g.slug)].filter(s => bySlug[s]); };
const ordered = () => { const out = []; for (const g of games) if (!g.parent || !bySlug[g.parent]) out.push(...family(g.slug)); return [...new Set(out)]; };

// ---------- image sources ----------
async function srcFor(slug, piece, source = st.source) {
  const g = bySlug[slug];
  if (source === 'built') return g.built[piece.id] ? `/out/${slug}/${piece.id}.png?v=${g.built[piece.id]}` : null;
  if (source === 'approved') return g.approvedFiles[piece.id] ? `/out/approved/${slug}/${piece.id}.png?v=${g.approvedFiles[piece.id]}` : null;
  return livePiece(slug, piece.id);
}
const missing = (slug, source = st.source) => source === 'built' ? `Not built yet: npm run build:game -- ${slug}` : source === 'approved' ? `Not approved yet: npm run snap -- ${slug}` : 'Could not render';
const changed = g => g.diff?.pieces ? Object.values(g.diff.pieces).filter(p => p.status !== 'same').length : 0;

// ---------- URL ----------
function saveHash() {
  const p = new URLSearchParams({ mode: st.mode, ...(st.mode === 'game' ? { game: st.game } : { type: st.type }), source: st.source });
  if (st.open && st.track[st.idx]) { p.set('open', `${st.track[st.idx].slug}/${st.track[st.idx].piece.id}`); for (const k of ['overlay', 'compare', 'diff', 'spread']) if (st[k]) p.set(k, 1); }
  history.replaceState(null, '', '#' + p);
}
function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.get('mode') === 'piece') st.mode = 'piece';
  if (p.get('game') && bySlug[p.get('game')]) st.game = p.get('game');
  if (TYPES.some(t => t.key === p.get('type'))) st.type = p.get('type');
  if (['live', 'built', 'approved'].includes(p.get('source'))) st.source = p.get('source');
  for (const k of ['overlay', 'compare', 'diff', 'spread']) st[k] = p.get(k) === '1';
  return p.get('open');
}

// ---------- sidebar and grid ----------
function drawSide() {
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === st.mode));
  if (st.mode === 'game') {
    side.innerHTML = '<h2>Games</h2>' + ordered().map(s => { const g = bySlug[s], c = changed(g);
      return `<a href="#" data-game="${s}" class="${s === st.game ? 'on' : ''} ${g.parent ? 'ed' : ''}"><span>${esc(g.parent ? g.title.replace(/^.*?(\(|–|:)\s*/, '') || s : g.title)}${g.parent ? ` <span class="muted">${esc(s.replace(g.parent + '-', ''))}</span>` : ''}</span>
        <span>${c ? `<span class="pill changed" title="${c} pieces changed since approved">${c}Δ</span> ` : ''}${g.status ? `<span class="pill ${esc(g.status)}">${esc(g.status)}</span>` : ''}</span></a>`; }).join('');
  } else {
    side.innerHTML = '<h2>Piece type</h2>' + TYPES.map(t => `<a href="#" data-type="${t.key}" class="${t.key === st.type ? 'on' : ''}"><span>${t.label}</span></a>`).join('');
  }
}

function fig(slug, piece, i, caption) {
  return `<figure data-i="${i}" class="${piece.kind === 'disc' ? 'disc' : ''}"><div class="img"><div class="ph">…</div></div><figcaption>${caption}</figcaption></figure>`;
}

let drawToken = 0;
async function drawMain() {
  const token = ++drawToken;
  st.track = await buildTrack();
  if (token !== drawToken) return;
  let html = '';
  if (st.mode === 'game') {
    const g = bySlug[st.game], fam = family(st.game);
    html += `<div class="gamehead"><h2>${esc(g.title)}</h2>
      <p class="muted">games/${esc(g.slug)} · ${esc(g.platform)}${g.status ? ` · <span class="pill ${esc(g.status)}">${esc(g.status)}</span>` : ''}${g.prs ? ` · ${esc(g.prs)}` : ''}</p>
      ${g.next ? `<p><strong>Next:</strong> ${esc(g.next)}</p>` : ''}
      ${g.approved ? `<p class="muted">Approved ${esc(g.approved.approved.slice(0, 10))}${changed(g) ? ` · <strong>${changed(g)} pieces changed</strong> at the last diff` : g.diff ? ' · unchanged at the last diff' : ''}</p>` : ''}
      <div class="actions"><button data-open="0">Flick through ▸</button><button data-info>Status card and report</button>
      ${fam.length > 1 ? fam.map(s => `<button class="${s === st.game ? 'on' : ''}" data-game="${s}">${esc(s === fam[0] ? 'Main' : s.replace(fam[0] + '-', ''))}</button>`).join('') : ''}</div></div>`;
    let group = null;
    st.track.forEach((t, i) => {
      if (t.piece.group !== group) { html += `${group ? '</div>' : ''}<h3>${esc(t.piece.group)}</h3><div class="row ${t.piece.kind === 'page' ? 'pages' : ''}">`; group = t.piece.group; }
      html += fig(t.slug, t.piece, i, esc(t.piece.label));
    });
    if (group) html += '</div>';
    if (!st.track.length) html += '<p class="muted">Nothing to show yet.</p>';
  } else {
    const t = TYPES.find(x => x.key === st.type);
    html += `<div class="gamehead"><h2>${esc(t.label)}</h2><p class="muted">Every game, side by side. Click one, then ← → to flick.</p><div class="actions"><button data-open="0">Flick through ▸</button></div></div><div class="row ${st.type === 'manual' ? 'pages' : ''}">`;
    st.track.forEach((x, i) => { html += fig(x.slug, x.piece, i, `${esc(bySlug[x.slug].title)}${x.piece.group !== 'Cover' ? ` · ${esc(x.piece.label)}` : ''}${changed(bySlug[x.slug]) && bySlug[x.slug].diff.pieces[x.piece.id + '.png']?.status !== 'same' && bySlug[x.slug].diff.pieces[x.piece.id + '.png'] ? ' <span class="pill changed">changed</span>' : ''}`); });
    html += '</div>';
    if (!st.track.length) html += '<p class="muted">No game has this piece.</p>';
  }
  main.innerHTML = html;
  saveHash();
  // Fill the thumbnails one by one (live renders queue up anyway), starting with what is on screen.
  const figs = [...main.querySelectorAll('figure')];
  for (const f of figs) {
    if (token !== drawToken) return;
    const t = st.track[+f.dataset.i];
    let src = null; try { src = await srcFor(t.slug, t.piece); } catch (e) { console.error(e); }
    if (token !== drawToken) return;
    f.querySelector('.img').innerHTML = src ? `<img src="${src}" alt="${esc(t.piece.label)}">` : `<div class="ph">${esc(missing(t.slug))}</div>`;
  }
}

async function buildTrack() {
  if (st.mode === 'game') return (await piecesOf(st.game)).map(piece => ({ slug: st.game, piece }));
  const t = TYPES.find(x => x.key === st.type), out = [];
  for (const s of ordered()) for (const piece of (await piecesOf(s)).filter(t.match)) out.push({ slug: s, piece });
  return out;
}

// ---------- flick view ----------
function guides(piece) {
  const [w, h] = piece.size, b = piece.bleed || 0, W = w + 2 * b, H = h + 2 * b, sf = piece.spec?.safe || {}, safe = sf.trim ?? 3.5;
  const line = (attrs, col, dash = '1.2 0.8') => `<${attrs} fill="none" stroke="${col}" stroke-width="0.35" stroke-dasharray="${dash}" vector-effect="non-scaling-stroke" style="stroke-width:1.5px"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">`;
  if (piece.kind === 'disc') {
    const c = W / 2, d = piece.spec?.disc || { d: 118, hub: 23 };
    s += line(`circle cx="${c}" cy="${c}" r="${d.d / 2}"`, '#00e5ff', 'none');
    s += line(`circle cx="${c}" cy="${c}" r="${d.d / 2 - (sf.discEdge ?? 2.5)}"`, '#ff3db8');
    s += line(`circle cx="${c}" cy="${c}" r="${d.hub / 2}"`, '#00e5ff', 'none');
    s += line(`circle cx="${c}" cy="${c}" r="${d.hub / 2 + 1}"`, '#ff3db8');
  } else {
    if (b) s += line(`rect x="${b}" y="${b}" width="${w}" height="${h}"`, '#00e5ff', 'none');
    if (piece.kind === 'dieline') {
      // Flat box: a safe area inside every panel (folds are printed on the piece itself).
      for (const p of piece.panels || []) s += line(`rect x="${b + p.x + safe}" y="${b + p.y + safe}" width="${p.w - 2 * safe}" height="${p.h - 2 * safe}"`, '#ff3db8');
    } else if (piece.kind === 'inlay') {
      const sp = piece.sp || 13;
      s += line(`line x1="${b + sp}" y1="0" x2="${b + sp}" y2="${H}"`, '#ffd400', '2 1') + line(`line x1="${b + w - sp}" y1="0" x2="${b + w - sp}" y2="${H}"`, '#ffd400', '2 1');
      s += line(`rect x="${b + sp + safe}" y="${b + safe}" width="${w - 2 * sp - 2 * safe}" height="${h - 2 * safe}"`, '#ff3db8');
      for (const x0 of [b, b + w - sp]) s += line(`rect x="${x0 + (sf.spineFold ?? 1)}" y="${b + safe}" width="${sp - 2 * (sf.spineFold ?? 1)}" height="${h - 2 * safe}"`, '#ff3db8');
    } else s += line(`rect x="${b + safe}" y="${b + safe}" width="${w - 2 * safe}" height="${h - 2 * safe}"`, '#ff3db8');
  }
  return s + '</svg>';
}

function sizeImg(img, piece, panes) {
  const [w, h] = piece.size, b = piece.bleed || 0;
  if (st.zoom === 1) { img.onload = () => { img.style.width = img.naturalWidth / devicePixelRatio + 'px'; }; if (img.complete) img.onload(); img.style.maxWidth = 'none'; }
  else if (st.zoom === 2) { img.style.width = ((w + 2 * b) * 96 / 25.4) + 'px'; img.style.maxWidth = 'none'; }
  else { img.style.maxHeight = 'calc(100vh - 150px)'; img.style.maxWidth = `calc(${(st.info ? 60 : 96) / panes}vw - 30px)`; }
}

async function pane(slug, piece, caption, src, panes) {
  const div = document.createElement('div');
  div.className = 'pane' + (piece.kind === 'disc' ? ' disc' : '');
  div.innerHTML = `<div class="frame">${src ? `<img alt="${esc(caption)}" src="${src}">` : `<div class="ph">${esc(caption)}</div>`}${src && st.overlay ? guides(piece) : ''}</div><div class="cap">${esc(caption)}</div>`;
  const img = div.querySelector('img'); if (img) sizeImg(img, piece, panes);
  return div;
}

let flickToken = 0;
async function drawFlick() {
  const token = ++flickToken, cur = st.track[st.idx];
  if (!cur) return closeFlick();
  const g = bySlug[cur.slug], piece = cur.piece;
  $('#f-title').textContent = g.title;
  $('#f-piece').textContent = '· ' + piece.label;
  $('#f-count').textContent = `${st.idx + 1} / ${st.track.length}${st.source !== 'live' ? ` · ${st.source}` : ''}`;
  $('#f-lane').textContent = st.mode === 'game' ? 'games' : 'piece types';
  const fam = family(cur.slug);
  $('#f-chips').innerHTML = fam.length > 1 ? fam.map(s => `<button data-ed="${s}" class="${s === cur.slug ? 'on' : ''}">${esc(s === fam[0] ? 'Main' : s.replace(fam[0] + '-', ''))}</button>`).join('') : '';
  for (const b of flick.querySelectorAll('.tools button')) {
    const a = b.dataset.act;
    if (a === 'zoom') b.textContent = ['Fit', '1:1 px', 'Actual size'][st.zoom];
    else if (st[a] !== undefined) b.classList.toggle('on', !!st[a]);
  }
  flick.querySelector('[data-act=spread]').disabled = piece.kind !== 'page';

  // What to show: the piece, its spread partner, and a compare or diff pane.
  const list = [];
  if (st.spread && piece.kind === 'page') {
    const pages = st.track.filter(t => t.slug === cur.slug && t.piece.kind === 'page'), i = piece.page, n = pages.length;
    const pair = i === 0 || (i === n - 1 && n % 2 === 0) ? [i] : i % 2 ? [i, i + 1] : [i - 1, i];
    for (const j of pair) if (pages[j]) list.push({ slug: cur.slug, piece: pages[j].piece, caption: pages[j].piece.label, src: srcFor(cur.slug, pages[j].piece) });
  } else list.push({ slug: cur.slug, piece, caption: `${piece.label} · ${st.source}`, src: srcFor(cur.slug, piece) });

  if (st.diff) {
    const f = g.diffFiles[piece.id], d = g.diff?.pieces?.[piece.id + '.png'];
    list.push({ slug: cur.slug, piece, caption: f ? `Diff since ${g.diff.approved.slice(0, 10)} · ${d?.pixels?.toLocaleString('en-AU') ?? '?'} px changed` : d?.status === 'same' ? 'Unchanged since approved (no diff)' : `No diff yet: npm run diff -- ${cur.slug}`, src: Promise.resolve(f ? `/out/diff/${cur.slug}/${piece.id}.png?v=${f}` : null) });
  } else if (st.compare) {
    if (st.source !== 'approved' && g.approvedFiles[piece.id]) list.push({ slug: cur.slug, piece, caption: `Approved ${g.approved.approved.slice(0, 10)}`, src: srcFor(cur.slug, piece, 'approved') });
    else {
      const other = fam.find(s => s !== cur.slug);
      const op = other && (await piecesOf(other)).find(p => p.id === piece.id);
      list.push(op ? { slug: other, piece: op, caption: `${bySlug[other].title} · ${other}`, src: srcFor(other, op) } : { slug: cur.slug, piece, caption: 'Nothing to compare with: no approved version and no other edition', src: Promise.resolve(null) });
    }
  }
  const count = $('#f-count'), base = count.textContent;
  count.textContent = base + ' · rendering…';
  const panes = [];
  for (const x of list) { let src = null; try { src = await x.src; } catch (e) { console.error(e); } panes.push(await pane(x.slug, x.piece, src ? x.caption : x.caption.includes(':') ? x.caption : missing(x.slug), src, list.length)); }
  if (token !== flickToken) return;
  count.textContent = base;
  stage.replaceChildren(...panes);
  stage.classList.toggle('scroll', st.zoom > 0);
  info.hidden = !st.info;
  if (st.info) info.innerHTML = `${md(g.card || `# ${g.title}\n\nNo status card yet (games/${g.slug}/STATUS.md).`)}<hr>${md(g.report || `## Check report\n\nNone yet: npm run check -- ${g.slug}`)}`;
  saveHash();
  // Warm the neighbours so the next flick is instant.
  for (const j of [st.idx + 1, st.idx - 1]) if (st.track[j]) srcFor(st.track[j].slug, st.track[j].piece).catch(() => {});
}

function openFlick(i) { st.open = true; st.idx = Math.max(0, Math.min(i, st.track.length - 1)); flick.hidden = false; document.body.style.overflow = 'hidden'; drawFlick(); }
function closeFlick() { st.open = false; flick.hidden = true; document.body.style.overflow = ''; saveHash(); }

async function moveLane(dir) {
  const cur = st.track[st.idx];
  if (st.mode === 'game') {
    const list = ordered(), i = list.indexOf(st.game), next = list[i + dir];
    if (!next) return;
    st.game = next; st.track = await buildTrack();
    const j = st.track.findIndex(t => t.piece.id === cur?.piece.id);
    st.idx = j >= 0 ? j : 0;
  } else {
    const i = TYPES.findIndex(t => t.key === st.type);
    for (let k = i + dir; k >= 0 && k < TYPES.length; k += dir) {
      st.type = TYPES[k].key; st.track = await buildTrack();
      if (st.track.length) break;
    }
    const j = st.track.findIndex(t => t.slug === cur?.slug);
    st.idx = j >= 0 ? j : 0;
  }
  drawSide(); drawMain(); drawFlick();
}

async function switchEdition(slug) {
  const cur = st.track[st.idx];
  if (!slug) { const fam = family(cur.slug); if (fam.length < 2) return; slug = fam[(fam.indexOf(cur.slug) + 1) % fam.length]; }
  if (st.mode === 'game') { st.game = slug; st.track = await buildTrack(); drawSide(); drawMain(); const j = st.track.findIndex(t => t.piece.id === cur.piece.id); st.idx = j >= 0 ? j : 0; }
  else { const j = st.track.findIndex(t => t.slug === slug && t.piece.id === cur.piece.id); if (j < 0) return; st.idx = j; }
  drawFlick();
}

function act(a) {
  if (a === 'close') return closeFlick();
  if (a === 'zoom') st.zoom = (st.zoom + 1) % 3;
  else if (a === 'compare') { st.compare = !st.compare; if (st.compare) st.diff = false; }
  else if (a === 'diff') { st.diff = !st.diff; if (st.diff) st.compare = false; }
  else st[a] = !st[a];
  drawFlick();
}

// A small Markdown reader for the status card and the check report: headings, lists, bold, code, links.
function md(text) {
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  let out = '', list = false;
  for (const line of String(text).replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    const h = line.match(/^(#{1,3})\s+(.*)/), li = line.match(/^\s*[-*]\s+(.*)/);
    if (!li && list) { out += '</ul>'; list = false; }
    if (h) out += `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
    else if (li) { if (!list) { out += '<ul>'; list = true; } out += `<li>${inline(li[1])}</li>`; }
    else if (line.trim() && !line.startsWith('```')) out += `<p>${inline(line)}</p>`;
  }
  return out + (list ? '</ul>' : '');
}

// ---------- events ----------
document.querySelector('.tabs').addEventListener('click', e => { const m = e.target.dataset.mode; if (!m || m === st.mode) return; st.mode = m; drawSide(); drawMain(); });
$('#source').addEventListener('change', e => { st.source = e.target.value; drawMain(); if (st.open) drawFlick(); });
$('#size').addEventListener('input', e => { document.documentElement.style.setProperty('--h', e.target.value + 'px'); document.documentElement.style.setProperty('--hs', e.target.value + 'px'); });
document.documentElement.style.setProperty('--hs', '300px');
$('#help-btn').addEventListener('click', () => $('#help').showModal());
side.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return; e.preventDefault();
  if (a.dataset.game) st.game = a.dataset.game; if (a.dataset.type) st.type = a.dataset.type;
  drawSide(); drawMain();
});
main.addEventListener('click', e => {
  const f = e.target.closest('figure'); if (f) return openFlick(+f.dataset.i);
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.open !== undefined) openFlick(0);
  else if (b.dataset.info !== undefined) { st.info = true; openFlick(0); }
  else if (b.dataset.game) { st.game = b.dataset.game; drawSide(); drawMain(); }
});
flick.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.act) act(b.dataset.act); if (b.dataset.ed) switchEdition(b.dataset.ed); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input,select,textarea')) return;
  if (e.key === '?') return $('#help').showModal();
  if (!st.open) { if (e.key === 'Enter' && st.track.length) openFlick(0); return; }
  const k = e.key.toLowerCase();
  const keys = { arrowright: () => { if (st.idx < st.track.length - 1) { st.idx++; drawFlick(); } }, arrowleft: () => { if (st.idx > 0) { st.idx--; drawFlick(); } },
    arrowdown: () => moveLane(1), arrowup: () => moveLane(-1), escape: closeFlick, e: () => switchEdition(),
    o: () => act('overlay'), c: () => act('compare'), d: () => act('diff'), s: () => act('spread'), z: () => act('zoom'), i: () => act('info') };
  if (keys[k]) { e.preventDefault(); keys[k](); }
});

// ---------- start ----------
games = await (await fetch('/api/studio')).json();
bySlug = Object.fromEntries(games.map(g => [g.slug, g]));
st.game = ordered()[0];
const openAt = readHash();
$('#source').value = st.source;
drawSide();
await drawMain();
if (openAt) {
  const [s, id] = openAt.split('/'), i = st.track.findIndex(t => t.slug === s && t.piece.id === id);
  if (i >= 0) openFlick(i);
}
