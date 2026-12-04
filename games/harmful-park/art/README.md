# Harmful Park art

Put your own image files here (they are gitignored). settings.json looks for:

- `front.png`: front cover art (the plate on gingham, cropped from the Japanese front), also the manual cover
- `shot-1.png`, `shot-2.png`, `shot-3.png`: screenshots for the back
- `character.png`: the two heroines cut out on a transparent background
- `title-logo.png`: the chocolate wordmark, transparent
- `disc-art.png`: 120 mm disc artwork (brown with the grey title band and wordmark), 1417 px square
- `sunset.jpg`: optional back panel background; set `"backBg": "art"` and `images.bg` to use it instead of gingham

Any file that is missing is simply left out (the editors show a placeholder; the build leaves the slot empty).
Logos come from `assets/logos/ps1-pal/`.
