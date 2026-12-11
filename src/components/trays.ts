// Cubetas reales de 30 huevos, una por tamaño (generadas con scripts/cutouts.mjs).
import t1 from '@/assets/img/cubeta-30-t1.webp'
import t2 from '@/assets/img/cubeta-30-t2.webp'
import t3 from '@/assets/img/cubeta-30-t3.webp'
import t4 from '@/assets/img/cubeta-30-t4.webp'
import t5 from '@/assets/img/cubeta-30-t5.webp'
import criollo from '@/assets/img/cubeta-30-azul.webp'
import decolorado from '@/assets/img/cubeta-30-decolorado.webp'
import type { Product } from '@/site'

export const TRAYS: Record<number, string> = { 1: t1, 2: t2, 3: t3, 4: t4, 5: t5 }
export const TRAY_CRIOLLO = criollo
export const TRAY_DECOLORADO = decolorado

// Algunas referencias tienen su propia foto (criollo, semicriollo, pack surtido).
const BY_ID: Record<string, string> = { semicriollo: decolorado, pack: t4 }

export const trayFor = (p: Pick<Product, 'shell' | 'sizeRank'> & { id?: string }) =>
  (p.id && BY_ID[p.id]) || (p.shell === 'blue' ? criollo : TRAYS[p.sizeRank])

export const ALL_TRAYS = [...Object.values(TRAYS), criollo, decolorado]
