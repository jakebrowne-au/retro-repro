// One settings file per game (schema 3), shared by both editors and the batch build:
//
//   {
//     "schema": 3,
//     "platform": "ps1-pal",          // folder under platforms/
//     "specOverrides": {},             // deep-merged over the platform spec
//     "game": { "title": "...", "serial": "SLPS 00498" },
//     "cover": { ...cover builder settings (keys of EX in cover-defaults.js) },
//     "manual": { ...manual maker settings (title, accent, pages, ...) },
//     "images": { ...paths relative to the game folder, see IMAGE_KEYS }
//   }
//
// migrate() turns any older export into that shape:
//   - cover export, kind "ps1-cover", ver missing or 1: hub radius doubled to a diameter (existing rule)
//   - cover export, kind "ps1-cover", ver 2
//   - manual export: no kind, has a pages array

export const SCHEMA = 3;

// Hub was stored as a radius before ps1cb5; old saves (and old settings files) with hub <= 15 are doubled to a diameter once.
export const migHub=o=>{const h=parseFloat(o.hub);if(h>0&&h<=15)o.hub=h*2;return o};

/** Image slots a game file can fill. Cover slots map to the cover builder's IMG keys; manual slots to its PIMG keys. */
export const IMAGE_KEYS = {
  cover: ['art', 'logo', 'mark', 'fpub', 'panel', 'pub', 'bg', 'tlogo', 'ch', 'cd', 'discArt', 'discPub', 'discFpub', 'discCd', 'vs', 'seal', 'side', 'end'],
  coverLists: ['shots', 'badges', 'flags', 'fpubL'],
  manual: ['cover', 'logo', 'mark'],
};

const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);

/** Guess the platform of an old cover export from its case size. */
export function platformFromCase(c) {
  return parseFloat(c.bw) === 151 && parseFloat(c.sp) === 6.5 ? 'ps1-jewel' : 'ps1-pal';
}

/** Returns a schema 3 document. Throws with a readable message for files it can't use. */
export function migrate(o) {
  if (!isObj(o)) throw new Error('not an object');
  if (o.schema !== undefined) {
    if (o.schema === SCHEMA) return o;
    if (o.schema > SCHEMA) throw new Error('made by a newer version of the studio');
    throw new Error(`unknown schema ${o.schema}`);
  }
  if (Array.isArray(o.pages)) {
    if (o.kind !== undefined) throw new Error('not a manual settings file');
    return { schema: SCHEMA, platform: 'ps1-pal', game: { title: o.title, serial: o.serial }, manual: { ...o } };
  }
  if (o.kind !== undefined && o.kind !== 'ps1-cover') throw new Error('not a PS1 cover settings file');
  const { kind, ver, ...cover } = o;
  if (!(ver >= 2)) migHub(cover);
  return { schema: SCHEMA, platform: platformFromCase(cover), game: { title: cover.title, serial: cover.serial }, cover };
}

/** Builds the cover settings for a game: defaults, then the shared game fields, then the game's cover settings. */
export function coverSettings(doc, EX) {
  const g = doc.game || {};
  const base = { ...EX, layers: [] };
  if (g.title !== undefined) base.title = g.title;
  if (g.serial !== undefined) base.serial = g.serial;
  return { ...base, ...(doc.cover || {}) };
}

/** Builds the manual settings for a game, falling back to the shared game fields. */
export function manualSettings(doc) {
  const g = doc.game || {}, m = doc.manual || {};
  return { ...m, title: m.title ?? g.title ?? '', serial: m.serial ?? g.serial ?? '' };
}
