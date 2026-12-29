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

## Private editor

After deployment open `https://techtracer.pages.dev/admin/`. The login screen is public. Sign in with GitHub as `tanmayc07`. The Pages Function exchanges a one-time code using state and PKCE, checks account ID `48885301`, and returns a GitHub App user token only for that account. The tab keeps it in memory. Reloading or signing out ends this editor session. Sign out of GitHub separately on shared devices.

1. Choose **New post** and enter a permanent lowercase slug first. Fill in the title, summary, UTC publication date and Markdown. The editor saves text locally as you type. Preview uses a sandbox with external resources blocked. Astro formatting may differ.
2. **Sync draft** writes Markdown directly from the browser to `tanmayc07/blog-drafts` under `drafts/`. On another device sign in and open the GitHub draft. Sync is manual. Revisions remain in private Git history. If GitHub reports a conflict, download your changes before reopening and comparing versions.
3. **Publish to site** asks for confirmation and writes only the selected post to `src/content/blog/` on public `personal-site/main`. A successful commit starts deployment. Verify the Cloudflare check before sharing the URL. For later edits open the Published entry to start from the latest public revision. Old private backups stay private. A deployment failure does not undo a public commit.
4. **Clear local drafts** removes this browser’s copies, including unsynced work. Signing out alone leaves local drafts intact. Browser storage is unencrypted and accessible to other scripts on the same origin and anyone with access to this browser profile. Use trusted devices. Clearing browser data can erase local work.

Keep the private GitHub App installed only on these two repositories, with Contents read/write permission. Keep both repositories owner-only, protect GitHub and Cloudflare with MFA, and review installed apps and collaborators. GitHub grants repository-wide access, even though the editor writes only Markdown paths. To revoke access, suspend or uninstall the app and revoke its GitHub authorization.

The production-only callback is `https://techtracer.pages.dev/admin/`. Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` as Cloudflare Pages production secrets on techtracer. Never put them in Astro public variables or Git. Only `/admin/auth` routes to a Function. Sign-in is disabled on previews and localhost. Run `npm test` for simulated authentication and repository checks. The test does not publish anything.
