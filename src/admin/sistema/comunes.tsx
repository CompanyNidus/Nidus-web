// Piezas y cuentas que se repiten en varias pantallas.
import { useEffect, useState, type ReactNode } from 'react'
import { fetchCatalog, readCachedCatalog, writeCachedCatalog, EMPTY_CATALOG, type Catalog } from '@/data/catalog'
import { lineTotal, parseDeal } from '@/data/promos'
import { useDatos } from './datos'
import type { NombreIcono } from './iconos'
import { CUBETA, LOTES, OTRAS, PESADAS, SIN_PESAR, colorDe, cubetasTexto, diaDe, nombreItem, refDe, stockTotal, type Cliente, type Estado } from './motor'
import { ConHuevo, Contador, ElegirColor, Foto, Icono, Opciones, Tarjeta, diaCorto } from './ui'

// ─── Dinero escrito con puntos ──────────────────────────────────────────────

const puntos = (n: number) => (n ? new Intl.NumberFormat('es-CO').format(n) : '')
export function Dinero({ valor, onChange, etiqueta, grande, chico }: { valor: number; onChange: (n: number) => void; etiqueta?: string; grande?: boolean; chico?: boolean }) {
  return (
    <label className="block min-w-0">
      {etiqueta && !chico && <span className="mb-1.5 block text-[0.88rem] font-semibold">{etiqueta}</span>}
      <span className={`flex items-center rounded-[16px] bg-white shadow-[0_0_0_1px_#1b0e1014] focus-within:shadow-[inset_0_0_0_2.5px_var(--bo)] ${chico ? 'px-3' : 'px-4'}`}>
        <span className={`mr-1.5 font-semibold ${valor ? '' : 'text-[#8d7f81]'} ${grande ? 'text-[2.1rem]' : 'text-[1.05rem]'}`}>$</span>
        <input inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={puntos(valor)} placeholder="0" aria-label={etiqueta ?? 'Valor'}
          onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 11) || 0))}
          className={`w-full min-w-0 border-0 bg-transparent font-semibold outline-none placeholder:text-[#8d7f81] ${grande ? 'h-[76px] text-[2.1rem] tracking-[-0.04em]' : `${chico ? 'h-12' : 'h-[52px]'} text-[1.1rem] tracking-[-0.02em]`}`} />
      </span>
    </label>
  )
}

// ─── Cantidades: cubetas + huevos sueltos ───────────────────────────────────

/** Cantidad en huevos mostrada como «cubetas» y «huevos sueltos»; se puede escribir. */
export function CantidadHuevos({ huevos, onChange, max, etiqueta = '' }: { huevos: number; onChange: (h: number) => void; max?: number; etiqueta?: string }) {
  const c = Math.floor(huevos / CUBETA), h = huevos % CUBETA
  const poner = (nc: number, nh: number) => { const t = nc * CUBETA + nh; onChange(max != null ? Math.min(max, t) : t) }
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-3">
      <div><p className="mb-1.5 text-[0.86rem] text-(--se)">Cubetas</p><Contador valor={c} onChange={(n) => poner(n, h)} etiqueta={`${etiqueta} cubetas`.trim()} /></div>
      <div><p className="mb-1.5 text-[0.86rem] text-(--se)">Huevos sueltos</p><Contador valor={h} onChange={(n) => poner(c, n)} max={CUBETA - 1} etiqueta={`${etiqueta} huevos sueltos`.trim()} /></div>
    </div>
  )
}

/** Número de cubetas para mostrar en grande: 12 · 3,5 */
export const numCubetas = (huevos: number) => (Math.round((huevos / CUBETA) * 10) / 10).toLocaleString('es-CO')
export const conCubetas = (huevos: number) => { const n = numCubetas(huevos); return `${n} ${n === '1' ? 'cubeta' : 'cubetas'}` }

// ─── Qué se puede elegir ────────────────────────────────────────────────────

export type RefInfo = { id: string; nombre: string; color: boolean }
export const refsVenta = (conExtraJumbo: boolean): RefInfo[] => [
  ...PESADAS.filter((p) => conExtraJumbo || p.id !== 'XJ').map((p) => ({ id: p.id, nombre: p.nombre, color: true })),
  ...OTRAS.map((o) => ({ id: o.id, nombre: o.nombre, color: false })),
]
export const refsSinPesar: RefInfo[] = SIN_PESAR.map((s) => ({ id: s.id, nombre: s.nombre, color: false }))
/** Color con el que conviene empezar: rojo, salvo que solo haya decolorado. */
export const colorInicial = (hay?: Record<string, number>): 'R' | 'D' => {
  const tiene = (c: string) => Object.entries(hay ?? {}).some(([k, v]) => v > 0 && colorDe(k) === c)
  return !tiene('R') && tiene('D') ? 'D' : 'R'
}
/** Nombre sin el color: «AA.D» → «AA». */
export const nombreRef = (item: string) => PESADAS.find((p) => p.id === refDe(item))?.nombre ?? nombreItem(item)
export { cubetasTexto, nombreItem }

/**
 * Lista de referencias con foto y cantidad. Arriba se elige rojo o decolorado.
 * `valores` va por artículo en huevos (ej. «AA.R»). Con `unidad="huevos"` cada fila se abre para anotar cubetas y sueltos.
 */
export function SelectorItems({ refs, valores, onChange, hay, unidad = 'cubetas', nota }: { refs: RefInfo[]; valores: Record<string, number>; onChange: (v: Record<string, number>) => void; hay?: Record<string, number>; unidad?: 'cubetas' | 'huevos'; nota?: (item: string) => string }) {
  const [color, setColor] = useState<'R' | 'D'>(() => colorInicial(hay))
  const [abierta, setAbierta] = useState<string | null>(null)
  const poner = (item: string, h: number) => {
    const n = { ...valores }
    if (h > 0) n[item] = h
    else delete n[item]
    onChange(n)
  }
  const filas = refs.map((r) => ({ r, item: r.color ? `${r.id}.${color}` : r.id, otro: r.color ? `${r.id}.${color === 'R' ? 'D' : 'R'}` : null })).filter(({ item }) => !hay || (hay[item] ?? 0) > 0 || valores[item])
  return (
    <>
      {refs.some((r) => r.color) && <ElegirColor valor={color} onChange={setColor} />}
      <div className="sis-tarjeta px-4 py-1.5 2xl:grid 2xl:grid-cols-2 2xl:gap-x-9">
        {filas.map(({ r, item, otro }) => {
          const h = valores[item] ?? 0, disp = hay?.[item]
          const sub = [nota?.(item), disp != null && `Hay ${cubetasTexto(disp)}`, otro && valores[otro] ? `+ ${cubetasTexto(valores[otro])} ${color === 'R' ? 'decolorado' : 'rojo'}` : ''].filter(Boolean).join(' · ')
          const subCls = `mt-0.5 block text-[0.8rem] leading-snug ${hay && h > (disp ?? 0) ? 'font-semibold text-[#B3261E]' : 'text-(--se)'}`
          if (unidad === 'cubetas') return (
            <div key={item} className="flex items-center gap-3 border-b border-(--li) py-3 last:border-0">
              <Foto item={item} w={58} /><div className="min-w-0 flex-1"><p className="font-medium leading-tight">{r.nombre}</p>{sub && <p className={subCls}>{sub}</p>}</div>
              <Contador valor={Math.round(h / CUBETA)} onChange={(n) => poner(item, n * CUBETA)} etiqueta={nombreItem(item)} />
            </div>
          )
          const ab = abierta === item
          return (
            <div key={item} className="border-b border-(--li) py-3 last:border-0">
              <button type="button" aria-expanded={ab} onClick={() => setAbierta(ab ? null : item)} className="flex w-full items-center gap-3 text-left">
                <Foto item={item} w={58} /><span className="min-w-0 flex-1"><span className="block font-medium">{r.nombre}</span>{sub && <span className={subCls}>{sub}</span>}</span>
                <span className={`max-w-[42%] text-right text-[0.94rem] font-semibold ${h ? '' : 'text-(--bo)'}`}>{h ? cubetasTexto(h) : 'Anotar'}</span><Icono n={ab ? 'up' : 'down'} size={16} className="text-(--se)" />
              </button>
              {ab && <div className="pb-1 pt-3"><CantidadHuevos huevos={h} onChange={(n) => poner(item, n)} etiqueta={nombreItem(item)} /></div>}
            </div>
          )
        })}
        {!filas.length && <p className="py-6 text-center text-(--se)">No hay huevos {color === 'R' ? 'rojos' : 'decolorados'} aquí.</p>}
      </div>
    </>
  )
}

/** Resumen de lo elegido en una línea: «2 cubetas AA rojo, 1 cubeta B decolorado». */
export const resumenItems = (v: Record<string, number>) => Object.entries(v).filter(([, h]) => h > 0).map(([k, h]) => `${cubetasTexto(h)} ${nombreItem(k)}`).join(', ')
export const totalHuevos = (v: Record<string, number>) => Object.values(v).reduce((a, b) => a + b, 0)

/** Renglones «foto · referencia · color … cantidad» para los resúmenes. */
export function ListaItems({ items }: { items: { item: string; huevos: number; sub?: ReactNode; derecha?: ReactNode }[] }) {
  return (
    <div className="sis-tarjeta px-4 py-1.5">
      {items.map(({ item, huevos, sub, derecha }, i) => { const c = colorDe(item); return (
        <div key={i} className="flex items-center gap-3 border-b border-(--li) py-3 last:border-0">
          <Foto item={item} w={58} />
          <div className="min-w-0 flex-1"><p className="font-medium leading-tight">{nombreRef(item)}</p><p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[0.84rem] text-(--se)">{c && <ConHuevo c={c}>{c === 'R' ? 'Rojo' : 'Decolorado'}</ConHuevo>}{sub}</p></div>
          <b className="max-w-[45%] text-right font-semibold">{derecha ?? cubetasTexto(huevos)}</b>
        </div>) })}
    </div>
  )
}

/** Tres tarjetas con el color de cada lote. */
export function ElegirLote({ valor, onChange }: { valor: string; onChange: (l: string) => void }) {
  const { estado: s } = useDatos()
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {LOTES.map((l) => { const e = s.lotes[l.id]; return (
        <Tarjeta key={l.id} elegida={valor === l.id} onClick={() => onChange(l.id)} className="flex flex-col items-center !px-1.5 !py-3 text-center">
          <i className="mb-2 block h-7 w-7 rounded-lg" style={{ background: l.color }} /><span className="block text-[0.88rem] font-semibold">{l.nombre}</span>
          <span className="block text-[0.78rem] text-(--se)">{e?.abierto ? `${diaCorto(diaDe(e.desde))} · quedan ${Math.round(stockTotal(s, { lote: l.id }) / CUBETA)}` : 'Empieza hoy'}</span>
        </Tarjeta>) })}
    </div>
  )
}

// ─── Precios ────────────────────────────────────────────────────────────────

const IDS_PAGINA: Record<string, string> = { B: 'b', A: 'a', AA: 'aa', EX: 'ex', JU: 'jumbo', CM: 'criollo', CG: 'criollo' }

let cache: Catalog | null = null
/** Catálogo publicado en la página (precios y promociones al detal). */
export function useCatalogo(): Catalog {
  const [c, setC] = useState<Catalog>(() => (cache ??= readCachedCatalog()) ?? EMPTY_CATALOG)
  useEffect(() => {
    fetchCatalog().then((x) => { cache = x; setC(x); writeCachedCatalog(x) }).catch(() => {})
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

const BANCO: Record<string, [string, string, string]> = { Bancolombia: ['#FDDA24', '#2C2A29', 'B'], Nequi: ['#DA0081', '#fff', 'N'], Daviplata: ['#E1251B', '#fff', 'D'] }
/** Sello con el color del banco. */
export const SelloBanco = ({ banco, size = 34 }: { banco: string; size?: number }) => { const [f, t, l] = BANCO[banco] ?? ['#5B86E5', '#fff', banco[0]]; return <span aria-hidden className="grid shrink-0 place-items-center rounded-[11px] font-semibold shadow-[inset_0_1px_0_#ffffff73]" style={{ background: f, color: t, width: size, height: size }}>{l}</span> }
export function ElegirBanco({ banco, onBanco }: { banco: string; onBanco: (b: string) => void }) {
  return <div className="grid grid-cols-3 gap-2">{Object.keys(BANCO).map((b) => <button key={b} type="button" aria-pressed={banco === b} onClick={() => onBanco(b)} className={`btn-press flex flex-col items-center gap-1.5 rounded-2xl bg-white px-1 py-2.5 text-[0.82rem] font-medium ${banco === b ? 'shadow-[inset_0_0_0_2.5px_var(--bo)]' : 'shadow-[inset_0_0_0_1px_#1b0e1014]'}`}><SelloBanco banco={b} />{b}</button>)}</div>
}
export function Pago({ pago, banco, onPago, onBanco }: { pago: 'efectivo' | 'transferencia'; banco: string; onPago: (p: 'efectivo' | 'transferencia') => void; onBanco: (b: string) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <Opciones opciones={[{ id: 'efectivo', nombre: 'Efectivo', n: 'cash' }, { id: 'transferencia', nombre: 'Transferencia', n: 'bank' }]} valor={pago} onChange={onPago} />
      {pago === 'transferencia' && <ElegirBanco banco={banco} onBanco={onBanco} />}
    </div>
  )
}

/** Fecha u hora editable. */
export function CampoFecha({ valor, onChange, etiqueta, tipo = 'date' }: { valor: string; onChange: (v: string) => void; etiqueta: string; tipo?: 'date' | 'time' }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[0.88rem] font-semibold">{etiqueta}</span>
      <input type={tipo} value={valor} onChange={(e) => (tipo === 'time' || e.target.value) && onChange(e.target.value)} className="h-[52px] w-full min-w-0 appearance-none rounded-[16px] border-0 bg-white px-4 text-[1rem] shadow-[0_0_0_1px_#1b0e1014] outline-none focus:shadow-[inset_0_0_0_2.5px_var(--bo)]" />
    </label>
  )
}

/** Ícono de cada categoría de gasto. */
export const iconoGasto = (c: string): NombreIcono => {
  const t = c.toLowerCase()
  const r: [RegExp, NombreIcono][] = [[/gasolina|combust|acpm/, 'fuel'], [/empaque|bolsa|cubeta/, 'box'], [/arreglo|manten|llanta|repar/, 'wrench'], [/luz|servicio|energ|agua|gas\b/, 'bolt'], [/internet|tel|celular/, 'wifi'], [/arriendo|bodega/, 'building'], [/sueldo|n[oó]mina|emplead|salario/, 'users'], [/mercado|comida|restaur/, 'cart'], [/transporte|carro|peaje|moto/, 'truck'], [/impuesto|siigo|contad/, 'sheet'], [/casa|hogar/, 'house'], [/regalo|ocio/, 'gift'], [/aseo|basura/, 'trash']]
  return r.find(([x]) => x.test(t))?.[1] ?? 'receipt'
}

export const idNuevo = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
