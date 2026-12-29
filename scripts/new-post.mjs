import { writeFileSync } from 'node:fs'

const slug = process.argv[2]
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run post -- my-post-title')
  process.exit(1)
}

const path = `src/content/blog/${slug}.md`
writeFileSync(path, `---
title: "${slug.replaceAll('-', ' ')}"
summary: "Add a one-sentence summary."
published: "${new Date().toISOString().slice(0, 10)}"
draft: true
---

Write your post here.
`, { flag: 'wx' })
console.log(`Created ${path}. Run npm run dev and open /blog/${slug}/ to preview.`)
