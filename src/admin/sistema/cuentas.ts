// Cuentas, textos e imágenes que se usan en varias pantallas.
import { useSyncExternalStore } from 'react'
import { EMPTY_CATALOG, fetchCatalog, readCachedCatalog, writeCachedCatalog, type Catalog } from '@/data/catalog'
import { lineTotal, parseDeal } from '@/data/promos'
import type { NombreIcono } from './iconos'
import { CUBETA, OTRAS, PESADAS, SIN_PESAR, colorDe, diaSemana, hoy, moneda, nombreItem, refDe, sumarDias, ubicacion, type Cliente, type Domicilio, type Estado } from './motor'
import imgA from './img/A.webp'
import imgAA from './img/AA.webp'
import imgB from './img/B.webp'
import imgCriollo from './img/Criollo.webp'
import imgDecolorado from './img/Decolorado.webp'
import imgExtra from './img/Extra.webp'
import imgJumbo from './img/Jumbo.webp'
import b100 from './img/b100.webp'
import b50 from './img/b50.webp'
import b20 from './img/b20.webp'
import b10 from './img/b10.webp'
import b5 from './img/b5.webp'
import b2 from './img/b2.webp'

export { default as portada } from './img/portada.webp'
export const $m = moneda

// ─── Referencias ────────────────────────────────────────────────────────────

const FOTOS: Record<string, string> = { B: imgB, A: imgA, AA: imgAA, EX: imgExtra, JU: imgJumbo, XJ: imgJumbo, PIC: imgA, CM: imgCriollo, CG: imgCriollo, CP: imgCriollo, 'SP.MAN': imgAA, 'SP.DEC': imgDecolorado, 'SP.CRI': imgCriollo }
export const foto = (item: string) => (colorDe(item) === 'D' ? imgDecolorado : FOTOS[refDe(item)] ?? imgAA)
/** «AA.D» → «AA». */
export const nombreRef = (item: string) => PESADAS.find((p) => p.id === refDe(item))?.nombre ?? nombreItem(item)
/** Las referencias se ven por grupos, para que la lista siempre sea corta. */
export const GRUPOS = [
  { nombre: 'Rojo', items: PESADAS.map((p) => `${p.id}.R`) },
  { nombre: 'Decolorado', items: PESADAS.map((p) => `${p.id}.D`) },
  { nombre: 'Criollo y picado', items: OTRAS.map((o) => o.id as string) },
  { nombre: 'Sin pesar', items: SIN_PESAR.map((o) => o.id as string) },
]
/** Lo que puede salir de cada grupo al pesarlo: nada más. */
export const SALE: Record<string, { refs: string[]; picado: string; nombre: string }> = {
  'SP.MAN': { refs: ['B.R', 'A.R', 'AA.R', 'EX.R', 'JU.R', 'XJ.R'], picado: 'PIC', nombre: 'huevo rojo' },
  'SP.DEC': { refs: ['B.D', 'A.D', 'AA.D', 'EX.D', 'JU.D'], picado: 'PIC', nombre: 'decolorado' },
  'SP.CRI': { refs: ['CM', 'CG'], picado: 'CP', nombre: 'criollo' },
}
export const MAYOR = [...SIN_PESAR.map((x) => x.id as string), 'B', 'A', 'AA']
export const nombreMayor = (k: string) => nombreRef(k)

// ─── Cantidades ─────────────────────────────────────────────────────────────

/** Huevos en número de cubetas: 360 → «12», 75 → «2,5». */
export const nc = (h: number) => (Math.round((h / CUBETA) * 10) / 10).toLocaleString('es-CO')
export const cub = (h: number) => { const n = nc(h); return `${n} ${n === '1' ? 'cubeta' : 'cubetas'}` }
export const suma = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0)
export const pl = (n: number, uno: string, varios: string) => `${n.toLocaleString('es-CO')} ${n === 1 ? uno : varios}`
export const idNuevo = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

// ─── Fechas ─────────────────────────────────────────────────────────────────

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
export const may = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
export const mesSolo = (mes: string) => MESES[Number(mes.slice(5, 7)) - 1]
export const nDia = (d: string) => Number(d.slice(8))
/** «martes 22» */
export const diaC = (d: string) => `${DIAS[diaSemana(d)]} ${nDia(d)}`
/** «martes 22 de diciembre» */
export const diaL = (d: string) => `${diaC(d)} de ${mesSolo(d)}`
export const fechaL = (d: string) => `${nDia(d)} de ${mesSolo(d)}`
export const hora = (ms: number) => new Date(ms).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' })
export const hora12 = (h?: string) => { if (!h) return ''; const [a, b] = h.split(':').map(Number); return `${a % 12 || 12}:${String(b || 0).padStart(2, '0')} ${a < 12 ? 'a. m.' : 'p. m.'}` }
/** «Hoy», «Mañana», «Ayer» o «Martes 22» (con el mes si está lejos). */
export const cuando = (d: string) => { const h = hoy(); return d === h ? 'Hoy' : d === sumarDias(h, 1) ? 'Mañana' : d === sumarDias(h, -1) ? 'Ayer' : may(Math.abs((Date.parse(d) - Date.parse(h)) / 864e5) < 12 ? diaC(d) : diaL(d)) }
export const haceDias = (d: string) => { const n = Math.round((Date.parse(hoy()) - Date.parse(d)) / 864e5); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días` }

// ─── Precios al detal (los mismos de la página) ─────────────────────────────

/** Cada referencia del sistema y su producto en avicolanidus.com. */
export const EN_PAGINA: Record<string, string> = { B: 'b', A: 'a', AA: 'aa', EX: 'ex', JU: 'jumbo', CM: 'criollo' }
let cat: Catalog = readCachedCatalog() ?? EMPTY_CATALOG
let pedido = false
const oyen = new Set<() => void>()
export const ponerCatalogo = (c: Catalog) => { cat = c; writeCachedCatalog(c); oyen.forEach((f) => f()) }
export const traerCatalogo = () => fetchCatalog().then((c) => { ponerCatalogo(c); return c })
export function useCatalogo(): Catalog {
  return useSyncExternalStore((f) => { oyen.add(f); if (!pedido) { pedido = true; traerCatalogo().catch(() => { pedido = false }) } return () => { oyen.delete(f) } }, () => cat, () => cat)
}
/** Precio de una cubeta al detal. 0 si todavía no tiene. El criollo grande usa el del criollo mientras no tenga el suyo. */
export function precioDetal(item: string, c: Catalog, s: Estado): number {
  const ref = refDe(item), id = EN_PAGINA[ref]
  return (id ? c.prices[id] : null) ?? s.preciosDetal[ref] ?? (ref === 'CG' ? c.prices.criollo : null) ?? 0
}
export function promoDe(item: string, c: Catalog, s: Estado) {
  const p = c.promos[EN_PAGINA[refDe(item)] ?? '']
  return p?.on && p.text ? parseDeal(p.text, precioDetal(item, c, s)) : null
}
/** Total de varias cubetas al detal, con la promoción publicada. */
export const totalDetal = (item: string, cubetas: number, c: Catalog, s: Estado) => Math.round(lineTotal(precioDetal(item, c, s), Math.floor(cubetas), promoDe(item, c, s)) + (cubetas % 1) * precioDetal(item, c, s))
/** Por mayor: el precio del cliente si tiene uno propio; si no, el general. */
export const precioMayor = (k: string, cli: Cliente | undefined, s: Estado) => cli?.precios?.[k] ?? s.preciosMayor[k] ?? 0

// ─── Domicilios y clientes ──────────────────────────────────────────────────

export const totalPedido = (d: Domicilio, c: Catalog, s: Estado) => d.lineas.reduce((a, l) => a + totalDetal(l.item, l.cubetas, c, s), 0)
export const cubPedido = (d: Domicilio) => d.lineas.reduce((a, l) => a + l.cubetas, 0)
export const textoPedido = (d: Domicilio) => d.lineas.map((l) => `${l.cubetas} ${nombreItem(l.item)}`).join(', ')
/** «Cerezo, torre 4, apto 302». */
export function direccionDe(c: Cliente | undefined): string {
  if (!c) return 'Sin datos'
  const u = ubicacion(c)
  if (u.casa) return [u.titulo, u.sub].filter(Boolean).join(', ')
  if (u.falta) return c.tel || 'Falta el conjunto'
  return [c.conjunto, c.torre && `torre ${c.torre}`, c.apto && `apto ${c.apto}`].filter(Boolean).join(', ')
}
export const linkWhatsApp = (tel: string | undefined, texto = '') => `https://wa.me/${(tel ?? '').replace(/\D/g, '').replace(/^(\d{10})$/, '57$1')}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
export const linkMapa = (c: Cliente | undefined) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((c?.vivienda === 'casa' ? [c.direccion, c.barrio, c.municipio] : [c?.conjunto, c?.municipio]).filter(Boolean).join(', ') || ubicacion(c).titulo)}`
export const pilaNombre = (n: string) => n.trim().split(/\s+/)[0] ?? ''

// ─── Gastos ─────────────────────────────────────────────────────────────────

export const CATEGORIAS: Record<'caja' | 'fijo' | 'variable' | 'personal', [NombreIcono, string][]> = {
  caja: [['fuel', 'Gasolina'], ['box', 'Empaques'], ['trash', 'Aseo'], ['wrench', 'Arreglos'], ['cart', 'Tienda'], ['plus', 'Otro']],
  fijo: [['home', 'Arriendo'], ['bolt', 'Luz'], ['wifi', 'Internet'], ['users', 'Nómina'], ['phone', 'Celular'], ['plus', 'Otro']],
  variable: [['truck', 'Flete'], ['star', 'Publicidad'], ['wrench', 'Arreglos'], ['box', 'Empaques'], ['sheet', 'Trámites'], ['plus', 'Otro']],
  personal: [['cart', 'Mercado'], ['home', 'Casa'], ['truck', 'Transporte'], ['plus', 'Salud'], ['gift', 'Regalos'], ['tag', 'Otro']],
}
export const iconoGasto = (c: string): NombreIcono => {
  const r: [RegExp, NombreIcono][] = [[/gasolina|combust|acpm/, 'fuel'], [/empaque|bolsa|cubeta/, 'box'], [/arreglo|manten|llanta|repar/, 'wrench'], [/luz|servicio|energ|agua|gas\b/, 'bolt'], [/internet/, 'wifi'], [/tel|celular/, 'phone'], [/arriendo|bodega|casa|hogar/, 'home'], [/sueldo|n[oó]mina|emplead|salario/, 'users'], [/mercado|comida|restaur|tienda/, 'cart'], [/transporte|carro|peaje|moto|flete/, 'truck'], [/impuesto|siigo|contad|tr[aá]mite/, 'sheet'], [/regalo|ocio/, 'gift'], [/aseo|basura/, 'trash'], [/publicidad|volante/, 'star'], [/salud|medic/, 'plus']]
  return r.find(([x]) => x.test(c.toLowerCase()))?.[1] ?? 'receipt'
}

// ─── Billetes ───────────────────────────────────────────────────────────────

/** Imágenes oficiales de muestra del Banco de la República. */
export const BILLETES: [number, string][] = [[100000, b100], [50000, b50], [20000, b20], [10000, b10], [5000, b5], [2000, b2]]
