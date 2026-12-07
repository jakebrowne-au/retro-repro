# Design decisions

Rulings Jake has made on finished pieces. Read this before designing or restyling any cover, back or disc, and add
to it whenever he rules on something new (date and game in brackets). Where a game's own research brief disagrees,
this file wins unless Jake says otherwise for that game.

## Process
- **Every game gets an official-style English edition by default**: the Japanese release as if its publisher had
  released it in PAL, with only the words changed. It is built from a change list and an edit recipe
  (`docs/recipe.md`); creative editions are extras on top (6 December 2026).
- **One edition per game: the English “Original” localisation.** No second main/conceptual variant unless he asks. One
  brief covers front, back, disc and manual together, so they share one concept; the manual is built in the same PR
  (Darius Gaiden, 7 December 2026).
- **Research first, then 2–3 concepts, then render the one he picks.** No rendering before the pick
  (Little Ralph, 5 December 2026). Concepts live in `research/<slug>.md`.
- **Keep the version he already has as a variant** when doing a second pass. Don't overwrite it (Harmful Park,
  5 December 2026).
- **Every box should be super creative.** Avoid the formula of a Japanese front dropped into the PAL window. Each box
  needs one idea drawn from the game itself (Little Ralph: Ralph is really 18 and looks 8) (research pass,
  5 December 2026).
- **Extras must be true and sourced** (staff high scores, stage names, versus mode). Put each in `sources.md` or mark it
  ASSUMED (Little Ralph, 5 December 2026).
- **Covers and discs first.** Manuals are on hold until he is happy with the covers (5 December 2026).
- **Manuals: creative, not formulaic.** The fixed page types (cover, warning, contents, text, controls, entries,
  credits, notes, back) are a guide, not a rule. Each manual gets its own idea from the game, like the boxes. The hold is
  lifted for Little Ralph, the pilot, with the same steps: research, 2–3 manual concepts, then build his pick
  (5 December 2026).
- **Every manual cover carries the standard black PlayStation PAL panel along the bottom**, for consistency
  (6 December 2026, passed on in the project chat).
- **Extras: a poster is good but optional.** No registration cards, stickers or reversible inlays for now
  (5 December 2026).
- **Logos may be traced to SVG from his own scans and files**, locally, never committed (5 December 2026).
- **Save usage.** Prefer small local scripts for repeat jobs (re-rendering, batch tweaks, contact sheets) over doing
  them step by step (5 December 2026). See `npm run sheet`.

## Front
- **Sharp logos only.** Re-key a logo from the largest scan, and never leave a printed title softened by a fill
  (Little Ralph: “The Adventure” was blurred by the logo-removal fill, 5 December 2026).
- **Use the largest art available**, colour-matched to the owner's own scan (Little Ralph, 2818 px front).
- **Sony Computer Entertainment mark: white lettering** on dark art (`scripts/white-text-logo.mjs`), never blue
  (Little Ralph, 5 December 2026). **No blue lettering on light art either:** use white lettering with a dark
  outline (`sony-computer-entertainment-white-text-dark-outline.png`, made with `scripts/outline-logo.mjs … 0 '#3a2410'`)
  (Harmful Park Admit One, 5 December 2026).
- **No white plates behind logos.** Outline them instead (4 December 2026).
- **Keep added text off the painting.** He turned down the pencil “RALPH – 18 / RALPH – NOW” height chart on the front
  (“it looks nicer” without), so no hand-written labels over cover art. Small graphic touches are fine on the back
  and disc (Little Ralph, 5 December 2026).
- **No front repro line.** `cover.frontRepro: false` is his choice (he marks pieces with stickers), so the audit's
  front fan-made FAIL is expected (Harmful Park, 4 December 2026).
- Console wordmark sits 8 mm from the right (`cover.wmRight: 8`).

## Back
- **Busy is good when it's game content.** A back full of real details (score table, VS panel, stage route,
  screenshots) read as “phenomenal”. Fill empty corners with sourced extras such as a versus-mode badge, not
  decoration (Little Ralph, 5 December 2026).
- **Give the title logo room.** Make it bigger rather than smaller (Little Ralph: about 30% up, 5 December 2026).
- **Feature boxes must not look squashed.** Two-line feature text uses `cover.featFs2` (Little Ralph: 1.85).
- He loved the Harmful Park gingham back and the Little Ralph light, Japanese-style back with its townscape.

- **“Original” editions keep the front and disc faithful, but a weak original back is redesigned** in the front's
  look rather than copied (Linda³ Again, 6 December 2026). A strong original back, busy with game content, is kept and
  only localised (Gradius Gaiden, 6 December 2026: Jake picked the Original edition from the brief that kept it).

## Manual
- **Manual covers keep the standard black PlayStation PAL panel** along the bottom, like the other manuals, even
  when the inside pages are free layout (Gradius Gaiden, 6 December 2026). In the localised theme set `palCover: true` on the
  cover page.

## Spine
- **Standard PAL spine lettering, always.** No themed spine fonts (Dragon Quest IV, 4 December 2026).

## Disc
- **Sony mark to the right of the hole**, opposite the PlayStation logo, with **white lettering**
  (`images.discFpub`, `cover.discFpubBox`) (Little Ralph, 5 December 2026).
- Silver discs with the logo in colour work well. He wants to get the Little Ralph disc printed (5 December 2026).
- He loves the current Harmful Park disc. Keep it as the default, and add variations only to compare.
- Spine, disc and back PAL bars match the front's lettering (`spec.palMatch`).
