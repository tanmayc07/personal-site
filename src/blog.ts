import { getCollection } from 'astro:content'

export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft)
  const today = new Date().toISOString().slice(0, 10)
  for (const post of posts) {
    if (!post.data.draft && post.data.published > today) throw new Error(`Future date on ${post.id}. Mark it as a draft.`)
  }
  return posts.sort((a, b) => b.data.published.localeCompare(a.data.published) || a.id.localeCompare(b.id))
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
}
