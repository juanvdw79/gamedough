# GameDough

The website for [gamedough.ca](https://gamedough.ca): free, silly browser games for kids.

It is a plain static site: every page is a single HTML file, with no build step.

- `index.html`: home page
- `games/`: the games list, and one folder per game
- `neurodough/`: NeuroDough, custom games for neurodivergent kids (invite-only pilot)
- `build/`, `parents/`, `privacy/`: information pages
- `src/worker.js`: the server code for NeuroDough (the AI interview, game builder and sandboxed game player)
- `404.html`: shown for pages that do not exist

## Publishing

Cloudflare Pages deploys this repository automatically. Every push to `main` goes live within about a minute.
In Cloudflare: Workers & Pages, Create, Pages, Connect to Git, pick this repository, leave the build command empty and the output directory as `/`.

## NeuroDough settings

Set these in Cloudflare (Workers & Pages, gamedough, Settings, Variables and secrets) as **Secrets**, never in this repository:

- `ANTHROPIC_API_KEY`: the Claude API key
- `ND_CODES`: pilot access codes, separated by commas

Families and games are stored in the `ND` KV namespace, and deleted after 12 months without use.
