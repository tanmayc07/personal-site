import { defineConfig } from 'astro/config'

export default defineConfig({
  publicDir: './static',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
})
