# Tanmay's site

Use Node 24 (`nvm use`), then run `npm ci` and `npm run dev`.

Edit the pages in `src/pages/`, the shared terminal in `src/layouts/Terminal.astro`,
and the palette in `src/site.css`. Astro copies `static/` into the output.

Run `npm test` to build and check the static routes, then `npm run preview` to view them.
GitHub Actions runs the tests. Cloudflare Pages builds Astro with `npm run build`
and publishes `dist/` at the domain root. Leave `BASE_PATH` unset.

See [the migration plan](PLAN.md) and [agent guide](AGENTS.md).

Social icons adapted from [Font Awesome Free 6.7.2](https://fontawesome.com/) by Fonticons, Inc. (© 2024), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The site applies theme colors and sizing.

## Publish a blog post

1. Run `npm run post -- my-post-title`. The filename becomes the permanent URL at `/blog/my-post-title/`. The command refuses to overwrite a post.
2. Edit `src/content/blog/my-post-title.md`. Keep the title, summary and UTC publication date in the frontmatter. Write the body in Markdown. Use fenced code blocks and include alt text for images.
3. Run `npm run dev` and open `/blog/` on the local server to preview drafts. Keep private writing outside Git. A draft in a public repository is readable even when excluded from the build.
4. When ready, set `draft: false` and check the date. Future dates on published posts fail the build. Run `npm test`, then `npm run preview` to review the production version.
5. Commit the Markdown and any assets. Publishing happens when the change reaches `main` and Cloudflare finishes deploying. Verify the article, `/archives/`, `/blog/rss.xml` and `/sitemap.xml`.

Posts are published only on this site. No third-party credentials or external publishing services are used. To remove a post from the next build, mark it as a draft. That does not erase Git history or copies held by feed readers.
