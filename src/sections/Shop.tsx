// «Pide aquí»: la tienda. Dos líneas de compra con la misma experiencia:
//  · Para mi hogar → cubetas sueltas, precio publicado desde el panel y promociones.
//  · Para mi negocio → al por mayor, pedido mínimo sobre el total (se pueden combinar referencias).
import { useEffect, useRef, useState } from 'react'
import { Container } from '@/components/ui'
import useOpenStatus from '@/components/useOpenStatus'
import { ALL_TRAYS, trayFor } from '@/components/trays'
import { MinProgress, plural, useCart, type Line } from '@/components/Cart'
import { useCatalog } from '@/components/CatalogContext'
import { orderMessage, soldOutMessage } from '@/data/mensajes'
import PromoTag, { PROMO_THEMES, PromoIcon } from '@/components/PromoTag'
import { money } from '@/data/catalog'
import { EggScale, IconBag, IconCash, IconCheck, IconClock, IconHome, IconMinus, IconPlus, IconStore, IconTruck, IconWhatsApp } from '@/components/Icons'
import { MIN_HOGAR, MIN_MAYOR, MIN_MAYOR_BOGOTA, RETAIL, WHOLESALE, ZONES, waLink, wholesaleMin, type Product } from '@/site'
import Contraentrega from '@/components/Contraentrega'

type Mode = 'hogar' | 'negocio'

const MODES: Record<Mode, { label: string; icon: typeof IconHome; list: Product[]; line: Line; zones: string[]; first: string }> = {
  hogar: { label: 'Para mi hogar', icon: IconHome, list: RETAIL, line: 'detal', zones: ZONES.free, first: 'aa' },
  negocio: { label: 'Para mi negocio', icon: IconStore, list: WHOLESALE, line: 'mayor', zones: [...ZONES.free, ...ZONES.wholesale], first: 'aa' },
}

const CLIENTS = 'Tiendas · Restaurantes · Panaderías · Hoteles · Cafeterías'
const presets = (mode: Mode) => (mode === 'hogar' ? [1, 2, 3, 5] : [10, 20, 30, 60])

// En las páginas por municipio la tienda abre en la línea y el lugar de esa ciudad.
export default function Shop({ initialMode = 'hogar', initialZone }: { initialMode?: Mode; initialZone?: string }) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [ids, setIds] = useState<Record<Mode, string>>({ hogar: MODES.hogar.first, negocio: MODES.negocio.first })
  const [n, setN] = useState(1)
  const [zone, setZone] = useState(initialZone ?? ZONES.free[0])
  const cfg = MODES[mode]
  const p = cfg.list.find((x) => x.id === ids[mode]) ?? cfg.list[0]

  // Los enlaces #negocio y #hogar (menú, pie de página) abren la pestaña correcta.
  useEffect(() => {
    const sync = () => {
      if (location.hash === '#negocio') setMode('negocio')
      if (location.hash === '#hogar') setMode('hogar')
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  // Al cambiar de producto o de línea la cantidad se reinicia: 1 cubeta para el hogar;
  // al por mayor, lo que falte para el mínimo (o el mínimo completo si el pedido está vacío).
  const { qty } = useCart()
  const wInCart = WHOLESALE.reduce((a, x) => a + qty('mayor', x.id), 0)
  useEffect(() => {
    if (mode === 'hogar') return setN(1)
    const left = wholesaleMin(zone) - wInCart
    setN(left > 0 ? left : 10)
  }, [mode, p.id])
  useEffect(() => {
    if (!cfg.zones.includes(zone)) setZone(cfg.zones[0])
  }, [mode])

  // Precarga las cubetas para que el cambio sea instantáneo.
  useEffect(() => {
    let t = 0
    const later = () => {
      t = window.setTimeout(() => ALL_TRAYS.forEach((src) => (new Image().src = src)), 2500)
    }
    if (document.readyState === 'complete') later()
    else window.addEventListener('load', later, { once: true })
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('load', later)
    }
  }, [])

  return (
    <section id="pide" aria-labelledby="pide-titulo" className="scroll-mt-20 pb-10 sm:pb-16">
      <span id="hogar" className="block scroll-mt-20" aria-hidden="true" />
      <span id="negocio" className="block scroll-mt-20" aria-hidden="true" />
      <span id="productos" className="block scroll-mt-20" aria-hidden="true" />
      <Container>
        <div className="luxe-card overflow-clip rounded-[2rem] bg-cream-lt">
          <ShopHeader mode={mode} setMode={setMode} zone={zone} />
          <div className="grid lg:grid-cols-[1.05fr_1fr]">
            <div className="min-w-0 lg:border-r lg:border-[rgb(201_160_92/0.25)]">
              {/* En escritorio la vitrina acompaña el scroll del detalle */}
              <div className="lg:sticky lg:top-24">
                <Vitrine mode={mode} p={p} n={n} zone={zone} />
                <Picker mode={mode} sel={p.id} onPick={(id) => setIds((s) => ({ ...s, [mode]: id }))} />
              </div>
            </div>
            <Detail key={`${mode}-${p.id}`} mode={mode} p={p} n={n} setN={setN} zone={zone} setZone={setZone} />
          </div>
        </div>
      </Container>
    </section>
  )
}

// ─── Encabezado: título + selector hogar / negocio ───────────────────────────

function ShopHeader({ mode, setMode, zone }: { mode: Mode; setMode: (m: Mode) => void; zone: string }) {
  // A Madrid y Bogotá solo se despacha al por mayor: con esos municipios «Para mi hogar» no se puede elegir.
  const onlyBusiness = mode === 'negocio' && ZONES.wholesale.includes(zone)
  const status = useOpenStatus()
  const refs = useRef<Record<Mode, HTMLButtonElement | null>>({ hogar: null, negocio: null })
  const keys = Object.keys(MODES) as Mode[]

  return (
    <div className="relative px-4 pb-3 pt-4 sm:px-7 sm:pb-4 sm:pt-7">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="pide-titulo" className="font-display text-[2rem] font-semibold leading-none tracking-[-0.01em] text-terra sm:text-[2.6rem]">
            Pide aquí
          </h2>
          <p key={mode} className="fade-swap mt-1.5 text-[0.8rem] leading-snug text-bark">
            {mode === 'hogar' ? (
              <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1">
                Domicilio gratis en {ZONES.free.join(' y ')} · desde {MIN_HOGAR} cubetas
                <Contraentrega size="sm" />
              </span>
            ) : (
              <>Al por mayor · {[...ZONES.free, ...ZONES.wholesale].join(', ').replace(/, ([^,]*)$/, ' y $1')}</>
            )}
          </p>
        </div>
        {status ? (
          <span
            className={`mt-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ring-1 ${
              status.open ? 'bg-wa/10 text-wa ring-wa/20' : 'bg-cream text-bark ring-ink/10'
            }`}
          >
            {status.open ? <span className="live-dot" /> : <IconClock size={13} />}
            <span className="sm:hidden">{status.short}</span>
            <span className="hidden sm:inline">{status.text}</span>
          </span>
        ) : null}
      </div>

      {/* Selector de línea: píldora que se desliza */}
      <div
        role="tablist"
        aria-label="¿Para quién es el pedido?"
        className="relative mt-3 grid grid-cols-2 rounded-2xl bg-cream p-1 ring-1 ring-[rgb(201_160_92/0.35)] sm:mt-4 sm:p-1.5"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
          if (onlyBusiness) return
          const next = mode === 'hogar' ? 'negocio' : 'hogar'
          setMode(next)
          refs.current[next]?.focus()
        }}
      >
        <span
          aria-hidden="true"
          className="absolute bottom-1 left-1 top-1 w-[calc(50%-0.25rem)] rounded-xl sm:bottom-1.5 sm:left-1.5 sm:top-1.5 sm:w-[calc(50%-0.375rem)] bg-[linear-gradient(135deg,#86182A,#6B0F1A_60%,#4A0A12)] shadow-[0_12px_24px_-12px_rgba(107,15,26,0.9),inset_0_0_0_1px_rgba(226,196,140,0.35)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{ transform: mode === 'negocio' ? 'translateX(100%)' : 'none' }}
        />
        {keys.map((k) => {
          const on = mode === k
          const off = onlyBusiness && k === 'hogar'
          const Icon = MODES[k].icon
          return (
            <button
              key={k}
              ref={(el) => {
                refs.current[k] = el
              }}
              role="tab"
              type="button"
              aria-selected={on}
              aria-disabled={off || undefined}
              disabled={off}
              title={off ? `Para el hogar solo llevamos a ${ZONES.free.join(' y ')}` : undefined}
              tabIndex={on ? 0 : -1}
              onClick={() => setMode(k)}
              className={`relative z-10 flex h-11 items-center justify-center gap-2 rounded-xl text-[0.95rem] sm:h-12 font-semibold transition-colors duration-300 ${
                on ? 'text-cream-lt' : off ? 'cursor-not-allowed text-terra/30 line-through decoration-terra/30' : 'text-terra/75 hover:text-terra'
              }`}
            >
              <Icon size={19} />
              {MODES[k].label}
            </button>
          )
        })}
      </div>
      {onlyBusiness ? (
        <p className="fade-swap mt-2 rounded-xl bg-terra/[0.07] px-3 py-2 text-center text-[0.75rem] leading-snug text-ink">
          A <strong className="font-semibold">{zone}</strong> solo llevamos pedidos <strong className="font-semibold">para negocio</strong>. El domicilio para el
          hogar es solo en {ZONES.free.join(' y ')}.
        </p>
      ) : (
        mode === 'negocio' && <p className="fade-swap mt-2 text-center text-[0.72rem] text-bark">{CLIENTS}</p>
      )}
    </div>
  )
}

// ─── Vitrina: cubetas reales apiladas ────────────────────────────────────────

function TrayStack({ layers, img }: { layers: number; img: string }) {
  const step = 0.12 // cada cubeta asoma un 12 % de su alto
  const fit = 1 / (1 + step * (layers - 1))
  return (
    <div
      className="absolute inset-x-0 bottom-[13%] mx-auto aspect-[800/440] w-[66%] max-w-[330px] transition-transform duration-500 ease-out"
      style={{ transform: `scale(${fit})`, transformOrigin: '50% 100%' }}
      aria-hidden="true"
    >
      <div key={img} className="tray-swap absolute inset-0">
        <span className="absolute -bottom-[7%] left-1/2 h-[16%] w-[92%] -translate-x-1/2 rounded-[50%] bg-coal/30 blur-md" />
        {Array.from({ length: layers }, (_, i) => (
          <div key={i} className="absolute inset-0" style={{ transform: `translateY(${-i * step * 100}%)`, zIndex: i }}>
            <img
              src={img}
              alt=""
              width={800}
              height={440}
              draggable={false}
              className={`h-full w-full select-none drop-shadow-[0_10px_12px_rgba(28,10,12,0.28)] ${i > 0 && i === layers - 1 ? 'tray-drop' : ''}`}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function Vitrine({ mode, p, n, zone }: { mode: Mode; p: Product; n: number; zone: string }) {
  const { promo, soldOut } = useCatalog()
  const out = soldOut(MODES[mode].line, p.id)
  const pr = mode === 'hogar' && !out ? promo(p.id) : null
  const layers = mode === 'hogar' ? Math.min(n, 5) : Math.min(5, 1 + Math.floor(n / 15))

  return (
    <div className="vitrine relative mx-3 h-[176px] overflow-hidden rounded-[1.6rem] sm:mx-5 sm:h-[270px] lg:mx-6 lg:h-[340px]">
      {/* Letra gigante de fondo con el tamaño */}
      <span
        key={`bg-${p.id}`}
        aria-hidden="true"
        className="fade-swap pointer-events-none absolute inset-x-0 top-1 select-none text-center font-display text-[6.5rem] font-bold italic leading-none text-terra/[0.07] sm:text-[10rem]"
      >
        {p.short && p.short.length <= 3 ? p.short : (p.short ?? '').slice(0, 1)}
      </span>

      <div className={out ? 'opacity-45 grayscale-[70%]' : ''}>
        <TrayStack layers={out ? 1 : layers} img={trayFor(p)} />
      </div>
      {out && (
        <span className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 -rotate-6 whitespace-nowrap rounded-xl bg-coal/90 px-4 py-2 font-display text-xl font-bold uppercase tracking-[0.12em] text-cream-lt shadow-lg ring-2 ring-yolk-lt/60">
          Agotado
        </span>
      )}

      <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
        {pr ? (
          <PromoTag key={`${p.id}-promo`} promo={pr} size="md" className="fade-swap max-w-[78%]" />
        ) : mode === 'negocio' ? (
          <span className="seal rounded-full px-2.5 py-1 text-[0.7rem] font-bold">Mín. {wholesaleMin(zone)} cubetas · combinables</span>
        ) : (
          <span />
        )}
      </div>

      {/* Medidor de tamaño */}
      <div className="absolute bottom-3 left-3 z-10 sm:bottom-4 sm:left-4" aria-hidden="true">
        <div className="flex h-6 items-end gap-[3px] pl-1">
          {[1, 2, 3, 4, 5].map((r) => (
            <span
              key={r}
              className={`w-[5px] rounded-full transition-all duration-500 ${r <= p.sizeRank ? 'bg-terra' : 'bg-terra/15'}`}
              style={{ height: 6 + r * 3.6 }}
            />
          ))}
        </div>
        <p key={p.id} className="fade-swap mt-1 max-w-[9.5rem] truncate rounded-full bg-cream-lt/85 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-bark shadow-sm backdrop-blur-sm">
          {mode === 'hogar' ? p.size : p.size.replace('Surtido ', 'Surt. ')}
        </p>
      </div>

      <div key={n} className="seal bump absolute bottom-3 right-3 z-10 grid h-[3rem] w-[3rem] place-items-center rounded-full text-center sm:bottom-4 sm:right-4 sm:h-16 sm:w-16">
        <span className="leading-none">
          <span className="block font-display text-lg font-bold sm:text-2xl">×{n}</span>
          <span className="text-[0.52rem] font-semibold uppercase tracking-wider opacity-80 sm:text-[0.6rem]">{(n * 30).toLocaleString('es-CO')} und</span>
        </span>
      </div>
    </div>
  )
}

// ─── Selector de producto ────────────────────────────────────────────────────

function Picker({ mode, sel, onPick }: { mode: Mode; sel: string; onPick: (id: string) => void }) {
  const { qty } = useCart()
  const { price, promo, soldOut } = useCatalog()
  const cfg = MODES[mode]
  return (
    <div key={mode} role="radiogroup" aria-label="Elige tu huevo" className="fade-swap grid grid-cols-3 gap-1.5 px-3 pb-1 pt-2.5 sm:gap-2 sm:p-5 lg:px-6">
      {cfg.list.map((x) => {
        const on = x.id === sel
        const q = qty(cfg.line, x.id)
        const pv = mode === 'hogar' ? price(x.id) : null
        const out = soldOut(cfg.line, x.id)
        const pr = mode === 'hogar' && !out ? promo(x.id) : null
        return (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={x.name}
            onClick={() => onPick(x.id)}
            className={`btn-press relative flex min-w-0 rounded-2xl transition-all ${
              mode === 'hogar' ? 'items-center gap-1.5 py-1 pl-1 pr-2 text-left' : 'flex-col items-center gap-0.5 px-1.5 pb-1.5 pt-2 text-center'
            } ${
              on
                ? 'bg-ink text-cream-lt shadow-[0_10px_22px_-12px_rgba(28,10,12,0.8)] ring-1 ring-yolk-lt/40'
                : 'bg-cream text-ink ring-1 ring-[rgb(201_160_92/0.25)] hover:bg-cream-dk'
            }`}
          >
            {mode === 'hogar' ? (
              <span className="h-9 w-8 shrink-0">
                <EggScale rank={x.sizeRank} shell={x.shell} />
              </span>
            ) : (
              <span className="grid h-8 w-full max-w-[4.2rem] shrink-0 place-items-center">
                <img src={trayFor(x)} alt="" width={800} height={440} loading="lazy" className="w-full drop-shadow-[0_3px_3px_rgba(28,10,12,0.3)]" />
              </span>
            )}
            <span className="w-full min-w-0 leading-tight">
              <span className="block truncate text-[0.82rem] font-semibold">{x.short}</span>
              <span className={`block truncate text-[0.66rem] ${out ? (on ? 'font-semibold text-[#ff9aa8]' : 'font-semibold text-terra') : on ? 'text-yolk-lt' : 'text-bark'}`}>
                {out ? 'Agotado' : mode === 'negocio' ? x.size.replace('Surtido ', 'Surt. ') : pv ? money(pv) : x.size}
              </span>
            </span>
            {pr && (
              <span
                className={`absolute -right-1 -top-1.5 grid h-5 w-5 place-items-center rounded-full ${PROMO_THEMES[pr.theme].cls}`}
                title="En promoción"
              >
                <PromoIcon icon={pr.icon === 'none' ? 'destello' : pr.icon} size={11} />
              </span>
            )}
            {q > 0 && !pr && (
              <span className="absolute -right-1 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-terra px-1 text-[0.62rem] font-bold text-cream-lt ring-2 ring-cream-lt">
                {q}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

// ─── Detalle, cantidad, entrega y envío ──────────────────────────────────────

// Cantidad editable con el teclado: deja borrar y escribir libremente,
// y al salir del campo ajusta el número al mínimo permitido (y a 999 como máximo).
function QtyInput({ n, min, setN }: { n: number; min: number; setN: (f: (v: number) => number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    const v = parseInt(draft ?? '', 10)
    if (Number.isFinite(v)) setN(() => Math.min(999, Math.max(min, v)))
    setDraft(null)
  }
  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      enterKeyHint="done"
      autoComplete="off"
      maxLength={3}
      value={draft ?? String(n)}
      onFocus={(e) => {
        setDraft(String(n))
        e.currentTarget.select()
      }}
      onChange={(e) => {
        const d = e.target.value.replace(/\D/g, '').slice(0, 3)
        setDraft(d)
        const v = parseInt(d, 10)
        if (v >= min) setN(() => v)
      }}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      aria-label={`Cantidad de cubetas (mínimo ${min})`}
      title="Escribe la cantidad"
      className="h-8 w-11 rounded-lg border-b-2 border-dotted border-terra/30 bg-transparent text-center font-display text-xl font-bold tabular-nums text-ink outline-none transition-colors focus:border-solid focus:border-terra focus:bg-cream-lt"
    />
  )
}

function Detail({
  mode,
  p,
  n,
  setN,
  zone,
  setZone,
}: {
  mode: Mode
  p: Product
  n: number
  setN: (f: (v: number) => number) => void
  zone: string
  setZone: (z: string) => void
}) {
  const { add, qty, setOpen, setZone: setCartZone, count } = useCart()
  const { price, promo, cost, soldOut } = useCatalog()
  const cfg = MODES[mode]
  const out = soldOut(cfg.line, p.id)
  const min = 1
  const business = mode === 'negocio'
  // Pedido mínimo sobre el total de cubetas de la línea (se pueden combinar referencias):
  // al por mayor depende del municipio; para el hogar es MIN_HOGAR.
  const lineMin = business ? wholesaleMin(zone) : MIN_HOGAR
  const lineInCart = (business ? WHOLESALE : RETAIL).reduce((a, x) => a + qty(cfg.line, x.id), 0)
  const combined = lineInCart + n // cubetas del pedido si agrega estas
  const pv = mode === 'hogar' ? price(p.id) : null
  const pr = mode === 'hogar' ? promo(p.id) : null
  const val = pv ? cost(p.id, n) : null // total con la promoción aplicada
  const free = ZONES.free.includes(zone)
  const inCart = qty(cfg.line, p.id)
  const label = 'text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-bark'

  const send = () => {
    const item = { name: p.name, n, cost: val, promo: pr?.text }
    const msg = orderMessage({
      retail: mode === 'hogar' ? [item] : [],
      wholesale: mode === 'negocio' ? [item] : [],
      zone,
    })
    window.open(waLink(msg, mode), '_blank', 'noopener')
  }

  const addToCart = () => {
    add(cfg.line, p, n)
    setCartZone(zone)
  }
  const askSoldOut = () => window.open(waLink(soldOutMessage(p.name, business), mode), '_blank', 'noopener')

  // Botón principal (hogar y negocio): si ya hay cubetas en el carrito, se suman y, si con
  // eso se alcanza el mínimo, se abre el pedido; si con esta sola alcanza, se pide directo;
  // si no, se agrega al carrito y se invita a seguir sumando hasta el mínimo.
  const pickerTop = () => document.getElementById('pide')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  let mainAction = send
  let mainLabel = `${business ? 'Cotizar' : 'Pedir'} ${plural(n)} por WhatsApp`
  let mainIcon = <IconWhatsApp size={22} />
  if (lineInCart > 0 && combined >= lineMin) {
    mainAction = () => {
      addToCart()
      setOpen(true)
    }
    mainLabel = `Sumar al pedido y ${business ? 'cotizar' : 'pedir'} (${combined})`
    mainIcon = <IconBag size={21} />
  } else if (lineInCart > 0) {
    mainAction = () => {
      addToCart()
      pickerTop()
    }
    mainLabel = `Sumar al pedido (${combined} de ${lineMin})`
    mainIcon = <IconPlus size={21} />
  } else if (n < lineMin) {
    mainAction = () => {
      addToCart()
      pickerTop()
    }
    mainLabel = business ? 'Agregar y sumar otra referencia' : `Agregar al pedido (${n} de ${lineMin})`
    mainIcon = <IconPlus size={21} />
  }

  return (
    <div className="fade-swap flex min-w-0 flex-col px-4 pb-4 pt-2 sm:px-7 sm:pb-7 lg:pt-6">
      {/* Nombre, descripción y precio */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[1.7rem] font-semibold leading-none text-ink sm:text-[1.9rem]">{p.name}</h3>
          <p className="mt-1 text-[0.78rem] font-medium text-terra">
            {p.size} · cubeta de 30
          </p>
        </div>
        {out ? (
          <span className="mt-0.5 shrink-0 rounded-full bg-coal px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-cream-lt">Agotado</span>
        ) : mode === 'hogar' && pv ? (
          <p className="shrink-0 text-right leading-none">
            <span className="block font-display text-[1.75rem] font-bold tracking-[-0.01em] text-terra sm:text-[2.1rem]">{money(pv)}</span>
            <span className="text-[0.68rem] text-bark">por cubeta</span>
          </p>
        ) : (
          p.badge && (
            <span className="seal mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.08em]">{p.badge}</span>
          )
        )}
      </div>
      <p className="mt-1.5 text-[0.86rem] leading-snug text-bark">
        {mode === 'hogar' && pv && p.badge && (
          <span className="seal mr-1.5 inline-block rounded-full px-2 py-0.5 align-[1px] text-[0.58rem] font-bold uppercase tracking-[0.08em]">{p.badge}</span>
        )}
        {p.desc}{' '}
        {mode === 'hogar' && !pv && (
          <span className="font-medium text-ink">Precio del día: te lo confirmamos por WhatsApp. </span>
        )}
        {mode === 'hogar' && (
          <span className="font-medium text-ink">
            Pedido mínimo de {MIN_HOGAR} cubetas en total: agrégalas de a una y combina los tamaños que quieras.
          </span>
        )}
        {mode === 'negocio' && (
          <span className="font-medium text-ink">
            Precio por volumen · pedido mínimo de {MIN_MAYOR} cubetas en total ({MIN_MAYOR_BOGOTA} en Bogotá), combinando las referencias que quieras.
          </span>
        )}
      </p>

      {out ? (
        <div className="mt-4 rounded-2xl bg-coal px-4 py-4 text-cream-lt">
          <p className="font-display text-[1.35rem] font-semibold leading-tight">Agotado por el momento</p>
          <p className="mt-1 text-[0.84rem] leading-snug text-cream/75">
            ¿Quieres saber cuándo vuelve o qué otra opción te recomendamos? Escríbenos y te contamos.
          </p>
          <button
            type="button"
            onClick={askSoldOut}
            className="btn-press mt-3 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-wa text-[0.98rem] font-semibold text-white hover:brightness-105"
          >
            <IconWhatsApp size={21} /> Preguntar por WhatsApp
          </button>
        </div>
      ) : (
      <>
      {/* Cantidad: atajos + ajuste fino en una sola fila */}
      <div className="mt-3 flex items-center justify-between">
        <span className={label}>Cantidad</span>
        <span className="text-[0.7rem] text-bark">
          {plural(n)} = {(n * 30).toLocaleString('es-CO')} huevos
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <div className="flex h-11 shrink-0 items-center rounded-full bg-cream ring-1 ring-terra/15">
          <button
            type="button"
            onClick={() => setN((v) => Math.max(min, v - 1))}
            disabled={n <= min}
            className="btn-press grid h-full w-9 place-items-center rounded-full text-terra hover:bg-terra/10 disabled:opacity-30"
            aria-label="Una cubeta menos"
          >
            <IconMinus size={16} />
          </button>
          <QtyInput n={n} min={min} setN={setN} />
          <button
            type="button"
            onClick={() => setN((v) => Math.min(999, v + 1))}
            className="btn-press grid h-full w-9 place-items-center rounded-full text-terra hover:bg-terra/10"
            aria-label="Una cubeta más"
          >
            <IconPlus size={16} />
          </button>
        </div>
        <div role="radiogroup" aria-label="Cantidades rápidas" className="grid min-w-0 flex-1 grid-cols-4 gap-1">
          {presets(mode).map((c) => {
            const on = n === c
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={plural(c)}
                onClick={() => setN(() => c)}
                className={`btn-press h-11 rounded-xl font-display text-[1.15rem] font-bold transition-all ${
                  on ? 'bg-ink text-cream-lt shadow-[0_10px_22px_-12px_rgba(28,10,12,0.8)] ring-1 ring-yolk-lt/40' : 'bg-cream text-ink ring-1 ring-terra/10 hover:ring-terra/30'
                }`}
              >
                {c}
              </button>
            )
          })}
        </div>
      </div>

      {/* Entrega */}
      <fieldset className="mt-3">
        <legend className={label}>Entrega en</legend>
        <div className={`mt-1.5 grid gap-1.5 ${cfg.zones.length > 2 ? 'grid-cols-4' : 'grid-cols-2'}`}>
          {cfg.zones.map((z) => {
            const on = zone === z
            return (
              <button
                key={z}
                type="button"
                aria-pressed={on}
                onClick={() => setZone(z)}
                className={`btn-press h-9 min-w-0 truncate rounded-xl px-1 text-[0.8rem] font-semibold transition-all ${
                  on ? 'bg-ink text-cream-lt shadow' : 'bg-cream text-ink/75 ring-1 ring-terra/10 hover:text-ink'
                }`}
              >
                {z}
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* Resumen tipo recibo */}
      <div className="receipt mt-3 rounded-2xl px-4 py-2.5 text-[0.84rem]">
        <dl className="grid gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="min-w-0 truncate text-ink">
              {n} × {p.name}
            </dt>
            <dd className={`shrink-0 tabular-nums ${val?.saving ? 'text-bark line-through' : 'font-semibold text-coal'}`}>
              {val ? money(val.full) : `${(n * 30).toLocaleString('es-CO')} huevos`}
            </dd>
          </div>
          {val && val.saving > 0 && (
            <div className="flex items-baseline justify-between gap-3 font-semibold text-wa">
              <dt>Descuento por promoción</dt>
              <dd className="shrink-0 tabular-nums">−{money(val.saving)}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-ink">Domicilio a {zone}</dt>
            <dd className={`shrink-0 font-semibold ${free ? 'text-wa' : 'text-ink'}`}>{free ? 'Gratis · contraentrega' : 'Se acuerda contigo'}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-dashed border-terra/20 pt-1.5">
            <dt className={`font-semibold text-ink ${val ? 'text-[1.15rem]' : ''}`}>{val ? 'Total' : 'Precio'}</dt>
            <dd
              aria-live="polite"
              className={`shrink-0 text-right text-terra ${val ? 'font-display text-[2.15rem] font-bold leading-none tabular-nums sm:text-[2.4rem]' : 'font-semibold'}`}
            >
              {val ? money(val.total) : mode === 'hogar' ? 'Del día, por WhatsApp' : 'Por volumen, por WhatsApp'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Acciones */}
      <div className="mt-3">
        <MinProgress total={combined} min={lineMin} zone={business ? zone : ''} />
      </div>
      <button
        type="button"
        onClick={mainAction}
        className="btn-press shine relative mt-3 inline-flex h-[3.25rem] w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-wa text-[1.02rem] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(18,140,72,0.7)] hover:brightness-105"
      >
        {mainIcon}
        {mainLabel}
      </button>
      <button
        type="button"
        onClick={addToCart}
        className="btn-press mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-cream-lt text-[0.95rem] font-semibold text-terra ring-[1.5px] ring-terra/35 hover:bg-terra/5"
      >
        <IconBag size={19} /> Agregar al carrito
      </button>
      <p className="mt-2 flex items-center justify-center gap-1.5 text-[0.8rem] text-bark">
        {count > 0 ? (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 font-medium hover:text-terra">
            <IconCheck size={15} className="text-wa" /> {inCart > 0 ? `${inCart} en carrito · ver pedido` : `Ver carrito (${count})`}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            {business ? (
              <>
                <IconCheck size={15} className="text-wa" /> No pagas nada ahora
              </>
            ) : (
              <>
                <Contraentrega size="sm" /> pagas al recibir
              </>
            )}
          </span>
        )}
      </p>
      </>
      )}

      {/* Garantías en una línea */}
      <ul className="mt-3 flex flex-wrap items-center justify-between gap-x-1 gap-y-1 whitespace-nowrap border-t border-[rgb(201_160_92/0.3)] pt-3 text-[0.66rem] text-bark sm:justify-center sm:gap-x-5 sm:text-[0.72rem]">
        {(mode === 'hogar'
          ? [
              [IconTruck, 'Domicilio gratis'],
              [IconCash, 'Contraentrega'],
              [IconCheck, `Desde ${MIN_HOGAR} cubetas`],
            ]
          : [
              [IconTruck, 'Entregas a tiempo'],
              [IconCheck, 'Huevo clasificado'],
              [IconStore, '4 municipios'],
            ]
        ).map(([Icon, t]) => {
          const I = Icon as typeof IconTruck
          return (
            <li key={t as string} className="inline-flex items-center gap-1">
              <I size={12} className="shrink-0 text-terra" />
              {t as string}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
