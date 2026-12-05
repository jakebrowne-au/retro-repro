# Night Raid art

Your own image files go here (they are gitignored). `npm run prep:night-raid` rebuilds the cut files from the
Japanese scans. settings.json looks for:

- `front.png`: the Japanese front (`psxdc/F-ALL.jpg`) cropped to the 123 × 103.5 mm window above the PAL band, with the
  Japanese console logo replaced by the streaks beside it
- `disc-art.png`: the Japanese disc (`psxdc/D-ALL.jpg`), its printed marks, publisher logo and hub rebuilt from the
  print around them along the slant of its bands
- `takumi.png`: the publisher logo, white, lifted off the Japanese back (`psxdc/B-ALL.jpg`)
- `nebula.png`: the red nebula of the inlay's story page (`psxdc/I-ALL.jpg`) with its lettering taken out, softened;
  the ground of the manual's title bands, its back page and the box back
- `psxdc/`: the hi-res Japanese front, back, inlay, spine and disc (F-ALL, B-ALL, I-ALL, S-ALL, D-ALL) and screenshots
  ss1–14 from psxdatacenter (SLPM-87048)
- `launchbox/`: from the LaunchBox Games Database page (52427): `clear-logo.png` (2400 × 1312), `title.jpg` (the
  title screen), `shot-a.jpg`, `shot-b.jpg`

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`.
