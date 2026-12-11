// Precios y promociones publicados desde el panel de administrador.
// Primero muestra lo guardado en el celular (instantáneo) y luego lo actualiza
// con lo último publicado. En el HTML pre-renderizado no hay precios: así no
// queda un precio viejo guardado en la página.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { EMPTY_CATALOG, fetchCatalog, readCachedCatalog, writeCachedCatalog, type Catalog, type Promo } from '@/data/catalog'
import { lineTotal, parseDeal } from '@/data/promos'

const Ctx = createContext<Catalog>(EMPTY_CATALOG)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>(EMPTY_CATALOG)

  useEffect(() => {
    const cached = readCachedCatalog()
    if (cached) setCatalog(cached)
    const ctrl = new AbortController()
    fetchCatalog(ctrl.signal)
      .then((c) => {
        setCatalog(c)
        writeCachedCatalog(c)
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [])

  return <Ctx.Provider value={catalog}>{children}</Ctx.Provider>
}

export function useCatalog() {
  const c = useContext(Ctx)
  const price = (id: string): number | null => c.prices[id] ?? null
  const promo = (id: string): Promo | null => {
    const p = c.promos[id]
    return p?.on && p.text.trim() ? p : null
  }
  return {
    price,
    promo,
    /** ¿Está agotado? `line`: «detal» (Para mi hogar) o «mayor» (Para mi negocio). */
    soldOut: (line: 'detal' | 'mayor', id: string) => c.soldOut[`${line}:${id}`] === true,
    /** Valor de `n` cubetas con la promoción ya aplicada (null si no hay precio publicado). */
    cost: (id: string, n: number) => {
      const unit = price(id)
      if (!unit) return null
      const pr = promo(id)
      const full = unit * n
      const total = lineTotal(unit, n, pr ? parseDeal(pr.text, unit) : null)
      return { unit, full, total, saving: full - total }
    },
  }
}
