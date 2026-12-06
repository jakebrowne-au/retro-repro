# Retro Repro: notes for Claude

Fan-made PAL-style reproduction packaging and manuals. Read `docs/architecture.md` for the layout.

## Rules that never bend
- Never draw, generate or bundle trademark logos (PlayStation, Compact Disc, ELSPA, publisher logos) or copyrighted
  characters. They are image slots filled from the owner's files in `assets/logos/` and `games/<slug>/art/`.
  Tracing is allowed only on the owner's own scans and files, locally, with the Assets page's tracer (Trace to SVG);
  the SVGs go to `assets/logos/<platform>/traced/` and are never committed (Jake, 5 December 2026).
  Never commit image files under `assets/logos/`, `games/` or `reference/` (`npm run audit` checks).
- Every output stays marked as a fan-made reproduction.
- Never change a measurement in `platforms/*/spec.js` without the owner asking. Run `npm test` after any change under
  `platforms/` or `src/render/`; it must stay pixel-identical to `legacy/` unless a measurement change was intended.
- Never edit `legacy/`.
- Every gameplay claim is sourced in `games/<slug>/sources.md` or marked ASSUMED.

## Design decisions
Read `DECISIONS.md` before designing or restyling a cover, back or disc. It records Jake's rulings, and you add
to it when he rules on something new.
Each variant's brief, Q&A, action items and mood board live in `games/<slug>/design.json`, edited by Jake on the design
desk (`docs/design-desk.md`): read it before working on a variant and answer his open questions there.
`docs/action-items.md` lists what is waiting on Jake (scans, captures, picks): add to it rather than asking twice.
The front repro line is off by Jake's choice (`cover.frontRepro: false`, he marks pieces with stickers); the back, disc
and manual stay marked. The audit lists the front as accepted, not failed.

## Official English editions
Jake's default for every game is an official-style English edition (the Japanese release as if its publisher had put
it out in PAL, with only the words changed). Build it from an edit recipe, not a new prep script: a change list in
`design.json`, ops in `games/<slug>/recipe.json`, `npm run recipe -- <slug> --sheet` (one contact sheet per round). Read `docs/edition-playbook.md`, then
`docs/recipe.md` for the ops; `npm run look` enlarges and samples a box.

## Resuming a game
Each game has a status card, `games/<slug>/STATUS.md` (template in `docs/templates/STATUS.md`). Start with
`/game <slug>` or `npm run status -- <slug>`, and read only what the card points to. **Update the card before you end
a thread**: Status, PRs, Next, new rulings and what is waiting on Jake. `npm run status` shows every game at once.

## Working alongside other threads
Several threads may work in this repo at once. Work in your own `git worktree` off `origin/main`, never by switching
branches in the shared checkout. Art, logos and `node_modules` are untracked, so link them in from the main checkout.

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
`npm test`, `npm run test:golden`, `npm run sheet -- <slug…|--all> [--no-build]` (re-render and make a contact sheet),
`npm run status [-- <slug…>] [--audit]` (status cards and facts for every game),
`npm run check -- <slug…|--all>` (audit, copy lint and diff in one report, out/<slug>/report.md),
`npm run snap -- <slug…|--all>` (approve the current renders as the baseline), `npm run diff -- <slug…|--all>`.

Catalogue (see `catalogue/README.md`): `npm run catalogue -- <import|list|show|flag|set|ready|pal|intake> ps1 …`,
`npm run fetch -- ps1 --flagged`, `npm run start-game -- ps1 <serial>`. A new official edition starts with
`npm run start-edition -- ps1 <serial> --worktree` (docs/edition-playbook.md). “Do the queue” means the games Jake
queued on the pipeline board: `npm run catalogue -- queue ps1`, one worktree and PR per game, no manual. Use these to find, collect and size art
instead of downloading and measuring by hand. Check PAL eligibility with `npm run catalogue -- pal ps1 <serial>`
rather than by web search: the evidence and date are already there, and only “verify” games need a person.

After any change to shared code (`platforms/`, `src/render/`), run `npm run diff -- --all` and look only at the pieces
it lists, rather than re-rendering and viewing every game. Snap a game only when Jake has approved it.

## Design house
Subagents in `.claude/agents/`: `creative` (look and copy drafts), `editor` (house style and sources), `auditor`
(pre-press checks, reports only).
