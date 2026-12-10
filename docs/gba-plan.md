# Game Boy Advance PAL box: plan (draft, 11 December 2026)

Status: step 2–5 done on the Game Boy box dimensions (Jake, 11 December 2026: "use the same dimensions as the Game Boy box"). `platforms/gba-pal` spreads gb-pal's spec and reuses its renderers; `games/gba-template` builds and audits (0 failed, 3 warnings); `npm test` passes. Still provisional: every layout value is inherited from Game Boy and assumed. Written after an investigation of platforms/gb-pal and the catalogue tooling.

## What is known and not known
- Known: the console is 82 × 144.5 × 24.5 mm (Nintendo UK technical data). That is the console, not the box.
- Not found online (standard search, 11 Dec 2026): the PAL retail box's outside size, flap sizes and back layout.
  Nothing in this plan assumes them. Mario Wiki's "Category: Game Boy Advance game covers" indexes EU front and back
  scans to read layouts from. The EU back carries a PEGI badge (from 2003) or the older ELSPA rating, plus the
  Nintendo seal; confirm each on scans before drawing.
- Needed from Jake: a ruler measurement of one PAL GBA box (w × h × d closed; flaps if one opens flat) and 600 dpi
  scans of one or two boxes (front, back, a side). Same ask as the Game Boy template, and it is the one real blocker.

## Work, in order
1. **Reference round (no code).** Save 4–6 EU front and back scans to `reference/gba-pal/` (gitignored), measure
   shares of width and height with a grid as was done for Game Boy (docs/game-boy.md table). Decide whether the box is
   the same reverse tuck end construction as the Game Boy one.
2. **Scaffold.** `npm run new:platform -- gba-pal`. Start the spec from `platforms/gb-pal/spec.js` (dieline,
   front, back and sides blocks), every unmeasured value marked `assumed`, `status: 'provisional'`.
3. **Renderers.** Reuse `platforms/gb-pal/box.js` (244 lines) and change only what the scans show: panel
   proportions, the band (GBA fronts have no silver band, so likely a different front block), the logo slot, the
   rating badge slot. Keep every number in the spec.
4. **Logos.** Slots only: GBA wordmark, Nintendo oval, seal, PEGI/ELSPA badge, from Jake's files or Wikimedia Commons
   public-domain text logos where they exist (check each licence, as was done for Game Boy). Nothing drawn in code.
5. **Template games.** `games/gba-template` with `cover.showSlots`, as `gb-template` does.
6. **Checks.** `npm test` pixel-identity (shared code must not change GB output), `npm run diff -- --all`,
   `npm run audit -- gba-template`.
7. **Pilot game.** Pick one with Jake once the template is proven (a Japan-only GBA game fits the project's
   "official English edition" rule). Cart label and manual follow, as for Game Boy.

## Tooling gaps this exposes (shared with Saturn and later)
- `scripts/catalogue/lib.mjs` has only a `ps1` entry, so a GBA catalogue (serials, PAL check, art roles, print sizes)
  needs a new system entry and a serial source (No-Intro or Redump-style lists, LaunchBox). Not required for the
  template itself; required for "do the queue".
- `scripts/recipe/frame.mjs` mirrors the PS1 renderers. A GBA edition needs its own frame, or the proof skips it.
- `scripts/recipe/run.mjs` already reads the spec from the game's platform.

## Decisions for Jake
1. Template first (needs only scans and a measurement), or generalise the catalogue first (lets you queue GBA games)?
2. Box only for round 1 (as Pokémon Green), or box plus cart label?
3. Do you own a PAL GBA box to measure, or should I work from online scans and mark everything provisional again?
