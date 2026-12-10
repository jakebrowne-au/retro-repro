# Terra Diver: Oubu Sortie (Soukyugurentai: Oubushutsugeki) – Original, in English

Status: built, round 1, waiting on Jake’s desk review
Platform: ps1-pal · SLPS 01172
Direction: a Jinsei Corporation dispatch order (research/soukyugurentai.md). Front faithful with TERRA DIVER · OUBU SORTIE in the kana line and a sortie-order block; back localised where it stands (it is already a company bulletin); disc a N.A.L.S. radar sweep; manual the Soukyugurentai Squadron Operating Manual, 16 pp.
Brief: research/soukyugurentai.md · change list games/soukyugurentai-original/design.json
Build: `npm run recipe -- soukyugurentai-original` (front, back, crops), `npm run prep:soukyugurentai` (disc, manual), `npm run build:game -- soukyugurentai-original`
PRs: see the branch claude/soukyugurentai-tiny-bullets-brief
Next: Jake’s notes on the desk; swap in 600 dpi scans when they come; localise the real disc if he scans it.

## Decisions for this game

- Jake, 7 December 2026: “take your best recommendations”. Picks: TERRA DIVER as the English title, kanji logo kept (no printable English logo exists); deadpan corporate tone; PS1 box painting for the front.
- Front runs to the foot (cover.frontBand false, early PAL style) so the square painting keeps all four craft and the Data East logo.

## Waiting on Jake

- 600 dpi scans of the front, back, disc and manual (online: front 940 px, back 1173 px, no disc, no manual).
- The controls in the manual are ASSUMED: check them in the game.

## Notes

- Started 2026-12-07 with `npm run start-edition`. LaunchBox now serves 281 px thumbnails to scripts, so the Saturn box and flyers there were not fetched.
