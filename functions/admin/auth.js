import { owner } from '../../editor/github.js'

const origin = 'https://techtracer.pages.dev'
const callback = origin + '/admin/'
const flow = '__Host-blog-login'
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }

function cookie(value, age) {
  return `${flow}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`
}

function encode(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

// Only the OAuth exchange goes through Pages. Never accept article content here.
export async function onRequest({ request, env }) {
  const error = (status, message) => new Response(message, { status, headers })
  if (new URL(request.url).origin !== origin || !env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return error(503, 'Sign-in is only available on the configured production site.')
  }
  if (request.method === 'GET') {
    const state = crypto.randomUUID()
    const verifier = encode(crypto.getRandomValues(new Uint8Array(32)))
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
    const query = new URLSearchParams({
      client_id: env.GITHUB_CLIENT_ID, redirect_uri: callback, state,
      code_challenge: encode(new Uint8Array(digest)), code_challenge_method: 'S256',
    })
    return new Response(null, { status: 303, headers: {
      ...headers, 'Set-Cookie': cookie(state + '.' + verifier, 600),
      Location: 'https://github.com/login/oauth/authorize?' + query,
    } })
  }

  if (request.method !== 'POST' || request.headers.get('origin') !== origin ||
      request.headers.get('content-type') !== 'application/json') return error(403, 'Forbidden')
  const saved = request.headers.get('cookie')?.split(/; */).find(c => c.startsWith(flow + '='))
  const [state, verifier] = saved?.slice(flow.length + 1).split('.') || []
  const input = await request.json().catch(() => null)
  if (!verifier || !state || state !== input?.state || !input.code) return error(403, 'Restart sign-in.')

  try {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST', redirect: 'manual', headers: { Accept: 'application/json' },
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET,
        code: input.code, redirect_uri: callback, code_verifier: verifier,
      }),
    })
    if (!response.ok) return error(502, 'GitHub authorization is unavailable.')
    const token = (await response.json()).access_token
    if (!token) return error(403, 'GitHub authorization failed.')
    const user = await fetch('https://api.github.com/user', {
      redirect: 'manual', headers: { Authorization: 'Bearer ' + token, 'User-Agent': 'techtracer-editor' },
    })
    if (!user.ok) return error(502, 'GitHub identity check is unavailable.')
    if ((await user.json()).id !== owner) return error(403, 'Only the site owner can sign in.')
    return Response.json({ token }, { headers: { ...headers, 'Set-Cookie': cookie('', 0) } })
  } catch {
    return error(502, 'GitHub sign-in is unavailable.')
  }
}
