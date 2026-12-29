import { parse } from 'yaml'
import { serialize } from './markdown.js'
import { github, validSlug } from './github.js'

const el = id => document.getElementById(id)
const status = message => { el('status').textContent = message }
const fields = ['slug', 'title', 'summary', 'published', 'body']
const prefix = 'techtracer:draft:'
const frame = document.querySelector('iframe')
let repo, draftSha, postSha, dirty = false
let markdown

function current() {
  return { ...Object.fromEntries(fields.map(id => [id, el(id).value])), draftSha, postSha }
}

let localVersion = null
function remember() {
  const data = current()
  if (localStorage.getItem(prefix + data.slug) !== localVersion) {
    throw Error('Draft changed in another tab. Download your edits before reopening.')
  }
  const value = JSON.stringify(data)
  localStorage.setItem(prefix + data.slug, value)
  localVersion = value
  dirty = false
}

function writeMode() {
  frame.hidden = true
  el('body').hidden = false
  el('write').setAttribute('aria-pressed', 'true')
  el('preview').setAttribute('aria-pressed', 'false')
}

function display(data = {}, version = null) {
  localVersion = version
  draftSha = data.draftSha
  postSha = data.postSha
  for (const id of fields) el(id).value = data[id] ?? (id === 'published' ? new Date().toISOString().slice(0, 10) : '')
  el('slug').readOnly = Boolean(draftSha || postSha || data.slug)
  el('live').hidden = true
  dirty = false
  writeMode()
  status(data.slug ? 'Opened ' + data.slug : 'New post · enter a slug first')
}

function options() {
  const library = el('library')
  library.length = 1
  for (const key of Object.keys(localStorage).filter(k => k.startsWith(prefix))) {
    const slug = key.slice(prefix.length)
    library.add(new Option('Local · ' + slug, 'local:' + slug))
  }
}

async function refresh() {
  options()
  for (const [kind, label] of [['draft', 'GitHub draft'], ['post', 'Published']]) {
    for (const slug of await repo.list(kind === 'draft')) {
      el('library').add(new Option(label + ' · ' + slug, kind + ':' + slug))
    }
  }
}

function source(privateCopy) {
  return serialize(current(), privateCopy)
}

async function openPost() {
  const [kind, slug] = el('library').value.split(':')
  if (!slug || dirty) throw Error('Choose a post and save any unsaved changes first.')
  const local = localStorage.getItem(prefix + slug)
  if (kind === 'local') return display(JSON.parse(local), local)
  if (local && !confirm('Opening this version will replace the local copy on this browser. Continue?')) return
  const { text, sha } = await repo.read(slug, kind === 'draft')
  const parts = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text)
  if (!parts) throw Error('Missing frontmatter. Open this file in Git.')
  const meta = parse(parts[1])
  if (Object.keys(meta).some(k => !['title','summary','published','draft','postSha'].includes(k))) throw Error('Use Git to preserve extra metadata.')
  display({ ...meta, slug, body: parts[2].replace(/^\r?\n/, '').replace(/\r?\n$/, ''),
    draftSha: kind === 'draft' ? sha : undefined, postSha: kind === 'post' ? sha : meta.postSha }, local)
  remember()
}

function validate() {
  if (!validSlug(el('slug').value)) throw Error('Use lowercase letters, digits and single hyphens in the slug.')
  if (!el('slug').readOnly && localStorage.getItem(prefix + el('slug').value)) throw Error('Open the existing local draft or choose another slug.')
}

async function sync() {
  validate()
  remember()
  el('slug').readOnly = true
  draftSha = await repo.write(el('slug').value, source(true), draftSha, true)
  remember()
  status('Draft saved to private GitHub repository')
  await refresh()
}

async function publish() {
  validate()
  const { slug, title, summary, published, body } = current()
  if (![title, summary, published, body].every(v => v.trim()) || published > new Date().toISOString().slice(0,10)) {
    throw Error('Complete all fields and choose a date no later than today (UTC).')
  }
  if (!confirm('Publish “' + title + '” publicly at /blog/' + slug + '/? This commits to main.')) return
  remember()
  el('slug').readOnly = true
  postSha = await repo.write(slug, source(false), postSha, false)
  remember()
  el('live').href = '/blog/' + slug + '/'
  el('live').hidden = false
  status('Committed to main. Allow time for Cloudflare to deploy.')
  await refresh()
}

function action(id, fn) {
  el(id).onclick = async () => {
    if (!repo) return
    el('editor').disabled = true
    try { await fn() }
    catch (error) { status(error.message) }
    finally { el('editor').disabled = false }
  }
}

async function start() {
  const params = new URLSearchParams(location.search)
  history.replaceState(null, '', location.pathname)
  if (!params.has('code')) return
  status('Verifying GitHub identity…')
  const response = await fetch('/admin/auth', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: params.get('code'), state: params.get('state') }),
  })
  if (response.status >= 500) throw Error('Sign-in service unavailable. Try again shortly.')
  if (!response.ok) throw Error('Access denied or session expired. Sign in again.')
  repo = github((await response.json()).token)
  const { default: MarkdownIt } = await import('markdown-it')
  markdown = new MarkdownIt({ html: false })
  el('editor').disabled = false
  el('gate').hidden = true
  el('editor').hidden = el('logout').hidden = false
  display()
  await refresh()
}

el('editor').oninput = event => {
  if (!fields.includes(event.target.id)) return
  dirty = true
  if (event.target.id === 'slug') {
    status('Start writing to autosave')
    return
  }
  try {
    validate()
    remember()
    el('slug').readOnly = true
    status('Saved locally · sync for other devices')
  } catch (error) { status('Not saved · ' + error.message) }
}
window.onbeforeunload = event => { if (dirty) event.preventDefault() }
window.addEventListener('pageshow', event => {
  if (event.persisted) location.replace('/admin/')
})
el('logout').onclick = () => location.replace('/admin/')
action('clear', async () => {
  if (!confirm('Remove all local drafts on this browser, including unsynced edits? GitHub copies are unaffected.')) return
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(prefix)) localStorage.removeItem(key)
  }
  display()
  await refresh()
})
action('open', openPost)
action('new', async () => {
  if (dirty && !confirm('Discard unsaved changes?')) return
  display()
  await refresh()
})
action('sync', sync)
action('publish', publish)
action('write', writeMode)
action('preview', () => {
  const { title, body } = current()
  const heading = document.createElement('h1')
  heading.textContent = title
  frame.srcdoc = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><style>body{color-scheme:light dark;background:Canvas;color:CanvasText;font:16px/1.65 monospace;overflow-wrap:anywhere}pre{overflow:auto}</style>' + heading.outerHTML + markdown.render(body)
  frame.hidden = false
  el('body').hidden = true
  el('preview').setAttribute('aria-pressed', 'true')
  el('write').setAttribute('aria-pressed', 'false')
})
action('download', () => {
  validate()
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([source(true)], { type: 'text/markdown' }))
  link.download = el('slug').value + '.md'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
})
start().catch(error => status(error.message))
