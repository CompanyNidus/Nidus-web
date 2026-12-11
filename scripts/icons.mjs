// Genera favicon y los íconos de la app a partir del logo de marca
// (gallina dentro del huevo, crema sobre borgoña). Uso: node scripts/icons.mjs
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'

const BURGUNDY = '#6B0F1A'
const CREAM = '#F7F2E8'

const PATHS = [
  'M636 577C700 632 739 708 739 782C739 902 655 985 545 985C435 985 351 902 351 782C351 652 440 549 545 549C584 549 612 555 640 566',
  'M501 521L488 446C526 438 553 458 568 500L585 433C621 452 641 482 641 513C682 521 709 541 723 568L630 583',
  'M641 600C614 640 596 682 604 708C612 738 652 737 656 706C660 682 650 645 646 618',
  'M379 719C482 712 530 762 573 815C612 862 650 885 690 898',
  'M361 736C410 822 480 868 548 870C630 872 692 822 719 736',
]

/** Ícono cuadrado: fondo borgoña (redondeado o lleno) + marca en crema centrada. */
function svg({ stroke = 24, pad = 0.17, radius = 0.22 } = {}) {
  const S = 1000
  // Caja del logo: x 335–755 (420), y 420–1000 (580)
  const h = S * (1 - pad * 2)
  const k = h / 580
  const w = 420 * k
  const tx = (S - w) / 2 - 335 * k
  const ty = (S - h) / 2 - 420 * k
  const r = S * radius
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">
<defs><radialGradient id="g" cx="30%" cy="20%" r="95%"><stop offset="0" stop-color="#85172A"/><stop offset="1" stop-color="${BURGUNDY}"/></radialGradient></defs>
<rect width="${S}" height="${S}" rx="${r}" fill="url(#g)"/>
<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})" fill="none" stroke="${CREAM}" stroke-width="${stroke}" stroke-linejoin="miter">
${PATHS.map((d) => `<path d="${d}"/>`).join('\n')}
<circle cx="570" cy="605" r="${stroke * 0.85}" fill="${CREAM}" stroke="none"/>
</g></svg>`
}

// Favicon (pestaña): trazo más grueso para que se lea a 16–48 px.
const fav = svg({ stroke: 40, pad: 0.12, radius: 0.24 })
writeFileSync('public/favicon.svg', fav)

const png = (src, size) => sharp(Buffer.from(src)).resize(size, size).png({ compressionLevel: 9 }).toBuffer()

writeFileSync('public/favicon-48.png', await png(fav, 48))
// Íconos de app: fondo completo (iOS y Android aplican su propia máscara).
const app = svg({ stroke: 30, pad: 0.2, radius: 0 })
writeFileSync('public/apple-touch-icon.png', await png(app, 180))
writeFileSync('public/icon-512.png', await png(app, 512))

// favicon.ico con PNG embebidos (16, 32, 48)
const sizes = [16, 32, 48]
const imgs = await Promise.all(sizes.map((s) => png(fav, s)))
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = 6 + 16 * sizes.length
const dir = sizes.map((s, i) => {
  const e = Buffer.alloc(16)
  e.writeUInt8(s, 0)
  e.writeUInt8(s, 1)
  e.writeUInt8(0, 2)
  e.writeUInt8(0, 3)
  e.writeUInt16LE(1, 4)
  e.writeUInt16LE(32, 6)
  e.writeUInt32LE(imgs[i].length, 8)
  e.writeUInt32LE(offset, 12)
  offset += imgs[i].length
  return e
})
writeFileSync('public/favicon.ico', Buffer.concat([header, ...dir, ...imgs]))
console.log('Íconos generados')
