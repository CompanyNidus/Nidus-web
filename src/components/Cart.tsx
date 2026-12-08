// Carrito de pedido → se envía como mensaje de WhatsApp.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { RETAIL, WHOLESALE, ZONES, waLink, WA_GENERAL, type Product } from '@/site'
import { IconBag, IconCheck, IconClose, IconMinus, IconPlus, IconWhatsApp, IconTruck } from './Icons'

export type Line = 'detal' | 'mayor'
type Key = `${Line}:${string}`
type Toast = { id: number; text: string } | null

type CartCtx = {
  qty: (line: Line, id: string) => number
  add: (line: Line, p: Product, n?: number) => void
  remove: (line: Line, p: Product) => void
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
        const added = qty(line, p.id) === 0 ? Math.max(p.min ?? 1, n) : n
        setItems((cur) => ({ ...cur, [`${line}:${p.id}`]: (cur[`${line}:${p.id}`] ?? 0) + added }))
        setToast({ id: Date.now(), text: `+${plural(added)} de ${p.name}` })
      },
      remove: (line, p) =>
        setItems((cur) => {
          const k: Key = `${line}:${p.id}`
          const next = (cur[k] ?? 0) - 1
          const copy = { ...cur }
          // Al por mayor no se puede bajar del mínimo: se quita del pedido.
          if (next <= 0 || (p.min && next < p.min)) delete copy[k]
          else copy[k] = next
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
        {product.min ? `Agregar ${product.min} cubetas` : 'Agregar al pedido'}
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
        <div className="flex items-center gap-3 whitespace-nowrap rounded-full bg-coal p-2 text-sm text-cream-lt shadow-[0_18px_40px_-14px_rgba(26,21,16,0.6)]">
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

// ─── Barra fija inferior + botón flotante de WhatsApp ─────────────────────────

export function CartBar() {
  const { count, setOpen } = useCart()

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
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-coal/95 p-2.5 pl-5 text-cream-lt shadow-[0_20px_40px_-12px_rgba(26,21,16,0.5)] backdrop-blur">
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
            <strong className="block font-semibold">{plural(count)}</strong>
            <span className="text-xs text-cream/70 sm:text-sm">Domicilio gratis</span>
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

// ─── Panel lateral con el resumen del pedido ─────────────────────────────────

const ALL_ZONES = [...ZONES.free, ...ZONES.wholesale]

export function OrderDrawer() {
  const { open, setOpen, qty, zone, setZone } = useCart()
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
  const total =
    retail.reduce((a, p) => a + qty('detal', p.id), 0) + wholesale.reduce((a, p) => a + qty('mayor', p.id), 0)

  const send = () => {
    if (!zone) return setError('Elige el municipio de entrega.')
    if (wholesaleOnlyZone && wholesale.length === 0)
      return setError(`A ${zone} enviamos solo pedidos al por mayor. Agrega productos de la sección Mayoristas.`)
    setError('')

    const lines = (list: Product[], line: Line) =>
      list.map((p) => `• ${qty(line, p.id)} × ${p.name} (cubeta de 30)`).join('\n')

    const parts = ['Hola Nidus, quiero hacer este pedido:', '']
    if (retail.length && !wholesaleOnlyZone) parts.push('*Al detal*', lines(retail, 'detal'), '')
    if (wholesale.length) parts.push('*Al por mayor*', lines(wholesale, 'mayor'), '')
    parts.push(`Entrega en: ${zone}`)
    if (address.trim()) parts.push(`Dirección: ${address.trim()}`)
    if (name.trim()) parts.push(`Nombre: ${name.trim()}`)
    parts.push('', '¿Me confirman el precio y la hora de entrega?')

    window.open(waLink(parts.join('\n')), '_blank', 'noopener')
  }

  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} inert={!open}>
      <div
        className={`absolute inset-0 bg-coal/40 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="pedido-titulo"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream-lt shadow-2xl transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between border-b border-terra/10 px-6 py-5">
          <div>
            <h2 id="pedido-titulo" className="font-display text-2xl font-semibold text-ink">
              Tu pedido
            </h2>
            {!empty && (
              <p className="text-sm text-bark">
                {plural(total)} · {total * 30} huevos
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid h-10 w-10 place-items-center rounded-full text-bark hover:bg-cream-dk"
            aria-label="Cerrar pedido"
          >
            <IconClose />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {empty ? (
            <div className="rounded-2xl bg-cream p-6 text-center">
              <p className="font-display text-xl text-ink">Aún no has agregado huevos.</p>
              <p className="mt-2 text-sm text-bark">Elige tus cubetas y aquí verás el resumen.</p>
              <a
                href="#productos"
                onClick={() => setOpen(false)}
                className="mt-5 inline-flex h-11 items-center rounded-full bg-terra px-5 text-sm font-semibold text-cream-lt"
              >
                Ver huevos
              </a>
            </div>
          ) : (
            <>
              {retail.length > 0 && <Group title="Al detal" line="detal" list={retail} />}
              {wholesale.length > 0 && <Group title="Al por mayor" line="mayor" list={wholesale} />}

              <fieldset className="space-y-4 rounded-2xl bg-cream p-5">
                <legend className="sr-only">Datos de entrega</legend>
                <div>
                  <span className="text-sm font-semibold text-ink">Municipio de entrega</span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {ALL_ZONES.map((z) => (
                      <button
                        key={z}
                        type="button"
                        aria-pressed={zone === z}
                        onClick={() => {
                          setZone(z)
                          setError('')
                        }}
                        className={`btn-press rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                          zone === z
                            ? 'border-terra bg-terra text-cream-lt'
                            : 'border-terra/15 bg-cream-lt text-ink hover:border-terra/40'
                        }`}
                      >
                        <span className="block font-semibold">{z}</span>
                        <span className={`text-xs ${zone === z ? 'text-cream/80' : 'text-bark'}`}>
                          {ZONES.wholesale.includes(z) ? 'Solo al por mayor' : 'Domicilio gratis'}
                        </span>
                      </button>
                    ))}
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
                {error && (
                  <p role="alert" className="rounded-lg bg-terra/10 px-3 py-2 text-sm text-terra">
                    {error}
                  </p>
                )}
              </fieldset>
            </>
          )}
        </div>

        {!empty && (
          <footer className="border-t border-terra/10 px-6 py-5">
            <p className="mb-3 flex items-center gap-2 text-sm text-bark">
              <IconTruck size={18} className="text-terra" />
              Te confirmamos precio y hora de entrega por WhatsApp.
            </p>
            <button
              type="button"
              onClick={send}
              className="btn-press inline-flex h-13 w-full items-center justify-center gap-2.5 rounded-2xl bg-wa text-base font-semibold text-white hover:brightness-105"
            >
              <IconWhatsApp size={22} />
              Enviar pedido por WhatsApp
            </button>
          </footer>
        )}
      </aside>
    </div>
  )
}

function Group({ title, line, list }: { title: string; line: Line; list: Product[] }) {
  return (
    <section>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-terra">{title}</h3>
      <ul className="space-y-3">
        {list.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3">
            <span>
              <span className="block font-semibold text-coal">{p.name}</span>
              <span className="text-sm text-bark">{p.min ? `Mínimo ${p.min} cubetas` : 'Cubeta de 30 huevos'}</span>
            </span>
            <Stepper line={line} product={p} compact />
          </li>
        ))}
      </ul>
    </section>
  )
}
