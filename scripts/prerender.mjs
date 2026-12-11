// Después de "vite build": genera el HTML ya renderizado de cada página
// (inicio + una por municipio) con su título, descripción, URL canónica y
// datos estructurados (schema.org), y escribe el sitemap con todas las URL.
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')
const SITE_URL = 'https://avicolanidus.com'

const { render, structuredData, pageMeta, CITY_PAGES } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

const template = await readFile(path.join(dist, 'index.html'), 'utf8')
if (!template.includes('<div id="root"></div>')) throw new Error('No se encontró <div id="root"></div> en dist/index.html')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Reemplaza una etiqueta que debe existir exactamente una vez. */
function swap(html, re, value, what) {
  const n = (html.match(new RegExp(re.source, 'g')) || []).length
  if (n !== 1) throw new Error(`Se esperaba 1 ${what} en index.html y hay ${n}`)
  return html.replace(re, value)
}

const routes = ['/', ...CITY_PAGES.map((p) => `/${p.slug}/`)]

for (const route of routes) {
  const meta = pageMeta(route)
  let html = template
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`, '<title>')
  html = swap(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(meta.description)}" />`, 'meta description')
  html = swap(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${meta.url}" />`, 'canonical')
  html = swap(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${meta.url}" />`, 'og:url')
  html = swap(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(meta.title)}" />`, 'og:title')
  html = swap(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(meta.description)}" />`, 'og:description')
  html = swap(html, /<meta name="geo.placename" content="[^"]*"\s*\/?>/, `<meta name="geo.placename" content="${esc(meta.place)}" />`, 'geo.placename')

  html = html.replace('<div id="root"></div>', `<div id="root">${render(route)}</div>`)
  const json = JSON.stringify(structuredData(route)).replace(/</g, '\\u003c')
  html = html.replace('<!--structured-data-->', `<script type="application/ld+json">${json}</script>`)

  const out = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route, 'index.html')
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, html)
  console.log(`✓ Pre-renderizado: ${path.relative(root, out)} (${(html.length / 1024).toFixed(1)} kB)`)
}

// Sitemap con todas las páginas públicas (el panel /admin-nidus/ no va).
const today = new Date().toISOString().slice(0, 10)
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes.map((r) => `  <url>\n    <loc>${SITE_URL}${r}</loc>\n    <lastmod>${today}</lastmod>\n  </url>\n`).join('') +
  '</urlset>\n'
await writeFile(path.join(dist, 'sitemap.xml'), sitemap)
console.log(`✓ Sitemap: ${routes.length} páginas`)

await rm(ssrDir, { recursive: true, force: true })
