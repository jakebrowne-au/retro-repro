# Retro Repro

A small studio for fan-made PAL-style reproduction packaging and manuals: back inlays with spines, front booklets,
disc labels and full manuals, for games that never had a PAL release. PlayStation PAL first; the layout is built for
more consoles (Saturn, Dreamcast) from day one.

Everything it makes is marked as a fan-made reproduction. It never draws trademark logos or copyrighted characters:
those are image slots you fill from your own files, which stay out of git.

## Start
```
npm install
npm run dev                         # studio home: cover editor and manual editor
npm run build:game -- harmful-park  # 300 dpi PNGs, A4 cover sheet, layered PSDs and manual PDFs in out/harmful-park/
npm run build:all                   # every game in games/
```

## Checks
```
npm run audit -- harmful-park       # pre-press: safe area, type size, notice box, barcode, fan-made marks, sources
npm run lint:copy -- harmful-park   # house style (add --fix for the mechanical fixes)
npm test                            # every export compared pixel for pixel with the original prototypes
```

## New console
```
npm run new:platform -- saturn-pal
npm run measure -- reference/saturn-pal/back-1.png --width 260
```
See [docs/new-console.md](docs/new-console.md).

## Your files (never committed)
- `assets/logos/<platform>/`: console wordmarks, licence marks, publisher logos.
- `games/<slug>/art/`: cover art, screenshots, character art.
- `fonts/own/`: fonts you own; they take priority over the bundled open fonts.
- `reference/<platform>/`: scans of real inserts.
- `.env`: optional, turns on the AI writing helpers (see `.env.example`).

## Docs
- [Architecture](docs/architecture.md)
- [House style](docs/style-sheet.md)
- [Printing on the Canon PRO-1000](docs/printing.md)
- [Original handoff](docs/handoff.md)

The design house roles (creative, editor, auditor) are Claude Code subagents in `.claude/agents/`.
