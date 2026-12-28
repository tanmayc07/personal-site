import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const base = (process.env.BASE_PATH || '').replace(/\/$/, '')
for (const route of ['/', '/about/', '/projects/', '/archives/']) {
  const html = readFileSync('dist' + route + 'index.html', 'utf8')
  assert.ok(html.includes('<base target="_blank"'), route + ' missing new-tab default')
  assert.doesNotMatch(html, /<a\s[^>]*\btarget=(?!"_blank")/)
  assert.match(html, /<h1>/)
  assert.doesNotMatch(html, /<small>Index/)
  if (route === '/') assert.match(html, /<h1><span>Tanmay Chaudhari<\/span><\/h1>/)
  for (const link of ['/', '/about/', '/projects/', '/favicon.ico']) {
    assert.ok(html.includes('href="' + base + link + '"'), route + ' missing ' + link)
  }
}
