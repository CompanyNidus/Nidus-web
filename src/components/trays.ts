// Cubetas reales de 30 huevos, una por tamaño (generadas con scripts/cutouts.mjs).
import t1 from '@/assets/img/cubeta-30-t1.webp'
import t2 from '@/assets/img/cubeta-30-t2.webp'
import t3 from '@/assets/img/cubeta-30-t3.webp'
import t4 from '@/assets/img/cubeta-30-t4.webp'
import t5 from '@/assets/img/cubeta-30-t5.webp'
import azul from '@/assets/img/cubeta-30-azul.webp'
import type { Product } from '@/site'

export const TRAYS: Record<number, string> = { 1: t1, 2: t2, 3: t3, 4: t4, 5: t5 }
export const TRAY_BLUE = azul
export const trayFor = (p: Pick<Product, 'shell' | 'sizeRank'>) => (p.shell === 'blue' ? azul : TRAYS[p.sizeRank])
