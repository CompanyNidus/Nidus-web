// Genera los íconos de la app instalable a partir del logo: node scripts/iconos-app.mjs
import path from 'node:path'
import sharp from 'sharp'

const dir = path.resolve(import.meta.dirname, '..', 'panel')
const logo = (alto) => {
  const k = alto / 580, x = 256 - 210 * k, y = 256 - 290 * k
  return `<g transform="translate(${x} ${y}) scale(${k}) translate(-335 -420)" fill="none" stroke="#F7F2E8" stroke-width="26" stroke-linejoin="miter"><path d="M636 577C700 632 739 708 739 782C739 902 655 985 545 985C435 985 351 902 351 782C351 652 440 549 545 549C584 549 612 555 640 566"/><path d="M501 521L488 446C526 438 553 458 568 500L585 433C621 452 641 482 641 513C682 521 709 541 723 568L630 583"/><circle cx="570" cy="605" r="18" fill="#F7F2E8" stroke="none"/><path d="M641 600C614 640 596 682 604 708C612 738 652 737 656 706C660 682 650 645 646 618"/><path d="M379 719C482 712 530 762 573 815C612 862 650 885 690 898"/><path d="M361 736C410 822 480 868 548 870C630 872 692 822 719 736"/></g>`
}
const svg = (radio, alto) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><defs><radialGradient id="g" cx="100%" cy="0%" r="135%"><stop offset="0" stop-color="#C32A48"/><stop offset=".5" stop-color="#6B0F1A"/><stop offset="1" stop-color="#2A060C"/></radialGradient></defs><rect width="512" height="512" rx="${radio}" fill="url(#g)"/>${logo(alto)}</svg>`)

await sharp(svg(112, 372)).png().toFile(path.join(dir, 'icono-512.png'))
await sharp(svg(112, 372)).resize(192).png().toFile(path.join(dir, 'icono-192.png'))
// Android recorta los bordes del ícono con distintas formas: el logo va más pequeño y el fondo completo.
await sharp(svg(0, 290)).png().toFile(path.join(dir, 'icono-mascara-512.png'))
