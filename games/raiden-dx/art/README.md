# Raiden DX art

Your own image files go here (they are gitignored). `npm run prep:raiden-dx` rebuilds the cut files from the
Japanese scans. settings.json looks for:

- `front.png`: the front (`launchbox/front.png`, 1380 px; the 2000 Major Wave reissue, whose picture is the 1997
  release’s) cropped to the window above the PAL band, leaving out the reissue’s logo, with the console logo rebuilt
  from the smoky sky around it
- `disc-art.png`: the 1997 disc (`launchbox/disc.png`, 1667 px), pale pink with the picture printed faintly, its console
  logo, region box, small print, Compact Disc logo and names rebuilt from the picture around them; the title stays
- `seibu.png`: the developer’s name, セイブ開発, lifted off the disc in white
- `back-ground.png`: a lavender ground with RAIDEN DX in tall letters, made by `2-ground.mjs`; the box back
- `launchbox/`: from the LaunchBox Games Database (24349): `front.png`, `back.jpg`, `disc.png`, `clear-logo.png`
  (3840 × 2039, the Japanese title; the box back and the manual’s back page), `clear-logo-world.png`,
  `arcade-flyer.jpg`, `arcade-marquee.jpg`, `arcade-controls.jpg`, `fanart.jpg`
- `psxdc/`: screenshots ss1–20 and the 500 px front and back (`F-500.jpg`, `B-500.jpg`) of SLPS-00728 from
  psxdatacenter

- `original/`: the Original, in English edition (`original.mjs`, `strip.mjs`): `front.png` (RAIDEN DX on the red bar in
  place of the katakana), `back-panel.png` (the Japanese back localised), `disc-art.png` (the disc's katakana replaced),
  `seibu.png` (SEIBU KAIHATSU in white) and `strip.png` (the stage drawn for the One long stage manual, 841 × 127 mm)
- The first pass (`front.png`, `disc-art.png`, `back-ground.png`) is used by `games/raiden-dx-thunder`.

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`. The tall letters use Anton
(`fonts/open/`).
