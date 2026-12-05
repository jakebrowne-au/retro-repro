# Silhouette Mirage art

Your own image files go here (they are gitignored). `npm run prep:silhouette-mirage` rebuilds the cut files from the
Japanese Saturn scans. settings.json looks for:

- `front.png`: the Japanese Saturn front (`launchbox/saturn-front.jpg`) cropped to the window above the PAL band, with
  the Treasure logo in the top right rebuilt from the pattern repeat below it
- `treasure.png`, `esp.png`: the publisher logos lifted as white off the black band of the Saturn disc
- `pattern-blue.png`, `pattern-pink.png`: one repeat each of the blue Silhouette and pink Mirage wallpaper from the
  front, as tiles
- `split.png`: the blue and pink tiles side by side; the box back and the manual’s back page
- `disc-art.png`: the split wallpaper with the clear logo, for the disc
- `launchbox/`: from the LaunchBox Games Database (Saturn 33316, PlayStation 13157): `saturn-front.jpg`,
  `saturn-back.jpg`, `saturn-disc.png`, `clear-logo.png` (1200 × 473, the title on the box back, disc and manual),
  `saturn-title.png`, and the smaller PlayStation `ps-front.jpg`, `ps-back.jpg`, `ps-disc.png`
- `psxdc/`: screenshots ss1–18 of the American release (SLUS-00728) from psxdatacenter

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`.
