import { Container } from '@/components/ui'
import { LogoMark } from '@/components/Brand'
import { TRAYS } from '@/components/trays'
import { IconArrow, IconCheck, IconPin } from '@/components/Icons'
import { CITY_PAGES, cityUrl, type CityPage } from '@/pages'

// Contenido propio de cada municipio: lo que Google lee para entender que esta
// página responde a «huevos en <ciudad>». Versión compacta, abajo (después del
// mapa): todo el texto sigue visible para no perder las palabras clave.
export default function CityInfo({ page }: { page: CityPage }) {
  const others = CITY_PAGES.filter((p) => p.slug !== page.slug)
  const titleStart = page.infoTitle.replace(page.city, '')

  return (
    <section id="ciudad" aria-labelledby="ciudad-titulo" className="scroll-mt-24 pb-8 sm:pb-12">
      <Container>
        <div
          className="relative isolate overflow-hidden rounded-[1.6rem] bg-[linear-gradient(150deg,#6B0F1A_0%,#3D0710_45%,#1c0a0c_100%)] p-3.5 text-cream-lt shadow-[0_30px_60px_-38px_rgba(107,15,26,0.9)] sm:rounded-[2rem] sm:p-7"
          data-reveal
        >
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 -z-10 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(226,196,140,0.35),transparent)]" />
          <LogoMark size={190} color="rgb(226 196 140 / 0.07)" className="pointer-events-none absolute -bottom-8 -right-6 -z-10 rotate-[-8deg]" />
          <div aria-hidden="true" className="gold-line absolute inset-x-8 top-0" />
          <div aria-hidden="true" className="gold-ring pointer-events-none absolute inset-0 rounded-[inherit]" />

          <div className="grid gap-x-10 gap-y-2.5 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1 rounded-full bg-[linear-gradient(100deg,#E2C48C,#B8893E)] py-0.5 pl-2 pr-2.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-coal">
                    <IconPin size={11} />
                    {page.kind === 'detal' ? `Huevos en ${page.city}` : `Por mayor en ${page.city}`}
                  </p>
                  <h2 id="ciudad-titulo" className="mt-1.5 font-display text-[1.45rem] font-semibold leading-[1.05] sm:text-[1.9rem]">
                    {titleStart}
                    <em className="gold-text italic">{page.city}</em>
                  </h2>
                </div>
                <img
                  src={TRAYS[page.kind === 'detal' ? 3 : 5]}
                  alt=""
                  width={800}
                  height={440}
                  loading="lazy"
                  decoding="async"
                  className="float-slow w-24 shrink-0 drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)] sm:w-36"
                />
              </div>
              <div className="mt-1.5 space-y-1 text-[0.73rem] leading-[1.3] text-cream/80 text-pretty sm:text-[0.88rem]">
                {page.info.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
              {page.sectors.length > 0 && (
                <div className="mt-3">
                  <p className="text-[0.56rem] font-semibold uppercase tracking-[0.18em] text-cream/45">Zonas que atendemos</p>
                  <ul className="mt-1 flex flex-wrap gap-1" aria-label="Zonas que atendemos">
                    {page.sectors.map((z) => (
                      <li
                        key={z}
                        className="rounded-full bg-cream-lt/[0.04] px-1.5 py-px text-[0.6rem] leading-[1.6] text-cream/55 ring-1 ring-cream-lt/10"
                      >
                        {z}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center gap-2.5">
              <ul className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {page.points.map((pt) => (
                  <li key={pt.t} className="rounded-xl bg-cream-lt/[0.07] px-2 py-1.5 ring-1 ring-yolk-lt/20 backdrop-blur-sm sm:p-3">
                    <h3 className="flex items-center gap-1.5 text-[0.74rem] font-semibold leading-tight text-yolk-lt sm:text-[0.84rem]">
                      <span className="seal grid h-4 w-4 shrink-0 place-items-center rounded-full">
                        <IconCheck size={10} />
                      </span>
                      {pt.t}
                    </h3>
                    <p className="mt-0.5 text-[0.66rem] leading-[1.28] text-cream/75 sm:text-[0.78rem]">{pt.d}</p>
                  </li>
                ))}
              </ul>

              {/* Cómo cotizar: solo en páginas al por mayor */}
              {page.steps && (
                <div className="rounded-xl bg-cream-lt/[0.04] px-2.5 py-2 ring-1 ring-cream-lt/10 sm:px-3 sm:py-2.5">
                  <h3 className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-cream/60">Cómo cotizar en 3 pasos</h3>
                  <ol className="mt-1.5 space-y-1">
                    {page.steps.map((s, i) => (
                      <li key={s.t} className="flex gap-2">
                        <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-yolk-lt/15 text-[0.6rem] font-bold text-yolk-lt">{i + 1}</span>
                        <p className="text-[0.66rem] leading-[1.28] text-cream/70 sm:text-[0.78rem]">
                          <span className="font-semibold text-cream-lt/90">{s.t}.</span> {s.d}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Enlaces entre municipios: ayudan a Google a recorrer el sitio */}
              <nav aria-label="Huevos en otros municipios">
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-cream/60">También llegamos a</p>
                <ul className="mt-1 flex flex-wrap gap-1">
                  {others.map((o) => (
                    <li key={o.slug}>
                      <a
                        href={cityUrl(o)}
                        className="btn-press group inline-flex items-center gap-1 rounded-full bg-cream-lt px-2.5 py-1 text-[0.7rem] font-semibold text-terra shadow-[0_8px_16px_-10px_rgba(0,0,0,0.7)] hover:bg-white"
                      >
                        {o.kind === 'detal' ? `Huevos a domicilio en ${o.city}` : `Huevos al por mayor en ${o.city}`}
                        <IconArrow size={11} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
