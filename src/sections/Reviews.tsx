import { useRef, useState } from 'react'
import { IconArrow, IconGoogle, IconQuote, IconStar } from '@/components/Icons'
import { Avatar, Stars } from '@/components/ReviewBits'
import { GOOGLE_COUNT, GOOGLE_RATING, REVIEWS, STARS_ONLY, WITH_TEXT, ratingText, updatedLabel, type Review } from '@/data/reviews'
import { SITE } from '@/site'

// Reseñas reales de la ficha de Google de Nidus (se actualizan solas:
// scripts/fetch-reviews.mjs → src/data/reviews.json).
// En celular todo cabe en una pantalla: calificación arriba y las opiniones
// en un carrusel horizontal que se desliza con el dedo.
export default function Reviews() {
  if (REVIEWS.length === 0 && !SITE.googleMapsUrl) return null

  const perfect = GOOGLE_RATING >= 4.95
  const others = [...WITH_TEXT.slice(6), ...STARS_ONLY]
  const featured = WITH_TEXT.slice(0, 6)
  const more = Math.max(0, GOOGLE_COUNT - featured.length)

  return (
    <section id="resenas" aria-labelledby="resenas-titulo" className="scroll-mt-20 py-6 sm:py-10">
      <div className="mx-auto max-w-[1240px] px-3 sm:px-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-coal px-4 py-7 text-cream-lt sm:rounded-[2.4rem] sm:px-10 sm:py-12 lg:px-14">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_10%_0%,rgb(184_137_62/0.22),transparent_70%),radial-gradient(55%_50%_at_95%_100%,rgb(107_15_26/0.7),transparent_70%)]" />
          <div aria-hidden="true" className="gold-line absolute inset-x-10 top-0" />

          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12">
            {/* Calificación */}
            <div data-reveal className="px-1">
              <p className="flex items-center gap-2 font-brand text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-yolk-lt">
                <IconGoogle size={14} /> Reseñas de Google
              </p>
              <div className="mt-3 flex items-end gap-4">
                <span className="gold-text font-display text-[5.2rem] font-bold leading-[0.78] sm:text-[7.5rem]">{ratingText(GOOGLE_RATING)}</span>
                <div className="pb-1">
                  <Stars value={GOOGLE_RATING} size={20} animate className="text-yolk-lt" />
                  <p className="mt-1.5 text-sm text-cream/70">
                    de 5 · <strong className="font-semibold text-cream-lt">{GOOGLE_COUNT} reseñas</strong>
                  </p>
                </div>
              </div>
              <h2 id="resenas-titulo" className="mt-4 font-display text-[1.75rem] font-semibold leading-[1.05] text-balance sm:text-[2.4rem]">
                {perfect ? (
                  <>
                    Calificación <em className="italic text-yolk-lt">perfecta</em> de quienes ya nos compran
                  </>
                ) : (
                  <>Así nos califican quienes ya nos compran</>
                )}
              </h2>
              <div className="mt-5 hidden flex-wrap gap-3 lg:flex">
                <Buttons />
              </div>
            </div>

            {/* Opiniones */}
            <div className="min-w-0">
              {featured.length > 0 && <Carousel list={featured} />}

              {(others.length > 0 || more > 0) && (
                <a
                  href={SITE.googleMapsUrl}
                  target="_blank"
                  rel="noopener"
                  className="group mt-3 flex items-center justify-between gap-3 rounded-2xl bg-cream-lt/[0.05] px-3 py-2.5 ring-1 ring-cream-lt/10 hover:ring-yolk-lt/40"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex shrink-0 -space-x-2">
                      {others.slice(0, 5).map((r) => (
                        <Avatar key={r.id} r={r} size={30} ring="ring-2 ring-coal" />
                      ))}
                    </span>
                    <span className="min-w-0 text-[0.8rem] leading-tight text-cream/75">
                      {/* Google solo entrega 5 reseñas por API: el conteo usa el total real de la ficha. */}
                      {more > 0 && perfect ? (
                        <>
                          <strong className="font-semibold text-cream-lt">+{more}</strong> nos calificaron con{' '}
                          <span className="text-yolk-lt">5 estrellas</span>
                        </>
                      ) : more > 0 ? (
                        <>
                          <strong className="font-semibold text-cream-lt">+{more}</strong> reseñas más en Google
                        </>
                      ) : (
                        <>Ver las {GOOGLE_COUNT} reseñas en Google</>
                      )}
                    </span>
                  </span>
                  <IconArrow size={16} className="shrink-0 text-yolk-lt transition-transform group-hover:translate-x-1" />
                </a>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 lg:hidden">
                <Buttons />
              </div>
              <p className="mt-3 flex items-center gap-2 px-1 text-[0.7rem] text-cream/50">
                <span className="live-dot" /> Sincronizado con Google · {updatedLabel()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Buttons() {
  return (
    <>
      <a
        href={SITE.googleReviewUrl}
        target="_blank"
        rel="noopener"
        className="btn-press inline-flex h-11 items-center gap-2 rounded-full bg-[linear-gradient(135deg,#E2C48C,#B8893E)] px-5 text-sm font-semibold text-coal hover:brightness-105"
      >
        <IconStar size={15} /> Califícanos
      </a>
      <a
        href={SITE.googleMapsUrl}
        target="_blank"
        rel="noopener"
        className="btn-press inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-cream-lt ring-1 ring-cream-lt/25 hover:bg-cream-lt/10"
      >
        Ver todas en Google <IconArrow size={15} />
      </a>
    </>
  )
}

function Carousel({ list }: { list: Review[] }) {
  const ref = useRef<HTMLUListElement>(null)
  const [i, setI] = useState(0)

  const onScroll = () => {
    const el = ref.current
    if (!el) return
    const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth
    setI(Math.round(el.scrollLeft / (w + 12)))
  }
  const go = (k: number) => {
    const el = ref.current
    const card = el?.children[k] as HTMLElement | undefined
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }

  return (
    <div data-reveal>
      <ul
        ref={ref}
        onScroll={onScroll}
        className={`-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 lg:grid ${list.length > 1 ? 'lg:grid-cols-2' : 'lg:grid-cols-1'} lg:overflow-visible [&::-webkit-scrollbar]:hidden`}
        aria-label="Opiniones de clientes"
      >
        {list.map((r, k) => (
          <li
            key={r.id}
            className={`flex ${list.length > 1 ? 'w-[84%] sm:w-[60%]' : 'w-full'} shrink-0 snap-start flex-col rounded-[1.5rem] bg-cream-lt/[0.07] p-5 backdrop-blur-md lg:w-auto ${
              k === 0 ? 'glow-card' : 'ring-1 ring-cream-lt/10'
            } ${k >= 4 ? 'lg:hidden' : ''}`}
          >
            <div className="flex items-start justify-between gap-3">
              <IconQuote size={28} className="text-yolk/80" />
              <Stars value={r.rating} size={14} className="text-yolk-lt" />
            </div>
            <blockquote className="mt-2 line-clamp-5 flex-1 font-display text-[1.18rem] italic leading-snug text-cream-lt text-pretty">
              “{r.text}”
            </blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <Avatar r={r} size={36} ring="ring-2 ring-yolk/40" />
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-semibold capitalize">
                  {r.authorUrl ? (
                    <a href={r.authorUrl} target="_blank" rel="noopener nofollow" className="hover:underline">
                      {r.author}
                    </a>
                  ) : (
                    r.author
                  )}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] text-cream/60">
                  <IconGoogle size={11} /> {r.when ? `${r.when} en Google` : 'Reseña en Google'}
                </span>
              </span>
            </figcaption>
          </li>
        ))}
      </ul>
      {list.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5 lg:hidden" aria-hidden="true">
          {list.map((r, k) => (
            <button
              key={r.id}
              type="button"
              tabIndex={-1}
              onClick={() => go(k)}
              className={`h-1.5 rounded-full transition-all duration-300 ${k === i ? 'w-6 bg-yolk-lt' : 'w-1.5 bg-cream-lt/25'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
