# Working on Tanmay’s portfolio

Read [PLAN.md](PLAN.md) for the migration status. Check the branch and working tree before editing. Astro is live on `main`. A push can trigger a Cloudflare build.

## Development

- Use Node 24 from `.nvmrc`. Run `nvm use`, then `npm ci` on a fresh checkout.
- Run `npm run dev` for local editing. Run `npm test` to build and check generated files. Use `npm run preview` to inspect the production output.
- When changing routing or SEO, also run `CF_PAGES_BRANCH=migrate BASE_PATH=/personal-site npm test` before the normal build. The last build replaces `dist/`.
- Edit source files, never generated `dist/`, `.astro/` or `node_modules/`.

## Site conventions

- Keep pages static. Use `src/pages/` for routes, `src/layouts/Terminal.astro` for shared markup and behavior, `src/site.css` for styles and `static/` for copied assets.
- Blog posts use Markdown and frontmatter in `src/content/blog/`. See README.md for draft and publishing steps. Keep blog builds independent of external platforms.
- Add public page titles and descriptions to `src/metadata.ts`. Its keys feed the sitemap. Update `test/routes.mjs` for route changes. Keep the 404 out of the sitemap.
- Use `pagePath` or `import.meta.env.BASE_URL` for internal links. Only external HTTP(S) links open a new tab. Preserve native mail links.
- Keep scrolling inside the article. Check narrow screens, both color schemes, keyboard navigation and reduced motion after UI edits.
- Use the production origin for `SITE_URL`. Keep staging out of search results. Never put tokens or private data in the static output.
