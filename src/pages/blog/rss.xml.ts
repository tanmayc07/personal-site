import type { APIRoute } from 'astro'
import { getPosts } from '../../blog'
import { pagePath } from '../../metadata'

function escapeXml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export const GET: APIRoute = async ({ site }) => {
  const blog = new URL(pagePath('blog'), site)
  const items = (await getPosts()).map(({ id, data }) => {
    const link = new URL(id + '/', blog)
    return `<item>
<title>${escapeXml(data.title)}</title>
<link>${link}</link><guid>${link}</guid>
<description>${escapeXml(data.summary)}</description>
<pubDate>${new Date(data.published).toUTCString()}</pubDate>
</item>`
  })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Tanmay Chaudhari’s blog</title>
<link>${blog}</link>
<description>Notes on software development by Tanmay Chaudhari.</description>
${items.join('\n')}
</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml' } })
}
