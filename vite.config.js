import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { DEFAULT_SEO, injectHead } from './src/seo/seoData.js'

// index.html gets the brand-level title, description, social preview and
// schema.org tags from src/seo/seoData.js. Public pages replace them with their
// own (src/seo/Seo.jsx); `npm run build` also saves those pages as ready-made
// HTML for crawlers (scripts/prerender.mjs).
const seoDefaults = () => ({
  name: 'seo-defaults',
  transformIndexHtml: (html) => injectHead(html, DEFAULT_SEO),
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seoDefaults()],
})
