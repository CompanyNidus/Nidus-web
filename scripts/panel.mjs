// Después de "vite build --mode panel": deja en dist-panel/ el sitio completo
// del panel (admin.avicolanidus.com), listo para subir a Hostinger junto a la
// carpeta api/ del servidor.
import { createHash } from 'node:crypto'
import { copyFile, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'dist-panel')

await rename(path.join(out, 'panel', 'index.html'), path.join(out, 'index.html'))
await rm(path.join(out, 'panel'), { recursive: true })

for (const f of ['favicon.svg', 'favicon-48.png', 'favicon.ico', 'apple-touch-icon.png']) {
  await copyFile(path.join(root, 'public', f), path.join(out, f))
}

// App instalable: ficha, íconos y modo sin internet (con la lista de archivos de esta versión).
for (const f of ['manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'icono-mascara-512.png']) {
  await copyFile(path.join(root, 'panel', f), path.join(out, f))
}
const assets = (await readdir(path.join(out, 'assets'))).filter((f) => /\.(js|css|webp)$/.test(f) || /geist|bricolage|outfit-latin-wght|cinzel-latin-wght/.test(f)).sort()
const archivos = ['/', '/manifest.webmanifest', '/favicon.svg', '/icono-192.png', ...assets.map((f) => `/assets/${f}`)]
const version = 'nidus-' + createHash('sha256').update(assets.join() + (await readFile(path.join(out, 'index.html'), 'utf8'))).digest('hex').slice(0, 10)
const sw = await readFile(path.join(root, 'panel', 'sw.js'), 'utf8')
await writeFile(path.join(out, 'sw.js'), sw.replace('__VERSION__', version).replace('__ARCHIVOS__', JSON.stringify(archivos)))

// Es privado: que ningún buscador lo muestre.
await writeFile(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
await writeFile(
  path.join(out, '.htaccess'),
  [
    'Options -Indexes',
    'DirectoryIndex index.html',
    'AddType application/manifest+json .webmanifest',
    '<IfModule mod_headers.c>',
    '  <FilesMatch "^(sw\\.js|index\\.html|manifest\\.webmanifest)$">',
    '    Header set Cache-Control "no-cache"',
    '  </FilesMatch>',
    '  Header set X-Robots-Tag "noindex, nofollow"',
    '  Header set X-Frame-Options "DENY"',
    '</IfModule>',
    '<IfModule mod_rewrite.c>',
    '  RewriteEngine On',
    '  RewriteCond %{HTTPS} !=on',
    '  RewriteCond %{HTTP:X-Forwarded-Proto} !https',
    '  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]',
    '</IfModule>',
    '',
  ].join('\n'),
)
console.log('✓ Panel listo en dist-panel/')
