# Tanmay's site

Use Node 24 (`nvm use`), then run `npm ci` and `npm run dev`.

Edit the pages in `src/pages/`, the shared terminal in `src/layouts/Terminal.astro`,
and the palette in `src/site.css`. Astro copies `static/` into the output.

Run `npm test` to build and check the static routes, then `npm run preview` to view them.
GitHub Actions runs the tests. Cloudflare Pages builds Astro with `npm run build`
and publishes `dist/` at the domain root. Leave `BASE_PATH` unset.

See [the migration plan](PLAN.md) and [agent guide](AGENTS.md).

Social icons adapted from [Font Awesome Free 6.7.2](https://fontawesome.com/) by Fonticons, Inc. (© 2024), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The site applies theme colors and sizing.
