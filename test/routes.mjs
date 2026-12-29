import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const base = (process.env.BASE_PATH || '').replace(/\/$/, '')
const postRoutes = readdirSync('dist/blog', { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => '/blog/' + entry.name + '/')
const routes = ['/', '/about/', '/projects/', '/archives/', '/blog/', ...postRoutes]
const origin = new URL(process.env.SITE_URL || 'https://techtracer.pages.dev').origin + base
const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]).sort(),
  routes.map(route => origin + route).sort())
assert.ok(readFileSync('dist/robots.txt', 'utf8').includes('Sitemap: ' + origin + '/sitemap.xml'))
assert.ok(readFileSync('dist/share.png').length > 0)
const missing = readFileSync('dist/404.html', 'utf8')
const noindex = 'name="robots" content="noindex"'
assert.ok(missing.includes(noindex))
assert.doesNotMatch(missing, /rel="canonical"/)
assert.ok(missing.includes('href="' + base + '/">Return home'))
for (const route of routes) {
  const html = readFileSync('dist' + route + 'index.html', 'utf8')
  assert.ok(html.includes('rel="canonical" href="' + origin + route + '"'))
  assert.ok(html.includes('property="og:url" content="' + origin + route + '"'))
  assert.ok(html.includes('property="og:image" content="' + origin + '/share.png"'))
  assert.match(html, /name="description" content="[^"]+"/)
  assert.equal(html.includes(noindex), (process.env.CF_PAGES_BRANCH || 'main') !== 'main')
  assert.doesNotMatch(html, /<base\s[^>]*target=/)
  assert.match(html, /<h1>/)
  assert.doesNotMatch(html, /<small>Index/)
  if (route === '/') assert.match(html, /<h1><span>Tanmay Chaudhari<\/span><\/h1>/)
  for (const link of ['/', '/about/', '/projects/', '/blog/', '/favicon.ico']) {
    assert.ok(html.includes('href="' + base + link + '"'), route + ' missing ' + link)
  }
}

const feed = readFileSync('dist/index.xml', 'utf8')
for (const path of ['/about/', '/projects/']) {
  assert.ok(feed.includes('<link>' + origin + path + '</link>'))
}
const redirects = readFileSync('dist/_redirects', 'utf8').split('\n')
for (const path of ['/tags', '/tags/', '/categories', '/categories/']) {
  assert.ok(redirects.includes(path + ' /archives/ 301'))
}

const blog = readFileSync('dist/blog/index.html', 'utf8')
const archive = readFileSync('dist/archives/index.html', 'utf8')
const rss = readFileSync('dist/blog/rss.xml', 'utf8')
assert.doesNotMatch(blog + archive, /mataroa\.blog/)
assert.ok(postRoutes.includes('/blog/building-ruxpy-my-journey-from-idea-to-v100/'))
assert.ok(postRoutes.includes('/blog/hacktoberfest-my-code-brewing-challenge-is-on/'))
assert.equal(rss.match(/<item>/g)?.length, postRoutes.length)
for (const route of postRoutes) {
  for (const list of [blog, archive]) assert.ok(list.includes('href="' + base + route + '"'))
  assert.ok(rss.includes('<guid>' + origin + route + '</guid>'))
  const post = readFileSync('dist' + route + 'index.html', 'utf8')
  assert.ok(post.includes('property="og:type" content="article"'))
  assert.doesNotMatch(post, /<strong>Draft<\/strong>/)
}
