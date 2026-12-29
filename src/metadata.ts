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
  blog: {
    title: 'Blog | Tanmay Chaudhari',
    description: 'Notes on building software, learning new tools and contributing to open source.',
  },
  archives: {
    title: 'Blog archive | Tanmay Chaudhari',
    description: 'Browse Tanmay Chaudhari’s posts by year.',
  },
}

export const base = import.meta.env.BASE_URL
export function pagePath(page: string) {
  return base + (page === 'home' ? '' : page + '/')
}
