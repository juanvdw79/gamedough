# Calm games for grown-ups (NeuroDough)

Source for the games on https://neurodough.ca/grown-ups/.

- `games.json`: the list. Order = order on the page. `status`: `live`, `preview` (hidden test page) or `off`.
- `games/<slug>.js`: one file per game. It runs inside `shell.html`, which gives it: `cv`/`ctx` (full-screen canvas),
  `W`, `H`, `S` (size scale), `started`, `RM` (reduced motion), `note(freq, secs, type, vol)` for soft sounds,
  `audio()`, `font(px, weight)`, `rr()` (rounded rect), and the hooks `onFit()` and `onStart()`.
- `kit.js` (when `"kit": true`): `KIT.bar()`, `KIT.btn()`, `KIT.sel()` (dropdown), `KIT.wheel()` (colour wheel),
  `KIT.undo()`, `KIT.save()` (Save image), `KIT.store()/KIT.load()`.
- `build.py`: writes the pages. Run `python3 tools/grownup-games/build.py`, then commit and push (Cloudflare deploys).
- `gate.js`: added to live games: 3 free plays per device, then the 7-day trial / subscription card (only once `CALM_PRICE_MONTHLY` and `CALM_PRICE_YEARLY` are set in wrangler.jsonc). Preview pages have no gate.

House style for new games: calm, no timers, no scores, no losing, no flashing; calm, continuous background music
(a slow, soft pentatonic melody that plays on its own from Play, not only while drawing; silent when Sound is off or the tab
is hidden; see `music()` in mandala.js) plus optional soft action sounds; works with touch
and mouse; readable on a phone (390 px wide); dropdowns for choices, buttons for actions; Undo / Save image / Clear
for drawing games. Adults are the audience: no cartoon characters.

Preview link for a game with status `preview`: https://neurodough.ca/nd-site/preview/<slug>/
To publish it: set its status to `live`, run build.py, commit, push.
