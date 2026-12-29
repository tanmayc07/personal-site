import type { APIRoute } from 'astro'
import { getPosts } from '../blog'
import { pages, pagePath } from '../metadata'

export const GET: APIRoute = async ({ site }) => {
  const paths = [...Object.keys(pages), ...(await getPosts()).map(post => 'blog/' + post.id)]
  const entries = paths.map(page => {
    const url = new URL(pagePath(page), site).href.replaceAll('&', '&amp;')
    return `  <url><loc>${url}</loc></url>`
  })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } })
}
