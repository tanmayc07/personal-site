import type { APIRoute } from 'astro'
import { base, pagePath } from '../metadata'

// Preserve the two entries published by the original Hugo feed.
export const GET: APIRoute = ({ site }) => {
  const entries = ['about', 'projects'].map(page => {
    const link = new URL(pagePath(page), site).href
    const title = page === 'about' ? 'About' : 'Projects'
    return `<item><title>${title}</title><link>${link}</link><guid>${link}</guid></item>`
  })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Tanmay Chaudhari</title>
<link>${new URL(base, site)}</link>
<description>Tanmay Chaudhari’s portfolio</description>
${entries.join('\n')}
</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml' } })
}
