import huevos from '@/assets/img/huevos-azules-y-rojos-640.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { IconPlus, IconWhatsApp } from '@/components/Icons'
import { FAQ, SITE, WA_GENERAL } from '@/site'

// Preguntas desplegables. El texto completo está en el HTML, así que Google lo lee igual.
export default function Faq() {
  return (
    <section id="preguntas" aria-labelledby="preguntas-titulo" className="scroll-mt-24 py-16 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
          <Eyebrow>Preguntas frecuentes</Eyebrow>
          <H2 id="preguntas-titulo">Todo sobre tus pedidos de huevos</H2>
          <div className="relative isolate mt-8 overflow-hidden rounded-[1.6rem] bg-coal p-6 pt-24 text-cream-lt sm:pt-28">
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
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(26_21_16/0.1),rgb(26_21_16/0.85)_55%)]" />
            </div>
            <p className="font-display text-xl font-semibold">¿No encuentras tu respuesta?</p>
            <p className="mt-1 text-sm text-cream/80">Escríbenos y te respondemos por WhatsApp.</p>
            <a
              href={WA_GENERAL}
              target="_blank"
              rel="noopener"
              className="btn-press mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-wa px-5 text-sm font-semibold text-white"
            >
              <IconWhatsApp size={18} /> {SITE.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="grid gap-3">
          {FAQ.map((f, i) => (
            <details
              key={f.q}
              name="faq"
              open={i === 0}
              className="faq group rounded-[1.4rem] bg-cream transition-colors open:bg-cream-lt open:shadow-[0_20px_40px_-30px_rgba(139,46,26,0.45)] open:ring-1 open:ring-terra/15"
              data-reveal
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold leading-snug text-ink sm:text-xl">{f.q}</h3>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream-lt text-terra transition-transform duration-300 group-open:rotate-45 group-open:bg-terra group-open:text-cream-lt">
                  <IconPlus size={18} />
                </span>
              </summary>
              <p className="-mt-1 px-5 pb-6 leading-relaxed text-bark sm:px-6">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}
