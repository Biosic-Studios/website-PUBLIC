# biosicstudios.com

Source for the Biosic Studios website: plain HTML and CSS, no build step.
Every push to `main` is checked and published to GitHub Pages.

```
site/        everything the public sees (pages, styles, images)
tools/       check-site.mjs · new-game.mjs · game-page.template.html
.github/     deploy.yml (check + publish) · check.yml (runs on pull requests)
```

## Edit, preview, publish

```sh
python3 -m http.server 8000 -d site   # preview at http://localhost:8000
node tools/check-site.mjs             # broken links, page basics, sitemap, header/footer sync, retired lines
```

Open a pull request; merging to `main` publishes in about a minute.

## Add a game

```sh
node tools/new-game.mjs star-farm "Star Farm" "A cozy farming game on a drifting space station." --status dev --accent water
```

This creates `site/<slug>/index.html` and adds a row to the home page's game list ("Keep playing"), a row in the table and a band on the All games page (`/games/`), a link to every footer and an entry to the sitemap. Then:

1. Add the cover image at `site/<slug>/img/cover.png` (16:9, about 1280×720).
2. Fill in the remaining `{{PLACEHOLDERS}}` it lists. The checker won't pass until they're done.
3. Use `--status play` only once the game is **publicly** playable.

`--status` is `dev`, `play`, `classic` or `soon`. `--accent` is `ember`, `sun`, `leaf`, `water` or `sky-hi`.

A new **Levitating Larry** game also goes in the header's Larry dropdown (`<details class="menu">`). The header is copied into every page and the template, so change it everywhere; the checker fails until they match.

## Home page

1. **Hero** (`.valley`): Hungerhold and the current version badge (`v3.0 out now`) on the game's own dusk sky, with the real hillside capture full width under it. Update the badge, and the page meta, when a version ships.
   The page's sky (`--dusk`, `#694448`) and ground (`--earth`, `#221b17`) are that capture's own top and bottom rows, which is why there's no visible edge around the picture. If the hero picture ever changes, sample its top and bottom rows again and update both tokens, or a seam appears.
2. **What's new** (`#new`): the latest Hungerhold update on the earth under the hill, beside a real death-stone capture, linking to the full notes on `/hungerhold/#new`.
3. **Keep playing** (`#games`): a game-select list, one row per game (`article.game-card` inside `.lineup`). The game's name is the row's main link; pointing at a row (or tabbing to it) shows a pixel cursor in the game's color.
4. **Studio trailer** (`#trailer`) and **Work with us** (`#contact`).

`/games/` starts with a table (game, what it is, where to play, price), then gives each game a full-width band in its own page's colors (`theme-valley`, space, `theme-stage`, `theme-leaf` on the `<section class="world">`). Keep it in step with the home rows; the checker fails if a home row has no section there.

## Visit stats

Anonymous visit counts come from [GoatCounter](https://www.goatcounter.com/): no cookies, no personal data, no consent banner. It's switched on by one line in `site/assets/site.js`:

```js
const STATS_CODE = 'yourcode';   // the dashboard is https://yourcode.goatcounter.com
```

Empty means off, and only biosicstudios.com is counted (local previews never are). Besides page views it shows where visitors came from (referrers and `utm_` campaign links) and counts clicks out to itch.io as events (`itch/hungerhold`, …). `/privacy/` describes all of this; keep it in step.

## Brand

- **Logo:** `site/assets/brand/`. The site uses the `.webp` files; the `.png` files are the press-kit downloads.
- **Colors:** space black (`#0E1116`) with logo blue (`#0084C4` / `#3FA9E6`) for the studio. The home hero adds Hungerhold's dusk (`#694448`) and earth (`#221b17`), sampled from the hillside capture, with cream text (`#F3E7D7`).
- **House style:** caps only for game logotypes (HUNGERHOLD, ENCORE); every other title, label and button in sentence case, with no label above headings. No arrows on links, no "A · B" meta strings, small corners (4 to 10px). Lists under a rule (`.ruled`, `.downloads`, `.topics`) instead of cards.
- **Studio pages** (`/games/`, `/press/`, `/contact/`, `/privacy/`, 404) stay in the studio's world: space black and logo blue. The footer signs off with "Thanks for floating by." on every page.
- **Game accents:** each page sets `--accent` (Hungerhold `var(--ember)`, Levitating Larry `theme-sun`), and links, buttons and highlights follow it.
- **Hungerhold page theme:** `<body class="theme-valley">` swaps the space-black surfaces for the ground under the game's valley, all sampled from real captures: soil `#2f2120` under the hero picture (the camp-dog capture's own bottom rows), earth `#221b17`, deeper earth `#1a1411` for alternate sections and the footer. The hero sets the tagline on the black strip (`#0b0907`) the game's title screen uses, and "About the goat" is drawn as the game's own speech box.
- **Fonts:** Pixelify Sans for headings and buttons, Atkinson Hyperlegible Next for everything else.
- **Levitating Larry:** `site/levitating-larry/img/larry.png` is a tiny 22×29 sprite. Small, in a card or menu: the `.sprite` class inside a `.frame.space-frame.warm`. Big, on the Larry pages: `.larry-big` with a whole-number `--px` scale (16 = 352×464), so every sprite pixel stays square; he bobs by whole sprite pixels. On `/levitating-larry/` he stays up (sticky) while the page scrolls past him.
- **Levitating Larry Encore page:** `<body class="theme-sun theme-stage">`. The hero is a stage: the curtain is the cape's darkest red (`#64011d`), with a spotlight onto Larry, then the floor (`#2b0710`) and the dark house (`#160608`) below.
- **Studio trailer:** `site/assets/video/` (MP4 + poster). It plays on the home page (`#trailer`, click to load) and is downloadable from the press kit.
- **Hungerhold:** the lead line is "Every life teaches the next."; the genre is a kinlike (hand-me-down survival). Say "make", "know-how" and "life", never "craft", "recipe" or "a run", and no em or en dashes. Screenshots are real v3.0 captures in `site/hungerhold/img/`: full size (lossless) plus `-640` and `-960` (world shots are scaled from their 320×180 pixel grid, so they stay crisp). `og.jpg` is the share card. The v3.0 trailer plays from YouTube on `/hungerhold/#trailer` (our own poster, click to load); the MP4 and poster in `site/hungerhold/media/` are for the press kit. Its credits sit under the video. The playable build lives on itch.io, not here.
- **Levitating Larry Encore:** `site/levitating-larry/encore/`. Out now, free on itch.io (https://biosicstudios.itch.io/levitating-larry-encore); the trailer plays from YouTube (`x3s6SclyOUY`) with our own poster (`img/encore-trailer-poster*.webp`). `encore-og.png` is its share card.

## Contact

partners@biosicstudios.com · https://biosicstudios.com/contact/
