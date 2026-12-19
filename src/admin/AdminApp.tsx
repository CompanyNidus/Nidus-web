// Panel de administrador de Nidus (admin.avicolanidus.com).
// Pensado para el celular: editar precios de «Para mi hogar» y sus promociones,
// marcar productos agotados (hogar y negocio),
// con vista previa exacta de cómo se verá en la página.
import { useEffect, useState, type ReactNode } from 'react'
import { LogoMark, Wordmark } from '@/components/Brand'
import PromoTag, { PROMO_FONTS, PROMO_ICONS, PROMO_THEMES, PromoIcon } from '@/components/PromoTag'
import { trayFor } from '@/components/trays'
import { EggScale, IconArrow, IconCheck, IconClose } from '@/components/Icons'
import { DEFAULT_PROMO, EMPTY_CATALOG, money, type Catalog, type Promo, type PromoFont, type PromoIcon as PIcon, type PromoTheme } from '@/data/catalog'
import { parseDeal } from '@/data/promos'
import { RETAIL, SITE, WHOLESALE, type Product } from '@/site'
import { ApiError, activate, loadCatalog, loadSession, needsSetup, saveCatalog, signIn, signOut, type Session } from './api'
import Team from './Team'
import { olvidarRegistros } from './sistema/datos'
import { EnlaceInstalar } from './sistema/instalar'
import Sistema from './sistema/Sistema'

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(loadSession)
  const logout = () => {
    if (session) signOut(session)
    olvidarRegistros()
    setSession(null)
  }
  return session ? <Sistema session={session} onLogout={logout} /> : <Login onIn={setSession} />
}

// ─── Inicio de sesión ────────────────────────────────────────────────────────

function Login({ onIn }: { onIn: (s: Session) => void }) {
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [code, setCode] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [setup, setSetup] = useState(false) // true = todavía no existe ninguna cuenta

  useEffect(() => {
    needsSetup()
      .then(setSetup)
      .catch(() => {})
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      onIn(setup ? await activate(code, email, pass) : await signIn(email, pass))
    } catch (err) {
      setMsg((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative isolate overflow-hidden flex min-h-dvh flex-col bg-[linear-gradient(170deg,#86182A_0%,#6B0F1A_38%,#3D0710_100%)] text-cream-lt">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(70%_45%_at_50%_0%,rgb(226_196_140/0.22),transparent_70%)]" />
      <LogoMark size={340} color="rgb(226 196 140 / 0.06)" className="pointer-events-none absolute -right-24 top-24 -z-10 rotate-[-10deg]" />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-8 pt-[max(3.5rem,env(safe-area-inset-top))]">
        <div className="hero-in flex flex-col items-center text-center">
          <span className="grid h-24 w-24 place-items-center rounded-full bg-cream-lt shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7),inset_0_0_0_2px_rgba(184,137,62,0.6)]">
            <LogoMark size={62} />
          </span>
          <Wordmark className="mt-5 text-[2.4rem] text-cream-lt" />
          <p className="mt-1 font-brand text-[0.7rem] font-semibold tracking-[0.4em] text-yolk-lt">PANEL DE ADMINISTRADOR</p>
        </div>

        <form onSubmit={submit} className="hero-in mt-10 rounded-[2rem] bg-cream-lt p-6 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]" style={{ animationDelay: '0.1s' }}>
          <h1 className="font-display text-[1.9rem] font-semibold leading-none text-terra">{setup ? 'Crea tu cuenta' : 'Bienvenido'}</h1>
          <p className="mt-1.5 text-sm text-bark">
            {setup ? 'Es la primera vez: usa tu código de activación y elige una contraseña.' : 'Ingresa para manejar el inventario, las ventas y los precios.'}
          </p>

          {setup && (
            <label className="mt-5 block">
              <span className="text-sm font-semibold">Código de activación</span>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                autoCapitalize="characters"
                autoComplete="off"
                className="field mt-1.5 h-12 tracking-widest"
                placeholder="NIDUS-XXXX-XXXX"
              />
            </label>
          )}

          <label className="mt-5 block">
            <span className="text-sm font-semibold">Correo</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field mt-1.5 h-12"
              placeholder="tucorreo@ejemplo.com"
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-semibold">Contraseña</span>
            <span className="relative mt-1.5 block">
              <input
                type={show ? 'text' : 'password'}
                autoComplete={setup ? 'new-password' : 'current-password'}
                required
                minLength={setup ? 8 : undefined}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="field h-12 pr-20"
                placeholder={setup ? 'Mínimo 8 caracteres' : '••••••••'}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-lg px-3 text-xs font-semibold text-terra hover:bg-terra/10"
              >
                {show ? 'Ocultar' : 'Mostrar'}
              </button>
            </span>
          </label>

          {msg && (
            <p role="alert" className="mt-4 rounded-xl bg-terra/10 px-3.5 py-2.5 text-sm font-medium text-terra">
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-press shine relative mt-5 flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#86182A,#6B0F1A_60%,#4A0A12)] text-[1.02rem] font-semibold text-cream-lt shadow-[0_18px_34px_-16px_rgba(107,15,26,0.9)] disabled:opacity-50"
          >
            {busy ? <Spinner /> : <>{setup ? 'Crear mi cuenta' : 'Ingresar'} <IconArrow size={18} /></>}
          </button>
          {!setup && (
            <p className="mt-3 text-center text-xs leading-relaxed text-bark">¿Olvidaste tu contraseña? Otro administrador puede quitar tu cuenta y crearla de nuevo.</p>
          )}
        </form>

        <EnlaceInstalar />
        <a href={SITE.url} className="mx-auto mt-auto pt-8 text-xs text-cream/60 hover:text-cream-lt">
          ← Volver a avicolanidus.com
        </a>
      </div>
    </div>
  )
}

// ─── Panel ───────────────────────────────────────────────────────────────────

/** Precios al detal y agotados. `embedded`: dentro del sistema (sin encabezado propio ni equipo). */
export function Panel({ session, onLogout, embedded = false }: { session: Session; onLogout: () => void; embedded?: boolean }) {
  const [saved, setSaved] = useState<Catalog | null>(null)
  const [draft, setDraft] = useState<Catalog>(EMPTY_CATALOG)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [loadError, setLoadError] = useState(false)

  // Si no se puede leer lo publicado, no se deja editar: así nunca se borra por accidente.
  const load = () => {
    setLoadError(false)
    loadCatalog()
      .then((c) => {
        setSaved(c)
        setDraft(c)
      })
      .catch(() => setLoadError(true))
  }
  useEffect(load, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4200)
    return () => clearTimeout(t)
  }, [toast])

  // Cuántos productos cambiaron frente a lo publicado.
  const sig = (c: Catalog, id: string) =>
    JSON.stringify([c.prices[id] ?? null, { ...DEFAULT_PROMO, ...c.promos[id] }, !!c.soldOut[`detal:${id}`]])
  const changes = saved
    ? RETAIL.filter((p) => sig(draft, p.id) !== sig(saved, p.id)).length +
      WHOLESALE.filter((p) => !!draft.soldOut[`mayor:${p.id}`] !== !!saved.soldOut[`mayor:${p.id}`]).length
    : 0
  // Interruptores de agotado de un producto: uno por cada línea en la que se vende.
  const stockFor = (id: string): Stock[] =>
    (
      [
        ['detal', 'Para mi hogar', RETAIL],
        ['mayor', 'Para mi negocio', WHOLESALE],
      ] as const
    )
      .filter(([, , list]) => list.some((x) => x.id === id))
      .map(([line, label]) => ({
        label,
        out: !!draft.soldOut[`${line}:${id}`],
        set: (v: boolean) => setOut(`${line}:${id}`, v),
      }))
  const setOut = (key: string, v: boolean) =>
    setDraft((d) => {
      const soldOut = { ...d.soldOut }
      if (v) soldOut[key] = true
      else delete soldOut[key]
      return { ...d, soldOut }
    })

  const setPrice = (id: string, v: number | null) => setDraft((d) => ({ ...d, prices: { ...d.prices, [id]: v } }))
  const setPromo = (id: string, patch: Partial<Promo>) =>
    setDraft((d) => ({ ...d, promos: { ...d.promos, [id]: { ...DEFAULT_PROMO, ...d.promos[id], ...patch } } }))

  const publish = async () => {
    // Una promoción encendida sin texto no se publica (no se vería nada).
    const empty = RETAIL.find((p) => draft.promos[p.id]?.on && !draft.promos[p.id]?.text.trim())
    if (empty) {
      setOpen(empty.id)
      return setToast({ ok: false, text: `Escribe el texto de la promoción de ${empty.name} o apágala.` })
    }
    setBusy(true)
    try {
      const updatedAt = await saveCatalog(session, draft)
      const next = { ...draft, updatedAt }
      setSaved(next)
      setDraft(next)
      setToast({ ok: true, text: '¡Publicado! Ya se ve en la página.' })
    } catch (err) {
      if (err instanceof ApiError && err.expired) return onLogout()
      setToast({ ok: false, text: (err as Error).message })
    } finally {
      setBusy(false)
    }
  }

  const priced = RETAIL.filter((p) => draft.prices[p.id]).length
  const promos = RETAIL.filter((p) => draft.promos[p.id]?.on).length
  const outCount = Object.keys(draft.soldOut).length
  const hour = new Date().getHours()
  const hello = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div data-sin-barra={embedded || undefined} className={embedded ? 'pb-24' : 'min-h-dvh bg-cream pb-36'}>
      {/* Encabezado */}
      {!embedded && <header className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#86182A_0%,#6B0F1A_45%,#3D0710_100%)] px-5 pb-16 pt-[max(1rem,env(safe-area-inset-top))] text-cream-lt">
        <LogoMark size={260} color="rgb(226 196 140 / 0.07)" className="pointer-events-none absolute -right-16 -top-6 -z-10 rotate-[-10deg]" />
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <span className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-lt">
              <LogoMark size={26} />
            </span>
            <span className="leading-none">
              <Wordmark className="text-lg" />
              <span className="mt-1 block font-brand text-[0.55rem] font-semibold tracking-[0.3em] text-yolk-lt">PANEL</span>
            </span>
          </span>
          <span className="flex items-center gap-1.5">
            <a href={SITE.url} target="_blank" rel="noopener" className="h-9 rounded-full px-3 text-xs font-semibold leading-9 text-cream-lt ring-1 ring-cream-lt/25 hover:bg-cream-lt/10">
              Ver página
            </a>
            <button type="button" onClick={onLogout} className="h-9 rounded-full bg-cream-lt/10 px-3 text-xs font-semibold text-cream-lt hover:bg-cream-lt/20">
              Salir
            </button>
          </span>
        </div>
        <div className="mx-auto mt-7 max-w-xl">
          <p className="text-sm text-cream/70">{hello}</p>
          <h1 className="font-display text-[2.2rem] font-semibold leading-none">Precios y promociones</h1>
          <p className="mt-2 text-sm text-cream/75">
            Y productos <strong className="font-semibold text-cream-lt">agotados</strong> de «Para mi hogar» y «Para mi negocio».
          </p>
        </div>
      </header>}

      <main className={`relative z-10 ${embedded ? 'mt-1' : 'mx-auto -mt-10 max-w-xl px-4'}`}>
        {/* Resumen */}
        <div className="grid max-w-xl grid-cols-3 gap-2.5">
          <Stat n={priced} l="con precio" />
          <Stat n={promos} l="en promoción" gold />
          <Stat n={outCount} l={outCount === 1 ? 'agotado' : 'agotados'} />
        </div>
        {saved?.updatedAt && (
          <p className="mt-3 text-center text-xs text-bark">Última publicación: {new Date(saved.updatedAt).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}</p>
        )}

        {loadError ? (
          <div className="mt-6 rounded-2xl bg-cream-lt p-5 text-center text-sm text-ink ring-1 ring-terra/20">
            No se pudieron cargar los precios. Revisa tu internet.
            <button type="button" onClick={load} className="btn-press mx-auto mt-3 block h-11 rounded-full bg-terra px-6 font-semibold text-cream-lt">
              Reintentar
            </button>
          </div>
        ) : !saved ? (
          <div className="grid place-items-center py-20 text-terra">
            <Spinner />
          </div>
        ) : (
          <>
          <ul className={embedded ? 'mt-4 grid items-start gap-3.5 xl:grid-cols-2' : 'mt-4 space-y-3'}>
            {RETAIL.map((p) => (
              <ProductCard
                key={p.id}
                p={p}
                price={draft.prices[p.id] ?? null}
                promo={{ ...DEFAULT_PROMO, ...draft.promos[p.id] }}
                open={open === p.id}
                onToggle={() => setOpen((o) => (o === p.id ? null : p.id))}
                setPrice={(v) => setPrice(p.id, v)}
                setPromo={(patch) => setPromo(p.id, patch)}
                stock={stockFor(p.id)}
              />
            ))}
            {/* Referencias que solo se venden al por mayor */}
            {WHOLESALE.filter((w) => !RETAIL.some((r) => r.id === w.id)).map((p) => (
              <WholesaleCard key={p.id} p={p} stock={stockFor(p.id)} />
            ))}
          </ul>

          </>
        )}
        <p className="mt-6 text-center text-xs leading-relaxed text-bark">
          Si dejas un precio vacío, la página muestra «Precio del día» y lo confirmas por WhatsApp.
          <br />
          Un producto agotado se ve como «Agotado por el momento» y el cliente puede preguntar por WhatsApp.
        </p>
        {!embedded && <Team session={session} onExpired={onLogout} />}
      </main>

      {/* Barra para publicar */}
      <div className={`fixed inset-x-0 z-40 px-3 ${embedded ? 'bottom-3 lg:left-[264px]' : 'bottom-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]'}`}>
        {toast && (
          <p
            role="status"
            className={`bar-in mx-auto mb-2 flex max-w-xl items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-[0_18px_40px_-14px_rgba(28,10,12,0.5)] ${
              toast.ok ? 'bg-wa text-white' : 'bg-terra text-cream-lt'
            }`}
          >
            {toast.ok ? <IconCheck size={18} /> : <IconClose size={18} />}
            {toast.text}
          </p>
        )}
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-[1.4rem] bg-coal/95 p-2.5 pl-4 text-cream-lt shadow-[0_20px_40px_-12px_rgba(28,10,12,0.6)] backdrop-blur">
          <span className="min-w-0 text-sm leading-tight">
            {changes > 0 ? (
              <>
                <strong className="block font-semibold text-yolk-lt">
                  {changes} {changes === 1 ? 'cambio' : 'cambios'} sin publicar
                </strong>
                <button type="button" onClick={() => saved && setDraft(saved)} className="text-xs text-cream/70 underline underline-offset-2">
                  Descartar
                </button>
              </>
            ) : (
              <span className="flex items-center gap-2 text-cream/75">
                <IconCheck size={16} className="text-[#7fd9a4]" /> Todo publicado
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={publish}
            disabled={busy || changes === 0}
            className="btn-press inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#E2C48C,#B8893E)] px-5 text-[0.95rem] font-semibold text-coal shadow-[0_10px_24px_-10px_rgba(184,137,62,0.9)] disabled:opacity-40"
          >
            {busy ? <Spinner /> : 'Publicar cambios'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Stat({ n, l, gold = false }: { n: number; l: string; gold?: boolean }) {
  return (
    <div className={`rounded-[1.3rem] p-3.5 text-center shadow-[0_20px_40px_-28px_rgba(28,10,12,0.6)] ${gold ? 'seal' : 'bg-cream-lt ring-1 ring-[rgb(201_160_92/0.3)]'}`}>
      <p className={`font-display text-[2rem] font-bold leading-none ${gold ? '' : 'text-terra'}`}>{n}</p>
      <p className={`mt-1 text-[0.7rem] font-medium ${gold ? 'opacity-80' : 'text-bark'}`}>{l}</p>
    </div>
  )
}

// ─── Tarjeta de producto ─────────────────────────────────────────────────────

function ProductCard({
  p,
  price,
  promo,
  open,
  onToggle,
  setPrice,
  setPromo,
  stock,
}: {
  p: Product
  price: number | null
  promo: Promo
  open: boolean
  onToggle: () => void
  setPrice: (v: number | null) => void
  setPromo: (patch: Partial<Promo>) => void
  stock: Stock[]
}) {
  const out = stock.some((x) => x.out)
  const [text, setText] = useState(price ? price.toLocaleString('es-CO') : '')
  useEffect(() => setText(price ? price.toLocaleString('es-CO') : ''), [price])

  return (
    <li className="overflow-hidden rounded-[1.6rem] bg-cream-lt shadow-[0_24px_44px_-30px_rgba(28,10,12,0.55)] ring-1 ring-[rgb(201_160_92/0.3)]">
      <div className="flex items-center gap-3 p-3.5">
        <span className={`vitrine grid h-16 w-[4.6rem] shrink-0 place-items-center overflow-hidden rounded-2xl ${out ? 'opacity-50 grayscale' : ''}`}>
          <img src={trayFor(p)} alt="" width={800} height={440} className="w-[94%] drop-shadow-[0_5px_5px_rgba(28,10,12,0.25)]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="font-display text-[1.35rem] font-semibold leading-none text-ink">{p.name}</span>
          </span>
          <span className="mt-1 block text-xs text-bark">{p.size} · cubeta de 30</span>
          {out && <OutBadge stock={stock} />}
          {promo.on && promo.text.trim() && <PromoTag promo={promo} size="sm" className="mt-1.5" />}
        </span>
      </div>

      {/* Precio */}
      <div className="px-3.5 pb-3.5">
        <StockSwitches stock={stock} name={p.name} />

        <label className="block">
          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-bark">Precio por cubeta</span>
          <span className="mt-1.5 flex h-14 items-center rounded-2xl bg-cream px-4 ring-1 ring-terra/15 focus-within:ring-2 focus-within:ring-terra">
            <span className="font-display text-2xl font-bold text-terra">$</span>
            <input
              inputMode="numeric"
              enterKeyHint="done"
              value={text}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 7)
                const n = digits ? Number(digits) : null
                setText(n ? n.toLocaleString('es-CO') : '')
                setPrice(n)
              }}
              placeholder="Sin precio (precio del día)"
              className="h-full min-w-0 flex-1 bg-transparent pl-2 font-display text-[1.6rem] font-bold text-ink outline-none placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-bark/70"
              aria-label={`Precio de ${p.name}`}
            />
            {text && (
              <button type="button" onClick={() => setPrice(null)} className="grid h-8 w-8 place-items-center rounded-full text-bark hover:bg-terra/10" aria-label="Quitar precio">
                <IconClose size={15} />
              </button>
            )}
          </span>
        </label>

        {/* Promoción */}
        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-terra/10">
          <span className="leading-tight">
            <span className="block text-[0.95rem] font-semibold text-ink">Promoción</span>
            <span className="text-xs text-bark">{promo.on ? 'Activa en la página' : 'Apagada'}</span>
          </span>
          <Switch
            on={promo.on}
            onChange={(v) => {
              setPromo({ on: v })
              if (v && !open) onToggle()
            }}
            label={`Promoción de ${p.name}`}
          />
        </div>

        {promo.on && (
          <button type="button" onClick={onToggle} className="mt-2 flex w-full items-center justify-center gap-1.5 py-1.5 text-sm font-semibold text-terra">
            {open ? 'Ocultar diseño de la promoción' : 'Editar texto y diseño'}
            <IconArrow size={15} className={`transition-transform ${open ? '-rotate-90' : 'rotate-90'}`} />
          </button>
        )}
        {promo.on && open && <PromoEditor p={p} price={price} promo={promo} setPromo={setPromo} />}
      </div>
    </li>
  )
}

type Stock = { label: string; out: boolean; set: (v: boolean) => void }

function OutBadge({ stock }: { stock: Stock[] }) {
  const lines = stock.filter((x) => x.out)
  const text = lines.length === stock.length ? 'Agotado' : `Agotado en ${lines[0].label.replace('Para mi ', '')}`
  return <span className="mt-1.5 inline-block rounded-full bg-coal px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-cream-lt">{text}</span>
}

/** Interruptores de «Agotado» del producto: uno por línea (hogar / negocio). */
function StockSwitches({ stock, name }: { stock: Stock[]; name: string }) {
  return (
    <div className="mb-3 overflow-hidden rounded-2xl bg-cream ring-1 ring-terra/10">
      {stock.map((x, i) => (
        <div
          key={x.label}
          className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors ${x.out ? 'bg-terra/10' : ''} ${i ? 'border-t border-terra/10' : ''}`}
        >
          <span className="leading-tight">
            <span className="block text-[0.95rem] font-semibold text-ink">
              Agotado{stock.length > 1 ? <span className="font-normal text-bark"> · {x.label}</span> : ''}
            </span>
            <span className={`text-xs ${x.out ? 'font-semibold text-terra' : 'text-bark'}`}>
              {x.out ? 'La página dice «Agotado por el momento»' : 'Disponible para pedir'}
            </span>
          </span>
          <Switch on={x.out} onChange={x.set} label={`${name} agotado (${x.label})`} tone="out" />
        </div>
      ))}
    </div>
  )
}

/** Producto que solo se vende al por mayor: sin precio ni promoción, solo disponibilidad. */
function WholesaleCard({ p, stock }: { p: Product; stock: Stock[] }) {
  const out = stock.some((x) => x.out)
  return (
    <li className="overflow-hidden rounded-[1.6rem] bg-cream-lt shadow-[0_24px_44px_-30px_rgba(28,10,12,0.55)] ring-1 ring-[rgb(201_160_92/0.3)]">
      <div className="flex items-center gap-3 p-3.5">
        <span className={`vitrine grid h-16 w-[4.6rem] shrink-0 place-items-center overflow-hidden rounded-2xl ${out ? 'opacity-50 grayscale' : ''}`}>
          <img src={trayFor(p)} alt="" width={800} height={440} className="w-[94%] drop-shadow-[0_5px_5px_rgba(28,10,12,0.25)]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="font-display text-[1.35rem] font-semibold leading-none text-ink">{p.name}</span>
          <span className="mt-1 block text-xs text-bark">Solo para negocio · se cotiza por WhatsApp</span>
          {out && <OutBadge stock={stock} />}
        </span>
      </div>
      <div className="px-3.5 pb-0.5">
        <StockSwitches stock={stock} name={p.name} />
      </div>
    </li>
  )
}

function Switch({ on, onChange, label, tone = 'ok' }: { on: boolean; onChange: (v: boolean) => void; label: string; tone?: 'ok' | 'out' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ${on ? (tone === 'out' ? 'bg-terra' : 'bg-wa') : 'bg-ink/20'}`}
    >
      <span
        className={`absolute left-0 top-1 h-6 w-6 rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.3)] transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] ${
          on ? 'translate-x-7' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

// ─── Editor de promoción + vista previa ──────────────────────────────────────

const SUGGESTIONS = ['¡Oferta de la semana!', '2 cubetas por $35.000', 'Lleva 3 y ahorra', 'Precio especial hoy', 'Nuevo']

function PromoEditor({ p, price, promo, setPromo }: { p: Product; price: number | null; promo: Promo; setPromo: (patch: Partial<Promo>) => void }) {
  const label = 'text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-bark'
  const deal = price ? parseDeal(promo.text, price) : null
  return (
    <div className="fade-swap mt-2 space-y-5 rounded-[1.4rem] bg-cream p-4 ring-1 ring-[rgb(201_160_92/0.35)]">
      {/* Texto */}
      <label className="block">
        <span className="flex items-center justify-between">
          <span className={label}>Texto de la promoción</span>
          <span className="text-[0.68rem] tabular-nums text-bark">{promo.text.length}/60</span>
        </span>
        <textarea
          value={promo.text}
          maxLength={60}
          rows={2}
          onChange={(e) => setPromo({ text: e.target.value })}
          placeholder="Escribe aquí, tal cual quieres que aparezca"
          className="mt-1.5 block w-full resize-none rounded-2xl bg-cream-lt px-4 py-3 text-base text-ink ring-1 ring-terra/15 outline-none focus:ring-2 focus:ring-terra"
        />
        <span className="mt-1.5 block text-xs text-bark">Aparece exactamente como lo escribas: signos, números y emojis incluidos.</span>
        {/* Le avisa a quien edita si la página va a usar esta promoción en el total */}
        {promo.text.trim() && (
          <span
            role="status"
            className={`mt-2 block rounded-xl px-3 py-2 text-xs font-medium leading-snug ring-1 ${
              deal ? 'bg-[#e7f3ec] text-[#0d6b37] ring-wa/20' : 'bg-cream-lt text-bark ring-terra/10'
            }`}
          >
            {deal
              ? `✓ El total se calcula solo: ${deal.qty} cubetas = ${money(deal.total)}`
              : price
                ? 'Esta promoción es solo un aviso: no cambia el total. Para que lo cambie, escríbela así: «2 cubetas x 30.000», con un precio menor al normal.'
                : 'Escribe primero el precio por cubeta para que la promoción pueda cambiar el total.'}
          </span>
        )}
        <span className="mt-2 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => setPromo({ text: s })} className="rounded-full bg-cream-lt px-3 py-1.5 text-xs font-medium text-terra ring-1 ring-terra/15 hover:bg-white">
              {s}
            </button>
          ))}
        </span>
      </label>

      {/* Color */}
      <Field title="Color">
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(PROMO_THEMES) as PromoTheme[]).map((k) => {
            const on = promo.theme === k
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setPromo({ theme: k })}
                className={`flex flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 text-center text-[0.7rem] font-semibold leading-tight transition-all ${
                  on ? 'bg-ink text-cream-lt ring-1 ring-yolk-lt/50' : 'bg-cream-lt text-ink ring-1 ring-terra/10'
                }`}
              >
                <span className="h-7 w-7 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: PROMO_THEMES[k].swatch }} />
                <span>{PROMO_THEMES[k].label}</span>
              </button>
            )
          })}
        </div>
      </Field>

      {/* Letra */}
      <Field title="Tipo de letra">
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(PROMO_FONTS) as PromoFont[]).map((k) => {
            const on = promo.font === k
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setPromo({ font: k })}
                className={`flex flex-col items-center rounded-xl py-2 transition-all ${on ? 'bg-ink text-cream-lt ring-1 ring-yolk-lt/50' : 'bg-cream-lt text-ink ring-1 ring-terra/10'}`}
              >
                <span className={`text-2xl leading-none ${PROMO_FONTS[k].cls}`}>Aa</span>
                <span className="mt-1 text-[0.68rem] font-semibold">{PROMO_FONTS[k].label}</span>
              </button>
            )
          })}
        </div>
      </Field>

      {/* Opciones */}
      <div className="grid grid-cols-2 gap-2">
        <Toggle on={promo.upper} onChange={(v) => setPromo({ upper: v })} title="MAYÚSCULAS" sub="Todo en mayúscula" />
        <Toggle on={promo.shine} onChange={(v) => setPromo({ shine: v })} title="Brillo" sub="Destello animado" />
      </div>

      {/* Ícono */}
      <Field title="Ícono">
        <div className="grid grid-cols-6 gap-1.5">
          {(Object.keys(PROMO_ICONS) as PIcon[]).map((k) => {
            const on = promo.icon === k
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                aria-label={PROMO_ICONS[k]}
                title={PROMO_ICONS[k]}
                onClick={() => setPromo({ icon: k })}
                className={`grid h-11 place-items-center rounded-xl transition-all ${on ? 'bg-ink text-yolk-lt ring-1 ring-yolk-lt/50' : 'bg-cream-lt text-terra ring-1 ring-terra/10'}`}
              >
                {k === 'none' ? <span className="text-[0.6rem] font-semibold">Ninguno</span> : <PromoIcon icon={k} size={18} />}
              </button>
            )
          })}
        </div>
      </Field>

      {/* Vista previa */}
      <Field title="Así se verá en la página">
        <Preview p={p} price={price} promo={promo} />
      </Field>
    </div>
  )
}

function Field({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-bark">{title}</p>
      {children}
    </div>
  )
}

function Toggle({ on, onChange, title, sub }: { on: boolean; onChange: (v: boolean) => void; title: string; sub: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-all ${on ? 'bg-ink text-cream-lt ring-1 ring-yolk-lt/50' : 'bg-cream-lt text-ink ring-1 ring-terra/10'}`}
    >
      <span className="leading-tight">
        <span className="block text-xs font-bold">{title}</span>
        <span className={`text-[0.66rem] ${on ? 'text-cream/70' : 'text-bark'}`}>{sub}</span>
      </span>
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${on ? 'bg-yolk-lt text-coal' : 'ring-1 ring-terra/25'}`}>{on && <IconCheck size={12} />}</span>
    </button>
  )
}

/** Réplica de cómo aparece el producto en «Pide aquí». */
function Preview({ p, price, promo }: { p: Product; price: number | null; promo: Promo }) {
  const show = promo.text.trim() ? promo : { ...promo, text: 'Tu texto aquí' }
  return (
    <div className="overflow-hidden rounded-[1.4rem] bg-cream-lt shadow-[0_20px_40px_-28px_rgba(28,10,12,0.6)] ring-1 ring-[rgb(201_160_92/0.35)]">
      <div className="vitrine relative h-40">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 text-center font-display text-[6rem] font-bold italic leading-none text-terra/[0.07]">
          {p.short && p.short.length <= 3 ? p.short : (p.short ?? '').slice(0, 1)}
        </span>
        <img src={trayFor(p)} alt="" width={800} height={440} className="absolute inset-x-0 bottom-4 mx-auto w-[62%] drop-shadow-[0_10px_12px_rgba(28,10,12,0.28)]" />
        <div className="absolute left-2.5 top-2.5 max-w-[85%]">
          <PromoTag promo={show} size="md" />
        </div>
      </div>
      <div className="flex items-center gap-2.5 border-t border-[rgb(201_160_92/0.25)] p-3">
        <span className="h-10 w-9 shrink-0">
          <EggScale rank={p.sizeRank} shell={p.shell} />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-display text-lg font-semibold text-ink">{p.name}</span>
          {price ? (
            <span className="font-display text-xl font-bold text-terra">
              {money(price)} <span className="font-sans text-xs font-normal text-bark">/ cubeta</span>
            </span>
          ) : (
            <span className="text-xs text-bark">Precio del día</span>
          )}
        </span>
      </div>
    </div>
  )
}

function Spinner() {
  return <span className="h-5 w-5 animate-spin rounded-full border-2 border-current/25 border-t-current" aria-label="Cargando" />
}
