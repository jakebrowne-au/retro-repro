// Terra Diver: Oubu Sortie (Soukyugurentai: Oubushutsugeki), “Original, in English”: the pieces the edit recipe does not
// cover. Front, back and the manual's pilot and craft crops come from the recipe (npm run recipe -- soukyugurentai-original).
// Writes games/soukyugurentai/art/original/disc-art.png and logo-kanji.png, and the manual into the edition's settings.json.
// Run from the repo root: npm run prep:soukyugurentai
import { build as disc } from './disc.mjs';
import { build as manual } from './manual-dispatch.mjs';
console.log('·', (await disc()).join(', '));
manual();
console.log('done');
