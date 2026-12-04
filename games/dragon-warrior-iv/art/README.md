# Dragon Warrior IV art

Put your own image files here (they are gitignored). settings.json looks for:

- `key-art.jpg`: the key art as supplied; `key-art-crop.jpg` is the same art with the white border cropped off (macOS: `sips -c 375 515 --cropOffset 48 40 key-art.jpg --out key-art-crop.jpg`), used for the front and the manual cover. The current file is 640 × 480 px, which prints at only
  about 130 dpi on the 123 mm front; a scan of 1500 px or more across will print crisply.
- `shot-1.png`, `shot-2.png`, `shot-3.png`: screenshots for the back (4:3)
- `character.png`: a cut-out on a transparent background for the back, if you want one
- `title-logo.png`: a title wordmark, transparent (otherwise the title is set in Cinzel)
- `disc-art.png`: optional 120 mm disc artwork; the disc is otherwise navy with the title set in type

Logos come from `assets/logos/ps1-pal/`. Missing files are simply left out.
