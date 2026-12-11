// Precios y promociones de «Para mi hogar» y productos agotados de las dos líneas.
// Se editan en el panel de administrador y se guardan en la base de datos de
// Hostinger. La página los lee al abrirse.
import { API_URL } from '@/api-config'

export type PromoTheme = 'borgona' | 'dorado' | 'rojo' | 'verde' | 'negro' | 'crema'
export type PromoFont = 'elegante' | 'moderna' | 'clasica'
export type PromoIcon = 'none' | 'fuego' | 'estrella' | 'destello' | 'etiqueta' | 'regalo'

export type Promo = {
  on: boolean
  text: string // se muestra tal cual se escribió
  theme: PromoTheme
  font: PromoFont
  upper: boolean
  icon: PromoIcon
  shine: boolean
}

export type Catalog = {
  prices: Record<string, number | null>
  promos: Record<string, Promo>
  /** Productos agotados. Clave «detal:aa» (Para mi hogar) o «mayor:aa» (Para mi negocio). */
  soldOut: Record<string, boolean>
  updatedAt?: string
}

export const EMPTY_CATALOG: Catalog = { prices: {}, promos: {}, soldOut: {} }

export const DEFAULT_PROMO: Promo = {
  on: false,
  text: '',
  theme: 'dorado',
  font: 'elegante',
  upper: false,
  icon: 'destello',
  shine: true,
}

/** Convierte lo guardado en la base de datos a un catálogo válido (tolera datos viejos o incompletos). */
export function parseCatalog(raw: unknown): Catalog {
  const c = (raw && typeof raw === 'object' ? raw : {}) as Partial<Catalog>
  const prices: Catalog['prices'] = {}
  for (const [k, v] of Object.entries(c.prices ?? {})) prices[k] = typeof v === 'number' && v > 0 ? Math.round(v) : null
  const promos: Catalog['promos'] = {}
  for (const [k, v] of Object.entries(c.promos ?? {})) promos[k] = { ...DEFAULT_PROMO, ...(v as Partial<Promo>) }
  const soldOut: Catalog['soldOut'] = {}
  for (const [k, v] of Object.entries(c.soldOut ?? {})) if (v === true) soldOut[k] = true
  return { prices, promos, soldOut, updatedAt: c.updatedAt }
}

/** Lee el catálogo publicado (lectura pública, sin iniciar sesión). */
export async function fetchCatalog(signal?: AbortSignal): Promise<Catalog> {
  const res = await fetch(`${API_URL}?r=catalog`, { signal, cache: 'no-store' })
  if (!res.ok) throw new Error(`Catálogo ${res.status}`)
  const json = await res.json()
  return parseCatalog(json?.catalog ?? {})
}

const CACHE = 'nidus-catalog-v1'

export function readCachedCatalog(): Catalog | null {
  try {
    const s = localStorage.getItem(CACHE)
    return s ? parseCatalog(JSON.parse(s)) : null
  } catch {
    return null
  }
}

export function writeCachedCatalog(c: Catalog) {
  try {
    localStorage.setItem(CACHE, JSON.stringify(c))
  } catch {
    /* modo privado: no pasa nada */
  }
}

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
/** 18500 → "$ 18.500" */
export const money = (n: number) => COP.format(n).replace(/\s/g, ' ')
