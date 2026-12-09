# GameDough

The website for [gamedough.ca](https://gamedough.ca): free, silly browser games for kids.

It is a plain static site: every page is a single HTML file, with no build step.

- `index.html`: home page
- `games/`: the games list, and one folder per game
- `build/`: the game builder (invite-only pilot); `gallery/`: approved player games; `admin/`: private gallery review
- `parents/`, `privacy/`: information pages
- `404.html`: shown for pages that do not exist

## Publishing

Cloudflare Pages deploys this repository automatically. Every push to `main` goes live within about a minute.
In Cloudflare: Workers & Pages, Create, Pages, Connect to Git, pick this repository, leave the build command empty and the output directory as `/`.
