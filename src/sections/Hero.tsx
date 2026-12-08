import { useEffect, useState } from 'react'
import hero640 from '@/assets/img/huevos-azules-y-rojos-640.webp'
import hero960 from '@/assets/img/huevos-azules-y-rojos-960.webp'
import bg960 from '@/assets/img/fondo-cubetas-de-huevos-960.webp'
import bg1280 from '@/assets/img/fondo-cubetas-de-huevos-1280.webp'
import bgMobile from '@/assets/img/fondo-cubetas-de-huevos-movil-660.webp'
import { Container } from '@/components/ui'
import useOpenStatus from '@/components/useOpenStatus'
import { TRAYS, TRAY_BLUE, trayFor } from '@/components/trays'
import { RatingBadge } from '@/components/ReviewBits'
import { plural, useCart } from '@/components/Cart'
import { EggScale, IconArrow, IconBag, IconClock, IconMinus, IconPin, IconPlus, IconTruck, IconWhatsApp } from '@/components/Icons'
import { RETAIL, SITE, WA_GENERAL, ZONES, waLink } from '@/site'

export default function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-titulo" className="pb-6 pt-3 sm:pt-5">
      <Container>
        <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
          {/* A · Mensaje principal, sobre foto real de la bodega */}
          <div className="hero-in relative isolate overflow-hidden rounded-[2rem] bg-coal p-6 text-cream-lt sm:p-10 lg:col-span-7 lg:p-12">
            <div aria-hidden="true" className="absolute inset-0 -z-10">
              <picture>
                <source
                  media="(min-width: 640px)"
                  srcSet={`${bg960} 960w, ${bg1280} 1280w`}
                  sizes="(min-width: 1024px) 760px, 100vw"
                />
                <img
                  src={bgMobile}
                  alt=""
                  width={660}
                  height={660}
                  fetchPriority="high"
                  decoding="async"
                  className="ken-burns h-full w-full object-cover object-[50%_60%]"
                />
              </picture>
              <div className="hero-veil absolute inset-0" />
            </div>

            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-cream-lt/12 px-3.5 py-1.5 text-sm font-medium text-cream ring-1 ring-cream-lt/15 backdrop-blur sm:mb-6">
              <IconPin size={16} className="text-yolk-lt" />
              Avícola en {SITE.address.locality}, {SITE.address.region}
            </p>

            <h1
              id="hero-titulo"
              className="font-display text-[clamp(2.45rem,5.4vw,4.6rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-cream-lt text-balance [text-shadow:0_2px_24px_rgb(26_21_16/0.45)]"
            >
              Huevos frescos a domicilio en <em className="italic text-yolk-lt">Mosquera</em> y{' '}
              <em className="italic text-yolk-lt">Funza</em>
            </h1>

            <p className="mt-4 max-w-[33rem] leading-relaxed text-cream/85 text-pretty sm:mt-6 sm:text-lg">
              Cubetas de 30 huevos B, A, AA, Extra, Jumbo y campesinos. Pide en segundos por WhatsApp y te los llevamos
              a la puerta, <strong className="font-semibold text-cream-lt">gratis y sin pedido mínimo</strong>.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-8">
              <a
                href="#productos"
                className="btn-press group inline-flex h-13 items-center gap-2.5 rounded-full bg-cream-lt px-6 font-semibold text-ink hover:bg-white"
              >
                Ver todos los huevos
                <IconArrow size={19} className="transition-transform group-hover:translate-x-1" />
              </a>
              <a
                href={WA_GENERAL}
                target="_blank"
                rel="noopener"
                className="hidden items-center gap-2 font-semibold text-cream-lt underline-offset-4 hover:underline sm:inline-flex"
              >
                <IconWhatsApp size={20} className="text-[#4fd18b]" /> {SITE.phoneDisplay}
              </a>
            </div>

            <div className="mt-5 sm:mt-10">
              <RatingBadge dark />
            </div>
          </div>

          {/* B · Pedido rápido */}
          <div className="hero-in lg:col-span-5" style={{ animationDelay: '0.1s' }}>
            <QuickOrder />
          </div>

          {/* C · Foto */}
          <figure className="group relative h-64 overflow-hidden rounded-[2rem] bg-cream-dk sm:h-72 lg:col-span-7">
            <img
              src={hero960}
              srcSet={`${hero640} 640w, ${hero960} 960w`}
              sizes="(min-width: 1024px) 700px, 92vw"
              width={960}
              height={1440}
              alt="Cubetas de huevos rojos y huevos campesinos de cáscara azul de Avícola Nidus en Mosquera"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-[50%_65%] transition-transform duration-[1.2s] ease-out group-hover:scale-105"
            />
            <figcaption className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-cream-lt/90 px-4 py-2 text-sm font-medium text-ink backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-[#93B7B5]" /> Huevo rojo y campesino azul
            </figcaption>
          </figure>

          {/* D · Domicilio gratis */}
          <a
            href="#cobertura"
            className="spot group relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-terra p-7 text-cream-lt lg:col-span-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-cream/75">Domicilio gratis · sin pedido mínimo</p>
                <p className="mt-2 font-display text-[clamp(2rem,3.4vw,2.8rem)] font-semibold leading-none">
                  {ZONES.free.join(' · ')}
                </p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream-lt/15 transition-transform group-hover:rotate-[-45deg]">
                <IconArrow size={20} />
              </span>
            </div>
            <div className="road mt-8" aria-hidden="true">
              <span className="truck">
                <IconTruck size={30} />
              </span>
            </div>
            <p className="mt-3 text-sm text-cream/75">
              Al por mayor también a {ZONES.wholesale.join(' y ')}.
            </p>
          </a>
        </div>
      </Container>
    </section>
  )
}

/** Cubetas reales que se apilan según la cantidad elegida. */

function TrayStack({ n, img }: { n: number; img: string }) {
  const layers = Math.min(n, 5)
  const step = 0.12 // cada cubeta asoma un 12 % de su alto
  const fit = 1 / (1 + step * (layers - 1))
  return (
    <div
      className="absolute inset-x-0 bottom-[11%] mx-auto aspect-[800/440] w-[64%] max-w-[310px] transition-transform duration-500 ease-out sm:w-[60%]"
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
            className={`h-full w-full select-none drop-shadow-[0_10px_12px_rgba(26,21,16,0.28)] ${i > 0 && i === layers - 1 ? 'tray-drop' : ''}`}
          />
        </div>
      ))}
      </div>
    </div>
  )
}

function QuickOrder() {
  const { add, setZone } = useCart()
  const [pid, setPid] = useState('aa')
  const [n, setN] = useState(1)
  const [zone, setZ] = useState(ZONES.free[0])
  const status = useOpenStatus()
  const p = RETAIL.find((x) => x.id === pid)!

  // Precarga las otras cubetas para que el cambio de tamaño sea instantáneo.
  useEffect(() => {
    const t = setTimeout(() => [...Object.values(TRAYS), TRAY_BLUE].forEach((src) => (new Image().src = src)), 1200)
    return () => clearTimeout(t)
  }, [])

  const send = () =>
    window.open(
      waLink(
        `Hola Nidus, quiero ${plural(n)} de ${p.name} (30 huevos c/u) a domicilio en ${zone}.\n\n¿Me confirman el precio y la hora de entrega?`,
      ),
      '_blank',
      'noopener',
    )

  const label = 'text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-bark'

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      className="luxe-card relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-cream-lt"
      aria-labelledby="pedido-rapido"
    >
      {/* Vitrina */}
      <div className="vitrine relative h-[200px] shrink-0 overflow-hidden sm:h-[240px]">
        <div className="absolute inset-x-4 top-4 z-10 flex items-start justify-between gap-2 sm:inset-x-5 sm:top-5">
          <div className="min-w-0">
            <h2
              id="pedido-rapido"
              className="font-display text-[1.55rem] font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[1.8rem]"
            >
              Pide aquí
            </h2>
            <p key={p.id} className="fade-swap mt-1.5 truncate text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-bark">
              Cubeta de 30 · <span className="hidden sm:inline">{p.short === 'Azul' ? 'Campesino ' : 'Huevo '}</span>{p.short === 'Azul' ? 'azul' : p.short}
            </p>
          </div>
          {status ? (
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ring-1 backdrop-blur ${
                status.open ? 'bg-wa/10 text-wa ring-wa/20' : 'bg-cream-lt/70 text-bark ring-ink/10'
              }`}
            >
              {status.open ? <span className="live-dot" /> : <IconClock size={13} />}
              <span className="sm:hidden">{status.short}</span>
              <span className="hidden sm:inline">{status.text}</span>
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-wa/10 px-2.5 py-1 text-[0.7rem] font-semibold text-wa ring-1 ring-wa/20">
              <span className="live-dot" /> Por WhatsApp
            </span>
          )}
        </div>

        <TrayStack n={n} img={trayFor(p)} />

        {/* Medidor de tamaño: se ve el huevo crecer en la cubeta */}
        <div className="absolute bottom-3 left-4 z-10 sm:bottom-4 sm:left-5" aria-hidden="true">
          <div className="flex h-6 items-end gap-[3px] pl-1">
            {[1, 2, 3, 4, 5].map((r) => (
              <span
                key={r}
                className={`w-[5px] rounded-full transition-all duration-500 ${r <= p.sizeRank ? 'bg-terra' : 'bg-terra/15'}`}
                style={{ height: 6 + r * 3.6 }}
              />
            ))}
          </div>
          <p key={p.id} className="fade-swap mt-1 rounded-full bg-cream/85 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-bark shadow-sm backdrop-blur-sm">
            {p.size}
          </p>
        </div>

        <div key={n} className="seal bump absolute bottom-3 right-3 z-10 grid h-[3.2rem] w-[3.2rem] place-items-center rounded-full text-center sm:bottom-4 sm:right-5 sm:h-16 sm:w-16">
          <span className="leading-none">
            <span className="block font-display text-lg font-semibold sm:text-2xl">×{n}</span>
            <span className="text-[0.55rem] font-semibold uppercase tracking-wider opacity-80 sm:text-[0.6rem]">{n * 30} und</span>
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-4 sm:p-6">
        <fieldset>
          <legend className={label}>1 · Elige tu huevo</legend>
          <div className="mt-2 grid grid-cols-6 gap-1.5">
            {RETAIL.map((x) => {
              const on = pid === x.id
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={x.name}
                  onClick={() => setPid(x.id)}
                  className={`btn-press group flex min-w-0 flex-col items-center rounded-xl pb-1.5 pt-1 transition-all ${
                    on ? 'bg-ink text-cream-lt shadow-[0_8px_18px_-10px_rgba(26,21,16,0.6)]' : 'bg-cream text-ink hover:bg-cream-dk'
                  }`}
                >
                  <span className="egg-hover h-9 w-9 sm:h-10 sm:w-10">
                    <EggScale rank={x.sizeRank} shell={x.shell} />
                  </span>
                  <span className="max-w-full truncate px-0.5 text-[0.72rem] font-semibold sm:text-xs">{x.short}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-4 grid grid-cols-[auto_1fr] gap-3">
          <fieldset>
            <legend className={label}>2 · Cubetas</legend>
            <div className="mt-2 flex h-11 items-center rounded-full bg-cream ring-1 ring-terra/10">
              <button
                type="button"
                onClick={() => setN((v) => Math.max(1, v - 1))}
                className="btn-press grid h-full w-10 place-items-center rounded-full text-terra hover:bg-terra/10 disabled:opacity-30"
                disabled={n === 1}
                aria-label="Una cubeta menos"
              >
                <IconMinus size={17} />
              </button>
              <span className="w-8 text-center text-lg font-semibold tabular-nums text-coal" aria-live="polite">
                {n}
              </span>
              <button
                type="button"
                onClick={() => setN((v) => Math.min(99, v + 1))}
                className="btn-press grid h-full w-10 place-items-center rounded-full text-terra hover:bg-terra/10"
                aria-label="Una cubeta más"
              >
                <IconPlus size={17} />
              </button>
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className={label}>3 · Entrega en</legend>
            <div className="mt-2 grid h-11 grid-cols-2 rounded-full bg-cream p-1 ring-1 ring-terra/10">
              {ZONES.free.map((z) => (
                <button
                  key={z}
                  type="button"
                  aria-pressed={zone === z}
                  onClick={() => setZ(z)}
                  className={`min-w-0 truncate rounded-full px-1 text-sm font-semibold transition-all ${
                    zone === z ? 'bg-ink text-cream-lt shadow' : 'text-ink/65 hover:text-ink'
                  }`}
                >
                  {z}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        {/* Resumen tipo recibo */}
        <div className="receipt mt-4 rounded-2xl px-4 py-3 text-sm">
          <p className={`${label} mb-2 flex items-center gap-2`}>
            <IconBag size={13} /> Tu pedido
          </p>
          <dl className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="min-w-0 truncate text-ink">
                {n} × {p.name}
              </dt>
              <dd className="shrink-0 font-semibold tabular-nums text-coal">{n * 30} huevos</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink">Domicilio a {zone}</dt>
              <dd className="shrink-0 font-semibold text-wa">Gratis</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-terra/20 pt-1.5">
              <dt className="text-ink">Precio</dt>
              <dd className="shrink-0 text-right text-bark">Del día, por WhatsApp</dd>
            </div>
          </dl>
        </div>

        <div className="mt-auto pt-4">
          <button
            type="submit"
            className="btn-press shine relative inline-flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-wa text-[1.05rem] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(18,140,72,0.7)] hover:brightness-105"
          >
            <IconWhatsApp size={22} />
            Pedir {plural(n)} de {p.shell === 'blue' ? 'huevo azul' : p.short}
          </button>
          <div className="mt-3 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => {
                add('detal', p, n)
                setZone(zone)
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-terra underline-offset-4 hover:underline"
            >
              <IconPlus size={15} /> Agregar al carrito
            </button>
            <a href="#mayoristas" className="text-bark underline-offset-4 hover:text-terra hover:underline">
              ¿Al por mayor?
            </a>
          </div>
        </div>
      </div>
    </form>
  )
}
