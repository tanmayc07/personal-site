import assert from 'node:assert/strict'
import { onRequest } from '../functions/admin/auth.js'
import { github, owner } from '../editor/github.js'

const origin = 'https://techtracer.pages.dev'
const env = { GITHUB_CLIENT_ID: 'test', GITHUB_CLIENT_SECRET: 'test' }
const login = () => onRequest({ request: new Request(origin + '/admin/auth'), env })
const start = await login()
const state = new URL(start.headers.get('location')).searchParams.get('state')
const cookie = start.headers.get('set-cookie').split(';')[0]
const finish = (value, from = origin) => onRequest({
  env, request: new Request(origin + '/admin/auth', {
    method: 'POST', headers: { origin: from, cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ state: value, code: 'test' }),
  }),
})

const realFetch = globalThis.fetch
try {
  let user = 1, isPrivate = false
  const writes = []
  globalThis.fetch = async (url, init) => {
    if (url.endsWith('/access_token') || url.endsWith('/user')) {
      assert.equal(init.redirect, 'manual')
    }
    if (url.endsWith('/access_token')) return Response.json({ access_token: 'test-token' })
    if (url.endsWith('/user')) return Response.json({ id: user })
    if (url.endsWith('/blog-drafts')) return Response.json({ id: 1517083787, private: isPrivate, owner: { id: owner }, default_branch: 'main' })
    if (url.endsWith('/personal-site')) return Response.json({ id: 736459391, private: false, owner: { id: owner }, default_branch: 'main' })
    assert.equal(init.method, 'PUT')
    writes.push([url, JSON.parse(init.body)])
    return Response.json({ content: { sha: 'saved' } })
  }
  assert.equal((await finish('other')).status, 403)
  assert.equal((await finish(state, 'https://other.example')).status, 403)
  assert.equal((await finish(state)).status, 403)
  user = owner
  const auth = await finish(state)
  assert.equal(auth.status, 200)
  assert.equal(auth.headers.get('cache-control'), 'no-store')
  const repo = github((await auth.json()).token)
  await assert.rejects(repo.write('../bad', 'private', null, true))
  await assert.rejects(repo.write('example', 'private', null, true), /blocked/)
  assert.equal(writes.length, 0)
  isPrivate = true
  await repo.write('example', 'private 🍻', undefined, true)
  await repo.write('example', 'public', 'previous', false)
  assert.ok(writes[0][0].endsWith('/blog-drafts/contents/drafts/example.md'))
  assert.equal(Buffer.from(writes[0][1].content, 'base64').toString(), 'private 🍻')
  assert.ok(writes[1][0].endsWith('/personal-site/contents/src/content/blog/example.md'))
  assert.equal(writes[1][1].sha, 'previous')
  assert.equal(writes[1][1].branch, 'main')
} finally {
  globalThis.fetch = realFetch
}

const { serialize } = await import('../editor/markdown.js')
const sample = { title: 'Draft: title', summary: 'Text', published: '2025-10-10', body: 'Hello', postSha: 'old' }
assert.match(serialize(sample, true), /draft: true/)
assert.match(serialize(sample, false), /published: "2025-10-10"/)
assert.doesNotMatch(serialize(sample, false), /postSha:|draft:/)
