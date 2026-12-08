// Después de "vite build": mete el HTML ya renderizado y los datos
// estructurados (schema.org) dentro de dist/index.html.
import { readFile, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')

const { render, structuredData } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

const file = path.join(dist, 'index.html')
let html = await readFile(file, 'utf8')

const appHtml = render()
if (!html.includes('<div id="root"></div>')) throw new Error('No se encontró <div id="root"></div> en dist/index.html')
html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

const json = JSON.stringify(structuredData()).replace(/</g, '\\u003c')
html = html.replace('<!--structured-data-->', `<script type="application/ld+json">${json}</script>`)

await writeFile(file, html)
await rm(ssrDir, { recursive: true, force: true })

console.log(`✓ Pre-renderizado: dist/index.html (${(html.length / 1024).toFixed(1)} kB)`)
