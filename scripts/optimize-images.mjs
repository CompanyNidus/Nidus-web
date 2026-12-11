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
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.05_PM.jpeg', out: 'huevos-azules-y-rojos', widths: [640, 960], q: 48 },
  { in: 'WhatsApp Image 2026-09-08 at 3.48.35 PM.jpeg', out: 'cubeta-30-huevos', widths: [480] },
  { in: 'cubetas.jpeg', out: 'cubetas-por-mayor', widths: [480] },
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.10_PM.jpeg', out: 'bodega-nidus-mosquera', widths: [720, 1152], q: 40 },
  { in: 'WhatsApp_Image_2026-08-11_at_4.23.59_PM__1_.jpeg', out: 'bodega-pedidos-mayoristas', widths: [480], q: 52 },
  { in: 'WhatsApp_Image_2026-08-11_at_4.23.59_PM.jpeg', out: 'cuarto-de-almacenamiento', widths: [480], q: 52 },
  // Fondos (recortes): van detrás de texto con un velo, así que pesan poco.
  { in: 'WhatsApp_Image_2026-08-11_at_4.24.00_PM.jpeg', out: 'fondo-cubetas-de-huevos', widths: [640, 960, 1280], q: 50,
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

// Portada en AVIF (pesa mucho menos que WebP); el WebP queda de respaldo.
for (const w of [720, 1152]) {
  await sharp(src('WhatsApp_Image_2026-08-11_at_4.24.10_PM.jpeg'))
    .resize({ width: w, withoutEnlargement: true })
    .avif({ quality: 36, effort: 7 })
    .toFile(path.join(outDir, `bodega-nidus-mosquera-${w}.avif`))
  console.log(`✓ bodega-nidus-mosquera-${w}.avif`)
}

// Foto cuadrada de la bodega: la miniatura que Google pone junto al resultado.
await sharp(src('WhatsApp_Image_2026-08-11_at_4.24.10_PM.jpeg'))
  .resize(1200, 1200, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(path.join(publicDir, 'huevos-nidus-mosquera.jpg'))
console.log('✓ public/huevos-nidus-mosquera.jpg')

// Imagen para compartir en WhatsApp / Facebook / Google (1200×630)
await sharp(src('WhatsApp_Image_2026-08-11_at_4.24.10_PM.jpeg'))
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(path.join(publicDir, 'og-image.jpg'))
console.log('✓ public/og-image.jpg')

// Favicons e íconos de la app: ver scripts/icons.mjs (logo de marca 2026).
