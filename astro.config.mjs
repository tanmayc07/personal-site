import { defineConfig } from 'astro/config'

export default defineConfig({
  site: process.env.SITE_URL || 'https://techtracer.pages.dev',
  publicDir: './static',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
})
