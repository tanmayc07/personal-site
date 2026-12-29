# Astro migration plan

## 1. Prepare the staging site

- [x] Port the terminal layout, themes and four public routes to Astro.
- [x] Add page metadata, a social card, sitemap, robots.txt and a custom 404.
- [x] Keep the existing production domain `https://techtracer.pages.dev` and its original Cloudflare Pages project. Leave `SITE_URL` unset to use this default.
- [x] Verify Cloudflare staging commit `4506ec2`. All four pages, the 404, sitemap, robots.txt, favicon and social image matched the staging build. The missing nested URL returned HTTP 404 and its home link worked.
- [x] Test 320, 390 and 1440 pixel layouts, initial keyboard focus, reduced motion, link targets and theme persistence. Mobile and desktop Lighthouse homepage scores were 100 performance, 100 accessibility, 100 best practices and 66 SEO due to intentional staging noindex.
- [x] Update Home and About for December 2025 graduation. Keep the approved profiles and email. Replace the unresolved portfolio URL with the repository. Preserve the Hugo RSS entries and redirect the empty tags and categories pages to Archives.
- [x] Verified on staging at `8b04a84` — the new copy, portfolio and RSS links, theme control and Cloudflare redirects from `/tags` and `/categories` with and without trailing slashes. The updated local homepage scored 100 in all four categories with production indexing enabled.
- [ ] Check LinkedIn and Goodreads in a regular browser. Automated requests returned 999 and 202 respectively. Review any additional inbound paths in analytics before cutover.
- [x] Confirmed the original Cloudflare project runs Hugo on Astro branch previews. Its preview failed at `8b04a84` because the Hugo config was removed. Production still serves Hugo.
- [x] Retired GitHub Pages and disabled the Hugo deploy workflow. GitHub Actions now checks Astro without publishing.
- [x] Pushed the annotated `hugo-final` tag at `3235ff957036768a23754bb435db53d83ca19650`.

## 2. Switch production

1. Record the last working Hugo deployment ID, commit, domains, build command, output directory and environment settings. Verify the Cloudflare commit against `hugo-final` and retain the deployment.
2. Check branch controls on the original Cloudflare project and review any pending production builds.
3. Pause automatic production builds on the original Cloudflare Pages project. Merge the reviewed Astro branch into main.
4. Keep the original domains. Set the production branch to main, Node to 24, build command to `npm run build` and output to `dist`. Leave `BASE_PATH` unset for a root deployment. Re-enable builds and deploy the merged commit.
5. Repeat staging checks on production. Confirm public pages have no noindex directive, the 404 does, and canonical URLs and `/share.png` resolve. Submit the production sitemap to Search Console.

## 3. Recover if needed

If key routes fail or the site is unusable, pause automatic production builds. In the original Pages project, open Deployments and select the saved successful Hugo production deployment. Choose Rollback and verify the live domain and key pages. A rollback leaves Git and build settings unchanged. For a lasting revert, revert the migration on main and restore the recorded Hugo settings before resuming deployments.

## 4. After launch

Keep staging through the observation period. Once stable, decide whether to retire it and use branch previews. Plan interactive widgets separately, starting with public demos before handling visitor memory or calendar access.

## Blog engine

Phase one adds a static blog and Markdown publishing. See [README.md](README.md#publish-a-blog-post) for authoring and [BLOG_PLAN.md](BLOG_PLAN.md) for the private editor and deferred cross-posting work.
