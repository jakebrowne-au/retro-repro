# Panzer Bandit art

Your own image files go here (they are gitignored). `npm run prep:panzer-bandit` rebuilds the cut files from the
Japanese scans. settings.json looks for:

- `front.png`: the Japanese front (`launchbox/front.jpg`, 635 × 650) with its console logo replaced by the picture just
  beside it, mirrored, cut to the window above the PAL band (leaving out the publisher’s logo and small print) and
  enlarged twice. The Japanese title logo stays.
- `disc-art.png`: the Japanese disc (`launchbox/disc.png`, 1050 px), its console logo, region box, serial, small print,
  Compact Disc logo and publisher’s logo rebuilt from the red round them
- `banpresto.png`: the publisher’s logo lifted off the disc in white, for the spine, back and disc
- `parchment.png`: a parchment ground like the Japanese back’s, made by the prep; the box back
- `launchbox/`: from the LaunchBox Games Database (17277): `front.jpg`, `back.jpg`, `disc.png`, `clear-logo.png` (3840 ×
  1402, the Japanese title; the box back and the manual’s back page), `clear-logo-na.png`, `fanart.jpg`, `fanart2.jpg`,
  `title.png`
- `psxdc/`: screenshots ss1–16, the 500 px front and back (`F-500.jpg`, `F.jpg`, `B.jpg`) of SLPS-00899 from psxdatacenter
- `other/`: a larger but watermarked front from gamesdatabase.org, kept for reference only

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`. The lettering uses Lilita One
(`fonts/open/`).
