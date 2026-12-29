import { stringify } from 'yaml'

export function serialize({ title, summary, published, body, postSha }, privateCopy) {
  const meta = { title, summary, published }
  if (privateCopy) {
    meta.draft = true
    if (postSha) meta.postSha = postSha
  }
  // Astro's YAML parser treats unquoted ISO dates as Date objects.
  const frontmatter = stringify(meta, { defaultStringType: 'QUOTE_DOUBLE', defaultKeyType: 'PLAIN' })
  return '---\n' + frontmatter + '---\n\n' + body.trimEnd() + '\n'
}
