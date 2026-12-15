import { useState } from 'react'
import { Container, Eyebrow, H2 } from '@/components/ui'
import useOpenStatus from '@/components/useOpenStatus'
import CoverageMap3D, { ALL, PLACES } from '@/components/CoverageMap3D'
import { IconArrow, IconCheck, IconClock, IconClose, IconExpand, IconHome, IconStore, IconTruck } from '@/components/Icons'
import { MIN_HOGAR, SITE, ZONES, wholesaleMin } from '@/site'
import Contraentrega from '@/components/Contraentrega'
import { CITY_PAGES, cityUrl } from '@/pages'

// Texto descriptivo de cada enlace (lo que busca la gente, no solo el nombre).
const ENLACES: Record<string, string> = {
  'huevos-a-domicilio-mosquera': 'Huevos a domicilio gratis y contraentrega en Mosquera',
  'huevos-a-domicilio-funza': 'Huevos a domicilio gratis y contraentrega en Funza',
  'huevos-al-por-mayor-madrid': 'Huevos al por mayor en Madrid para tiendas y restaurantes',
  'huevos-al-por-mayor-bogota': 'Huevos al por mayor en Bogotá para restaurantes y panaderías',
}

// Domicilios: mapa 3D real + qué se vende en cada municipio.
//  · Al detal (para el hogar): solo Mosquera y Funza, domicilio gratis y contraentrega.
//  · Al por mayor (para negocios): en los cuatro municipios.
export default function Coverage({ initialSel = ALL }: { initialSel?: string }) {
  const [sel, setSel] = useState(initialSel)
  const status = useOpenStatus()
  const place = PLACES.find((p) => p.name === sel)
  const all = [...ZONES.free, ...ZONES.wholesale]

  return (
    <section id="cobertura" aria-labelledby="cobertura-titulo" className="scroll-mt-20 py-10 sm:py-16">
      <Container>
        <div className="mb-6 sm:mb-8" data-reveal>
          <Eyebrow>Domicilios</Eyebrow>
          <H2 id="cobertura-titulo">
            ¿Hasta dónde <em className="italic text-terra">llegamos?</em>
          </H2>
        </div>

        {/* Mapa 3D */}
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-coal text-cream-lt shadow-[0_50px_90px_-50px_rgba(28,10,12,0.85)] ring-1 ring-[rgb(201_160_92/0.35)]" data-reveal>
          <div className="relative h-[400px] sm:h-[520px]">
            <CoverageMap3D sel={sel} onSel={setSel} />

            {/* Leyenda */}
            <ul className="pointer-events-none absolute left-3 top-3 z-10 space-y-1 rounded-2xl bg-coal/60 px-3 py-2 text-[0.7rem] font-medium text-cream-lt ring-1 ring-cream-lt/15 backdrop-blur-md">
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-yolk-lt shadow-[0_0_0_3px_rgb(226_196_140/0.25)]" /> Detal y por mayor
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C2283F] shadow-[0_0_0_3px_rgb(194_40_63/0.3)]" /> Solo por mayor
              </li>
            </ul>

            {/* Lo que hay en el municipio elegido */}
            {place && (
              <div
                key={place.name}
                className="fade-swap absolute inset-x-3 bottom-3 z-10 rounded-2xl bg-coal/70 p-3.5 ring-1 ring-cream-lt/15 backdrop-blur-md sm:left-auto sm:right-4 sm:w-80"
              >
                <p className="font-display text-2xl font-semibold leading-none">{place.name}</p>
                <ul className="mt-2.5 grid grid-cols-2 gap-1.5 text-[0.72rem] font-semibold">
                  <li
                    className={`flex items-center gap-1.5 rounded-xl px-2 py-1.5 ${
                      place.kind === 'detal' ? 'bg-yolk-lt/15 text-yolk-lt' : 'bg-cream-lt/5 text-cream/45 line-through'
                    }`}
                  >
                    {place.kind === 'detal' ? <IconCheck size={13} /> : <IconClose size={13} />} Al detal
                  </li>
                  <li className="flex items-center gap-1.5 rounded-xl bg-[#C2283F]/25 px-2 py-1.5 text-[#ffd5db]">
                    <IconCheck size={13} /> Al por mayor
                  </li>
                </ul>
                <p className="mt-2 text-[0.72rem] leading-snug text-cream/70">
                  {place.kind === 'detal'
                    ? `Domicilio gratis y contraentrega (pagas al recibir), desde ${MIN_HOGAR} cubetas.`
                    : `Solo pedidos al por mayor, desde ${wholesaleMin(place.name)} cubetas (puedes combinar referencias).`}
                </p>
              </div>
            )}
          </div>

          {/* Selector de municipio: en celular caben los cinco sin desplazar */}
          <div
            role="radiogroup"
            aria-label="Municipio"
            className="grid grid-cols-[2.5rem_repeat(4,minmax(0,1fr))] gap-1 border-t border-cream-lt/10 bg-coal p-2 sm:flex sm:gap-2 sm:p-2.5"
          >
            {[ALL, ...all].map((n) => {
              const on = sel === n
              const kind = PLACES.find((p) => p.name === n)?.kind
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={n === ALL ? 'Ver todos los municipios' : n}
                  title={n === ALL ? 'Ver todos' : undefined}
                  onClick={() => setSel(n)}
                  className={`btn-press flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-full px-0.5 text-[0.76rem] font-semibold tracking-[-0.01em] sm:tracking-normal transition-colors sm:shrink-0 sm:gap-2 sm:px-4 sm:text-sm ${
                    on
                      ? 'bg-cream-lt text-terra shadow-[0_8px_18px_-10px_rgba(0,0,0,0.7)]'
                      : 'bg-cream-lt/[0.07] text-cream-lt ring-1 ring-cream-lt/10 hover:bg-cream-lt/[0.12]'
                  }`}
                >
                  {kind && <span className={`hidden h-2 w-2 shrink-0 rounded-full sm:block ${kind === 'detal' ? 'bg-yolk' : 'bg-[#C2283F]'}`} aria-hidden="true" />}
                  {n === ALL ? (
                    <>
                      <IconExpand size={16} className="sm:hidden" />
                      <span className="hidden sm:inline">Ver todos</span>
                    </>
                  ) : (
                    <span className="truncate">{n}</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Detal vs por mayor */}
        <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-4" data-reveal>
          <div className="luxe-card rounded-[1.6rem] bg-cream-lt p-5">
            <p className="flex items-center gap-2 font-brand text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-terra">
              <IconHome size={16} /> Al detal · para tu hogar
            </p>
            <p className="mt-2 font-display text-[1.65rem] font-semibold leading-tight text-ink">
              Solo en <em className="italic text-terra">{ZONES.free.join(' y ')}</em>
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-bark">
              <IconTruck size={16} className="shrink-0 text-wa" /> Domicilio gratis · desde {MIN_HOGAR} cubetas
            </p>
            <Contraentrega className="mt-2.5" text="Pago contraentrega" />
          </div>
          <div className="relative overflow-hidden rounded-[1.6rem] bg-[linear-gradient(135deg,#86182A,#6B0F1A_55%,#3D0710)] p-5 text-cream-lt shadow-[0_30px_50px_-35px_rgba(107,15,26,0.9)]">
            <div aria-hidden="true" className="gold-line absolute inset-x-6 top-0" />
            <p className="flex items-center gap-2 font-brand text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-yolk-lt">
              <IconStore size={16} /> Al por mayor · para negocios
            </p>
            <p className="mt-2 font-display text-[1.65rem] font-semibold leading-tight">
              En <em className="italic text-yolk-lt">todos</em> los municipios
            </p>
            <p className="mt-1 text-sm text-cream/75">{all.join(' · ')}</p>
          </div>
        </div>

        {/* Enlaces a cada municipio con texto descriptivo (solo en el inicio) */}
        {initialSel === ALL && (
          <nav aria-label="Huevos por municipio" className="mt-4 sm:mt-5" data-reveal>
            <ul className="grid gap-2 sm:grid-cols-2">
              {CITY_PAGES.map((c) => (
                <li key={c.slug}>
                  <a
                    href={cityUrl(c)}
                    className="btn-press group flex items-center justify-between gap-3 rounded-2xl bg-cream-lt/70 px-4 py-3 text-sm font-semibold text-terra ring-1 ring-terra/10 hover:bg-cream-lt"
                  >
                    {ENLACES[c.slug] ?? c.h1}
                    <IconArrow size={13} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-bark">
          <span className="inline-flex items-center gap-2">
            <IconClock size={16} className="text-terra" /> {SITE.hoursText}
          </span>
          {status && (
            <span className={`inline-flex items-center gap-1.5 font-semibold ${status.open ? 'text-wa' : 'text-terra'}`}>
              {status.open && <span className="live-dot" aria-hidden="true" />}
              {status.short}
            </span>
          )}
        </p>
      </Container>
    </section>
  )
}
