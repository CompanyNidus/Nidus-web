// Carrito de pedido → se envía como mensaje de WhatsApp.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MIN_HOGAR, RETAIL, SITE, WHOLESALE, ZONES, waLink, WA_GENERAL, wholesaleMin, type Product } from '@/site'
import Contraentrega from './Contraentrega'
import { GOOGLE_COUNT, GOOGLE_RATING, ratingText } from '@/data/reviews'
import { IconArrow, IconBag, IconCheck, IconClose, IconMinus, IconPin, IconPlus, IconInstagram, IconStar, IconTikTok, IconWhatsApp, IconTruck } from './Icons'
import { trayFor } from './trays'
import { useCatalog } from './CatalogContext'
import { money } from '@/data/catalog'
import { orderMessage } from '@/data/mensajes'

export type Line = 'detal' | 'mayor'
type Key = `${Line}:${string}`
type Toast = { id: number; text: string } | null

type CartCtx = {
  qty: (line: Line, id: string) => number
  add: (line: Line, p: Product, n?: number) => void
  remove: (line: Line, p: Product) => void
  clear: (line: Line, p: Product) => void
  count: number
  open: boolean
  setOpen: (v: boolean) => void
  zone: string
  setZone: (z: string) => void
  toast: Toast
}

const Ctx = createContext<CartCtx | null>(null)

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart fuera de CartProvider')
  return c
}

export const plural = (n: number) => `${n} ${n === 1 ? 'cubeta' : 'cubetas'}`

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<Key, number>>({})
  const [open, setOpen] = useState(false)
  const [zone, setZone] = useState('')
  const [toast, setToast] = useState<Toast>(null)

  const value = useMemo<CartCtx>(() => {
    const qty = (line: Line, id: string) => items[`${line}:${id}`] ?? 0
    return {
      qty,
      add: (line, p, n = 1) => {
        setItems((cur) => ({ ...cur, [`${line}:${p.id}`]: (cur[`${line}:${p.id}`] ?? 0) + n }))
        setToast({ id: Date.now(), text: `+${plural(n)} de ${p.name}` })
      },
      remove: (line, p) =>
        setItems((cur) => {
          const k: Key = `${line}:${p.id}`
          const next = (cur[k] ?? 0) - 1
          const copy = { ...cur }
          if (next <= 0) delete copy[k]
          else copy[k] = next
          return copy
        }),
      clear: (line, p) =>
        setItems((cur) => {
          const copy = { ...cur }
          delete copy[`${line}:${p.id}`]
          return copy
        }),
      count: Object.values(items).reduce((a, b) => a + b, 0),
      open,
      setOpen,
      zone,
      setZone,
      toast,
    }
  }, [items, open, zone, toast])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// ─── Controles de cantidad ───────────────────────────────────────────────────

export function Stepper({
  line,
  product,
  compact = false,
  dark = false,
}: {
  line: Line
  product: Product
  compact?: boolean
  dark?: boolean
}) {
  const { qty, add, remove } = useCart()
  const q = qty(line, product.id)
  const label = product.name

  if (q === 0) {
    return (
      <button
        type="button"
        onClick={() => add(line, product)}
        className={`btn-press inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors ${
          dark ? 'bg-cream-lt text-terra hover:bg-white' : 'bg-terra text-cream-lt hover:bg-terra-br'
        } ${compact ? 'h-10 px-4 text-sm' : 'h-12 w-full px-5 text-[0.95rem]'}`}
        aria-label={`Agregar ${label} al pedido`}
      >
        <IconPlus size={18} />
        Agregar al pedido
      </button>
    )
  }

  const hover = dark ? 'hover:bg-cream-lt/10' : 'text-terra hover:bg-terra/10'
  return (
    <div
      className={`inline-flex items-center justify-between rounded-full border ${
        dark ? 'border-cream-lt/25 bg-cream-lt/10 text-cream-lt' : 'border-terra/30 bg-cream-lt text-coal'
      } ${compact ? 'h-10' : 'h-12 w-full'}`}
    >
      <button
        type="button"
        onClick={() => remove(line, product)}
        className={`btn-press grid h-full w-11 place-items-center rounded-full ${hover}`}
        aria-label={`Quitar una cubeta de ${label}`}
      >
        <IconMinus size={18} />
      </button>
      <span className="min-w-[5.5rem] text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {plural(q)}
      </span>
      <button
        type="button"
        onClick={() => add(line, product)}
        className={`btn-press grid h-full w-11 place-items-center rounded-full ${hover}`}
        aria-label={`Agregar una cubeta de ${label}`}
      >
        <IconPlus size={18} />
      </button>
    </div>
  )
}

// ─── Aviso al agregar ────────────────────────────────────────────────────────

export function CartToast() {
  const { toast, setOpen } = useCart()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!toast) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 2600)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-1/2 top-24 z-40 -translate-x-1/2 transition-all duration-300 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0'
      }`}
    >
      {toast && (
        <div className="flex items-center gap-3 whitespace-nowrap rounded-full bg-coal p-2 text-sm text-cream-lt shadow-[0_18px_40px_-14px_rgba(28,10,12,0.6)]">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-wa">
            <IconCheck size={16} />
          </span>
          <span className="max-w-[52vw] truncate">{toast.text}</span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-full bg-cream-lt/10 px-3 py-1.5 font-semibold hover:bg-cream-lt/20"
          >
            Ver pedido
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Redes fijas (abajo a la izquierda): Instagram arriba, TikTok abajo ───────

export function TikTokFab() {
  const { count } = useCart()
  if (!SITE.tiktok && !SITE.instagram) return null
  const fab =
    'btn-press grid h-11 w-11 place-items-center rounded-full text-white shadow-[0_12px_30px_-8px_rgba(0,0,0,0.6)] ring-1 ring-white/15 transition-transform hover:scale-105 sm:h-14 sm:w-14'
  return (
    <div
      className={`fixed left-3 z-40 flex flex-col gap-2 transition-[bottom] duration-300 sm:left-5 sm:gap-3 ${
        count > 0 ? 'bottom-[5.75rem] sm:bottom-[6.5rem]' : 'bottom-5'
      }`}
    >
      {SITE.instagram && (
        <a
          href={SITE.instagram}
          target="_blank"
          rel="noopener"
          aria-label="Síguenos en Instagram: @distribuidoranidus"
          className={`${fab} bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fd5949_45%,#d6249f_60%,#285AEB_90%)]`}
        >
          <IconInstagram size={24} />
        </a>
      )}
      {SITE.tiktok && (
        <a href={SITE.tiktok} target="_blank" rel="noopener" aria-label="Síguenos en TikTok: @distribuidoranidus" className={`${fab} bg-black`}>
          {/* Ícono con los toques cian y rosa de la marca */}
          <span className="relative block h-[26px] w-[26px]">
            <IconTikTok size={26} className="absolute -translate-x-[1.5px] -translate-y-[1.5px] text-[#25F4EE]" />
            <IconTikTok size={26} className="absolute translate-x-[1.5px] translate-y-[1.5px] text-[#FE2C55]" />
            <IconTikTok size={26} className="absolute text-white" />
          </span>
        </a>
      )}
    </div>
  )
}

// ─── Barra fija inferior + botón flotante de WhatsApp ─────────────────────────

export function CartBar() {
  const { count, setOpen, qty } = useCart()
  const { price, cost } = useCatalog()
  // Total en la barra: solo cuando todo es al detal y cada cubeta tiene precio publicado.
  const retail = RETAIL.filter((p) => qty('detal', p.id) > 0)
  const priced =
    retail.length > 0 && WHOLESALE.every((p) => qty('mayor', p.id) === 0) && retail.every((p) => price(p.id))
  const subtotal = priced ? retail.reduce((a, p) => a + (cost(p.id, qty('detal', p.id))?.total ?? 0), 0) : 0
  const hasWholesale = WHOLESALE.some((p) => qty('mayor', p.id) > 0)
  const rMissing = hasWholesale ? 0 : Math.max(0, MIN_HOGAR - retail.reduce((a, p) => a + qty('detal', p.id), 0))

  if (count === 0) {
    return (
      <a
        href={WA_GENERAL}
        target="_blank"
        rel="noopener"
        className="btn-press wa-ping fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-wa text-white shadow-[0_12px_30px_-8px_rgba(18,140,72,0.55)] transition-transform hover:scale-105"
        aria-label="Escribir a Nidus por WhatsApp"
      >
        <IconWhatsApp size={28} />
      </a>
    )
  }

  return (
    <div className="bar-in fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-6 sm:pb-5">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-coal/95 p-2.5 pl-5 text-cream-lt shadow-[0_20px_40px_-12px_rgba(28,10,12,0.5)] backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="relative">
            <IconBag size={22} />
            <span
              key={count}
              className="bump absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-yolk px-1 text-[0.7rem] font-bold text-coal"
            >
              {count}
            </span>
          </span>
          <span className="text-sm leading-tight">
            <strong className="block font-semibold">
              {plural(count)}
              {priced && <span className="hidden font-normal text-cream/70 sm:inline"> · gratis y contraentrega</span>}
            </strong>
            {rMissing > 0 ? (
              <span className="text-xs font-semibold text-yolk-lt sm:text-sm">
                Faltan {rMissing} para el mínimo ({MIN_HOGAR})
              </span>
            ) : priced ? (
              <span className="mt-0.5 block whitespace-nowrap text-xl font-bold tabular-nums text-yolk-lt">{money(subtotal)}</span>
            ) : (
              <span className="text-xs text-cream/70 sm:text-sm">
                {hasWholesale ? 'Pedido al por mayor' : 'Domicilio gratis · contraentrega'}
              </span>
            )}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-press inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-wa px-4 text-sm font-semibold text-white hover:brightness-105"
        >
          <IconWhatsApp size={18} /> Enviar pedido
        </button>
      </div>
    </div>
  )
}

// ─── Carrito: panel lateral con el resumen del pedido ─────────────────────────

const ALL_ZONES = [...ZONES.free, ...ZONES.wholesale]
const STEPS = ['Carrito', 'Entrega', 'WhatsApp']

export function OrderDrawer() {
  const { open, setOpen, qty, add, zone, setZone } = useCart()
  const { price, cost, promo, soldOut } = useCatalog()
  const [address, setAddress] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, setOpen])

  const retail = RETAIL.filter((p) => qty('detal', p.id) > 0)
  const wholesale = WHOLESALE.filter((p) => qty('mayor', p.id) > 0)
  const empty = retail.length + wholesale.length === 0
  const wholesaleOnlyZone = ZONES.wholesale.includes(zone)
  const freeZone = ZONES.free.includes(zone)
  const total =
    retail.reduce((a, p) => a + qty('detal', p.id), 0) + wholesale.reduce((a, p) => a + qty('mayor', p.id), 0)
  const suggestions = RETAIL.filter((p) => qty('detal', p.id) === 0 && !soldOut('detal', p.id)).slice(0, 4)
  // Al por mayor el mínimo se cuenta sobre el total, sumando todas las referencias.
  const wTotal = wholesale.reduce((a, p) => a + qty('mayor', p.id), 0)
  const wMin = wholesaleMin(zone)
  const wMissing = Math.max(0, wMin - wTotal)
  // Para el hogar (pedido sin productos al por mayor) el mínimo es MIN_HOGAR cubetas en total.
  const rTotal = retail.reduce((a, p) => a + qty('detal', p.id), 0)
  const hogarOnly = retail.length > 0 && wholesale.length === 0
  const rMissing = hogarOnly ? Math.max(0, MIN_HOGAR - rTotal) : 0
  const outItems = [
    ...(wholesaleOnlyZone ? [] : retail.filter((p) => soldOut('detal', p.id))),
    ...wholesale.filter((p) => soldOut('mayor', p.id)),
  ]
  // Total publicado: solo si todo el pedido es al detal y cada cubeta tiene precio.
  const priced = retail.length > 0 && wholesale.length === 0 && retail.every((p) => price(p.id))
  const costs = priced ? retail.map((p) => cost(p.id, qty('detal', p.id))) : []
  const subtotal = costs.reduce((a, c) => a + (c?.total ?? 0), 0)
  const savings = costs.reduce((a, c) => a + (c?.saving ?? 0), 0)
  const step = empty ? 0 : zone ? 2 : 1

  const message = () => {
    const items = (list: Product[], line: Line) =>
      list.map((p) => ({
        name: p.name,
        n: qty(line, p.id),
        cost: line === 'detal' ? cost(p.id, qty(line, p.id)) : null,
        promo: line === 'detal' ? promo(p.id)?.text : undefined,
      }))
    return orderMessage({
      // A los municipios de solo mayoristas no se envía al detal.
      retail: wholesaleOnlyZone ? [] : items(retail, 'detal'),
      wholesale: items(wholesale, 'mayor'),
      zone,
      address,
      name,
    })
  }

  const send = () => {
    if (!zone) return setError('Elige el municipio de entrega.')
    if (wholesaleOnlyZone && wholesale.length === 0)
      return setError(`A ${zone} enviamos solo pedidos al por mayor. Agrega productos de «Para mi negocio».`)
    if (outItems.length)
      return setError(`${outItems.map((p) => p.name).join(' y ')} ${outItems.length > 1 ? 'están agotados' : 'está agotado'} por el momento: quítalo del pedido para continuar.`)
    if (rMissing)
      return setError(
        `El pedido mínimo para domicilio es de ${MIN_HOGAR} cubetas en total. Llevas ${rTotal}: agrega ${rMissing} más, del tamaño que quieras.`,
      )
    if (wholesale.length && wMissing)
      return setError(
        `El pedido mínimo al por mayor${zone === 'Bogotá' ? ' a Bogotá' : ''} es de ${wMin} cubetas en total. Llevas ${wTotal}: agrega ${wMissing} más, de la referencia que quieras.`,
      )
    setError('')
    window.open(waLink(message(), wholesale.length ? 'negocio' : 'hogar'), '_blank', 'noopener')
  }

  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} inert={!open}>
      <div
        className={`absolute inset-0 bg-coal/50 backdrop-blur-[3px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="pedido-titulo"
        className={`absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-cream-lt shadow-[-30px_0_80px_-30px_rgba(28,10,12,0.6)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Encabezado oscuro con pasos del pedido */}
        <header className="relative isolate overflow-hidden bg-coal px-5 pb-5 pt-5 text-cream-lt sm:px-6">
          <div aria-hidden="true" className="absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(107,15,26,0.6),transparent)]" />
          <div aria-hidden="true" className="gold-line absolute inset-x-0 bottom-0" />
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="seal relative grid h-11 w-11 place-items-center rounded-full">
                <IconBag size={20} />
                {!empty && (
                  <span key={total} className="bump absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-cream-lt px-1 text-[0.68rem] font-bold text-coal ring-2 ring-coal">
                    {total}
                  </span>
                )}
              </span>
              <div>
                <h2 id="pedido-titulo" className="font-display text-[1.6rem] font-semibold leading-none">
                  Tu pedido
                </h2>
                <p className="mt-1 text-sm text-cream/70">
                  {empty ? 'Aún no hay cubetas' : `${plural(total)} · ${(total * 30).toLocaleString('es-CO')} huevos`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-full bg-cream-lt/10 text-cream-lt ring-1 ring-cream-lt/15 hover:bg-cream-lt/20"
              aria-label="Cerrar pedido"
            >
              <IconClose />
            </button>
          </div>

          <ol className="mt-5 grid grid-cols-3 gap-2" aria-label="Pasos del pedido">
            {STEPS.map((t, i) => {
              const done = i < step
              const now = i === step
              return (
                <li key={t} className="flex flex-col gap-1.5">
                  <span className={`h-1 rounded-full transition-colors duration-500 ${done ? 'bg-yolk-lt' : now ? 'bg-yolk-lt/50' : 'bg-cream-lt/15'}`} />
                  <span className={`flex items-center gap-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] ${done || now ? 'text-yolk-lt' : 'text-cream/45'}`}>
                    {done && <IconCheck size={12} />} {i + 1}. {t}
                  </span>
                </li>
              )
            })}
          </ol>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {empty ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <div className="vitrine relative mb-6 grid h-40 w-full max-w-xs place-items-center overflow-hidden rounded-[1.6rem]">
                <img src={trayFor(RETAIL[0])} alt="" width={800} height={440} className="w-[70%] opacity-60 grayscale-[40%]" />
              </div>
              <p className="font-display text-2xl font-semibold text-ink">Tu carrito está vacío</p>
              <p className="mt-2 max-w-xs text-sm text-bark">
                Elige tus cubetas (mínimo {MIN_HOGAR} en total) y te las llevamos gratis a {ZONES.free.join(' o ')}.
              </p>
              <Contraentrega className="mt-3" />
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => add('detal', RETAIL[0])}
                  className="btn-press inline-flex h-11 items-center gap-2 rounded-full bg-terra px-5 text-sm font-semibold text-cream-lt hover:bg-terra-br"
                >
                  <IconPlus size={16} /> Agregar 1 cubeta {RETAIL[0].short}
                </button>
                <a
                  href="#hogar"
                  onClick={() => setOpen(false)}
                  className="btn-press inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-terra ring-1 ring-terra/25 hover:bg-terra/5"
                >
                  Ver todos los huevos
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-6 px-5 py-6 sm:px-6">
              {retail.length > 0 && <Group title="Al detal" line="detal" list={retail} />}
              {hogarOnly && <MinProgress total={rTotal} min={MIN_HOGAR} zone="" />}
              {wholesale.length > 0 && <Group title="Al por mayor" line="mayor" list={wholesale} />}
              {wholesale.length > 0 && <MinProgress total={wTotal} min={wMin} zone={zone} />}

              {retail.length > 0 && wholesaleOnlyZone && (
                <p className="rounded-xl bg-yolk/10 px-3.5 py-2.5 text-sm text-[#7a4c00]">
                  A {zone} solo enviamos pedidos al por mayor: las cubetas al detal no se incluirán.
                </p>
              )}

              {/* Sugerencias para completar el pedido */}
              {suggestions.length > 0 && !wholesaleOnlyZone && (
                <section>
                  <h3 className="mb-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-bark">Agrega también</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {suggestions.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => add('detal', p)}
                        className="btn-press group flex min-w-0 items-center gap-2 rounded-2xl bg-cream py-1.5 pl-1.5 pr-2.5 text-left ring-1 ring-[rgb(201_160_92/0.3)] hover:bg-cream-dk"
                        aria-label={`Agregar una cubeta de ${p.name}`}
                      >
                        <span className="vitrine grid h-10 w-12 shrink-0 place-items-center overflow-hidden rounded-xl">
                          <img src={trayFor(p)} alt="" width={800} height={440} loading="lazy" className="w-[92%]" />
                        </span>
                        <span className="min-w-0 flex-1 leading-tight">
                          <span className="block text-sm font-semibold text-ink">{p.short}</span>
                          <span className="block truncate text-[0.7rem] text-bark">{p.size}</span>
                        </span>
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-terra text-cream-lt transition-transform group-hover:scale-110">
                          <IconPlus size={13} />
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Entrega */}
              <fieldset className="space-y-4 rounded-[1.6rem] bg-cream p-4 ring-1 ring-[rgb(201_160_92/0.25)] sm:p-5">
                <legend className="sr-only">Datos de entrega</legend>
                <div>
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <IconPin size={16} className="text-terra" /> ¿Dónde lo recibes?
                  </span>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {ALL_ZONES.map((z) => {
                      const on = zone === z
                      const free = ZONES.free.includes(z)
                      // Sin productos para negocio no se puede elegir Madrid ni Bogotá.
                      const off = !free && wholesale.length === 0
                      return (
                        <button
                          key={z}
                          type="button"
                          aria-pressed={on}
                          disabled={off}
                          onClick={() => {
                            setZone(z)
                            setError('')
                          }}
                          className={`btn-press relative rounded-2xl px-3.5 py-3 text-left text-sm transition-all ${
                            on
                              ? 'bg-ink text-cream-lt shadow-[0_12px_24px_-14px_rgba(28,10,12,0.8)] ring-1 ring-yolk-lt/40'
                              : off
                                ? 'cursor-not-allowed bg-cream-lt/60 text-ink/40 ring-1 ring-terra/5'
                                : 'bg-cream-lt text-ink ring-1 ring-terra/10 hover:ring-terra/30'
                          }`}
                        >
                          <span className="block font-semibold">{z}</span>
                          <span className={`text-xs ${on ? (free ? 'text-yolk-lt' : 'text-cream/75') : free ? 'text-wa' : 'text-bark'}`}>
                            {free ? 'Gratis · contraentrega' : off ? 'Solo para negocio' : 'Solo al por mayor'}
                          </span>
                          {on && (
                            <span className="seal absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full">
                              <IconCheck size={12} />
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <label className="block">
                  <span className="text-sm font-semibold text-ink">
                    Dirección o barrio <span className="font-normal text-bark">(opcional)</span>
                  </span>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="field mt-1.5"
                    placeholder="Ej.: Barrio El Porvenir, casa 12"
                    autoComplete="street-address"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-ink">
                    Tu nombre <span className="font-normal text-bark">(opcional)</span>
                  </span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="field mt-1.5"
                    placeholder="Para saber a quién entregar"
                    autoComplete="name"
                  />
                </label>
              </fieldset>

              {/* Resumen tipo recibo */}
              <section className="receipt rounded-[1.4rem] px-5 py-4 text-sm" aria-label="Resumen del pedido">
                <h3 className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-terra">Resumen</h3>
                <dl className="space-y-2">
                  <div className="flex justify-between gap-3">
                    <dt className="text-bark">Cubetas</dt>
                    <dd className="font-semibold tabular-nums text-ink">{total}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-bark">Huevos</dt>
                    <dd className="font-semibold tabular-nums text-ink">{(total * 30).toLocaleString('es-CO')}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-dashed border-terra/20 pt-2">
                    <dt className="text-bark">Domicilio{zone ? ` a ${zone}` : ''}</dt>
                    <dd className={`font-semibold ${freeZone ? 'text-wa' : 'text-ink'}`}>
                      {freeZone ? 'Gratis · contraentrega' : wholesaleOnlyZone ? 'Se acuerda contigo' : 'Elige municipio'}
                    </dd>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between gap-3 font-semibold text-wa">
                      <dt>Ahorras con promoción</dt>
                      <dd className="tabular-nums">−{money(savings)}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3">
                    <dt className={priced ? 'text-lg font-semibold text-ink' : 'text-bark'}>{priced ? 'Total' : 'Precio'}</dt>
                    <dd className={priced ? 'font-display text-[2.15rem] font-bold leading-none tabular-nums text-terra' : 'font-semibold text-ink'}>
                      {priced ? money(subtotal) : 'Del día, por WhatsApp'}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Vista previa del mensaje */}
              <details className="group rounded-[1.4rem] bg-[#e7f3ec] ring-1 ring-wa/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[#0d6b37] [&::-webkit-details-marker]:hidden">
                  <span className="inline-flex items-center gap-2">
                    <IconWhatsApp size={17} /> Así llegará tu mensaje
                  </span>
                  <span className="text-xs font-medium transition-transform group-open:rotate-90">
                    <IconArrow size={14} />
                  </span>
                </summary>
                <p className="mx-3 mb-3 whitespace-pre-line rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-3 text-[0.8rem] leading-relaxed text-coal shadow-sm">
                  {message()
                    .split(/\*([^*\n]+)\*/)
                    .map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t))}
                </p>
              </details>
            </div>
          )}
        </div>

        {!empty && (
          <footer className="relative border-t border-[rgb(201_160_92/0.3)] bg-cream-lt px-5 pb-5 pt-4 shadow-[0_-20px_40px_-30px_rgba(28,10,12,0.5)] sm:px-6">
            {error && (
              <p role="alert" className="mb-3 rounded-xl bg-terra/10 px-3.5 py-2.5 text-sm font-medium text-terra">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={send}
              className="btn-press shine group relative flex h-[3.6rem] w-full items-center justify-between gap-3 overflow-hidden rounded-2xl bg-wa pl-5 pr-2 text-white shadow-[0_18px_36px_-16px_rgba(18,140,72,0.95)] hover:brightness-110"
            >
              <span className="flex items-center gap-3">
                <IconWhatsApp size={24} />
                <span className="text-left leading-tight">
                  <span className="block text-[1.02rem] font-semibold">Continuar en WhatsApp</span>
                  <span className="block text-xs text-white/80">
                    {plural(total)}
                    {zone ? ` · ${zone}` : ''}
                    {freeZone ? ' · gratis y contraentrega' : ''}
                  </span>
                </span>
              </span>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15 transition-transform group-hover:translate-x-0.5">
                <IconArrow size={20} />
              </span>
            </button>
            <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-bark">
              <span className="inline-flex items-center gap-1">
                <span className="text-yolk"><IconStar size={12} /></span>
                <strong className="font-semibold text-ink">{ratingText(GOOGLE_RATING)}</strong> · {GOOGLE_COUNT} reseñas en Google
              </span>
              {wholesale.length > 0 ? (
                <span className="inline-flex items-center gap-1">
                  <IconTruck size={14} className="text-terra" /> No pagas nada ahora
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Contraentrega size="sm" /> pagas al recibir
                </span>
              )}
            </p>
          </footer>
        )}
      </aside>
    </div>
  )
}

function Group({ title, line, list }: { title: string; line: Line; list: Product[] }) {
  const { qty, clear } = useCart()
  const { cost, soldOut } = useCatalog()
  return (
    <section>
      <h3 className="mb-3 flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-terra">
        <span className="h-px w-5 bg-terra/40" aria-hidden="true" />
        {title}
      </h3>
      <ul className="space-y-2.5">
        {list.map((p) => {
          const q = qty(line, p.id)
          const val = line === 'detal' ? cost(p.id, q) : null
          return (
            <li key={p.id} className="flex gap-3 rounded-[1.4rem] bg-white/70 p-2.5 shadow-[0_10px_24px_-18px_rgba(28,10,12,0.5)] ring-1 ring-[rgb(201_160_92/0.25)]">
              <span className="vitrine relative grid h-[5.2rem] w-[5.6rem] shrink-0 place-items-center overflow-hidden rounded-2xl">
                <img src={trayFor(p)} alt="" width={800} height={440} className="w-[94%] drop-shadow-[0_6px_6px_rgba(28,10,12,0.25)]" />
                <span className="seal absolute bottom-1 right-1 rounded-full px-1.5 py-0.5 text-[0.62rem] font-bold tabular-nums">×{q}</span>
              </span>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-[1.05rem] font-semibold leading-tight text-ink">{p.name}</p>
                    <p className="text-xs text-bark">
                      {(q * 30).toLocaleString('es-CO')} huevos · {p.size.toLowerCase()}
                    </p>
                    {soldOut(line, p.id) && (
                      <p className="mt-0.5 text-xs font-semibold text-terra">Agotado por el momento: quítalo para enviar el pedido.</p>
                    )}
                    {val && (
                      <p className="mt-0.5 text-xs text-bark">
                        <span className="text-sm font-bold text-terra">{money(val.total)}</span>
                        {val.saving > 0 ? (
                          <>
                            {' '}
                            <s>{money(val.full)}</s> <span className="font-semibold text-wa">promo</span>
                          </>
                        ) : (
                          q > 1 && ` · ${money(val.unit)} c/u`
                        )}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => clear(line, p)}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-bark hover:bg-terra/10 hover:text-terra"
                    aria-label={`Quitar ${p.name} del pedido`}
                  >
                    <IconClose size={15} />
                  </button>
                </div>
                <div className="mt-1.5">
                  <Stepper line={line} product={p} compact />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Cuánto falta para el pedido mínimo al por mayor (se puede combinar referencias). */
export function MinProgress({ total, min, zone, dark = false }: { total: number; min: number; zone: string; dark?: boolean }) {
  const ok = total >= min
  const pct = Math.min(100, Math.round((total / min) * 100))
  return (
    <div
      className={`rounded-2xl px-3.5 py-3 text-[0.8rem] leading-snug ring-1 ${
        ok ? 'bg-[#e7f3ec] text-[#0d6b37] ring-wa/20' : dark ? 'bg-ink/5 text-ink ring-terra/15' : 'bg-cream text-ink ring-terra/15'
      }`}
    >
      <p className="flex items-center justify-between gap-2 font-semibold">
        <span>{ok ? '✓ Cumples el pedido mínimo' : `Pedido mínimo: ${min} cubetas${zone === 'Bogotá' ? ' en Bogotá' : ''}`}</span>
        <span className="shrink-0 tabular-nums">
          {total} / {min}
        </span>
      </p>
      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-terra/10" aria-hidden="true">
        <span className={`block h-full rounded-full transition-all duration-500 ${ok ? 'bg-wa' : 'bg-terra'}`} style={{ width: `${pct}%` }} />
      </span>
      {!ok && (
        <p className="mt-1.5 text-[0.74rem] text-bark">
          Te faltan <strong className="font-semibold text-terra">{min - total}</strong>. Puedes completarlas con una sola referencia o combinando varias.
        </p>
      )}
    </div>
  )
}
