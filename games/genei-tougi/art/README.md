# Genei Tougi art

Your own image files go here (they are gitignored). `npm run prep:genei-tougi` rebuilds the cut files from the
Japanese scans. settings.json looks for:

- `front.png`: the Japanese front (`psxdc/F-ALL.jpg`) cropped to the 123 × 103.5 mm window above the PAL band, with the
  Japanese console logo rebuilt from the night sky around it
- `disc-art.png`: the Japanese disc (`psxdc/D-ALL.jpg`), its printed marks, publisher logo and hub rebuilt from the blue
  around them
- `title-logo.png`: the title lifted off the disc and coloured as the front sets it (white kanji outlined in blue over a
  purple shadow, SHADOW STRUGGLE in green); the box back’s title and the manual’s back page
- `banpresto.png`: the publisher logo lifted off the disc (a pale plate with the name cut out, as the disc prints it)
- `sky.png`: the deep blue sky of the inlay (`psxdc/I-ALL.jpg`) with its silhouettes and lettering taken out, softened;
  the manual’s title bands and the box back
- `lineup.png`: the same sky with the fighters’ silhouettes kept; the manual’s back page
- `portraits.png`: the strip of seven portraits along the top of the Japanese back (`psxdc/B-ALL.jpg`); the first of the
  back’s shots (settings `portraitStrip`)
- `face-<name>.png`: the eight faces from the player select screen (`psxdc/ss2.jpg`): kei, bobby, chiaki, han, harry,
  mark, reymond, neil
- `psxdc/`: the hi-res Japanese front, back, inlay, spine and disc (F-ALL, B-ALL, I-ALL, S-ALL, D-ALL) and screenshots
  ss1–18 from psxdatacenter (SLPS-00491)
- `launchbox/`: from the LaunchBox Games Database page (33427): `title.png` (the title screen), `clear-logo.png`
  (399 × 175, not used: too small, and its English line is not the game’s)

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`.
