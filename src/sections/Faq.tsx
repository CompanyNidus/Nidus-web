import huevos from '@/assets/img/huevos-azules-y-rojos-640.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { RatingBadge } from '@/components/ReviewBits'
import useOpenStatus from '@/components/useOpenStatus'
import { IconClock, IconPhone, IconPlus, IconWhatsApp } from '@/components/Icons'
import type { ReactNode } from 'react'
import { FAQ, SITE, WA_GENERAL } from '@/site'

// Preguntas desplegables. El texto completo está en el HTML, así que Google lo lee igual.
export default function Faq({ items = FAQ, title }: { items?: { q: string; a: string }[]; title?: ReactNode }) {
  const status = useOpenStatus()
  return (
    <section id="preguntas" aria-labelledby="preguntas-titulo" className="scroll-mt-24 py-16 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
          <Eyebrow>Preguntas frecuentes</Eyebrow>
          <H2 id="preguntas-titulo">
            {title ?? (
              <>
                Todo sobre tus <em className="italic text-terra">pedidos de huevos</em>
              </>
            )}
          </H2>

          {/* Tarjeta de ayuda */}
          <div className="relative isolate mt-8 overflow-hidden rounded-[2rem] bg-coal p-6 pt-28 text-cream-lt shadow-[0_40px_70px_-45px_rgba(28,10,12,0.9)] sm:pt-32">
            <div aria-hidden="true" className="absolute inset-0 -z-10">
              <img
                src={huevos}
                alt=""
                width={640}
                height={866}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-[50%_70%]"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(26_21_16/0.05),rgb(26_21_16/0.88)_52%)]" />
            </div>
            <div aria-hidden="true" className="gold-ring pointer-events-none absolute inset-0 rounded-[inherit]" />
            <div className="absolute left-5 top-5">
              <RatingBadge dark />
            </div>
            <p className="font-display text-2xl font-semibold">¿No encuentras tu respuesta?</p>
            <p className="mt-1 text-sm text-cream/80">Escríbenos y te respondemos por WhatsApp.</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cream/75">
              <span className="inline-flex items-center gap-1.5">
                <IconClock size={15} className="text-yolk-lt" /> {SITE.hoursText}
              </span>
              {status && (
                <span className={`inline-flex items-center gap-1.5 font-semibold ${status.open ? 'text-[#7fd9a4]' : 'text-yolk-lt'}`}>
                  {status.open && <span className="live-dot" aria-hidden="true" />}
                  {status.short}
                </span>
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={WA_GENERAL}
                target="_blank"
                rel="noopener"
                className="btn-press shine relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-wa px-5 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,140,72,0.9)] hover:brightness-110"
              >
                <IconWhatsApp size={18} /> {SITE.whatsappHogarDisplay}
              </a>
              <a
                href={`tel:${SITE.phoneCall}`}
                className="btn-press inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-yolk-lt/40 hover:bg-cream-lt/10"
              >
                <IconPhone size={17} /> Llamar
              </a>
            </div>
          </div>
        </div>

        {/* Lista editorial con filos dorados */}
        <div className="luxe-card overflow-hidden rounded-[2rem] bg-cream-lt" data-reveal>
          {items.map((f, i) => (
            <details key={f.q} name="faq" open={i === 0} className="faq group border-b border-[rgb(201_160_92/0.28)] last:border-b-0">
              <summary className="flex cursor-pointer list-none items-center gap-4 p-5 transition-colors hover:bg-cream/60 sm:gap-5 sm:p-6">
                <span className="w-8 shrink-0 font-display text-lg font-semibold italic tabular-nums text-yolk transition-colors group-open:text-terra sm:text-xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="flex-1 font-display text-lg font-semibold leading-snug text-ink sm:text-xl">{f.q}</h3>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-terra ring-1 ring-terra/10 transition-all duration-300 group-open:rotate-45 group-open:bg-terra group-open:text-cream-lt">
                  <IconPlus size={18} />
                </span>
              </summary>
              <p className="px-5 pb-6 leading-relaxed text-bark sm:pl-[5rem] sm:pr-16">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}
