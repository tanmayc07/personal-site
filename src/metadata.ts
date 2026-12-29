export const pages = {
  home: {
    title: 'Tanmay Chaudhari | Computer Programmer',
    description: 'Explore Tanmay Chaudhari’s software projects, programming background, blog and contact links.',
  },
  about: {
    title: 'About | Tanmay Chaudhari',
    description: 'Learn about Tanmay Chaudhari’s education and experience with programming languages, web development and databases.',
  },
  projects: {
    title: 'Projects | Tanmay Chaudhari',
    description: 'Explore Tanmay Chaudhari’s projects in on-device dictation, automated invoice matching and version control.',
  },
  archives: {
    title: 'Blog archive | Tanmay Chaudhari',
    description: 'Find Tanmay Chaudhari’s blog posts on Mataroa.',
  },
}

export const base = import.meta.env.BASE_URL
export function pagePath(page: string) {
  return base + (page === 'home' ? '' : page + '/')
}
