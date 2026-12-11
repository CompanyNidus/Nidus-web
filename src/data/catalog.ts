// Precios y promociones de los productos «Para mi hogar».
// Se editan en el panel de administrador y se guardan en Firestore
// (documento site/catalog). La página los lee al abrirse.
import { FIREBASE, firebaseReady } from '@/firebase-config'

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
  updatedAt?: string
}

export const EMPTY_CATALOG: Catalog = { prices: {}, promos: {} }

export const DEFAULT_PROMO: Promo = {
  on: false,
  text: '',
  theme: 'dorado',
  font: 'elegante',
  upper: false,
  icon: 'destello',
  shine: true,
}

export const docUrl = () =>
  `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/site/catalog`

/** Convierte lo guardado en Firestore a un catálogo válido (tolera datos viejos o incompletos). */
export function parseCatalog(raw: unknown): Catalog {
  const c = (raw && typeof raw === 'object' ? raw : {}) as Partial<Catalog>
  const prices: Catalog['prices'] = {}
  for (const [k, v] of Object.entries(c.prices ?? {})) prices[k] = typeof v === 'number' && v > 0 ? Math.round(v) : null
  const promos: Catalog['promos'] = {}
  for (const [k, v] of Object.entries(c.promos ?? {})) promos[k] = { ...DEFAULT_PROMO, ...(v as Partial<Promo>) }
  return { prices, promos, updatedAt: c.updatedAt }
}

/** Lee el catálogo publicado (lectura pública, sin iniciar sesión). */
export async function fetchCatalog(signal?: AbortSignal): Promise<Catalog | null> {
  if (!firebaseReady()) return null
  const res = await fetch(`${docUrl()}?key=${FIREBASE.apiKey}`, { signal, cache: 'no-store' })
  if (res.status === 404) return EMPTY_CATALOG
  if (!res.ok) throw new Error(`Firestore ${res.status}`)
  const json = await res.json()
  const data = json?.fields?.data?.stringValue
  return parseCatalog(data ? JSON.parse(data) : {})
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
