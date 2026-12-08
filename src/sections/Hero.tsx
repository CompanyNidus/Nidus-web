import hero640 from '@/assets/img/huevos-azules-y-rojos-640.webp'
import hero960 from '@/assets/img/huevos-azules-y-rojos-960.webp'
import { Container } from '@/components/ui'
import { IconArrow, IconCheck, IconPin, IconWhatsApp } from '@/components/Icons'
import { SITE, WA_GENERAL, ZONES } from '@/site'

const PERKS = [
  `Domicilio gratis en ${ZONES.free.join(' y ')}`,
  'Sin pedido mínimo: desde 1 cubeta',
  `Al por mayor a ${ZONES.wholesale.join(' y ')}`,
]

export default function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-titulo" className="relative overflow-hidden pb-20 pt-8 sm:pt-14 lg:pb-28">
      {/* Fondo: halo cálido */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(212,137,10,0.16),transparent)]"
      />

      <Container className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        <div className="hero-in">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-terra/20 bg-cream-lt px-3.5 py-1.5 text-sm font-medium text-terra">
            <IconPin size={16} />
            Avícola en {SITE.address.locality}, {SITE.address.region}
          </p>

          <h1
            id="hero-titulo"
            className="font-display text-[clamp(2.6rem,6.6vw,5.1rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-ink text-balance"
          >
            Huevos frescos a domicilio en <em className="font-semibold italic text-terra">Mosquera</em> y{' '}
            <em className="font-semibold italic text-terra">Funza</em>
          </h1>

          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-bark text-pretty">
            Cubetas de 30 huevos B, A, AA, Extra, Jumbo y campesinos. Te los llevamos a la puerta de tu casa,{' '}
            <strong className="font-semibold text-coal">gratis y sin pedido mínimo</strong>.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#productos"
              className="btn-press group inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-terra px-7 text-[1.05rem] font-semibold text-cream-lt shadow-[0_14px_30px_-12px_rgba(139,46,26,0.6)] transition-colors hover:bg-terra-br"
            >
              Elegir mis huevos
              <IconArrow size={20} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={WA_GENERAL}
              target="_blank"
              rel="noopener"
              className="btn-press inline-flex h-14 items-center justify-center gap-2.5 rounded-full border border-ink/15 bg-cream-lt px-7 text-[1.05rem] font-semibold text-ink transition-colors hover:border-wa hover:text-wa"
            >
              <IconWhatsApp size={21} className="text-wa" />
              Escribir al {SITE.phoneDisplay}
            </a>
          </div>

          <ul className="mt-9 grid gap-2.5 sm:grid-cols-1">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[0.98rem] text-ink">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-terra/10 text-terra">
                  <IconCheck size={15} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Foto en forma de huevo (forma de la marca) */}
        <div className="relative mx-auto w-full max-w-[460px] lg:max-w-[500px]">
          <div className="egg-mask relative aspect-[4/5] overflow-hidden bg-cream-dk shadow-[0_40px_80px_-30px_rgba(139,46,26,0.45)]">
            <img
              src={hero960}
              srcSet={`${hero640} 640w, ${hero960} 960w`}
              sizes="(min-width: 1024px) 500px, 90vw"
              width={960}
              height={1440}
              alt="Cubetas de huevos rojos y huevos campesinos de cáscara azul de Avícola Nidus en Mosquera"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="float-slow absolute -left-3 bottom-10 rounded-2xl bg-cream-lt/95 px-4 py-3 shadow-[0_18px_40px_-16px_rgba(26,21,16,0.35)] backdrop-blur sm:-left-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-bark">Cubeta</p>
            <p className="font-display text-3xl font-semibold leading-none text-terra">
              30 <span className="text-base font-medium text-ink">huevos</span>
            </p>
          </div>

          <div className="absolute -right-2 top-8 rotate-[4deg] rounded-xl bg-ink px-4 py-2.5 text-cream-lt shadow-lg sm:-right-6">
            <p className="text-sm font-semibold">Domicilio gratis</p>
            <p className="text-xs text-cream/70">{ZONES.free.join(' · ')}</p>
          </div>
        </div>
      </Container>
    </section>
  )
}
