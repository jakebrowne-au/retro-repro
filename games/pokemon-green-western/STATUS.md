# Pokémon Green Version (Western layout)

Status: review
Platform: gb-pal · DMG-APBP-UKV
Direction: the English Pokémon Green box with the front arranged as the PAL Red and Blue boxes are.
Brief: games/pokemon-green-western/design.json
PRs: see the Pokémon Green Western layout PR
Next: Jake compares it with the Japanese-roundel variant (games/pokemon-green) and picks; answers q1 on the desk.

## Decisions for this game

- 2026-12-07: Jake merged the Japanese-roundel variant (PR 94) and asked to see the Western layout too.

## Waiting on Jake

- Pick between the two fronts; halo or a halo-free Venusaur painting (q1).
- Everything listed under games/pokemon-green/STATUS.md (captures, seal, serial) applies here too.

## Notes

- Front art: `node scripts/prep/pokemon-green/front.mjs` then `node scripts/prep/pokemon-green/western.mjs`, into
  games/pokemon-green/art/original/front-western.png. The back, sides and screenshots are the main variant's.
- Venusaur is cut from the Japanese box painting, so its lower legs (hidden there by the katakana logo) are lost; the
  cut sits on the box's bottom edge, as Blastoise runs off the Blue box.
- The ground is a generated airbrush-style green gradient: no character or logo in it.
