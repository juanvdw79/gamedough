# GameDough

The website for [gamedough.ca](https://gamedough.ca): free, silly browser games for kids.

It is a plain static site: every page is a single HTML file, with no build step.

- `index.html`: home page
- `games/`: the games list, and one folder per game
- `build/`, `parents/`, `privacy/`: information pages
- `404.html`: shown for pages that do not exist

## Publishing

Cloudflare Workers deploys this repository automatically. Every push to `main` goes live within about a minute.
`wrangler.jsonc` tells Cloudflare to serve this folder as a static site (with `404.html` for missing pages), and `.assetsignore` lists the files that are not part of the website.
