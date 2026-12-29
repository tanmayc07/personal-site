import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const blog = defineCollection({
  loader: glob({
    base: './src/content/blog',
    pattern: '*.md',
    generateId: ({ entry }) => {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(entry)) {
        throw new Error(`Use a lowercase, hyphenated filename for ${entry}`)
      }
      return entry.slice(0, -3)
    },
  }),
  schema: z.object({
    title: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    published: z.iso.date(),
    draft: z.boolean().default(false),
  }),
})

export const collections = { blog }
