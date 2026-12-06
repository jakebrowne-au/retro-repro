# Catalogue

Every game per system, so games can be loaded now and started later. Two layers:

- **The library** (`~/Documents/retro-library/`, outside the repo; `RR_LIBRARY` moves it). `<system>/index.json` is
  every known release, rebuilt by the import. `<system>/<serial>/` holds a game's fetched images with `sources.json`
  (URL, date, pixel size, bytes, SHA-1 and role of every file) and `info.json`. `_sources/` caches the raw lists.
- **Your choices** (`catalogue/<system>.json`, tracked here): per serial, `flag`, `priority`, `state`, `translation`,
  `note`, `slug`, and `launchbox` to fix a wrong match. Small, readable, and kept in git.

## Sources
- [psxdatacenter](https://psxdatacenter.com/) release lists (`jlist`, `ulist`, `plist`): every Japanese release with
  its serials and official title, and per game the hi-res covers and screenshots.
- [LaunchBox Games Database](https://gamesdb.launchbox-app.com/) daily metadata dump (`Metadata.zip`, about 110 MB):
  title, developer, publisher, date, genres, overview, alternate names, and every image with its type and region.
- [Redump](http://redump.org/downloads/)'s PS1 disc list (datfile with serials, about 4 MB): every dumped disc with its
  region and serial. The PAL check's main evidence, and the English name of Japanese discs by serial.

The catalogue holds the Japanese and the North American releases (about 4,800 and 1,300): both can qualify.

Matching is by title (whole title, the English title in brackets, then each part between dashes, with and without
spaces). About four in five Japanese releases match. “Japan only” means no western box art on LaunchBox and no
title match in the US or PAL lists: a good first filter, not proof.

## Commands
```
npm run catalogue -- import ps1 [--refresh]          build or rebuild the catalogue and PAL check (text only, about 10 s)
npm run catalogue -- list ps1 --pal=eligible --genre=shooter --sort=rating   (also --pal=verify, --region=us)
npm run catalogue -- pal ps1 [serial|search]         the PAL check: a summary, or one game's verdict and evidence
npm run catalogue -- intake ps1                      load catalogue/intake/ps1-discovery.txt, write its report
npm run catalogue -- show ps1 "tiny bullets"
npm run catalogue -- flag ps1 SCPS-10130 --priority=1 --note="…"
npm run catalogue -- set ps1 SCPS-10130 translation=<patch URL or none> state=parked
npm run fetch -- ps1 --flagged [--limit=10]          download flagged games' art into the library
npm run catalogue -- ready ps1                       fetched games ranked by readiness, with what is missing
npm run start-game -- ps1 SCPS-10130                 make games/<slug>/ from the catalogue entry
npm run catalogue -- queue ps1 [--add|--drop <serial>]   the brief queue (games queued on the pipeline board)
npm run start-edition -- ps1 SCPS-10130 --worktree   worktree + PAL check + fetch + start + an official-edition scaffold
```

## Your scans and the brief queue
On the pipeline board, a game's panel shows **Source for the edition**: front, back and disc against what prints at
300 dpi (and 600 dpi, best), and a clear logo. Drop a scan on a row (or Add) and it goes into the library as
`<serial>/own/<role>-<n>.<ext>`, recorded in `sources.json` with `source: "owner"`; it beats anything fetched, in the
checklist, the readiness score and `start-edition`. ✕ takes one out again (moved to the library's `_bin`).
**Queue for brief** puts the game in the Queued column (`queued: <date>` in `catalogue/<system>.json`);
`npm run catalogue -- queue ps1` lists the queue for Claude (`--add`/`--drop` change it), and starting a game takes it
off. See docs/edition-playbook.md.

## PAL check
Jake's rule: a game qualifies only if that specific PS1 release never had an official PAL PS1 release. PAL releases on
other systems don't count against it. The import checks every release locally (`scripts/catalogue/pal.mjs`) against
Redump's PAL discs, psxdatacenter's PAL list and LaunchBox, using every name it has: the official title, the English
title, Redump's name for the serial, and LaunchBox's name and alternate names.

- **not eligible**: a PAL disc or PAL list entry has the same title as one of the release's own names.
- **verify**: a hint only: part of a title matches (“Wild Arms 2” and “Wild Arms”), the LaunchBox match is loose,
  LaunchBox has PAL box art, or a PAL compilation has a game of that name. Never dropped; check and rule on it.
- **eligible**: no PAL trace in any source.

Reissues share the firmest verdict of their original. Each verdict carries its evidence and the date checked.
Rule on one yourself with `set ps1 <serial> pal=eligible palNote="…"` (the date is recorded; `pal=` clears it).
The PAL check is only as good as the sources: a game Redump hasn't dumped in a PAL version won't show up there, which
is why LaunchBox and psxdatacenter are checked too, and why “verify” exists.

## Intake
A wanted list in `catalogue/intake/<system>-discovery.txt` (format at its top: categories, one title per line,
`| serial:` to pin, `| contains:` for compilations, and the special “Reference only” and “Excluded” sections) is loaded
with `npm run catalogue -- intake ps1`. Each line is matched to a release by every name the sources give it (exact,
then most words in common), tagged with its category, and written to `catalogue/ps1.json` (`tags`, `listTitle`,
`contains`, `intakeNote`, and the `reference` or `excluded` state). The report, `catalogue/intake/ps1-discovery.md`,
lists every line with its release and PAL verdict, and leads with what needs a look.

## States
`backlog` (known) → `collecting` (art fetched) → `ready` (readiness 70 or more) → `started` (has a games/ folder).
`parked` sets a game aside, `reference` keeps a game as a design reference only, `excluded` rules it out. States other
than collecting and ready are yours to set.

## Readiness (0–100)
Front, back and disc art against what prints at 300 dpi (front 30, back 20, disc 15 points, in proportion to the
pixels), six screenshots (10), a clear logo (10) and a recorded translation (15). The missing list says what to find
or scan. Reissues (“[PlayStation the Best]”, “[PSone Books]”) are hidden from lists unless `--reissues` is given.

## Another system
Add an entry to `PLATFORMS` in `scripts/catalogue/lib.mjs`: its LaunchBox platform name and a source of serials and
official titles. The rest is shared.
