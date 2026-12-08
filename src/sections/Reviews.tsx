import fondo from '@/assets/img/fondo-huevos-campesinos-946.webp'
import { Eyebrow } from '@/components/ui'
import { IconArrow, IconGoogle, IconQuote, IconStar } from '@/components/Icons'
import { Avatar, Stars } from '@/components/ReviewBits'
import {
  GOOGLE_COUNT,
  GOOGLE_RATING,
  REVIEWS,
  STARS_ONLY,
  WITH_TEXT,
  ratingText,
  updatedLabel,
  type Review,
} from '@/data/reviews'
import { SITE } from '@/site'

// Reseñas reales de la ficha de Google de Nidus. Se actualizan solas en cada
// publicación (scripts/fetch-reviews.mjs → src/data/reviews.json).
export default function Reviews() {
  if (REVIEWS.length === 0 && !SITE.googleMapsUrl) return null

  const perfect = GOOGLE_RATING >= 4.95
  const featured = WITH_TEXT.slice(0, 3)
  const wall = [...WITH_TEXT.slice(3), ...STARS_ONLY]
  const more = Math.max(0, GOOGLE_COUNT - REVIEWS.length)

  return (
    <section id="resenas" aria-labelledby="resenas-titulo" className="scroll-mt-24 py-6 sm:py-10">
      <div className="mx-auto max-w-[1400px] px-3 sm:px-5">
        <div className="relative isolate overflow-hidden rounded-[2.2rem] bg-coal px-5 py-14 text-cream-lt sm:rounded-[2.6rem] sm:px-10 sm:py-20 lg:px-16 lg:py-24">
          {/* Foto real de huevos campesinos, apenas insinuada */}
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <img
              src={fondo}
              alt=""
              width={946}
              height={760}
              loading="lazy"
              decoding="async"
              className="reviews-photo absolute right-0 top-0 h-[70%] w-full object-cover opacity-30 lg:h-full lg:w-[62%] lg:opacity-35"
            />
            <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_15%_10%,rgb(212_137_10/0.22),transparent_70%),radial-gradient(50%_45%_at_90%_100%,rgb(139_46_26/0.45),transparent_70%)]" />
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            {/* Calificación */}
            <div data-reveal>
              <Eyebrow light>
                <span className="inline-flex items-center gap-2">
                  <IconGoogle size={15} /> Reseñas de Google
                </span>
              </Eyebrow>

              <div className="flex items-end gap-4 sm:gap-6">
                <span className="gold-text font-display text-[clamp(6.5rem,20vw,10.5rem)] font-semibold leading-[0.78] tracking-[-0.05em]">
                  {ratingText(GOOGLE_RATING)}
                </span>
                <div className="pb-2">
                  <Stars value={GOOGLE_RATING} size={26} animate className="text-yolk" />
                  <p className="mt-2 text-sm text-cream/70">
                    de 5 · <strong className="font-semibold text-cream-lt">{GOOGLE_COUNT} reseñas</strong>
                  </p>
                </div>
              </div>

              <h2
                id="resenas-titulo"
                className="mt-8 font-display text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-balance"
              >
                {perfect ? (
                  <>
                    Calificación <em className="italic text-yolk-lt">perfecta</em> de quienes ya nos compran
                  </>
                ) : (
                  <>Así nos califican quienes ya nos compran</>
                )}
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-cream/75 text-pretty">
                Opiniones reales de clientes en Mosquera y Funza, tomadas de nuestra ficha de Google. Cada reseña
                nueva aparece aquí automáticamente.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={SITE.googleReviewUrl}
                  target="_blank"
                  rel="noopener"
                  className="btn-press inline-flex h-12 items-center gap-2 rounded-full bg-yolk px-6 font-semibold text-coal hover:bg-yolk-lt"
                >
                  <IconStar size={17} /> Califícanos en Google
                </a>
                <a
                  href={SITE.googleMapsUrl}
                  target="_blank"
                  rel="noopener"
                  className="btn-press inline-flex h-12 items-center gap-2 rounded-full px-5 font-semibold text-cream-lt ring-1 ring-cream-lt/25 hover:bg-cream-lt/10"
                >
                  Ver todas <IconArrow size={17} />
                </a>
              </div>

              <p className="mt-6 inline-flex items-center gap-2 text-xs text-cream/55">
                <span className="live-dot" /> Sincronizado con Google · {updatedLabel()}
              </p>
            </div>

            {/* Opiniones */}
            <div className="min-w-0 space-y-4">
              {featured.map((r, i) => (
                <Featured key={r.id} r={r} big={i === 0} />
              ))}

              {wall.length > 0 && (
                <div data-reveal className="rounded-[1.6rem] bg-cream-lt/[0.05] p-5 ring-1 ring-cream-lt/10 backdrop-blur-sm sm:p-6">
                  <p className="text-sm text-cream/70">
                    {featured.length > 0 ? 'Y también nos calificaron con' : 'Nos calificaron con'}{' '}
                    <span className="font-semibold text-yolk-lt">{wall.every((r) => r.rating === 5) ? '5 estrellas' : 'estrellas'}</span>
                  </p>
                  <ul className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
                    {wall.map((r) => (
                      <Chip key={r.id} r={r} />
                    ))}
                    {more > 0 && (
                      <li>
                        <a
                          href={SITE.googleMapsUrl}
                          target="_blank"
                          rel="noopener"
                          className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-dashed border-cream-lt/20 px-4 py-3 text-sm font-semibold text-cream-lt hover:border-yolk/60"
                        >
                          +{more} más en Google
                          <IconArrow size={16} className="text-yolk-lt transition-transform group-hover:translate-x-1" />
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Author({ r }: { r: Review }) {
  const name = <span className="capitalize">{r.author}</span>
  return r.authorUrl ? (
    <a href={r.authorUrl} target="_blank" rel="noopener nofollow" className="hover:underline">
      {name}
    </a>
  ) : (
    name
  )
}

function Featured({ r, big }: { r: Review; big: boolean }) {
  return (
    <figure
      data-reveal
      className={`rounded-[1.8rem] bg-cream-lt/[0.07] backdrop-blur-md ${big ? 'glow-card p-6 sm:p-9' : 'p-5 ring-1 ring-cream-lt/10 sm:p-7'}`}
    >
      <div className="flex items-start justify-between gap-4">
        <IconQuote size={big ? 44 : 30} className="text-yolk/80" />
        <Stars value={r.rating} size={big ? 18 : 15} className="text-yolk" />
      </div>
      <blockquote
        className={`mt-4 font-display italic leading-snug text-cream-lt text-pretty ${
          big ? 'text-[clamp(1.45rem,3.2vw,2.1rem)]' : 'text-lg'
        }`}
      >
        “{r.text}”
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <Avatar r={r} size={big ? 48 : 40} ring="ring-2 ring-yolk/40" />
        <span className="min-w-0 leading-tight">
          <span className="block truncate font-semibold">
            <Author r={r} />
          </span>
          <span className="mt-1 flex items-center gap-1.5 text-xs text-cream/60">
            <IconGoogle size={12} /> {r.when ? `${r.when} en Google` : 'Reseña en Google'}
          </span>
        </span>
      </figcaption>
    </figure>
  )
}

function Chip({ r }: { r: Review }) {
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-2xl bg-cream-lt/[0.06] px-3 py-2.5 ring-1 ring-cream-lt/10">
      <Avatar r={r} size={38} />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-sm font-semibold">
          <Author r={r} />
        </span>
        <span className="mt-1 flex items-center gap-2 text-xs text-cream/55">
          <Stars value={r.rating} size={11} className="text-yolk" />
          {r.when}
        </span>
      </span>
    </li>
  )
}
