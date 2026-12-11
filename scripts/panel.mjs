// Después de "vite build --mode panel": deja en dist-panel/ el sitio completo
// del panel (admin.avicolanidus.com), listo para subir a Hostinger junto a la
// carpeta api/ del servidor.
import { copyFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'dist-panel')

await rename(path.join(out, 'panel', 'index.html'), path.join(out, 'index.html'))
await rm(path.join(out, 'panel'), { recursive: true })

for (const f of ['favicon.svg', 'favicon-48.png', 'favicon.ico', 'apple-touch-icon.png']) {
  await copyFile(path.join(root, 'public', f), path.join(out, f))
}

// Es privado: que ningún buscador lo muestre.
await writeFile(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
await writeFile(
  path.join(out, '.htaccess'),
  [
    'Options -Indexes',
    'DirectoryIndex index.html',
    '<IfModule mod_headers.c>',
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
