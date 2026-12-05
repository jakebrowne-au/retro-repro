# Sexy Parodius art

Your own image files go here (they are gitignored). `npm run prep:sexy-parodius` rebuilds the cut files from the
Japanese scans. settings.json looks for:

- `front.png`: the PlayStation front (`launchbox/ps-front.jpg`, 1600 px) cropped to the window above the PAL band,
  with the publisher’s plate rebuilt from the mirror-image Art Nouveau frame and the console logo replaced by the same
  clouds from the Saturn front, matched in tone
- `konami.png`: the publisher’s logo lifted off its white plate on the PlayStation front, outlined in white
- `disc-art.png`: the Saturn disc’s picture (`launchbox/saturn-disc.png`, 1450 px; the PlayStation disc scan is 640 px),
  with the plate rebuilt, the clear zone filled with clouds and the console band turned black
- `clouds.png`, `clouds-field.png`: the peach clouds of the Saturn back (`launchbox/saturn-back.jpg`) as a tile and a
  field; the manual’s pages and the box back
- `nouveau.png`: the blue Art Nouveau scrollwork from the top of the front, as a tile; the manual’s title bands
- `launchbox/`: from the LaunchBox Games Database (PlayStation 20690, Saturn 17091): `ps-front.jpg`, `ps-back.jpg`,
  `ps-disc.png`, `ps-spine.png`, `saturn-front.jpg`, `saturn-back.jpg`, `saturn-disc.png`, `clear-logo.png` (882 × 511,
  the Japanese title; the box back, the manual’s back page), `clear-logo-eu.png`, `fanart.jpg`, `flyer.jpg`
- `psxdc/`: screenshots ss1–18 of the Japanese PlayStation release (SLPM-86009) from psxdatacenter

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`.
