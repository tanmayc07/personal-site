# Astro migration plan

## 1. Prepare the staging site

- [x] Port the terminal layout, themes and four public routes to Astro.
- [x] Add page metadata, a social card, sitemap, robots.txt and a custom 404.
- [x] Keep the existing production domain `https://techtracer.pages.dev` and its original Cloudflare Pages project. Leave `SITE_URL` unset to use this default.
- [ ] Review the education timeline, project links, archive and contact information with Tanmay. Compare the old sitemap and inbound links with the new routes. Redirect changed URLs.
- [ ] On the separate staging project built from `migrate`, check all four pages, external links, mobile layout, keyboard focus, reduced motion, themes and Lighthouse results.
- [ ] Verify staging HTML has `noindex`. Inspect `/sitemap.xml` and `/robots.txt` for production URLs. Request a missing nested URL and confirm HTTP 404 and a working home link.

## 2. Switch production

1. Record the last working Hugo deployment ID, commit, domains, build command, output directory and environment settings. Tag the verified Hugo commit as `hugo-final` before merging. Retain the deployment.
2. Confirm whether GitHub Pages is still needed. The workflow runs on pushes to main independently of Cloudflare. Resolve duplicate publishing before merging.
3. Pause automatic production builds on the original Cloudflare Pages project. Merge the reviewed Astro branch into main.
4. Keep the original domains. Set the production branch to main, Node to 24, build command to `npm run build` and output to `dist`. Leave `BASE_PATH` unset for a root deployment. Re-enable builds and deploy the merged commit.
5. Repeat staging checks on production. Confirm public pages have no noindex directive, the 404 does, and canonical URLs and `/share.png` resolve. Submit the production sitemap to Search Console.

## 3. Recover if needed

If key routes fail or the site is unusable, pause automatic production builds. In the original Pages project, open Deployments and select the saved successful Hugo production deployment. Choose Rollback and verify the live domain and key pages. A rollback leaves Git and build settings unchanged. For a lasting revert, revert the migration on main and restore the recorded Hugo settings before resuming deployments.

## 4. After launch

Keep staging through the observation period. Once stable, decide whether to retire it and use branch previews. Plan interactive widgets separately, starting with public demos before handling visitor memory or calendar access.
