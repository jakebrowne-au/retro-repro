# House style

The editor applies this to everything printed: back of box, spines, disc, manual. `npm run lint:copy -- <slug>`
checks the mechanical parts; the rest is judgement.

## Spelling and punctuation
- British/Australian spelling: colour, centre, armour, defence, realise, grey, programme (TV) but program (software).
- Curly quotes and apostrophes: “like this”, ‘inner’, don’t.
- Spaced en dashes for breaks – like this. Unspaced en dashes for ranges: 1–2 Players, pages 4–7.
- × for multipliers: 2× points, ×3 combo.
- Numbers: 50,000 points (comma thousands).

## Game words
- Capitalise game terms as the game does. Harmful Park: Potato, Ice, Pie, Jelly, Special, Score Attack, Options.
  List them per game in `games/<slug>/style.json` under `terms`; ordinary phrases containing one (“ice cream”) go under `allow`.
- Name buttons as words in text: Square, Triangle, Cross, Circle, L1, R2, Start, D-pad. Symbols only in diagrams.
- Serial written exactly as on the disc, the same everywhere: `SLPS 00498`.

## PAL-style lines
- Feature lines: “1 Player”, “1–2 Players”, “Memory Card 1 Block”. Others go in `style.json` under `features`.
- Every piece carries a fan-made reproduction mark. Don’t remove, hide or shrink it.

## Claims
- Every gameplay claim comes from a source listed in `games/<slug>/sources.md`, under a heading named exactly as
  the manual page (plus “Back of box”). Use a URL or a `Source:` line.
- Anything not yet checked is marked `ASSUMED` until it has been checked in the game. The audit counts them.

## Tone
- Short, warm, period-appropriate PAL manual voice. Second person (“you”). No modern slang, no exclamation-mark pile-ups.
