// Piezas y cuentas que se repiten en varias pantallas.
import { useEffect, useState } from 'react'
import { fetchCatalog, EMPTY_CATALOG, type Catalog } from '@/data/catalog'
import { lineTotal, parseDeal } from '@/data/promos'
import { CUBETA, OTRAS, PESADAS, SIN_PESAR, cubetasTexto, nombreItem, refDe, type Cliente, type Estado } from './motor'
import { Contador, Icono, Segmentos } from './ui'

// ─── Dinero escrito con puntos ──────────────────────────────────────────────

export function Dinero({ valor, onChange, etiqueta, grande = true }: { valor: number; onChange: (n: number) => void; etiqueta?: string; grande?: boolean }) {
  return (
    <label className="block">
      {etiqueta && <span className="mb-1 block px-1 text-[0.85rem] font-semibold text-[#4A3F41]">{etiqueta}</span>}
      <span className="flex items-center rounded-2xl bg-white px-4 shadow-[inset_0_0_0_1px_#6b0f1a22] focus-within:shadow-[inset_0_0_0_2.5px_#6B0F1A]">
        <span className="mr-1 text-[#9A8F8D]">$</span>
        <input
          inputMode="numeric"
          pattern="[0-9]*"
          value={valor ? new Intl.NumberFormat('es-CO').format(valor) : ''}
          placeholder="0"
          onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '') || 0))}
          className={`w-full border-0 bg-transparent font-semibold tracking-tight text-ink outline-none placeholder:text-[#C9BBB7] ${grande ? 'h-16 text-[1.8rem]' : 'h-13 text-[1.2rem]'}`}
        />
      </span>
    </label>
  )
}

// ─── Cantidades: cubetas + huevos sueltos ───────────────────────────────────

/** Cantidad en huevos mostrada como «cubetas» y «huevos sueltos»; se puede escribir. */
export function CantidadHuevos({ huevos, onChange, max, etiqueta }: { huevos: number; onChange: (h: number) => void; max?: number; etiqueta?: string }) {
  const c = Math.floor(huevos / CUBETA), h = huevos % CUBETA
  const poner = (nc: number, nh: number) => {
    const t = nc * CUBETA + nh
    onChange(max != null ? Math.min(max, t) : t)
  }
  return (
    <div className="grid grid-cols-2 gap-x-3">
      <div className="flex flex-col gap-1"><span className="px-1 text-[0.72rem] font-medium text-[#706264]">Cubetas</span><Contador valor={c} onChange={(n) => poner(n, h)} etiqueta={`${etiqueta ?? ''} cubetas`} pequeno /></div>
      <div className="flex flex-col gap-1"><span className="px-1 text-[0.72rem] font-medium text-[#706264]">Huevos sueltos</span><Contador valor={h} onChange={(n) => poner(c, Math.min(CUBETA - 1, n))} max={CUBETA - 1} etiqueta={`${etiqueta ?? ''} huevos sueltos`} pequeno /></div>
    </div>
  )
}

/** Cantidad solo en cubetas. */
export const CantidadCubetas = ({ cubetas, onChange, max, etiqueta }: { cubetas: number; onChange: (n: number) => void; max?: number; etiqueta?: string }) => (
  <Contador valor={cubetas} onChange={onChange} max={max} etiqueta={etiqueta} pequeno />
)

// ─── Qué se puede elegir ────────────────────────────────────────────────────

export type RefInfo = { id: string; nombre: string; color: boolean }
export const refsVenta = (conExtraJumbo: boolean): RefInfo[] => [
  ...PESADAS.filter((p) => conExtraJumbo || p.id !== 'XJ').map((p) => ({ id: p.id, nombre: p.nombre, color: true })),
  ...OTRAS.map((o) => ({ id: o.id, nombre: o.nombre, color: false })),
]
export const refsSinPesar: RefInfo[] = SIN_PESAR.map((s) => ({ id: s.id, nombre: s.nombre, color: false }))

/** Todas las claves de artículo que existen. */
export const TODOS_ITEMS = [
  ...PESADAS.flatMap((p) => [`${p.id}.R`, `${p.id}.D`]),
  ...OTRAS.map((o) => o.id),
  ...SIN_PESAR.map((s) => s.id),
]

/** Cuántas cubetas completas caben en n huevos (para mostrar «hay 3»). */
export const cubetasDe = (huevos: number) => Math.floor(huevos / CUBETA)
export { cubetasTexto, nombreItem }

/**
 * Lista de referencias con su cantidad. Las que tienen color muestran Rojo | Decolorado.
 * `valores` va por artículo en huevos (ej. «AA.R»).
 */
export function SelectorItems({ refs, valores, onChange, hay, unidad = 'huevos' }: { refs: RefInfo[]; valores: Record<string, number>; onChange: (v: Record<string, number>) => void; hay?: Record<string, number>; unidad?: 'cubetas' | 'huevos' }) {
  const poner = (item: string, h: number) => {
    const n = { ...valores }
    if (h > 0) n[item] = h
    else delete n[item]
    onChange(n)
  }
  const fila = (item: string, titulo: string, sub?: string) => {
    const h = valores[item] ?? 0
    const disp = hay?.[item]
    return (
      <div key={item} className="flex flex-col gap-2 py-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-semibold">{titulo}</span>
          {disp != null && <span className={`text-[0.78rem] ${h > disp ? 'font-semibold text-[#B3261E]' : 'text-[#706264]'}`}>hay {cubetasTexto(disp)}</span>}
          {sub && <span className="text-[0.78rem] text-[#706264]">{sub}</span>}
        </div>
        {unidad === 'cubetas' ? <CantidadCubetas cubetas={Math.round(h / CUBETA)} onChange={(n) => poner(item, n * CUBETA)} etiqueta={titulo} /> : <CantidadHuevos huevos={h} onChange={(n) => poner(item, n)} etiqueta={titulo} />}
      </div>
    )
  }
  return (
    <div className="divide-y divide-[#F0EAE5]">
      {refs.map((r) =>
        r.color ? (
          <div key={r.id} className="py-2.5">
            <p className="font-semibold">{r.nombre}</p>
            <div className="-mt-1 divide-y divide-[#F7F1EC]">
              {fila(`${r.id}.R`, 'Rojo')}
              {fila(`${r.id}.D`, 'Decolorado')}
            </div>
          </div>
        ) : (
          fila(r.id, r.nombre)
        ),
      )}
    </div>
  )
}

/** Resumen de lo elegido en una línea: «2 cubetas AA rojo, 1 cubeta B decolorado». */
export const resumenItems = (v: Record<string, number>) =>
  Object.entries(v).filter(([, h]) => h > 0).map(([k, h]) => `${cubetasTexto(h)} ${nombreItem(k)}`).join(', ')
export const totalHuevos = (v: Record<string, number>) => Object.values(v).reduce((a, b) => a + b, 0)

// ─── Precios ────────────────────────────────────────────────────────────────

const IDS_PAGINA: Record<string, string> = { B: 'b', A: 'a', AA: 'aa', EX: 'ex', JU: 'jumbo', CM: 'criollo', CG: 'criollo' }

let cache: Catalog | null = null
/** Catálogo publicado en la página (precios y promociones al detal). */
export function useCatalogo(): Catalog {
  const [c, setC] = useState<Catalog>(cache ?? EMPTY_CATALOG)
  useEffect(() => {
    fetchCatalog().then((x) => { cache = x; setC(x) }).catch(() => {})
  }, [])
  return c
}

/** Precio de una cubeta al detal. 0 si todavía no tiene precio. */
export function precioDetal(item: string, cat: Catalog, s: Estado): number {
  const ref = refDe(item)
  const id = IDS_PAGINA[ref]
  return (id ? cat.prices[id] : null) ?? s.preciosDetal[ref] ?? 0
}

/** Total de una línea al detal: aplica la promoción publicada si la hay. */
export function totalDetal(item: string, huevos: number, cat: Catalog, s: Estado): { total: number; unit: number; promo?: string } {
  const unit = precioDetal(item, cat, s)
  const id = IDS_PAGINA[refDe(item)]
  const p = id ? cat.promos[id] : undefined
  const deal = p?.on && p.text ? parseDeal(p.text, unit) : null
  const cub = huevos / CUBETA
  // La promoción solo se aplica a cubetas completas; los huevos sueltos van al precio normal.
  const enteras = Math.floor(cub)
  const sueltos = huevos - enteras * CUBETA
  const total = lineTotal(unit, enteras, deal) + Math.round((unit * sueltos) / CUBETA)
  return { total: Math.round(total), unit, promo: deal ? p?.text : undefined }
}

/** Precio por cubeta para una venta por mayor: el del cliente si lo tiene, si no el general. */
export function precioMayor(item: string, cliente: Cliente | undefined, s: Estado): number {
  const k = item.startsWith('SP.') ? item : refDe(item)
  return cliente?.precios?.[k] ?? s.preciosMayor[k] ?? 0
}

export const totalPorCubetas = (unit: number, huevos: number) => Math.round((unit * huevos) / CUBETA)

// ─── Bloques de formularios ─────────────────────────────────────────────────

export function Pago({ pago, banco, onPago, onBanco }: { pago: 'efectivo' | 'transferencia'; banco: string; onPago: (p: 'efectivo' | 'transferencia') => void; onBanco: (b: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Segmentos opciones={[{ id: 'efectivo', nombre: 'Efectivo' }, { id: 'transferencia', nombre: 'Transferencia' }]} valor={pago} onChange={onPago} />
      {pago === 'transferencia' && (
        <div className="flex gap-2">
          {['Bancolombia', 'Nequi', 'Daviplata'].map((b) => (
            <button key={b} type="button" onClick={() => onBanco(b)} className={`btn-press flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl text-[0.9rem] font-semibold ${banco === b ? 'bg-terra text-white' : 'bg-white text-[#4A3F41] shadow-[inset_0_0_0_1px_#6b0f1a22]'}`}>
              {banco === b && <Icono n="check" size={16} />}{b}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Fecha editable (por defecto hoy). */
export function CampoFecha({ valor, onChange, etiqueta }: { valor: string; onChange: (v: string) => void; etiqueta: string }) {
  return (
    <label className="block">
      <span className="mb-1 block px-1 text-[0.85rem] font-semibold text-[#4A3F41]">{etiqueta}</span>
      <input type="date" value={valor} onChange={(e) => e.target.value && onChange(e.target.value)} className="h-13 w-full rounded-2xl border-0 bg-white px-4 text-[1.02rem] font-medium text-ink shadow-[inset_0_0_0_1px_#6b0f1a22] outline-none focus:shadow-[inset_0_0_0_2.5px_#6B0F1A]" />
    </label>
  )
}

export const idNuevo = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
