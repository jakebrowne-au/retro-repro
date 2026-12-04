# Gradius Gaiden art

Your own image files go here (they are gitignored). `npm run prep:gradius-gaiden` rebuilds the cut files from the
scans and key art. settings.json looks for:

- `front.png`: Yoshihiro Hashizume’s key art without lettering (`keyart/key-art.jpg`) cropped to the 123 × 103.5 mm
  window above the PAL band, with the clean title logo (`launchbox/03-clear-logo-japan.png`) set low across the ships
- `disc-art.png`: the Japanese disc’s two-colour print (`psxdc/D-ALL.jpg`) rebuilt from the restored key art
  (`keyart/restored-soares.jpg`), with the title logo in the disc’s navy and lavender
- `konami.png`: the publisher logo lifted off its white plate on the Japanese front (`psxdc/F-ALL.jpg`), outlined in white
- `wire-vic-viper.png`, `wire-lord-british.png`, `wire-jade-knight.png`, `wire-falchion.png`: the four fighters’ line
  drawings from the second inlay page (`psxdc/I-2.jpg`), keyed off the black by colour
- `ducker-snow.png`: the red walkers on snow from the first inlay page (`psxdc/I-1.jpg`)
- `back-bg.png`: the back panel’s ground, the restored key art darkened under the inlay’s green grid
- `psxdc/`: the hi-res Japanese front, back, inlay pages and disc (F-ALL, B-ALL, I-1, I-2, D-ALL) and screenshots
  ss1–18 from psxdatacenter (SLPM-86042)
- `keyart/key-art.jpg` (3599 × 4096) and `keyart/restored-soares.jpg` (3377 × 4096, restored by Pedro Soares): the
  key art from the Gradius wiki
- `scans/manual-back.jpg`: the Japanese manual’s back page; `launchbox/`: everything from the LaunchBox Games Database
  page, as downloaded

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`.
