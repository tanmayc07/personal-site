# Tanmay's site

Use Node 24 (`nvm use`), then run `npm ci` and `npm run dev`.

Edit the pages in `src/pages/`, the shared terminal in `src/layouts/Terminal.astro`,
and the palette in `src/site.css`. Astro copies `static/` into the output.

Run `npm test` to build and check the static routes, then `npm run preview` to view them.
GitHub Pages builds on main and supplies BASE_PATH. For a root-domain static host,
use `npm run build` and publish `dist/`.

See [the migration plan](PLAN.md) and [agent guide](AGENTS.md).
