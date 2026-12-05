# The Adventure of Little Ralph art

Your own image files go here (they are gitignored). settings.json looks for:

- `front.png`: front art, 1385 × 1165 px (the 123 × 103.5 mm window above the band). It is the Japanese front with the
  printed title logo lifted off and the clean logo set again to the right of the PAL logo box.
- `title-logo.png`: the title logo keyed off the Japanese back, with a light keyline and the English line in cream
- `title-logo-dark.png`: the same with the English line in dark brown, for the light back
- `title-logo-jp.png`: the same without the English line (used to build the front)
- `character.png`: Ralph and Leticia cut out of the Japanese back on a transparent background (from `scans/jp-B-hires.png`
  when you have it, the 3247 × 2762 scan, otherwise from `jp-B.jpg`)
- `portrait-ralph.png`, `portrait-leticia.png`: head crops of `character.png` for the manual’s Who’s who page
- `back-bg.png`: the light back ground: warm white with the game’s rooftop townscape (screenshot ss4) fading up from
  the bottom, as on the Japanese back
- `manual-back-art.png`: the inlay’s game-over sketch on its navy ground, for the manual back page
- `disc-art.png`: 1400 px square disc art, the cover art in silver monochrome as on the Japanese disc
- `publisher-new.png`, `publisher-new-white.png`: the NEW Corporation logo keyed off the inlay
- `publisher-new-outline.png`: the same with a white outline, for the front
- `psxdc/ss1-20-4x.png`: screenshots (320 × 240 from psxdatacenter, scaled up 4× with nearest neighbour)
- `scans/jp-F.jpg`, `jp-B.jpg`, `jp-I.jpg`, `jp-D.jpg`: the Japanese front, back, inlay and disc scans these are cut from

`npm run prep:little-ralph` rebuilds every file above from the scans and screenshots.

Any file that is missing is simply left out (the editors show a placeholder; the build leaves the slot empty).
Logos come from `assets/logos/ps1-pal/`.
