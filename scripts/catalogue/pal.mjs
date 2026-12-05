// PAL eligibility: did this PlayStation release ever come out on PS1 in a PAL region?
//
// Jake's rule (catalogue/README.md, "PAL check"): a game qualifies only if that specific PS1 game never had an official
// PAL PS1 release. Japanese and American releases can qualify; PAL releases on other systems don't count against it.
//
// Three local sources, so the check costs nothing to run again:
//   Redump's PS1 disc list   every dumped disc with its region and serial (PAL: Europe, UK, Germany, France, …,
//                            Australia). It also names Japanese and American discs by serial in English, which links a
//                            Japanese release to its western name. Compilation discs name their games in brackets.
//   psxdatacenter's PAL list every PAL release with its official title.
//   LaunchBox                the game's western name and alternate names, and box art by region.
//
// Each release gets one verdict, with the evidence and the date it was checked:
//   ineligible  a PAL disc or PAL list entry has the same title as the release (by serial-linked or exact names)
//   verify      something suggests a PAL release but doesn't prove it: a matching part of a title, a weak LaunchBox
//               match, PAL box art on LaunchBox, or a PAL compilation with a game of that name. Never dropped.
//   eligible    no PAL trace in any source
// Jake's own rulings (catalogue/<system>.json, `pal`) override the computed verdict and are shown as such.
import fs from 'node:fs';

export const PAL_REGIONS = ['Europe', 'Australia', 'UK', 'Germany', 'France', 'Spain', 'Italy', 'Netherlands', 'Sweden', 'Scandinavia', 'Austria', 'Switzerland', 'Belgium', 'Portugal', 'Greece', 'Finland', 'Norway', 'Denmark', 'Poland', 'Russia'];
const LB_PAL = new Set(['Europe', 'United Kingdom', 'Germany', 'France', 'Spain', 'Italy', 'Australia', 'The Netherlands', 'Sweden', 'Oceania', 'Finland', 'Norway', 'Greece']);

/** A compact key for comparing titles across sources: lower case, no punctuation, no "the", no spaces.
 *  "Legend of Dragoon, The" and "The Legend of Dragoon" give the same key. */
export const key = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/&amp;/g, '&').replace(/&/g, ' and ').replace(/['’`.]/g, '').replace(/[^a-z0-9]+/g, ' ')
  .replace(/\bthe\b/g, ' ').replace(/\s+/g, '');
/** The parts of a title between " - " or ": ", for a weaker match ("Kaitei Daisensou - In the Hunt"). */
export const parts = s => String(s || '').split(/\s+-\s+|:\s+/).map(key).filter(k => k.length >= 8);
const serialOf = s => s.trim().toUpperCase().replace(/^([A-Z]{4})[\s_-]?(\d{3})\.?(\d{2}).*$/, '$1-$2$3');

/** Reads Redump's datfile: [{ name, title, regions, serials, extras }] where title is the name without brackets and
 *  extras are the other bracketed labels (disc numbers, compilation game names, revisions). */
export function readRedump(file) {
  const xml = fs.readFileSync(file, 'utf8'), out = [];
  for (const m of xml.matchAll(/<game name="([^"]*)">([\s\S]*?)<\/game>/g)) {
    const name = m[1].replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&quot;/g, '"');
    const groups = [...name.matchAll(/\(([^)]*)\)/g)].map(g => g[1]);
    const regionGroup = groups.find(g => g.split(/,\s*/).some(r => [...PAL_REGIONS, 'Japan', 'USA', 'Canada', 'Asia', 'Korea', 'Brazil', 'World'].includes(r))) || '';
    const serial = (m[2].match(/<serial>([^<]*)<\/serial>/) || [])[1] || '';
    out.push({ name, title: name.replace(/\s*\([^)]*\)/g, '').trim(), regions: regionGroup.split(/,\s*/).filter(Boolean),
      serials: serial.split(/,\s*/).filter(Boolean).map(serialOf), extras: groups.filter(g => g !== regionGroup) });
  }
  return out;
}

/** Builds the lookup tables once: PAL titles (whole and by part), compilation contents, and Redump's name for every
 *  serial. `palList` is psxdatacenter's parsed PAL list. */
export function palIndex(redump, palList) {
  const full = new Map(), byPart = new Map(), comp = new Map(), bySerial = new Map();
  // One entry per source and title, gathering its regions and serials, so the evidence reads "Wild Arms (Europe,
  // France, Germany) SCES-00321 …" once rather than once a disc.
  const entries = new Map();
  const entry = (source, title, regions, serials) => {
    const id = `${source}|${title}`;
    if (!entries.has(id)) entries.set(id, { source, title, regions: new Set(), serials: new Set(), get label() { return `${this.title}${this.regions.size ? ` (${[...this.regions].join(', ')})` : ''}${this.serials.size ? ` ${[...this.serials].slice(0, 3).join(', ')}${this.serials.size > 3 ? '…' : ''}` : ''}`; } });
    const e = entries.get(id); regions.forEach(r => e.regions.add(r)); serials.forEach(x => e.serials.add(x)); return e;
  };
  const add = (m, k, v) => { if (!k) return; if (!m.has(k)) m.set(k, []); if (!m.get(k).includes(v)) m.get(k).push(v); };
  for (const d of redump) {
    for (const s of d.serials) if (!bySerial.has(s)) bySerial.set(s, d.title);
    const regions = d.regions.filter(r => PAL_REGIONS.includes(r));
    if (!regions.length) continue;
    const v = entry('Redump', d.title, regions, d.serials);
    add(full, key(d.title), v);
    for (const p of parts(d.title)) add(byPart, p, v);
    // "Capcom Generations (Europe) (Disc 1) (Wings of Destiny)": the bracket after the disc number is a game on it.
    for (const e of d.extras) if (!/^(Disc \d+|Rev \d+|En|Fr|De|Es|It|Nl|Sv|[A-Z][a-z](,[A-Z][a-z])+|Demo|Beta|Proto|Unl|v\d.*|Alt.*|.*Version.*|Platinum|Greatest Hits|EDC|Made in .*)$/.test(e) && e.length > 3)
      add(comp, key(e), entry('Redump compilation', `${d.title}: ${e}`, regions, d.serials));
  }
  for (const x of palList) {
    const bare = x.title.replace(/\s*\[[^\]]*\]/g, '').trim();
    const v = entry('psxdatacenter PAL list', bare, [], x.serials);
    add(full, key(bare), v);
    for (const b of [...x.title.matchAll(/\[([^\]]*)\]/g)].map(m => m[1]).filter(b => !/DISCS?|BEST|PLATINUM/i.test(b))) add(full, key(b), v);
    for (const p of parts(bare)) add(byPart, p, v);
  }
  return { full, byPart, comp, bySerial };
}

/** The verdict for one release. `names` are [{ text, from, strong }]: strong names are the release's own titles or
 *  ones tied to it by serial; weak ones come from a loose LaunchBox match. `lbPalArt` lists LaunchBox PAL box fronts. */
export function verdict(idx, names, lbPalArt = [], checked = new Date().toISOString().slice(0, 10)) {
  const proof = [], hints = [], seen = new Set(), proved = new Set();
  const note = (list, text, hit) => {
    if (seen.has(text) || (list === hints && hit && proved.has(hit))) return; // a hint about an entry already proved is noise
    seen.add(text); list.push(text); if (list === proof) proved.add(hit);
  };
  // Proof first, so hints about the same PAL entry can be left out.
  for (const n of names.filter(n => n.strong)) for (const hit of idx.full.get(key(n.text)) || []) note(proof, `${n.from} “${n.text}” matches ${hit.source}: ${hit.label}`, hit);
  for (const n of names) {
    const k = key(n.text);
    if (!n.strong) for (const hit of idx.full.get(k) || []) note(hints, `${n.from} “${n.text}” matches ${hit.source}: ${hit.label}`, hit);
    for (const hit of idx.comp.get(k) || []) note(hints, `${n.from} “${n.text}” is the name of a game on a PAL compilation: ${hit.label}`, hit);
    for (const p of parts(n.text)) {
      if (p === k) continue;
      for (const hit of idx.full.get(p) || []) note(hints, `part of ${n.from} “${n.text}” matches ${hit.source}: ${hit.label}`, hit);
    }
    for (const hit of idx.byPart.get(k) || []) note(hints, `${n.from} “${n.text}” matches part of ${hit.source}: ${hit.label}`, hit);
  }
  if (lbPalArt.length && !proof.length) note(hints, `LaunchBox has ${lbPalArt.join(', ')} box art`);
  const v = proof.length ? 'ineligible' : hints.length ? 'verify' : 'eligible';
  return { verdict: v, evidence: proof.length ? proof : hints, ...(proof.length && hints.length ? { hints } : {}), checked };
}

export const lbPalRegions = images => [...new Set((images || []).filter(i => /^Box - Front/.test(i.type) && LB_PAL.has(i.region)).map(i => i.region))];
