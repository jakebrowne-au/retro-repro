# Design desk

`npm run dev`, then open `src/ui/desk/index.html` (linked from the studio home). Games are listed on the left with
their variants nested under them; a set (Persona, Shin Megami Tensei, DonPachi) groups its games. A **variant is a
whole edition**: box, disc, manual and extras. Each one is a `games/<slug>/` folder with its own `settings.json`.

Each variant page has:
- **Design brief**: the idea, palette and texture, type and logo, front, back and spine, disc, manual, poster, extras,
  references and rulings.
- **Questions and answers**: Claude asks, Jake answers in place (and the other way round). Open questions show as a
  count in the sidebar.
- **Action items**, each owned by Jake or Claude, optionally tied to a piece.
- **Mood board**: references pinned from the game's reference library, each with a note on what to take from it.
- **Change list** (official English editions): every change from the Japanese original, one row per step of the edit
  recipe, with the recipe's proof sheets. Set a row to approved, *change it* (with a note) or rejected; the build skips
  rejected rows (`docs/recipe.md`).
- **Pieces**: status and notes per piece, built images from `out/` when there are some, and a Render button per piece
  (nothing is drawn until asked). Box and disc, or the manual, can be copied across from another variant.

The **Whole game** tab holds what serves every edition: notes, the research dossier, whole-game action items (scans,
captures) and the reference library (Japanese and NTSC scans, artbooks, adverts). Uploads go to
`games/<game>/art/refs/`, which stays out of git like all art.

## design.json

Everything is saved as you type to `games/<slug>/design.json` (by `src/server/design.js`):

```json
{
  "game": "night-raid",              // the game this variant belongs to (its main folder)
  "set": "",                          // optional: groups games in the sidebar
  "variant": "Original, in English",
  "status": "review",                 // concept, picked, in progress, review, approved, printed, parked
  "order": 10,                        // sidebar order within the game (default 50)
  "discOf": "",                       // a disc folder listed under another variant
  "brief": { "idea": "", "palette": "", "type": "", "front": "", "back": "", "disc": "", "manual": "", "poster": "", "extras": "", "references": "" },
  "qa": [{ "id": "", "from": "claude", "q": "", "a": "", "at": "", "answeredAt": "" }],
  "actions": [{ "id": "", "text": "", "owner": "jake", "piece": "", "done": false, "at": "", "doneAt": "" }],
  "moodboard": [{ "src": "refs/jp-front.jpg", "note": "" }],   // relative to games/<game>/art/
  "pieces": { "front": { "status": "", "note": "" } },
  "changes": [{ "id": "F2", "piece": "front", "original": "", "change": "", "why": "", "status": "proposed", "note": "" }],  // edit recipe rows (docs/recipe.md)
  "gameWide": { "notes": "", "research": "research/night-raid.md", "actions": [], "moodboard": [] }  // main folder only
}
```

For Claude: before working on a variant, read its `design.json` and answer Jake's open questions (`from: "jake"`, no
`a`) in the file; ask new questions there rather than in chat when they are about the design. Tick your own action
items when done. `node scripts/desk/seed.mjs` made the first files from the research dossiers and
`docs/action-items.md`; it skips folders that already have one.
