// Genera versiones WebP livianas de las fotos y los íconos del sitio.
// Uso: npm run images   (se ejecuta una vez cuando cambian las fotos originales)
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const src = (f) => path.join(root, 'src/imports', f)
const outDir = path.join(root, 'src/assets/img')
const publicDir = path.join(root, 'public')

const photos = [
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.05_PM.jpeg', out: 'huevos-azules-y-rojos', widths: [640, 960] },
  { in: 'WhatsApp Image 2026-09-08 at 3.48.35 PM.jpeg', out: 'cubeta-30-huevos', widths: [480] },
  { in: 'cubetas.jpeg', out: 'cubetas-por-mayor', widths: [480] },
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.10_PM.jpeg', out: 'bodega-nidus-mosquera', widths: [720, 1152] },
  { in: 'WhatsApp_Image_2026-08-11_at_4.23.59_PM__1_.jpeg', out: 'bodega-pedidos-mayoristas', widths: [720] },
  { in: 'WhatsApp_Image_2026-08-11_at_4.23.59_PM.jpeg', out: 'cuarto-de-almacenamiento', widths: [720] },
  // Fondos (recortes): van detrás de texto con un velo, así que pesan poco.
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.00_PM.jpeg', out: 'fondo-cubetas-de-huevos', widths: [960, 1280], q: 55,
    crop: { left: 0, top: 330, width: 1280, height: 630 } },
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.00_PM.jpeg', out: 'fondo-cubetas-de-huevos-movil', widths: [660], q: 55,
    crop: { left: 300, top: 300, width: 660, height: 660 } },
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.00_PM.jpeg', out: 'fondo-bodega-mayoristas', widths: [1160], q: 50,
    crop: { left: 120, top: 130, width: 1160, height: 430 } },
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.05_PM.jpeg', out: 'fondo-huevos-campesinos', widths: [946], q: 55,
    crop: { left: 0, top: 520, width: 946, height: 760 } },
]

await mkdir(outDir, { recursive: true })

for (const p of photos) {
  for (const w of p.widths) {
    const file = path.join(outDir, `${p.out}-${w}.webp`)
    let img = sharp(src(p.in))
    if (p.crop) img = img.extract(p.crop)
    await img.resize({ width: w, withoutEnlargement: true }).webp({ quality: p.q ?? 60, effort: 6 }).toFile(file)
    console.log('✓', path.relative(root, file))
  }
}

// Imagen para compartir en WhatsApp / Facebook / Google (1200×630)
await sharp(src('WhatsApp_Image_2026-08-11_at_4.24.10_PM.jpeg'))
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(path.join(publicDir, 'og-image.jpg'))
console.log('✓ public/og-image.jpg')

// Favicon liviano a partir del logo de Nidus (gallina dentro del círculo)
const mark = (bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
${bg ? '<rect width="100" height="100" rx="22" fill="#FAF7F2"/>' : ''}
<g transform="translate(6 4) scale(0.86)" fill="none" stroke="#8B2E1A" stroke-linecap="round" stroke-linejoin="round">
<circle cx="50" cy="67" r="36" stroke-width="7"/>
<path d="M14 82C26 64 40 84 50 67C60 50 74 70 86 56" stroke-width="7"/>
<path d="M56 30C56 21 64 16 72 20C80 24 82 33 79 40C77 47 68 51 61 47C54 43 52 39 56 30Z" stroke-width="6"/>
<path d="M57 26C55 16 60 11 62 18C64 11 68 13 67 22" stroke-width="5"/>
<circle cx="72" cy="28" r="3" fill="#8B2E1A" stroke="none"/>
<path d="M80 34L89 37L80 41" stroke-width="5"/>
</g></svg>`

await writeFile(path.join(publicDir, 'favicon.svg'), mark(false))
await sharp(Buffer.from(mark(true))).resize(48, 48).png().toFile(path.join(publicDir, 'favicon-48.png'))
await sharp(Buffer.from(mark(true))).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'))
await sharp(Buffer.from(mark(true))).resize(512, 512).png().toFile(path.join(publicDir, 'icon-512.png'))
console.log('✓ favicons')
