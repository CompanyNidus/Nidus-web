import { useState } from 'react'
import hero640 from '@/assets/img/huevos-azules-y-rojos-640.webp'
import hero960 from '@/assets/img/huevos-azules-y-rojos-960.webp'
import bg960 from '@/assets/img/fondo-cubetas-de-huevos-960.webp'
import bg1280 from '@/assets/img/fondo-cubetas-de-huevos-1280.webp'
import bgMobile from '@/assets/img/fondo-cubetas-de-huevos-movil-660.webp'
import { Container } from '@/components/ui'
import { RatingBadge } from '@/components/ReviewBits'
import { plural, useCart } from '@/components/Cart'
import { EggScale, IconArrow, IconCheck, IconMinus, IconPin, IconPlus, IconTruck, IconWhatsApp } from '@/components/Icons'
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

function QuickOrder() {
  const { add, setZone } = useCart()
  const [pid, setPid] = useState('aa')
  const [n, setN] = useState(1)
  const [zone, setZ] = useState(ZONES.free[0])
  const p = RETAIL.find((x) => x.id === pid)!

  const send = () =>
    window.open(
      waLink(
        `Hola Nidus, quiero ${plural(n)} de ${p.name} (30 huevos c/u) a domicilio en ${zone}.\n\n¿Me confirman el precio y la hora de entrega?`,
      ),
      '_blank',
      'noopener',
    )

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      className="flex h-full flex-col rounded-[2rem] border border-terra/15 bg-cream-lt p-6 shadow-[0_30px_60px_-40px_rgba(139,46,26,0.55)] sm:p-8"
      aria-labelledby="pedido-rapido"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="pedido-rapido" className="whitespace-nowrap font-display text-[1.7rem] font-semibold leading-none text-ink">
          Pide aquí
        </h2>
        <span className="inline-flex items-center gap-2 rounded-full bg-wa/10 px-3 py-1 text-xs font-semibold text-wa">
          <span className="live-dot" /> <span className="sm:hidden">Por WhatsApp</span><span className="hidden sm:inline">Pedidos por WhatsApp</span>
        </span>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-ink">1. ¿Qué huevo quieres?</legend>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {RETAIL.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={pid === x.id}
              onClick={() => setPid(x.id)}
              className={`btn-press flex flex-col items-center rounded-2xl border px-2 pb-2 pt-1 transition-colors ${
                pid === x.id ? 'border-terra bg-terra/[0.07]' : 'border-terra/12 hover:border-terra/40'
              }`}
            >
              <span className="h-10 w-10">
                <EggScale rank={x.sizeRank} shell={x.shell} />
              </span>
              <span className={`text-sm font-semibold ${pid === x.id ? 'text-terra' : 'text-ink'}`}>{x.short}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <fieldset>
          <legend className="text-sm font-semibold text-ink">2. ¿Cuántas cubetas?</legend>
          <div className="mt-2.5 flex h-12 items-center justify-between rounded-full border border-terra/20">
            <button
              type="button"
              onClick={() => setN((v) => Math.max(1, v - 1))}
              className="btn-press grid h-full w-11 place-items-center rounded-full text-terra hover:bg-terra/10"
              aria-label="Una cubeta menos"
            >
              <IconMinus size={18} />
            </button>
            <span className="text-lg font-semibold tabular-nums text-coal" aria-live="polite">
              {n}
            </span>
            <button
              type="button"
              onClick={() => setN((v) => v + 1)}
              className="btn-press grid h-full w-11 place-items-center rounded-full text-terra hover:bg-terra/10"
              aria-label="Una cubeta más"
            >
              <IconPlus size={18} />
            </button>
          </div>
          <p className="mt-1.5 text-center text-xs tabular-nums text-bark">{n * 30} huevos</p>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-ink">3. ¿Dónde?</legend>
          <div className="mt-2.5 grid h-12 grid-cols-2 rounded-full bg-cream p-1">
            {ZONES.free.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={zone === z}
                onClick={() => setZ(z)}
                className={`rounded-full text-sm font-semibold transition-all ${
                  zone === z ? 'bg-ink text-cream-lt shadow' : 'text-ink/70 hover:text-ink'
                }`}
              >
                {z}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-center text-xs text-bark">Domicilio gratis</p>
        </fieldset>
      </div>

      <ul className="mt-7 hidden gap-2.5 border-t border-terra/10 pt-6 text-sm text-ink lg:grid">
        {['Domicilio gratis hasta tu puerta', 'Sin pedido mínimo: desde 1 cubeta', 'Te confirmamos el precio del día antes de despachar'].map((t) => (
          <li key={t} className="flex items-center gap-2.5">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-terra/10 text-terra">
              <IconCheck size={12} />
            </span>
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6">
        <button
          type="submit"
          className="btn-press shine relative inline-flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-wa text-[1.05rem] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(18,140,72,0.7)] hover:brightness-105"
        >
          <IconWhatsApp size={22} />
          Pedir {plural(n)} de {p.short}
        </button>
        <div className="mt-3 flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => {
              add('detal', p, n)
              setZone(zone)
            }}
            className="font-semibold text-terra underline-offset-4 hover:underline"
          >
            + Agregar al pedido
          </button>
          <a href="#mayoristas" className="text-bark underline-offset-4 hover:text-terra hover:underline">
            ¿Al por mayor?
          </a>
        </div>
      </div>
    </form>
  )
}
