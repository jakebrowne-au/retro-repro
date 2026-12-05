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
  title, developer, publisher, date, genres, overview, and every image with its type and region.

Matching is by title (whole title, the English title in brackets, then each part between dashes, with and without
spaces). About four in five Japanese releases match. “Japan only” means no western box art on LaunchBox and no
title match in the US or PAL lists: a good first filter, not proof.

## Commands
```
npm run catalogue -- import ps1 [--refresh]          build or rebuild the catalogue (text only, about 10 s)
npm run catalogue -- list ps1 --jp-only --genre=shooter --sort=rating
npm run catalogue -- show ps1 "tiny bullets"
npm run catalogue -- flag ps1 SCPS-10130 --priority=1 --note="…"
npm run catalogue -- set ps1 SCPS-10130 translation=<patch URL or none> state=parked
npm run fetch -- ps1 --flagged [--limit=10]          download flagged games' art into the library
npm run catalogue -- ready ps1                       fetched games ranked by readiness, with what is missing
npm run start-game -- ps1 SCPS-10130                 make games/<slug>/ from the catalogue entry
```

## States
`backlog` (known) → `collecting` (art fetched) → `ready` (readiness 70 or more) → `started` (has a games/ folder).
`parked` sets a game aside. States other than collecting and ready are yours to set.

## Readiness (0–100)
Front, back and disc art against what prints at 300 dpi (front 30, back 20, disc 15 points, in proportion to the
pixels), six screenshots (10), a clear logo (10) and a recorded translation (15). The missing list says what to find
or scan. Reissues (“[PlayStation the Best]”, “[PSone Books]”) are hidden from lists unless `--reissues` is given.

## Another system
Add an entry to `PLATFORMS` in `scripts/catalogue/lib.mjs`: its LaunchBox platform name and a source of serials and
official titles. The rest is shared.
