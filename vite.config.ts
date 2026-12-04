import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { buildStructuredData, SEO } from './src/lib/seo.ts'

/**
 * URL pública del sitio, en este orden:
 *  1) VITE_SITE_URL (cuando tenga dominio propio, ej. https://rossinails.com.ar)
 *  2) La dirección de producción que Vercel informa al compilar
 *  3) localhost (desarrollo)
 */
function resolveSiteUrl(mode: string): string {
  const env = loadEnv(mode, process.cwd(), '')
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const url = env.VITE_SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:5173')
  return url.replace(/\/+$/, '')
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Completa index.html con datos de SEO y genera robots.txt y sitemap.xml. */
function seoPlugin(): Plugin {
  let siteUrl = ''
  return {
    name: 'book-nails-seo',
    configResolved(config) {
      siteUrl = resolveSiteUrl(config.mode)
    },
    transformIndexHtml(html) {
      const jsonLd = JSON.stringify(buildStructuredData(siteUrl)).replace(/</g, '\\u003c')
      return html
        .replaceAll('%SITE_URL%', siteUrl)
        .replaceAll('%SEO_TITLE%', escapeHtml(SEO.title))
        .replaceAll('%SEO_DESCRIPTION%', escapeHtml(SEO.description))
        .replaceAll('%SEO_KEYWORDS%', escapeHtml(SEO.keywords.join(', ')))
        .replaceAll('%SEO_CITY%', escapeHtml(SEO.city))
        .replaceAll('%SEO_REGION%', escapeHtml(SEO.region))
        .replace('<!-- %JSON_LD% -->', `<script type="application/ld+json">${jsonLd}</script>`)
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seoPlugin()],
})
