# Blog engine

Planning branch `feature/blog-engine` starts from production commit `fac3b28`. Phase one implements Markdown publishing on this site only. See [the publishing guide](README.md#publish-a-blog-post). No accounts are connected. The private editor is deferred to phase two. All channel configuration and distribution below are future proposals.

The current schema uses the filename as the slug and requires title, summary and a quoted published date. Drafts appear only in development. Stable external IDs and channel requests are outside phase one.

### Imported sources

- [Hacktoberfest](https://techtracer.mataroa.blog/blog/hacktoberfest-my-code-brewing-challenge-is-on/) · September 29, 2025
- [Building ruxpy](https://techtracer.mataroa.blog/blog/building-ruxpy-my-journey-from-idea-to-v100/) · September 24, 2025

Both public posts were converted once from the original feed. The build reads local files only.

## Reader experience

Keep the terminal shell, scrollable article, theme and keyboard navigation. Blog opens in the same tab at `/blog/`. A compact list shows the title, publication date and summary, newest first. Each `/blog/<slug>/` page has a back link, readable line lengths, headings, selectable code blocks with their own horizontal scroll, responsive images with alt text and a copyable canonical URL. Reading never requires a login or a request to another blogging service.

Keep `/archives/` as a chronological index grouped by year. Preserve existing redirects and the two portfolio entries in `/index.xml`. Add `/blog/rss.xml` for articles, link it from the blog and archive, and include every public article in the sitemap.

## Content and migration

Use [Astro content collections](https://docs.astro.build/en/guides/content-collections/) to validate published Markdown at build time. Each post has a stable ID, unique slug, title, summary, publication timestamp, optional modification timestamp, tags and body. Keep the slug stable when the title changes. Redirect deliberate slug changes to the new URL. Prefer portable Markdown, resolve local links and images to absolute production URLs for exports and exclude raw scripts. Use the article URL on techtracer.pages.dev as the original.

1. Inventory the [existing Mataroa feed](https://techtracer.mataroa.blog/rss/) against a full [Mataroa export](https://mataroa.blog/). The feed currently lists two posts, about Hacktoberfest and building RuxPy. Check the export for additional posts and drafts.
2. Keep the original dates and slugs, verify code formatting and image rights, and record the original URLs. Mark imports as already published with no outbound deliveries. Keep private drafts out of this public repository.
3. Compare the rendered posts with their originals before switching navigation. Keep old links and subscribers working by leaving Mataroa online. Announce any feed change separately with approval. A redirect on our own site cannot redirect a different host.

## Repository changes

| Area | Planned change |
| --- | --- |
| `src/content.config.ts`, `src/content/blog/` | Validate the collection and reject duplicate IDs, slugs and invalid dates. |
| `src/pages/blog/index.astro`, `src/pages/blog/[slug].astro` | Generate the list and article pages from one published collection. |
| `src/layouts/Terminal.astro`, `src/metadata.ts` | Replace the external menu link. Accept per-article titles, summaries, article metadata and canonical paths. Preserve preview noindex and the 404. |
| `src/pages/archives.astro`, `src/pages/sitemap.xml.ts`, `src/pages/blog/rss.xml.ts` | Share the published list. Escape XML and preserve base paths. |
| `test/routes.mjs` | Check internal navigation, route coverage, canonicals, feeds, missing posts and production versus preview behavior. |

## Future editor and distribution design

Once the editor ships, support both authoring paths. Git on main is the source of truth for published articles. A private Cloudflare Worker handles editor requests and delivery jobs. A single D1 database holds private drafts, publish requests and delivery records. Public pages stay static. Reuse the existing Cloudflare Pages deployment and GitHub Actions checks.

### Publish from the site

Open an owner-only editor from `/admin/`. Protect both UI and API with verified owner identity. Prefer a separate authenticated Worker origin if protecting that path would require changing the public domain. Test authentication and callbacks on the actual hosting setup before building the editor. Require an authenticated session, CSRF protection and authorization on every write. Never rely on a hidden URL.

Write Markdown, autosave privately, preview sanitized content, edit metadata, and select connected channels. Show the destinations immediately above Publish. With no selections, the button says **Publish to my site only**. Publish validates the post, then uses a repository-scoped GitHub App to commit only approved Markdown and asset paths to main. Check the expected revision before writing. Show conflicts for review instead of overwriting Git edits. A failed build leaves the draft recoverable. Show the live URL after verification.

### Publish from Git

Write locally and preview with Astro. Commit only content ready to be public. A branch or PR in this repository can be read before merge. Never use a draft flag for confidentiality. Merge the Markdown into main to publish. Use the same schema and renderer as the editor.

```yaml
---
id: 69edb0cf-4ff0-4c49-8510-132bab5f1f17
slug: building-a-dictation-app
title: Building a dictation app for macOS
summary: How a keyboard shortcut starts local speech recognition.
publishedAt: "2027-01-15T14:00:00Z"
tags: [swift, rust]
channels: []
---
```

The date is metadata, not a scheduler. Reject future dates in a release build. Missing or empty channels mean site only. Set `channels: [dev]` to request DEV, or explicitly select multiple connected destinations. Reject unknown or duplicate entries. Do not expose channel settings or credentials in rendered HTML. Reopening an existing post shows previous deliveries and requires an explicit choice to update them.

## Delivery after publication

1. On a new main revision, identify added or edited articles by ID and normalized content hash. Bootstrap a baseline so the initial import and unrelated site builds send nothing. Ignore branch previews, PRs, staging, local builds and automated rollbacks.
2. Verify that the original Cloudflare project deployed that production revision successfully and that the canonical URL serves the expected article version. Include a non-secret content hash in the page for this check. Reconcile pending posts against the latest live revision if deployments finish out of order. A failed or delayed deploy blocks distribution.
3. A scheduled Worker processes pending deliveries. Keep a unique record per post ID, channel and revision, plus the remote article ID and URL per post and channel. Claim work atomically, serialize revisions and skip completed or superseded jobs. A duplicate event must never create another copy.
4. Display each destination’s state in the editor, including waiting for site, sending, published, failed and needs review. Retry rate limits with backoff. After an ambiguous create timeout, reconcile the remote article or require owner review before retrying. Keep the original live if a channel fails. Allow retrying only the failed destination.
5. Require a fresh publishing intent for edits. In Git, consume the channel request once and require a changed request ID for subsequent deliveries of that article. The editor writes a fresh request ID on explicit confirmation. Clearing a selection, deleting a post or rolling back the site never deletes external copies. Handle removals manually in v1.

### Connected channels

The owner connects accounts once with server-side credentials. Show only configured channels, all unchecked for every new post. Keep secrets in Worker secrets, separate staging from production, redact logs and disable outbound publishing in development. Revoke a connection without losing historical mappings.

- **DEV.to** is the first adapter. Use the [Forem API](https://developers.forem.com/api/v1) to create an article with Markdown, title, tags, published status and canonical URL. Store the returned ID and edit by ID. Validate provider limits before sending.
- **Mataroa** is an optional second adapter. Its [API](https://mataroa.blog/api/docs/) supports creating posts and editing by slug. Preserve imported mappings. Prefer an excerpt and original link where canonical metadata is unavailable. Confirm subscriber notification behavior before enabling it.
- Other platforms can implement the same create, update and lookup operations. If a platform lacks a supported publishing API, offer a Markdown export and mark it manual. Never automate account logins.

## Delivery order and acceptance

Release the static blog independently. Publishing to other services remains deferred.

1. **Static reader and migration rehearsal.** Render both existing posts from reviewed Markdown. Test long code, narrow screens, dark and light themes, keyboard focus, reduced motion, legacy URLs and XML. Run `CF_PAGES_BRANCH=migrate BASE_PATH=/personal-site npm test` followed by `npm test`.
2. **Both writing paths.** Test editor autosave, private preview, Git import, conflicts, invalid frontmatter and failed builds. Demonstrate that publishing identical Markdown through either path yields identical HTML. Check that no drafts, credentials or private assets appear in Git, public previews or build output.
3. **Distribution.** Start with a fake channel, then DEV. Exercise zero, one and multiple selections, duplicate events, stale revisions, authorization failures, rate limits and partial success. Verify that unselected channels receive zero requests and editing a title preserves the remote ID.
4. **Launch.** Rehearse on staging with test credentials and outbound calls disabled. Confirm migrated article URLs and the legacy feed, then enable production publishing for the owner. Verify the first explicitly selected destination against the live original. Keep a switch to pause delivery independently of the website. Roll back the website through Cloudflare if needed and reconcile pending deliveries before resuming.
