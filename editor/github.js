export const owner = 48885301
const drafts = { name: 'blog-drafts', id: 1517083787, directory: 'drafts', private: true }
const site = { name: 'personal-site', id: 736459391, directory: 'src/content/blog', private: false }

export function validSlug(slug) {
  return typeof slug === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length <= 120
}

export function github(token) {
  async function api(path, options = {}) {
    const response = await fetch('https://api.github.com/' + path, {
      ...options, redirect: 'error', cache: 'no-store', credentials: 'omit',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    })
    if (response.status === 401) throw Error('Sign in again. Local drafts remain on this device.')
    if ([409, 422].includes(response.status)) throw Error('Version conflict. Download your work and compare it with GitHub before replacing anything.')
    if (!response.ok) throw Error('GitHub returned ' + response.status + '. Check your connection and app permissions.')
    return response.json()
  }

  async function directory(repo) {
    const path = 'repos/tanmayc07/' + repo.name
    const info = await api(path)
    if (info.id !== repo.id || info.owner.id !== owner || info.private !== repo.private || info.default_branch !== 'main') {
      throw Error('Repository identity, visibility or branch changed. Access blocked.')
    }
    return path + '/contents/' + repo.directory
  }

  async function file(repo, slug) {
    if (!validSlug(slug)) throw Error('Use lowercase letters and digits separated by single hyphens.')
    return await directory(repo) + '/' + slug + '.md'
  }

  return {
    async list(privateDraft) {
      const repo = privateDraft ? drafts : site
      const root = await directory(repo)
      if (privateDraft) {
        const files = await api('repos/tanmayc07/blog-drafts/contents?ref=main')
        if (!files.some(f => f.name === 'drafts')) return []
      }
      const files = await api(root + '?ref=main')
      return files.filter(f => f.type === 'file' && f.name.endsWith('.md')).map(f => f.name.slice(0, -3))
    },
    async read(slug, privateDraft) {
      const path = await file(privateDraft ? drafts : site, slug)
      const result = await api(path + '?ref=main')
      if (!result.content) throw Error('File too large for browser editing.')
      const bytes = Uint8Array.from(atob(result.content), c => c.charCodeAt(0))
      return { text: new TextDecoder().decode(bytes), sha: result.sha }
    },
    async write(slug, text, sha, privateDraft) {
      const bytes = new TextEncoder().encode(text)
      if (bytes.length > 900000) throw Error('Keep posts under 900 KB for browser editing.')
      const content = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
      const path = await file(privateDraft ? drafts : site, slug)
      const result = await api(path, {
        method: 'PUT',
        body: JSON.stringify({ branch: 'main', message: (privateDraft ? 'Save draft ' : 'Publish ') + slug, sha, content }),
      })
      return result.content.sha
    },
  }
}
