import { Container, Eyebrow, H2 } from '@/components/ui'
import { IconStar } from '@/components/Icons'
import { REVIEWS, SITE } from '@/site'

// Solo reseñas reales copiadas de Google (src/site.ts → REVIEWS).
export default function Reviews() {
  if (REVIEWS.length === 0 && !SITE.googleMapsUrl && !SITE.googleReviewUrl) return null

  return (
    <section id="resenas" aria-labelledby="resenas-titulo" className="scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between" data-reveal>
          <div>
            <Eyebrow>Reseñas en Google</Eyebrow>
            <H2 id="resenas-titulo">Lo que dicen nuestros clientes</H2>
          </div>
          <div className="flex flex-wrap gap-3">
            {SITE.googleMapsUrl && (
              <a
                href={SITE.googleMapsUrl}
                target="_blank"
                rel="noopener"
                className="btn-press inline-flex h-11 items-center rounded-full border border-ink/15 px-5 text-sm font-semibold text-ink hover:border-terra hover:text-terra"
              >
                Ver todas en Google
              </a>
            )}
            {SITE.googleReviewUrl && (
              <a
                href={SITE.googleReviewUrl}
                target="_blank"
                rel="noopener"
                className="btn-press inline-flex h-11 items-center rounded-full bg-terra px-5 text-sm font-semibold text-cream-lt hover:bg-terra-br"
              >
                Déjanos tu reseña
              </a>
            )}
          </div>
        </div>

        {REVIEWS.length > 0 && (
          <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {REVIEWS.map((r) => (
              <li key={r.author + r.text.slice(0, 12)} className="mb-4 break-inside-avoid rounded-[1.4rem] bg-cream p-6" data-reveal>
                <div className="flex gap-0.5 text-yolk" aria-label={`${r.rating} de 5 estrellas`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <IconStar key={i} filled={i < r.rating} />
                  ))}
                </div>
                <blockquote className="mt-3 leading-relaxed text-coal">“{r.text}”</blockquote>
                <p className="mt-4 text-sm font-semibold text-ink">
                  {r.author}
                  {r.when && <span className="font-normal text-bark"> · {r.when}</span>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
