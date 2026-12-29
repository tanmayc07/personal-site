import type { APIRoute } from 'astro'
import { base } from '../metadata'

export const GET: APIRoute = ({ site }) => new Response(
  `User-agent: *\nAllow: /\n\nSitemap: ${new URL(base + 'sitemap.xml', site)}\n`,
  { headers: { 'Content-Type': 'text/plain' } },
)
