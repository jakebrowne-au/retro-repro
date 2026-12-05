# Retro Repro: notes for Claude

Fan-made PAL-style reproduction packaging and manuals. Read `docs/architecture.md` for the layout.

## Rules that never bend
- Never draw, trace, generate or bundle trademark logos (PlayStation, Compact Disc, ELSPA, publisher logos) or
  copyrighted characters. They are image slots filled from the owner's files in `assets/logos/` and `games/<slug>/art/`.
  Never commit image files under `assets/logos/`, `games/` or `reference/` (`npm run audit` checks).
- Every output stays marked as a fan-made reproduction.
- Never change a measurement in `platforms/*/spec.js` without the owner asking. Run `npm test` after any change under
  `platforms/` or `src/render/`; it must stay pixel-identical to `legacy/` unless a measurement change was intended.
- Never edit `legacy/`.
- Every gameplay claim is sourced in `games/<slug>/sources.md` or marked ASSUMED.

## Design decisions
Read `DECISIONS.md` before designing or restyling a cover, back or disc. It records Jake's rulings, and you add
to it when he rules on something new.
`docs/action-items.md` lists what is waiting on Jake (scans, captures, picks): add to it rather than asking twice.

## Style
Copy follows `docs/style-sheet.md` (British/Australian spelling, curly quotes, spaced en dashes, ×, buttons as words,
serial as `SLPS 00498`). Check with `npm run lint:copy -- <slug>`.

## Code
- Vite and plain ES modules, no framework. Renderers work in millimetres; exports scale by 300/25.4.
- Platform-specific code and numbers live only in `platforms/<id>/`. Shared code in `src/render/`.
- The renderers read bound module state (`bindCover`, `bindManual`); bind before drawing.
- AI is optional and server-side only (`src/server/ai.js`, key from `.env`). Everything works without it.

## Commands
`npm run dev`, `npm run build:game -- <slug>`, `npm run build:all`, `npm run audit -- <slug>`,
`npm run lint:copy -- <slug> [--fix]`, `npm run new:platform -- <id>`, `npm run measure -- <scans> --width <mm>`,
`npm test`, `npm run test:golden`, `npm run sheet -- <slug…|--all> [--no-build]` (re-render and make a contact sheet).

## Design house
Subagents in `.claude/agents/`: `creative` (look and copy drafts), `editor` (house style and sources), `auditor`
(pre-press checks, reports only).
